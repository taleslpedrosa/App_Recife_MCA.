/**
 * Script de Ingestão e Carga Inicial de Dados para o Supabase
 * Projeto: Recife: Museu a Céu Aberto (MCA)
 * 
 * Uso:
 *   node scripts/ingest_sheets_to_supabase.js
 *   node scripts/ingest_sheets_to_supabase.js --generate-sql
 *   node scripts/ingest_sheets_to_supabase.js --live
 */

const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURAÇÕES PADRÃO
// ============================================================================
const CSV_PATH = path.resolve(__dirname, '../dados_recife_google_sheets.csv');
const OUTPUT_SQL_PATH = path.resolve(__dirname, 'seed_data.sql');

const GOOGLE_SHEET_ID = '1Enf-dtzc1EF_B0BrCuiPlK2UyBGz4U7DR853O6p0qN0';
const GOOGLE_SHEET_GID = '0';

// ============================================================================
// FUNÇÕES AUXILIARES DE PROCESSAMENTO E SANITIZAÇÃO
// ============================================================================

function sanitizarTexto(txt) {
    if (!txt || typeof txt !== 'string') return '';
    return txt
        .replace(/<[^>]*>/g, '')
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
        .trim();
}

function decodificarMojibake(txt) {
    if (!txt || typeof txt !== 'string') return '';
    const corrigido = txt
        .replace(/├º/g, 'ç')
        .replace(/├®/g, 'é')
        .replace(/├ú/g, 'ã')
        .replace(/├┤/g, 'ô')
        .replace(/├¡/g, 'í')
        .replace(/├ó/g, 'â')
        .replace(/├¬/g, 'ê')
        .replace(/├ás/g, 'às')
        .replace(/├á/g, 'à')
        .replace(/├║/g, 'ú')
        .replace(/├ë/g, 'É')
        .replace(/├ì/g, 'Í')
        .replace(/├│/g, 'ó')
        .replace(/├Á/g, 'õ')
        .replace(/├½/g, 'ë')
        .replace(/┬▓/g, '²')
        .replace(/┬║/g, 'º');
    return sanitizarTexto(corrigido);
}

function normalizarCoordenada(val, isLat = true) {
    if (val === null || val === undefined || isNaN(val)) return 0;
    let v = Number(val);
    const limite = isLat ? 35 : 180;
    while (Math.abs(v) > limite) {
        v /= 10;
    }
    return Number(v.toFixed(6));
}

function gerarSlug(txt, id) {
    if (!txt) return `poi-${id}`;
    const slug = txt
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
    return slug || `poi-${id}`;
}

function converterUrlDrive(url) {
    if (!url || typeof url !== 'string') return url;
    const urlLimpa = url.trim();
    if (urlLimpa.includes('drive.google.com')) {
        const matchFileD = urlLimpa.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        const matchId = urlLimpa.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        const fileId = matchFileD ? matchFileD[1] : (matchId ? matchId[1] : null);
        if (fileId) {
            return `https://lh3.googleusercontent.com/d/${fileId}`;
        }
    }
    return urlLimpa;
}

function escaparSql(str) {
    if (str === null || str === undefined) return 'NULL';
    const s = String(str);
    return `'${s.replace(/'/g, "''")}'`;
}

function arrayParaSql(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return "ARRAY[]::text[]";
    const itens = arr.map(item => escaparSql(item)).join(', ');
    return `ARRAY[${itens}]::text[]`;
}

// Parser simples e resiliente de CSV com suporte a aspas e quebras
function parseCsv(conteudoCsv) {
    const linhas = [];
    let linhaAtual = [];
    let dentroAspas = false;
    let buffer = '';

    // Remove BOM se existir
    const texto = conteudoCsv.charCodeAt(0) === 0xFEFF ? conteudoCsv.slice(1) : conteudoCsv;

    for (let i = 0; i < texto.length; i++) {
        const char = texto[i];
        const prox = texto[i + 1];

        if (char === '"') {
            if (dentroAspas && prox === '"') {
                buffer += '"';
                i++;
            } else {
                dentroAspas = !dentroAspas;
            }
        } else if (char === ',' && !dentroAspas) {
            linhaAtual.push(buffer);
            buffer = '';
        } else if ((char === '\r' || char === '\n') && !dentroAspas) {
            if (char === '\r' && prox === '\n') i++;
            linhaAtual.push(buffer);
            buffer = '';
            if (linhaAtual.some(c => c.trim().length > 0)) {
                linhas.push(linhaAtual);
            }
            linhaAtual = [];
        } else {
            buffer += char;
        }
    }

    if (buffer.length > 0 || linhaAtual.length > 0) {
        linhaAtual.push(buffer);
        if (linhaAtual.some(c => c.trim().length > 0)) {
            linhas.push(linhaAtual);
        }
    }

    if (linhas.length === 0) return [];

    const cabecalho = linhas[0].map(h => h.trim().toLowerCase());
    const dados = [];

    for (let r = 1; r < linhas.length; r++) {
        const obj = {};
        for (let c = 0; c < cabecalho.length; c++) {
            obj[cabecalho[c]] = linhas[r][c] || '';
        }
        dados.push(obj);
    }

    return dados;
}

// ============================================================================
// GERAÇÃO DO ARQUIVO SEED SQL
// ============================================================================

function gerarSeedSql(poisProcessados) {
    let sql = `-- ============================================================================
-- SEED DE DADOS INICIAIS: RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Executar no SQL Editor do Supabase após rodar o schema.sql
-- ============================================================================

BEGIN;

-- 1. CARGA DE PONTOS DE INTERESSE (POIs)
`;

    // 1. POIs
    for (const poi of poisProcessados) {
        const slug = escaparSql(poi.slug);
        const titulo = escaparSql(poi.titulo);
        const tipo = poi.tipo ? escaparSql(poi.tipo) : 'NULL';
        const categoria = poi.categoria ? escaparSql(poi.categoria) : 'NULL';
        const desc = escaparSql(poi.descricao);
        const obs = poi.observacao ? escaparSql(poi.observacao) : 'NULL';
        const tags = arrayParaSql(poi.tags);
        const localizacao = `ST_SetSRID(ST_MakePoint(${poi.lng}, ${poi.lat}), 4326)`;

        sql += `INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (${poi.id}, ${slug}, ${titulo}, ${tipo}, ${categoria}, ${localizacao}, ${desc}, ${obs}, ${tags}, true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();\n\n`;
    }

    // 2. IMAGENS
    sql += `\n-- 2. CARGA DE IMAGENS DO ACERVO\n`;
    sql += `DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'unq_poi_imagem_ordem'
    ) THEN
        ALTER TABLE poi_imagens ADD CONSTRAINT unq_poi_imagem_ordem UNIQUE (poi_id, ordem);
    END IF;
END $$;\n\n`;

    let totalImagens = 0;
    for (const poi of poisProcessados) {
        if (poi.imagens && poi.imagens.length > 0) {
            poi.imagens.forEach((imgUrl, idx) => {
                totalImagens++;
                const urlEsc = escaparSql(imgUrl);
                const driveOriginal = imgUrl.includes('googleusercontent') || imgUrl.includes('drive.google')
                    ? escaparSql(imgUrl)
                    : 'NULL';
                sql += `INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (${poi.id}, ${urlEsc}, ${driveOriginal}, ${idx + 1})
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;\n`;
            });
        }
    }

    // 3. ROTEIROS TEMÁTICOS OFICIAIS
    sql += `\n-- 3. CARGA DE ROTEIROS TEMÁTICOS OFICIAIS\n`;
    sql += `INSERT INTO roteiros (id, slug, nome_pt, cor, icone, ordem) VALUES
(1, 'origens', 'Origens do Recife', '#d32f2f', 'history', 1),
(2, 'poesia', 'Circuito da Poesia', '#0277bd', 'menu_book', 2),
(3, 'sagrado', 'Recife Sagrado', '#0284c7', 'church', 3)
ON CONFLICT (id) DO NOTHING;\n\n`;

    // 4. MAPEAMENTO DE POIs DOS ROTEIROS
    sql += `-- 4. MAPEAMENTO DOS PONTOS DE CADA ROTEIRO\n`;
    const roteirosMap = [
        { id: 1, pontos: [1, 3, 4] },
        { id: 2, pontos: [11, 12, 13, 24, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41] },
        { id: 3, pontos: [4, 8, 9, 18, 53, 23, 26, 27, 20, 54, 21] }
    ];

    for (const r of roteirosMap) {
        r.pontos.forEach((poiId, idx) => {
            sql += `INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (${r.id}, ${poiId}, ${idx + 1}) ON CONFLICT DO NOTHING;\n`;
        });
    }

    // 5. ATUALIZAÇÃO DAS SEQUÊNCIAS DE ID
    sql += `\n-- 5. ATUALIZAÇÃO DAS SEQUÊNCIAS DO POSTGRESQL\n`;
    sql += `SELECT setval('pois_id_seq', (SELECT COALESCE(MAX(id), 1) FROM pois));\n`;
    sql += `SELECT setval('roteiros_id_seq', (SELECT COALESCE(MAX(id), 1) FROM roteiros));\n`;
    sql += `SELECT setval('poi_imagens_id_seq', (SELECT COALESCE(MAX(id), 1) FROM poi_imagens));\n\n`;

    sql += `COMMIT;\n`;
    return sql;
}

// ============================================================================
// EXECUÇÃO PRINCIPAL
// ============================================================================

async function executar() {
    console.log('==========================================================');
    console.log('RECIFE: MCA — INGESTÃO DE DADOS PARA SUPABASE (POSTGIS)');
    console.log('==========================================================');

    let registrosCsv = [];

    if (fs.existsSync(CSV_PATH)) {
        console.log(`Lendo arquivo CSV local: ${CSV_PATH}`);
        const conteudo = fs.readFileSync(CSV_PATH, 'utf8');
        registrosCsv = parseCsv(conteudo);
    } else {
        console.error(`Erro: Arquivo CSV não encontrado em ${CSV_PATH}`);
        process.exit(1);
    }

    console.log(`Total de linhas lidas no CSV: ${registrosCsv.length}`);

    const poisProcessados = [];

    registrosCsv.forEach((row, idx) => {
        const idNum = parseInt(row.id, 10) || (idx + 1);
        const tituloBruto = row.titulo || '';
        if (!tituloBruto.trim()) return;

        const titulo = decodificarMojibake(tituloBruto);
        const tipo = decodificarMojibake(row.tipo);
        const categoria = decodificarMojibake(row.categoria);

        const rawLat = parseFloat(String(row.lat).replace(',', '.'));
        const rawLng = parseFloat(String(row.lng).replace(',', '.'));
        const lat = normalizarCoordenada(rawLat, true);
        const lng = normalizarCoordenada(rawLng, false);

        const descricao = decodificarMojibake(row.descricao);
        const observacao = decodificarMojibake(row.observacao);

        // Processa tags
        let tags = [];
        if (row.tags) {
            tags = row.tags
                .split(',')
                .map(t => decodificarMojibake(t.trim()))
                .filter(Boolean);
        }

        // Processa imagens
        let imagens = [];
        if (row.imagem) {
            imagens = row.imagem
                .split(',')
                .map(img => converterUrlDrive(img.trim()))
                .filter(Boolean);
        }

        const slug = gerarSlug(titulo, idNum);

        poisProcessados.push({
            id: idNum,
            slug,
            titulo,
            tipo,
            categoria,
            lat,
            lng,
            descricao,
            observacao,
            tags,
            imagens
        });
    });

    console.log(`POIs validados e preparados: ${poisProcessados.length}`);

    // Gera arquivo seed_data.sql
    const sqlGerado = gerarSeedSql(poisProcessados);
    fs.writeFileSync(OUTPUT_SQL_PATH, sqlGerado, 'utf8');
    console.log(`\n✅ Arquivo SQL gerado com sucesso:`);
    console.log(`   👉 ${OUTPUT_SQL_PATH}`);
    console.log(`   Total de POIs: ${poisProcessados.length}`);
    console.log(`   Roteiros Temáticos: 3`);
    console.log('==========================================================\n');
}

executar().catch(err => {
    console.error('Falha na execução do script:', err);
    process.exit(1);
});
