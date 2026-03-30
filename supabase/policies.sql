-- Teacher's Command Center v7 - Supabase RLS Policies

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE funding_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE funding_deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance_proposals ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all, update own
CREATE POLICY "Public profiles are viewable"
ON profiles FOR SELECT
USING (true);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Live Classes: Teacher owns, public can view if public
CREATE POLICY "Teachers manage own live classes"
ON live_classes FOR ALL
USING (auth.uid() = teacher_id)
WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Public can view public live classes"
ON live_classes FOR SELECT
USING (is_public = true AND status != 'cancelled');

-- Content Items: Teacher owns, public can view if public
CREATE POLICY "Teachers manage own content"
ON content_items FOR ALL
USING (auth.uid() = teacher_id)
WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Public can view public content"
ON content_items FOR SELECT
USING (is_public = true);

-- Classrooms: Teacher owns
CREATE POLICY "Teachers manage own classrooms"
ON classrooms FOR ALL
USING (auth.uid() = teacher_id)
WITH CHECK (auth.uid() = teacher_id);

-- Students: Teacher owns classroom students
CREATE POLICY "Teachers manage classroom students"
ON students FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM classrooms 
    WHERE classrooms.id = students.classroom_id 
    AND classrooms.teacher_id = auth.uid()
  )
);

-- Grades: Teacher owns
CREATE POLICY "Teachers manage grades"
ON grades FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM classrooms 
    WHERE classrooms.id = grades.classroom_id 
    AND classrooms.teacher_id = auth.uid()
  )
);

-- Funding Pools: Teacher owns, public can view
CREATE POLICY "Teachers manage own funding pools"
ON funding_pools FOR ALL
USING (auth.uid() = teacher_id)
WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Public can view funding pools"
ON funding_pools FOR SELECT
USING (true);

-- Funding Deposits: Public can view pool deposits, create own
CREATE POLICY "Public can view pool deposits"
ON funding_deposits FOR SELECT
USING (true);

CREATE POLICY "Users can create deposits"
ON funding_deposits FOR INSERT
WITH CHECK (true);

-- Governance Proposals: Public can view, token holders can vote
CREATE POLICY "Public can view proposals"
ON governance_proposals FOR SELECT
USING (true);

CREATE POLICY "Pool owners can create proposals"
ON governance_proposals FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM funding_pools 
    WHERE funding_pools.id = governance_proposals.pool_id 
    AND funding_pools.teacher_id = auth.uid()
  )
);

-- Create indexes for performance
CREATE INDEX idx_live_classes_teacher ON live_classes(teacher_id);
CREATE INDEX idx_content_teacher ON content_items(teacher_id);
CREATE INDEX idx_classrooms_teacher ON classrooms(teacher_id);
CREATE INDEX idx_students_classroom ON students(classroom_id);
CREATE INDEX idx_funding_teacher ON funding_pools(teacher_id);
