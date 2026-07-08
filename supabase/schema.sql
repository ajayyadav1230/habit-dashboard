-- DDL for HabitOS database schema

-- Enable UUID extension if needed (usually enabled by default on Supabase)
create extension if not exists "uuid-ossp";

-- 1. Create Profiles Table (references auth.users)
create table if not exists public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    email text,
    name text,
    avatar_url text,
    onboarding_completed boolean default false,
    xp integer default 0,
    streak_freezes integer default 0,
    is_pro boolean default false,
    updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Create Habits Table
create table if not exists public.habits (
    id bigint primary key generated always as identity,
    user_id uuid references public.profiles(id) on delete cascade not null,
    habit_name text not null,
    category text,
    target_frequency text default 'daily',
    color text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Create Habit Logs Table
create table if not exists public.habit_logs (
    id bigint primary key generated always as identity,
    user_id uuid references public.profiles(id) on delete cascade not null,
    habit_id bigint references public.habits(id) on delete cascade not null,
    date text not null,
    completed boolean default true,
    score integer default 0,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Create Tasks Table
create table if not exists public.tasks (
    id bigint primary key generated always as identity,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    due_date text,
    priority text default 'Medium',
    completed boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 6. Create Challenges Table
create table if not exists public.challenges (
    id bigint primary key generated always as identity,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    target_days integer not null,
    current_day integer default 0,
    emoji text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

alter table public.tasks enable row level security;
alter table public.challenges enable row level security;

-- Profiles Policies
create policy "Users can view their own profile" on public.profiles
    for select using (auth.uid() = id);

create policy "Users can insert their own profile" on public.profiles
    for insert with check (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
    for update using (auth.uid() = id);

-- Habits Policies
create policy "Users can view their own habits" on public.habits
    for select using (auth.uid() = user_id);

create policy "Users can insert their own habits" on public.habits
    for insert with check (auth.uid() = user_id);

create policy "Users can update their own habits" on public.habits
    for update using (auth.uid() = user_id);

create policy "Users can delete their own habits" on public.habits
    for delete using (auth.uid() = user_id);

-- Habit Logs Policies
create policy "Users can view their own logs" on public.habit_logs
    for select using (auth.uid() = user_id);

create policy "Users can insert their own logs" on public.habit_logs
    for insert with check (auth.uid() = user_id);

create policy "Users can update their own logs" on public.habit_logs
    for update using (auth.uid() = user_id);

create policy "Users can delete their own logs" on public.habit_logs
    for delete using (auth.uid() = user_id);

-- Tasks Policies
create policy "Users can view their own tasks" on public.tasks
    for select using (auth.uid() = user_id);

create policy "Users can insert their own tasks" on public.tasks
    for insert with check (auth.uid() = user_id);

create policy "Users can update their own tasks" on public.tasks
    for update using (auth.uid() = user_id);

create policy "Users can delete their own tasks" on public.tasks
    for delete using (auth.uid() = user_id);

-- Challenges Policies
create policy "Users can view their own challenges" on public.challenges
    for select using (auth.uid() = user_id);

create policy "Users can insert their own challenges" on public.challenges
    for insert with check (auth.uid() = user_id);

create policy "Users can update their own challenges" on public.challenges
    for update using (auth.uid() = user_id);

create policy "Users can delete their own challenges" on public.challenges
    for delete using (auth.uid() = user_id);

-- Auto Profile Trigger from auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, email, name, avatar_url, onboarding_completed, xp, streak_freezes, is_pro)
    values (
        new.id,
        new.email,
        coalesce(new.raw_user_meta_data->>'full_name', ''),
        coalesce(new.raw_user_meta_data->>'avatar_url', ''),
        false,
        0,
        0,
        false
    )
    on conflict (id) do nothing;
    return new;
end;
$$ language plpgsql security definer;

-- Bind the trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- ==========================================
-- NEW MIGRATION: Database Sync Tables
-- ==========================================

-- 1. Routines Table
create table if not exists public.routines (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    steps jsonb not null default '[]'::jsonb,
    type text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Focus Sessions Table
create table if not exists public.focus_sessions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    task_title text not null,
    duration integer not null,
    completed boolean not null default false,
    timestamp text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Weight Logs Table
create table if not exists public.weight_logs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    weight numeric not null,
    body_fat numeric,
    date text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Body Measurements Table
create table if not exists public.body_measurements (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    chest numeric,
    waist numeric,
    arms numeric,
    shoulders numeric,
    legs numeric,
    date text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Recovery Logs Table
create table if not exists public.recovery_logs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    score integer not null,
    date text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- --- Enable Row Level Security (RLS) ---
alter table public.routines enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.weight_logs enable row level security;
alter table public.body_measurements enable row level security;
alter table public.recovery_logs enable row level security;

-- --- RLS Access Policies ---
create policy "Users can view their own routines" on public.routines for select using (auth.uid() = user_id);
create policy "Users can insert their own routines" on public.routines for insert with check (auth.uid() = user_id);
create policy "Users can update their own routines" on public.routines for update using (auth.uid() = user_id);
create policy "Users can delete their own routines" on public.routines for delete using (auth.uid() = user_id);

create policy "Users can view their own focus_sessions" on public.focus_sessions for select using (auth.uid() = user_id);
create policy "Users can insert their own focus_sessions" on public.focus_sessions for insert with check (auth.uid() = user_id);
create policy "Users can update their own focus_sessions" on public.focus_sessions for update using (auth.uid() = user_id);
create policy "Users can delete their own focus_sessions" on public.focus_sessions for delete using (auth.uid() = user_id);

create policy "Users can view their own weight_logs" on public.weight_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own weight_logs" on public.weight_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own weight_logs" on public.weight_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own weight_logs" on public.weight_logs for delete using (auth.uid() = user_id);

create policy "Users can view their own body_measurements" on public.body_measurements for select using (auth.uid() = user_id);
create policy "Users can insert their own body_measurements" on public.body_measurements for insert with check (auth.uid() = user_id);
create policy "Users can update their own body_measurements" on public.body_measurements for update using (auth.uid() = user_id);
create policy "Users can delete their own body_measurements" on public.body_measurements for delete using (auth.uid() = user_id);

create policy "Users can view their own recovery_logs" on public.recovery_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own recovery_logs" on public.recovery_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own recovery_logs" on public.recovery_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own recovery_logs" on public.recovery_logs for delete using (auth.uid() = user_id);

-- ==========================================
-- NEW MIGRATION: Localization & Personalization
-- ==========================================

-- 1. Alter Profiles Table to support localization standard codes
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'US',
ADD COLUMN IF NOT EXISTS state_code TEXT,
ADD COLUMN IF NOT EXISTS language_code TEXT DEFAULT 'en',
ADD COLUMN IF NOT EXISTS currency_code TEXT DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'America/New_York',
ADD COLUMN IF NOT EXISTS measurement_system TEXT DEFAULT 'metric',
ADD COLUMN IF NOT EXISTS date_format TEXT DEFAULT 'DD/MM/YYYY',
ADD COLUMN IF NOT EXISTS profile_visibility TEXT DEFAULT 'private',
ADD COLUMN IF NOT EXISTS preferred_notification_time TIME DEFAULT '07:00:00';

-- 2. Pricing Plans Table
CREATE TABLE IF NOT EXISTS public.pricing_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country_code TEXT NOT NULL UNIQUE,
    currency TEXT NOT NULL,
    monthly_price NUMERIC NOT NULL,
    stripe_price_id TEXT NOT NULL
);

-- Enable RLS on pricing_plans
ALTER TABLE public.pricing_plans ENABLE ROW LEVEL SECURITY;

-- Allow public read access to pricing plans
CREATE POLICY "Allow public read access to pricing_plans" ON public.pricing_plans FOR SELECT USING (true);

-- 3. Insert Mock Plan Data
INSERT INTO public.pricing_plans (country_code, currency, monthly_price, stripe_price_id)
VALUES 
    ('US', 'USD', 7.00, 'price_us_pro'),
    ('IN', 'INR', 499.00, 'price_in_pro'),
    ('DE', 'EUR', 6.00, 'price_de_pro'),
    ('GB', 'GBP', 5.00, 'price_gb_pro'),
    ('FR', 'EUR', 6.00, 'price_fr_pro'),
    ('BR', 'BRL', 29.00, 'price_br_pro'),
    ('JP', 'JPY', 980.00, 'price_jp_pro'),
    ('CN', 'CNY', 49.00, 'price_cn_pro'),
    ('AE', 'AED', 25.00, 'price_ae_pro'),
    ('RU', 'RUB', 499.00, 'price_ru_pro')
ON CONFLICT (country_code) DO UPDATE
SET currency = EXCLUDED.currency,
    monthly_price = EXCLUDED.monthly_price,
    stripe_price_id = EXCLUDED.stripe_price_id;
