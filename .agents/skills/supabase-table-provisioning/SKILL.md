---
name: supabase-table-provisioning
description: >-
  Use this skill whenever creating new database tables, writing schema migrations,
  configuring Row Level Security (RLS) policies, or exposing tables through the Supabase
  Data API (PostgREST). Enforces the mandatory post-October 2026 Supabase standard
  requiring explicit SQL GRANTs to anon, authenticated, and service_role, alongside
  least-privilege security controls and pre-production checklists.
---

# Supabase Table Provisioning & Security Standard

Guía y procedimiento oficial para el aprovisionamiento de tablas, esquemas, migraciones y políticas de seguridad en Supabase. Garantiza el cumplimiento de las directrices de seguridad de nivel de fila (RLS) y la nueva normativa de la Data API de Supabase (vigente a partir de octubre de 2026), que exige **concesiones de permisos explícitos (GRANTs)** para los roles de PostgREST (`anon`, `authenticated` y `service_role`).

---

## 1. Contexto Normativo: Supabase Data API (Post-Octubre 2026)

Históricamente, PostgREST y Supabase permitían el acceso a tablas nuevas si RLS estaba desactivado o mediante privilegios por defecto heredados en el esquema `public`. 

A partir del cambio oficial de **octubre de 2026**:
- **PostgREST opera bajo un modelo de autorización de 2 capas independientes**:
  1. **Capa 1: Permisos de tabla en PostgreSQL (GRANTs)**: Si un rol (`anon`, `authenticated`) no posee un `GRANT` explícito sobre la tabla (ej. `SELECT`, `INSERT`), PostgreSQL bloquea la operación con un error de permisos (`401 Unauthorized` / `403 Forbidden` / `permission denied for table`), **sin llegar a evaluar las políticas RLS**.
  2. **Capa 2: Seguridad a nivel de fila (RLS)**: Si el rol tiene el GRANT correspondiente, PostgreSQL evalúa las políticas RLS (`USING`, `WITH CHECK`) para determinar cuáles filas exactas puede leer o modificar.
- **Consecuencia crítica**: Cualquier tabla creada sin sentencias `GRANT` explícitas para `anon` y/o `authenticated` será completamente invisible o inaccesible mediante el cliente `@supabase/supabase-js` o la Data API REST.

---

## 2. Procedimiento Paso a Paso

Al aprovisionar o modificar cualquier tabla en Supabase, seguir estrictamente este orden de ejecución:

### Paso A: Definición DDL de Tabla e Índices

1. Utilizar siempre el esquema explícito `public.` y la cláusula idempotente `CREATE TABLE IF NOT EXISTS`.
2. Para identificadores primarios, preferir tipos `uuid` con generación automática (`gen_random_uuid()` en PostgreSQL moderno o `uuid_generate_v4()`).
3. Relacionar usuarios con la tabla de autenticación oficial `auth.users(id)` utilizando eliminación o actualización en cascada según corresponda (`ON DELETE CASCADE`).
4. Incluir marcas temporales UTC con zona horaria (`timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL`).
5. Crear índices en columnas comúnmente filtradas en políticas RLS (por ejemplo `user_id` o `created_at`).

```sql
CREATE TABLE IF NOT EXISTS public.ejemplo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ejemplo_user_id ON public.ejemplo(user_id);
```

### Paso B: Activación Obligatoria de RLS (Row Level Security)

**Nunca exponer una tabla en la Data API sin RLS habilitado.** Si una tabla no tiene RLS activo, cualquier usuario con privilegios de tabla en PostgreSQL podría leer o escribir cualquier fila.

```sql
-- Activar Row Level Security
ALTER TABLE public.ejemplo ENABLE ROW LEVEL SECURITY;

-- Recomendado: forzar RLS para el propietario de la tabla
ALTER TABLE public.ejemplo FORCE ROW LEVEL SECURITY;
```

### Paso C: Concesión Explícita de Permisos Data API (GRANTs)

Otorgar privilegios explícitos según el principio de mínimo privilegio:
- **`anon`**: Asignar únicamente `SELECT` si los datos son públicos (ej. ranking, catálogo, información pública). **Nunca** conceder `INSERT`, `UPDATE` ni `DELETE` al rol `anon` salvo requerimientos estrictos y auditados de formularios públicos anónimos.
- **`authenticated`**: Conceder las operaciones necesarias para usuarios autenticados (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).
- **`service_role`**: Conceder `ALL` para permitir ejecución desde backend seguro, Edge Functions o scripts administrativos con bypass de RLS.
- **`postgres`**: Conceder `ALL` para administración del motor y superusuarios.

```sql
-- Permisos de esquema
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Permisos granulares de tabla
GRANT SELECT ON TABLE public.ejemplo TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ejemplo TO authenticated;
GRANT ALL ON TABLE public.ejemplo TO service_role;
GRANT ALL ON TABLE public.ejemplo TO postgres;

-- Si se utilizan secuencias (BIGSERIAL / SERIAL):
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
```

### Paso D: Definición de Políticas RLS Seguras (Mínimo Privilegio)

Reglas de oro para evitar brechas de seguridad:
1. **Lectura pública (SELECT)**:
   Si los datos son de acceso general, utilizar `USING (true);`. Si son privados del usuario, restringir a `USING (auth.uid() = user_id);`.
2. **Inserción (INSERT)**:
   - **PROHIBIDO**: `WITH CHECK (true)` para roles anónimos o no discriminados en tablas de usuarios o datos mutables.
   - **OBLIGATORIO**: Validar que el usuario que inserta sea el propietario: `WITH CHECK (auth.uid() = user_id);` (o `auth.role() = 'authenticated' AND auth.uid() = user_id;`).
3. **Actualización (UPDATE)**:
   - **PROHIBIDO**: `USING (true)` o `WITH CHECK (true)` genérico para usuarios regulares.
   - **OBLIGATORIO**: Incluir cláusulas tanto en `USING` (qué filas puede seleccionar para modificar) como en `WITH CHECK` (qué valores nuevos puede guardar, previniendo secuestro de `user_id`):
     ```sql
     CREATE POLICY "Usuarios actualizan sus propios datos"
       ON public.ejemplo FOR UPDATE
       USING (auth.uid() = user_id)
       WITH CHECK (auth.uid() = user_id);
     ```
4. **Eliminación (DELETE)**:
   - Restringir exclusivamente al dueño: `USING (auth.uid() = user_id);`.
5. **Operaciones Administrativas**:
   - En lugar de políticas permisivas con `true`, validar al administrador mediante JWT verificado o tabla de roles autorizados:
     ```sql
     CREATE POLICY "Admin gestiona todo"
       ON public.ejemplo FOR ALL
       USING (auth.jwt() ->> 'email' = 'asterion30@gmail.com')
       WITH CHECK (auth.jwt() ->> 'email' = 'asterion30@gmail.com');
     ```

### Paso E: Realtime (Opcional)

Si el frontend se suscribe a eventos mediante `supabase.channel(...)`, agregar la tabla a la publicación de realtime:

```sql
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.ejemplo;
  END IF;
END $$;
```

---

## 3. Checklist de Verificación Previo a Producción

Antes de dar por finalizada cualquier migración de base de datos, validar los siguientes 7 puntos críticos:

| # | Punto de Control | Verificación / Query de Inspección | Estado Esperado |
|---|---|---|---|
| 1 | **RLS Activado** | `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename = '<tabla>';` | `rowsecurity = true` |
| 2 | **GRANT a `anon` auditado** | `SELECT privilege_type FROM information_schema.role_table_grants WHERE grantee = 'anon' AND table_name = '<tabla>';` | Únicamente `SELECT` (o vacío si es privado) |
| 3 | **GRANT a `authenticated`** | `SELECT privilege_type FROM information_schema.role_table_grants WHERE grantee = 'authenticated' AND table_name = '<tabla>';` | Privilegios explícitos necesarios |
| 4 | **GRANT a `service_role`** | `SELECT privilege_type FROM information_schema.role_table_grants WHERE grantee = 'service_role' AND table_name = '<tabla>';` | Privilegios completos |
| 5 | **Sin `WITH CHECK (true)` en escrituras** | `SELECT policyname, cmd, with_check FROM pg_policies WHERE tablename = '<tabla>' AND cmd IN ('INSERT', 'UPDATE');` | Sin `true` incondicional en roles públicos/anon |
| 6 | **Protección de ID de usuario** | `SELECT qual, with_check FROM pg_policies WHERE tablename = '<tabla>' AND cmd = 'UPDATE';` | `auth.uid() = user_id` en ambas cláusulas |
| 7 | **Prueba de simulación de rol** | Ejecutar consulta simulando el rol anónimo: <br>`SET ROLE anon; SELECT * FROM public.<tabla>; RESET ROLE;` | Acceso controlado según política de lectura |

---

## 4. Recursos Disponibles

- Plantilla de migración lista para copiar y adaptar: [migration-template.sql](./resources/migration-template.sql)
