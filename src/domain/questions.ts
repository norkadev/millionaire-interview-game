import { z } from 'zod';

export const CategorySchema = z.enum(['languages', 'frameworks', 'databases', 'ai-and-retrieval']);
export type Category = z.infer<typeof CategorySchema>;

export const DifficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const QuestionSchema = z.object({
  id: z.string().min(1),
  category: CategorySchema,
  topic: z.string().min(1),
  difficulty: DifficultySchema,
  prompt: z.string().min(1),
  hint: z.string().min(1),
  options: z.array(z.object({
    id: z.enum(['A', 'B', 'C', 'D']),
    text: z.string().min(1),
  })).length(4).superRefine((options, context) => {
    const ids = options.map((option) => option.id);
    if (new Set(ids).size !== 4) {
      context.addIssue({ code: 'custom', message: 'Option IDs must be unique.' });
    }
  }),
  correctOptionId: z.enum(['A', 'B', 'C', 'D']),
  explanation: z.string().min(1),
  codeExample: z.object({
    language: z.string().min(1),
    code: z.string().min(1),
  }).optional(),
  sources: z.array(z.object({
    title: z.string().min(1),
    url: z.string().url(),
    type: z.enum(['documentation', 'tutorial', 'video']),
  })).min(1),
});

export type InterviewQuestion = z.infer<typeof QuestionSchema>;

export const GenerateQuestionsRequestSchema = z.object({
  category: CategorySchema,
  topic: z.string().trim().min(1).max(80),
  count: z.number().int().min(10).max(50).default(10),
});

export type GenerateQuestionsRequest = z.infer<typeof GenerateQuestionsRequestSchema>;

export const GenerateQuestionsResponseSchema = z.object({
  questions: z.array(QuestionSchema).min(10).max(50),
});

export type GenerateQuestionsResponse = z.infer<typeof GenerateQuestionsResponseSchema>;
