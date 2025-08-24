
// This is a copy of the numerology logic from the client-side,
// adapted for the backend environment.

/**
 * Reduces a number by summing its digits until it becomes a single digit.
 * Handles multi-step reductions like 66 -> 12 -> 3.
 * @param num The number to reduce.
 * @returns The single-digit result.
 */
function reduceNumber(num: number): number {
  let currentNum = num;
  while (currentNum > 9) {
    currentNum = String(currentNum)
      .split("")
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
  const d = typeof date === "string" ? new Date(date) : date;
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return {day, month, year};
}

/**
 * Calculates the Life Path Number (Destiny Number) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @returns The Life Path Number.
 */
export function calculateLifePathNumber(dob: Date | string): number {
  const {day, month, year} = parseDate(dob);
  const reducedDay = reduceNumber(day);
  const reducedMonth = reduceNumber(month);
  const reducedYear = reduceNumber(year);
  const total = reducedDay + reducedMonth + reducedYear;
  return reduceNumber(total);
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
 * Calculates the Expression Number from a name.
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
  return reduceNumber(nameValue);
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
  let score = 2; // Start with moderate as a base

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
    score = 1; // Caution
  }

  return score;
};

export const generateAuspiciousTimings = (lifePathNumber: number, expressionNumber: number) => {
  const today = new Date();
  const timings = [];

  for (let i = 0; i < 12; i++) {
    const startHour = (6 + i * 2) % 24;
    const endHour = (startHour + 2) % 24;

    const horaPlanet = getHoraPlanet(today, Math.floor(startHour / 2) * 2 - 6);
    const rating = getCompatibility(horaPlanet, lifePathNumber, expressionNumber);

    const formatHour = (h: number) => (h === 0 ? 12 : h > 12 ? h - 12 : h);
    const getAmPm = (h: number) => (h < 12 || h === 24 ? "AM" : "PM");

    const timeSlot = `${formatHour(startHour)} ${getAmPm(startHour)} - ${formatHour(endHour)} ${getAmPm(endHour)}`;

    timings.push({
      timeSlot,
      rating,
    });
  }

  return timings;
};
