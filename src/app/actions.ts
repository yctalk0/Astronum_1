'use server';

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

export type FormState = {
  message: string | null;
  data: {
    lifePathNumber: number;
    expressionNumber: number;
    personalityNumber: number;
    lifePathInsight: string;
    expressionInsight: string;
    personalityInsight: string;
  } | null;
  errors?: {
    name?: string[];
    birthDate?: string[];
  };
};

export async function getNumerologyReport(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = FormSchema.safeParse({
    name: formData.get('name'),
    birthDate: formData.get('birthDate'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Please check your inputs.',
      data: null,
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, birthDate } = validatedFields.data;

  try {
    const lifePathNumber = calculateLifePathNumber(birthDate);
    const expressionNumber = calculateExpressionNumber(name);
    const personalityNumber = calculatePersonalityNumber(name);

    const insights = await generateNumerologyInsights({
      lifePathNumber,
      expressionNumber,
      personalityNumber,
    });

    return {
      message: 'success',
      data: {
        lifePathNumber,
        expressionNumber,
        personalityNumber,
        ...insights,
      },
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'An unexpected error occurred while generating your report. Please try again later.',
      data: null,
    };
  }
}
