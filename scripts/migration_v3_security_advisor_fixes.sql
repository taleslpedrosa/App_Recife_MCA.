-- ============================================================================
-- MIGRAÇÃO INCREMENTAL V3: CORREÇÕES DO SUPABASE SECURITY ADVISOR (NÃO-DESTRUTIVA)
-- Projeto: Recife: Museu a Céu Aberto (MCA)
-- Compatível com: bancos já inicializados com schema.sql v1 ou migration_v2
--
-- O QUE ESTA MIGRAÇÃO CORRIGE AUTOMATICAMENTE (ITENS #3 A #12 DO ADVISOR):
--   #3  function_search_path_mutable (0011): public.handle_new_user()
--       (+ endurecimento com SET search_path = '' em proteger_coluna_role_perfil e auth_is_curador)
--   #4  rls_policy_always_true (0024): public.colaboracoes_cidada ("Envio público de colaborações")
--   #5  rls_policy_always_true (0024): public.telemetria_eventos ("Inserção pública anônima de telemetria")
--   #6  public_bucket_allows_listing (0025): remove policy SELECT "Leitura pública acervo-mca" em storage.objects
--   #7  anon_security_definer_function_executable (0028): public.auth_is_curador()
--   #8  anon_security_definer_function_executable (0028): public.handle_new_user()
--   #9  anon_security_definer_function_executable (0028): public.proteger_coluna_role_perfil()
--   #10 authenticated_security_definer_function_executable (0029): public.auth_is_curador()
--   #11 authenticated_security_definer_function_executable (0029): public.handle_new_user()
--   #12 authenticated_security_definer_function_executable (0029): public.proteger_coluna_role_perfil()
--
-- ITENS TRATADOS SEPARADAMENTE (NÃO DESTRÓI DADOS POSTGIS AQUI):
--   - Itens #1, #2 e #14-#19 (public.spatial_ref_sys, extensão postgis em public,
--     e 6 sobrecargas de public.st_estimatedextent para anon/authenticated):
--     use o script opt-in scripts/migration_v3_postgis_extensions_schema.sql ou
--     solicite ao Suporte Supabase (detalhes em docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md).
--   - Item #13 (auth_leaked_password_protection): ativação manual no Painel Auth do Supabase.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. PERFIS: POLICIES NÃO-RECURSIVAS (PREPARA auth_is_curador() SECURITY INVOKER)
-- ----------------------------------------------------------------------------
-- Evita erro 42P17 (infinite recursion) quando auth_is_curador() consulta public.perfis
-- como SECURITY INVOKER: usuários leem/editam apenas a própria linha via auth.uid(),
-- e curadores podem gerenciar outros perfis via app_metadata.role no JWT.
DROP POLICY IF EXISTS "Usuário gerencia o próprio perfil" ON public.perfis;
CREATE POLICY "Usuário gerencia o próprio perfil" ON public.perfis
    FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Curadores gerenciam perfis via JWT" ON public.perfis;
CREATE POLICY "Curadores gerenciam perfis via JWT" ON public.perfis
    FOR ALL TO authenticated
    USING (coalesce((SELECT auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'curador')
    WITH CHECK (coalesce((SELECT auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'curador');

-- ----------------------------------------------------------------------------
-- 2. FUNÇÕES ENDURECIDAS (SET search_path = '' + PRIVILÉGIOS MÍNIMOS)
-- ----------------------------------------------------------------------------

-- Converte auth_is_curador() para SECURITY INVOKER STABLE e revoga execução de anon/PUBLIC
CREATE OR REPLACE FUNCTION public.auth_is_curador()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.perfis
        WHERE id = (SELECT auth.uid()) AND role = 'curador'
    ) OR (coalesce((SELECT auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'curador');
END;
$$ LANGUAGE plpgsql SECURITY INVOKER STABLE SET search_path = '';

REVOKE ALL ON FUNCTION public.auth_is_curador() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.auth_is_curador() TO authenticated;

-- Mantém handle_new_user() SECURITY DEFINER com search_path vazio e sem EXECUTE para anon/authenticated;
-- protege coluna role em SECURITY INVOKER para que current_user reflita o chamador real ('authenticated', 'postgres', 'service_role', 'supabase_admin')
CREATE OR REPLACE FUNCTION public.proteger_coluna_role_perfil()
RETURNS TRIGGER AS $$
BEGIN
    IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.role IS DISTINCT FROM 'visitante' AND NOT public.auth_is_curador() THEN
            NEW.role := 'visitante';
        END IF;
        RETURN NEW;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.auth_is_curador() THEN
            RAISE EXCEPTION 'Alteração do papel de usuário não permitida';
        END IF;
        RETURN NEW;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER SET search_path = '';

REVOKE ALL ON FUNCTION public.proteger_coluna_role_perfil() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_proteger_role_perfil ON public.perfis;
CREATE TRIGGER trg_proteger_role_perfil
    BEFORE INSERT OR UPDATE ON public.perfis
    FOR EACH ROW EXECUTE FUNCTION public.proteger_coluna_role_perfil();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.perfis (id, email, role)
    VALUES (NEW.id, NEW.email, 'visitante')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. SEPARAÇÃO DE POLICIES RLS (anon NUNCA AVALIA public.auth_is_curador())
-- ----------------------------------------------------------------------------

-- POIs
DROP POLICY IF EXISTS "Leitura pública de POIs publicados" ON public.pois;
CREATE POLICY "Leitura pública de POIs publicados" ON public.pois
    FOR SELECT TO anon, authenticated
    USING (publicado = true);

DROP POLICY IF EXISTS "Leitura de todos os POIs por curadores" ON public.pois;
CREATE POLICY "Leitura de todos os POIs por curadores" ON public.pois
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de POIs restrita a curadores" ON public.pois;
CREATE POLICY "Escrita de POIs restrita a curadores" ON public.pois
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de POIs restrita a curadores" ON public.pois;
CREATE POLICY "Atualização de POIs restrita a curadores" ON public.pois
    FOR UPDATE TO authenticated
    USING (public.auth_is_curador())
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de POIs restrita a curadores" ON public.pois;
CREATE POLICY "Exclusão de POIs restrita a curadores" ON public.pois
    FOR DELETE TO authenticated
    USING (public.auth_is_curador());

-- Imagens dos POIs
DROP POLICY IF EXISTS "Leitura pública de imagens" ON public.poi_imagens;
CREATE POLICY "Leitura pública de imagens" ON public.poi_imagens
    FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.pois p WHERE p.id = poi_imagens.poi_id AND p.publicado = true));

DROP POLICY IF EXISTS "Leitura de todas as imagens por curadores" ON public.poi_imagens;
CREATE POLICY "Leitura de todas as imagens por curadores" ON public.poi_imagens
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de imagens restrita a curadores" ON public.poi_imagens;
CREATE POLICY "Escrita de imagens restrita a curadores" ON public.poi_imagens
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de imagens restrita a curadores" ON public.poi_imagens;
CREATE POLICY "Atualização de imagens restrita a curadores" ON public.poi_imagens
    FOR UPDATE TO authenticated
    USING (public.auth_is_curador())
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de imagens restrita a curadores" ON public.poi_imagens;
CREATE POLICY "Exclusão de imagens restrita a curadores" ON public.poi_imagens
    FOR DELETE TO authenticated
    USING (public.auth_is_curador());

-- Roteiros
DROP POLICY IF EXISTS "Leitura pública de roteiros" ON public.roteiros;
CREATE POLICY "Leitura pública de roteiros" ON public.roteiros
    FOR SELECT TO anon, authenticated
    USING (publicado = true);

DROP POLICY IF EXISTS "Leitura de todos os roteiros por curadores" ON public.roteiros;
CREATE POLICY "Leitura de todos os roteiros por curadores" ON public.roteiros
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de roteiros restrita a curadores" ON public.roteiros;
CREATE POLICY "Escrita de roteiros restrita a curadores" ON public.roteiros
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de roteiros restrita a curadores" ON public.roteiros;
CREATE POLICY "Atualização de roteiros restrita a curadores" ON public.roteiros
    FOR UPDATE TO authenticated
    USING (public.auth_is_curador())
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de roteiros restrita a curadores" ON public.roteiros;
CREATE POLICY "Exclusão de roteiros restrita a curadores" ON public.roteiros
    FOR DELETE TO authenticated
    USING (public.auth_is_curador());

-- Roteiro <-> POIs
DROP POLICY IF EXISTS "Leitura pública de roteiro_pois" ON public.roteiro_pois;
CREATE POLICY "Leitura pública de roteiro_pois" ON public.roteiro_pois
    FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.roteiros r WHERE r.id = roteiro_pois.roteiro_id AND r.publicado = true));

DROP POLICY IF EXISTS "Leitura de todos os roteiro_pois por curadores" ON public.roteiro_pois;
CREATE POLICY "Leitura de todos os roteiro_pois por curadores" ON public.roteiro_pois
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de roteiro_pois restrita a curadores" ON public.roteiro_pois;
CREATE POLICY "Escrita de roteiro_pois restrita a curadores" ON public.roteiro_pois
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de roteiro_pois restrita a curadores" ON public.roteiro_pois;
CREATE POLICY "Atualização de roteiro_pois restrita a curadores" ON public.roteiro_pois
    FOR UPDATE TO authenticated
    USING (public.auth_is_curador())
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de roteiro_pois restrita a curadores" ON public.roteiro_pois;
CREATE POLICY "Exclusão de roteiro_pois restrita a curadores" ON public.roteiro_pois
    FOR DELETE TO authenticated
    USING (public.auth_is_curador());

-- Passaporte & Notas (initPlan optimization com SELECT auth.uid())
DROP POLICY IF EXISTS "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos;
CREATE POLICY "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos
    FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Usuário gerencia as próprias notas" ON public.notas_campo;
CREATE POLICY "Usuário gerencia as próprias notas" ON public.notas_campo
    FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 4. SUBSTITUIÇÃO DE POLÍTICAS PERMISSIVAS (rls_policy_always_true / 0024)
-- ----------------------------------------------------------------------------

-- Telemetria: valida tipo_evento, perfil_visitante, bounds e invariantes de payload
DROP POLICY IF EXISTS "Inserção pública anônima de telemetria" ON public.telemetria_eventos;
CREATE POLICY "Inserção pública anônima de telemetria" ON public.telemetria_eventos
    FOR INSERT TO anon, authenticated
    WITH CHECK (
        tipo_evento IN ('poi_view', 'dwell_completed', 'audio_play', 'search', 'colaboracao_cidada_enviada')
        AND perfil_visitante IN ('morador', 'turista_nacional', 'turista_internacional', 'anonimo', 'nao_definido')
        AND (poi_id IS NULL OR poi_id > 0)
        AND (duracao_ms IS NULL OR (duracao_ms >= 0 AND duracao_ms <= 10800000))
        AND (termo_busca IS NULL OR char_length(btrim(termo_busca)) BETWEEN 1 AND 120)
        AND (
            (tipo_evento = 'search' AND termo_busca IS NOT NULL AND char_length(btrim(termo_busca)) BETWEEN 1 AND 120)
            OR (tipo_evento IN ('poi_view', 'audio_play') AND poi_id IS NOT NULL AND poi_id > 0)
            OR (tipo_evento = 'dwell_completed' AND poi_id IS NOT NULL AND poi_id > 0 AND duracao_ms IS NOT NULL AND duracao_ms BETWEEN 0 AND 10800000)
            OR (tipo_evento = 'colaboracao_cidada_enviada')
        )
    );

DROP POLICY IF EXISTS "Leitura de telemetria restrita a curadores" ON public.telemetria_eventos;
CREATE POLICY "Leitura de telemetria restrita a curadores" ON public.telemetria_eventos
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

-- Colaborações cidadãs: trava status inicial 'pendente', notas_curador NULL e comprimentos válidos
DROP POLICY IF EXISTS "Envio público de colaborações" ON public.colaboracoes_cidada;
CREATE POLICY "Envio público de colaborações" ON public.colaboracoes_cidada
    FOR INSERT TO anon, authenticated
    WITH CHECK (
        status = 'pendente'
        AND notas_curador IS NULL
        AND (poi_id IS NULL OR poi_id > 0)
        AND char_length(btrim(nome_autor)) BETWEEN 1 AND 150
        AND char_length(btrim(tipo_contribuicao)) BETWEEN 1 AND 60
        AND char_length(btrim(relato)) BETWEEN 5 AND 5000
        AND (email_contato IS NULL OR char_length(btrim(email_contato)) BETWEEN 3 AND 200)
        AND (anexo_url IS NULL OR (char_length(btrim(anexo_url)) BETWEEN 8 AND 500 AND anexo_url ~ '^https?://'))
    );

DROP POLICY IF EXISTS "Moderação restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Moderação restrita à curadoria" ON public.colaboracoes_cidada
    FOR SELECT TO authenticated
    USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada
    FOR UPDATE TO authenticated
    USING (public.auth_is_curador())
    WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada
    FOR DELETE TO authenticated
    USING (public.auth_is_curador());

-- ----------------------------------------------------------------------------
-- 5. GARANTIA DE PRIVILÉGIOS MÍNIMOS & VIEWS SECURITY INVOKER (COMPATIBILIDADE V1)
-- ----------------------------------------------------------------------------
-- Torna a v3 autocontida mesmo em bancos inicializados com schema.sql v1 sem migration_v2.
ALTER TABLE public.perfis
    ADD COLUMN IF NOT EXISTS perfil_inferido BOOLEAN DEFAULT true;

REVOKE ALL ON TABLE public.perfis, public.passaporte_carimbos, public.notas_campo FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.perfis, public.passaporte_carimbos, public.notas_campo TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.pois, public.poi_imagens, public.roteiros, public.roteiro_pois TO authenticated;

REVOKE ALL ON TABLE public.telemetria_eventos, public.colaboracoes_cidada FROM anon, authenticated;
GRANT INSERT ON TABLE public.telemetria_eventos, public.colaboracoes_cidada TO anon, authenticated;
GRANT SELECT ON TABLE public.telemetria_eventos TO authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.colaboracoes_cidada TO authenticated;

DO $$
BEGIN
    IF to_regclass('public.vw_metricas_por_poi') IS NOT NULL THEN
        ALTER VIEW public.vw_metricas_por_poi SET (security_invoker = true);
        REVOKE ALL ON public.vw_metricas_por_poi FROM anon;
        GRANT SELECT ON public.vw_metricas_por_poi TO authenticated;
    END IF;
    IF to_regclass('public.vw_metricas_poi_por_segmento') IS NOT NULL THEN
        ALTER VIEW public.vw_metricas_poi_por_segmento SET (security_invoker = true);
        REVOKE ALL ON public.vw_metricas_poi_por_segmento FROM anon;
        GRANT SELECT ON public.vw_metricas_poi_por_segmento TO authenticated;
    END IF;
    IF to_regclass('public.vw_perfil_visitantes') IS NOT NULL THEN
        ALTER VIEW public.vw_perfil_visitantes SET (security_invoker = true);
        REVOKE ALL ON public.vw_perfil_visitantes FROM anon;
        GRANT SELECT ON public.vw_perfil_visitantes TO authenticated;
    END IF;
    IF to_regclass('public.vw_buscas_sem_resultado') IS NOT NULL THEN
        ALTER VIEW public.vw_buscas_sem_resultado SET (security_invoker = true);
        REVOKE ALL ON public.vw_buscas_sem_resultado FROM anon;
        GRANT SELECT ON public.vw_buscas_sem_resultado TO authenticated;
    END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 6. STORAGE: REMOVE POLICY DE LISTAGEM PÚBLICA (public_bucket_allows_listing)
-- ----------------------------------------------------------------------------
-- Mantém bucket 'acervo-mca' com public = true para servir URLs diretas
-- (/storage/v1/object/public/acervo-mca/...), mas impede SELECT/listagem anônima.
INSERT INTO storage.buckets (id, name, public)
VALUES ('acervo-mca', 'acervo-mca', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Leitura pública acervo-mca" ON storage.objects;

DROP POLICY IF EXISTS "Upload e gestão acervo-mca apenas curadores" ON storage.objects;
CREATE POLICY "Upload e gestão acervo-mca apenas curadores" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'acervo-mca' AND public.auth_is_curador())
    WITH CHECK (bucket_id = 'acervo-mca' AND public.auth_is_curador());

COMMIT;
