// functions/src/numerology_new.ts
// New numerology engine based on Chaldean numerology and daily cycle logic.

const CHALDEAN_MAPPING: { [key: string]: number } = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8
};

function reduceToSingleDigit(n: number): number {
    let value = Math.abs(Math.round(n));
    while (value > 9) {
        let sum = 0;
        String(value).split('').forEach(char => {
            if (/\d/.test(char)) {
                sum += Number(char);
            }
        });
        value = sum;
    }
    return value;
}

function formatTimeToAMPM(time: string): string {
    const [hourStr, minuteStr] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    if (minuteStr === '00') {
        return `${hour} ${suffix}`;
    }
    return `${hour}:${minuteStr} ${suffix}`;
}

function formatTimeRangeToAMPM(timeRange: string): string {
    const [startTime, endTime] = timeRange.split('-');
    return `${formatTimeToAMPM(startTime)} - ${formatTimeToAMPM(endTime)}`;
}

// Step 1: Core Number Calculations
export function calculateBirthNumber(day: number): number {
    return reduceToSingleDigit(day);
}

export function calculateDestinyNumber(day: number, month: number, year: number): number {
    const total = day + month + year;
    return reduceToSingleDigit(total);
}

export function calculateNameNumber(name: string): number {
    let sum = 0;
    const formattedName = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
    for (const char of formattedName) {
        sum += CHALDEAN_MAPPING[char] || 0;
    }
    return reduceToSingleDigit(sum);
}

// Step 2: Daily Cycle Numbers
export function calculateUniversalDay(date: Date): number {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return reduceToSingleDigit(day + month + year);
}

export function calculatePersonalYear(birthDay: number, birthMonth: number, currentYear: number): number {
    return reduceToSingleDigit(birthDay + birthMonth + currentYear);
}

export function calculatePersonalMonth(personalYear: number, currentMonth: number): number {
    return reduceToSingleDigit(personalYear + currentMonth);
}

export function calculatePersonalDay(personalMonth: number, currentDay: number): number {
    return reduceToSingleDigit(personalMonth + currentDay);
}

// Step 3: Daily Aspect Percentages
const TRAIT_MATRIX: { [key: number]: { [key: string]: number } } = {
    1: { Health: 0.8, Energy: 0.9, Money: 0.85, Love: 0.7, Emotions: 0.6, Intuition: 0.7, Mind: 0.9, Job: 0.85, Creativity: 0.75 },
    2: { Health: 0.7, Energy: 0.6, Money: 0.7, Love: 0.9, Emotions: 0.85, Intuition: 0.8, Mind: 0.7, Job: 0.6, Creativity: 0.6 },
    3: { Health: 0.75, Energy: 0.8, Money: 0.6, Love: 0.75, Emotions: 0.7, Intuition: 0.6, Mind: 0.85, Job: 0.7, Creativity: 0.95 },
    4: { Health: 0.85, Energy: 0.7, Money: 0.9, Love: 0.6, Emotions: 0.5, Intuition: 0.5, Mind: 0.7, Job: 0.9, Creativity: 0.5 },
    5: { Health: 0.6, Energy: 0.85, Money: 0.7, Love: 0.7, Emotions: 0.75, Intuition: 0.8, Mind: 0.8, Job: 0.75, Creativity: 0.8 },
    6: { Health: 0.7, Energy: 0.6, Money: 0.75, Love: 0.95, Emotions: 0.9, Intuition: 0.7, Mind: 0.6, Job: 0.7, Creativity: 0.7 },
    7: { Health: 0.6, Energy: 0.5, Money: 0.6, Love: 0.7, Emotions: 0.8, Intuition: 0.95, Mind: 0.9, Job: 0.6, Creativity: 0.6 },
    8: { Health: 0.9, Energy: 0.8, Money: 0.95, Love: 0.6, Emotions: 0.6, Intuition: 0.7, Mind: 0.8, Job: 0.95, Creativity: 0.7 },
    9: { Health: 0.8, Energy: 0.7, Money: 0.7, Love: 0.8, Emotions: 0.85, Intuition: 0.8, Mind: 0.8, Job: 0.7, Creativity: 0.9 }
};

export function calculateScores(destinyNumber: number, universalDay: number, personalDay: number, nameNumber: number): { [key: string]: number } {
    const aspects = ['Health', 'Energy', 'Money', 'Love', 'Emotions', 'Intuition', 'Mind', 'Job', 'Creativity'];
    const scores: { [key: string]: number } = {};

    for (const aspect of aspects) {
        const destinyTrait = TRAIT_MATRIX[destinyNumber]?.[aspect] || 0;
        const universalDayTrait = TRAIT_MATRIX[universalDay]?.[aspect] || 0;
        const personalDayTrait = TRAIT_MATRIX[personalDay]?.[aspect] || 0;
        const nameNumberTrait = TRAIT_MATRIX[nameNumber]?.[aspect] || 0;

        const finalScore =
            (0.40 * destinyTrait) +
            (0.25 * universalDayTrait) +
            (0.20 * personalDayTrait) +
            (0.15 * nameNumberTrait);

        scores[aspect] = Math.round(finalScore * 100);
    }

    return scores;
}

// Step 4: Lucky Elements
const HARMONY_TRIADS: { [key: number]: number[] } = {
    1: [1, 2, 3, 4, 5, 7, 9],
    2: [1, 2, 3, 4, 5, 6, 8],
    3: [1, 2, 3, 5, 6, 9],
    4: [1, 2, 4, 5, 6, 7, 8],
    5: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    6: [2, 3, 4, 5, 6, 8, 9],
    7: [1, 4, 5, 7, 9],
    8: [2, 4, 5, 6, 8],
    9: [1, 3, 5, 6, 7, 9]
};

export function getLuckyNumbers(birthNumber: number, destinyNumber: number, personalDay: number): number[] {
    const luckyNumbers = new Set<number>();

    // Add birth number, destiny number, and personal day to the set
    luckyNumbers.add(birthNumber);
    luckyNumbers.add(destinyNumber);
    luckyNumbers.add(personalDay);

    // Ensure there are at least 3 lucky numbers, adding from harmony triads if needed
    const harmony = HARMONY_TRIADS[birthNumber] || [];
    let i = 0;
    while (luckyNumbers.size < 3 && i < harmony.length) {
        luckyNumbers.add(harmony[i]);
        i++;
    }

    return Array.from(luckyNumbers).sort((a, b) => a - b);
}

const PLANETARY_COLORS: { [key: number]: string[] } = {
    1: ['Red', 'Orange', 'Gold'],
    2: ['Green', 'Silver', 'White'],
    3: ['Yellow', 'Gold'],
    4: ['Blue', 'Grey'],
    5: ['Light Blue', 'White', 'Silver'],
    6: ['Royal Blue', 'Pink'],
    7: ['Grey', 'Brown'],
    8: ['Dark Blue', 'Black'],
    9: ['Red', 'Rose']
};

export function getLuckyColors(birthNumber: number, destinyNumber: number, personalDay: number): string[] {
    const colors = new Set<string>();
    (PLANETARY_COLORS[birthNumber] || []).forEach(color => colors.add(color));
    (PLANETARY_COLORS[destinyNumber] || []).forEach(color => colors.add(color));
    (PLANETARY_COLORS[personalDay] || []).forEach(color => colors.add(color));
    return Array.from(colors);
}

// Step 5: Auspicious Timings
const HORA_SYSTEM = [
    { time: '05:00-07:00', planet: 'Mercury', aspects: ['Mind', 'Planning'], notes: 'Good for planning, studying, and organizing your thoughts.' },
    { time: '07:00-09:00', planet: 'Sun', aspects: ['Creativity', 'Energy'], notes: 'A favorable time for creative pursuits and leadership roles.' },
    { time: '09:00-11:00', planet: 'Venus', aspects: ['Love', 'Creativity'], notes: 'Ideal for artistic activities, relationships, and social harmony.' },
    { time: '11:00-13:00', planet: 'Moon', aspects: ['Emotions', 'Intuition'], notes: 'A good time for introspection, emotional connection, and intuitive work.' },
    { time: '13:00-15:00', planet: 'Mars', aspects: ['Energy', 'Job'], notes: 'Perfect for taking action, physical tasks, and career-related activities.' },
    { time: '15:00-17:00', planet: 'Jupiter', aspects: ['Money', 'Job'], notes: 'Favorable for financial matters, career growth, and seeking wisdom.' },
    { time: '17:00-19:00', planet: 'Saturn', aspects: ['Job', 'Discipline'], notes: 'A time for disciplined work, long-term planning, and building structure.' },
    { time: '19:00-21:00', planet: 'Sun', aspects: ['Creativity', 'Leadership'], notes: 'Another opportunity for creative expression and taking the lead.' },
    { time: '21:00-23:00', planet: 'Mercury', aspects: ['Mind', 'Planning'], notes: 'Good for planning, studying, and organizing your thoughts.' }
];

export function getAuspiciousTimings(scores: { [key: string]: number }): { slot: string, planet: string, notes: string, rating: number }[] {
    const topAspects = Object.entries(scores)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([aspect]) => aspect);

    const allSlots = HORA_SYSTEM.map(slot => {
        let rating = 1;
        for (const aspect of topAspects) {
            if (slot.aspects.includes(aspect)) {
                rating++;
            }
        }
        return {
            ...slot,
            rating: Math.min(5, rating + 1)
        };
    });

    const auspiciousSlots = allSlots.sort((a, b) => b.rating - a.rating).slice(0, 4);

    return auspiciousSlots.map(slot => {
        return {
            slot: formatTimeRangeToAMPM(slot.time),
            planet: slot.planet,
            notes: slot.notes,
            rating: slot.rating
        };
    });
}

// Step 6: Today's Focus
export function getTodaysFocus(universalDay: number, destinyNumber: number, personalDay: number): string {
    if (universalDay === destinyNumber) {
        return 'Today amplifies your core strengths.';
    }
    switch (personalDay) {
        case 1: return 'A day for new beginnings and leadership.';
        case 2: return 'Focus on relationships and cooperation.';
        case 3: return 'Creativity and communication flow easily.';
        case 4: return 'A practical day for hard work and organization.';
        case 5: return 'Expect change and embrace freedom.';
        case 6: return 'A day for home, family, and responsibility.';
        case 7: return 'Focus on intuition & research.';
        case 8: return 'A powerful day for finances and career.';
        case 9: return 'A day of completion and humanitarianism.';
        default: return 'Blend creative impulses with structured planning.';
    }
}

// Step 7: Compatibility
export function getCompatibility(birthNumber: number, destinyNumber: number): { most: number[], challenging: number[] } {
    let most = HARMONY_TRIADS[birthNumber] || [];
    
    // Special condition for Birth Number and Destiny Number being 3
    if (birthNumber === 3 && destinyNumber === 3) {
        most = most.filter(n => n !== 6);
    }

    const challenging: number[] = [];
    for (let i = 1; i <= 9; i++) {
        if (!most.includes(i)) {
            challenging.push(i);
        }
    }
    return { most: most.slice(0, 3), challenging };
}

// Step 8: Career Suggestions
const CAREER_SUGGESTIONS: { [key: number]: string[] } = {
    1: ['Entrepreneur', 'Manager', 'Director', 'Team Lead'],
    2: ['Diplomat', 'Counselor', 'Mediator', 'Artist'],
    3: ['Writer', 'Musician', 'Actor', 'Designer'],
    4: ['Builder', 'Engineer', 'Accountant', 'Manager'],
    5: ['Journalist', 'Promoter', 'Investigator', 'Salesperson'],
    6: ['Teacher', 'Healer', 'Decorator', 'Social Worker'],
    7: ['Researcher', 'Analyst', 'Philosopher', 'Scientist'],
    8: ['Executive', 'Banker', 'Real Estate Agent', 'Judge'],
    9: ['Humanitarian', 'Doctor', 'Lawyer', 'Activist']
};

export function getCareerSuggestions(destinyNumber: number): string[] {
    return CAREER_SUGGESTIONS[destinyNumber] || [];
}

// Step 9: Meta Data
export function getMetaData(): { generatedAt: string, version: string } {
    return {
        generatedAt: new Date().toISOString(),
        version: '1.1.0'
    };
}


interface GeneratePredictionOptions {
    firstName: string;
    dob: string; // Expects DD-MM-YYYY
}

export function generatePrediction(options: GeneratePredictionOptions): object {
    const { firstName, dob } = options;

    if (!dob || typeof dob !== 'string' || dob.split('-').length !== 3) {
        throw new Error('Invalid or missing date of birth. Expected format: DD-MM-YYYY');
    }

    const [day, month, year] = dob.split('-').map(Number);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) {
        throw new Error('Invalid date components. Please ensure the date is numeric.');
    }

    const today = new Date();

    // Core Numbers
    const birthNumber = calculateBirthNumber(day);
    const destinyNumber = calculateDestinyNumber(day, month, year);
    const nameNumber = calculateNameNumber(firstName);

    // Daily Cycle Numbers
    const universalDay = calculateUniversalDay(today);
    const personalYear = calculatePersonalYear(day, month, today.getFullYear());
    const personalMonth = calculatePersonalMonth(personalYear, today.getMonth() + 1);
    const personalDay = calculatePersonalDay(personalMonth, today.getDate());

    // Scores
    const scores = calculateScores(destinyNumber, universalDay, personalDay, nameNumber);

    // Lucky Elements
    const luckyNumbers = getLuckyNumbers(birthNumber, destinyNumber, personalDay);
    const luckyColors = getLuckyColors(birthNumber, destinyNumber, personalDay);

    // Auspicious Timings
    const auspiciousSlots = getAuspiciousTimings(scores);

    // Today's Focus
    const todayFocus = getTodaysFocus(universalDay, destinyNumber, personalDay);

    // Favorable Activities
    const topAspects = Object.entries(scores)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 2)
        .map(([aspect]) => aspect);

    const favorableActivitiesList: string[] = [];
    if (topAspects.includes('Creativity')) {
        favorableActivitiesList.push('Creative writing', 'Art/design', 'Brainstorming sessions');
    }
    if (topAspects.includes('Mind')) {
        favorableActivitiesList.push('Brainstorming sessions', 'Meditation');
    }
    if (favorableActivitiesList.length === 0) {
        favorableActivitiesList.push('Meditation');
    }
    const favorableActivities = favorableActivitiesList.join(', ');

    // Compatibility
    const compatibility = getCompatibility(birthNumber, destinyNumber);

    // Career
    const career = getCareerSuggestions(destinyNumber);
    
    // Meta
    const meta = getMetaData();


    return {
        date: today.toISOString().split('T')[0],
        name: firstName,
        birthNumber,
        destinyNumber,
        nameNumber,
        universalDay,
        personalYear,
        personalMonth,
        personalDay,
        scores,
        favorableActivities,
        luckyNumbers,
        luckyColors,
        auspiciousSlots,
        todayFocus,
        compatibility,
        career,
        meta,
    };
}
