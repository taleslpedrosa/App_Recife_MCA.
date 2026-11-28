// Validador, Sanitizador e Normalizador Central de Dados (Runtime Integrity)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const BoundingBoxRecife = {
    minLat: -8.50,
    maxLat: -7.80,
    minLng: -35.20,
    maxLng: -34.70
};

/**
 * Sanitiza texto removendo tags HTML, scripts e caracteres de controle perigosos (CWE-79)
 */
function sanitizarString(txt, removerConteudoScripts = false) {
    if (!txt || typeof txt !== 'string') return '';
    let texto = txt;
    if (removerConteudoScripts) {
        texto = texto.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    }
    return texto
        .replace(/<[^>]*>/g, '') // Remove qualquer tag HTML restante
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove caracteres de controle
        .trim();
}

/**
 * Normaliza coordenadas caso planilhas PT-BR interpretem o ponto como separador de milhar
 * Ex: -8063155 vira -8.063155 | -34871140 vira -34.87114
 */
function normalizarCoordenada(val, isLat = true) {
    if (val === null || val === undefined || val === '' || isNaN(val)) return 0;
    let v = Number(val);
    const limite = isLat ? 35 : 180;
    while (Math.abs(v) > limite) {
        v /= 10;
    }
    return Number(v.toFixed(6));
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
    return sanitizarString(corrigido);
}

/**
 * Converte links legados do Google Drive em URLs diretas ou preserva Storage URLs / locais
 */
function converterUrlGoogleDrive(url) {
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

/**
 * Sanitiza URLs de imagens aceitando apenas caminhos relativos seguros ou HTTPS válidos
 */
function sanitizarUrlImagem(url) {
    if (!url || typeof url !== 'string') return '';
    const limpa = url.trim();
    if (/^(https?:\/\/|\/|\.\/|imagens\/)/i.test(limpa) &&
        !limpa.includes("'") && !limpa.includes('"') &&
        !limpa.includes('(') && !limpa.includes(')') &&
        !limpa.includes(';')) {
        return limpa;
    }
    return '';
}

/**
 * Valida se uma coordenada geográfica está dentro dos limites da Região Metropolitana do Recife
 */
function validarCoordenadasRecife(lat, lng) {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
        return false;
    }
    return lat >= BoundingBoxRecife.minLat && lat <= BoundingBoxRecife.maxLat &&
           lng >= BoundingBoxRecife.minLng && lng <= BoundingBoxRecife.maxLng;
}

/**
 * Validador e Sanitizador de Schema em Runtime para POIs
 */
function validarESanitizarPoi(raw, fallbackIndex = 1) {
    const erros = [];
    if (!raw || typeof raw !== 'object') {
        return { valido: false, poi: null, erros: ['Dado de POI não é um objeto válido'] };
    }

    // 1. ID
    let id = parseInt(raw.id, 10);
    if (isNaN(id) || id <= 0) {
        id = fallbackIndex;
        erros.push(`ID inválido no POI, utilizando fallback ${fallbackIndex}`);
    }

    // 2. Título
    const titulo = sanitizarString(raw.titulo || raw.titulo_pt || raw.nome, true);
    if (!titulo) {
        erros.push(`POI ID ${id} sem título`);
    }

    // 3. Tipo e Categoria
    const tipo = sanitizarString(raw.tipo) || null;
    const categoria = sanitizarString(raw.categoria) || 'Geral';

    // 4. Coordenadas
    let lat = typeof raw.lat === 'number' ? raw.lat : parseFloat(raw.lat);
    let lng = typeof raw.lng === 'number' ? raw.lng : (typeof raw.Ing === 'number' ? raw.Ing : parseFloat(raw.lng || raw.Ing));

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        erros.push(`POI ID ${id} possui coordenadas não numéricas`);
    } else if (!validarCoordenadasRecife(lat, lng)) {
        erros.push(`POI ID ${id} possui coordenadas fora dos limites metropolitanos do Recife (${lat}, ${lng})`);
    }

    // 5. Descrição e Observações
    const descricao = sanitizarString(raw.descricao || raw.descricao_pt) || 'Descrição em elaboração pela curadoria.';
    const observacao = sanitizarString(raw.observacao) || null;

    // 6. Tags
    let tags = [];
    if (Array.isArray(raw.tags)) {
        tags = raw.tags
            .map(t => sanitizarString(t))
            .filter(t => t.length > 0 && t !== '#');
    } else if (typeof raw.tags === 'string' && raw.tags.trim() !== '') {
        tags = raw.tags.split(',')
            .map(t => sanitizarString(t))
            .filter(t => t.length > 0 && t !== '#');
    }

    // 7. Imagens (strings e metadados opcionais validados via sanitizarUrlImagem)
    let imagens = [];
    if (Array.isArray(raw.imagem)) {
        imagens = raw.imagem
            .map(img => sanitizarUrlImagem(converterUrlGoogleDrive(sanitizarString(img))))
            .filter(img => img.length > 0);
    } else if (typeof raw.imagem === 'string' && raw.imagem.trim() !== '') {
        imagens = raw.imagem.split(',')
            .map(img => sanitizarUrlImagem(converterUrlGoogleDrive(sanitizarString(img))))
            .filter(img => img.length > 0);
    }

    const imagemMeta = Array.isArray(raw.imagemMeta)
        ? raw.imagemMeta.map(m => ({
            url: sanitizarUrlImagem(converterUrlGoogleDrive(sanitizarString(m?.url || ''))),
            legenda: sanitizarString(m?.legenda || ''),
            credito: sanitizarString(m?.credito || '')
        })).filter(m => m.url.length > 0)
        : [];

    const poiSanitizado = {
        id,
        slug: sanitizarString(raw.slug) || `poi-${id}`,
        titulo: titulo || `Monumento Histórico #${id}`,
        tipo,
        categoria,
        lat: Number.isFinite(lat) ? Number(lat.toFixed(6)) : null,
        lng: Number.isFinite(lng) ? Number(lng.toFixed(6)) : null,
        descricao,
        tags,
        imagem: imagens,
        imagemMeta,
        observacao,
        ano: raw.ano || raw.year || raw.data || raw.data_inicio || null,
        titulo_en: sanitizarString(raw.titulo_en) || null,
        titulo_es: sanitizarString(raw.titulo_es) || null,
        descricao_en: sanitizarString(raw.descricao_en) || null,
        descricao_es: sanitizarString(raw.descricao_es) || null,
        audiodescricao: sanitizarString(raw.audiodescricao || raw.audiodescricao_pt) || null,
        audiodescricao_en: sanitizarString(raw.audiodescricao_en) || null,
        audiodescricao_es: sanitizarString(raw.audiodescricao_es) || null
    };

    return {
        valido: erros.length === 0,
        poi: poiSanitizado,
        erros
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BoundingBoxRecife,
        sanitizarString,
        normalizarCoordenada,
        decodificarMojibake,
        converterUrlGoogleDrive,
        sanitizarUrlImagem,
        validarCoordenadasRecife,
        validarESanitizarPoi
    };
}
