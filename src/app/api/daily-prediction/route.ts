import { NextRequest, NextResponse } from 'next/server';
import { getDailyPrediction } from '@/ai/flows/get-daily-prediction';
import { DailyPredictionInputSchema } from '@/ai/flows/schemas';

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Validate the input using the Zod schema from the flow
  const validatedInput = DailyPredictionInputSchema.safeParse(body);

  if (!validatedInput.success) {
    return NextResponse.json({ error: 'Invalid input', details: validatedInput.error.format() }, { status: 400 });
  }

  try {
    // Run the prediction function with the validated input
    const prediction = await getDailyPrediction(validatedInput.data);
    
    // Return the generated prediction
    return NextResponse.json(prediction);
  } catch (error) {
    console.error('Error running Genkit flow:', error);
    return NextResponse.json({ error: 'Failed to get daily prediction' }, { status: 500 });
  }
}
