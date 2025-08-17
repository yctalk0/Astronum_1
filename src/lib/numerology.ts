const LETTER_VALUES: { [key: string]: number } = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const MASTER_NUMBERS = new Set([11, 22, 33]);

function reduceToSingleDigit(num: number): number {
  if (MASTER_NUMBERS.has(num)) {
    return num;
  }
  
  let s = String(num);
  while (s.length > 1) {
    const sum = s.split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    if (MASTER_NUMBERS.has(sum)) {
      return sum;
    }
    s = String(sum);
  }
  return parseInt(s, 10);
}

export function calculateLifePathNumber(date: Date): number {
  const month = reduceToSingleDigit(date.getMonth() + 1);
  const day = reduceToSingleDigit(date.getDate());
  
  const yearStr = String(date.getFullYear());
  const yearSum = yearStr.split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  const year = reduceToSingleDigit(yearSum);

  const total = month + day + year;
  return reduceToSingleDigit(total);
}

function calculateNameNumber(name: string, useConsonants: boolean): number {
  const sanitizedName = name.toUpperCase().replace(/[^A-Z]/g, '');
  
  const sum = sanitizedName.split('').reduce((acc, letter) => {
    const isVowel = VOWELS.has(letter);
    if (useConsonants ? !isVowel : isVowel) {
        return acc;
    }
    // For expression number, we sum all letters. If useConsonants is false, it means sum vowels and consonants.
    // So we don't return here if it's a vowel and we are not calculating personality number.
    // For personality number, we only sum consonants.
    if(useConsonants) {
        if(!isVowel) {
            return acc + (LETTER_VALUES[letter] || 0);
        }
    } else { // Expression Number calculation
        return acc + (LETTER_VALUES[letter] || 0);
    }
    return acc;

  }, 0);

  return reduceToSingleDigit(sum);
}


function sumLetterValues(name: string, includeVowels: boolean, includeConsonants: boolean): number {
    const sanitizedName = name.toUpperCase().replace(/[^A-Z]/g, '');
    let sum = 0;

    for (const letter of sanitizedName) {
        const isVowel = VOWELS.has(letter);
        if ((includeVowels && isVowel) || (includeConsonants && !isVowel)) {
            sum += LETTER_VALUES[letter] || 0;
        }
    }

    return reduceToSingleDigit(sum);
}


export function calculateExpressionNumber(name: string): number {
    return sumLetterValues(name, true, true);
}

export function calculatePersonalityNumber(name: string): number {
    return sumLetterValues(name, false, true);
}
