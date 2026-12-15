-- ==============================================================================
-- MIGRACIÓN: CHEMISTRY_MASTERY (Progreso Unificado por Módulo M1–M8 y error_tag)
-- ==============================================================================
-- Extiende la telemetría adaptativa de Nomenclatura (M2B) a todo el Hub de
-- Principios de Química I con Row-Level Security estricto para Supabase Auth.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.chemistry_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL CHECK (
        module_id IN (
            'm1_measurements',
            'm2a_atoms_ponderal',
            'm2b_nomenclature',
            'm3_quantum',
            'm4_periodic',
            'm5_bonding',
            'm6_geometry',
            'm7_stoichiometry_redox',
            'm8_states_matter'
        )
    ),
    subtopic TEXT NOT NULL,
    error_tag TEXT,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
    streak INTEGER NOT NULL DEFAULT 0 CHECK (streak >= 0),
    last_practiced_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX IF NOT EXISTS idx_chemistry_mastery_user_module
    ON public.chemistry_mastery(user_id, module_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_chemistry_mastery_unique_bucket
    ON public.chemistry_mastery(user_id, module_id, subtopic, COALESCE(error_tag, '__NONE__'));

ALTER TABLE public.chemistry_mastery ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.chemistry_mastery TO authenticated;

CREATE POLICY "chemistry_mastery_select_own" ON public.chemistry_mastery
    FOR SELECT TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "chemistry_mastery_insert_own" ON public.chemistry_mastery
    FOR INSERT TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "chemistry_mastery_update_own" ON public.chemistry_mastery
    FOR UPDATE TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "chemistry_mastery_delete_own" ON public.chemistry_mastery
    FOR DELETE TO authenticated
    USING ((select auth.uid()) = user_id);
