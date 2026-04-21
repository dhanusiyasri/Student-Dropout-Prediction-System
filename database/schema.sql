-- Database Schema for EduShield AI

-- 1. Profiles table (linked to Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT,
    role TEXT CHECK (role IN ('admin', 'teacher')) DEFAULT 'teacher',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Students table
CREATE TABLE IF NOT EXISTS public.students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    attendance FLOAT DEFAULT 1.0,
    marks FLOAT DEFAULT 0.0,
    study_hours FLOAT DEFAULT 0.0,
    failures INT DEFAULT 0,
    activity_score FLOAT DEFAULT 0.0,
    parent_income FLOAT DEFAULT 0.0,
    other_reasons TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on students
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- 3. Predictions history table
CREATE TABLE IF NOT EXISTS public.predictions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    risk_level TEXT CHECK (risk_level IN ('Low', 'Medium', 'High')),
    probability FLOAT,
    factors JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on predictions
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- RBAC Policies (Simplified for development)
-- Allow all access to students and predictions for easy testing/seeding
CREATE POLICY "Allow all access to students" 
ON public.students FOR ALL 
USING (true);

CREATE POLICY "Allow all access to predictions" 
ON public.predictions FOR ALL 
USING (true);

CREATE POLICY "Allow users to read their own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);
