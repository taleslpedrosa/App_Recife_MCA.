/**
 * Gerador de Catálogo Único (Fonte Primária CSV -> js/dados.js + scripts/seed_data.sql)
 * Projeto: Recife: Museu a Céu Aberto (MCA)
 *
 * Uso:
 *   node scripts/sync_catalog.js
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CSV_PATH = path.join(ROOT_DIR, 'dados_recife_google_sheets.csv');
const DADOS_JS_PATH = path.join(ROOT_DIR, 'js', 'dados.js');
const OUTPUT_SQL_PATH = path.join(__dirname, 'seed_data.sql');

const ROTEIROS_OFICIAIS = {
    origens: {
        id: 1,
        name: 'Origens do Recife',
        color: '#881337',
        icon: 'sailing',
        routeIds: [1, 3, 4]
    },
    poesia: {
        id: 2,
        name: 'Circuito da Poesia',
        color: '#1f1b16',
        icon: 'history_edu',
        routeIds: [11, 12, 13, 24, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41]
    },
    sagrado: {
        id: 3,
        name: 'Recife Sagrado',
        color: '#1d4ed8',
        icon: 'church',
        routeIds: [4, 8, 9, 18, 53, 23, 26, 27, 20, 54, 21]
    }
};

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

function parseCsv(conteudoCsv) {
    const linhas = [];
    let linhaAtual = [];
    let dentroAspas = false;
    let buffer = '';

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

function carregarPoisDoCsv() {
    if (!fs.existsSync(CSV_PATH)) {
        throw new Error(`Arquivo CSV não encontrado em ${CSV_PATH}`);
    }
    const conteudo = fs.readFileSync(CSV_PATH, 'utf8');
    const registros = parseCsv(conteudo);
    const poisProcessados = [];

    registros.forEach((row, idx) => {
        const idNum = parseInt(row.id, 10) || (idx + 1);
        const tituloBruto = row.titulo || '';
        if (!tituloBruto.trim()) return;

        const titulo = decodificarMojibake(tituloBruto);
        const tipo = decodificarMojibake(row.tipo) || null;
        const categoria = decodificarMojibake(row.categoria) || '';

        const rawLat = parseFloat(String(row.lat).replace(',', '.'));
        const rawLng = parseFloat(String(row.lng).replace(',', '.'));
        const lat = normalizarCoordenada(rawLat, true);
        const lng = normalizarCoordenada(rawLng, false);

        const descricao = decodificarMojibake(row.descricao);
        const observacao = decodificarMojibake(row.observacao) || null;

        const tags = row.tags
            ? row.tags.split(',').map(t => decodificarMojibake(t.trim())).filter(t => t && t !== '#')
            : [];

        const imagens = row.imagem
            ? row.imagem.split(',').map(img => converterUrlDrive(img.trim())).filter(Boolean)
            : [];

        poisProcessados.push({
            id: idNum,
            slug: gerarSlug(titulo, idNum),
            titulo,
            tipo,
            categoria,
            lat,
            lng,
            descricao,
            tags,
            imagens,
            observacao
        });
    });

    return poisProcessados;
}

function escaparSql(str) {
    if (str === null || str === undefined) return 'NULL';
    return `'${String(str).replace(/'/g, "''")}'`;
}

function arrayParaSql(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return 'ARRAY[]::text[]';
    return `ARRAY[${arr.map(escaparSql).join(', ')}]::text[]`;
}

function gerarSeedSql(poisProcessados) {
    let sql = `-- ============================================================================
-- SEED DE DADOS INICIAIS: RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Arquivo gerado automaticamente via scripts/sync_catalog.js
-- ============================================================================

BEGIN;

-- 1. CARGA DE PONTOS DE INTERESSE (POIs)
`;

    for (const poi of poisProcessados) {
        const localizacao = `ST_SetSRID(ST_MakePoint(${poi.lng}, ${poi.lat}), 4326)`;
        sql += `INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (${poi.id}, ${escaparSql(poi.slug)}, ${escaparSql(poi.titulo)}, ${poi.tipo ? escaparSql(poi.tipo) : 'NULL'}, ${poi.categoria ? escaparSql(poi.categoria) : 'NULL'}, ${localizacao}, ${escaparSql(poi.descricao)}, ${poi.observacao ? escaparSql(poi.observacao) : 'NULL'}, ${arrayParaSql(poi.tags)}, true)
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

    sql += `-- 2. CARGA DE IMAGENS DO ACERVO\n`;
    for (const poi of poisProcessados) {
        poi.imagens.forEach((imgUrl, idx) => {
            const driveOriginal = imgUrl.includes('googleusercontent') || imgUrl.includes('drive.google')
                ? escaparSql(imgUrl)
                : 'NULL';
            sql += `INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (${poi.id}, ${escaparSql(imgUrl)}, ${driveOriginal}, ${idx + 1})
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;\n`;
        });
    }

    sql += `\n-- 3. CARGA DE ROTEIROS TEMÁTICOS OFICIAIS\n`;
    sql += `INSERT INTO roteiros (id, slug, nome_pt, cor, icone, ordem) VALUES\n`;
    const rValues = Object.entries(ROTEIROS_OFICIAIS).map(([slug, r], idx) =>
        `(${r.id}, '${slug}', ${escaparSql(r.name)}, '${r.color}', '${r.icon}', ${idx + 1})`
    );
    sql += `${rValues.join(',\n')}\nON CONFLICT (id) DO UPDATE SET\n    nome_pt = EXCLUDED.nome_pt,\n    cor = EXCLUDED.cor,\n    icone = EXCLUDED.icone,\n    ordem = EXCLUDED.ordem;\n\n`;

    sql += `-- 4. MAPEAMENTO DOS PONTOS DE CADA ROTEIRO\n`;
    for (const r of Object.values(ROTEIROS_OFICIAIS)) {
        r.routeIds.forEach((poiId, idx) => {
            sql += `INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (${r.id}, ${poiId}, ${idx + 1}) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;\n`;
        });
    }

    sql += `\n-- 5. ATUALIZAÇÃO DAS SEQUÊNCIAS\n`;
    sql += `SELECT setval('pois_id_seq', (SELECT COALESCE(MAX(id), 1) FROM pois));\n`;
    sql += `SELECT setval('roteiros_id_seq', (SELECT COALESCE(MAX(id), 1) FROM roteiros));\n`;
    sql += `SELECT setval('poi_imagens_id_seq', (SELECT COALESCE(MAX(id), 1) FROM poi_imagens));\n\n`;
    sql += `COMMIT;\n`;
    return sql;
}

function gerarDadosJs(poisProcessados) {
    const listaFormatada = poisProcessados.map(poi => ({
        id: poi.id,
        titulo: poi.titulo,
        tipo: poi.tipo,
        lat: poi.lat,
        lng: poi.lng,
        descricao: poi.descricao,
        imagem: poi.imagens.length === 0 ? '' : (poi.imagens.length === 1 ? poi.imagens[0] : poi.imagens),
        tags: poi.tags,
        categoria: poi.categoria,
        observacao: poi.observacao
    }));

    const roteirosCliente = {};
    for (const [slug, r] of Object.entries(ROTEIROS_OFICIAIS)) {
        roteirosCliente[slug] = {
            name: r.name,
            color: r.color,
            routeIds: r.routeIds
        };
    }

    return `// Base de Dados dos Pontos de Interesse (POIs)
// Arquivo gerado automaticamente a partir de dados_recife_google_sheets.csv via scripts/sync_catalog.js

const pois = ${JSON.stringify(listaFormatada, null, 4)};

// Roteiros (Rotas guiadas pelo mapa)
const roteiros = ${JSON.stringify(roteirosCliente, null, 4)};
`;
}

function sincronizarTudo(apenasVerificar = false) {
    const poisProcessados = carregarPoisDoCsv();
    const sqlGerado = gerarSeedSql(poisProcessados);
    const dadosGerados = gerarDadosJs(poisProcessados);

    if (apenasVerificar) {
        const sqlAtual = fs.existsSync(OUTPUT_SQL_PATH) ? fs.readFileSync(OUTPUT_SQL_PATH, 'utf8') : '';
        const dadosAtual = fs.existsSync(DADOS_JS_PATH) ? fs.readFileSync(DADOS_JS_PATH, 'utf8') : '';
        if (sqlAtual !== sqlGerado || dadosAtual !== dadosGerados) {
            console.error('[sync_catalog] ERRO: js/dados.js ou scripts/seed_data.sql estão dessincronizados com dados_recife_google_sheets.csv.');
            process.exit(1);
        }
        console.log(`[sync_catalog] Verificação OK: ${poisProcessados.length} POIs sincronizados.`);
        return poisProcessados;
    }

    fs.writeFileSync(OUTPUT_SQL_PATH, sqlGerado, 'utf8');
    fs.writeFileSync(DADOS_JS_PATH, dadosGerados, 'utf8');

    console.log(`[sync_catalog] ${poisProcessados.length} POIs sincronizados.`);
    console.log(`  -> ${DADOS_JS_PATH}`);
    console.log(`  -> ${OUTPUT_SQL_PATH}`);
    return poisProcessados;
}

if (require.main === module) {
    const apenasVerificar = process.argv.includes('--check');
    sincronizarTudo(apenasVerificar);
}

module.exports = { sincronizarTudo, carregarPoisDoCsv, gerarSeedSql, gerarDadosJs };
