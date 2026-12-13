-- ==============================================================================
-- MIGRACIÓN: NOMENCLATURE_MASTERY (Progreso Adaptativo de Nomenclatura Química)
-- ==============================================================================
-- Almacena métricas ligeras por familia química, sistema de nomenclatura y error_tag,
-- con Row-Level Security estricto para Supabase Auth.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.nomenclature_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    family_type TEXT NOT NULL,
    system_type TEXT NOT NULL CHECK (
        system_type IN ('systematic', 'stock', 'traditional', 'formula_building')
    ),
    error_tag TEXT,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
    streak INTEGER NOT NULL DEFAULT 0 CHECK (streak >= 0),
    last_practiced_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX IF NOT EXISTS idx_nomenclature_mastery_user_id
    ON public.nomenclature_mastery(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_nomenclature_mastery_unique_bucket
    ON public.nomenclature_mastery(user_id, family_type, system_type, COALESCE(error_tag, '__NONE__'));

ALTER TABLE public.nomenclature_mastery ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nomenclature_mastery TO authenticated;

CREATE POLICY "nomenclature_mastery_select_own" ON public.nomenclature_mastery
    FOR SELECT TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "nomenclature_mastery_insert_own" ON public.nomenclature_mastery
    FOR INSERT TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "nomenclature_mastery_update_own" ON public.nomenclature_mastery
    FOR UPDATE TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "nomenclature_mastery_delete_own" ON public.nomenclature_mastery
    FOR DELETE TO authenticated
    USING ((select auth.uid()) = user_id);

