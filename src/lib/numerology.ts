
// src/lib/numerology.ts

/**
 * Reduces any number to a single digit (the core numerology move)
 * @param n The number to reduce.
 * @returns The single-digit result.
 */
export function REDUCE(n: number): number {
  let currentNum = n;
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
  const total = REDUCE(day) + REDUCE(month) + REDUCE(year);
  return REDUCE(total);
}

const VOWELS = "AEIOU";

const getLetterValue = (letter: string) => {
    const valueMap: { [key: string]: number } = {
        'A': 1, 'I': 1, 'J': 1, 'Q': 1, 'Y': 1,
        'B': 2, 'K': 2, 'R': 2,
        'C': 3, 'G': 3, 'L': 3, 'S': 3,
        'D': 4, 'M': 4, 'T': 4,
        'E': 5, 'H': 5, 'N': 5, 'X': 5,
        'U': 6, 'V': 6, 'W': 6,
        'O': 7, 'Z': 7,
        'F': 8, 'P': 8
    };
    return valueMap[letter.toUpperCase()] || 0;
};

/**
 * Calculates the Expression Number (Destiny Number) from a full name.
 * @param name The full name string.
 * @returns The Expression Number.
 */
export function calculateExpressionNumber(name: string): number {
    let total = 0;
    for (const char of name) {
        if (char.match(/[a-z]/i)) {
            total += getLetterValue(char);
        }
    }
    return REDUCE(total);
}

/**
 * Calculates the Personality Number from the consonants in a name.
 * @param name The full name string.
 * @returns The Personality Number.
 */
export function calculatePersonalityNumber(name: string): number {
  let total = 0;
  for (const char of name.toUpperCase()) {
    if (char >= 'A' && char <= 'Z' && !VOWELS.includes(char)) {
      total += getLetterValue(char);
    }
  }
  return REDUCE(total);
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
const ratingMeanings: { [key: number]: string } = {
  5: 'Excellent for major decisions and new beginnings.',
  4: 'Good for important tasks and social events.',
  3: 'Neutral, suitable for routine activities.',
  2: 'Moderate caution advised, avoid risks.',
  1: 'Caution advised, best for rest or introspection.',
};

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
  let score = 3; // Start with neutral as a base

  // Friends in numerology (simplified)
  const friends: Record<number, number[]> = {
    1: [2, 3, 9], // Sun
    2: [1, 5], // Moon
    3: [1, 2, 9], // Jupiter
    4: [5, 6, 7, 8], // Rahu (not used here, placeholder)
    5: [1, 6], // Mercury
    6: [5, 7, 8], // Venus
    7: [4, 6, 8], // Ketu (not used here, placeholder)
    8: [4, 5, 6], // Saturn
    9: [1, 2, 3], // Mars
  };

  if (lifePath === planetNumber || expression === planetNumber) {
    score = 5; // Excellent
  } else if (friends[lifePath]?.includes(planetNumber) || friends[expression]?.includes(planetNumber)) {
    score = 4; // Good
  } else if (friends[planetNumber]?.includes(lifePath) || friends[planetNumber]?.includes(expression)) {
    score = 4; // Good
  }
  // Enemies (simplified)
  const enemies: Record<number, number[]> = {
    1: [8],
    2: [8],
    8: [1, 2],
  };
  if (enemies[lifePath]?.includes(planetNumber) || enemies[expression]?.includes(planetNumber)) {
    score = 2; // Moderate caution
  }

  return score;
};

const getPlanetColor = (planet: Planet) => {
    const colorMap: Record<Planet, string> = {
        Sun: "text-orange-400",
        Moon: "text-blue-300",
        Mars: "text-red-400",
        Mercury: "text-green-400",
        Jupiter: "text-yellow-400",
        Venus: "text-pink-400",
        Saturn: "text-indigo-400"
    };
    return colorMap[planet];
};

export const generateAuspiciousTimings = (lifePathNumber: number, expressionNumber: number) => {
  const today = new Date();
  const timings = [];

  for (let i = 0; i < 12; i++) {
    const startHour = (6 + i * 2) % 24;
    const endHour = (startHour + 2) % 24;

    // Use the starting hour to determine the Hora planet for the 2-hour slot
    const planetHour = Math.floor(startHour / 2) * 2;
    const horaPlanet = getHoraPlanet(today, planetHour - 6);
    const rating = getCompatibility(horaPlanet, lifePathNumber, expressionNumber);

    const formatHour = (h: number) => (h === 0 ? 12 : h > 12 ? h - 12 : h);
    const getAmPm = (h: number) => (h < 12 || h === 24 ? "AM" : "PM");

    const timeSlot = `${formatHour(startHour)}${getAmPm(startHour)} - ${formatHour(endHour)}${getAmPm(endHour)}`;

    timings.push({
      timeSlot,
      planet: horaPlanet,
      color: getPlanetColor(horaPlanet),
      rating,
      note: ratingMeanings[rating],
    });
  }

  return timings;
};
