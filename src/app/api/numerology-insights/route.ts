import { NextRequest, NextResponse } from 'next/server';
import { generateNumerologyInsightsFlow, GenerateNumerologyInsightsInputSchema } from '@/ai/flows/generate-numerology-insights';
import { run } from 'genkit/flow';
import { configureGenkit } from '@/ai/genkit';

// Initialize Genkit
configureGenkit();

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Validate the input using the Zod schema from the flow
  const validatedInput = GenerateNumerologyInsightsInputSchema.safeParse(body);

  if (!validatedInput.success) {
    return NextResponse.json({ error: 'Invalid input', details: validatedInput.error.format() }, { status: 400 });
  }

  try {
    // Run the Genkit flow with the validated input
    const insights = await run(generateNumerologyInsightsFlow, validatedInput.data);
    
    // Return the generated insights
    return NextResponse.json(insights);
  } catch (error) {
    console.error('Error running Genkit flow:', error);
    return NextResponse.json({ error: 'Failed to generate numerology insights' }, { status: 500 });
  }
}
