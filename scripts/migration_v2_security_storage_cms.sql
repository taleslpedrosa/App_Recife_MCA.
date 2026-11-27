-- ============================================================================
-- MIGRAÇÃO INCREMENTAL V2: SEGURANÇA RLS, VIEWS SEGMENTADAS, STORAGE & CMS
-- Executar no SQL Editor do Supabase em projetos já inicializados com v1
-- ============================================================================

BEGIN;

-- 1. Adiciona coluna de controle para perfil inferido e trava CHECK de colaborações/telemetria
ALTER TABLE public.perfis
    ADD COLUMN IF NOT EXISTS perfil_inferido BOOLEAN DEFAULT true;

ALTER TABLE public.colaboracoes_cidada
    DROP CONSTRAINT IF EXISTS colaboracoes_cidada_status_check;
ALTER TABLE public.colaboracoes_cidada
    ADD CONSTRAINT colaboracoes_cidada_status_check
    CHECK (status IN ('pendente', 'em_analise', 'aprovado', 'rejeitado', 'arquivado'));

ALTER TABLE public.colaboracoes_cidada
    DROP CONSTRAINT IF EXISTS colaboracoes_cidada_relato_len_check;
ALTER TABLE public.colaboracoes_cidada
    ADD CONSTRAINT colaboracoes_cidada_relato_len_check
    CHECK (char_length(trim(relato)) BETWEEN 5 AND 5000);

ALTER TABLE public.telemetria_eventos
    DROP CONSTRAINT IF EXISTS telemetria_eventos_duracao_check;
ALTER TABLE public.telemetria_eventos
    ADD CONSTRAINT telemetria_eventos_duracao_check
    CHECK (duracao_ms IS NULL OR (duracao_ms >= 0 AND duracao_ms <= 10800000));

ALTER TABLE public.telemetria_eventos
    DROP CONSTRAINT IF EXISTS telemetria_eventos_tipo_check;
ALTER TABLE public.telemetria_eventos
    ADD CONSTRAINT telemetria_eventos_tipo_check
    CHECK (tipo_evento IN ('poi_view', 'dwell_completed', 'audio_play', 'search', 'colaboracao_cidada_enviada'));

-- 2. Endurece auth_is_curador() e impede auto-promoção para 'curador'
CREATE OR REPLACE FUNCTION public.auth_is_curador()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.perfis
        WHERE id = auth.uid() AND role = 'curador'
    ) OR (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'curador');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.proteger_coluna_role_perfil()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.role IS DISTINCT FROM 'visitante' AND NOT public.auth_is_curador() AND current_user NOT IN ('postgres', 'service_role') THEN
            NEW.role := 'visitante';
        END IF;
        RETURN NEW;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.auth_is_curador() AND current_user NOT IN ('postgres', 'service_role') THEN
            RAISE EXCEPTION 'Alteração do papel de usuário não permitida';
        END IF;
        RETURN NEW;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_proteger_role_perfil ON public.perfis;
CREATE TRIGGER trg_proteger_role_perfil
    BEFORE INSERT OR UPDATE ON public.perfis
    FOR EACH ROW EXECUTE FUNCTION public.proteger_coluna_role_perfil();

-- 3. Atualiza políticas RLS com WITH CHECK explícito
DROP POLICY IF EXISTS "Escrita de POIs restrita a curadores" ON public.pois;
CREATE POLICY "Escrita de POIs restrita a curadores" ON public.pois
    FOR ALL USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de imagens restrita a curadores" ON public.poi_imagens;
CREATE POLICY "Escrita de imagens restrita a curadores" ON public.poi_imagens
    FOR ALL USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de roteiros restrita a curadores" ON public.roteiros;
CREATE POLICY "Escrita de roteiros restrita a curadores" ON public.roteiros
    FOR ALL USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Escrita de roteiro_pois restrita a curadores" ON public.roteiro_pois;
CREATE POLICY "Escrita de roteiro_pois restrita a curadores" ON public.roteiro_pois
    FOR ALL USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Usuário gerencia o próprio perfil" ON public.perfis;
CREATE POLICY "Usuário gerencia o próprio perfil" ON public.perfis
    FOR ALL TO authenticated
    USING (auth.uid() = id OR public.auth_is_curador())
    WITH CHECK (auth.uid() = id OR public.auth_is_curador());

DROP POLICY IF EXISTS "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos;
CREATE POLICY "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos
    FOR ALL TO authenticated
    USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuário gerencia as próprias notas" ON public.notas_campo;
CREATE POLICY "Usuário gerencia as próprias notas" ON public.notas_campo
    FOR ALL TO authenticated
    USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Leitura de telemetria restrita a curadores" ON public.telemetria_eventos;
CREATE POLICY "Leitura de telemetria restrita a curadores" ON public.telemetria_eventos
    FOR SELECT TO authenticated USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Moderação restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Moderação restrita à curadoria" ON public.colaboracoes_cidada
    FOR SELECT TO authenticated USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada
    FOR UPDATE TO authenticated USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada
    FOR DELETE TO authenticated USING (public.auth_is_curador());

-- 4. Índice composto para segmentação e recriação das views com security_invoker = true
CREATE INDEX IF NOT EXISTS idx_telemetria_perfil ON public.telemetria_eventos (perfil_visitante, tipo_evento);

CREATE OR REPLACE VIEW public.vw_metricas_por_poi
WITH (security_invoker = true) AS
SELECT
    p.id AS poi_id,
    p.titulo_pt AS titulo,
    p.categoria,
    COUNT(CASE WHEN t.tipo_evento = 'poi_view' THEN 1 END) AS total_visualizacoes,
    COUNT(CASE WHEN t.tipo_evento = 'audio_play' THEN 1 END) AS total_audio_plays,
    COUNT(CASE WHEN t.tipo_evento = 'dwell_completed' THEN 1 END) AS total_visitas_fisicas,
    COALESCE(SUM(CASE WHEN t.tipo_evento = 'dwell_completed' THEN t.duracao_ms ELSE 0 END), 0) / 1000 AS tempo_total_permanencia_segundos,
    ROUND(COALESCE(AVG(CASE WHEN t.tipo_evento = 'dwell_completed' THEN t.duracao_ms ELSE NULL END), 0) / 1000) AS tempo_medio_permanencia_segundos
FROM public.pois p
LEFT JOIN public.telemetria_eventos t ON p.id = t.poi_id
GROUP BY p.id, p.titulo_pt, p.categoria
ORDER BY total_visualizacoes DESC, tempo_total_permanencia_segundos DESC;

CREATE OR REPLACE VIEW public.vw_metricas_poi_por_segmento
WITH (security_invoker = true) AS
SELECT
    p.id AS poi_id,
    p.titulo_pt AS titulo,
    p.categoria,
    COALESCE(t.perfil_visitante, 'anonimo') AS segmento,
    COUNT(CASE WHEN t.tipo_evento = 'poi_view' THEN 1 END) AS total_visualizacoes,
    COUNT(CASE WHEN t.tipo_evento = 'audio_play' THEN 1 END) AS total_audio_plays,
    COUNT(CASE WHEN t.tipo_evento = 'dwell_completed' THEN 1 END) AS total_visitas_fisicas,
    COALESCE(SUM(CASE WHEN t.tipo_evento = 'dwell_completed' THEN t.duracao_ms ELSE 0 END), 0) / 1000 AS tempo_total_permanencia_segundos
FROM public.pois p
LEFT JOIN public.telemetria_eventos t ON p.id = t.poi_id
GROUP BY p.id, p.titulo_pt, p.categoria, COALESCE(t.perfil_visitante, 'anonimo');

CREATE OR REPLACE VIEW public.vw_perfil_visitantes
WITH (security_invoker = true) AS
SELECT
    COALESCE(perfil_visitante, 'anonimo') AS segmento,
    COUNT(*) AS total_eventos,
    ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 1) AS percentual
FROM public.telemetria_eventos
GROUP BY perfil_visitante
ORDER BY total_eventos DESC;

CREATE OR REPLACE VIEW public.vw_buscas_sem_resultado
WITH (security_invoker = true) AS
SELECT
    LOWER(TRIM(termo_busca)) AS termo,
    COUNT(*) AS total_buscas,
    MAX(criado_em) AS ultima_busca_em
FROM public.telemetria_eventos
WHERE tipo_evento = 'search' AND termo_busca IS NOT NULL AND termo_busca <> ''
GROUP BY LOWER(TRIM(termo_busca))
ORDER BY total_buscas DESC;

-- 5. Restrição de permissões GRANT (revoga acessos amplos de anon)
REVOKE ALL ON TABLE perfis, passaporte_carimbos, notas_campo FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE perfis, passaporte_carimbos, notas_campo TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE pois, poi_imagens, roteiros, roteiro_pois TO authenticated;

REVOKE ALL ON TABLE telemetria_eventos, colaboracoes_cidada FROM anon, authenticated;
GRANT INSERT ON TABLE telemetria_eventos, colaboracoes_cidada TO anon, authenticated;
GRANT SELECT ON TABLE telemetria_eventos TO authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE colaboracoes_cidada TO authenticated;

REVOKE ALL ON public.vw_metricas_por_poi, public.vw_metricas_poi_por_segmento, public.vw_perfil_visitantes, public.vw_buscas_sem_resultado FROM anon;
GRANT SELECT ON public.vw_metricas_por_poi, public.vw_metricas_poi_por_segmento, public.vw_perfil_visitantes, public.vw_buscas_sem_resultado TO authenticated;

-- 6. Storage bucket 'acervo-mca' e políticas (Fase 2)
INSERT INTO storage.buckets (id, name, public)
VALUES ('acervo-mca', 'acervo-mca', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Leitura pública acervo-mca" ON storage.objects;
CREATE POLICY "Leitura pública acervo-mca" ON storage.objects
    FOR SELECT USING (bucket_id = 'acervo-mca');

DROP POLICY IF EXISTS "Upload e gestão acervo-mca apenas curadores" ON storage.objects;
CREATE POLICY "Upload e gestão acervo-mca apenas curadores" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'acervo-mca' AND public.auth_is_curador())
    WITH CHECK (bucket_id = 'acervo-mca' AND public.auth_is_curador());

COMMIT;
