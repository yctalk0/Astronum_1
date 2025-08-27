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
        2: { planet: 'Moon', traits: 'sensitivity, support, bonding', triad: [2, 7, 2], colors: ['White', 'Light Blue'] },
        3: { planet: 'Jupiter', traits: 'learning, expansion, creativity, optimism', triad: [3, 6, 9], colors: ['Yellow', 'Gold'] },
        4: { planet: 'Rahu/Uranus', traits: 'order, systems, realism, work ethic', triad: [1, 4, 7], colors: ['Blue', 'Grey'] },
        5: { planet: 'Mercury', traits: 'communication, movement, adaptability', triad: [5, 1, 3], colors: ['Green'] },
        6: { planet: 'Venus', traits: 'relationships, harmony, money, beauty', triad: [3, 6, 9], colors: ['Pink', 'Light Blue'] },
        7: { planet: 'Ketu/Neptune', traits: 'inner work, analysis, intuition, research', triad: [1, 4, 7], colors: ['Brown', 'Grey'] },
        8: { planet: 'Saturn', traits: 'discipline, karma, responsibility', triad: [2, 8], colors: ['Black', 'Dark Blue'] },
        9: { planet: 'Mars', traits: 'drive, courage, completion, service', triad: [3, 6, 9], colors: ['Red', 'Maroon'] }
    };
    
    const colorHexMap: { [key: string]: string } = {
        'Red': '#EF4444', 'Gold': '#F59E0B', 'White': '#FFFFFF', 'Light Blue': '#3B82F6',
        'Yellow': '#FBBF24', 'Blue': '#2563EB', 'Grey': '#6B7280', 'Green': '#10B981',
        'Pink': '#EC4899', 'Brown': '#78350F', 'Black': '#000000', 'Dark Blue': '#1E3A8A',
        'Maroon': '#881337'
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

    // Helper: normalize numbers to keys that exist in planetData.
    // Keep masters mapped to nearest archetype (11 -> 2, 22 -> 4, 33 -> 6) and reduce other numbers to 1..9.
    const normalizeToKey = (n: number) => {
      if (n === 11) return 2;
      if (n === 22) return 4;
      if (n === 33) return 6;
      let v = Math.abs(Math.round(n));
      while (v > 9) {
        v = String(v).split('').reduce((acc, d) => acc + Number(d), 0);
      }
      return v;
    };

    const getTriadFor = (n: number) => {
      const k = normalizeToKey(n) as keyof typeof planetData;
      const entry = planetData[k];
      if (entry && Array.isArray(entry.triad) && entry.triad.length > 0) {
        return entry.triad.map(reduceNumberStrict);
      }
      // fallback: reduce the number itself to a single digit
      return [reduceNumberStrict(n)];
    };

    const yourTriad = getTriadFor(destinyNumber);
    const dayTriad = getTriadFor(universalDay);
    const personalDayTriad = getTriadFor(personalDay);

    const mergedTriad = [...new Set([...yourTriad, ...dayTriad, ...personalDayTriad])];

    // Deterministic selection of lucky numbers based on user seed + numerology
    const localSeed = (firstName || '') + String(dateOfBirth) + String(destinyNumber) + String(personalDay);
    function seedHash(s: string) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h;
    }
    const rndLocal = (label: string) => seedHash(localSeed + label) / 0xFFFFFFFF;

    // Ensure we have at least numbers 1-9 available
    const allNumbers = [...mergedTriad];
    for (let n = 1; n <= 9; n++) if (!allNumbers.includes(n)) allNumbers.push(n);

    const scoredNums = allNumbers.map((num, idx) => {
      const base = rndLocal('num' + idx);
      const numerologyInfluence = ((destinyNumber % 5) + (personalDay % 4)) / 10;
      return { num, score: base + numerologyInfluence };
    });

    const luckyNumbers = scoredNums
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(s => s.num);

    // 6) Lucky Colors
    // Safe color lookup using the same normalization strategy as triads.
    const getColorsFor = (n: number) => {
      const k = normalizeToKey(n) as keyof typeof planetData;
      const entry = planetData[k];
      if (entry && Array.isArray(entry.colors) && entry.colors.length > 0) {
        return entry.colors;
      }
      // fallback: empty array
      return [];
    };

    const yourColors = getColorsFor(destinyNumber);
    const dayColors = getColorsFor(universalDay);
    const personalDayColors = getColorsFor(personalDay);
    const combinedColors = [...new Set([...yourColors, ...dayColors, ...personalDayColors])];

    const scoredColors = combinedColors.map((c, idx) => {
      const base = rndLocal('col' + idx);
      const influence = ((destinyNumber % 3) * 0.1) + ((personalDay % 2) * 0.05);
      return { color: c, score: base + influence };
    });

    const luckyColors = scoredColors.sort((a,b)=>b.score - a.score).slice(0,3).map(s=>s.color);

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

    const activityPool = [
        "Plan & organize tasks",
        "Meditation or breathwork",
        "Creative writing/brainstorming",
        "Avoid impulsive spending",
        "Connect with a mentor/seek advice",
        "Physical exercise or yoga",
        "Deep work on a priority task",
        "Networking or social outreach",
        "Declutter and organize your space",
        "Study or take an online course",
        "Artistic practice (painting, music)",
        "Reflective journaling",
        "Mindful walking in nature",
        "Financial review and budgeting",
        "Experiment with a new recipe"
    ];
    
    // Deterministic hash based on firstName + dateOfBirth so output differs per user but is repeatable
    const seed = (firstName || '') + String(dateOfBirth);
    function hashString(s: string) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h;
    }
    const rnd = (n: number) => hashString(seed + n) / 0xFFFFFFFF;
    
    // Score activities by combining hash-derived randomness and numerology influences (destinyNumber, personalDay)
    const scored = activityPool.map((act, idx) => {
      const base = rnd(idx);
      const numerologyInfluence = ((destinyNumber % 3) + (personalDay % 2)) / 5;
      return { act, score: base + numerologyInfluence };
    });
    
    const favorableActivities = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(s => s.act);

    // Generate today's focus and predictionText deterministically
    const focusTemplates = [
      "Ground your creativity with structure and calm reflection.",
      "Prioritize one important creative task and protect it from interruptions.",
      "Use practical planning to turn inspiration into a concrete result today.",
      "Connect with others to refine and share your ideas.",
      "Balance action with rest: take deliberate steps toward long-term goals."
    ];
    const predictionTemplates = [
      `Today's energy encourages you to blend your creative impulses with practical planning. A structured approach will help you make the most of your innovative ideas.`,
      `A focused, methodical approach will amplify your creative output; small disciplined steps bring large rewards today.`,
      `You're encouraged to communicate your ideas clearly; collaboration will accelerate progress.`,
      `Energy favors learning and experimentation—try a new method or tool to expand your skills.`,
      `Take time for reflection and self-care; clarity will arise and inform better decisions later.`
    ];

    // pick indices from seed
    const pickIndex = (label: string, max: number) => Math.abs(seedHash(((firstName||'')+String(dateOfBirth)+label))) % max;
    const focusIdx = pickIndex('focus', focusTemplates.length);
    const predIdx = pickIndex('pred', predictionTemplates.length);

    const todaysFocus = focusTemplates[focusIdx];
    const predictionText = predictionTemplates[predIdx];

    const auspiciousOptions = [
      "10:00–12:00 and 15:00–17:00",
      "08:00–10:00 and 18:00–20:00",
      "11:00–13:00",
      "14:00–16:00",
      "09:00–11:00 and 16:00–18:00"
    ];
    const auspiciousTiming = auspiciousOptions[pickIndex('ausp', auspiciousOptions.length)];

    return {
      luckyNumbers,
      luckyColors: luckyColors.map(name => ({ name, hex: colorHexMap[name] || '#FFFFFF' })),
      favorableActivities: favorableActivities.join(', '),
      todaysFocus,
      auspiciousTiming: auspiciousTiming,
      predictionText,
      predictions: percentages,
    };
  }
);

export async function getDailyPrediction(input: z.infer<typeof DailyPredictionInputSchema>) {
  // Wrapper to call the genkit-defined flow from server code / API routes.
  return getDailyPredictionFlow(input);
}
