-- Next-Gen Database Schema for EduShield AI

-- 1. Student History (Time-Series)
CREATE TABLE IF NOT EXISTS public.student_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    week_number INT NOT NULL,
    attendance FLOAT,
    marks FLOAT,
    study_hours FLOAT,
    failures INT,
    activity_score FLOAT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Interventions (Optimization)
CREATE TABLE IF NOT EXISTS public.interventions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    intervention_type TEXT CHECK (intervention_type IN ('Mentoring', 'Tutoring', 'Financial Aid', 'Counseling')),
    status TEXT CHECK (status IN ('Planned', 'Active', 'Completed')),
    impact_score FLOAT, -- Success probability or actual improvement
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Alerts (Automation)
CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    risk_level TEXT,
    message TEXT,
    is_sent BOOLEAN DEFAULT FALSE,
    channel TEXT CHECK (channel IN ('WhatsApp', 'Email', 'Dashboard')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Peer Network (Graph)
CREATE TABLE IF NOT EXISTS public.peer_network (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_a_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    student_b_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    relationship_type TEXT DEFAULT 'classmate',
    weight FLOAT DEFAULT 0.5, -- Strength of influence
    UNIQUE(student_a_id, student_b_id)
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_history_student ON public.student_history(student_id);
CREATE INDEX IF NOT EXISTS idx_history_week ON public.student_history(week_number);
CREATE INDEX IF NOT EXISTS idx_peer_a ON public.peer_network(student_a_id);
CREATE INDEX IF NOT EXISTS idx_peer_b ON public.peer_network(student_b_id);

-- RLS Policies for Next-Gen tables
ALTER TABLE public.student_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_network ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to history" ON public.student_history FOR ALL USING (true);
CREATE POLICY "Allow all access to interventions" ON public.interventions FOR ALL USING (true);
CREATE POLICY "Allow all access to alerts" ON public.alerts FOR ALL USING (true);
CREATE POLICY "Allow all access to peer_network" ON public.peer_network FOR ALL USING (true);
