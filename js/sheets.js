// Sincronizador de Dados com Google Sheets (Fallback Secundário Offline-First)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const GOOGLE_SHEET_ID = '1Enf-dtzc1EF_B0BrCuiPlK2UyBGz4U7DR853O6p0qN0';
const GOOGLE_SHEET_GID = '0';

// Reutiliza os utilitários centralizados de js/schema.js mantendo aliases compatíveis
function sanitizarTexto(txt) {
    if (typeof sanitizarString === 'function') {
        return sanitizarString(txt);
    }
    if (!txt || typeof txt !== 'string') return '';
    return txt.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001F\u007F-\u009F]/g, '').trim();
}

function processarImagensPoi(campoImagem) {
    if (!campoImagem) return [];
    let lista = [];
    if (Array.isArray(campoImagem)) {
        lista = campoImagem;
    } else if (typeof campoImagem === 'string') {
        lista = campoImagem.split(',').map(s => s.trim()).filter(Boolean);
    }
    return lista.map(url => (typeof converterUrlGoogleDrive === 'function' ? converterUrlGoogleDrive(url) : url));
}

function decodificarTextoPlanilha(txt) {
    if (typeof decodificarMojibake === 'function') {
        return decodificarMojibake(txt);
    }
    return sanitizarTexto(txt);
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

        const titulo = decodificarTextoPlanilha(tituloBruto);
        const tipo = decodificarTextoPlanilha(getVal(2));
        const categoria = decodificarTextoPlanilha(getVal(3));

        const rawLat = parseFloat(getVal(4).replace(',', '.'));
        const rawLng = parseFloat(getVal(5).replace(',', '.'));
        const lat = typeof normalizarCoordenada === 'function' ? normalizarCoordenada(rawLat, true) : rawLat;
        const lng = typeof normalizarCoordenada === 'function' ? normalizarCoordenada(rawLng, false) : rawLng;

        const descricao = decodificarTextoPlanilha(getVal(6));
        const rawTags = getVal(7);
        const rawImagem = getVal(8);
        const observacao = decodificarTextoPlanilha(getVal(9));

        const tags = rawTags
            ? rawTags.split(',').map(t => decodificarTextoPlanilha(t.trim())).filter(Boolean)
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
