import type { InterviewQuestion } from '../../domain/questions';

export type OptionId = 'A' | 'B' | 'C' | 'D';

export const OPTION_IDS: OptionId[] = ['A', 'B', 'C', 'D'];
export const QUESTIONS_PER_GAME = 10;

export function pointsForQuestion(question: InterviewQuestion): number {
  switch (question.difficulty) {
    case 'beginner': return 100;
    case 'intermediate': return 200;
    case 'advanced': return 300;
  }
}

export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

export function simulateAudience(correctOptionId: OptionId): Record<OptionId, number> {
  const correctShare = 42 + Math.floor(Math.random() * 37);
  const wrongIds = OPTION_IDS.filter((id) => id !== correctOptionId);
  const firstWrong = Math.floor(Math.random() * (101 - correctShare));
  const secondWrong = Math.floor(Math.random() * (101 - correctShare - firstWrong));
  const votes: Record<OptionId, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
  };
  votes[correctOptionId] = correctShare;
  votes[wrongIds[0]] = firstWrong;
  votes[wrongIds[1]] = secondWrong;
  votes[wrongIds[2]] = 100 - correctShare - firstWrong - secondWrong;
  return votes;
}
