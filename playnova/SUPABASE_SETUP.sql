-- ════════════════════════════════════════════════════════════
--  PLAY NOVA · SQL para ejecutar en Supabase SQL Editor
--  URL: https://feuxlfhniebrtvivdxtz.supabase.co
-- ════════════════════════════════════════════════════════════

-- 1. TABLA DE CUENTAS (donde se guardan los clientes y sus servicios)
CREATE TABLE IF NOT EXISTS accounts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service     text NOT NULL,
  plan        text NOT NULL,
  email       text NOT NULL,
  password    text NOT NULL,
  profile     text DEFAULT '',
  pin         text DEFAULT '',
  client_name text NOT NULL,
  client_phone text DEFAULT '',
  notes       text DEFAULT '',
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz DEFAULT now()
);

-- 2. TABLA DE ADMINS (usuarios del panel)
CREATE TABLE IF NOT EXISTS admins (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 3. INSERTAR ADMIN INICIAL (cámbialo cuando quieras desde aquí)
INSERT INTO admins (username, password)
VALUES ('admin', 'playnova2024')
ON CONFLICT (username) DO NOTHING;

-- 4. PERMISOS: Permitir acceso anónimo a las tablas (necesario con la API key pública)
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins   ENABLE ROW LEVEL SECURITY;

-- Política: permitir todo con la anon key (acceso desde tu app)
CREATE POLICY "allow_all_accounts" ON accounts FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "allow_select_admins" ON admins FOR SELECT TO anon USING (true);

-- ════════════════════════════════════════════════════════════
-- LISTO. Después de ejecutar esto:
--   Usuario admin: admin
--   Contraseña:    playnova2024
-- Puedes agregar más admins con:
--   INSERT INTO admins (username, password) VALUES ('otrouser', 'otrapass');
-- ════════════════════════════════════════════════════════════
