-- ============================================================================
-- MIGRAÇÃO OPT-IN DE MANUTENÇÃO: RELOCAÇÃO DO POSTGIS PARA O SCHEMA extensions
-- Projeto: Recife: Museu a Céu Aberto (MCA)
--
-- QUANDO USAR ESTE SCRIPT:
--   Apenas em bancos EXISTENTES onde a extensão postgis foi instalada no schema
--   public (gerando os itens #1, #2 e #14-#19 do Supabase Security Advisor:
--   rls_disabled_in_public em public.spatial_ref_sys, extension_in_public em
--   postgis, e as 6 advertências de st_estimatedextent para anon/authenticated).
--
-- POR QUE UM SCRIPT CONTROLADO (E NÃO ALTER TABLE / ALTER EXTENSION)?
--   1. ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;
--      -> FALHA com ERROR: 42501: must be owner of table spatial_ref_sys
--         (a tabela pertence a supabase_admin, não à role postgres).
--   2. ALTER EXTENSION postgis SET SCHEMA extensions;
--      -> FALHA com ERROR: 0A000: extension "postgis" does not support SET SCHEMA.
--   3. DROP EXTENSION postgis CASCADE; remove as colunas dependentes em pois
--      (localizacao, lat, lng) e o índice idx_pois_localizacao. Por isso este
--      script faz snapshot prévio de (id, lat, lng), valida contagem e restaura
--      tudo dentro de uma única transação atômica (BEGIN ... COMMIT).
--
-- PRÉ-REQUISITOS OBRIGATÓRIOS (PRE-FLIGHT):
--   1. Faça um backup completo do banco no Painel Supabase antes de prosseguir.
--   2. Execute a consulta de dependências abaixo (somente leitura) para confirmar
--      que NÃO existem objetos customizados fora do repositório dependendo de
--      public.geometry / public.geography / public.spatial_ref_sys:
--
--      SELECT DISTINCT
--          d.classid::regclass AS tipo_dependencia,
--          COALESCE(c.relname, p.proname, d.objid::text) AS objeto_dependente,
--          n.nspname AS schema_objeto
--      FROM pg_depend d
--      JOIN pg_extension e ON e.oid = d.refobjid AND e.extname = 'postgis'
--      LEFT JOIN pg_class c ON c.oid = d.objid
--      LEFT JOIN pg_proc p ON p.oid = d.objid
--      LEFT JOIN pg_namespace n ON n.oid = COALESCE(c.relnamespace, p.pronamespace)
--      WHERE d.deptype IN ('n', 'a')
--        AND COALESCE(n.nspname, 'public') NOT IN ('pg_catalog', 'information_schema');
--
--   3. Alternativa gerenciada (risco zero): abra um ticket no Suporte Supabase
--      solicitando a movimentação da extensão postgis para o schema extensions
--      (detalhes completos em docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md).
-- ============================================================================

BEGIN;

-- 0. Guarda de idempotência: aborta com segurança se postgis já estiver em extensions
DO $$
DECLARE
    v_schema_atual TEXT;
BEGIN
    SELECT n.nspname INTO v_schema_atual
    FROM pg_extension e
    JOIN pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'postgis';

    IF v_schema_atual IS NULL THEN
        RAISE EXCEPTION 'Extensão postgis não encontrada neste banco.';
    END IF;

    IF v_schema_atual = 'extensions' THEN
        RAISE EXCEPTION 'PostGIS já está instalado no schema extensions; nenhuma migração necessária.';
    END IF;
END $$;

-- 1. Snapshot das coordenadas atuais de public.pois antes do DROP CASCADE
DROP TABLE IF EXISTS public._backup_pois_coords_v3;
CREATE TABLE public._backup_pois_coords_v3 AS
SELECT
    id,
    lat::DOUBLE PRECISION AS lat,
    lng::DOUBLE PRECISION AS lng
FROM public.pois;

-- Verifica backup não-vazio e paridade integral de registros
DO $$
DECLARE
    v_pois_count BIGINT;
    v_backup_count BIGINT;
BEGIN
    SELECT COUNT(*) INTO v_pois_count FROM public.pois;
    SELECT COUNT(*) INTO v_backup_count
    FROM public._backup_pois_coords_v3
    WHERE lat IS NOT NULL AND lng IS NOT NULL;

    IF v_pois_count = 0 THEN
        RAISE EXCEPTION 'Abortando migração: public.pois está vazia (0 registros). Use schema.sql limpo em bancos vazios.';
    END IF;

    IF v_backup_count <> v_pois_count THEN
        RAISE EXCEPTION 'Abortando migração: registros válidos no backup (%) diferem de public.pois (%).', v_backup_count, v_pois_count;
    END IF;
END $$;

-- 2. Remove PostGIS de public (derruba localizacao, lat, lng e idx_pois_localizacao)
--    e reinstala no schema extensions (não exposto na API PostgREST)
DROP EXTENSION postgis CASCADE;

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION postgis WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, anon, authenticated, service_role;

-- 3. Restaura colunas geoespaciais e índice GIST em public.pois
ALTER TABLE public.pois
    ADD COLUMN localizacao extensions.geography(POINT, 4326);

UPDATE public.pois p
SET localizacao = extensions.ST_SetSRID(extensions.ST_MakePoint(b.lng, b.lat), 4326)::extensions.geography
FROM public._backup_pois_coords_v3 b
WHERE p.id = b.id;

-- Verifica preenchimento de localizacao antes de restaurar NOT NULL e colunas geradas
DO $$
DECLARE
    v_backup_count BIGINT;
    v_preenchidos BIGINT;
BEGIN
    SELECT COUNT(*) INTO v_backup_count FROM public._backup_pois_coords_v3;
    SELECT COUNT(*) INTO v_preenchidos FROM public.pois WHERE localizacao IS NOT NULL;

    IF v_preenchidos <> v_backup_count THEN
        RAISE EXCEPTION 'Abortando migração: apenas % de % registros receberam localizacao.', v_preenchidos, v_backup_count;
    END IF;
END $$;

ALTER TABLE public.pois
    ALTER COLUMN localizacao SET NOT NULL;

ALTER TABLE public.pois
    ADD COLUMN lat DOUBLE PRECISION GENERATED ALWAYS AS (extensions.st_y(localizacao::extensions.geometry)) STORED,
    ADD COLUMN lng DOUBLE PRECISION GENERATED ALWAYS AS (extensions.st_x(localizacao::extensions.geometry)) STORED;

CREATE INDEX IF NOT EXISTS idx_pois_localizacao ON public.pois USING GIST (localizacao);

-- 4. Validação final de paridade de contagem e precisão de coordenadas
DO $$
DECLARE
    v_backup_count BIGINT;
    v_validos BIGINT;
BEGIN
    SELECT COUNT(*) INTO v_backup_count FROM public._backup_pois_coords_v3;
    SELECT COUNT(*) INTO v_validos
    FROM public.pois p
    JOIN public._backup_pois_coords_v3 b ON b.id = p.id
    WHERE p.localizacao IS NOT NULL
      AND p.lat IS NOT NULL
      AND p.lng IS NOT NULL
      AND ABS(p.lat - b.lat) < 1e-6
      AND ABS(p.lng - b.lng) < 1e-6;

    IF v_validos <> v_backup_count THEN
        RAISE EXCEPTION 'Falha na verificação final de paridade: % válidos de % esperados.', v_validos, v_backup_count;
    END IF;
END $$;

-- 5. Remove tabela temporária de backup após validação integral
DROP TABLE public._backup_pois_coords_v3;

COMMIT;
