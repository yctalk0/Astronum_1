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
 * Parses a date string (YYYY-MM-DD or DD-MM-YYYY) into its components.
 * @param date The date object or string.
 * @returns An object with day, month, and year.
 */
function parseDate(date: Date | string): { day: number; month: number; year: number } {
    if (typeof date === 'string') {
        let parts: string[];
        if (date.includes('-')) {
            parts = date.split('-');
        } else if (date.includes('/')) {
            parts = date.split('/');
        } else {
            // Handle cases with no separator like DDMMYYYY
            const day = parseInt(date.substring(0, 2), 10);
            const month = parseInt(date.substring(2, 4), 10);
            const year = parseInt(date.substring(4, 8), 10);
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                return { day, month, year };
            }
            return { day: NaN, month: NaN, year: NaN };
        }

        if (parts.length === 3) {
            const part1 = parseInt(parts[0], 10);
            const part2 = parseInt(parts[1], 10);
            const part3 = parseInt(parts[2], 10);
            
            // Heuristic to determine format: YYYY-MM-DD vs DD-MM-YYYY
            if (part3 > 1000) { // Likely DD-MM-YYYY
                return { day: part1, month: part2, year: part3 };
            } else if (part1 > 1000) { // Likely YYYY-MM-DD
                return { day: part3, month: part2, year: part1 };
            } else { // Assume DD-MM-YYYY if year is not 4 digits
                return { day: part1, month: part2, year: part3 };
            }
        }
    } else if (date instanceof Date) {
        const d = date;
        const year = d.getUTCFullYear();
        const month = d.getUTCMonth() + 1;
        const day = d.getUTCDate();
        return { day, month, year };
    }
    
    // Fallback for invalid formats
    return { day: NaN, month: NaN, year: NaN };
}

/**
 * Calculates the Psychic Number (Birth Number / Moolank) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD or DD/MM/YYYY).
 * @returns The Psychic Number.
 */
export function calculatePsychicNumber(dob: Date | string): number {
  const { day } = parseDate(dob);
  if (isNaN(day)) return NaN;
  return REDUCE(day);
}

/**
 * Calculates the Life Path Number (Destiny Number / Bhagyank) from a date of birth.
 * @param dob The date of birth object or string (YYYY-MM-DD or DD/MM/YYYY).
 * @returns The Life Path Number.
 */
export function calculateLifePathNumber(dob: Date | string): number {
  const { day, month, year } = parseDate(dob);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return NaN;
  
  const dobString = `${day}${month}${year}`;
  const sum = dobString.split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  return REDUCE(sum);
}

const chaldeanValues: { [key: string]: number } = {
    'a': 1, 'i': 1, 'j': 1, 'q': 1, 'y': 1,
    'b': 2, 'k': 2, 'r': 2,
    'c': 3, 'g': 3, 'l': 3, 's': 3,
    'd': 4, 'm': 4, 't': 4,
    'e': 5, 'h': 5, 'n': 5, 'x': 5,
    'u': 6, 'v': 6, 'w': 6,
    'o': 7, 'z': 7,
    'f': 8, 'p': 8
};

/**
 * Calculates the Expression Number (Destiny Number from name) from a full name using Chaldean system.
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
    if (isNaN(day) || isNaN(month) || isNaN(year)) return NaN;
    const total = day + month + year;
    return REDUCE(total);
}

/**
 * Calculates the Personal Year for a user for a given year.
 * @param dob The date of birth object or string (YYYY-MM-DD or DD/MM/YYYY).
 * @param currentYear The year to calculate for.
 * @returns The Personal Year number.
 */
export function calculatePersonalYear(dob: Date | string, currentYear: number): number {
  const { day, month } = parseDate(dob);
  if (isNaN(day) || isNaN(month)) return NaN;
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
  if (isNaN(personalYear)) return NaN;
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
  if (isNaN(personalMonth)) return NaN;
  const total = personalMonth + REDUCE(currentDay);
  return REDUCE(total);
}
export function getMostCompatibleNumbers(psychicNumber: number, lifePathNumber: number): number[] {
    let compatibleNumbers: number[] = [];

    // Example compatibility logic (can be replaced with a more detailed system)
    const compatibility: { [key: number]: number[] } = {
        1: [2, 3, 9],
        2: [1, 5, 6],
        3: [1, 2, 9],
        4: [5, 6, 8],
        5: [1, 4, 6],
        6: [2, 4, 5],
        7: [3, 6, 9],
        8: [4, 5, 7],
        9: [1, 2, 3]
    };

    if (compatibility[psychicNumber]) {
        compatibleNumbers = compatibility[psychicNumber];
    }

    // Special condition for Birth Number and Destiny Number being 3
    if (psychicNumber === 3 && lifePathNumber === 3) {
        compatibleNumbers = compatibleNumbers.filter(n => n !== 6);
    }

    return compatibleNumbers.slice(0, 3); // Ensure only three numbers are returned
}
