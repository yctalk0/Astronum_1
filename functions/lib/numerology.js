"use strict";
// numerology.ts
// Deterministic numerology generator (TypeScript) for Firebase Cloud Functions / Node backend.
// Implements the specification provided: Pythagorean name mapping, master numbers (11/22/33),
// LifePath/Birth/Name numbers, daily numbers, deterministic noise, profiles, lucky numbers/colors,
// auspicious windows, activities, compatibility and output JSON for UI.
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeScores = exports.personalDay = exports.universalDayFromDateString = exports.birthNumberFromDOB = exports.lifePathFromDOB = exports.nameToNumber = exports.digitsSumOfStringNums = exports.reduceNumberKeepingMasters = exports.generateDailyNumerology = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const PYA_MAPPING = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
    J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
    S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
};
function reduceNumberKeepingMasters(n) {
    // Reduce any multi-digit number to a single digit (1-9) by summing its digits repeatedly.
    let v = Math.abs(Math.round(n));
    while (v > 9) {
        let s = 0;
        String(v).split('').forEach(ch => { if (/\d/.test(ch))
            s += Number(ch); });
        v = s;
    }
    return v;
}
exports.reduceNumberKeepingMasters = reduceNumberKeepingMasters;
function digitsSumOfStringNums(...nums) {
    let s = 0;
    nums.forEach(n => {
        String(n).split('').forEach(ch => { if (/\d/.test(ch))
            s += Number(ch); });
    });
    return reduceNumberKeepingMasters(s);
}
exports.digitsSumOfStringNums = digitsSumOfStringNums;
function nameToNumber(firstName) {
    const f = String(firstName || '').toUpperCase().replace(/[^A-Z]/g, '');
    let sum = 0;
    for (const ch of f)
        sum += (PYA_MAPPING[ch] || 0);
    return reduceNumberKeepingMasters(sum);
}
exports.nameToNumber = nameToNumber;
/* Life Path and Birth */
function lifePathFromDOB(dd, mm, yyyy) {
    const d = digitsSumOfStringNums(dd);
    const m = digitsSumOfStringNums(mm);
    const y = digitsSumOfStringNums(yyyy);
    return reduceNumberKeepingMasters(d + m + y);
}
exports.lifePathFromDOB = lifePathFromDOB;
function birthNumberFromDOB(dd) {
    return reduceNumberKeepingMasters(digitsSumOfStringNums(dd));
}
exports.birthNumberFromDOB = birthNumberFromDOB;
/* Universal day from a target date string (expects YYYY-MM-DD). We'll treat input flexibly. */
function universalDayFromDateString(dateStr) {
    return digitsSumOfStringNums(dateStr);
}
exports.universalDayFromDateString = universalDayFromDateString;
function personalDay(lifePath, universalDay) {
    return reduceNumberKeepingMasters(lifePath + universalDay);
}
exports.personalDay = personalDay;
/* Deterministic small noise [-3..3] */
function deterministicNoise(seed) {
    // simple deterministic hash (32-bit int)
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) {
        h ^= seed.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    h = Math.abs(h >>> 0);
    return (h % 7) - 3;
}
function clamp(n, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(n)));
}
/* ====== profiles (explicit tables from spec) ====== */
const LIFE_PROFILES = {
    1: [80, 84, 78, 75, 72, 68, 86, 82, 70],
    2: [76, 78, 70, 84, 80, 72, 74, 70, 66],
    3: [70, 78, 65, 76, 75, 70, 80, 72, 92],
    4: [82, 76, 80, 68, 66, 62, 78, 86, 60],
    5: [74, 86, 72, 70, 74, 78, 84, 76, 88],
    6: [78, 72, 76, 90, 88, 76, 70, 74, 70],
    7: [68, 70, 60, 66, 72, 92, 90, 66, 64],
    8: [72, 74, 90, 70, 68, 72, 78, 90, 68],
    9: [70, 68, 72, 78, 82, 80, 84, 68, 86],
    // masters can map to nearest archetype or bespoke; we default to a composite later if needed
};
const NAME_PROFILES = {
    1: [75, 80, 78, 72, 70, 68, 84, 80, 72],
    2: [74, 76, 66, 82, 78, 74, 70, 68, 64],
    3: [66, 72, 62, 74, 72, 70, 78, 68, 88],
    4: [80, 74, 76, 70, 68, 66, 76, 82, 62],
    5: [72, 84, 70, 70, 74, 76, 82, 74, 86],
    6: [78, 70, 72, 88, 86, 74, 68, 70, 68],
    7: [60, 65, 62, 68, 74, 90, 95, 68, 64],
    8: [70, 74, 88, 72, 70, 74, 80, 88, 70],
    9: [68, 70, 72, 78, 82, 86, 84, 70, 90]
};
const DAY_PROFILES = {
    1: [72, 88, 70, 74, 72, 76, 86, 85, 80],
    2: [70, 76, 66, 86, 82, 78, 74, 72, 68],
    3: [68, 80, 64, 78, 76, 74, 82, 70, 92],
    4: [82, 74, 78, 70, 68, 66, 78, 86, 64],
    5: [74, 86, 72, 72, 74, 80, 84, 76, 88],
    6: [76, 72, 76, 90, 88, 76, 70, 74, 72],
    7: [66, 70, 62, 68, 74, 92, 90, 66, 64],
    8: [72, 74, 90, 70, 68, 72, 78, 90, 68],
    9: [70, 68, 74, 80, 84, 82, 86, 68, 88]
};
const CATEGORY_NAMES = ['Health', 'Energy', 'Money', 'Love', 'Emotions', 'Intuition', 'Mind', 'Job', 'Creativity'];
/* ====== colors, compatibility, career & activities ====== */
const NUMBER_TO_COLORS = {
    1: ['Red'], 2: ['Orange'], 3: ['Yellow', 'Gold'], 4: ['Green'], 5: ['Turquoise', 'Teal'], 6: ['Pink', 'Rose'],
    7: ['Indigo', 'Deep Blue'], 8: ['Purple', 'Violet'], 9: ['Silver', 'White', 'Gold'],
    11: ['Gold', 'White'], 22: ['Deep Green', 'Brown'], 33: ['Soft Gold', 'Rose']
};
const COMPATIBILITY = {
    1: { most: [5, 3], challenging: [4, 8] },
    2: { most: [6, 8], challenging: [5, 7] },
    3: { most: [1, 5], challenging: [4, 8] },
    4: { most: [8, 2], challenging: [3, 5] },
    5: { most: [1, 3], challenging: [4, 6] },
    6: { most: [2, 9], challenging: [5, 7] },
    7: { most: [7, 9], challenging: [2, 8] },
    8: { most: [4, 2], challenging: [3, 6] },
    9: { most: [3, 6], challenging: [2, 4] },
    11: { most: [2, 7], challenging: [4, 8] },
    22: { most: [4, 8], challenging: [3, 5] },
    33: { most: [6, 9], challenging: [2, 4] }
};
function computeScores(life, name, pday, seed) {
    const base = LIFE_PROFILES[normalizeToBase(life)] || LIFE_PROFILES[3];
    const nm = NAME_PROFILES[normalizeToBase(name)] || NAME_PROFILES[3];
    const day = DAY_PROFILES[normalizeToBase(pday)] || DAY_PROFILES[1];
    const noise = deterministicNoise(seed);
    const out = {};
    for (let i = 0; i < CATEGORY_NAMES.length; i++) {
        const cat = CATEGORY_NAMES[i];
        const val = 0.60 * base[i] + 0.20 * nm[i] + 0.15 * day[i];
        out[cat] = clamp(Math.round(val) + noise);
    }
    return out;
}
exports.computeScores = computeScores;
function normalizeToBase(n) {
    // Map master numbers to nearest archetype or return 1..9
    if (n === 11)
        return 2; // 11 ≈ amplified 2
    if (n === 22)
        return 4; // 22 ≈ amplified 4
    if (n === 33)
        return 6; // 33 ≈ amplified 6
    if (n <= 0)
        return 3;
    if (n > 9) {
        // reduce non-master numbers
        return reduceNumberKeepingMasters(n);
    }
    return n;
}
function pickLuckyNumbers(poolArray) {
    // poolArray is list of numbers (may include masters). Count frequency of reduced digits.
    const counts = {};
    poolArray.forEach(n => {
        const key = (n === 11 || n === 22 || n === 33) ? String(n) : String(reduceNumberKeepingMasters(n));
        counts[key] = (counts[key] || 0) + 1;
    });
    const entries = Object.entries(counts).map(([k, v]) => ({ n: k, score: v }));
    entries.sort((a, b) => b.score - a.score || Number(a.n) - Number(b.n));
    const top = entries.slice(0, 4).map(x => Number(x.n));
    return top;
}
function getColorsForNumbers(nums) {
    const res = [];
    for (const n of nums) {
        const c = NUMBER_TO_COLORS[n] || NUMBER_TO_COLORS[normalizeToBase(n)];
        if (c)
            c.forEach(col => { if (!res.includes(col))
                res.push(col); });
        if (res.length >= 3)
            break;
    }
    return res.slice(0, 3);
}
function chooseAuspiciousTimes(scores) {
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
    // Basic rules as per spec
    if (entries.includes('Creativity') || entries.includes('Mind'))
        return ['10:00-12:00', '15:00-17:00'];
    if (entries.includes('Energy') || entries.includes('Health'))
        return ['06:00-08:00', '10:00-12:00'];
    if (entries.includes('Money') || entries.includes('Job'))
        return ['14:00-16:00', '18:00-20:00'];
    return ['10:00-12:00', '15:00-17:00'];
}
/* Auspicious timings table (12 two-hour windows) */
const TIME_WINDOWS = [
    '06:00-08:00', '08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00',
    '18:00-20:00', '20:00-22:00', '22:00-00:00', '00:00-02:00', '02:00-04:00', '04:00-06:00'
];
const WINDOW_PLANET_MAP = {
    '06:00-08:00': 'Sun', '08:00-10:00': 'Mercury', '10:00-12:00': 'Saturn', '12:00-14:00': 'Mars',
    '14:00-16:00': 'Venus', '16:00-18:00': 'Moon', '18:00-20:00': 'Jupiter', '20:00-22:00': 'Sun',
    '22:00-00:00': 'Mercury', '00:00-02:00': 'Moon', '02:00-04:00': 'Jupiter', '04:00-06:00': 'Sun'
};
function planetSupportsCategory(planet, dominantCategories) {
    // Basic heuristic: map planets to categories (tuned minimally)
    const p = planet;
    const mapping = {
        Sun: ['Energy', 'Job', 'Creativity'],
        Mercury: ['Mind', 'Creativity'],
        Saturn: ['Job', 'Mind', 'Money'],
        Mars: ['Energy', 'Health'],
        Venus: ['Love', 'Creativity'],
        Moon: ['Emotions', 'Intuition'],
        Jupiter: ['Money', 'Job', 'Energy']
    };
    const supported = mapping[p] || [];
    return dominantCategories.some(dc => supported.includes(dc));
}
function chooseAuspiciousWindowsFromScores(scores) {
    const topCats = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
    // pick windows whose planet supports categories
    const candidate = TIME_WINDOWS.filter(w => planetSupportsCategory(WINDOW_PLANET_MAP[w], topCats));
    // return top 2, fallback to the spec defaults
    if (candidate.length >= 2)
        return [candidate[0], candidate[1]];
    return chooseAuspiciousTimes(scores);
}
/* Helper to create target date string in user's timezone (Asia/Kolkata) */
function toTargetDateString(dateInput, timeZone = 'Asia/Kolkata') {
    // If dateInput is already YYYY-MM-DD, return as-is.
    if (dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput))
        return dateInput;
    // Otherwise use current date in given timezone
    const now = new Date();
    const tzDateStr = now.toLocaleString('sv', { timeZone }); // "YYYY-MM-DD HH:MM:SS"
    return tzDateStr.split(' ')[0];
}
/* High-level generator */
function generateDailyNumerology(opts) {
    const { firstName, dob_DD, dob_MM, dob_YYYY } = opts;
    const timeZone = opts.timeZone || 'Asia/Kolkata';
    const targetDateString = toTargetDateString(opts.targetDateString, timeZone);
    const birth = birthNumberFromDOB(dob_DD);
    const life = lifePathFromDOB(dob_DD, dob_MM, dob_YYYY);
    const nameNum = nameToNumber(firstName);
    const universalDay = universalDayFromDateString(targetDateString);
    const pday = personalDay(life, universalDay);
    // Personal month = reduce( LifePath + month-reduced-of-target-date )
    const targetMonthReduced = digitsSumOfStringNums(targetDateString.split('-')[1] || dob_MM);
    const pmonth = reduceNumberKeepingMasters(life + targetMonthReduced);
    // Personal year = reduce( LifePath + year-reduced-of-target-year )
    const targetYearReduced = digitsSumOfStringNums(targetDateString.split('-')[0] || dob_YYYY);
    const pyear = reduceNumberKeepingMasters(life + targetYearReduced);
    const seed = `${firstName}_${targetDateString}`;
    const scores = computeScores(life, nameNum, pday, seed);
    const pool = [birth, life, nameNum, pday, pmonth, pyear];
    const luckyNumbers = pickLuckyNumbers(pool);
    const luckyColors = getColorsForNumbers(luckyNumbers);
    const auspiciousWindows = chooseAuspiciousWindowsFromScores(scores);
    // Favorable activities: choose from category mapping using top 3 categories
    const topCats = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    const activityMap = {
        Creativity: ['Creative writing', 'Design/visual art', 'Brainstorming sessions', 'Improv & play'],
        Energy: ['Start new tasks', 'Physical exercise', 'Networking', 'High-focus work sprints'],
        Money: ['Financial planning', 'Contract review', 'Pitching', 'Investment research'],
        Job: ['Career planning', 'Project execution', 'Negotiations', 'Process improvements'],
        Love: ['Gentle conversations', 'Family time', 'Dates', 'Reconnect with loved ones'],
        Emotions: ['Journaling', 'Therapy or coaching', 'Breathwork', 'Soft reflection'],
        Intuition: ['Meditation', 'Dreamwork', 'Intuitive journaling', 'Quiet observation'],
        Mind: ['Learning new skills', 'Reading', 'Strategy sessions', 'Problem solving'],
        Health: ['Light exercise', 'Nutrition check', 'Meditation', 'Self-care routines']
    };
    const favActivities = [];
    for (const cat of topCats) {
        const list = activityMap[cat] || ['Reflect and plan'];
        for (const a of list) {
            if (favActivities.length >= 4)
                break;
            if (!favActivities.includes(a))
                favActivities.push(a);
        }
        if (favActivities.length >= 4)
            break;
    }
    if (favActivities.length < 4) {
        // fill defaults
        ['Plan & organize tasks', 'Meditation or breathwork', 'Creative writing/brainstorming', 'Avoid impulsive spending'].forEach(a => {
            if (favActivities.length < 4 && !favActivities.includes(a))
                favActivities.push(a);
        });
    }
    const todayFocus = `Blend creative impulses with practical planning. A structured approach will help you make the most of your innovative ideas.`;
    const compatibility = COMPATIBILITY[normalizeToBase(life)] || COMPATIBILITY[3];
    const career = mapCareerSuggestions(life, nameNum);
    return {
        name: firstName,
        dob: `${dob_DD}/${dob_MM}/${dob_YYYY}`,
        date: targetDateString,
        birthNumber: birth,
        lifePath: life,
        nameNumber: nameNum,
        personalYear: pyear,
        personalMonth: pmonth,
        personalDay: pday,
        scores,
        luckyNumbers,
        luckyColors,
        auspiciousWindows,
        favorableActivities: favActivities,
        todayFocus,
        compatibility: { most: compatibility.most, challenging: compatibility.challenging },
        career
    };
}
exports.generateDailyNumerology = generateDailyNumerology;
function mapCareerSuggestions(life, nameNum) {
    const lp = normalizeToBase(life);
    const nm = normalizeToBase(nameNum);
    const pool = new Set();
    const mapping = {
        1: ['Entrepreneurship', 'Leadership', 'Sales', 'Technology'],
        2: ['Counseling', 'HR', 'Hospitality', 'Diplomacy'],
        3: ['Arts', 'Entertainment', 'Writing', 'Public speaking'],
        4: ['Engineering', 'Architecture', 'Project Management', 'Operations'],
        5: ['Travel', 'Marketing', 'Media', 'Sales'],
        6: ['Care', 'Healing', 'Hospitality', 'Education'],
        7: ['Research', 'Science', 'Spirituality', 'Analysis'],
        8: ['Business', 'Finance', 'Real Estate', 'Management'],
        9: ['Philanthropy', 'Arts', 'Publishing', 'Creative direction']
    };
    (mapping[lp] || mapping[3]).forEach(c => pool.add(c));
    (mapping[nm] || mapping[3]).forEach(c => pool.add(c));
    return Array.from(pool).slice(0, 6);
}
//# sourceMappingURL=numerology.js.map