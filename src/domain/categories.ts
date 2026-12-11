import type { Category } from './questions';

export interface CategoryOption {
  id: Category;
  title: string;
  description: string;
  topics: string[];
}

export const CATEGORIES: CategoryOption[] = [
  {
    id: 'languages',
    title: 'Programming languages',
    description: 'Core concepts and interview questions',
    topics: ['Python', 'Java', 'TypeScript'],
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    description: 'Frameworks and application platforms',
    topics: ['Spring Boot', 'Next.js', 'FastAPI'],
  },
  {
    id: 'databases',
    title: 'Databases',
    description: 'Relational and non-relational data',
    topics: ['SQL', 'NoSQL'],
  },
  {
    id: 'ai-and-retrieval',
    title: 'AI & retrieval',
    description: 'LLMs, RAG, and practical AI systems',
    topics: ['LLMs', 'RAG'],
  },
];
