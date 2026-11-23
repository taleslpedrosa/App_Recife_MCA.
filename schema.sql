-- ============================================================================
-- RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Schema de Banco de Dados Relacional & Geoespacial (PostgreSQL 15+ & PostGIS)
-- Compatível com: Supabase Cloud, Docker Self-Hosted ou PostgreSQL Standalone
-- ============================================================================

-- 1. EXTENSÕES OBRIGATÓRIAS
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. TABELAS DO ACERVO CARTOGRÁFICO & PATRIMONIAL
-- ============================================================================

-- Tabela Principal de Pontos de Interesse (POIs)
CREATE TABLE IF NOT EXISTS pois (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(150) UNIQUE NOT NULL,
    titulo_pt VARCHAR(255) NOT NULL,
    titulo_en VARCHAR(255),
    titulo_es VARCHAR(255),
    tipo VARCHAR(60),                    -- Ex: 'Monumento', 'Igreja', 'Praça', 'Ponte', 'Edificação'
    categoria VARCHAR(60),               -- Ex: 'Espaço Público', 'Centro Cultural', 'Recife Sagrado', 'Circuito da Poesia'
    localizacao GEOGRAPHY(POINT, 4326) NOT NULL, -- Coordenada WGS84 para cálculos espaciais precisos
    lat DOUBLE PRECISION GENERATED ALWAYS AS (ST_Y(localizacao::geometry)) STORED,
    lng DOUBLE PRECISION GENERATED ALWAYS AS (ST_X(localizacao::geometry)) STORED,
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
    url TEXT NOT NULL,                   -- URL pública no Storage/CDN
    url_original_drive TEXT,             -- Link de contingência do Google Drive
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
-- 4. TELEMETRIA CULTURAL & CURADORIA COLABORATIVA (LGPD-COMPLIANT)
-- ============================================================================

-- Registro Anônimo de Eventos de Uso e Permanência Física (Dwell Time)
CREATE TABLE IF NOT EXISTS telemetria_eventos (
    id BIGSERIAL PRIMARY KEY,
    poi_id INT REFERENCES pois(id) ON DELETE SET NULL,
    tipo_evento VARCHAR(50) NOT NULL,    -- 'poi_view', 'dwell_completed', 'audio_play', 'search'
    duracao_ms INT,                      -- Tempo de permanência em milissegundos
    termo_busca VARCHAR(120),            -- Para identificar termos sem resultado
    perfil_visitante VARCHAR(50) DEFAULT 'anonimo', -- 'morador', 'turista_nacional', 'turista_internacional'
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Contribuições Históricas e Relatos Cidadãos Enviados pelo Público
CREATE TABLE IF NOT EXISTS colaboracoes_cidada (
    id BIGSERIAL PRIMARY KEY,
    poi_id INT REFERENCES pois(id) ON DELETE SET NULL,
    nome_autor VARCHAR(150) NOT NULL,
    email_contato VARCHAR(200),
    tipo_contribuicao VARCHAR(60) NOT NULL, -- 'memoria', 'correcao_historica', 'sugestao_ponto', 'foto_antiga'
    relato TEXT NOT NULL,
    anexo_url TEXT,
    status VARCHAR(30) DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'arquivado')),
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

-- Função auxiliar para checar se o usuário logado tem privilégio de curador
CREATE OR REPLACE FUNCTION auth_is_curador()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM perfis 
        WHERE id = auth.uid() AND role = 'curador'
    ) OR (coalesce(auth.jwt() ->> 'role', '') = 'curador')
      OR (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'curador');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- POIs: Leitura pública para itens publicados; Escrita restrita a curadores
CREATE POLICY "Leitura pública de POIs publicados" ON pois
    FOR SELECT USING (publicado = true OR auth_is_curador());

CREATE POLICY "Escrita de POIs restrita a curadores" ON pois
    FOR ALL USING (auth_is_curador());

-- Imagens: Leitura pública; Escrita restrita a curadores
CREATE POLICY "Leitura pública de imagens" ON poi_imagens
    FOR SELECT USING (true);

CREATE POLICY "Escrita de imagens restrita a curadores" ON poi_imagens
    FOR ALL USING (auth_is_curador());

-- Roteiros: Leitura pública
CREATE POLICY "Leitura pública de roteiros" ON roteiros
    FOR SELECT USING (publicado = true OR auth_is_curador());

CREATE POLICY "Escrita de roteiros restrita a curadores" ON roteiros
    FOR ALL USING (auth_is_curador());

CREATE POLICY "Leitura pública de roteiro_pois" ON roteiro_pois
    FOR SELECT USING (true);

CREATE POLICY "Escrita de roteiro_pois restrita a curadores" ON roteiro_pois
    FOR ALL USING (auth_is_curador());

-- Perfis: Usuário lê e edita apenas o seu perfil
CREATE POLICY "Usuário gerencia o próprio perfil" ON perfis
    FOR ALL USING (auth.uid() = id);

-- Passaporte & Notas: Acesso restrito ao próprio visitante
CREATE POLICY "Usuário gerencia os próprios carimbos" ON passaporte_carimbos
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Usuário gerencia as próprias notas" ON notas_campo
    FOR ALL USING (auth.uid() = user_id);

-- Telemetria: Inserção pública anônima; Leitura restrita a curadores
CREATE POLICY "Inserção pública anônima de telemetria" ON telemetria_eventos
    FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Leitura de telemetria restrita a curadores" ON telemetria_eventos
    FOR SELECT USING (auth_is_curador());

-- Colaborações Cidadãs: Inserção aberta para qualquer visitante; Moderação exclusiva da curadoria
CREATE POLICY "Envio público de colaborações" ON colaboracoes_cidada
    FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Moderação restrita à curadoria" ON colaboracoes_cidada
    FOR SELECT USING (auth_is_curador());

CREATE POLICY "Atualização de status restrita à curadoria" ON colaboracoes_cidada
    FOR UPDATE USING (auth_is_curador());

-- ============================================================================
-- 7. VIEWS DE INTELIGÊNCIA CULTURAL PARA O DASHBOARD DA CURADORIA
-- ============================================================================

-- View 1: Ranking Consolidado de POIs mais acessados e tempo de permanência
CREATE OR REPLACE VIEW vw_metricas_por_poi AS
SELECT 
    p.id AS poi_id,
    p.titulo_pt AS titulo,
    p.categoria,
    COUNT(CASE WHEN t.tipo_evento = 'poi_view' THEN 1 END) AS total_visualizacoes,
    COUNT(CASE WHEN t.tipo_evento = 'audio_play' THEN 1 END) AS total_audio_plays,
    COUNT(CASE WHEN t.tipo_evento = 'dwell_completed' THEN 1 END) AS total_visitas_fisicas,
    COALESCE(SUM(CASE WHEN t.tipo_evento = 'dwell_completed' THEN t.duracao_ms ELSE 0 END), 0) / 1000 AS tempo_total_permanencia_segundos,
    ROUND(COALESCE(AVG(CASE WHEN t.tipo_evento = 'dwell_completed' THEN t.duracao_ms ELSE NULL END), 0) / 1000) AS tempo_medio_permanencia_segundos
FROM pois p
LEFT JOIN telemetria_eventos t ON p.id = t.poi_id
GROUP BY p.id, p.titulo_pt, p.categoria
ORDER BY total_visualizacoes DESC, tempo_total_permanencia_segundos DESC;

-- View 2: Proporção e Perfil dos Visitantes (Morador vs. Turistas)
CREATE OR REPLACE VIEW vw_perfil_visitantes AS
SELECT 
    COALESCE(perfil_visitante, 'anonimo') AS segmento,
    COUNT(*) AS total_eventos,
    ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 1) AS percentual
FROM telemetria_eventos
GROUP BY perfil_visitante
ORDER BY total_eventos DESC;

-- View 3: Termos de Busca sem Resultado (Lacunas no Acervo)
CREATE OR REPLACE VIEW vw_buscas_sem_resultado AS
SELECT 
    LOWER(TRIM(termo_busca)) AS termo,
    COUNT(*) AS total_buscas,
    MAX(criado_em) AS ultima_busca_em
FROM telemetria_eventos
WHERE tipo_evento = 'search' AND termo_busca IS NOT NULL AND termo_busca <> ''
GROUP BY LOWER(TRIM(termo_busca))
ORDER BY total_buscas DESC;

-- Trigger automático para sincronizar novos usuários de auth.users com a tabela perfis
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.perfis (id, email, role)
    VALUES (new.id, new.email, 'visitante')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 8. CONCESSÃO DE PERMISSÕES AOS PAPÉIS DA API (ANON & AUTHENTICATED)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON TABLE pois TO anon, authenticated;
GRANT SELECT ON TABLE poi_imagens TO anon, authenticated;
GRANT SELECT ON TABLE roteiros TO anon, authenticated;
GRANT SELECT ON TABLE roteiro_pois TO anon, authenticated;

GRANT ALL ON TABLE perfis TO anon, authenticated;
GRANT ALL ON TABLE passaporte_carimbos TO anon, authenticated;
GRANT ALL ON TABLE notas_campo TO anon, authenticated;
GRANT INSERT, SELECT ON TABLE telemetria_eventos TO anon, authenticated;
GRANT INSERT, SELECT ON TABLE colaboracoes_cidada TO anon, authenticated;

GRANT SELECT ON vw_metricas_por_poi TO anon, authenticated;
GRANT SELECT ON vw_perfil_visitantes TO anon, authenticated;
GRANT SELECT ON vw_buscas_sem_resultado TO anon, authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
