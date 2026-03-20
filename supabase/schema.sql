-- USERS (handled by Supabase Auth, we extend it)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  xp integer default 0,
  level integer default 1,
  streak integer default 0,
  last_active date,
  created_at timestamp with time zone default now()
);

-- SUBJECTS
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text,
  description text,
  color text
);

-- QUIZZES
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects on delete cascade,
  title text not null,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  xp_reward integer default 10,
  created_at timestamp with time zone default now()
);

-- QUESTIONS
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references public.quizzes on delete cascade,
  question_text text not null,
  options jsonb not null,
  correct_answer text not null,
  explanation text,
  created_at timestamp with time zone default now()
);

-- USER PROGRESS
create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  quiz_id uuid references public.quizzes on delete cascade,
  score integer default 0,
  xp_earned integer default 0,
  completed_at timestamp with time zone default now(),
  unique(user_id, quiz_id)
);

-- BADGES
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon text,
  condition_type text,
  condition_value integer
);

-- USER BADGES
create table public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  badge_id uuid references public.badges on delete cascade,
  earned_at timestamp with time zone default now(),
  unique(user_id, badge_id)
);

-- ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_badges enable row level security;

create policy "Users can view all profiles" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Users can view own progress" on public.user_progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress" on public.user_progress for insert with check (auth.uid() = user_id);