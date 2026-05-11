export interface Profile {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
}

export interface StudyGoal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: string;
  deadline?: string;
  is_completed: boolean;
  created_at: string;
}

export interface Deck {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface Flashcard {
  id: string;
  deck_id: string;
  user_id: string;
  question: string;
  answer: string;
  next_review: string;
  interval_days: number;
  ease_factor: number;
  created_at: string;
}

export interface PomodoroSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  mode: 'study' | 'short_break' | 'long_break';
  completed_at: string;
}

export interface LearningInsight {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface StudyMaterial {
  id: string;
  user_id: string;
  title: string;
  url?: string;
  notes?: string;
  type: 'link' | 'document' | 'book' | 'note';
  created_at: string;
}
