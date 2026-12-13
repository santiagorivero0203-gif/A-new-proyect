-- ==============================================================================
-- MIGRACIÓN: PHYSICS_TRAINER (Cinemática y Vectores · Tipler & Mosca)
-- ==============================================================================
-- Registra intentos detallados (`physics_attempts`) y dominio por arquetipo
-- (`physics_archetype_mastery`) con Row-Level Security estricto para Supabase Auth.
-- Solo los aciertos en Modo Examen Limpio (`assist_mode = 'exam'`) incrementan
-- `clean_exam_solves` hacia el umbral automático de dominio (`>= 3`).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.physics_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  archetype_id TEXT NOT NULL,
  section TEXT NOT NULL CHECK (section IN ('kinematics', 'vectors')),
  domain TEXT NOT NULL,
  assist_mode TEXT NOT NULL CHECK (assist_mode IN ('guided', 'data-only', 'exam')),
  used_vector_bridge BOOLEAN DEFAULT FALSE,
  hints_revealed INTEGER DEFAULT 0,
  is_correct BOOLEAN NOT NULL,
  time_spent_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.physics_archetype_mastery (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  archetype_id TEXT NOT NULL,
  guided_solves INTEGER DEFAULT 0,
  clean_exam_solves INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  is_mastered BOOLEAN GENERATED ALWAYS AS (clean_exam_solves >= 3) STORED,
  last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, archetype_id)
);

CREATE INDEX IF NOT EXISTS idx_physics_attempts_user_id
  ON public.physics_attempts(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_physics_archetype_mastery_user_id
  ON public.physics_archetype_mastery(user_id);

ALTER TABLE public.physics_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.physics_archetype_mastery ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.physics_attempts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.physics_archetype_mastery TO authenticated;

CREATE POLICY "physics_attempts_select_own" ON public.physics_attempts
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "physics_attempts_insert_own" ON public.physics_attempts
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "physics_attempts_delete_own" ON public.physics_attempts
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "physics_archetype_mastery_select_own" ON public.physics_archetype_mastery
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "physics_archetype_mastery_insert_own" ON public.physics_archetype_mastery
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "physics_archetype_mastery_update_own" ON public.physics_archetype_mastery
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "physics_archetype_mastery_delete_own" ON public.physics_archetype_mastery
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);
