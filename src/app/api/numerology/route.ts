import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateNumerologyInsights } from '@/ai/flows/generate-numerology-insights';
import {
  calculateLifePathNumber,
  calculateExpressionNumber,
  calculatePersonalityNumber,
} from '@/lib/numerology';

const FormSchema = z.object({
  name: z.string().min(2, { message: "Please enter your full name." }),
  birthDate: z.coerce.date({
    required_error: "Please select your date of birth.",
    invalid_type_error: "That's not a valid date!",
  }),
});

export async function POST(request: Request) {
  const body = await request.json();
  const validatedFields = FormSchema.safeParse(body);

  if (!validatedFields.success) {
    return NextResponse.json({
      message: 'Please check your inputs.',
      errors: validatedFields.error.flatten().fieldErrors,
    }, { status: 400 });
  }

  const { name, birthDate } = validatedFields.data;

  try {
    const dobString = birthDate.toISOString().split('T')[0];
    const lifePathNumber = calculateLifePathNumber(dobString);
    const expressionNumber = calculateExpressionNumber(name);
    const personalityNumber = calculatePersonalityNumber(name);

    const insights = await generateNumerologyInsights({
      lifePathNumber,
      expressionNumber,
      personalityNumber,
    });

    const data = {
      lifePathNumber,
      expressionNumber,
      personalityNumber,
      ...insights,
    };

    return NextResponse.json({ message: 'success', data });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      message: 'An unexpected error occurred while generating your report. Please try again later.',
    }, { status: 500 });
  }
}
