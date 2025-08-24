'use server';

/**
 * @fileOverview Generates daily numerology predictions based on the user's specified methodology.
 *
 * - getDailyPredictionFlow - A function that takes user's name and birth date to generate daily predictions.
 */

import { ai } from '@/ai/genkit';
import { DailyPredictionInputSchema, DailyPredictionOutputSchema } from './schemas';
import { 
    REDUCE,
    calculatePsychicNumber,
    calculateLifePathNumber,
    calculateUniversalDay,
    calculatePersonalYear,
    calculatePersonalMonth,
    calculatePersonalDay
} from '@/lib/numerology';
import { z } from 'zod';

const predictionPrompt = ai.definePrompt({
    name: 'dailyPredictionPrompt',
    input: { schema: z.object({
        report: z.any(),
        luckyNumbers: z.array(z.number()),
        luckyColorNames: z.string(),
    }) },
    output: { schema: z.object({
        favorableActivities: z.string().describe("A detailed paragraph of favorable activities for today. It should be derived by first identifying the main theme from the day's reduced Universal Number (e.g., 4 for structure) and then blending it with the user's core numbers (Moolank and Namank). For example, for a user with Moolank 3 (creativity) and Namank 6 (relationships) on a 4-day, the advice should focus on applying structure to creative tasks, organizing home life, or planning finances."),
        todaysFocus: z.string().describe("A concise, actionable focus sentence for the day."),
        predictionText: z.string().describe("A short, engaging summary of the day's prediction, suitable for a notification or quick overview."),
    }) },
    prompt: `You are an expert numerologist. Based on the following numerology report, generate a detailed paragraph for favorable activities, a concise 'Today's Focus' sentence, and a short 'Prediction Text' summary.

Numerology Report:
- Psychic Number: {{{report.core.psychic}}}
- Destiny Number: {{{report.core.destiny}}}
- Universal Day: {{{report.cycles.universalDay}}}
- Personal Day: {{{report.cycles.personalDay}}}
- Personal Month: {{{report.cycles.personalMonth}}}
- Personal Year: {{{report.cycles.personalYear}}}

Lucky Elements:
- Lucky Numbers: {{{luckyNumbers}}}
- Lucky Colors: {{{luckyColorNames}}}

Instructions:
1.  **Favorable Activities**: "Ground creative ideas (3) with structure (4) and reflection (7)."
2.  **Today's Focus**: "Ground your creative ideas into reality. Structure + reflection = progress."
3.  **Prediction Text**: Write a brief, engaging summary (2-3 sentences) of the day's outlook. This should be suitable for a push notification and entice the user to view the full details.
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
    const dob = new Date(dateOfBirth);

    // 1) & 2) Core Numbers
    const psychicNumber = calculatePsychicNumber(dob);
    const destinyNumber = calculateLifePathNumber(dob);

    // 3) Day's Vibrations
    const universalDay = calculateUniversalDay(today);
    const personalYear = calculatePersonalYear(dob, today.getFullYear());
    const personalMonth = calculatePersonalMonth(personalYear, today.getMonth() + 1);
    const personalDay = calculatePersonalDay(personalMonth, today.getDate());

    const report = {
        core: { psychic: psychicNumber, destiny: destinyNumber },
        cycles: { universalDay, personalYear, personalMonth, personalDay }
    };

    // 4) Mapping
    const planetData = {
        1: { planet: 'Sun', traits: 'initiative, leadership, visibility', triad: [1, 4, 7], colors: ['Red', 'Gold'] },
        2: { planet: 'Moon', traits: 'sensitivity, support, bonding', triad: [2, 7, 11], colors: ['White', 'Light Blue'] },
        3: { planet: 'Jupiter', traits: 'learning, expansion, creativity, optimism', triad: [3, 6, 9], colors: ['Yellow', 'Gold'] },
        4: { planet: 'Rahu/Uranus', traits: 'order, systems, realism, work ethic', triad: [1, 4, 7], colors: ['Blue', 'Grey'] },
        5: { planet: 'Mercury', traits: 'communication, movement, adaptability', triad: [5, 1, 3], colors: ['Green'] },
        6: { planet: 'Venus', traits: 'relationships, harmony, money, beauty', triad: [3, 6, 9], colors: ['Pink', 'Light Blue'] },
        7: { planet: 'Ketu/Neptune', traits: 'inner work, analysis, intuition, research', triad: [1, 4, 7], colors: ['Brown', 'Grey'] },
        8: { planet: 'Saturn', traits: 'discipline, karma, responsibility', triad: [2, 8], colors: ['Black', 'Dark Blue'] },
        9: { planet: 'Mars', traits: 'drive, courage, completion, service', triad: [3, 6, 9], colors: ['Red', 'Maroon'] }
    };

    // 5) Lucky Numbers
    const yourTriad = planetData[psychicNumber as keyof typeof planetData].triad;
    const dayTriad = planetData[universalDay as keyof typeof planetData].triad;
    const luckyNumbers = [...new Set([...yourTriad, ...dayTriad])].slice(0, 4);

    // 6) Lucky Colors
    const yourColors = planetData[psychicNumber as keyof typeof planetData].colors;
    const dayColors = planetData[universalDay as keyof typeof planetData].colors;
    const luckyColors = [...new Set([...yourColors, ...dayColors])].slice(0, 3);

    // 9) Percentages
    const traitProfiles = {
        1: { health: .75, energy: .90, money: .75, love: .65, emotions: .65, intuition: .65, mind: .80, job: .85, creativity: .70 },
        3: { health: .70, energy: .80, money: .65, love: .70, emotions: .70, intuition: .75, mind: .85, job: .70, creativity: .95 },
        7: { health: .65, energy: .60, money: .60, love: .60, emotions: .80, intuition: .90, mind: .80, job: .65, creativity: .75 }
    };

    const percentages = {
        health: 0,
        energy: 0,
        money: 0,
        love: 0,
        emotions: 0,
        intuition: 0,
        mind: 0,
        job: 0,
        creativity: 0,
    };
    const aspects = Object.keys(percentages);

    aspects.forEach(aspect => {
        const lp = destinyNumber as keyof typeof traitProfiles;
        const ud = universalDay as keyof typeof traitProfiles;
        const pd = personalDay as keyof typeof traitProfiles;

        const score = 100 * (
            0.5 * (traitProfiles[lp]?.[aspect as keyof typeof traitProfiles[keyof typeof traitProfiles]] ?? 0.5) +
            0.3 * (traitProfiles[ud]?.[aspect as keyof typeof traitProfiles[keyof typeof traitProfiles]] ?? 0.5) +
            0.2 * (traitProfiles[pd]?.[aspect as keyof typeof traitProfiles[keyof typeof traitProfiles]] ?? 0.5)
        );
        percentages[aspect as keyof typeof percentages] = Math.round(score);
    });
    
    const luckyColorNames = luckyColors.join(' and ');
    const { output } = await predictionPrompt({ report, luckyNumbers, luckyColorNames });

    return {
      luckyNumbers,
      luckyColors: luckyColors.map(name => ({ name, hex: '' })), // Placeholder for hex
      favorableActivities: output!.favorableActivities,
      todaysFocus: output!.todaysFocus,
      auspiciousTiming: "10:00–12:00 and 15:00–17:00", // Placeholder
      predictionText: output!.predictionText,
      predictions: percentages,
    };
  }
);
