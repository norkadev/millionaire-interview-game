import type { GenerateQuestionsRequest } from '../../domain/questions.js';

export function buildQuestionPrompt(request: GenerateQuestionsRequest): string {
  const beginnerCount = Math.round(request.count * 0.3);
  const intermediateCount = Math.round(request.count * 0.4);
  const advancedCount = request.count - beginnerCount - intermediateCount;

  return `Create exactly ${request.count} original multiple-choice technical interview questions.

Category: ${request.category}
Exact topic: ${request.topic}
Difficulty mix: ${beginnerCount} beginner, ${intermediateCount} intermediate, ${advancedCount} advanced.

Return only a JSON object with a "questions" array. Each item must have:
- id: unique string
- category: one of languages, frameworks, databases, ai-and-retrieval
- topic: ${request.topic}
- difficulty: beginner, intermediate, or advanced
- prompt: clear interview question
- hint: a short clue that helps the player reason without revealing the answer
- options: exactly four objects with ids A, B, C, D and a text field
- correctOptionId: A, B, C, or D
- explanation: concise teaching explanation
- optional codeExample with language and code fields when code helps explain the concept
- sources: at least two accurate sources with title, URL, and type (documentation, tutorial, or video). Include at least one authoritative documentation/tutorial source and one relevant YouTube source.

Every source must directly support this question's exact topic (${request.topic}) and category (${request.category}). Do not include sources for a different programming language or technology; for example, a Java question must not link to TypeScript documentation. Match each source to the concept in the question, not just the broad category.

For the YouTube source, choose a relevant video, playlist, or channel from a widely recognized creator with a strong reputation and, when you can confidently verify it from your knowledge, at least one million subscribers. Prefer the official channel page over guessing a video URL. For Spring Boot, prefer Amigoscode when relevant. Never invent a URL, video ID, subscriber count, or claim about a channel's popularity; if you cannot confidently identify a suitable YouTube source, use a well-known official or highly reputable channel and return its real channel URL. Keep code examples short and correct. Ensure there is exactly one correct answer and that the correct option matches the explanation.`;
}

export const QUESTION_JSON_SCHEMA = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          category: { type: 'STRING', enum: ['languages', 'frameworks', 'databases', 'ai-and-retrieval'] },
          topic: { type: 'STRING' },
          difficulty: { type: 'STRING', enum: ['beginner', 'intermediate', 'advanced'] },
          prompt: { type: 'STRING' },
          hint: { type: 'STRING' },
          options: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING', enum: ['A', 'B', 'C', 'D'] },
                text: { type: 'STRING' },
              },
              required: ['id', 'text'],
            },
          },
          correctOptionId: { type: 'STRING', enum: ['A', 'B', 'C', 'D'] },
          explanation: { type: 'STRING' },
          codeExample: {
            type: 'OBJECT',
            properties: {
              language: { type: 'STRING' },
              code: { type: 'STRING' },
            },
            required: ['language', 'code'],
          },
          sources: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                title: { type: 'STRING' },
                url: { type: 'STRING' },
                type: { type: 'STRING', enum: ['documentation', 'tutorial', 'video'] },
              },
              required: ['title', 'url', 'type'],
            },
          },
        },
        required: ['id', 'category', 'topic', 'difficulty', 'prompt', 'hint', 'options', 'correctOptionId', 'explanation', 'sources'],
      },
    },
  },
  required: ['questions'],
} as const;
