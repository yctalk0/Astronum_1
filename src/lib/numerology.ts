
const CHALDEAN_LETTER_VALUES: { [key: string]: number } = {
  'A': 1, 'I': 1, 'J': 1, 'Q': 1, 'Y': 1,
  'B': 2, 'K': 2, 'R': 2,
  'C': 3, 'G': 3, 'L': 3, 'S': 3,
  'D': 4, 'M': 4, 'T': 4,
  'E': 5, 'H': 5, 'N': 5, 'X': 5,
  'U': 6, 'V': 6, 'W': 6,
  'O': 7, 'Z': 7,
  'F': 8, 'P': 8,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const MASTER_NUMBERS = new Set([11, 22, 33]);

function reduceToSingleDigit(num: number): number {
  if (MASTER_NUMBERS.has(num)) {
    return num;
  }
  
  let currentNum = num;
  while (currentNum > 9) {
    if (MASTER_NUMBERS.has(currentNum)) {
      return currentNum;
    }
    currentNum = String(currentNum)
      .split('')
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return currentNum;
}

export function calculateLifePathNumber(date: Date): number {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();

  const reducedMonth = reduceToSingleDigit(month);
  const reducedDay = reduceToSingleDigit(day);
  const reducedYear = reduceToSingleDigit(
    String(year).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0)
  );

  const total = reducedMonth + reducedDay + reducedYear;
  return reduceToSingleDigit(total);
}

function sumLetterValues(name: string, lettersToSum: 'all' | 'vowels' | 'consonants'): number {
    const sanitizedName = name.toUpperCase().replace(/[^A-Z]/g, '');
    let sum = 0;

    for (const letter of sanitizedName) {
        const isVowel = VOWELS.has(letter);
        if (
            (lettersToSum === 'all') ||
            (lettersToSum === 'vowels' && isVowel) ||
            (lettersToSum === 'consonants' && !isVowel)
        ) {
            sum += CHALDEAN_LETTER_VALUES[letter] || 0;
        }
    }

    return reduceToSingleDigit(sum);
}


export function calculateExpressionNumber(name: string): number {
    return sumLetterValues(name, 'all');
}

export function calculatePersonalityNumber(name: string): number {
    return sumLetterValues(name, 'consonants');
}
