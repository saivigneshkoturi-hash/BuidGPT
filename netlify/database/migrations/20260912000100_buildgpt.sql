-- BuildGPT per-user studio data
create table if not exists conversations (
  id serial primary key,
  user_id text not null,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists conversations_user_id_idx on conversations (user_id);

create table if not exists messages (
  id serial primary key,
  conversation_id integer not null references conversations(id) on delete cascade,
  user_id text not null,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_id_idx on messages (conversation_id);

create table if not exists mvps (
  id serial primary key,
  user_id text not null,
  idea text not null default '',
  name text not null default 'Untitled MVP',
  data text not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mvps_user_id_idx on mvps (user_id);

create table if not exists portfolios (
  id serial primary key,
  user_id text not null,
  brief text not null default '',
  name text not null default 'Untitled portfolio',
  data text not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists portfolios_user_id_idx on portfolios (user_id);

create table if not exists resumes (
  id serial primary key,
  user_id text not null,
  source text not null default '',
  title text not null default 'Untitled resume',
  data text not null default '{}',
  ats_score integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists resumes_user_id_idx on resumes (user_id);
