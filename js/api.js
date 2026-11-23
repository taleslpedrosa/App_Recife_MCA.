// Cliente de API e Camada de Abstração de Dados (Padrão Estrangulador & Local-First)
// Projeto: Recife: Museu a Céu Aberto (MCA)

class McaApiClient {
    constructor(config = {}) {
        const globalCfg = (typeof window !== 'undefined' && window.MCA_CONFIG) ? window.MCA_CONFIG : {};
        this.backendUrl = this.limparUrl(config.backendUrl || globalCfg.SUPABASE_URL || '');
        this.anonKey = config.anonKey || globalCfg.SUPABASE_ANON_KEY || '';
        this.timeoutMs = config.timeoutMs || 2500;
        this.storageKeyCache = 'mca_recife_pois_cache';
    }

    limparUrl(url) {
        if (!url || typeof url !== 'string') return '';
        let u = url.trim().replace(/\/+$/, '');
        u = u.replace(/\/rest\/v1\/?$/i, '');
        return u.replace(/\/+$/, '');
    }

    configurar(url, key) {
        if (url) this.backendUrl = this.limparUrl(url);
        if (key) this.anonKey = key.trim();
    }

    /**
     * Normaliza payload retornado do backend relacional/Supabase
     * para o schema padrão consumido pelo Leaflet, Store e UI
     */
    normalizarPoisBackend(listaBackend) {
        if (!Array.isArray(listaBackend)) return [];
        return listaBackend.map((item, idx) => {
            // Suporte a coordenadas diretas ou GeoJSON Point
            let lat = item.lat;
            let lng = item.lng;
            if (item.localizacao && Array.isArray(item.localizacao.coordinates)) {
                lng = item.localizacao.coordinates[0];
                lat = item.localizacao.coordinates[1];
            }

            // Suporte a fotos relacionais (poi_imagens) ou array direto
            let imagens = [];
            if (Array.isArray(item.poi_imagens) && item.poi_imagens.length > 0) {
                imagens = item.poi_imagens
                    .slice()
                    .sort((a, b) => (a.ordem || 1) - (b.ordem || 1))
                    .map(img => img.url)
                    .filter(Boolean);
            } else if (item.imagem) {
                imagens = Array.isArray(item.imagem) ? item.imagem : [item.imagem];
            }

            const tags = Array.isArray(item.tags)
                ? item.tags
                : (item.tags ? String(item.tags).split(',').map(t => t.trim()).filter(Boolean) : []);

            const poiNormalizado = {
                id: item.id || (idx + 1),
                titulo: item.titulo || item.titulo_pt || '',
                tipo: item.tipo || null,
                categoria: item.categoria || '',
                lat: typeof normalizarCoordenada === 'function' ? normalizarCoordenada(lat, true) : Number(lat),
                lng: typeof normalizarCoordenada === 'function' ? normalizarCoordenada(lng, false) : Number(lng),
                descricao: item.descricao || item.descricao_pt || '',
                tags: tags,
                imagem: imagens,
                observacao: item.observacao || null
            };

            if (typeof validarESanitizarPoi === 'function') {
                const res = validarESanitizarPoi(poiNormalizado, idx + 1);
                return res.poi || poiNormalizado;
            }
            return poiNormalizado;
        });
    }

    /**
     * Inicializa os dados com Fallback em 3 Níveis:
     * 1. Backend REST/Supabase (se configurado, responde em < 2.5s)
     * 2. Google Sheets via GViz (sheets.js) / Cache Local (localStorage)
     * 3. Acervo estático embutido (dados.js)
     */
    async inicializarDados() {
        // Nível 1: Tenta Backend Remoto se houver URL configurada
        if (this.backendUrl && this.backendUrl !== '') {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

                const endpoint = `${this.backendUrl}/rest/v1/pois?select=*,poi_imagens(*)&order=id.asc`;
                const headers = { 'Accept': 'application/json' };
                if (this.anonKey) {
                    headers['apikey'] = this.anonKey;
                    headers['Authorization'] = `Bearer ${this.anonKey}`;
                }

                const res = await fetch(endpoint, {
                    headers,
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (res.ok) {
                    const dadosBrutos = await res.json();
                    const novosPois = this.normalizarPoisBackend(dadosBrutos);
                    if (novosPois.length > 0) {
                        this.atualizarStoreECache(novosPois);
                        console.log(`[MCA API] ${novosPois.length} POIs carregados com sucesso via Backend.`);
                        return novosPois;
                    }
                }
            } catch (err) {
                console.warn('[MCA API] Falha ou timeout no Backend remoto. Recorrendo à camada de contingência:', err);
            }
        }

        // Nível 2: Sincronização Google Sheets (ou cache salvo anteriormente)
        if (typeof inicializarGoogleSheets === 'function') {
            await inicializarGoogleSheets();
            return window.pois || (typeof store !== 'undefined' ? store.pois : []);
        }

        // Nível 3: Segurança Estática Local (dados.js)
        if (typeof pois !== 'undefined' && Array.isArray(pois)) {
            this.atualizarStoreECache(pois);
            return pois;
        }

        return [];
    }

    atualizarStoreECache(listaPois) {
        if (!Array.isArray(listaPois) || listaPois.length === 0) return;
        if (typeof store !== 'undefined' && store.setPois) {
            store.setPois(listaPois);
        } else {
            window.pois = listaPois;
        }
        try {
            localStorage.setItem(this.storageKeyCache, JSON.stringify(listaPois));
        } catch (e) {
            console.warn('[MCA API] Falha ao persistir cache local:', e);
        }
        if (typeof renderMarkers === 'function') renderMarkers(listaPois);
        if (typeof inicializarFiltros === 'function') inicializarFiltros();
        document.dispatchEvent(new CustomEvent('mca:dados-atualizados', { detail: { pois: listaPois } }));
    }

    /**
     * Envia lote de eventos de telemetria para o backend em segundo plano
     */
    async enviarTelemetriaLote(eventos) {
        if (!this.backendUrl || !Array.isArray(eventos) || eventos.length === 0) return false;

        const endpoint = `${this.backendUrl}/rest/v1/telemetria_eventos`;
        const headers = {
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        };
        if (this.anonKey) {
            headers['apikey'] = this.anonKey;
            headers['Authorization'] = `Bearer ${this.anonKey}`;
        }

        const payload = JSON.stringify(eventos.map(e => ({
            tipo_evento: e.tipo,
            poi_id: e.payload?.poiId ? parseInt(e.payload.poiId, 10) : null,
            duracao_ms: e.payload?.duracaoMs || null,
            termo_busca: e.payload?.termo || null,
            perfil_visitante: e.perfilVisitante || 'anonimo',
            criado_em: e.timestamp || new Date().toISOString()
        })));

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: payload,
                keepalive: true
            });
            return res.ok || res.status === 201;
        } catch (e) {
            if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
                try {
                    const beaconUrl = `${endpoint}?apikey=${encodeURIComponent(this.anonKey)}`;
                    const blob = new Blob([payload], { type: 'text/plain' });
                    return navigator.sendBeacon(beaconUrl, blob);
                } catch (bErr) {
                    return false;
                }
            }
            return false;
        }
    }

    /**
     * Consulta as views de métricas agregadas da curadoria (PostgreSQL Views)
     */
    async obterMetricasCuradoria() {
        if (!this.backendUrl) return null;
        const headers = { 'Accept': 'application/json' };
        if (this.anonKey) {
            headers['apikey'] = this.anonKey;
            headers['Authorization'] = `Bearer ${this.anonKey}`;
        }

        try {
            const [resPois, resPerfis, resBuscas] = await Promise.all([
                fetch(`${this.backendUrl}/rest/v1/vw_metricas_por_poi?order=total_visualizacoes.desc,tempo_total_permanencia_segundos.desc&limit=15`, { headers }),
                fetch(`${this.backendUrl}/rest/v1/vw_perfil_visitantes`, { headers }),
                fetch(`${this.backendUrl}/rest/v1/vw_buscas_sem_resultado?limit=10`, { headers })
            ]);

            const rankingPois = resPois.ok ? await resPois.json() : [];
            const perfilVisitantes = resPerfis.ok ? await resPerfis.json() : [];
            const buscasSemResultado = resBuscas.ok ? await resBuscas.json() : [];

            return {
                rankingPois,
                perfilVisitantes,
                buscasSemResultado
            };
        } catch (err) {
            console.warn('[MCA API] Erro ao buscar métricas da curadoria:', err);
            return null;
        }
    }
}

// Instância global singleton
const apiClient = new McaApiClient();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { McaApiClient, apiClient };
}
