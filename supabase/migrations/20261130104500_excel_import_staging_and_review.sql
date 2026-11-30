create table if not exists public.data_import_batches (
 id uuid primary key default gen_random_uuid(),
 target_table text not null,
 file_name text not null,
 sheet_name text,
 row_count integer not null default 0,
 imported_count integer not null default 0,
 status text not null default 'pending_review' check (status in ('pending_review','validated','completed','failed')),
 notes text,
 uploaded_by uuid not null references auth.users(id),
 created_at timestamptz not null default now()
);
create table if not exists public.data_import_rows (
 id uuid primary key default gen_random_uuid(),
 batch_id uuid not null references public.data_import_batches(id) on delete cascade,
 row_number integer not null,
 raw_data jsonb not null,
 normalized_data jsonb,
 validation_errors jsonb not null default '[]'::jsonb,
 status text not null default 'pending_review' check (status in ('pending_review','valid','imported','rejected')),
 created_at timestamptz not null default now(),
 unique(batch_id,row_number)
);
create index if not exists data_import_batches_uploaded_by_idx on public.data_import_batches(uploaded_by,created_at desc);
create index if not exists data_import_rows_batch_idx on public.data_import_rows(batch_id,row_number);
alter table public.data_import_batches enable row level security;
alter table public.data_import_rows enable row level security;
drop policy if exists "Managers manage import batches" on public.data_import_batches;
create policy "Managers manage import batches" on public.data_import_batches for all to authenticated
using (private.is_manager() or private.is_admin())
with check ((private.is_manager() or private.is_admin()) and uploaded_by = auth.uid());
drop policy if exists "Managers manage import rows" on public.data_import_rows;
create policy "Managers manage import rows" on public.data_import_rows for all to authenticated
using (exists(select 1 from public.data_import_batches b where b.id=batch_id and (b.uploaded_by=auth.uid() or private.is_admin())))
with check (exists(select 1 from public.data_import_batches b where b.id=batch_id and (b.uploaded_by=auth.uid() or private.is_admin())));
