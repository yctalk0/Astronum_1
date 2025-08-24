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
        2: { planet: 'Moon', traits: 'sensitivity, support, bonding', triad: [2, 7, 2], colors: ['White', 'Light Blue'] },
        3: { planet: 'Jupiter', traits: 'learning, expansion, creativity, optimism', triad: [3, 6, 9], colors: ['Yellow', 'Gold'] },
        4: { planet: 'Rahu/Uranus', traits: 'order, systems, realism, work ethic', triad: [1, 4, 7], colors: ['Blue', 'Grey'] },
        5: { planet: 'Mercury', traits: 'communication, movement, adaptability', triad: [5, 1, 3], colors: ['Green'] },
        6: { planet: 'Venus', traits: 'relationships, harmony, money, beauty', triad: [3, 6, 9], colors: ['Pink', 'Light Blue'] },
        7: { planet: 'Ketu/Neptune', traits: 'inner work, analysis, intuition, research', triad: [1, 4, 7], colors: ['Brown', 'Grey'] },
        8: { planet: 'Saturn', traits: 'discipline, karma, responsibility', triad: [2, 8], colors: ['Black', 'Dark Blue'] },
        9: { planet: 'Mars', traits: 'drive, courage, completion, service', triad: [3, 6, 9], colors: ['Red', 'Maroon'] }
    };

    // 5) Lucky Numbers
    const reduceNumberStrict = (n: number) => {
        let current = n;
        // Also reduce master numbers for daily lucky numbers
        while (current > 9) {
            current = String(current).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
        }
        return current;
    };

    const yourTriad = planetData[destinyNumber as keyof typeof planetData].triad.map(reduceNumberStrict);
    const dayTriad = planetData[universalDay as keyof typeof planetData].triad.map(reduceNumberStrict);
    const personalDayTriad = planetData[personalDay as keyof typeof planetData].triad.map(reduceNumberStrict);
    
    const mergedTriad = [...new Set([...yourTriad, ...dayTriad, ...personalDayTriad])];
    const luckyNumbers = mergedTriad.sort((a, b) => a - b).slice(0, 4);

    // 6) Lucky Colors
    const yourColors = planetData[destinyNumber as keyof typeof planetData].colors;
    const dayColors = planetData[universalDay as keyof typeof planetData].colors;
    const personalDayColors = planetData[personalDay as keyof typeof planetData].colors;
    const luckyColors = [...new Set([...yourColors, ...dayColors, ...personalDayColors])].slice(0, 3);

    // 9) Percentages
    const traitProfiles = {
        1: { health: .75, energy: .90, money: .75, love: .65, emotions: .65, intuition: .65, mind: .80, job: .85, creativity: .70 },
        2: { health: .70, energy: .75, money: .70, love: .85, emotions: .90, intuition: .80, mind: .70, job: .65, creativity: .75 },
        3: { health: .70, energy: .80, money: .65, love: .70, emotions: .70, intuition: .75, mind: .85, job: .70, creativity: .95 },
        4: { health: .80, energy: .70, money: .70, love: .60, emotions: .60, intuition: .60, mind: .75, job: .80, creativity: .60 },
        5: { health: .85, energy: .85, money: .80, love: .80, emotions: .75, intuition: .75, mind: .90, job: .85, creativity: .85 },
        6: { health: .75, energy: .75, money: .85, love: .95, emotions: .85, intuition: .80, mind: .75, job: .70, creativity: .80 },
        7: { health: .65, energy: .60, money: .60, love: .60, emotions: .80, intuition: .90, mind: .80, job: .65, creativity: .75 },
        8: { health: .85, energy: .65, money: .75, love: .60, emotions: .60, intuition: .70, mind: .70, job: .80, creativity: .60 },
        9: { health: .80, energy: .95, money: .70, love: .70, emotions: .70, intuition: .60, mind: .70, job: .90, creativity: .85 }
    };

    const percentages = {
        health: 0,
        energy: 0,
        money: 0,
        love: 0,
        emotions: 0,
        intuition:.80,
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

    const favorableActivities = [
        "Plan & organize tasks",
        "Meditation or breathwork",
        "Creative writing/brainstorming",
        "Avoid impulsive spending"
    ];

    const todaysFocus = "Ground your creativity with structure and calm reflection.";

    const predictionText = `Today's energy encourages you to blend your creative impulses with practical planning. A structured approach will help you make the most of your innovative ideas.`;

    return {
      luckyNumbers,
      luckyColors: luckyColors.map(name => ({ name, hex: '' })), // Placeholder for hex
      favorableActivities: favorableActivities.join(', '),
      todaysFocus,
      auspiciousTiming: "10:00–12:00 and 15:00–17:00", // Placeholder
      predictionText,
      predictions: percentages,
    };
  }
);
