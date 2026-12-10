-- R115 (applied via MCP): server-only sync memory for register links + search_path on 3 helper functions.
alter table public.register_links add column if not exists sync_state jsonb not null default '{}'::jsonb;
-- do $$ ... alter function nf_disposable / nf_file_kind / nf_norm_email set search_path = public, pg_temp ... $$;
