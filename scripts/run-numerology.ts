import { generateDailyNumerology } from '../functions/src/numerology';

const out = generateDailyNumerology({
  firstName: 'Yogesh',
  dob_DD: 30,
  dob_MM: 12,
  dob_YYYY: 1986,
  targetDateString: '2025-08-26',
  timeZone: 'Asia/Kolkata'
});

console.log(JSON.stringify(out, null, 2));
