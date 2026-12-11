import type { QuestionProvider } from './provider';
import { GeminiQuestionProvider } from './providers/gemini-provider';
import { OpenAICompatibleQuestionProvider } from './providers/openai-compatible-provider';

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
