
// src/lib/numerology.ts

/**
 * Reduces a number by summing its digits until it becomes a single digit.
 * Master numbers 11, 22, 33 are exceptions and are not reduced.
 * @param num The number to reduce.
 * @returns The single-digit result or a master number.
 */
function reduceNumber(num: number): number {
  if (num === 11 || num === 22 || num === 33) {
    return num;
  }
  let currentNum = num;
  while (currentNum > 9) {
    currentNum = String(currentNum)
      .split('')
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    if (currentNum === 11 || currentNum === 22 || currentNum === 33) {
      return currentNum;
    }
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
  return reduceNumber(day);
}

const chaldeanMap: { [key: string]: number } = {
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
 * Calculates the Expression Number (Name Number / Namank) from a name using Chaldean numerology.
 * @param name The full name string.
 * @returns The Expression Number.
 */
export function calculateExpressionNumber(name: string): number {
  const lowerCaseName = name.toLowerCase().split(' ')[0]; // Use only the first name
  let sum = 0;
  for (const char of lowerCaseName) {
    if (chaldeanMap[char]) {
      sum += chaldeanMap[char];
    }
  }
  return reduceNumber(sum);
}
/**

 * Calculates the Life Path Number (Destiny Number / Bhagyank) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @returns The Life Path Number.
 */
export function calculateLifePathNumber(dob: Date | string): number {
    const { day, month, year } = parseDate(dob);
    const dobString = `${day}${month}${year}`;
    let sum = 0;
    for (const digit of dobString) {
        sum += parseInt(digit, 10);
    }
    return reduceNumber(sum);
}

/**
 * Calculates the universal vibration for a given date.
 * @param date The date to calculate for.
 * @returns An object with day, month, year, and total universal vibration numbers.
 */
export function getTodaysVibration(date: Date): { day: number; month: number; year: number; total: number } {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  const totalVibration = day + month + year;

  return {
    day: reduceNumber(day),
    month: reduceNumber(month),
    year: reduceNumber(year),
    total: reduceNumber(totalVibration),
  };
}

/**
 * Calculates the Personality Number from the consonants of a name.
 * @param name The full name string.
 * @returns The Personality Number.
 */
export function calculatePersonalityNumber(name: string): number {
  const consonants = 'bcdfghjklmnpqrstvwxyz';
  const lowerCaseName = name.toLowerCase();
  let sum = 0;
  for (const char of lowerCaseName) {
    if (consonants.includes(char) && chaldeanMap[char]) {
      sum += chaldeanMap[char];
    }
  }
  return reduceNumber(sum);
}
/**
 * Calculates the Personal Year for a user for a given year.
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @param currentYear The year to calculate for.
 * @returns The Personal Year number.
 */
export function calculatePersonalYear(dob: Date | string, currentYear: number): number {
  const { day, month } = parseDate(dob);
  const total = day + month + currentYear;
  return reduceNumber(total);
}

/**
 * Calculates the Personal Month for a user.
 * @param personalYear The user's Personal Year number.
 * @param currentMonth The month to calculate for (1-12).
 * @returns The Personal Month number.
 */
export function calculatePersonalMonth(personalYear: number, currentMonth: number): number {
  const total = personalYear + currentMonth;
  return reduceNumber(total);
}

/**
 * Calculates the Personal Day for a user.
 * @param personalMonth The user's Personal Month number.
 * @param currentDay The day to calculate for (1-31).
 * @returns The Personal Day number.
 */
export function calculatePersonalDay(personalMonth: number, currentDay: number): number {
  const total = personalMonth + reduceNumber(currentDay);
  return reduceNumber(total);
}

/**
 * Generates the Luo Shu Grid data from a date of birth.
 * Counts the occurrences of each digit (1-9).
 * @param dob The date of birth object or string (YYYY-MM-DD).
 * @returns A map of digit occurrences.
 */
export function generateLuoShuGrid(dob: Date | string): Map<number, number> {
    const grid = new Map<number, number>();
    const dateObj = typeof dob === 'string' ? new Date(dob) : dob;
    const dobString = [
        dateObj.getUTCFullYear(),
        String(dateObj.getUTCMonth() + 1).padStart(2, '0'),
        String(dateObj.getUTCDate()).padStart(2, '0')
    ].join('');

    for (let i = 1; i <= 9; i++) {
        grid.set(i, 0);
    }

    for (const digitChar of dobString) {
        const digit = parseInt(digitChar, 10);
        if (digit > 0) {
            grid.set(digit, (grid.get(digit) || 0) + 1);
        }
    }
    return grid;
}


/**
 * Generates a full, daily numerology prediction for a user.
 * @param dobString The user's date of birth (YYYY-MM-DD).
 * @param firstName The user's first name.
 * @param today The date for the prediction.
 * @returns A comprehensive numerology report.
 */
export function generateFullNumerologyReport(dobString: string, firstName: string, today: Date) {
  const dob = new Date(dobString);
  const psychicNumber = calculatePsychicNumber(dob);
  const lifePathNumber = calculateLifePathNumber(dob);
  const expressionNumber = calculateExpressionNumber(firstName);
  
  const todaysVibration = getTodaysVibration(today);
  
  const personalYear = calculatePersonalYear(dob, today.getFullYear());
  const personalMonth = calculatePersonalMonth(personalYear, today.getMonth() + 1);
  const personalDay = calculatePersonalDay(personalMonth, today.getDate());
  
  const luoShuGrid = generateLuoShuGrid(dob);

  return {
    psychicNumber,
    lifePathNumber,
    expressionNumber,
    todaysVibration,
    personalYear,
    personalMonth,
    personalDay,
    luoShuGrid: Object.fromEntries(luoShuGrid), // Convert Map to object for easier use
  };
}


// --- Auspicious Timings Logic ---

type Planet = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';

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
const horaOrder: Planet[] = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];

const getHoraPlanet = (date: Date, hour: number): Planet => {
  const dayOfWeek = date.getDay(); // Sunday is 0
  const sunriseHoraLord: Planet[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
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
        2: [1, 5],    // Moon
        3: [1, 2, 9], // Jupiter
        4: [5, 6, 7, 8], // Rahu (not used here, placeholder)
        5: [1, 6],    // Mercury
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

const getRatingDetails = (rating: number): { text: string; color: string } => {
    switch (rating) {
        case 5: return { text: 'Excellent', color: 'text-green-400' };
        case 4: return { text: 'Good', color: 'text-cyan-400' };
        case 3: return { text: 'Balanced', color: 'text-blue-400' };
        case 2: return { text: 'Moderate', color: 'text-yellow-400' };
        case 1: return { text: 'Caution', color: 'text-red-400' };
        default: return { text: 'Neutral', color: 'text-muted-foreground' };
    }
};


export const generateAuspiciousTimings = (lifePathNumber: number, expressionNumber: number) => {
    const today = new Date();
    const timings = [];

    const planetNotes: Record<Planet, string> = {
        Sun: "Leadership, visibility, important tasks.",
        Moon: "Emotions, intuition, home related tasks.",
        Mars: "Energy, action, avoid conflicts.",
        Mercury: "Communication, learning, new ideas.",
        Jupiter: "Expansion, wisdom, spiritual activities.",
        Venus: "Relationships, creativity, financial matters.",
        Saturn: "Discipline, responsibilities, long-term planning."
    };

    for (let i = 0; i < 12; i++) {
        const startHour = (6 + i * 2) % 24;
        const endHour = (startHour + 2) % 24;
        
        // Use the start hour to determine the Hora planet
        const horaPlanet = getHoraPlanet(today, Math.floor(startHour / 2) * 2 - 6);

        const rating = getCompatibility(horaPlanet, lifePathNumber, expressionNumber);
        const ratingDetails = getRatingDetails(rating);
        const note = planetNotes[horaPlanet];
        
        const formatHour = (h: number) => (h === 0 ? 12 : h > 12 ? h - 12 : h);
        const getAmPm = (h: number) => (h < 12 || h === 24 ? 'AM' : 'PM');
        
        const timeSlot = `${formatHour(startHour)} ${getAmPm(startHour)} - ${formatHour(endHour)} ${getAmPm(endHour)}`;

        timings.push({
            timeSlot,
            planet: horaPlanet,
            rating,
            ratingText: ratingDetails.text,
            color: ratingDetails.color,
            note
        });
    }

    return timings;
};
