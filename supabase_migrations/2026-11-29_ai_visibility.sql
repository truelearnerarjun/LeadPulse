-- AI answer tracking: which AI engines named the business for its search phrase.
-- Additive only. Run once in the Supabase SQL Editor. Safe to re-run.
-- If you use other lead tables (SUPABASE_ALLOWED_TABLES), repeat the ALTER lines for them.

ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_query TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_checked_at TIMESTAMPTZ;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_named_by TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_possible_by TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_missed_by TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS ai_competitors TEXT DEFAULT '';

ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_query TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_checked_at TIMESTAMPTZ;
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_named_by TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_possible_by TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_missed_by TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS ai_competitors TEXT DEFAULT '';

NOTIFY pgrst, 'reload schema';
