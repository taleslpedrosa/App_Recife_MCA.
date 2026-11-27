// Orquestrador Principal da Aplicação (Bootstrap)
// Projeto: Recife: Museu a Céu Aberto (MCA)

function verificarDeepLink() {
    const urlParams = new URLSearchParams(window.location.search);
    let poiId = urlParams.get('poi');

    if (!poiId && window.location.hash) {
        const match = window.location.hash.match(/#poi[=-]?(\d+)/i);
        if (match) poiId = match[1];
    }

    if (!poiId) return;
    const lista = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pois !== 'undefined' ? pois : []);
    if (!lista || lista.length === 0) return;

    const idNum = parseInt(poiId, 10);
    const poiEncontrado = lista.find(p => p.id === idNum || String(p.id) === String(poiId));

    if (poiEncontrado && typeof abrirDetalhesPoi === 'function') {
        setTimeout(() => {
            abrirDetalhesPoi(poiEncontrado);
        }, 300);
    }
}

function vincularEventosInterface() {
    const clickMap = {
        toggleMenu: () => typeof toggleMenu === 'function' && toggleMenu(),
        limparRota: () => typeof limparRota === 'function' && limparRota(),
        solicitarPermissaoGps: (arg) => typeof solicitarPermissaoGps === 'function' && solicitarPermissaoGps(arg === 'true'),
        abrirModalPassaporte: () => typeof abrirModalPassaporte === 'function' && abrirModalPassaporte(),
        fecharModalPassaporte: () => typeof fecharModalPassaporte === 'function' && fecharModalPassaporte(),
        alternarSecaoMenu: (arg) => typeof alternarSecaoMenu === 'function' && alternarSecaoMenu(arg),
        ativarRota: (arg) => typeof ativarRota === 'function' && ativarRota(arg),
        alternarExpansao: (arg) => typeof alternarExpansao === 'function' && alternarExpansao(arg),
        mudarMapa: (arg) => typeof mudarMapa === 'function' && mudarMapa(arg),
        mudarIdioma: (arg) => typeof mudarIdioma === 'function' && mudarIdioma(arg),
        abrirModalAuth: () => typeof abrirModalAuth === 'function' && abrirModalAuth(),
        fecharModalAuth: () => typeof fecharModalAuth === 'function' && fecharModalAuth(),
        abrirDashboardCuradoria: () => typeof abrirDashboardCuradoria === 'function' && abrirDashboardCuradoria(),
        fecharDashboardCuradoria: () => typeof fecharDashboardCuradoria === 'function' && fecharDashboardCuradoria(),
        abrirSobre: () => typeof abrirSobre === 'function' && abrirSobre(),
        fecharSobre: () => typeof fecharSobre === 'function' && fecharSobre(),
        abrirModalPrivacidade: () => typeof abrirModalPrivacidade === 'function' && abrirModalPrivacidade(),
        fecharModalPrivacidade: () => typeof fecharModalPrivacidade === 'function' && fecharModalPrivacidade(),
        fecharCertificado: () => typeof fecharCertificado === 'function' && fecharCertificado(),
        compartilharCertificado: () => typeof compartilharCertificado === 'function' && compartilharCertificado(),
        baixarImagemCertificado: () => typeof baixarImagemCertificado === 'function' && baixarImagemCertificado(),
        fecharModalColaborar: () => typeof fecharModalColaborar === 'function' && fecharModalColaborar(),
        confirmarEnvioColaboracao: () => typeof confirmarEnvioColaboracao === 'function' && confirmarEnvioColaboracao(),
        enviarContribuicaoCuradoria: () => typeof enviarContribuicaoCuradoria === 'function' && enviarContribuicaoCuradoria(),
        iniciarLoginGoogle: () => typeof syncManager !== 'undefined' && syncManager.iniciarLoginGoogle(),
        enviarMagicLinkPwa: () => typeof enviarMagicLinkPwa === 'function' && enviarMagicLinkPwa(),
        validarCodigoOtpPwa: () => typeof validarCodigoOtpPwa === 'function' && validarCodigoOtpPwa(),
        fazerLogout: () => typeof syncManager !== 'undefined' && syncManager.fazerLogout(),
        limparDadosLocaisMvp: () => typeof limparDadosLocaisMvp === 'function' && limparDadosLocaisMvp(),
        alternarAbaCuradoria: (arg) => typeof DashboardModule !== 'undefined' && DashboardModule.alternarAbaCuradoria(arg),
        filtrarDashboard: (arg) => typeof filtrarDashboard === 'function' && filtrarDashboard(arg),
        exportarDadosAnonimosJSON: () => typeof DashboardModule !== 'undefined' && DashboardModule.exportarDadosAnonimosJSON(),
        salvarEdicaoPoiCms: () => typeof DashboardModule !== 'undefined' && DashboardModule.salvarEdicaoPoiCms(),
        enviarFotoStorageCms: () => typeof DashboardModule !== 'undefined' && DashboardModule.enviarFotoStorageCms(),
        alternarAudioGuia: () => typeof alternarAudioGuia === 'function' && alternarAudioGuia(),
        compartilharPoi: () => typeof compartilharPoi === 'function' && compartilharPoi(),
        fecharSheet: () => typeof fecharSheet === 'function' && fecharSheet(),
        abrirNoGoogleMaps: () => typeof abrirNoGoogleMaps === 'function' && abrirNoGoogleMaps(),
        tracarRotaAtePoi: () => typeof tracarRotaAtePoi === 'function' && tracarRotaAtePoi(),
        alternarCarimboPassaporte: () => typeof alternarCarimboPassaporte === 'function' && alternarCarimboPassaporte(),
        limparNotaPoi: () => typeof limparNotaPoi === 'function' && limparNotaPoi(),
        salvarNotaPoi: () => typeof salvarNotaPoi === 'function' && salvarNotaPoi(),
        alternarLegendaMapa: () => {
            const box = document.getElementById('map-legend-panel');
            const btn = document.getElementById('btn-toggle-legend');
            if (box) {
                const oculto = box.classList.toggle('hidden');
                if (btn) btn.setAttribute('aria-expanded', oculto ? 'false' : 'true');
            }
        }
    };

    document.addEventListener('click', (e) => {
        const target = e.target && e.target.closest ? e.target.closest('[data-click]') : null;
        if (!target) return;
        const acao = target.getAttribute('data-click');
        const arg = target.getAttribute('data-arg');
        if (acao && clickMap[acao]) clickMap[acao](arg, target);
    });

    document.addEventListener('input', (e) => {
        const target = e.target;
        if (!target || !target.getAttribute) return;
        const acao = target.getAttribute('data-input');
        if (acao === 'filtrarGeralComDebounce' && typeof filtrarGeralComDebounce === 'function') {
            filtrarGeralComDebounce();
        }
    });

    document.addEventListener('change', (e) => {
        const target = e.target;
        if (!target || !target.getAttribute) return;
        const acao = target.getAttribute('data-change');
        if (acao === 'cmsFiltroStatus' && typeof DashboardModule !== 'undefined') {
            DashboardModule.carregarColaboracoesCms(target.value);
        } else if (acao === 'cmsSelecionarPoi' && typeof DashboardModule !== 'undefined') {
            DashboardModule.selecionarPoiCms(target.value);
        } else if (acao === 'toggleOptOutTelemetria' && typeof alternarOptOutTelemetria === 'function') {
            alternarOptOutTelemetria(target.checked);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    vincularEventosInterface();
    const menu = document.getElementById('side-menu');
    if (menu) menu.inert = !menu.classList.contains('is-open');
    // 1. Inicializa o Mapa Leaflet
    if (typeof initMap === 'function') {
        initMap();
    }

    // 2. Renderiza imediatamente os POIs locais (Zero Breakage Offline-First)
    if (typeof store !== 'undefined' && typeof pois !== 'undefined' && store.setPois) {
        store.setPois(pois);
        if (typeof renderMarkers === 'function') {
            renderMarkers(window.pois);
        }
    }

    // 3. Inicializa filtros, idioma e passaporte
    if (typeof inicializarFiltros === 'function') {
        inicializarFiltros();
    }
    if (typeof atualizarInterfacePassaporte === 'function') {
        atualizarInterfacePassaporte();
    }
    if (typeof mudarIdioma === 'function' && typeof idiomaAtual !== 'undefined') {
        mudarIdioma(idiomaAtual);
    }

    // Ouvinte reativo para atualizações remotas
    document.addEventListener('mca:dados-atualizados', () => {
        if (typeof atualizarInterfacePassaporte === 'function') {
            atualizarInterfacePassaporte();
        }
    });

    // 4. Gestos touch do bottom sheet e Deep Link
    if (typeof inicializarGestosBottomSheet === 'function') {
        inicializarGestosBottomSheet();
    }
    verificarDeepLink();

    // 5. Processa sessão OAuth/Magic Link após carregamento completo de store e apiClient
    if (typeof syncManager !== 'undefined' && typeof syncManager.processarRetornoAuth === 'function') {
        syncManager.processarRetornoAuth();
    }

    // Fallback de curadoria apenas para servidor dev local explícito (sem quebrar hosts estáticos)
    const isDevLocal = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
    if (isDevLocal && (typeof syncManager === 'undefined' || !syncManager.isCurador())) {
        fetch('/api/curadoria', { credentials: 'same-origin' })
            .then(res => {
                if (!res.ok) return null;
                return res.json();
            })
            .then(data => {
                if (data && data.role === 'developer') {
                    const acesso = document.getElementById('acesso-curadoria');
                    if (acesso) acesso.classList.remove('hidden');
                }
            })
            .catch(() => {});
    }

    // 6. Carrega acervo remoto (Supabase -> Google Sheets -> dados.js)
    if (typeof apiClient !== 'undefined' && typeof apiClient.inicializarDados === 'function') {
        apiClient.inicializarDados();
    } else if (typeof inicializarGoogleSheets === 'function') {
        inicializarGoogleSheets();
    }

    // 7. Reenvia colaborações pendentes salvas offline ao recuperar conexão
    if (typeof NotesModule !== 'undefined' && typeof NotesModule.sincronizarFilaOffline === 'function') {
        NotesModule.sincronizarFilaOffline();
        window.addEventListener('online', () => NotesModule.sincronizarFilaOffline());
    }

    // 8. Inicializa monitoramento GPS (respeitando estado de permissão)
    if (typeof iniciarGeolocalizacao === 'function') {
        iniciarGeolocalizacao();
    }

    // 9. Registro do PWA Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => {
                    console.log('PWA Service Worker ativo:', reg.scope);
                })
                .catch(err => {
                    console.warn('Falha ao registrar Service Worker:', err);
                });
        });
    }
});
