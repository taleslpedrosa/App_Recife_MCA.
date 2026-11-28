// Sincronizador de Dados com Google Sheets (Fallback Secundário Offline-First)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const GOOGLE_SHEET_ID = '1Enf-dtzc1EF_B0BrCuiPlK2UyBGz4U7DR853O6p0qN0';
const GOOGLE_SHEET_GID = '0';

function processarImagensPoi(campoImagem) {
    if (!campoImagem) return [];
    const lista = Array.isArray(campoImagem)
        ? campoImagem
        : (typeof campoImagem === 'string' ? campoImagem.split(',').map(s => s.trim()).filter(Boolean) : []);
    return lista.map(url => converterUrlGoogleDrive(url));
}

function parseGVizParaPois(textoGViz) {
    const match = textoGViz.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);/);
    if (!match || !match[1]) {
        throw new Error('Formato de resposta do Google Sheets inválido.');
    }

    const payload = JSON.parse(match[1]);
    const tabela = payload.table;
    if (!tabela || !tabela.rows) {
        throw new Error('Tabela do Google Sheets sem dados.');
    }

    const poisConvertidos = [];

    tabela.rows.forEach((row, index) => {
        const c = row.c;
        if (!c || c.length === 0) return;

        const getVal = (idx) => {
            if (!c[idx] || c[idx].v === null || c[idx].v === undefined) return '';
            return c[idx].v.toString().trim();
        };

        const idNum = parseInt(getVal(0), 10) || (index + 1);
        const tituloBruto = getVal(1);
        if (!tituloBruto) return;

        const titulo = decodificarMojibake(tituloBruto);
        const tipo = decodificarMojibake(getVal(2));
        const categoria = decodificarMojibake(getVal(3));

        const rawLat = parseFloat(getVal(4).replace(',', '.'));
        const rawLng = parseFloat(getVal(5).replace(',', '.'));
        const lat = normalizarCoordenada(rawLat, true);
        const lng = normalizarCoordenada(rawLng, false);

        const descricao = decodificarMojibake(getVal(6));
        const rawTags = getVal(7);
        const rawImagem = getVal(8);
        const observacao = decodificarMojibake(getVal(9));

        const tags = rawTags
            ? rawTags.split(',').map(t => decodificarMojibake(t.trim())).filter(Boolean)
            : [];

        const imagem = processarImagensPoi(rawImagem);

        const poiBruto = {
            id: idNum,
            titulo,
            tipo: tipo || null,
            categoria: categoria || '',
            lat,
            lng,
            descricao,
            tags,
            imagem,
            observacao: observacao || null
        };

        if (typeof validarESanitizarPoi === 'function') {
            const res = validarESanitizarPoi(poiBruto, index + 1);
            if (res.poi) poisConvertidos.push(res.poi);
        } else {
            poisConvertidos.push(poiBruto);
        }
    });

    return poisConvertidos;
}

async function inicializarGoogleSheets() {
    const cacheLocal = localStorage.getItem('mca_recife_pois_cache');
    if (cacheLocal) {
        try {
            const poisEmCache = JSON.parse(cacheLocal);
            if (Array.isArray(poisEmCache) && poisEmCache.length > 0) {
                if (typeof store !== 'undefined' && store.setPois) {
                    store.setPois(poisEmCache);
                } else {
                    window.pois = poisEmCache;
                }
                if (typeof renderMarkers === 'function') renderMarkers(window.pois);
                if (typeof inicializarFiltros === 'function') inicializarFiltros();
            }
        } catch (e) {
            console.warn('Cache local corrompido, usando fallback estático:', e);
        }
    }

    if (!GOOGLE_SHEET_ID || GOOGLE_SHEET_ID.trim() === '') {
        if (typeof store !== 'undefined' && typeof pois !== 'undefined' && store.setPois) {
            store.setPois(pois);
            if (typeof inicializarFiltros === 'function') inicializarFiltros();
            if (typeof renderMarkers === 'function') renderMarkers(pois);
        }
        return;
    }

    try {
        const url = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=out:json&gid=${GOOGLE_SHEET_GID}`;
        const resposta = await fetch(url);
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

        const texto = await resposta.text();
        const novosPois = parseGVizParaPois(texto);

        if (novosPois && novosPois.length > 0) {
            if (typeof store !== 'undefined' && store.setPois) {
                store.setPois(novosPois);
            } else {
                window.pois = novosPois;
            }
            localStorage.setItem('mca_recife_pois_cache', JSON.stringify(window.pois));

            if (typeof renderMarkers === 'function') renderMarkers(window.pois);
            if (typeof inicializarFiltros === 'function') inicializarFiltros();

            if (typeof openedPoi !== 'undefined' && openedPoi) {
                const poiAtualizado = window.pois.find(p => p.id === openedPoi.id);
                if (poiAtualizado && typeof abrirDetalhesPoi === 'function') {
                    abrirDetalhesPoi(poiAtualizado);
                }
            } else if (typeof verificarDeepLink === 'function') {
                verificarDeepLink();
            }

            document.dispatchEvent(new CustomEvent('mca:dados-atualizados', { detail: { pois: window.pois } }));
        }
    } catch (err) {
        console.warn('Não foi possível conectar ao Google Sheets (modo offline ou erro):', err);
        if (typeof store !== 'undefined' && typeof pois !== 'undefined' && store.setPois) {
            store.setPois(pois);
            if (typeof inicializarFiltros === 'function') inicializarFiltros();
            if (typeof renderMarkers === 'function') renderMarkers(window.pois);
        }
    }
}
