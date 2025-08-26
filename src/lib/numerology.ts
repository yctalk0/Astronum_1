
// src/lib/numerology.ts

/**
 * Reduces any number to a single digit (the core numerology move)
 * @param n The number to reduce.
 * @returns The single-digit result.
 */
export function REDUCE(n: number): number {
  let currentNum = n;
  // Reduce any multi-digit number to a single digit (1-9) by summing its digits repeatedly.
  while (currentNum > 9) {
    currentNum = String(currentNum)
      .split('')
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return currentNum;
}


/**
 * Parses a date string (YYYY-MM-DD) into its components.
 * @param date The date object or string.
 * @returns An object with day, month, and year.
 */
function parseDate(date: Date | string): { day: number; month: number; year: number } {
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    return { day, month, year };
}

/**
 * Calculates the Psychic Number (Birth Number / Moolank) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @returns The Psychic Number.
 */
export function calculatePsychicNumber(dob: Date | string): number {
  const { day } = parseDate(dob);
  return REDUCE(day);
}

/**
 * Calculates the Life Path Number (Destiny Number / Bhagyank) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @returns The Life Path Number.
 */
export function calculateLifePathNumber(dob: Date | string): number {
  const { day, month, year } = parseDate(dob);
  const daySum = REDUCE(day);
  const monthSum = REDUCE(month);
  const yearSum = REDUCE(year);
  
  const total = daySum + monthSum + yearSum;
  return REDUCE(total);
}

const chaldeanValues: { [key: string]: number } = {
    a: 1, i: 1, j: 1, q: 1, y: 1,
    b: 2, k: 2, r: 2,
    c: 3, g: 3, l: 3, s: 3,
    d: 4, m: 4, t: 4,
    e: 5, h: 5, n: 5, x: 5,
    u: 6, v: 6, w: 6,
    o: 7, z: 7,
    f: 8, p: 8,
};

/**
 * Calculates the Expression Number (Destiny Number from name) from a full name.
 * @param name The full name string.
 * @returns The Expression Number.
 */
export function calculateExpressionNumber(name: string): number {
  const nameValue = name
    .toLowerCase()
    .split('')
    .reduce((acc, char) => {
      return acc + (chaldeanValues[char] || 0);
    }, 0);
  return REDUCE(nameValue);
}


/**
 * Calculates the Personality Number from the consonants in a name.
 * @param name The full name string.
 * @returns The Personality Number.
 */
export function calculatePersonalityNumber(name: string): number {
    const consonants = "bcdfghjklmnpqrstvwxyz";
    const nameValue = name
        .toLowerCase()
        .split('')
        .reduce((acc, char) => {
            if (consonants.includes(char)) {
                return acc + (chaldeanValues[char] || 0);
            }
            return acc;
        }, 0);
    return REDUCE(nameValue);
}


/**
 * Calculates the Universal Day number for a given date.
 * @param date The date to calculate for.
 * @returns The Universal Day number.
 */
export function calculateUniversalDay(date: Date): number {
    const { day, month, year } = parseDate(date);
    const total = day + month + year;
    return REDUCE(total);
}

/**
 * Calculates the Personal Year for a user for a given year.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @param currentYear The year to calculate for.
 * @returns The Personal Year number.
 */
export function calculatePersonalYear(dob: Date | string, currentYear: number): number {
  const { day, month } = parseDate(dob);
  const total = REDUCE(day) + REDUCE(month) + REDUCE(currentYear);
  return REDUCE(total);
}

/**
 * Calculates the Personal Month for a user.
 * @param personalYear The user's Personal Year number.
 * @param currentMonth The month to calculate for (1-12).
 * @returns The Personal Month number.
 */
export function calculatePersonalMonth(personalYear: number, currentMonth: number): number {
  const total = personalYear + currentMonth;
  return REDUCE(total);
}

/**
 * Calculates the Personal Day for a user.
 * @param personalMonth The user's Personal Month number.
 * @param currentDay The day to calculate for (1-31).
 * @returns The Personal Day number.
 */
export function calculatePersonalDay(personalMonth: number, currentDay: number): number {
  const total = personalMonth + REDUCE(currentDay);
  return REDUCE(total);
}

// --- Auspicious Timings Logic ---

type Planet = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn";

const planetToNumber: Record<Planet, number> = {
  Sun: 1,
  Moon: 2,
  Jupiter: 3,
  Mars: 9, // In Chaldean, Mars is 9
  Mercury: 5,
  Venus: 6,
  Saturn: 8,
};

// Based on Hora system, starts from sunrise (approx 6 AM)
const horaOrder: Planet[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];

const getHoraPlanet = (date: Date, hour: number): Planet => {
  const dayOfWeek = date.getDay(); // Sunday is 0
  const sunriseHoraLord: Planet[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const firstHoraPlanet = sunriseHoraLord[dayOfWeek];
  const firstHoraIndex = horaOrder.indexOf(firstHoraPlanet);

  const hourIndex = (firstHoraIndex + hour) % 7;
  return horaOrder[hourIndex];
};

const getCompatibility = (planet: Planet, lifePath: number, expression: number): number => {
  const planetNumber = planetToNumber[planet];

  // Relationship definitions (simplified)
  const relationships: { [key: number]: { friends: number[]; enemies: number[]; neutral: number[] } } = {
      1: { friends: [2, 3, 4, 5, 7, 9], enemies: [6, 8], neutral: [] },
      2: { friends: [1, 3, 4, 5, 7], enemies: [8, 9], neutral: [6] },
      3: { friends: [1, 2, 5, 9], enemies: [4, 6, 7], neutral: [8] },
      4: { friends: [1, 2, 6, 7, 8], enemies: [3, 5, 9], neutral: [] },
      5: { friends: [1, 2, 3, 6], enemies: [4, 7, 8, 9], neutral: [] },
      6: { friends: [4, 5, 8], enemies: [1, 3, 9], neutral: [2, 7] },
      7: { friends: [1, 2, 4], enemies: [3, 5, 8, 9], neutral: [6] },
      8: { friends: [4, 6], enemies: [1, 2, 3, 5, 7, 9], neutral: [] },
      9: { friends: [1, 2, 3], enemies: [4, 5, 6, 7, 8], neutral: [] },
  };

  // Default to neutral
  let score = 2; // 2 stars for Neutral

  // Guard against invalid lifePath/expression values by falling back to neutral relations
  const defaultRel = { friends: [] as number[], enemies: [] as number[], neutral: [] as number[] };
  const lifePathRel = relationships[lifePath] ?? defaultRel;
  const expressionRel = relationships[expression] ?? defaultRel;

  // Check for enemy relationship first (highest precedence for caution)
  if ((lifePathRel.enemies || []).includes(planetNumber) || (expressionRel.enemies || []).includes(planetNumber)) {
      return 1; // 1 star for Caution
  }

  // Check for direct match (highest positive score)
  if (lifePath === planetNumber || expression === planetNumber) {
      return 5; // 5 stars for Excellent
  }

  // Check for friend relationship
  if ((lifePathRel.friends || []).includes(planetNumber) || (expressionRel.friends || []).includes(planetNumber)) {
      score = 4; // 4 stars for Good
  }
  
  // Neutral relationships get 3 stars
   if ((lifePathRel.neutral || []).includes(planetNumber) || (expressionRel.neutral || []).includes(planetNumber)) {
      score = Math.max(score, 3); // ensure at least 3
  }

  return score;
};

export const generateAuspiciousTimings = (lifePathNumber: number, expressionNumber: number) => {
  const today = new Date();
  const timings = [];
  const notes: {[key in Planet]: string} = {
    Sun: "Good for leadership tasks, meetings, and important announcements.",
    Moon: "Favorable for emotional connections, family matters, and creative work.",
    Mars: "Excellent for taking action, physical activities, and overcoming obstacles.",
    Mercury: "Best for communication, learning, business deals, and travel.",
    Jupiter: "Ideal for financial matters, spiritual growth, and seeking advice.",
    Venus: "Perfect for relationships, social events, artistic pursuits, and luxury.",
    Saturn: "Suitable for tasks requiring discipline, long-term planning, and hard work."
  };
  const colors: {[key in Planet]: string} = {
    Sun: "text-red-400",
    Moon: "text-blue-300",
    Mars: "text-red-500",
    Mercury: "text-green-400",
    Jupiter: "text-yellow-400",
    Venus: "text-pink-400",
    Saturn: "text-gray-400"
  };

  for (let i = 0; i < 12; i++) {
    const startHour24 = (6 + i * 2) % 24;
    const endHour24 = (startHour24 + 2) % 24;

    // The hora is determined by the number of hours passed since sunrise (6 AM)
    const hoursSinceSunrise = i * 2;
    const horaPlanet = getHoraPlanet(today, hoursSinceSunrise);
    const rating = getCompatibility(horaPlanet, lifePathNumber, expressionNumber);

    const formatHour = (h: number) => {
        const hour12 = h % 12 === 0 ? 12 : h % 12;
        return hour12;
    };
    
    const getAmPm = (h: number) => {
        if (h === 24) return "AM"; // Handle midnight case for end time
        return h < 12 || h === 24 ? "AM" : "PM";
    };
    
    // Handle the display for 12 AM correctly
    const finalEndHour = endHour24 === 0 ? 24 : endHour24;

    const timeSlot = `${formatHour(startHour24)}${getAmPm(startHour24)} - ${formatHour(finalEndHour)}${getAmPm(finalEndHour)}`;

    timings.push({
      timeSlot,
      rating,
      planet: horaPlanet,
      note: notes[horaPlanet],
      color: colors[horaPlanet]
    });
  }

  return timings;
};
