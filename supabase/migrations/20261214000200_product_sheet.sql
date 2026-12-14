-- Carga de productos por hoja (usuario, 14-12-2026: hoja + comando, Excel y CSV; packages/importer).
-- 1) Foto de cada oferta: la cede la tienda (feed) o la sirve Amazon (SiteStripe o su API). Solo la
--    dirección: nunca se descarga ni se copia la imagen.
alter table public.offers
  add column image_url text check (image_url ~ '^https://[^/]+/');

-- 2) Cola de revisión (09-architecture §6.4), lo mínimo para que la carga mande ahí los casos dudosos
--    (CLAUDE.md, "Reglas de publicación"). El panel la leerá cuando tenga su fuente de Supabase.
create table public.review_queue (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in (
    'page_revision', 'match_candidate', 'price_report', 'gift_idea', 'agent_proposal', 'import_alert'
  )),
  entity text not null check (entity in ('product', 'offer', 'page', 'gift_idea')),
  entity_id uuid,
  reason text not null check (reason ~ '^[a-z_]+$'),
  -- Lo que hace falta para decidir sin buscar: fila de la hoja, valores en conflicto…
  details jsonb not null default '{}',
  status text not null default 'open' check (status in ('open', 'changes_requested', 'approved', 'discarded')),
  assigned_to uuid,
  priority integer not null default 0,
  due_at timestamptz,
  created_by_kind text not null check (created_by_kind in ('person', 'agent', 'importer', 'web')),
  created_at timestamptz not null default now()
);
-- Subir la misma hoja dos veces no repite el aviso: uno abierto por cosa y motivo.
create unique index review_queue_open_idx on public.review_queue (kind, entity, entity_id, reason)
  where status = 'open';
create index review_queue_status_idx on public.review_queue (status, created_at);
-- Solo el panel y la carga (clave de servicio o conexión directa): sin política pública.
alter table public.review_queue enable row level security;

-- 3) Salvaguardas de publicación automática (CLAUDE.md; usuario, 13-12-2026): límite diario de 20
--    fichas publicadas solas, pausa con 10 alertas abiertas y pausa manual desde el panel.
insert into public.settings (key, value) values
  ('publication.daily_limit', '20'),
  ('publication.alert_pause_threshold', '10'),
  ('publication.auto_paused', 'false')
on conflict (key) do nothing;
