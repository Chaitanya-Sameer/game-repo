import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const maxDuration = 30; // Set route max duration to 30s

export async function POST(req: Request) {
    try {
        const { question, options, correctIndex, selectedIndex } = await req.json();

        const isCorrect = correctIndex === selectedIndex;
        const correctness = isCorrect ? "correct" : "incorrect";
        const correctAnswer = options[correctIndex];
        const selectedAnswer = options[selectedIndex];

        const result = streamText({
            model: google('gemini-2.5-flash'),
            prompt: `A user answered a trivia question on a kiosk.\nQuestion: ${question}\nTheir answer: ${selectedAnswer} (${correctness})\nCorrect answer: ${correctAnswer}\n\nProvide exactly a 2-sentence fun-fact explanation about this answer. Keep it energetic and engaging. Do not add any extra greetings or commentary.`
        });

        return result.toTextStreamResponse();
    } catch (err: any) {
        console.error('Error streaming explanation:', err);
        return new Response('Error generating explanation', { status: 500 });
    }
}
