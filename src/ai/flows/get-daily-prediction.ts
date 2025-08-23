
'use server';

/**
 * @fileOverview Generates daily numerology predictions based on Chaldean numerology.
 *
 * - getDailyPrediction - A function that takes user's name and birth date to generate daily predictions.
 * - DailyPredictionInput - The input type for the getDailyPrediction function.
 * - DailyPredictionOutput - The return type for the getDailyPrediction function.
 */

import { ai } from '@/ai/genkit';
import { DailyPredictionInputSchema, DailyPredictionOutputSchema } from './schemas';
import { 
    generateFullNumerologyReport,
    generateAuspiciousTimings
} from '@/lib/numerology';
import { z } from 'zod';


const predictionPrompt = ai.definePrompt({
    name: 'dailyPredictionPrompt',
    input: { schema: z.object({
        report: z.any(),
        lifeCategoryScores: z.any(),
        luckyNumbers: z.any(),
        luckyColors: z.any(),
    }) },
    output: { schema: z.object({
        predictionText: z.string().describe("A short, actionable prediction summary for the day."),
        favorableActivities: z.string().describe("A detailed paragraph of favorable activities for today."),
    }) },
    prompt: `You are an expert numerologist. Based on the following numerology report, generate a short, actionable prediction summary and a list of favorable activities for the day.

Numerology Report:
- Psychic Number: {{{report.psychicNumber}}}
- Life Path Number: {{{report.lifePathNumber}}}
- Name Number: {{{report.expressionNumber}}}
- Personal Day: {{{report.personalDay}}}
- Personal Month: {{{report.personalMonth}}}
- Personal Year: {{{report.personalYear}}}
- Today's Vibration: {{{report.todaysVibration.total}}}

Daily Scores:
- Health: {{{lifeCategoryScores.health}}}%
- Energy: {{{lifeCategoryScores.energy}}}%
- Money: {{{lifeCategoryScores.money}}}%
- Love: {{{lifeCategoryScores.love}}}%
- Emotions: {{{lifeCategoryScores.emotions}}}%
- Intuition: {{{lifeCategoryScores.intuition}}}%
- Mind: {{{lifeCategoryScores.mind}}}%
- Job: {{{lifeCategoryScores.job}}}%
- Creativity: {{{lifeCategoryScores.creativity}}}%

Lucky Elements:
- Lucky Numbers: {{{luckyNumbers}}}
- Lucky Colors: {{{luckyColors}}}

Generate a concise prediction summary (predictionText) and a detailed paragraph for favorable activities for today (favorableActivities).
`,
});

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
    const universalDay = report.todaysVibration.total;

    const compatibilityScore = (num1: number, num2: number): number => {
        const friendly: Record<number, number[]> = {
            1: [2, 3, 9], 2: [1, 5], 3: [1, 2, 9], 4: [1, 5, 7], 5: [1, 6],
            6: [3, 9], 7: [4, 6, 8], 8: [4, 5, 6], 9: [1, 2, 3]
        };
        const neutral: Record<number, number[]> = {
            1: [4, 5, 6, 7], 2: [3, 4, 6, 7, 9], 3: [5, 6], 4: [2, 3, 6, 8, 9],
            5: [2, 3, 4, 7, 8, 9], 6: [1, 2, 4, 5, 7, 8], 7: [1, 2, 3, 5, 9],
            8: [1, 2, 3, 7, 9], 9: [4, 5, 6, 7, 8]
        };
        const enemy: Record<number, number[]> = {
            1: [8], 2: [8], 3: [4, 7], 4: [3], 5: [7], 6: [4], 7: [3, 5], 8: [1, 2], 9: []
        };
        if (num1 === num2) return 100;
        if (friendly[num1]?.includes(num2)) return 75;
        if (neutral[num1]?.includes(num2)) return 50;
        if (enemy[num1]?.includes(num2)) return 25;
        return 40; // Default score for non-defined relationships
    };

    const getScore = (baseScores: number[]): number => {
        const total = baseScores.reduce((sum, score) => sum + score, 0);
        return Math.min(100, Math.max(10, Math.round(total / baseScores.length)));
    };
    
    // Detailed life category scores based on numerology principles
    const lifeCategoryScores = {
      health: getScore([
        compatibilityScore(report.psychicNumber, 6), // 6 for health/well-being
        compatibilityScore(report.personalDay, 6),
        compatibilityScore(universalDay, 6)
      ]),
      energy: getScore([
        compatibilityScore(report.psychicNumber, 9), // 9 for energy/Mars
        compatibilityScore(report.personalDay, 9),
        compatibilityScore(universalDay, 1) // 1 for Sun/vitality
      ]),
      money: getScore([
        compatibilityScore(report.lifePathNumber, 8), // 8 for material wealth
        compatibilityScore(report.expressionNumber, 6), // 6 for luxury/Venus
        compatibilityScore(universalDay, 4),
        compatibilityScore(report.personalYear, 8)
      ]),
      love: getScore([
        compatibilityScore(report.psychicNumber, 2), // 2 for Moon/emotions
        compatibilityScore(report.expressionNumber, 6), // 6 for Venus/love
        compatibilityScore(universalDay, 2)
      ]),
      emotions: getScore([
        compatibilityScore(report.personalDay, 2),
        compatibilityScore(universalDay, 7), // 7 for introspection
        compatibilityScore(report.psychicNumber, 2)
      ]),
      intuition: getScore([
        compatibilityScore(report.lifePathNumber, 7), // 7 for spirituality/Ketu
        compatibilityScore(report.psychicNumber, 2), // 2 for Moon/intuition
        compatibilityScore(universalDay, 7)
      ]),
      mind: getScore([
        compatibilityScore(report.psychicNumber, 5), // 5 for Mercury/intellect
        compatibilityScore(report.personalDay, 5),
        compatibilityScore(universalDay, 1)
      ]),
      job: getScore([
        compatibilityScore(report.lifePathNumber, 8), // 8 for Saturn/career
        compatibilityScore(report.personalDay, 1),
        compatibilityScore(universalDay, 8)
      ]),
      creativity: getScore([
        compatibilityScore(report.expressionNumber, 3), // 3 for Jupiter/creativity
        compatibilityScore(report.psychicNumber, 6), // 6 for Venus/arts
        compatibilityScore(universalDay, 3)
      ]),
    };
    
    const colorMap: Record<number, {name: string, hex: string}[]> = {
        1: [{ name: 'Gold', hex: '#FFD700' }, { name: 'Orange', hex: '#FFA500' }],
        2: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Silver', hex: '#C0C0C0' }],
        3: [{ name: 'Yellow', hex: '#FFFF00' }, { name: 'Gold', hex: '#FFD700' }],
        4: [{ name: 'Blue', hex: '#0000FF' }, { name: 'Grey', hex: '#808080' }],
        5: [{ name: 'Green', hex: '#008000' }, { name: 'Light Blue', hex: '#ADD8E6' }],
        6: [{ name: 'Pink', hex: '#FFC0CB' }, { name: 'White', hex: '#FFFFFF' }],
        7: [{ name: 'Brown', hex: '#A52A2A' }, { name: 'Grey', hex: '#808080' }],
        8: [{ name: 'Black', hex: '#000000' }, { name: 'Dark Blue', hex: '#00008B' }],
        9: [{ name: 'Red', hex: '#FF0000' }, { name: 'Rose', hex: '#FF007F' }],
    };

    const friendlyNumbersMap: Record<number, number[]> = {
        1: [2, 3, 9],
        2: [1, 5],
        3: [1, 2, 9],
        4: [1, 5, 7],
        5: [1, 6],
        6: [3, 9],
        7: [4, 6, 8],
        8: [4, 5, 6],
        9: [1, 2, 3],
    };
    
    const luckyNumberSet = new Set<number>();
    luckyNumberSet.add(universalDay);
    (friendlyNumbersMap[universalDay] || []).forEach(n => luckyNumberSet.add(n));
    (friendlyNumbersMap[report.psychicNumber] || []).forEach(n => luckyNumberSet.add(n));
    (friendlyNumbersMap[report.lifePathNumber] || []).forEach(n => luckyNumberSet.add(n));
    (friendlyNumbersMap[report.expressionNumber] || []).forEach(n => luckyNumberSet.add(n));

    let uniqueLuckyNumbers = Array.from(luckyNumberSet);

    if (uniqueLuckyNumbers.includes(universalDay)) {
       uniqueLuckyNumbers = [universalDay, ...uniqueLuckyNumbers.filter(n => n !== universalDay)];
    }
    
    uniqueLuckyNumbers = uniqueLuckyNumbers.slice(0, 5);

    const luckyColors = [...new Set([
        ...(colorMap[report.psychicNumber] || []),
        ...(colorMap[universalDay] || [])
    ])].slice(0, 2);

    const timings = generateAuspiciousTimings(report.lifePathNumber, report.expressionNumber);
    const auspiciousTiming = timings.filter(t => t.rating >= 4).slice(0, 2).map(t => t.timeSlot).join(' and ');

    const { output } = await predictionPrompt({ report, lifeCategoryScores, luckyNumbers: uniqueLuckyNumbers, luckyColors });

    return {
      predictions: lifeCategoryScores,
      luckyNumbers: uniqueLuckyNumbers,
      luckyColors,
      predictionText: output!.predictionText,
      favorableActivities: output!.favorableActivities,
      auspiciousTiming: auspiciousTiming || "No specific auspicious timings today.",
    };
  }
);

    