import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { NextResponse } from 'next/server';

export const maxDuration = 30; // Set route max duration to 30s

export async function POST(req: Request) {
  try {
    const { topic = 'Technology Myths' } = await req.json().catch(() => ({}));

    const result = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: z.object({
        question: z.string().describe('A multiple-choice trivia question.'),
        options: z.array(z.string()).length(4).describe('4 possible answers.'),
        correctIndex: z.number().int().min(0).max(3).describe('Index of the correct answer (0-3).')
      }),
      prompt: `Generate a fun, trivia multiple-choice question about ${topic}. Provide the question, 4 options, and the index of the correct answer. Make it engaging for a physical event stall kiosk.`
    });

    return NextResponse.json(result.object);
  } catch (err: any) {
    console.error('Error generating question:', err);
    return NextResponse.json({ error: err.message || 'Failed to generate question.' }, { status: 500 });
  }
}
