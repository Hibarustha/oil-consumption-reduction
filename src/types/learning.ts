export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface LearningModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  difficulty: Difficulty;
  duration: number; // in minutes
  lessons: Lesson[];
  unlocked: boolean;
  requiredPoints?: number;
  reward?: {
    type: 'badge' | 'points';
    value: string | number;
    name: string;
  };
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  imageUrl?: string;
  completed: boolean;
  quiz?: Quiz;
}

export interface Quiz {
  id: string;
  questions: Question[];
  passingScore: number;
  attempts: number;
  bestScore: number;
  rewardPoints: number;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}
