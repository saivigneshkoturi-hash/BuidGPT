alter table conversations add column if not exists pinned boolean not null default false;
create index if not exists conversations_pinned_idx on conversations (user_id, pinned);
