-- Database Schema for Smart Study Planner (Supabase/PostgreSQL)

-- 1. Profiles Table (Extends Auth Users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Study Goals
CREATE TABLE study_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  deadline DATE,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Flashcard Decks
CREATE TABLE decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Flashcards
CREATE TABLE flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  deck_id UUID REFERENCES decks ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  next_review TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  interval_days INTEGER DEFAULT 0,
  ease_factor FLOAT DEFAULT 2.5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Pomodoro Sessions
CREATE TABLE pomodoro_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  mode TEXT CHECK (mode IN ('study', 'short_break', 'long_break')),
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Learning Insights
CREATE TABLE learning_insights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Study Materials
CREATE TABLE study_materials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  url TEXT,
  notes TEXT,
  type TEXT DEFAULT 'link',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- --- Row Level Security (RLS) ---

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only read/write their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Study Goals: Owner access only
CREATE POLICY "Users can manage own study goals" ON study_goals 
  FOR ALL USING (auth.uid() = user_id);

-- Decks: Owner access only
CREATE POLICY "Users can manage own decks" ON decks 
  FOR ALL USING (auth.uid() = user_id);

-- Flashcards: Owner access only
CREATE POLICY "Users can manage own flashcards" ON flashcards 
  FOR ALL USING (auth.uid() = user_id);

-- Pomodoro Sessions: Owner access only
CREATE POLICY "Users can manage own sessions" ON pomodoro_sessions 
  FOR ALL USING (auth.uid() = user_id);

-- Learning Insights: Owner access only
CREATE POLICY "Users can manage own insights" ON learning_insights 
  FOR ALL USING (auth.uid() = user_id);

-- Study Materials: Owner access only
CREATE POLICY "Users can manage own materials" ON study_materials 
  FOR ALL USING (auth.uid() = user_id);
