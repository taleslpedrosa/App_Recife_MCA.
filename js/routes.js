// Gerenciador de Roteiros, Permissões GPS e Roteamento Pedestre pelas Ruas (OSRM + Cache)
// Projeto: Recife: Museu a Céu Aberto (MCA)

let isRouteMode = false;
let activeCircuitSlug = null;
let currentPolyline = null;
let userConnectorPolyline = null;
let userLatLng = null;
let userMarker = null;
let rotaPoiAtiva = false;
let destinoPoiAtivo = null;
let gpsWatchId = null;
let ultimoGpsProcessado = 0;
let ultimaPosicaoRoteada = null;
let ultimoCalculoOsrmMs = 0;

function calcularHaversine(lat1, lon1, lat2, lon2) {
    const R = 6371e3;
    const p1 = lat1 * Math.PI / 180;
    const p2 = lat2 * Math.PI / 180;
    const dp = (lat2 - lat1) * Math.PI / 180;
    const dl = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function atualizarBotaoGpsUI(estado) {
    const btn = document.getElementById('btn-minha-localizacao');
    const ico = document.getElementById('ico-minha-localizacao');
    const txt = document.getElementById('txt-minha-localizacao');
    if (!btn) return;

    if (estado === 'ativo') {
        btn.className = "fixed bottom-28 right-4 z-[1000] h-10 px-3 rounded-lg bg-paper-card border border-carmim/30 text-carmim text-xs font-medium shadow-[0_1px_2px_rgba(31,27,22,0.08)] flex items-center gap-1.5 transition-colors duration-150";
        if (ico) ico.innerText = 'my_location';
        if (txt) txt.innerText = 'GPS ativo';
    } else if (estado === 'negado') {
        btn.className = "fixed bottom-28 right-4 z-[1000] h-10 px-3 rounded-lg bg-terracotta-soft border border-terracotta/30 text-terracotta text-xs font-medium shadow-[0_1px_2px_rgba(31,27,22,0.08)] flex items-center gap-1.5 transition-colors duration-150";
        if (ico) ico.innerText = 'location_disabled';
        if (txt) txt.innerText = 'Permitir GPS';
    } else if (estado === 'buscando') {
        btn.className = "fixed bottom-28 right-4 z-[1000] h-10 px-3 rounded-lg bg-paper-card border border-ink/15 text-ink-secondary text-xs font-medium shadow-[0_1px_2px_rgba(31,27,22,0.08)] flex items-center gap-1.5 transition-colors duration-150";
        if (ico) ico.innerText = 'location_searching';
        if (txt) txt.innerText = 'Buscando GPS';
    } else {
        btn.className = "fixed bottom-28 right-4 z-[1000] h-10 px-3 rounded-lg bg-paper-card hover:bg-paper-raised border border-ink/15 text-ink text-xs font-medium shadow-[0_1px_2px_rgba(31,27,22,0.08)] flex items-center gap-1.5 transition-colors duration-150";
        if (ico) ico.innerText = 'my_location';
        if (txt) txt.innerText = 'Ativar GPS';
    }
}

function atualizarMarcadorUsuario(lat, lng, centralizar = false) {
    userLatLng = [lat, lng];
    if (typeof store !== 'undefined' && store.setUserLocation) {
        store.setUserLocation(userLatLng);
    }

    if (typeof syncManager !== 'undefined' && typeof syncManager.inferirPerfilAutomatico === 'function') {
        syncManager.inferirPerfilAutomatico({ lat, lng });
    }

    if (!userMarker && map && typeof L !== 'undefined') {
        const userIcon = L.divIcon({
            className: 'clear-default',
            html: '<div class="user-gps-marker"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        userMarker = L.marker(userLatLng, { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
    } else if (userMarker) {
        userMarker.setLatLng(userLatLng);
    }

    if (centralizar && map) {
        map.panTo(userLatLng, { animate: true, duration: 0.45 });
    }
    atualizarBotaoGpsUI('ativo');
}

function iniciarGeolocalizacao(altaPrecisao = false) {
    if (!('geolocation' in navigator)) {
        const distEl = document.getElementById('distancia-valor');
        if (distEl) distEl.innerText = 'GPS não suportado';
        atualizarBotaoGpsUI('negado');
        return;
    }

    if (gpsWatchId !== null) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
    }

    if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' }).then((status) => {
            if (status.state === 'denied') {
                atualizarBotaoGpsUI('negado');
            } else if (status.state === 'prompt') {
                atualizarBotaoGpsUI('prompt');
            }
        }).catch(() => {});
    }

    gpsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
            const precisaoNecessaria = rotaPoiAtiva || isRouteMode;
            const intervalo = precisaoNecessaria ? 4000 : 10000;
            const agora = Date.now();
            if (agora - ultimoGpsProcessado < intervalo) return;
            ultimoGpsProcessado = agora;

            atualizarMarcadorUsuario(pos.coords.latitude, pos.coords.longitude, false);
            atualizarDistanciaPoi();

            if (rotaPoiAtiva && destinoPoiAtivo) {
                atualizarRotaEmMovimento();
            } else if (isRouteMode && activeCircuitSlug) {
                atualizarConexaoCircuitoUsuario();
            }
        },
        (err) => {
            console.warn('[MCA GPS] Indisponível ou permissão negada:', err);
            const distEl = document.getElementById('distancia-valor');
            if (distEl) distEl.innerText = 'GPS indisponível';
            atualizarBotaoGpsUI(err && err.code === 1 ? 'negado' : 'prompt');
        },
        {
            enableHighAccuracy: Boolean(altaPrecisao || rotaPoiAtiva || isRouteMode),
            maximumAge: 15000,
            timeout: 12000
        }
    );
}

function solicitarPermissaoGps(centralizarAoObter = true) {
    if (!('geolocation' in navigator)) {
        alert('Seu navegador não suporta geolocalização.');
        return Promise.resolve(false);
    }

    atualizarBotaoGpsUI('buscando');

    return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                atualizarMarcadorUsuario(pos.coords.latitude, pos.coords.longitude, centralizarAoObter);
                atualizarDistanciaPoi();
                iniciarGeolocalizacao(true);
                resolve(true);
            },
            (err) => {
                console.warn('[MCA GPS] Erro ao solicitar localização:', err);
                atualizarBotaoGpsUI(err.code === 1 ? 'negado' : 'prompt');
                if (err.code === 1) {
                    alert('Ative a permissão de localização nas configurações do navegador para usar o GPS e o traçado pelas ruas.');
                }
                resolve(false);
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 12000
            }
        );
    });
}

if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => {
        if (gpsWatchId !== null && 'geolocation' in navigator) {
            navigator.geolocation.clearWatch(gpsWatchId);
            gpsWatchId = null;
        }
    });
}

function atualizarDistanciaPoi() {
    if (typeof openedPoi === 'undefined' || !openedPoi) return;
    const distSpan = document.getElementById('distancia-valor');
    const badgeProximidade = document.getElementById('poi-proximidade-badge');
    if (!distSpan) return;

    if (!userLatLng) {
        distSpan.innerText = 'Ativar GPS para distância';
        if (badgeProximidade) badgeProximidade.classList.add('hidden');
        return;
    }

    const pLng = openedPoi.lng;
    if (!openedPoi.lat || !pLng || isNaN(openedPoi.lat) || isNaN(pLng)) {
        distSpan.innerText = 'Localização pendente';
        if (badgeProximidade) badgeProximidade.classList.add('hidden');
        return;
    }

    const distMeters = calcularHaversine(userLatLng[0], userLatLng[1], openedPoi.lat, pLng);
    if (isNaN(distMeters)) {
        distSpan.innerText = 'Distância indisponível';
        if (badgeProximidade) badgeProximidade.classList.add('hidden');
        return;
    }

    if (distMeters < 1000) {
        distSpan.innerText = `${Math.round(distMeters)} metros`;
    } else {
        distSpan.innerText = `${(distMeters / 1000).toFixed(2)} km`;
    }

    if (badgeProximidade) {
        if (distMeters <= 75) {
            badgeProximidade.classList.remove('hidden');
            if (typeof telemetry !== 'undefined') telemetry.iniciarDwellTime(openedPoi.id);
        } else {
            badgeProximidade.classList.add('hidden');
            if (typeof telemetry !== 'undefined') telemetry.finalizarDwellTime();
        }
    }
}

/**
 * Consulta OSRM Foot Profile para obter geometria pedestre seguindo o traçado real das ruas
 */
async function buscarRotaPedestreOsrm(pontosLatLng) {
    if (!Array.isArray(pontosLatLng) || pontosLatLng.length < 2) return null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

    // Arredonda a 4 casas decimais (~11 m) para minimização de posição enviada ao OSRM
    const coordsStr = pontosLatLng.map(([lat, lng]) => `${Number(lng).toFixed(4)},${Number(lat).toFixed(4)}`).join(';');
    const url = `https://router.project-osrm.org/route/v1/foot/${coordsStr}?overview=full&geometries=geojson`;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) return null;
        const data = await res.json();
        const rota = data.routes && data.routes[0];
        if (!rota || !rota.geometry || !Array.isArray(rota.geometry.coordinates)) return null;

        const coordsLatLng = rota.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        return {
            coords: coordsLatLng,
            distanceMeters: Math.round(rota.distance || 0),
            durationMinutes: Math.max(1, Math.round((rota.duration || 0) / 60))
        };
    } catch (e) {
        console.warn('[MCA Rotas] OSRM indisponível no momento:', e.message || e);
        return null;
    }
}

function obterCircuitosDoPoi(poiId) {
    const mapaRoteiros = (typeof store !== 'undefined' && store.state?.roteiros && Object.keys(store.state.roteiros).length > 0)
        ? store.state.roteiros
        : (typeof roteiros !== 'undefined' ? roteiros : {});

    return Object.entries(mapaRoteiros)
        .filter(([, r]) => Array.isArray(r.routeIds) && r.routeIds.includes(Number(poiId)))
        .map(([slug, r]) => ({ slug, ...r }));
}

function limparCamadasRota() {
    if (currentPolyline && map) {
        map.removeLayer(currentPolyline);
        currentPolyline = null;
    }
    if (userConnectorPolyline && map) {
        map.removeLayer(userConnectorPolyline);
        userConnectorPolyline = null;
    }
}

function atualizarBannerRota(titulo, detalhe = '') {
    const banner = document.getElementById('rota-status-banner');
    const txtTitulo = document.getElementById('rota-status-titulo');
    const txtDetalhe = document.getElementById('rota-status-detalhe');
    if (!banner) return;

    if (!titulo) {
        banner.classList.add('hidden');
        return;
    }

    if (txtTitulo) txtTitulo.innerText = titulo;
    if (txtDetalhe) txtDetalhe.innerText = detalhe;
    banner.classList.remove('hidden');
}

async function atualizarConexaoCircuitoUsuario() {
    if (!userLatLng || !activeCircuitSlug || !map || typeof L === 'undefined') return;

    const mapaRoteiros = (typeof store !== 'undefined' && store.state?.roteiros) || (typeof roteiros !== 'undefined' ? roteiros : {});
    const rot = mapaRoteiros[activeCircuitSlug];
    const listaPois = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pois !== 'undefined' ? pois : []);
    if (!rot || !Array.isArray(rot.routeIds)) return;

    const visitados = (typeof store !== 'undefined' && Array.isArray(store.carimbosVisitados)) ? store.carimbosVisitados : [];
    const pontos = rot.routeIds.map(id => listaPois.find(p => p.id === id)).filter(Boolean);
    const proximo = pontos.find(p => !visitados.includes(p.id)) || pontos[0];
    if (!proximo) return;

    const agora = Date.now();
    const distUltima = ultimaPosicaoRoteada
        ? calcularHaversine(userLatLng[0], userLatLng[1], ultimaPosicaoRoteada[0], ultimaPosicaoRoteada[1])
        : Infinity;
    if (distUltima < 20 && agora - ultimoCalculoOsrmMs < 15000) return;

    ultimaPosicaoRoteada = userLatLng;
    ultimoCalculoOsrmMs = agora;

    const trechoRua = await buscarRotaPedestreOsrm([userLatLng, [proximo.lat, proximo.lng]]);
    if (!trechoRua) return;

    if (userConnectorPolyline) map.removeLayer(userConnectorPolyline);
    userConnectorPolyline = L.polyline(trechoRua.coords, {
        color: '#1f1b16',
        weight: 3.5,
        opacity: 0.85,
        dashArray: '6, 8',
        lineCap: 'round',
        lineJoin: 'round'
    }).addTo(map);

    const distTexto = trechoRua.distanceMeters < 1000
        ? `${trechoRua.distanceMeters} m pelas ruas`
        : `${(trechoRua.distanceMeters / 1000).toFixed(2)} km pelas ruas`;
    atualizarBannerRota(`Circuito: ${rot.name}`, `Próxima parada: ${proximo.titulo} (${distTexto}, ~${trechoRua.durationMinutes} min)`);
}

async function ativarRota(tipo) {
    limparCamadasRota();

    const mapaRoteiros = (typeof store !== 'undefined' && store.state?.roteiros && Object.keys(store.state.roteiros).length > 0)
        ? store.state.roteiros
        : (typeof roteiros !== 'undefined' ? roteiros : {});
    const roteiro = mapaRoteiros[tipo] || null;
    const listaPois = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pois !== 'undefined' ? pois : []);

    let pontosRota = [];
    if (roteiro && Array.isArray(roteiro.routeIds)) {
        pontosRota = roteiro.routeIds.map(id => listaPois.find(p => p.id === id)).filter(Boolean);
    }
    if (pontosRota.length === 0) return;

    isRouteMode = true;
    activeCircuitSlug = tipo;
    rotaPoiAtiva = false;
    destinoPoiAtivo = null;
    if (typeof store !== 'undefined' && store.setRouteMode) {
        store.setRouteMode(true, tipo);
    }

    if (typeof renderMarkers === 'function') {
        renderMarkers(pontosRota, true);
    }

    const corRota = (roteiro && roteiro.color) ? roteiro.color : '#881337';
    const latlngsParadas = pontosRota.map(p => [p.lat, p.lng]);
    const cacheKey = `recife_mca_rota_osrm_v1_${tipo}_${roteiro.routeIds.join('_')}`;

    let rotaVias = null;
    try {
        const emCache = localStorage.getItem(cacheKey);
        if (emCache) rotaVias = JSON.parse(emCache);
    } catch (e) {}

    if (!rotaVias) {
        rotaVias = await buscarRotaPedestreOsrm(latlngsParadas);
        if (rotaVias) {
            try {
                localStorage.setItem(cacheKey, JSON.stringify(rotaVias));
            } catch (e) {}
        }
    }

    if (map && typeof L !== 'undefined') {
        if (rotaVias && Array.isArray(rotaVias.coords) && rotaVias.coords.length > 1) {
            currentPolyline = L.polyline(rotaVias.coords, {
                color: corRota,
                weight: 4.5,
                opacity: 0.9,
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);
            map.fitBounds(currentPolyline.getBounds(), { padding: [48, 48] });
            const distKm = (rotaVias.distanceMeters / 1000).toFixed(2);
            atualizarBannerRota(`Circuito: ${roteiro.name}`, `${pontosRota.length} pontos · ${distKm} km pelas ruas (~${rotaVias.durationMinutes} min)`);
        } else {
            const bounds = L.latLngBounds(latlngsParadas);
            map.fitBounds(bounds, { padding: [48, 48] });
            atualizarBannerRota(`Circuito: ${roteiro.name}`, `${pontosRota.length} pontos (conecte à rede para traçar as ruas)`);
        }
    }

    const btnLimpar = document.getElementById('btn-limpar-rota');
    if (btnLimpar) btnLimpar.classList.remove('hidden');

    if (typeof toggleMenu === 'function' && document.getElementById('side-menu')?.classList.contains('is-open')) {
        toggleMenu();
    }

    if (userLatLng) {
        ultimaPosicaoRoteada = null;
        await atualizarConexaoCircuitoUsuario();
    } else {
        iniciarGeolocalizacao(true);
    }
}

function limparRota() {
    rotaPoiAtiva = false;
    destinoPoiAtivo = null;
    activeCircuitSlug = null;
    ultimaPosicaoRoteada = null;
    isRouteMode = false;

    limparCamadasRota();
    atualizarBannerRota(null);

    if (typeof store !== 'undefined' && store.setRouteMode) {
        store.setRouteMode(false, null);
    }

    const btnLimpar = document.getElementById('btn-limpar-rota');
    if (btnLimpar) btnLimpar.classList.add('hidden');

    if (typeof filtrarGeral === 'function') {
        filtrarGeral(true);
    }

    if (map) {
        map.setView([-8.0610, -34.8720], 15);
    }
}

async function atualizarRotaEmMovimento() {
    if (!rotaPoiAtiva || !destinoPoiAtivo || !userLatLng || !map) return;

    const agora = Date.now();
    const distMovida = ultimaPosicaoRoteada
        ? calcularHaversine(userLatLng[0], userLatLng[1], ultimaPosicaoRoteada[0], ultimaPosicaoRoteada[1])
        : Infinity;

    if (distMovida < 20 && agora - ultimoCalculoOsrmMs < 8000) return;

    ultimaPosicaoRoteada = userLatLng;
    ultimoCalculoOsrmMs = agora;

    const rotaRuas = await buscarRotaPedestreOsrm([
        userLatLng,
        [destinoPoiAtivo.lat, destinoPoiAtivo.lng]
    ]);

    const distEl = document.getElementById('distancia-valor');

    if (rotaRuas && rotaRuas.coords.length > 1) {
        if (currentPolyline) map.removeLayer(currentPolyline);
        currentPolyline = L.polyline(rotaRuas.coords, {
            color: '#881337',
            weight: 4.5,
            opacity: 0.92,
            lineCap: 'round',
            lineJoin: 'round'
        }).addTo(map);

        const distTexto = rotaRuas.distanceMeters < 1000
            ? `${rotaRuas.distanceMeters} m pelas ruas`
            : `${(rotaRuas.distanceMeters / 1000).toFixed(2)} km pelas ruas`;

        const circuitos = obterCircuitosDoPoi(destinoPoiAtivo.id);
        const prefixoCircuito = circuitos.length > 0 ? `Circuito ${circuitos[0].name} · ` : '';

        atualizarBannerRota(`Rota até ${destinoPoiAtivo.titulo}`, `${prefixoCircuito}${distTexto} (~${rotaRuas.durationMinutes} min a pé)`);
        if (distEl) distEl.innerText = distTexto;
    } else {
        const distDireta = calcularHaversine(userLatLng[0], userLatLng[1], destinoPoiAtivo.lat, destinoPoiAtivo.lng);
        const textoOffline = distDireta < 1000 ? `${Math.round(distDireta)} m (vias offline)` : `${(distDireta / 1000).toFixed(2)} km (vias offline)`;
        atualizarBannerRota(`Destino: ${destinoPoiAtivo.titulo}`, 'Sem sinal para traçado das ruas; aproxime-se usando o mapa');
        if (distEl) distEl.innerText = textoOffline;
    }
}

async function tracarRotaAtePoi() {
    if (typeof openedPoi === 'undefined' || !openedPoi) return;
    const alvo = openedPoi;

    if (!userLatLng) {
        const obteve = await solicitarPermissaoGps(false);
        if (!obteve || !userLatLng) return;
    }

    if (!alvo.lat || !alvo.lng) {
        const distEl = document.getElementById('distancia-valor');
        if (distEl) distEl.innerText = 'Destino indisponível';
        return;
    }

    const circuitosRelacionados = obterCircuitosDoPoi(alvo.id);
    limparCamadasRota();

    // Se o monumento pertence a um circuito e o visitante já está em roteiro, preserva contexto
    if (circuitosRelacionados.length > 0 && isRouteMode && activeCircuitSlug === circuitosRelacionados[0].slug) {
        rotaPoiAtiva = true;
        destinoPoiAtivo = alvo;
    } else {
        isRouteMode = false;
        activeCircuitSlug = circuitosRelacionados.length > 0 ? circuitosRelacionados[0].slug : null;
        rotaPoiAtiva = true;
        destinoPoiAtivo = alvo;
    }

    ultimaPosicaoRoteada = null;
    iniciarGeolocalizacao(true);

    const btnLimpar = document.getElementById('btn-limpar-rota');
    if (btnLimpar) btnLimpar.classList.remove('hidden');

    if (typeof fecharSheet === 'function') {
        fecharSheet();
    }

    await atualizarRotaEmMovimento();

    if (currentPolyline && map) {
        map.fitBounds(currentPolyline.getBounds(), { padding: [48, 48] });
    } else if (map) {
        map.fitBounds(L.latLngBounds([userLatLng, [alvo.lat, alvo.lng]]), { padding: [48, 48] });
    }
}

function abrirNoGoogleMaps() {
    if (typeof openedPoi === 'undefined' || !openedPoi) return;
    const pLng = openedPoi.lng;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${openedPoi.lat},${pLng}&travelmode=walking`;
    window.open(url, '_blank', 'noopener,noreferrer');
}
