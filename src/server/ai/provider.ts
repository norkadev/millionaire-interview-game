import type { GenerateQuestionsRequest, GenerateQuestionsResponse } from '../../domain/questions';

export interface QuestionProvider {
  readonly name: string;
  generateQuestions(request: GenerateQuestionsRequest): Promise<GenerateQuestionsResponse>;
}
