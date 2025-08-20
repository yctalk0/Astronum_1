'use server';

/**
 * @fileOverview Generates daily numerology predictions based on Chaldean numerology.
 *
 * - getDailyPrediction - A function that takes user's name and birth date to generate daily predictions.
 * - DailyPredictionInput - The input type for the getDailyPrediction function.
 * - DailyPredictionOutput - The return type for the getDailyPrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateFullNumerologyReport } from '@/lib/numerology';

const DailyPredictionInputSchema = z.object({
  dateOfBirth: z.string().describe('The date of birth of the user in YYYY-MM-DD format.'),
});
export type DailyPredictionInput = z.infer<typeof DailyPredictionInputSchema>;

const DailyPredictionOutputSchema = z.object({
  predictions: z.object({
    health: z.number(),
    energy: z.number(),
    money: z.number(),
    love: z.number(),
    emotions: z.number(),
    intuition: z.number(),
    mind: z.number(),
    job: z.number(),
    creativity: z.number(),
  }),
  luckyNumbers: z.array(z.number()),
  luckyColors: z.array(z.object({name: z.string(), hex: z.string()})),
  predictionText: z.string(),
});
export type DailyPredictionOutput = z.infer<typeof DailyPredictionOutputSchema>;

export async function getDailyPrediction(
  input: DailyPredictionInput
): Promise<DailyPredictionOutput> {
  const numerologyReport = generateFullNumerologyReport(input.dateOfBirth, new Date());
  
  const { output } = await ai.generate({
    prompt: `You are an expert in Indian (Chaldean/Pythagorean) Numerology. Your task is to generate a daily numerology prediction based on the provided numerology report.

Today's Date: ${new Date().toISOString().slice(0, 10)}

Numerology Report:
- Psychic Number: ${numerologyReport.psychicNumber}
- Life Path Number: ${numerologyReport.lifePathNumber}
- Personal Year: ${numerologyReport.personalYear}
- Personal Month: ${numerologyReport.personalMonth}
- Personal Day: ${numerologyReport.personalDay}
- Today's Universal Vibration: ${numerologyReport.todaysVibration.total}
- Luo Shu Grid: ${JSON.stringify(numerologyReport.luoShuGrid)}

Follow these steps precisely:

Step 1: Analyze the compatibility between the user's core numbers (Psychic, Life Path) and the daily numbers (Personal Day, Universal Vibration).
- Psychic Number (${numerologyReport.psychicNumber}) represents the user's personality.
- Life Path Number (${numerologyReport.lifePathNumber}) is the user's destiny.
- Personal Day (${numerologyReport.personalDay}) is the most influential personal energy for the day.
- Universal Vibration (${numerologyReport.todaysVibration.total}) is the energy affecting everyone.

Step 2: Map life categories to planets/numbers and assign a percentage (0-100) based on the compatibility analysis.
- Health (Jupiter, Sun): Strong if friendly with 3 or 1.
- Energy (Mars, Saturn): Boosted by 9, lowered by 8.
- Money (Venus, Jupiter): Strong on 3, 6 days.
- Love (Venus, Moon): Strong if 6, 2, 7 are prominent.
- Emotions (Moon, Neptune): Influenced by 2 and 7.
- Intuition (Neptune, Ketu): High when 7 is active.
- Mind (Mercury): Strong with 5.
- Job (Saturn, Jupiter): Good if 8+3 balance.
- Creativity (Venus, Jupiter): Good with 3, 6, 9.

Step 3: Generate Lucky Numbers and Colors.
- Lucky Numbers: Provide 3 numbers based on the user's core numbers and favorable daily numbers.
- Lucky Colors: Provide 2 colors with their hex codes based on the dominant planetary energies.

Step 4: Provide a short, actionable prediction summary text for the day based on the analysis.

Based on this, provide the JSON output with the calculated percentages, lucky numbers, lucky colors, and prediction text.
`,
    output: { schema: DailyPredictionOutputSchema },
  });

  return output!;
}
