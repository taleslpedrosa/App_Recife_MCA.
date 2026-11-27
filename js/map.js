// Gerenciador do Mapa e Camadas Cartográficas
// Projeto: Recife: Museu a Céu Aberto (MCA)

let map = null;
let mapaAtivo = null;
let markersLayer = null;

const colecaoMapas = {
    voyager: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 19,
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors'
    }),
    classico: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 19,
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; USGS, OpenStreetMap contributors'
    }),
    altoContraste: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 19,
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors'
    })
};

colecaoMapas.turistico = colecaoMapas.voyager;

function initMap() {
    map = L.map('map', {
        center: [-8.0610, -34.8720],
        zoom: 15,
        zoomControl: false
    });

    map.on('error', (e) => {
        console.warn('Erro ao carregar camada cartográfica:', e);
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', metric: true, imperial: false }).addTo(map);

    mapaAtivo = colecaoMapas.voyager.addTo(map);
    map.getContainer().classList.remove('map-high-contrast');
    markersLayer = L.layerGroup().addTo(map);

    return map;
}

function mudarMapa(estilo) {
    if (!map || !colecaoMapas[estilo]) return;
    map.removeLayer(mapaAtivo);
    mapaAtivo = colecaoMapas[estilo];
    mapaAtivo.addTo(map);
    map.getContainer().classList.toggle('map-high-contrast', estilo === 'altoContraste');
    if (typeof toggleMenu === 'function') {
        toggleMenu();
    }
}

function renderMarkers(lista = pois, numRoteiro = false) {
    if (!markersLayer) return;
    markersLayer.clearLayers();

    const visitados = (typeof store !== 'undefined' && Array.isArray(store.carimbosVisitados))
        ? store.carimbosVisitados
        : [];

    lista.forEach((poi, index) => {
        const pLng = poi.lng;
        if (!poi.lat || !pLng) return;

        const jaVisitado = visitados.includes(poi.id);
        let markerHtml = '';
        let size = 18;
        let anchor = 9;

        if (numRoteiro) {
            size = 26;
            anchor = 13;
            const classeVisitado = jaVisitado ? 'is-visited' : '';
            markerHtml = `<div class="marker-number ${classeVisitado}" style="width: 26px; height: 26px;">${jaVisitado ? '✓' : (index + 1)}</div>`;
        } else {
            const classeVisitado = jaVisitado ? 'is-visited' : '';
            markerHtml = `<div class="custom-marker ${classeVisitado}" style="width: 18px; height: 18px;">${jaVisitado ? '<span aria-hidden="true">✓</span>' : ''}</div>`;
        }

        const icon = L.divIcon({
            className: 'clear-default',
            html: markerHtml,
            iconSize: [size, size],
            iconAnchor: [anchor, anchor]
        });

        const marker = L.marker([poi.lat, pLng], { icon });
        marker.on('click', () => {
            if (typeof abrirDetalhesPoi === 'function') {
                abrirDetalhesPoi(poi);
            }
        });
        markersLayer.addLayer(marker);
    });

    if (typeof atualizarContador === 'function') {
        atualizarContador(lista.length);
    }
}
