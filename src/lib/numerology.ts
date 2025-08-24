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
  const daySum = String(day).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  const monthSum = String(month).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  const yearSum = String(year).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  
  const total = daySum + monthSum + yearSum;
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
