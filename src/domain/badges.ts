export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  correctAnswersRequired: number;
  icon: string;
}

export const BADGES: BadgeDefinition[] = [
  { id: 'curious-mind', name: 'Curious Mind', description: 'Answer 3 questions correctly in one game.', correctAnswersRequired: 3, icon: '✨' },
  { id: 'knowledge-builder', name: 'Knowledge Builder', description: 'Answer 6 questions correctly in one game.', correctAnswersRequired: 6, icon: '📚' },
  { id: 'interview-ready', name: 'Interview Ready', description: 'Answer all 10 questions correctly in one game.', correctAnswersRequired: 10, icon: '🏆' },
];
