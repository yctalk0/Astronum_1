import {
  calculateLifePathNumber,
  calculatePersonalDay,
  calculatePersonalMonth,
  calculatePersonalYear,
  calculatePsychicNumber,
} from '../src/lib/numerology';

const dob = '1990-01-01';
const targetDate = '2024-07-15';
const timeZone = 'UTC';

function getNumerologyReport(dob: string, targetDate: string) {
  const psychicNumber = calculatePsychicNumber(dob);
  const lifePathNumber = calculateLifePathNumber(dob);

  const date = new Date(targetDate);
  const personalYear = calculatePersonalYear(dob, date.getFullYear());
  const personalMonth = calculatePersonalMonth(personalYear, date.getMonth() + 1);
  const personalDay = calculatePersonalDay(personalMonth, date.getDate());

  return {
    psychicNumber,
    lifePathNumber,
    personalYear,
    personalMonth,
    personalDay,
  };
}

async function run() {
  const report = getNumerologyReport(dob, targetDate);
  console.log(JSON.stringify(report, null, 2));
}

run();
