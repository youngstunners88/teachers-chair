-- Agent Memory Tables
-- Persistent memory for Hermes and SpaceBot agents with offline sync support

create table if not exists agent_sessions (
    id uuid primary key default gen_random_uuid(),
    agent_id text not null check (agent_id in ('hermes', 'spacebot')),
    teacher_id uuid references auth.users(id) on delete cascade,
    status text not null default 'active' check (status in ('active', 'archived', 'recovered')),
    created_at timestamptz not null default now(),
    last_active_at timestamptz not null default now(),
    recovered_at timestamptz,
    context_snapshot jsonb default '{}',
    vector_clock jsonb default '{}',
    unique(agent_id, teacher_id, status) where status = 'active'
);

comment on table agent_sessions is 'Active and archived agent conversation sessions';

-- Messages

create table if not exists agent_messages (
    id uuid primary key default gen_random_uuid(),
    session_id uuid not null references agent_sessions(id) on delete cascade,
    agent_id text not null check (agent_id in ('hermes', 'spacebot')),
    role text not null check (role in ('user', 'agent', 'system')),
    content text not null,
    metadata jsonb default '{}',
    timestamp timestamptz not null default now(),
    vector_clock jsonb default '{}',
    synced boolean not null default true
);

create index if not exists idx_agent_messages_session on agent_messages(session_id, timestamp desc);

-- Tool outputs

create table if not exists agent_tool_outputs (
    id uuid primary key default gen_random_uuid(),
    session_id uuid not null references agent_sessions(id) on delete cascade,
    agent_id text not null check (agent_id in ('hermes', 'spacebot')),
    tool_name text not null,
    input jsonb not null,
    output jsonb,
    error text,
    timestamp timestamptz not null default now(),
    synced boolean not null default true
);

create index if not exists idx_agent_tool_outputs_session on agent_tool_outputs(session_id, timestamp desc);

-- Teacher preferences per agent

create table if not exists agent_preferences (
    id uuid primary key default gen_random_uuid(),
    agent_id text not null check (agent_id in ('hermes', 'spacebot')),
    teacher_id uuid references auth.users(id) on delete cascade,
    key text not null,
    value jsonb not null,
    updated_at timestamptz not null default now(),
    vector_clock jsonb default '{}',
    unique(agent_id, teacher_id, key)
);

create index if not exists idx_agent_preferences_lookup on agent_preferences(agent_id, teacher_id, key);

-- Sync queue (server-side mirror for conflict resolution)

create table if not exists agent_sync_log (
    id uuid primary key default gen_random_uuid(),
    operation text not null check (operation in ('create', 'update', 'delete')),
    table_name text not null,
    payload jsonb not null,
    attempts int not null default 0,
    created_at timestamptz not null default now(),
    resolved_at timestamptz
);

create index if not exists idx_agent_sync_log_created on agent_sync_log(created_at) where resolved_at is null;

-- Row Level Security

alter table agent_sessions enable row level security;
alter table agent_messages enable row level security;
alter table agent_tool_outputs enable row level security;
alter table agent_preferences enable row level security;
alter table agent_sync_log enable row level security;

-- Policies: teachers can only see their own data

create policy "Teachers own sessions"
    on agent_sessions for all
    using (teacher_id = auth.uid());

create policy "Teachers own messages"
    on agent_messages for all
    using (session_id in (select id from agent_sessions where teacher_id = auth.uid()));

create policy "Teachers own tool outputs"
    on agent_tool_outputs for all
    using (session_id in (select id from agent_sessions where teacher_id = auth.uid()));

create policy "Teachers own preferences"
    on agent_preferences for all
    using (teacher_id = auth.uid());

create policy "Teachers own sync log"
    on agent_sync_log for all
    using (true); -- Sync log is system-managed, restricted at API layer
