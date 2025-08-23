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
    calculatePsychicNumber, 
    calculateLifePathNumber, 
    calculatePersonalDay, 
    getTodaysVibration, 
    calculatePersonalMonth, 
    calculatePersonalYear,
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
        predictionText: z.string(),
        favorableActivities: z.string(),
    }) },
    prompt: `You are an expert numerologist. Based on the following numerology report, generate a short, actionable prediction summary and a list of favorable activities for the day.

Numerology Report:
- Psychic Number: {{{report.psychicNumber}}}
- Life Path Number: {{{report.lifePathNumber}}}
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

Generate a concise prediction summary (predictionText) and a detailed paragraph for favorable activities for today.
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
    const { dateOfBirth } = input;
    const today = new Date();

    const report = generateFullNumerologyReport(dateOfBirth, today);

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
    
    // Generate Lucky Numbers and Colors based on numerology
    const luckyNumbers = [(report.psychicNumber % 9) + 1, (report.lifePathNumber % 9) + 1, (report.todaysVibration.total % 9) + 1];
    const luckyColors = [
        { name: 'Green', hex: '#00FF00' },
        { name: 'Gold', hex: '#FFD700' },
        { name: 'Blue', hex: '#0000FF' },
    ];
    
    const timings = generateAuspiciousTimings(report.lifePathNumber, report.psychicNumber); // assuming psychic number as expression
    const auspiciousTiming = timings.filter(t => t.rating >= 4).slice(0, 2).map(t => t.timeSlot).join(' and ');

    const { output } = await predictionPrompt({ report, lifeCategoryScores, luckyNumbers, luckyColors });

    return {
      predictions: lifeCategoryScores,
      luckyNumbers,
      luckyColors,
      predictionText: output!.predictionText,
      auspiciousTiming: auspiciousTiming || "10 AM - 12 PM",
    };
  }
);
