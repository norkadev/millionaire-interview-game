import { GenerateQuestionsResponseSchema, type GenerateQuestionsRequest } from '../../../domain/questions.js';
import { buildQuestionPrompt } from '../prompt.js';
import type { QuestionProvider } from '../provider.js';

export class OpenAICompatibleQuestionProvider implements QuestionProvider {
  readonly name = 'openai-compatible';

  async generateQuestions(request: GenerateQuestionsRequest) {
    const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY;
    const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL;
    const model = process.env.OPENAI_COMPATIBLE_MODEL;
    if (!apiKey || !baseUrl || !model) {
      throw new Error('The OpenAI-compatible provider requires an API key, base URL, and model.');
    }

    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You generate accurate technical interview questions. Return valid JSON only.' },
          { role: 'user', content: buildQuestionPrompt(request) },
        ],
      }),
    });

    const payload = await response.json() as {
      error?: { message?: string };
      choices?: Array<{ message?: { content?: string } }>;
    };
    if (!response.ok) throw new Error(payload.error?.message ?? `Provider request failed (${response.status}).`);

    const text = payload.choices?.[0]?.message?.content;
    if (!text) throw new Error('The provider returned an empty response.');
    const result = GenerateQuestionsResponseSchema.parse(JSON.parse(text));
    if (result.questions.length !== request.count) {
      throw new Error(`The provider returned ${result.questions.length} questions; expected ${request.count}.`);
    }
    return result;
  }
}
