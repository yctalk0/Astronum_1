import { NextRequest, NextResponse } from 'next/server';
import { getDailyPredictionFlow, GetDailyPredictionInputSchema } from '@/ai/flows/get-daily-prediction';
import { run } from 'genkit/flow';
import { configureGenkit } from '@/ai/genkit';

// Initialize Genkit
configureGenkit();

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Validate the input using the Zod schema from the flow
  const validatedInput = GetDailyPredictionInputSchema.safeParse(body);

  if (!validatedInput.success) {
    return NextResponse.json({ error: 'Invalid input', details: validatedInput.error.format() }, { status: 400 });
  }

  try {
    // Run the Genkit flow with the validated input
    const prediction = await run(getDailyPredictionFlow, validatedInput.data);
    
    // Return the generated prediction
    return NextResponse.json(prediction);
  } catch (error) {
    console.error('Error running Genkit flow:', error);
    return NextResponse.json({ error: 'Failed to get daily prediction' }, { status: 500 });
  }
}
