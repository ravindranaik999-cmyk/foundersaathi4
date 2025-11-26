
export enum Screen {
  HOME = 'HOME',
  LESSON = 'LESSON',
  PROFILE = 'PROFILE',
  LEADERBOARD = 'LEADERBOARD',
  ONBOARDING = 'ONBOARDING',
  ABOUT = 'ABOUT'
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  SCENARIO = 'SCENARIO',
  FILL_IN_THE_BLANK = 'FILL_IN_THE_BLANK',
  ORDERING = 'ORDERING'
}

export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizItem {
  question: string;
  type: QuestionType;
  options: Option[];
  explanation: string; // The "Why" - crucial for learning
  scenarioContext?: string; // e.g., "You are opening a chai shop in Indore..."
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface DailyChallenge {
  id: string;
  text: string;
  current: number;
  total: number;
  reward: number; // XP
  completed: boolean;
}

export interface UserState {
  name: string;
  district: string;
  streak: number;
  xp: number;
  hearts: number; // Max 5
  gems: number; // Currency
  completedLessons: string[];
  currentModuleId: string;
  badges: Badge[];
  dailyChallenges: DailyChallenge[];
  lastActiveDate: string; // ISO String to track streak resets
}

export interface Module {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  level: number; // 1 = Idea, 2 = MVP, 3 = Market, 4 = Scale
  locked: boolean;
}

export interface GeminiResponse {
  quiz: QuizItem[];
}
