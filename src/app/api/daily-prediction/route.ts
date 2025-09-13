import { NextRequest, NextResponse } from 'next/server';
import { getDailyPredictionFlow } from '@/ai/flows/get-daily-prediction';
import { DailyPredictionInputSchema } from '@/ai/flows/schemas';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate the input using the Zod schema from the flow
    const validatedInput = DailyPredictionInputSchema.safeParse(body);

    if (!validatedInput.success) {
      return NextResponse.json({ error: 'Invalid input', details: validatedInput.error.format() }, { status: 400 });
    }

    // Run the prediction function with the validated input
    const prediction = await getDailyPredictionFlow(validatedInput.data);
    
    // Return the generated prediction
    return NextResponse.json(prediction);
  } catch (error) {
    console.error('Error running Genkit flow:', error);
    // It's helpful to know what kind of error it is
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'Failed to get daily prediction', details: errorMessage }, { status: 500 });
  }
}
