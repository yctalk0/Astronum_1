// This is a server-side file.
'use server';

/**
 * @fileOverview Generates personalized numerology insights based on calculated core numbers.
 *
 * - generateNumerologyInsights - A function that takes core numbers and generates personalized insights.
 * - GenerateNumerologyInsightsInput - The input type for the generateNumerologyInsights function.
 * - GenerateNumerologyInsightsOutput - The return type for the generateNumerologyInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNumerologyInsightsInputSchema = z.object({
  lifePathNumber: z.number().describe('The Life Path Number.'),
  expressionNumber: z.number().describe('The Expression Number.'),
  personalityNumber: z.number().describe('The Personality Number.'),
});
export type GenerateNumerologyInsightsInput = z.infer<typeof GenerateNumerologyInsightsInputSchema>;

const GenerateNumerologyInsightsOutputSchema = z.object({
  lifePathInsight: z.string().describe('Insight for the Life Path Number.'),
  expressionInsight: z.string().describe('Insight for the Expression Number.'),
  personalityInsight: z.string().describe('Insight for the Personality Number.'),
});
export type GenerateNumerologyInsightsOutput = z.infer<typeof GenerateNumerologyInsightsOutputSchema>;

export async function generateNumerologyInsights(
  input: GenerateNumerologyInsightsInput
): Promise<GenerateNumerologyInsightsOutput> {
  return generateNumerologyInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNumerologyInsightsPrompt',
  input: {schema: GenerateNumerologyInsightsInputSchema},
  output: {schema: GenerateNumerologyInsightsOutputSchema},
  prompt: `You are an expert numerologist. Provide personalized insights based on the provided numerology numbers.

Life Path Number: {{{lifePathNumber}}}
Expression Number: {{{expressionNumber}}}
Personality Number: {{{personalityNumber}}}

Provide a detailed insight for each number.
`,
});

const generateNumerologyInsightsFlow = ai.defineFlow(
  {
    name: 'generateNumerologyInsightsFlow',
    inputSchema: GenerateNumerologyInsightsInputSchema,
    outputSchema: GenerateNumerologyInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
