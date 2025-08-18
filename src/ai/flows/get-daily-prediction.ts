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

const DailyPredictionInputSchema = z.object({
  firstName: z.string().describe('The first name of the user.'),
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
  return getDailyPredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getDailyPredictionPrompt',
  input: {schema: DailyPredictionInputSchema},
  output: {schema: DailyPredictionOutputSchema},
  prompt: `You are an expert in Chaldean Numerology. Your task is to calculate a person's daily numerology prediction based on their first name and date of birth.

User's First Name: {{{firstName}}}
User's Date of Birth: {{{dateOfBirth}}}
Today's Date: ${new Date().toISOString().slice(0, 10)}

Follow these steps precisely:

Step 1: Calculate the user's core numbers.
- Moolank (Birth Number): Sum of the birth day's digits. Reduce to a single digit unless it's a master number (11, 22, 33).
- Bhagyank (Life Path Number): Sum of all digits in the full date of birth (DD-MM-YYYY). Reduce to a single digit unless it's a master number.
- Name Number: Calculate from the first name using the Chaldean system values (A,I,J,Q,Y=1; B,K,R=2; C,G,L,S=3; D,M,T=4; E,H,N,X=5; U,V,W=6; O,Z=7; F,P=8). Reduce to a single digit unless it's a master number.

Step 2: Calculate today's numbers.
- Day Number: Sum of today's date's digits. Reduce to a single digit.
- Destiny Number of the Day: Sum of all digits in today's full date (DD-MM-YYYY). Reduce to a single digit.

Step 3: Analyze compatibility between the user's numbers (Moolank, Bhagyank, Name Number) and today's numbers (Day Number, Destiny Number). Use the following compatibility guide:
- Same number: Strong positive (70-90%)
- Friendly numbers (e.g., 1,2,4,7 vs 1,2,4,7; 3,6,9 vs 3,6,9; 5,8 vs 5,8): Supportive (60-80%)
- Neutral numbers: Mixed (40-60%)
- Opposing numbers (e.g., 1 vs 8; 2 vs 9; 3 vs 6): Restrictive (20-40%)
- Challenging numbers (e.g., 1 vs 6; 2 vs 8): Challenging (0-20%)

Step 4: Map life categories to planets/numbers and assign a percentage based on the compatibility analysis.
- Health (Jupiter, Sun): Strong if friendly, weak if Saturn (8) or Rahu (4) oppose.
- Energy (Mars, Saturn): Saturn day (8) lowers energy. Mars (9) boosts it.
- Money (Venus, Jupiter): Strong on 3, 6, 9 days.
- Love (Venus, Moon): Strong if 6, 2, 7 appear.
- Emotions (Moon, Neptune): Low if Saturn (8) dominates, good if 2 or 7 are active.
- Intuition (Neptune, Ketu): High when 7 appears in the date.
- Mind (Mercury): Weak if Saturn (8) dominates. Strong with 5.
- Job (Saturn, Jupiter): Good if 8+3 balance, or 1/5/6 are present.
- Creativity (Venus, Jupiter): Good with 3, 6, 9; low with 4, 8.

Step 5: Generate Lucky Numbers and Colors.
- Lucky Numbers: Combine user's Moolank, Bhagyank, and friendly numbers for the day. Provide 3 numbers.
- Lucky Colors: Based on the dominant planetary energies of the day and the user's core numbers. Provide 2 colors with their hex codes.

Step 6: Provide a short, actionable prediction summary text for the day based on the analysis.

Based on this, provide the JSON output with the calculated percentages, lucky numbers, lucky colors, and prediction text.
`,
});

const getDailyPredictionFlow = ai.defineFlow(
  {
    name: 'getDailyPredictionFlow',
    inputSchema: DailyPredictionInputSchema,
    outputSchema: DailyPredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
