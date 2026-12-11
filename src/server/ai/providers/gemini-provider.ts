import { GenerateQuestionsResponseSchema, type GenerateQuestionsRequest } from '../../../domain/questions.js';
import { buildQuestionPrompt, QUESTION_JSON_SCHEMA } from '../prompt.js';
import type { QuestionProvider } from '../provider.js';

export class GeminiQuestionProvider implements QuestionProvider {
  readonly name = 'gemini';

  async generateQuestions(request: GenerateQuestionsRequest) {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL ?? 'gemini-3.8-flash';
    if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.');

    const controller = new AbortController();
    const timeoutMs = request.count <= 10 ? 55_000 : 50_000;
    const timeoutSeconds = timeoutMs / 1_000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: buildQuestionPrompt(request) }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: QUESTION_JSON_SCHEMA,
              temperature: 0.4,
              maxOutputTokens: request.count <= 10 ? 8_000 : 24_000,
            },
          }),
          signal: controller.signal,
        },
      );
    } catch (error) {
      clearTimeout(timeout);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Gemini did not answer within the ${timeoutSeconds}-second time limit.`);
      }
      throw error;
    }

    let payload: {
      error?: { message?: string };
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    try {
      payload = await response.json() as typeof payload;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Gemini did not answer within the ${timeoutSeconds}-second time limit.`);
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(payload.error?.message ?? `Gemini request failed (${response.status}).`);

    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');
    if (!text) throw new Error('Gemini returned an empty response.');
    const result = GenerateQuestionsResponseSchema.parse(JSON.parse(text));
    if (result.questions.length !== request.count) {
      throw new Error(`Gemini returned ${result.questions.length} questions; expected ${request.count}.`);
    }
    return result;
  }
}
