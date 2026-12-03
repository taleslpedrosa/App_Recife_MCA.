-- ============================================================================
-- RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Schema de Banco de Dados Relacional & Geoespacial (PostgreSQL 15+ & PostGIS)
-- Compatível com: Supabase Cloud, Docker Self-Hosted ou PostgreSQL Standalone
-- ============================================================================

-- 1. EXTENSÕES OBRIGATÓRIAS (FORA DO SCHEMA PUBLIC PARA ISOLAMENTO DE SEGURANÇA)
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, anon, authenticated, service_role;

-- ============================================================================
-- 2. TABELAS DO ACERVO CARTOGRÁFICO & PATRIMONIAL
-- ============================================================================

-- Tabela Principal de Pontos de Interesse (POIs)
CREATE TABLE IF NOT EXISTS public.pois (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(150) UNIQUE NOT NULL,
    titulo_pt VARCHAR(255) NOT NULL,
    titulo_en VARCHAR(255),
    titulo_es VARCHAR(255),
    tipo VARCHAR(60),                    -- Ex: 'Monumento', 'Igreja', 'Praça', 'Ponte', 'Edificação'
    categoria VARCHAR(60),               -- Ex: 'Espaço Público', 'Centro Cultural', 'Recife Sagrado', 'Circuito da Poesia'
    localizacao extensions.geography(POINT, 4326) NOT NULL, -- Coordenada WGS84 para cálculos espaciais precisos
    lat DOUBLE PRECISION GENERATED ALWAYS AS (extensions.st_y(localizacao::extensions.geometry)) STORED,
    lng DOUBLE PRECISION GENERATED ALWAYS AS (extensions.st_x(localizacao::extensions.geometry)) STORED,
    descricao_pt TEXT NOT NULL,
    descricao_en TEXT,
    descricao_es TEXT,
    audiodescricao_pt TEXT,
    observacao TEXT,
    tags TEXT[] DEFAULT '{}',
    publicado BOOLEAN DEFAULT true,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela Relacional de Imagens e Fotografias do Acervo
CREATE TABLE IF NOT EXISTS poi_imagens (
    id SERIAL PRIMARY KEY,
    poi_id INT NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
    url TEXT NOT NULL,                   -- URL pública no Storage/CDN (bucket acervo-mca)
    url_original_drive TEXT,             -- Link histórico de contingência
    ordem INT DEFAULT 1,                 -- Ordem de exibição no carrossel
    legenda VARCHAR(255),
    credito VARCHAR(255),
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unq_poi_imagem_ordem UNIQUE (poi_id, ordem)
);

-- Tabela de Roteiros Temáticos Guiados
CREATE TABLE IF NOT EXISTS roteiros (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(60) UNIQUE NOT NULL,    -- Ex: 'origens', 'poesia', 'sagrado'
    nome_pt VARCHAR(120) NOT NULL,
    nome_en VARCHAR(120),
    nome_es VARCHAR(120),
    descricao_pt TEXT,
    descricao_en TEXT,
    descricao_es TEXT,
    cor VARCHAR(20) DEFAULT '#881337',   -- Cor da linha no mapa Leaflet
    icone VARCHAR(50) DEFAULT 'route',
    ordem INT DEFAULT 1,
    publicado BOOLEAN DEFAULT true,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela Associativa: Pontos integrantes de cada Roteiro
CREATE TABLE IF NOT EXISTS roteiro_pois (
    id SERIAL PRIMARY KEY,
    roteiro_id INT NOT NULL REFERENCES roteiros(id) ON DELETE CASCADE,
    poi_id INT NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
    ordem INT NOT NULL,                  -- Ordem do ponto na caminhada sugerida
    UNIQUE (roteiro_id, poi_id)
);

-- ============================================================================
-- 3. TABELAS DE USUÁRIOS, PASSAPORTE CULTURAL & NOTAS
-- ============================================================================

-- Perfis de Visitantes e Membros da Curadoria
CREATE TABLE IF NOT EXISTS perfis (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255),
    tipo_visitante VARCHAR(50) DEFAULT 'nao_definido'
        CHECK (tipo_visitante IN ('morador', 'turista_nacional', 'turista_internacional', 'nao_definido')),
    cidade_origem VARCHAR(120),
    interesse_principal VARCHAR(80) DEFAULT 'historia',
    perfil_inferido BOOLEAN DEFAULT true,
    role VARCHAR(30) DEFAULT 'visitante' CHECK (role IN ('visitante', 'curador')),
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Carimbos Digitais do Passaporte Cultural
CREATE TABLE IF NOT EXISTS passaporte_carimbos (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    poi_id INT NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
    validado_por_gps BOOLEAN DEFAULT false,
    carimbado_em TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, poi_id)
);

-- Caderno de Campo: Anotações Pessoais do Visitante
CREATE TABLE IF NOT EXISTS notas_campo (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    poi_id INT NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
    texto TEXT NOT NULL,
    criado_em TIMESTAMPTZ DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, poi_id)
);

-- ============================================================================
-- 4. TELEMETRIA CULTURAL & CURADORIA COLABORATIVA (LGPD)
-- ============================================================================

-- Registro Anônimo de Eventos de Uso e Permanência Física (Dwell Time)
CREATE TABLE IF NOT EXISTS telemetria_eventos (
    id BIGSERIAL PRIMARY KEY,
    poi_id INT REFERENCES pois(id) ON DELETE SET NULL,
    tipo_evento VARCHAR(50) NOT NULL
        CHECK (tipo_evento IN ('poi_view', 'dwell_completed', 'audio_play', 'search', 'colaboracao_cidada_enviada')),
    duracao_ms INT CHECK (duracao_ms IS NULL OR (duracao_ms >= 0 AND duracao_ms <= 10800000)),
    termo_busca VARCHAR(120) CHECK (termo_busca IS NULL OR char_length(termo_busca) <= 120),
    perfil_visitante VARCHAR(50) DEFAULT 'anonimo'
        CHECK (perfil_visitante IN ('morador', 'turista_nacional', 'turista_internacional', 'anonimo', 'nao_definido')),
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Contribuições Históricas e Relatos Cidadãos Enviados pelo Público
CREATE TABLE IF NOT EXISTS colaboracoes_cidada (
    id BIGSERIAL PRIMARY KEY,
    poi_id INT REFERENCES pois(id) ON DELETE SET NULL,
    nome_autor VARCHAR(150) NOT NULL CHECK (char_length(trim(nome_autor)) BETWEEN 1 AND 150),
    email_contato VARCHAR(200) CHECK (email_contato IS NULL OR char_length(email_contato) <= 200),
    tipo_contribuicao VARCHAR(60) NOT NULL CHECK (char_length(trim(tipo_contribuicao)) BETWEEN 1 AND 60),
    relato TEXT NOT NULL CHECK (char_length(trim(relato)) BETWEEN 5 AND 5000),
    anexo_url TEXT CHECK (anexo_url IS NULL OR char_length(anexo_url) <= 500),
    status VARCHAR(30) DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_analise', 'aprovado', 'rejeitado', 'arquivado')),
    notas_curador TEXT,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. ÍNDICES DE ALTA PERFORMANCE (GEOESPACIAL & BUSCAS)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_pois_localizacao ON pois USING GIST (localizacao);
CREATE INDEX IF NOT EXISTS idx_pois_categoria ON pois (categoria);
CREATE INDEX IF NOT EXISTS idx_pois_publicado ON pois (publicado);
CREATE INDEX IF NOT EXISTS idx_poi_imagens_poi_id ON poi_imagens (poi_id, ordem);
CREATE INDEX IF NOT EXISTS idx_roteiro_pois_busca ON roteiro_pois (roteiro_id, ordem);
CREATE INDEX IF NOT EXISTS idx_telemetria_poi_tipo ON telemetria_eventos (poi_id, tipo_evento);
CREATE INDEX IF NOT EXISTS idx_telemetria_perfil ON telemetria_eventos (perfil_visitante, tipo_evento);
CREATE INDEX IF NOT EXISTS idx_telemetria_criado_em ON telemetria_eventos (criado_em);
CREATE INDEX IF NOT EXISTS idx_carimbos_usuario ON passaporte_carimbos (user_id);
CREATE INDEX IF NOT EXISTS idx_colaboracoes_status ON colaboracoes_cidada (status);

-- ============================================================================
-- 6. SEGURANÇA EM NÍVEL DE LINHA (ROW LEVEL SECURITY - RLS)
-- ============================================================================

ALTER TABLE pois ENABLE ROW LEVEL SECURITY;
ALTER TABLE poi_imagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE roteiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE roteiro_pois ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE passaporte_carimbos ENABLE ROW LEVEL SECURITY;
ALTER TABLE notas_campo ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetria_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE colaboracoes_cidada ENABLE ROW LEVEL SECURITY;

-- Função auxiliar segura (SECURITY INVOKER): checa perfis.role (sem recursão) ou app_metadata.role no JWT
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

-- Impede auto-promoção para 'curador' via PATCH/INSERT direto do navegador (SECURITY INVOKER para avaliar current_user real)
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

-- POIs: Leitura pública para itens publicados (anon não executa auth_is_curador); Leitura integral e escrita para curadores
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

-- Imagens: Leitura pública para POIs publicados; Leitura integral e escrita para curadores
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

-- Roteiros: Leitura pública para publicados; Leitura integral e escrita para curadores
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

-- Perfis: Políticas não-recursivas (própria linha via auth.uid() ou curador via JWT app_metadata)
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

-- Passaporte & Notas: Acesso restrito ao próprio visitante autenticado
DROP POLICY IF EXISTS "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos;
CREATE POLICY "Usuário gerencia os próprios carimbos" ON public.passaporte_carimbos
    FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Usuário gerencia as próprias notas" ON public.notas_campo;
CREATE POLICY "Usuário gerencia as próprias notas" ON public.notas_campo
    FOR ALL TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- Telemetria: Inserção pública anônima com validação estrita de invariantes; Leitura restrita a curadores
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
    FOR SELECT TO authenticated USING (public.auth_is_curador());

-- Colaborações Cidadãs: Inserção pública restrita ao estado inicial pendente e campos validados; Moderação exclusiva da curadoria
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
    FOR SELECT TO authenticated USING (public.auth_is_curador());

DROP POLICY IF EXISTS "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Atualização de status restrita à curadoria" ON public.colaboracoes_cidada
    FOR UPDATE TO authenticated USING (public.auth_is_curador()) WITH CHECK (public.auth_is_curador());

DROP POLICY IF EXISTS "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada;
CREATE POLICY "Exclusão de colaborações restrita à curadoria" ON public.colaboracoes_cidada
    FOR DELETE TO authenticated USING (public.auth_is_curador());

-- ============================================================================
-- 7. VIEWS DE INTELIGÊNCIA CULTURAL (PROTEGIDAS POR SECURITY INVOKER)
-- ============================================================================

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

-- Trigger automático para sincronizar novos usuários de auth.users com perfis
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

-- ============================================================================
-- 8. CONCESSÃO ESTRITA DE PERMISSÕES (PRINCÍPIO DO MENOR PRIVILÉGIO)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON TABLE pois TO anon, authenticated;
GRANT SELECT ON TABLE poi_imagens TO anon, authenticated;
GRANT SELECT ON TABLE roteiros TO anon, authenticated;
GRANT SELECT ON TABLE roteiro_pois TO anon, authenticated;

-- Escrita em POIs, imagens e roteiros permitida apenas via RLS de curador autenticado
GRANT INSERT, UPDATE, DELETE ON TABLE pois, poi_imagens, roteiros, roteiro_pois TO authenticated;

REVOKE ALL ON TABLE perfis, passaporte_carimbos, notas_campo FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE perfis TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE passaporte_carimbos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE notas_campo TO authenticated;

REVOKE ALL ON TABLE telemetria_eventos, colaboracoes_cidada FROM anon, authenticated;
GRANT INSERT ON TABLE telemetria_eventos TO anon, authenticated;
GRANT SELECT ON TABLE telemetria_eventos TO authenticated;
GRANT INSERT ON TABLE colaboracoes_cidada TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE colaboracoes_cidada TO authenticated;

REVOKE ALL ON vw_metricas_por_poi, vw_metricas_poi_por_segmento, vw_perfil_visitantes, vw_buscas_sem_resultado FROM anon;
GRANT SELECT ON vw_metricas_por_poi TO authenticated;
GRANT SELECT ON vw_metricas_poi_por_segmento TO authenticated;
GRANT SELECT ON vw_perfil_visitantes TO authenticated;
GRANT SELECT ON vw_buscas_sem_resultado TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================================================
-- 9. SUPABASE STORAGE: BUCKET PÚBLICO 'acervo-mca' (FASE 2)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('acervo-mca', 'acervo-mca', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Bucket público serve URLs diretas (/storage/v1/object/public/acervo-mca/...) sem policy SELECT (evita listagem anônima via public_bucket_allows_listing)
DROP POLICY IF EXISTS "Leitura pública acervo-mca" ON storage.objects;

DROP POLICY IF EXISTS "Upload e gestão acervo-mca apenas curadores" ON storage.objects;
CREATE POLICY "Upload e gestão acervo-mca apenas curadores" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'acervo-mca' AND public.auth_is_curador())
    WITH CHECK (bucket_id = 'acervo-mca' AND public.auth_is_curador());
