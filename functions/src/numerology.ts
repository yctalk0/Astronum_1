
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

  const lifePathRel = relationships[lifePath];
  const expressionRel = relationships[expression];

  // Check for enemy relationship first (highest precedence for caution)
  if (lifePathRel.enemies.includes(planetNumber) || expressionRel.enemies.includes(planetNumber)) {
      return 1; // 1 star for Caution
  }

  // Check for direct match (highest positive score)
  if (lifePath === planetNumber || expression === planetNumber) {
      return 5; // 5 stars for Excellent
  }

  // Check for friend relationship
  if (lifePathRel.friends.includes(planetNumber) || expressionRel.friends.includes(planetNumber)) {
      score = 4; // 4 stars for Good
  }
  
  // Neutral relationships get 3 stars
   if (lifePathRel.neutral.includes(planetNumber) || expressionRel.neutral.includes(planetNumber)) {
      score = 3; // 3 stars for Moderate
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
