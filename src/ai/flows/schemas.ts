import { z } from 'genkit';

export const DailyPredictionInputSchema = z.object({
  dateOfBirth: z.string().describe("The date of birth of the user in DD-MM-YYYY format."),
  firstName: z.string().describe("The first name of the user."),
});

export const DailyPredictionOutputSchema = z.object({
  date: z.string(),
  name: z.string(),
  birthNumber: z.number(),
  destinyNumber: z.number(),
  nameNumber: z.number(),
  universalDay: z.number(),
  personalYear: z.number(),
  personalMonth: z.number(),
  personalDay: z.number(),
  scores: z.object({
    Health: z.number(),
    Energy: z.number(),
    Money: z.number(),
    Love: z.number(),
    Emotions: z.number(),
    Intuition: z.number(),
    Mind: z.number(),
    Job: z.number(),
    Creativity: z.number(),
  }),
  luckyNumbers: z.array(z.number()),
  luckyColors: z.array(z.string()),
  auspiciousSlots: z.array(z.object({
    slot: z.string(),
    planet: z.string(),
    rating: z.number(),
    notes: z.string(),
  })),
  todayFocus: z.string(),
  favorableActivities: z.string(),
  compatibility: z.object({
    most: z.array(z.number()),
    challenging: z.array(z.number()),
  }),
  career: z.array(z.string()),
  meta: z.object({
    generatedAt: z.string(),
    version: z.string(),
  }),
});

export type DailyPredictionOutput = z.infer<typeof DailyPredictionOutputSchema>;
