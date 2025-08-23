
import { z } from 'genkit';

export const DailyPredictionInputSchema = z.object({
  dateOfBirth: z.string().describe("The date of birth of the user in YYYY-MM-DD format."),
  firstName: z.string().describe("The first name of the user."),
});

export const DailyPredictionOutputSchema = z.object({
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
  favorableActivities: z.string(),
  auspiciousTiming: z.string(),
});

export type DailyPredictionOutput = z.infer<typeof DailyPredictionOutputSchema>;
