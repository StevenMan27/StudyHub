-- Portal Materi & Kuis Fullstack Schema (PostgreSQL 17 + pgvector)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS vector;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Ekstensi pgvector belum tersedia di server ini; kolom vektor akan dilewati.';
END
$$;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  theme_id TEXT NOT NULL DEFAULT 'glacier-light',
  language_code TEXT NOT NULL DEFAULT 'id',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  session_scope TEXT NOT NULL CHECK (session_scope IN ('user', 'admin')),
  ip_address TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS semesters (
  number SMALLINT PRIMARY KEY CHECK (number BETWEEN 1 AND 8),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('active', 'upcoming', 'archived')),
  accent_hue SMALLINT NOT NULL DEFAULT 215,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
  slug TEXT PRIMARY KEY,
  semester_number SMALLINT NOT NULL REFERENCES semesters(number) ON DELETE RESTRICT,
  acronym TEXT NOT NULL,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('coding', 'non-coding')),
  coding_intensity TEXT NOT NULL CHECK (coding_intensity IN ('full', 'light', 'none')),
  programming_languages TEXT[] NOT NULL DEFAULT '{}',
  active_weeks SMALLINT[] NOT NULL DEFAULT '{}',
  summary TEXT NOT NULL,
  topics TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_semester ON courses(semester_number);

CREATE TABLE IF NOT EXISTS module_downloads (
  id TEXT PRIMARY KEY,
  course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  week_number SMALLINT NOT NULL CHECK (week_number BETWEEN 1 AND 16),
  module_type TEXT NOT NULL CHECK (module_type IN ('teori', 'praktikum')),
  session_label TEXT,
  display_name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('local_static', 'uploaded', 'external_drive')),
  relative_path TEXT,
  external_url TEXT,
  extension TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  download_count INTEGER NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_downloads_course_week ON module_downloads(course_slug, week_number);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id TEXT PRIMARY KEY,
  course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  week_number SMALLINT CHECK (week_number IS NULL OR (week_number BETWEEN 1 AND 16)),
  module_type TEXT NOT NULL DEFAULT 'mixed' CHECK (module_type IN ('teori', 'praktikum', 'mixed')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('mudah', 'sedang', 'susah', 'extra_susah', 'super_susah')),
  kind TEXT NOT NULL CHECK (kind IN ('mcq_concept', 'code_error_2input', 'code_fill_blank', 'code_trace')),
  prompt TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  answer_key_json JSONB NOT NULL,
  explanation_why_correct TEXT NOT NULL,
  explanation_why_wrong TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_lookup ON quiz_questions(course_slug, difficulty, week_number);

CREATE TABLE IF NOT EXISTS quiz_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scope TEXT NOT NULL CHECK (scope IN ('module', 'week', 'semester')),
  course_slug TEXT NOT NULL,
  week_number SMALLINT,
  module_type TEXT NOT NULL DEFAULT 'mixed',
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  question_ids TEXT[] NOT NULL,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  grades_json JSONB,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted')),
  score_percent SMALLINT,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL,
  focus_loss_count INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_quiz_sessions_user ON quiz_sessions(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_status ON quiz_sessions(status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_key TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, module_key)
);

CREATE TABLE IF NOT EXISTS user_checklist (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  checklist_key TEXT NOT NULL,
  checked BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, checklist_key)
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  entity_key TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS security_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  email_attempt TEXT,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warn', 'critical')),
  ip_address TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_security_logs_created ON security_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_logs_severity ON security_logs(severity, created_at DESC);
