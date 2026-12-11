import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GenerateQuestionsRequestSchema } from '../src/domain/questions.js';
import { createQuestionProvider } from '../src/server/ai/create-provider.js';

export const config = { maxDuration: 60 };

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const input = GenerateQuestionsRequestSchema.safeParse(request.body);
  if (!input.success) {
    return response.status(400).json({ error: 'Invalid question request.' });
  }

  try {
    const provider = createQuestionProvider();
    const startedAt = Date.now();
    console.info('[questions] Generation started', {
      provider: provider.name,
      category: input.data.category,
      count: input.data.count,
    });
    const result = await provider.generateQuestions(input.data);
    console.info('[questions] Generation completed', {
      provider: provider.name,
      count: result.questions.length,
      durationMs: Date.now() - startedAt,
    });
    return response.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown generation error.';
    console.error('[questions] Generation failed', { message });
    return response.status(502).json({ error: message });
  }
}
