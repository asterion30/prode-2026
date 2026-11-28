-- ==============================================================================
-- PLANTILLA DE MIGRACIÓN: Aprovisionamiento de Tablas en Supabase
-- Estándar de Seguridad Post-Octubre 2026 (GRANTs Explícitos + RLS Menor Privilegio)
-- ==============================================================================
-- Instrucciones de uso:
-- 1. Reemplazar 'nombre_tabla' por el nombre en snake_case de su entidad.
-- 2. Ajustar columnas y restricciones según los requerimientos de negocio.
-- 3. Configurar los GRANTs y políticas RLS según los perfiles de acceso.
-- 4. Ejecutar en el SQL Editor de Supabase o como migración CLI.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. DEFINICIÓN DDL DE TABLA E ÍNDICES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.nombre_tabla (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  descripcion text,
  estado text NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'pausado', 'archivado')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Índices recomendados para optimización de consultas y RLS
CREATE INDEX IF NOT EXISTS idx_nombre_tabla_user_id 
  ON public.nombre_tabla(user_id);

CREATE INDEX IF NOT EXISTS idx_nombre_tabla_created_at 
  ON public.nombre_tabla(created_at DESC);

-- ------------------------------------------------------------------------------
-- 2. ACTIVACIÓN OBLIGATORIA DE ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.nombre_tabla ENABLE ROW LEVEL SECURITY;

-- Forzar RLS incluso para propietarios de la tabla si no son superusuarios
ALTER TABLE public.nombre_tabla FORCE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 3. CONCESIÓN EXPLÍCITA DE PERMISOS DATA API (SUPABASE POST-OCTUBRE 2026)
-- ------------------------------------------------------------------------------
-- Nota: A partir de octubre 2026, PostgREST requiere privilegios de tabla
-- explícitos para los roles de la API. Sin estos GRANTs, las peticiones fallan
-- con error 401/403 antes de evaluar las políticas RLS.

-- A. Acceso a nivel esquema
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- B. Rol 'anon' (Visitantes no autenticados)
-- REGLA: Otorgar únicamente SELECT si la tabla contiene información pública.
-- NUNCA otorgar INSERT, UPDATE ni DELETE al rol anon salvo casos excepcionales
-- de formularios públicos estrictamente auditados.
GRANT SELECT ON TABLE public.nombre_tabla TO anon;

-- C. Rol 'authenticated' (Usuarios con sesión iniciada)
-- Otorgar los privilegios CRUD que correspondan al negocio.
-- El alcance fila por fila queda restringido por las políticas RLS posteriores.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.nombre_tabla TO authenticated;

-- D. Rol 'service_role' (Scripts de backend, Edge Functions administrativas, Cron jobs)
GRANT ALL ON TABLE public.nombre_tabla TO service_role;

-- E. Rol 'postgres' (Superusuario / migraciones)
GRANT ALL ON TABLE public.nombre_tabla TO postgres;

-- F. Permisos sobre secuencias (si se utilizan columnas tipo SERIAL o BIGSERIAL)
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ------------------------------------------------------------------------------
-- 4. DEFINICIÓN DE POLÍTICAS RLS (PRINCIPIO DE MENOR PRIVILEGIO)
-- ------------------------------------------------------------------------------

-- Lectura (SELECT):
-- Opción A: Lectura pública general (si aplica a datos públicos/catálogos)
CREATE POLICY "Lectura pública de nombre_tabla"
  ON public.nombre_tabla FOR SELECT
  USING (true);

-- Opción B: Lectura privada (solo propietario) - Descomentar si no es público
-- CREATE POLICY "Usuarios pueden leer sus propios registros"
--   ON public.nombre_tabla FOR SELECT
--   USING (auth.uid() = user_id);

-- Inserción (INSERT): Solo el propio usuario autenticado puede insertar a su nombre
CREATE POLICY "Usuarios autenticados pueden crear sus propios registros"
  ON public.nombre_tabla FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated' 
    AND auth.uid() = user_id
  );

-- Modificación (UPDATE): Solo el propietario puede modificar sus registros
-- CRÍTICO: Definir siempre USING y WITH CHECK para evitar escalamiento de IDs
CREATE POLICY "Usuarios pueden actualizar sus propios registros"
  ON public.nombre_tabla FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Eliminación (DELETE): Solo el propietario puede eliminar sus registros
CREATE POLICY "Usuarios pueden eliminar sus propios registros"
  ON public.nombre_tabla FOR DELETE
  USING (auth.uid() = user_id);

-- Acceso Administrador (Opcional - Reemplazar email por el administrador oficial)
-- Permite control total al administrador identificado por JWT seguro
CREATE POLICY "Superadmin tiene control total"
  ON public.nombre_tabla FOR ALL
  USING (auth.jwt() ->> 'email' = 'asterion30@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'asterion30@gmail.com');

-- ------------------------------------------------------------------------------
-- 5. REALTIME (OPCIONAL: Habilitar si el cliente web escucha cambios por WebSocket)
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.nombre_tabla;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 6. VERIFICACIÓN Y AUDITORÍA DE SEGURIDAD
-- ------------------------------------------------------------------------------
-- Comprobar estado de RLS:
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename = 'nombre_tabla';

-- Comprobar permisos asignados:
-- SELECT grantee, privilege_type FROM information_schema.role_table_grants WHERE table_name = 'nombre_tabla';

-- Comprobar políticas activas:
-- SELECT policyname, permissive, roles, cmd, qual, with_check FROM pg_policies WHERE tablename = 'nombre_tabla';
