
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

    // Placeholder for life category scores - this can be a more complex calculation
    const lifeCategoryScores = {
      health: (report.personalDay + report.todaysVibration.total + 5) % 100,
      energy: (report.psychicNumber + report.personalDay + 7) % 100,
      money: (report.lifePathNumber + report.personalYear + 3) % 100,
      love: (report.psychicNumber + report.lifePathNumber + 6) % 100,
      emotions: (report.personalMonth + report.todaysVibration.total) % 100,
      intuition: (report.lifePathNumber + report.todaysVibration.total + 9) % 100,
      mind: (report.psychicNumber + report.todaysVibration.total + 1) % 100,
      job: (report.lifePathNumber + report.personalDay + 8) % 100,
      creativity: (report.personalDay + 5) % 100,
    };
    
    const colorMap: Record<number, {name: string, hex: string}[]> = {
        1: [{ name: 'Red', hex: '#FF0000' }, { name: 'Gold', hex: '#FFD700' }],
        2: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Light Blue', hex: '#ADD8E6' }],
        3: [{ name: 'Yellow', hex: '#FFFF00' }, { name: 'Gold', hex: '#FFD700' }],
        4: [{ name: 'Blue', hex: '#0000FF' }, { name: 'Grey', hex: '#808080' }],
        5: [{ name: 'Green', hex: '#008000' }],
        6: [{ name: 'Pink', hex: '#FFC0CB' }, { name: 'Light Blue', hex: '#ADD8E6' }],
        7: [{ name: 'Brown', hex: '#A52A2A' }, { name: 'Grey', hex: '#808080' }],
        8: [{ name: 'Black', hex: '#000000' }, { name: 'Dark Blue', hex: '#00008B' }],
        9: [{ name: 'Red', hex: '#FF0000' }],
    }

    const friendlyNumbersMap: Record<number, number[]> = {
        1: [2, 3, 9],
        2: [1, 5],
        3: [1, 2, 9],
        4: [5, 6, 7, 8],
        5: [1, 6],
        6: [5, 7, 8],
        7: [4, 6, 8],
        8: [4, 5, 6],
        9: [1, 2, 3],
    };
    
    // Generate Lucky Numbers based on Chaldean numerology
    const universalDay = report.todaysVibration.total;
    const luckyNumberSet = new Set<number>();

    // Add universal day number
    luckyNumberSet.add(universalDay);

    // Add friendly numbers of universal day number
    (friendlyNumbersMap[universalDay] || []).forEach(n => luckyNumberSet.add(n));

    // Add friendly numbers of user's core numbers
    (friendlyNumbersMap[report.psychicNumber] || []).forEach(n => luckyNumberSet.add(n));
    (friendlyNumbersMap[report.lifePathNumber] || []).forEach(n => luckyNumberSet.add(n));
    (friendlyNumbersMap[report.expressionNumber] || []).forEach(n => luckyNumberSet.add(n));

    let uniqueLuckyNumbers = Array.from(luckyNumberSet);

    // Prioritize universal day number if it's in the list
    if (uniqueLuckyNumbers.includes(universalDay)) {
       uniqueLuckyNumbers = [universalDay, ...uniqueLuckyNumbers.filter(n => n !== universalDay)];
    }
    
    // Limit to 3-5 numbers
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
      auspiciousTiming: auspiciousTiming || "10 AM - 12 PM",
    };
  }
);
