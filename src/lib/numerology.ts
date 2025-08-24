// src/lib/numerology.ts

/**
 * Reduces any number to a single digit (the core numerology move)
 * @param n The number to reduce.
 * @returns The single-digit result.
 */
export function REDUCE(n: number): number {
  let currentNum = n;
  // Master numbers 11, 22 are not reduced in some systems, but for this app we will reduce them.
  while (currentNum > 9 && currentNum !== 11 && currentNum !== 22) {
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
  let score = 3; // Start with moderate as a base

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
    
    const getAmPm = (h: number) => (h < 12 || h === 24 ? "AM" : "PM");
    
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
