
/**
 * @fileOverview Generates daily numerology predictions based on the user's specified methodology.
 *
 * - getDailyPredictionFlow - A function that takes user's name and birth date to generate daily predictions.
 */

import { ai } from '@/ai/genkit';
import { DailyPredictionInputSchema, DailyPredictionOutputSchema } from './schemas';
import { generatePrediction } from '@/../functions/src/numerology';
import { z } from 'zod';

export async function getDailyPrediction(input: z.infer<typeof DailyPredictionInputSchema>) {
  const prediction = generatePrediction({
    firstName: input.firstName,
    dob: input.dateOfBirth,
  });

  return DailyPredictionOutputSchema.parse(prediction);
}
