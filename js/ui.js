// Coordenador Central de Interface (Filtros, Pesquisa e Bottom Sheet)
// Submódulos especializados em js/ui/*.js gerenciam diretamente suas exportações globais

let openedPoi = null;
let catSelecionada = null;
let epocaSelecionada = null;
let idiomaAtual = localStorage.getItem('recife_mca_idioma') || 'pt';
const estadoExpansao = { cats: false };
const estadoSecoesMenu = { roteiros: false, epocas: false };
let searchDebounceTimeout = null;
const cachePesquisaPoi = new WeakMap();

// =========================================================================
// 1. UTILITÁRIOS DE TEXTO & PESQUISA
// =========================================================================

function normalizarTexto(txt) {
    if (!txt) return '';
    return txt.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

function obterListaPois() {
    if (typeof store !== 'undefined' && Array.isArray(store.state.pois) && store.state.pois.length > 0) {
        return store.state.pois;
    }
    return typeof pois !== 'undefined' ? pois : [];
}

function obterDadosPesquisaPoi(poi) {
    let dados = cachePesquisaPoi.get(poi);
    if (!dados) {
        dados = {
            titulo: normalizarTexto(poi.titulo),
            descricao: normalizarTexto(poi.descricao),
            categoria: normalizarTexto(poi.categoria),
            tags: Array.isArray(poi.tags) ? poi.tags.map(normalizarTexto).join(' ') : ''
        };
        cachePesquisaPoi.set(poi, dados);
    }
    return dados;
}

function textoPoiLocalizado(poi, campo) {
    const lang = typeof i18n !== 'undefined' ? i18n.getIdioma() : (typeof idiomaAtual !== 'undefined' ? idiomaAtual : 'pt');
    if (lang !== 'pt') {
        const localizado = poi[`${campo}_${lang}`];
        if (typeof localizado === 'string' && localizado.trim()) return localizado;
    }
    return poi[campo] || '';
}

// =========================================================================
// 2. CONTROLE DO MENU LATERAL & NAVEGAÇÃO
// =========================================================================

function toggleMenu() {
    const menu = document.getElementById('side-menu');
    const backdrop = document.getElementById('menu-backdrop');
    if (!menu || !backdrop) return;

    const aberto = menu.classList.contains('is-open');
    if (aberto) {
        menu.classList.remove('is-open');
        menu.setAttribute('aria-hidden', 'true');
        menu.inert = true;
        backdrop.classList.add('hidden');
    } else {
        menu.classList.add('is-open');
        menu.setAttribute('aria-hidden', 'false');
        menu.inert = false;
        backdrop.classList.remove('hidden');
    }
}

function alternarSecaoMenu(secao) {
    const painel = document.getElementById(`painel-${secao}`);
    const botao = document.querySelector(`[aria-controls="painel-${secao}"]`);
    const icone = document.getElementById(`icone-${secao}`);
    if (!painel || !botao) return;

    estadoSecoesMenu[secao] = !estadoSecoesMenu[secao];
    painel.classList.toggle('hidden', !estadoSecoesMenu[secao]);
    botao.setAttribute('aria-expanded', String(estadoSecoesMenu[secao]));
    if (icone) icone.innerText = estadoSecoesMenu[secao] ? 'expand_less' : 'expand_more';
}

function alternarExpansao(tipo) {
    if (tipo !== 'cats') return;
    const elLista = document.getElementById('lista-categorias');
    const elTxt = document.getElementById('txt-toggle-cats');
    const elIco = document.getElementById('ico-toggle-cats');
    if (!elLista || !elTxt || !elIco) return;

    estadoExpansao.cats = !estadoExpansao.cats;
    if (estadoExpansao.cats) {
        elLista.style.maxHeight = '1000px';
        elTxt.innerText = typeof i18n !== 'undefined' ? i18n.t('verMenos') : 'Menos';
        elIco.innerText = 'expand_less';
    } else {
        elLista.style.maxHeight = '80px';
        elTxt.innerText = typeof i18n !== 'undefined' ? i18n.t('verMais') : 'Ver mais';
        elIco.innerText = 'expand_more';
    }
}

function atualizarContador(quantidade) {
    const contador = document.getElementById('contador-resultados');
    if (!contador) return;
    contador.innerHTML = '';

    const ponto = document.createElement('span');
    ponto.className = 'w-1.5 h-1.5 rounded-full bg-carmim shrink-0';
    ponto.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    if (typeof isRouteMode !== 'undefined' && isRouteMode) {
        const rotLabel = typeof i18n !== 'undefined' ? i18n.t('pontosNoRoteiro') : 'pontos';
        label.textContent = `Roteiro · ${quantidade} ${rotLabel}`;
        contador.className = "fixed top-[72px] left-4 z-[1000] h-8 px-3 rounded-lg bg-carmim-soft border border-carmim/25 text-carmim font-mono text-xs tabular-nums flex items-center gap-2 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 ease-editorial";
    } else {
        const texto = quantidade === 1 ? 'local' : 'locais';
        label.textContent = `${quantidade} ${texto}`;
        contador.className = "fixed top-[72px] left-4 z-[1000] h-8 px-3 rounded-lg bg-paper-card border border-ink/10 text-ink-secondary font-mono text-xs tabular-nums flex items-center gap-2 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 ease-editorial";
    }

    contador.appendChild(ponto);
    contador.appendChild(label);
}

// =========================================================================
// 3. FILTROS, CATEGORIAS E LINHA DO TEMPO (SÉCULOS)
// =========================================================================

function inicializarFiltros() {
    const divCats = document.getElementById('lista-categorias');
    const listaPois = obterListaPois();
    if (!divCats || listaPois.length === 0) return;

    const mapaCategorias = new Map();

    listaPois.forEach(p => {
        if (p.categoria && typeof p.categoria === 'string') {
            const catLimpa = p.categoria.trim();
            if (catLimpa !== '') {
                const chaveNorm = normalizarTexto(catLimpa);
                if (!mapaCategorias.has(chaveNorm) || catLimpa.includes('í') || catLimpa.includes('é') || catLimpa.includes('ã')) {
                    mapaCategorias.set(chaveNorm, catLimpa);
                }
            }
        }
    });

    divCats.innerHTML = '';
    const btnTodasCat = document.createElement('button');
    btnTodasCat.setAttribute('data-val', 'TODAS_CATS');
    btnTodasCat.className = 'btn-cat h-9 px-3 rounded-md bg-ink text-paper-card text-xs font-medium transition-colors duration-150';
    btnTodasCat.textContent = typeof i18n !== 'undefined' ? i18n.t('todas') : 'Todas';
    btnTodasCat.addEventListener('click', () => clicarCategoria(null));
    divCats.appendChild(btnTodasCat);

    mapaCategorias.forEach((catExibicao) => {
        const btn = document.createElement('button');
        btn.setAttribute('data-val', catExibicao);
        btn.className = 'btn-cat h-9 px-3 rounded-md bg-paper-raised text-ink-secondary hover:bg-paper-hover border border-ink/10 text-xs font-normal transition-colors duration-150';
        btn.textContent = catExibicao;
        btn.addEventListener('click', () => clicarCategoria(catExibicao));
        divCats.appendChild(btn);
    });

    inicializarFiltroSeculos();
}

function clicarCategoria(valor) {
    catSelecionada = valor;
    atualizarCoresBotoes();
    filtrarGeral();
}

function atualizarCoresBotoes() {
    document.querySelectorAll('.btn-cat').forEach(b => {
        const ativa = b.getAttribute('data-val') === (catSelecionada || 'TODAS_CATS');
        b.className = ativa
            ? "btn-cat h-9 px-3 rounded-md bg-ink text-paper-card text-xs font-medium transition-colors duration-150"
            : "btn-cat h-9 px-3 rounded-md bg-paper-raised text-ink-secondary hover:bg-paper-hover border border-ink/10 text-xs font-normal transition-colors duration-150";
    });
}

function filtrarPorEpoca(epoca) {
    epocaSelecionada = epoca && epocaSelecionada !== epoca ? epoca : null;
    document.querySelectorAll('.btn-epoca').forEach(b => {
        const estaAtiva = b.getAttribute('data-epoca') === epocaSelecionada;
        b.className = estaAtiva
            ? "btn-epoca h-9 px-3 rounded-lg bg-carmim-soft border border-carmim/25 text-carmim text-xs font-medium transition-colors duration-150 text-left"
            : "btn-epoca h-9 px-3 rounded-lg bg-paper hover:bg-paper-raised border border-ink/10 text-ink-secondary text-xs font-normal transition-colors duration-150 text-left";
    });
    filtrarGeral();
}

function obterSeculoPoi(poi) {
    const fontes = [
        poi.ano, poi.data, poi.ano_inicio, poi.data_inicio,
        poi.titulo, poi.descricao, poi.tags ? poi.tags.join(' ') : ''
    ];
    const anos = [];
    fontes.forEach(fonte => {
        if (fonte === null || typeof fonte === 'undefined') return;
        String(fonte).match(/\b(1[0-9]{3}|20[0-9]{2})\b/g)?.forEach(a => anos.push(Number(a)));
    });
    if (!anos.length) return null;
    return Math.floor(Math.min(...anos) / 100) + 1;
}

function nomeSeculoRomanizado(seculo) {
    const valores = [
        [21, 'XXI'], [20, 'XX'], [19, 'XIX'], [18, 'XVIII'], [17, 'XVII'],
        [16, 'XVI'], [15, 'XV'], [14, 'XIV'], [13, 'XIII'], [12, 'XII'], [11, 'XI'], [10, 'X']
    ];
    return valores.find(([n]) => n === seculo)?.[1] || String(seculo);
}

function inicializarFiltroSeculos() {
    const container = document.getElementById('filtro-epoca-container');
    const listaPois = obterListaPois();
    if (!container || listaPois.length === 0) return;
    container.innerHTML = '';
    const existentes = new Map();
    listaPois.forEach(poi => {
        const seculo = obterSeculoPoi(poi);
        if (seculo) existentes.set(seculo, true);
    });
    [...existentes.keys()].sort((a, b) => a - b).forEach(seculo => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-epoca h-9 px-3 rounded-lg bg-paper hover:bg-paper-raised border border-ink/10 text-ink-secondary text-xs font-normal transition-colors duration-150 text-left';
        btn.dataset.epoca = `seculo-${seculo}`;
        btn.textContent = `Século ${nomeSeculoRomanizado(seculo)}`;
        btn.onclick = () => filtrarPorEpoca(`seculo-${seculo}`);
        container.appendChild(btn);
    });
}

function filtrarGeralComDebounce() {
    if (searchDebounceTimeout) clearTimeout(searchDebounceTimeout);
    searchDebounceTimeout = setTimeout(() => {
        filtrarGeral();
    }, 200);
}

function filtrarGeral(bypassRoute = false) {
    if (typeof isRouteMode !== 'undefined' && isRouteMode && !bypassRoute) {
        if (typeof limparRota === 'function') limparRota();
    }

    const inputPesquisa = document.getElementById('input-pesquisa');
    const txtBusca = inputPesquisa ? normalizarTexto(inputPesquisa.value) : '';

    const listaPois = obterListaPois();
    const filtrados = listaPois.filter(p => {
        const dadosPesquisa = obterDadosPesquisaPoi(p);
        const okTexto = !txtBusca || dadosPesquisa.titulo.includes(txtBusca) || dadosPesquisa.descricao.includes(txtBusca);

        const catNorm = dadosPesquisa.categoria;
        const catSelNorm = normalizarTexto(catSelecionada);
        const okCat = !catSelecionada || (catNorm !== '' && catNorm === catSelNorm);

        let okEpoca = true;
        if (epocaSelecionada && epocaSelecionada.startsWith('seculo-')) {
            const seculoPoi = obterSeculoPoi(p);
            okEpoca = seculoPoi === Number(epocaSelecionada.replace('seculo-', ''));
        }

        return okTexto && okCat && okEpoca;
    });

    if (typeof renderMarkers === 'function') {
        renderMarkers(filtrados);
    }

    if (typeof telemetry !== 'undefined' && txtBusca) {
        telemetry.registrarBusca(txtBusca, filtrados.length);
    }
}

// =========================================================================
// 4. BOTTOM SHEET: DETALHES DO PONTO DE INTERESSE
// =========================================================================

function abrirDetalhesPoi(poi) {
    openedPoi = poi;
    if (typeof store !== 'undefined' && store.setOpenedPoi) {
        store.setOpenedPoi(poi);
    }
    if (typeof AudioGuideModule !== 'undefined' && AudioGuideModule.parar) {
        AudioGuideModule.parar();
    }
    if (typeof telemetry !== 'undefined') {
        telemetry.registrarVisualizacaoPoi(poi.id);
        telemetry.iniciarDwellTime(poi.id);
    }

    const tituloEl = document.getElementById('poi-titulo');
    const descEl = document.getElementById('poi-desc');
    if (tituloEl) tituloEl.innerText = textoPoiLocalizado(poi, 'titulo') || 'Sem título';
    if (descEl) descEl.innerText = textoPoiLocalizado(poi, 'descricao') || 'Descrição detalhada em elaboração pelo acervo.';

    // Renderiza Galeria/Carrossel via CarouselModule
    const containerImg = document.getElementById('img-atual');
    if (containerImg && typeof CarouselModule !== 'undefined') {
        CarouselModule.renderizar(containerImg, poi);
    }

    // Badge de Categoria
    const catBadge = document.getElementById('poi-categoria-badge');
    if (catBadge) {
        if (poi.categoria && typeof poi.categoria === 'string' && poi.categoria.trim() !== '') {
            catBadge.innerText = poi.categoria;
            catBadge.classList.remove('hidden');
        } else {
            catBadge.classList.add('hidden');
        }
    }

    // Bloco de Circuitos Relacionados ao POI
    const circuitoBadge = document.getElementById('poi-circuitos-rel');
    if (circuitoBadge) {
        const roteirosAtivos = (typeof store !== 'undefined' && store.state?.roteiros && Object.keys(store.state.roteiros).length > 0)
            ? store.state.roteiros
            : (typeof roteiros !== 'undefined' ? roteiros : {});
        const relacionados = Object.entries(roteirosAtivos)
            .filter(([, r]) => Array.isArray(r.routeIds) && r.routeIds.includes(poi.id));

        if (relacionados.length > 0) {
            circuitoBadge.innerHTML = '';
            relacionados.forEach(([slug, r]) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'h-7 px-2.5 rounded-md bg-paper-raised hover:bg-paper-hover border border-ink/10 text-[11px] font-medium text-ink-secondary flex items-center gap-1 transition-colors duration-150';
                btn.onclick = () => ativarRota(slug);
                btn.textContent = `Circuito: ${r.name}`;
                circuitoBadge.appendChild(btn);
            });
            circuitoBadge.classList.remove('hidden');
        } else {
            circuitoBadge.classList.add('hidden');
        }
    }

    // Bloco de Notas / Observações
    const blocoNotas = document.getElementById('poi-bloco-notas');
    const textoNotas = document.getElementById('poi-texto-notas');
    if (blocoNotas && textoNotas) {
        if (poi.observacao && typeof poi.observacao === 'string' && poi.observacao.trim() !== '') {
            textoNotas.innerText = poi.observacao;
            blocoNotas.classList.remove('hidden');
        } else {
            blocoNotas.classList.add('hidden');
        }
    }

    if (typeof atualizarDistanciaPoi === 'function') {
        atualizarDistanciaPoi();
    }
    if (typeof NotesModule !== 'undefined') {
        NotesModule.carregarNotaPoi(poi.id);
    }
    if (typeof PassportModule !== 'undefined') {
        PassportModule.atualizarEstadoBotaoCarimbo();
    }

    const pLng = poi.lng ?? 0;
    if (typeof map !== 'undefined' && map && poi.lat && pLng) {
        const isLandscapeMobile = typeof window !== 'undefined' && window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
        const offsetLat = isLandscapeMobile ? 0 : -0.0035;
        map.panTo(new L.LatLng(poi.lat + offsetLat, pLng), { animate: true, duration: 0.5 });
    }

    if (window.history && window.history.replaceState) {
        const urlParams = new URLSearchParams(window.location.search);
        urlParams.set('poi', poi.id);
        const novaUrl = `${window.location.pathname}?${urlParams.toString()}`;
        window.history.replaceState({ poiId: poi.id }, '', novaUrl);
    }

    const sheet = document.getElementById('bottom-sheet');
    if (sheet) sheet.classList.add('open');
}

function fecharSheet() {
    if (typeof AudioGuideModule !== 'undefined' && AudioGuideModule.parar) {
        AudioGuideModule.parar();
    }
    if (typeof telemetry !== 'undefined') telemetry.finalizarDwellTime();
    const sheet = document.getElementById('bottom-sheet');
    if (sheet) sheet.classList.remove('open');
    openedPoi = null;

    if (window.history && window.history.replaceState) {
        const urlParams = new URLSearchParams(window.location.search);
        urlParams.delete('poi');
        const novaUrl = urlParams.toString() ? `${window.location.pathname}?${urlParams.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', novaUrl);
    }
}

function compartilharPoi() {
    if (!openedPoi) return;

    const urlPoi = `${window.location.origin}${window.location.pathname}?poi=${openedPoi.id}`;
    const titulo = `${openedPoi.titulo} | Recife: Museu a Céu Aberto`;
    const texto = `Conheça ${openedPoi.titulo} no Recife: Museu a Céu Aberto:`;

    if (navigator.share) {
        navigator.share({ title: titulo, text: texto, url: urlPoi }).catch(err => {
            if (err.name !== 'AbortError') {
                console.warn('Erro ao compartilhar:', err);
            }
        });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlPoi).then(() => {
            alert(`Link copiado:\n\n${urlPoi}`);
        }).catch(() => {
            prompt('Copie o link abaixo:', urlPoi);
        });
    } else {
        prompt('Copie o link abaixo:', urlPoi);
    }
}

// =========================================================================
// 5. INTERNACIONALIZAÇÃO (I18N)
// =========================================================================

function mudarIdioma(lang) {
    idiomaAtual = lang;
    localStorage.setItem('recife_mca_idioma', lang);

    if (typeof i18n !== 'undefined' && i18n.setIdioma) {
        i18n.setIdioma(lang);
    }

    // Reavalia perfil automático ao mudar idioma (sinal implícito para turista internacional)
    if (typeof syncManager !== 'undefined' && typeof syncManager.inferirPerfilAutomatico === 'function') {
        syncManager.inferirPerfilAutomatico({ idioma: lang });
    }

    if (typeof AudioGuideModule !== 'undefined' && AudioGuideModule.estaTocando()) {
        AudioGuideModule.tocar();
    }
    if (typeof openedPoi !== 'undefined' && openedPoi && typeof abrirDetalhesPoi === 'function') {
        abrirDetalhesPoi(openedPoi);
    }
    document.querySelectorAll('.navbar-lang').forEach(btn => {
        const ativo = btn.id === `btn-lang-${lang}`;
        btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    });
}
