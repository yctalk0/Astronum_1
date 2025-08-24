
'use server';

/**
 * @fileOverview Generates daily numerology predictions based on the user's specified methodology.
 *
 * - getDailyPredictionFlow - A function that takes user's name and birth date to generate daily predictions.
 */

import { ai } from '@/ai/genkit';
import { DailyPredictionInputSchema, DailyPredictionOutputSchema } from './schemas';
import { 
    generateFullNumerologyReport,
    generateAuspiciousTimings,
    reduceNumber as baseReduceNumber
} from '@/lib/numerology';
import { z } from 'zod';

const predictionPrompt = ai.definePrompt({
    name: 'dailyPredictionPrompt',
    input: { schema: z.object({
        report: z.any(),
        luckyNumbers: z.array(z.number()),
        luckyColorNames: z.string(),
    }) },
    output: { schema: z.object({
        favorableActivities: z.string().describe("A detailed paragraph of favorable activities for today. It should be derived by first identifying the main theme from the day's reduced Universal Number (e.g., 4 for structure) and then blending it with the user's core numbers (Moolank and Namank). For example, for a user with Moolank 3 (creativity) and Namank 6 (relationships) on a 4-day, the advice should focus on applying structure to creative tasks, organizing home life, or planning finances."),
        todaysFocus: z.string().describe("A concise, actionable focus sentence for the day. It must combine the primary theme from the reduced Universal Day number with the user's personal cycle vibrations (Personal Day and Personal Month) to provide targeted advice."),
        predictionText: z.string().describe("A short, engaging summary of the day's prediction, suitable for a notification or quick overview."),
    }) },
    prompt: `You are an expert numerologist. Based on the following numerology report, generate a detailed paragraph for favorable activities, a concise 'Today's Focus' sentence, and a short 'Prediction Text' summary.

Numerology Report:
- Moolank (Birth Number): {{{report.psychicNumber}}}
- Bhagyank (Destiny Number): {{{report.lifePathNumber}}}
- Namank (Name Number): {{{report.expressionNumber}}}
- Today's Vibration: {{{report.todaysVibration.total}}}
- Personal Day: {{{report.personalDay}}}
- Personal Month: {{{report.personalMonth}}}
- Personal Year: {{{report.personalYear}}}

Lucky Elements:
- Lucky Numbers: {{{luckyNumbers}}}
- Lucky Colors: {{{luckyColorNames}}}

Instructions:
1.  **Favorable Activities**: First, identify the theme of the reduced "Today's Vibration" (e.g., if the vibration is 22, reduce it to 4 for structure). Then, blend this single-digit theme with the user's core numbers (Moolank {{{report.psychicNumber}}} and Namank {{{report.expressionNumber}}}). The result must be practical, personalized advice. For example, if the user is a Moolank 3 (creativity) and Namank 6 (relationships) and it's a 4-day (structure), suggest activities like 'structure your creative projects,' 'bring order to your family life,' or 'create a financial plan.'
2.  **Today's Focus**: Create a short, actionable sentence that synthesizes the practical theme from the reduced Universal Day number with the user's personal cycle vibrations (Personal Day '{{{report.personalDay}}}' and Personal Month '{{{report.personalMonth}}}'). This provides a targeted focus for the day.
3.  **Prediction Text**: Write a brief, engaging summary (2-3 sentences) of the day's outlook. This should be suitable for a push notification and entice the user to view the full details.
`,
});

const compatibilityScore = (num1: number, num2: number): number => {
    const friendlyMap: Record<number, number[]> = {
        1: [2, 3, 4, 5, 7, 9], 2: [1, 3, 5], 3: [1, 2, 5, 6, 9], 4: [1, 5, 6, 7], 
        5: [1, 2, 3, 4, 6], 6: [3, 4, 5, 7, 8, 9], 7: [1, 4, 6, 9], 8: [6], 9: [1, 3, 6, 7]
    };
    const enemyMap: Record<number, number[]> = {
        1: [6, 8], 2: [4, 8], 3: [4, 6], 4: [2, 3, 9], 5: [9],
        6: [1, 3], 7: [8], 8: [1, 2, 7], 9: [4, 5]
    };

    if (num1 === num2) return 100;
    if (friendlyMap[num1]?.includes(num2)) return 75; // Friendly
    if (enemyMap[num1]?.includes(num2)) return 25; // Enemy
    return 50; // Neutral
};


// This is the Genkit flow definition that the API route will run
export const getDailyPredictionFlow = ai.defineFlow(
  {
    name: 'getDailyPredictionFlow',
    inputSchema: DailyPredictionInputSchema,
    outputSchema: DailyPredictionOutputSchema,
  },
  async (input: z.infer<typeof DailyPredictionInputSchema>) => {
    const { dateOfBirth, firstName } = input;
    const today = new Date();

    const report = generateFullNumerologyReport(dateOfBirth, firstName, today);

    const reduceNumberStrict = (num: number): number => {
        let currentNum = num;
        while (currentNum > 9) {
            currentNum = String(currentNum)
            .split('')
            .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
        }
        return currentNum;
    }
    
    // Chaldean friendly numbers map
    const friendlyMap: Record<number, number[]> = {
        1: [2, 4, 7],
        2: [1, 3, 9],
        3: [6, 9],
        4: [1, 5, 7],
        5: [1, 4, 6],
        6: [3, 5, 9],
        7: [2, 4, 9],
        8: [2, 4, 6],
        9: [3, 6, 7],
    };

    const luckyNumberSet = new Set<number>();
    const reducedUniversalDay = reduceNumberStrict(report.todaysVibration.total);
    
    // 1. Universal Day Number
    luckyNumberSet.add(reducedUniversalDay);
    
    // 2. Its Friendly Numbers
    (friendlyMap[reducedUniversalDay] || []).forEach(n => luckyNumberSet.add(reduceNumberStrict(n)));

    // 3. Personal Cycle Numbers
    luckyNumberSet.add(reduceNumberStrict(report.personalDay));
    luckyNumberSet.add(reduceNumberStrict(report.personalMonth));
    luckyNumberSet.add(reduceNumberStrict(report.personalYear));

    // 4. Core Boosters (friends of Moolank/Namank)
    (friendlyMap[report.psychicNumber] || []).forEach(n => luckyNumberSet.add(reduceNumberStrict(n)));
    (friendlyMap[report.expressionNumber] || []).forEach(n => luckyNumberSet.add(reduceNumberStrict(n)));

    const uniqueLuckyNumbers = Array.from(luckyNumberSet)
      .filter((value, index, self) => self.indexOf(value) === index) // Re-check for uniqueness after reduction
      .slice(0, 5);


    const planetColorMap: Record<number, {name: string, hex: string}[]> = {
        1: [{ name: 'Orange', hex: '#FFA500' }, { name: 'Red', hex: '#FF0000' }, { name: 'Gold', hex: '#FFD700' }], // Sun
        2: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Light Blue', hex: '#ADD8E6' }], // Moon
        3: [{ name: 'Yellow', hex: '#FFFF00' }, { name: 'Gold', hex: '#FFD700' }], // Jupiter
        4: [{ name: 'Grey', hex: '#808080' }, { name: 'Dark Blue', hex: '#00008B' }, { name: 'Green', hex: '#008000' }], // Rahu
        5: [{ name: 'Green', hex: '#008000' }, { name: 'Silver', hex: '#C0C0C0' }], // Mercury
        6: [{ name: 'Blue', hex: '#0000FF' }, { name: 'Pink', hex: '#FFC0CB' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Silver', hex: '#C0C0C0' }], // Venus
        7: [{ name: 'Grey', hex: '#808080' }, { name: 'Purple', hex: '#800080' }, { name: 'Green', hex: '#008000' }], // Ketu
        8: [{ name: 'Black', hex: '#000000' }, { name: 'Dark Blue', hex: '#00008B' }], // Saturn
        9: [{ name: 'Red', hex: '#FF0000' }, { name: 'Crimson', hex: '#DC143C' }], // Mars
    };
    
    const colorSet = new Set<string>();
    const luckyColorsResult: {name: string, hex: string}[] = [];

    const addColors = (num: number) => {
        const colors = planetColorMap[baseReduceNumber(num)];
        if (colors) {
            colors.forEach(color => {
                if (!colorSet.has(color.name)) {
                    colorSet.add(color.name);
                    luckyColorsResult.push(color);
                }
            });
        }
    };

    addColors(report.todaysVibration.total);
    addColors(report.psychicNumber);
    addColors(report.expressionNumber);

    const luckyColors = luckyColorsResult.slice(0, 3); // Limit to 3 unique colors


    const timings = generateAuspiciousTimings(report.lifePathNumber, report.expressionNumber);
    const auspiciousTiming = timings
        .filter(t => t.rating >= 4)
        .slice(0, 2)
        .map(t => t.timeSlot)
        .join(' and ');

    const lifeCategoryScores = {
        health: (compatibilityScore(report.psychicNumber, 1) + compatibilityScore(report.personalDay, 1))/2, // Sun for health
        energy: (compatibilityScore(report.psychicNumber, 9) + compatibilityScore(report.personalDay, 9))/2, // Mars for energy
        money: (compatibilityScore(report.lifePathNumber, 8) + compatibilityScore(report.expressionNumber, 6) + compatibilityScore(report.personalDay, 4))/3, // Saturn, Venus, Rahu(4)
        love: (compatibilityScore(report.expressionNumber, 6) + compatibilityScore(report.personalDay, 2))/2, // Venus for love, Moon(2)
        emotions: (compatibilityScore(report.psychicNumber, 2) + compatibilityScore(report.personalDay, 2))/2, // Moon for emotions
        intuition: (compatibilityScore(report.lifePathNumber, 7) + compatibilityScore(report.personalDay, 7))/2, // Ketu for intuition
        mind: (compatibilityScore(report.expressionNumber, 5) + compatibilityScore(report.personalDay, 5))/2, // Mercury for mind
        job: (compatibilityScore(report.lifePathNumber, 8) + compatibilityScore(report.personalDay, 8))/2, // Saturn for job/career
        creativity: (compatibilityScore(report.psychicNumber, 3) + compatibilityScore(report.expressionNumber, 6) + compatibilityScore(report.personalDay, 3))/3, // Jupiter and Venus
    };
    
    // Factor in the universal day vibration
    Object.keys(lifeCategoryScores).forEach(key => {
        const k = key as keyof typeof lifeCategoryScores;
        lifeCategoryScores[k] = (lifeCategoryScores[k] + compatibilityScore(report.todaysVibration.total, report.personalDay)) / 2;
        lifeCategoryScores[k] = Math.min(100, Math.round(lifeCategoryScores[k]));
    });

    const luckyColorNames = luckyColors.map(c => c.name).join(' and ');
    const { output } = await predictionPrompt({ report, luckyNumbers: uniqueLuckyNumbers, luckyColorNames });

    return {
      luckyNumbers: uniqueLuckyNumbers,
      luckyColors,
      favorableActivities: output!.favorableActivities,
      todaysFocus: output!.todaysFocus,
      auspiciousTiming: auspiciousTiming || "No specific auspicious timings today.",
      predictionText: output!.predictionText,
      predictions: lifeCategoryScores,
    };
  }
);
