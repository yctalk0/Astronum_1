
'use server';
/**
 * @fileOverview Generates daily numerology predictions based on the user's specified methodology.
 *
 * - getDailyPredictionFlow - A function that takes user's name and birth date to generate daily predictions.
 */

import { ai } from '@/ai/genkit';
import { DailyPredictionInputSchema, DailyPredictionOutputSchema } from './schemas';
import { generatePrediction } from '@/../functions/src/numerology';
import { z } from 'zod';

// This is the Genkit flow definition that the API route will run
export const getDailyPredictionFlow = ai.defineFlow(
  {
    name: 'getDailyPredictionFlow',
    inputSchema: DailyPredictionInputSchema,
    outputSchema: DailyPredictionOutputSchema,
  },
  async (input: z.infer<typeof DailyPredictionInputSchema>) => {
    
    const prediction = generatePrediction({
      firstName: input.firstName,
      dob: input.dateOfBirth,
    });

    return DailyPredictionOutputSchema.parse(prediction);
  }
);

export async function getDailyPrediction(input: z.infer<typeof DailyPredictionInputSchema>) {
  // Wrapper to call the genkit-defined flow from server code / API routes.
  return getDailyPredictionFlow(input);
}
