-- 0041_office_experience_lab.sql
-- Office "Experience Lab" (Experience Design Framework P1–P6).
-- Plan: ~/.claude/checklist/experience-design-framework.md
--
-- Additive + idempotent. Applied by the promote (rcs-migrate.sh; the Office
-- deploy-map entry maps `databases: ["tgv_db"]`, `migrations: "db/migrations"`).
--
-- Every row belongs to an OWNER (owner_kind + owner_id), never to a hardcoded
-- org: Office staff share ('office', <workspace>); a villager later owns
-- ('member', <member id>) or ('site', <domain>). Only tgv_app (Office + tgv.com
-- server) can read these today — no grant to tgv_tenant_app. Letting villagers
-- in means adding that grant together with an owner RLS policy, not before.

CREATE TABLE IF NOT EXISTS public.experience_briefs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  title       text NOT NULL DEFAULT '',
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- CreativeBrief
  created_by  text,
  updated_by  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_briefs_owner_idx
  ON public.experience_briefs (owner_kind, owner_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.experience_references (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  brief_id    uuid REFERENCES public.experience_briefs(id) ON DELETE SET NULL,
  title       text NOT NULL DEFAULT '',
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- { kind, source, assetId, lenses, rules }
  created_by  text,
  updated_by  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_references_owner_idx
  ON public.experience_references (owner_kind, owner_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.experience_recipes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  brief_id    uuid REFERENCES public.experience_briefs(id) ON DELETE SET NULL,
  title       text NOT NULL DEFAULT '',
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- ExperienceRecipe
  created_by  text,
  updated_by  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_recipes_owner_idx
  ON public.experience_recipes (owner_kind, owner_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.experience_evaluations (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  recipe_id   uuid REFERENCES public.experience_recipes(id) ON DELETE SET NULL,
  title       text NOT NULL DEFAULT '',
  data        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- { pageUrl, ratings, notes, total, mustFix }
  created_by  text,
  updated_by  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_evaluations_owner_idx
  ON public.experience_evaluations (owner_kind, owner_id, updated_at DESC);

-- Uploaded reference pictures. Small (the client downsizes first) and private,
-- so they live beside the rows that point at them instead of on the public CDN.
CREATE TABLE IF NOT EXISTS public.experience_assets (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  mime        text NOT NULL,
  bytes       bytea NOT NULL,
  created_by  text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_assets_owner_idx
  ON public.experience_assets (owner_kind, owner_id);

-- Per-owner switches. ai_enabled = false: no AI calls, AI buttons hidden.
CREATE TABLE IF NOT EXISTS public.experience_settings (
  owner_kind  text NOT NULL,
  owner_id    text NOT NULL,
  ai_enabled  boolean NOT NULL DEFAULT false,
  updated_by  text,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_kind, owner_id)
);

-- One row per AI call: who, what for, which model, how many tokens.
CREATE TABLE IF NOT EXISTS public.experience_ai_usage (
  id            bigserial PRIMARY KEY,
  owner_kind    text NOT NULL,
  owner_id      text NOT NULL,
  actor         text NOT NULL,
  action        text NOT NULL,
  provider      text NOT NULL,
  model         text NOT NULL,
  input_tokens  integer NOT NULL DEFAULT 0,
  output_tokens integer NOT NULL DEFAULT 0,
  ok            boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS experience_ai_usage_owner_idx
  ON public.experience_ai_usage (owner_kind, owner_id, created_at DESC);

ALTER TABLE public.experience_briefs      OWNER TO tgv_app;
ALTER TABLE public.experience_references  OWNER TO tgv_app;
ALTER TABLE public.experience_recipes     OWNER TO tgv_app;
ALTER TABLE public.experience_evaluations OWNER TO tgv_app;
ALTER TABLE public.experience_assets      OWNER TO tgv_app;
ALTER TABLE public.experience_settings    OWNER TO tgv_app;
ALTER TABLE public.experience_ai_usage    OWNER TO tgv_app;
ALTER SEQUENCE public.experience_ai_usage_id_seq OWNER TO tgv_app;
