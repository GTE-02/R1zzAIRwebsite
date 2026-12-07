-- R1zz Air Airline & Miles Database Schema for Supabase (PostgreSQL)
-- Applied to project: R1zzAir (hueuidimnfykraqzgvnr)

create extension if not exists "pgcrypto";

-- 1. Linked Roblox Accounts
create table if not exists public.roblox_links (
  id uuid primary key default gen_random_uuid(),
  roblox_user_id bigint not null unique,
  username text not null,
  display_name text not null,
  avatar_url text,
  verification_code text not null,
  verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_roblox_links_username on public.roblox_links (lower(username));

-- 2. R1zz Points / Miles Accounts (Synced between Website & Roblox Game)
create table if not exists public.miles_accounts (
  id uuid primary key default gen_random_uuid(),
  roblox_user_id bigint not null unique,
  username text not null,
  balance integer not null default 250,
  lifetime_earned integer not null default 250,
  tier text not null default 'Silver' check (tier in ('Silver', 'Gold', 'Platinum', 'Diamond')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.miles_transactions (
  id uuid primary key default gen_random_uuid(),
  roblox_user_id bigint not null,
  delta integer not null,
  reason text not null,
  source text not null check (source in ('website', 'roblox_game', 'admin')),
  booking_ref text,
  created_at timestamptz not null default now()
);

create index if not exists idx_miles_tx_user on public.miles_transactions (roblox_user_id, created_at desc);

-- 3. Scheduled R1zz Air Flights
create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  flight_number text not null unique,
  origin_code text not null,
  origin_city text not null,
  destination_code text not null,
  destination_city text not null,
  departure_time timestamptz not null,
  arrival_time timestamptz not null,
  aircraft text not null default 'Airbus A350-900',
  gate text not null default 'A1',
  terminal text not null default 'Terminal 1',
  economy_price_robux integer not null default 0,
  business_price_robux integer not null default 250,
  first_price_robux integer not null default 650,
  economy_miles_price integer not null default 400,
  business_miles_price integer not null default 1200,
  first_miles_price integer not null default 2800,
  miles_earned_economy integer not null default 150,
  miles_earned_business integer not null default 400,
  miles_earned_first integer not null default 900,
  business_gamepass_id bigint,
  first_gamepass_id bigint,
  business_devproduct_id bigint,
  first_devproduct_id bigint,
  status text not null default 'scheduled' check (status in ('scheduled', 'boarding', 'departed', 'cancelled')),
  total_seats integer not null default 180,
  created_at timestamptz not null default now()
);

create index if not exists idx_flights_departure on public.flights (departure_time asc);

-- 4. Passenger Tickets / Bookings
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  flight_id uuid not null references public.flights(id) on delete cascade,
  roblox_user_id bigint not null,
  roblox_username text not null,
  cabin_class text not null check (cabin_class in ('economy', 'business', 'first')),
  seat_number text not null,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'confirmed', 'checked_in', 'cancelled')),
  robux_paid integer not null default 0,
  miles_used integer not null default 0,
  miles_awarded integer not null default 0,
  payment_method text not null default 'free' check (payment_method in ('free', 'gamepass', 'devproduct', 'miles', 'sandbox')),
  payment_reference text,
  checked_in boolean not null default false,
  passport_verified boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_tickets_roblox_user on public.tickets (roblox_user_id, created_at desc);
create index if not exists idx_tickets_booking_ref on public.tickets (booking_ref);
create index if not exists idx_tickets_flight_id on public.tickets (flight_id);

-- 5. In-Game Ticket Person Check-In Audit Logs
create table if not exists public.checkin_logs (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid references public.tickets(id) on delete set null,
  booking_ref text,
  roblox_user_id bigint not null,
  roblox_username text,
  agent_name text not null default 'Ticket Person',
  result text not null check (result in ('granted', 'denied_no_ticket', 'denied_unpaid', 'already_checked_in')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_checkin_logs_created on public.checkin_logs (created_at desc);
create index if not exists idx_checkin_logs_ticket_id on public.checkin_logs (ticket_id);

-- 6. Row Level Security
alter table public.roblox_links enable row level security;
alter table public.miles_accounts enable row level security;
alter table public.miles_transactions enable row level security;
alter table public.flights enable row level security;
alter table public.tickets enable row level security;
alter table public.checkin_logs enable row level security;

drop policy if exists "Public can read flights" on public.flights;
create policy "Public can read flights"
  on public.flights for select
  to anon, authenticated
  using (true);

-- 7. Seed Initial R1zz Air Flights
insert into public.flights (
  flight_number, origin_code, origin_city, destination_code, destination_city,
  departure_time, arrival_time, aircraft, gate, terminal,
  economy_price_robux, business_price_robux, first_price_robux,
  economy_miles_price, business_miles_price, first_miles_price,
  miles_earned_economy, miles_earned_business, miles_earned_first,
  status, total_seats
)
values
  (
    'RZ101', 'RZX', 'Rizzonia International', 'BLX', 'Bloxburg Skyport',
    now() + interval '2 hours', now() + interval '4 hours 30 minutes',
    'Airbus A350-900', 'G04', 'Terminal 1',
    0, 250, 650,
    400, 1200, 2800,
    150, 400, 900,
    'boarding', 180
  ),
  (
    'RZ204', 'RZX', 'Rizzonia International', 'KRM', 'Korblox Metro Hub',
    now() + interval '5 hours', now() + interval '8 hours 15 minutes',
    'Boeing 787-9 Dreamliner', 'B12', 'Terminal 2',
    0, 300, 750,
    450, 1400, 3200,
    200, 500, 1100,
    'scheduled', 160
  ),
  (
    'RZ309', 'BLX', 'Bloxburg Skyport', 'DMN', 'Dominus Bay Resort',
    now() + interval '1 day', now() + interval '1 day 3 hours',
    'Airbus A321neo', 'A02', 'Terminal 1',
    0, 200, 500,
    350, 1000, 2400,
    120, 350, 800,
    'scheduled', 140
  ),
  (
    'RZ777', 'RZX', 'Rizzonia International', 'VKL', 'Valkyrie Isles',
    now() + interval '2 days', now() + interval '2 days 6 hours',
    'Boeing 777-300ER', 'F01', 'VIP Concourse',
    0, 400, 950,
    600, 1800, 4000,
    250, 650, 1400,
    'scheduled', 220
  )
on conflict (flight_number) do nothing;
