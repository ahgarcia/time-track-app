-- ============================================================
-- KRONOS — Esquema de Base de Datos Supabase
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- TABLA: profiles
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name   TEXT NOT NULL,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: time_entries
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS time_entries (
  id               UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date             DATE NOT NULL,
  clock_in         TIMESTAMPTZ NOT NULL,
  clock_out        TIMESTAMPTZ,
  total_hours      DECIMAL(6,2),
  status           TEXT CHECK (status IN ('active', 'paused', 'completed')) DEFAULT 'active',
  edited_manually  BOOLEAN DEFAULT FALSE,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: pauses
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pauses (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  time_entry_id   UUID REFERENCES time_entries(id) ON DELETE CASCADE NOT NULL,
  start_time      TIMESTAMPTZ NOT NULL,
  end_time        TIMESTAMPTZ,
  type            TEXT CHECK (type IN ('meal', 'break', 'other')) NOT NULL,
  duration        INTEGER, -- en minutos
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- ÍNDICES
-- ─────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_time_entries_user_id ON time_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_date    ON time_entries(date);
CREATE INDEX IF NOT EXISTS idx_time_entries_status  ON time_entries(status);
CREATE INDEX IF NOT EXISTS idx_pauses_entry_id      ON pauses(time_entry_id);

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pauses       ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Time entries
CREATE POLICY "Users can view own entries"
  ON time_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own entries"
  ON time_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own entries"
  ON time_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own entries"
  ON time_entries FOR DELETE USING (auth.uid() = user_id);

-- Pauses (via time_entry ownership)
CREATE POLICY "Users can view own pauses"
  ON pauses FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM time_entries
    WHERE time_entries.id = pauses.time_entry_id
      AND time_entries.user_id = auth.uid()
  ));
CREATE POLICY "Users can insert own pauses"
  ON pauses FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM time_entries
    WHERE time_entries.id = pauses.time_entry_id
      AND time_entries.user_id = auth.uid()
  ));
CREATE POLICY "Users can update own pauses"
  ON pauses FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM time_entries
    WHERE time_entries.id = pauses.time_entry_id
      AND time_entries.user_id = auth.uid()
  ));
CREATE POLICY "Users can delete own pauses"
  ON pauses FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM time_entries
    WHERE time_entries.id = pauses.time_entry_id
      AND time_entries.user_id = auth.uid()
  ));

-- ─────────────────────────────────────────────────────────────
-- FUNCIÓN: crear perfil automáticamente al registrarse
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuario')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- FUNCIÓN: updated_at automático
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_time_entries_updated_at
  BEFORE UPDATE ON time_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pauses_updated_at
  BEFORE UPDATE ON pauses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─────────────────────────────────────────────────────────────
-- FUNCIÓN: eliminar cuenta de usuario (llamada desde cliente)
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION delete_user()
RETURNS void AS $$
BEGIN
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
