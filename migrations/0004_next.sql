alter table conversations add column if not exists share_token text;
alter table conversations add column if not exists project_id integer;
create unique index if not exists conversations_share_token_idx on conversations (share_token);

create table if not exists projects (
  id serial primary key,
  user_id text not null,
  name text not null,
  brief text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists projects_user_id_idx on projects (user_id);

create table if not exists user_memory (
  user_id text primary key,
  display_name text not null default '',
  exam text not null default '',
  language text not null default '',
  notes text not null default ''
);
