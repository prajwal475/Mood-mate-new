-- MoodMate Database Schema for Supabase
-- Run this SQL in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  language TEXT DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles table
CREATE TABLE public.user_profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  age INTEGER,
  city TEXT,
  favorite_food TEXT,
  hobbies TEXT[], -- Array of hobbies
  relaxation_places TEXT[], -- Array of relaxation places
  favorite_music TEXT,
  general_mood TEXT,
  check_in_frequency TEXT CHECK (check_in_frequency IN ('daily', 'weekly')) DEFAULT 'daily',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- User locations table
CREATE TABLE public.user_locations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  is_current BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Moods table
CREATE TABLE public.moods (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  mood TEXT NOT NULL,
  intensity INTEGER CHECK (intensity >= 1 AND intensity <= 10) NOT NULL,
  activities TEXT[], -- Array of activities
  notes TEXT,
  reason TEXT,
  positive_thought TEXT,
  mood_color TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences table (for recommendation engine)
CREATE TABLE public.user_preferences (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  preference_type TEXT NOT NULL, -- 'food', 'music', 'place', 'activity'
  preference_value TEXT NOT NULL,
  score DECIMAL(3, 2) DEFAULT 1.0, -- Preference strength (0-1)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, preference_type, preference_value)
);

-- Recommendation history table
CREATE TABLE public.recommendation_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  mood_id UUID REFERENCES public.moods(id) ON DELETE CASCADE,
  recommendation_type TEXT NOT NULL, -- 'food', 'music', 'place', 'movie', 'travel'
  title TEXT NOT NULL,
  description TEXT,
  external_link TEXT,
  rating DECIMAL(3, 2),
  was_clicked BOOLEAN DEFAULT false,
  was_liked BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX idx_user_locations_user_id ON public.user_locations(user_id);
CREATE INDEX idx_user_locations_current ON public.user_locations(user_id, is_current);
CREATE INDEX idx_moods_user_id ON public.moods(user_id);
CREATE INDEX idx_moods_created_at ON public.moods(created_at DESC);
CREATE INDEX idx_moods_user_date ON public.moods(user_id, created_at DESC);
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX idx_recommendation_history_user_id ON public.recommendation_history(user_id);
CREATE INDEX idx_recommendation_history_mood_id ON public.recommendation_history(mood_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_locations_updated_at BEFORE UPDATE ON public.user_locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_moods_updated_at BEFORE UPDATE ON public.moods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendation_history ENABLE ROW LEVEL SECURITY;

-- Users can only see and modify their own data
CREATE POLICY "Users can view own data" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own profile" ON public.user_profiles FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own location" ON public.user_locations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own location" ON public.user_locations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own location" ON public.user_locations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own location" ON public.user_locations FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own moods" ON public.moods FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own moods" ON public.moods FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own moods" ON public.moods FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own moods" ON public.moods FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own preferences" ON public.user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own preferences" ON public.user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own preferences" ON public.user_preferences FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own preferences" ON public.user_preferences FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own recommendation history" ON public.recommendation_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own recommendation history" ON public.recommendation_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own recommendation history" ON public.recommendation_history FOR UPDATE USING (auth.uid() = user_id);

-- Function to automatically create user profile entry when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)));
  
  INSERT INTO public.user_profiles (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to get user's mood history (last 30 days)
CREATE OR REPLACE FUNCTION get_user_mood_history(user_uuid UUID, days_back INTEGER DEFAULT 30)
RETURNS TABLE (
  mood_date DATE,
  mood TEXT,
  intensity INTEGER,
  activities TEXT[],
  notes TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    DATE(m.created_at) as mood_date,
    m.mood,
    m.intensity,
    m.activities,
    m.notes
  FROM public.moods m
  WHERE m.user_id = user_uuid
    AND m.created_at >= NOW() - INTERVAL '1 day' * days_back
  ORDER BY m.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get mood statistics
CREATE OR REPLACE FUNCTION get_mood_stats(user_uuid UUID, days_back INTEGER DEFAULT 30)
RETURNS TABLE (
  most_common_mood TEXT,
  avg_intensity DECIMAL,
  total_entries INTEGER,
  mood_distribution JSON
) AS $$
BEGIN
  RETURN QUERY
  WITH mood_counts AS (
    SELECT 
      m.mood,
      COUNT(*) as count,
      AVG(m.intensity) as avg_int
    FROM public.moods m
    WHERE m.user_id = user_uuid
      AND m.created_at >= NOW() - INTERVAL '1 day' * days_back
    GROUP BY m.mood
  ),
  stats AS (
    SELECT 
      (SELECT mc.mood FROM mood_counts mc ORDER BY mc.count DESC LIMIT 1) as most_common,
      (SELECT AVG(m.intensity) FROM public.moods m WHERE m.user_id = user_uuid AND m.created_at >= NOW() - INTERVAL '1 day' * days_back) as avg_int,
      (SELECT COUNT(*) FROM public.moods m WHERE m.user_id = user_uuid AND m.created_at >= NOW() - INTERVAL '1 day' * days_back) as total
  )
  SELECT 
    stats.most_common,
    stats.avg_int,
    stats.total::INTEGER,
    (SELECT json_object_agg(mood, count) FROM mood_counts)::JSON as distribution
  FROM stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;