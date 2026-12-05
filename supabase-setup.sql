create table if not exists public.portfolio_content (
  key text primary key check (key = 'portfolio'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;

create policy "Portfolio data is publicly readable"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert portfolio data"
  on public.portfolio_content
  for insert
  to authenticated
  with check (true);

create policy "Authenticated admins can update portfolio data"
  on public.portfolio_content
  for update
  to authenticated
  using (true)
  with check (true);
