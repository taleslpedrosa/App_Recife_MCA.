// Gerenciador de Estado Reativo e EventBus (Fonte Única da Verdade)
// Projeto: Recife: Museu a Céu Aberto (MCA)

class AppStore {
    constructor() {
        this.listeners = new Map();
        this.state = {
            pois: [],
            roteiros: typeof roteiros !== 'undefined' ? roteiros : {},
            openedPoi: null,
            filtros: {
                busca: '',
                categoria: null,
                tag: null,
                epoca: null
            },
            userLocation: null,
            isRouteMode: false,
            activeRouteId: null,
            idioma: localStorage.getItem('recife_mca_idioma') || 'pt',
            visitados: this.carregarVisitadosIniciais()
        };
    }

    carregarVisitadosIniciais() {
        try {
            const salvo = localStorage.getItem('recife_mca_passaporte');
            const parsed = salvo ? JSON.parse(salvo) : [];
            return Array.isArray(parsed) ? parsed.map(n => parseInt(n, 10)).filter(n => !isNaN(n)) : [];
        } catch (e) {
            console.warn('Erro ao carregar passaporte inicial:', e);
            return [];
        }
    }

    getState() {
        return this.state;
    }

    subscribe(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);

        return () => {
            const cbs = this.listeners.get(event);
            if (cbs) cbs.delete(callback);
        };
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => {
                try {
                    cb(data, this.state);
                } catch (err) {
                    console.error(`Erro ao executar ouvinte do evento '${event}':`, err);
                }
            });
        }
    }

    setPois(novosPois) {
        if (typeof validarESanitizarPoi === 'function') {
            this.state.pois = novosPois
                .map((p, idx) => {
                    const res = validarESanitizarPoi(p, idx + 1);
                    return res.poi;
                })
                .filter(Boolean);
        } else {
            this.state.pois = novosPois;
        }

        if (typeof window !== 'undefined') window.pois = this.state.pois;
        this.emit('pois:updated', this.state.pois);
    }

    setRoteiros(novosRoteiros) {
        if (!novosRoteiros || typeof novosRoteiros !== 'object') return;
        this.state.roteiros = novosRoteiros;
        if (typeof window !== 'undefined') window.roteiros = novosRoteiros;
        this.emit('routes:updated', novosRoteiros);
    }

    setOpenedPoi(poi) {
        this.state.openedPoi = poi;
        if (typeof window !== 'undefined') window.openedPoi = poi;
        this.emit('poi:selected', poi);
    }

    setFiltro(tipo, valor) {
        if (tipo === 'busca') this.state.filtros.busca = valor || '';
        if (tipo === 'categoria') this.state.filtros.categoria = valor;
        if (tipo === 'tag') this.state.filtros.tag = valor;
        if (tipo === 'epoca') this.state.filtros.epoca = valor;
        this.emit('filters:changed', this.state.filtros);
    }

    setUserLocation(latLng) {
        this.state.userLocation = latLng;
        if (typeof window !== 'undefined') window.userLatLng = latLng;
        this.emit('location:updated', latLng);
    }

    setRouteMode(ativo, routeId = null) {
        this.state.isRouteMode = ativo;
        this.state.activeRouteId = routeId;
        if (typeof window !== 'undefined') window.isRouteMode = ativo;
        this.emit('route:changed', { ativo, routeId });
    }

    setIdioma(lang) {
        this.state.idioma = lang;
        localStorage.setItem('recife_mca_idioma', lang);
        this.emit('language:changed', lang);
    }

    get carimbosVisitados() {
        return this.state.visitados;
    }

    toggleVisitado(poiId, forcarEstado = null) {
        const idNum = parseInt(poiId, 10);
        if (isNaN(idNum)) return false;
        const idx = this.state.visitados.indexOf(idNum);

        if (forcarEstado === true) {
            if (idx === -1) this.state.visitados.push(idNum);
        } else if (forcarEstado === false) {
            if (idx > -1) this.state.visitados.splice(idx, 1);
        } else {
            if (idx > -1) {
                this.state.visitados.splice(idx, 1);
            } else {
                this.state.visitados.push(idNum);
            }
        }

        try {
            localStorage.setItem('recife_mca_passaporte', JSON.stringify(this.state.visitados));
        } catch (e) {
            console.warn('Erro ao salvar no passaporte:', e);
        }

        const visitado = this.state.visitados.includes(idNum);
        this.emit('passport:updated', this.state.visitados);

        if (typeof syncManager !== 'undefined' && syncManager.isAutenticado()) {
            syncManager.sincronizarCarimboIndividual(idNum, visitado);
        }

        return visitado;
    }

    isVisitado(poiId) {
        return this.state.visitados.includes(parseInt(poiId, 10));
    }
}

const store = new AppStore();
