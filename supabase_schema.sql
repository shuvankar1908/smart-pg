-- ==============================================================================
-- SMART PG ELECTRICITY TRACKER - SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  preferred_currency TEXT DEFAULT 'INR',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- 2. PG_ROOMS (PG and Room configurations)
CREATE TABLE IF NOT EXISTS public.pg_rooms (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  pg_name TEXT NOT NULL DEFAULT 'My College PG',
  room_number TEXT NOT NULL DEFAULT '101',
  room_nickname TEXT DEFAULT 'Backpackers Haven',
  monthly_budget NUMERIC(10, 2) DEFAULT 2500.00,
  default_rate_per_unit NUMERIC(8, 2) DEFAULT 8.50,
  tariff_type TEXT DEFAULT 'flat' CHECK (tariff_type IN ('flat', 'slab')),
  slab_config JSONB DEFAULT '[{"maxUnits": 100, "rate": 5.0}, {"maxUnits": 200, "rate": 7.0}, {"maxUnits": null, "rate": 9.0}]'::jsonb,
  fixed_charges NUMERIC(8, 2) DEFAULT 0.00,
  tax_percent NUMERIC(5, 2) DEFAULT 0.00,
  opening_meter_reading NUMERIC(10, 2) DEFAULT 0.00,
  billing_cycle_day INTEGER DEFAULT 1 CHECK (billing_cycle_day BETWEEN 1 AND 31),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.pg_rooms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD own PG rooms" ON public.pg_rooms;
CREATE POLICY "Users can CRUD own PG rooms" 
  ON public.pg_rooms FOR ALL 
  USING (auth.uid() = owner_id);

-- 3. ROOMMATES (Room occupants sharing expenses)
CREATE TABLE IF NOT EXISTS public.roommates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.pg_rooms(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  room_number TEXT,
  split_percentage NUMERIC(5, 2) DEFAULT 0.00,
  payment_status TEXT DEFAULT 'Pending' CHECK (payment_status IN ('Paid', 'Pending')),
  payment_date DATE,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.roommates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD roommates of own rooms" ON public.roommates;
CREATE POLICY "Users can CRUD roommates of own rooms" 
  ON public.roommates FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM public.pg_rooms WHERE pg_rooms.id = roommates.room_id AND pg_rooms.owner_id = auth.uid()
  ));

-- 4. APPLIANCES (Registered electrical appliances in the room)
CREATE TABLE IF NOT EXISTS public.appliances (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.pg_rooms(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Other',
  watts NUMERIC(8, 2) NOT NULL CHECK (watts > 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  daily_hours NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (daily_hours BETWEEN 0 AND 24),
  days_per_month INTEGER DEFAULT 30 CHECK (days_per_month BETWEEN 1 AND 31),
  standby_watts NUMERIC(6, 2) DEFAULT 0 CHECK (standby_watts >= 0),
  standby_hours NUMERIC(4, 2) DEFAULT 0 CHECK (standby_hours BETWEEN 0 AND 24),
  assigned_to TEXT DEFAULT 'shared', -- 'shared' or roommate UUID
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.appliances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD appliances of own rooms" ON public.appliances;
CREATE POLICY "Users can CRUD appliances of own rooms" 
  ON public.appliances FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM public.pg_rooms WHERE pg_rooms.id = appliances.room_id AND pg_rooms.owner_id = auth.uid()
  ));

-- 5. BILL_RECORDS (Historical billing cycles and actual meter records)
CREATE TABLE IF NOT EXISTS public.bill_records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.pg_rooms(id) ON DELETE CASCADE NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  billing_days INTEGER DEFAULT 30,
  rate_per_unit NUMERIC(8, 2) NOT NULL,
  estimated_units NUMERIC(10, 2) NOT NULL DEFAULT 0,
  estimated_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  actual_units NUMERIC(10, 2),
  actual_amount NUMERIC(10, 2),
  opening_meter_reading NUMERIC(10, 2),
  closing_meter_reading NUMERIC(10, 2),
  split_method TEXT DEFAULT 'equal' CHECK (split_method IN ('equal', 'usage', 'percentage', 'amount')),
  roommate_allocations JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'Settled' CHECK (status IN ('Draft', 'Pending', 'Settled')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bill_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD bill records of own rooms" ON public.bill_records;
CREATE POLICY "Users can CRUD bill records of own rooms" 
  ON public.bill_records FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM public.pg_rooms WHERE pg_rooms.id = bill_records.room_id AND pg_rooms.owner_id = auth.uid()
  ));

-- 6. ACTIVITY_LOGS (Recent system events)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_id UUID REFERENCES public.pg_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own activity logs" ON public.activity_logs;
CREATE POLICY "Users can view own activity logs" 
  ON public.activity_logs FOR SELECT 
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert activity logs" ON public.activity_logs;
CREATE POLICY "Users can insert activity logs" 
  ON public.activity_logs FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.pg_rooms
      WHERE pg_rooms.id = activity_logs.room_id AND pg_rooms.owner_id = auth.uid()
    )
  );

-- Helper trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_profiles_updated ON public.profiles;
CREATE TRIGGER tr_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_timestamp();
DROP TRIGGER IF EXISTS tr_pg_rooms_updated ON public.pg_rooms;
CREATE TRIGGER tr_pg_rooms_updated BEFORE UPDATE ON public.pg_rooms FOR EACH ROW EXECUTE FUNCTION update_timestamp();
DROP TRIGGER IF EXISTS tr_roommates_updated ON public.roommates;
CREATE TRIGGER tr_roommates_updated BEFORE UPDATE ON public.roommates FOR EACH ROW EXECUTE FUNCTION update_timestamp();
DROP TRIGGER IF EXISTS tr_appliances_updated ON public.appliances;
CREATE TRIGGER tr_appliances_updated BEFORE UPDATE ON public.appliances FOR EACH ROW EXECUTE FUNCTION update_timestamp();
DROP TRIGGER IF EXISTS tr_bill_records_updated ON public.bill_records;
CREATE TRIGGER tr_bill_records_updated BEFORE UPDATE ON public.bill_records FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Backfill columns when upgrading an existing project.
ALTER TABLE public.pg_rooms ADD COLUMN IF NOT EXISTS opening_meter_reading NUMERIC(10, 2) DEFAULT 0.00;
ALTER TABLE public.roommates ADD COLUMN IF NOT EXISTS payment_date DATE;
