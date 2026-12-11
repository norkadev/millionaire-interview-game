import type { QuestionProvider } from './provider.js';
import { GeminiQuestionProvider } from './providers/gemini-provider.js';
import { OpenAICompatibleQuestionProvider } from './providers/openai-compatible-provider.js';

export function createQuestionProvider(): QuestionProvider {
  switch ((process.env.AI_PROVIDER ?? 'gemini').toLowerCase()) {
    case 'gemini':
      return new GeminiQuestionProvider();
    case 'openai-compatible':
      return new OpenAICompatibleQuestionProvider();
    default:
      throw new Error('Unsupported AI_PROVIDER. Choose "gemini" or "openai-compatible".');
  }
}
