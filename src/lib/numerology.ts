// src/lib/numerology.ts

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
      .split('')
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return currentNum;
}

/**
 * Parses a date string (YYYY-MM-DD) into its components.
 * @param dateString The date string.
 * @returns An object with day, month, and year.
 */
function parseDate(dateString: string): { day: number; month: number; year: number } {
  const [year, month, day] = dateString.split('-').map(Number);
  return { day, month, year };
}

/**
 * Calculates the Psychic Number (Day Number) from a date of birth.
 * @param dobString The date of birth string (YYYY-MM-DD).
 * @returns The Psychic Number.
 */
export function calculatePsychicNumber(dobString: string): number {
  const { day } = parseDate(dobString);
  return reduceNumber(day);
}

/**
 * Calculates the Expression Number (Name Number) from a name.
 * @param name The full name string.
 * @returns The Expression Number.
 */
export function calculateExpressionNumber(name: string): number {
  // Logic for calculating Expression Number
  return 0;
}
/**
 * Calculates the Life Path Number (Destiny Number) from a date of birth.
 * @param dobString The date of birth string (YYYY-MM-DD).
 * @returns The Life Path Number.
 */
export function calculateLifePathNumber(dobString: string): number {
  const { day, month, year } = parseDate(dobString);
  const reducedYear = reduceNumber(year);
  const total = day + month + reducedYear;
  return reduceNumber(total);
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
 * Calculates the Personal Year for a user for a given year.
 * @param dobString The date of birth string (YYYY-MM-DD).
 * @param currentYear The year to calculate for.
 * @returns The Personal Year number.
 */
export function calculatePersonalYear(dobString: string, currentYear: number): number {
  const { day, month } = parseDate(dobString);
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
 * @param dobString The date of birth string (YYYY-MM-DD).
 * @returns A map of digit occurrences.
 */
export function generateLuoShuGrid(dobString: string): Map<number, number> {
  const grid = new Map<number, number>();
  const dobDigits = dobString.replace(/-/g, '');

  for (let i = 1; i <= 9; i++) {
    grid.set(i, 0);
  }

  for (const digitChar of dobDigits) {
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
 * @param today The date for the prediction.
 * @returns A comprehensive numerology report.
 */
export function generateFullNumerologyReport(dobString: string, today: Date) {
  const psychicNumber = calculatePsychicNumber(dobString);
  const lifePathNumber = calculateLifePathNumber(dobString);
  
  const todaysVibration = getTodaysVibration(today);
  
  const personalYear = calculatePersonalYear(dobString, today.getFullYear());
  const personalMonth = calculatePersonalMonth(personalYear, today.getMonth() + 1);
  const personalDay = calculatePersonalDay(personalMonth, today.getDate());
  
  const luoShuGrid = generateLuoShuGrid(dobString);

  return {
    psychicNumber,
    lifePathNumber,
    todaysVibration,
    personalYear,
    personalMonth,
    personalDay,
    luoShuGrid: Object.fromEntries(luoShuGrid), // Convert Map to object for easier use
  };
}
