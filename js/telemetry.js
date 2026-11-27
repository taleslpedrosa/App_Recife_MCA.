// Motor de Telemetria e Métricas de Uso Cultural (Privacy-First & Offline-First)
// Registra volume de acessos, tempo de permanência (Dwell Time) e hábitos de visitação

class TelemetryEngine {
    constructor() {
        this.storageKey = 'recife_mca_telemetria_v1';
        this.optOutStorageKey = 'recife_mca_optout_telemetria';
        this.activeDwell = null; // { poiId, startTime }
        this.dados = this.carregarDados();
        this.saveTimeout = null;
        this.isEnviandoFila = false;

        if (typeof window !== 'undefined') {
            window.addEventListener('pagehide', () => {
                this.finalizarDwellTime();
                this.salvarDados(true);
                this.descarregarFila();
            }, { once: true });

            window.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') {
                    this.finalizarDwellTime();
                    this.salvarDados(true);
                    this.descarregarFila();
                }
            });

            window.addEventListener('online', () => {
                this.descarregarFila();
            });

            // Envio em segundo plano periódico a cada 45 segundos
            this.intervaloSync = setInterval(() => {
                if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
                    this.descarregarFila();
                }
            }, 45000);
        }
    }

    carregarDados() {
        try {
            const salvo = localStorage.getItem(this.storageKey);
            if (salvo) return JSON.parse(salvo);
        } catch (e) {
            console.warn('Erro ao carregar telemetria:', e);
        }
        return {
            poiAcessos: {},       // { [poiId]: totalCliques }
            poiDwellTimeMs: {},   // { [poiId]: totalMsPermanencia }
            poiAudioPlays: {},    // { [poiId]: totalAudios }
            buscasSemResultado: [],
            eventosFila: []
        };
    }

    salvarDados(imediato = false) {
        if (!imediato) {
            if (this.saveTimeout) clearTimeout(this.saveTimeout);
            this.saveTimeout = setTimeout(() => this.salvarDados(true), 500);
            return;
        }
        if (this.saveTimeout) {
            clearTimeout(this.saveTimeout);
            this.saveTimeout = null;
        }
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.dados));
        } catch (e) {
            console.warn('Falha ao persistir telemetria local:', e);
        }
    }

    isOptOutAtivo() {
        try {
            return typeof localStorage !== 'undefined' && localStorage.getItem(this.optOutStorageKey) === '1';
        } catch (e) {
            return false;
        }
    }

    definirOptOut(desativar) {
        try {
            if (typeof localStorage !== 'undefined') {
                if (desativar) {
                    localStorage.setItem(this.optOutStorageKey, '1');
                    localStorage.removeItem(this.storageKey);
                } else {
                    localStorage.removeItem(this.optOutStorageKey);
                }
            }
        } catch (e) {}

        if (desativar) {
            this.activeDwell = null;
            this.dados = {
                poiAcessos: {},
                poiDwellTimeMs: {},
                poiAudioPlays: {},
                buscasSemResultado: [],
                eventosFila: []
            };
        }
        return this.isOptOutAtivo();
    }

    // Registra visualização de detalhes de um POI
    registrarVisualizacaoPoi(poiId) {
        if (!poiId || this.isOptOutAtivo()) return;
        const id = String(poiId);
        this.dados.poiAcessos[id] = (this.dados.poiAcessos[id] || 0) + 1;
        this.registrarEvento('poi_view', { poiId: id });
        this.salvarDados();
    }

    // Registra reprodução do audioguia
    registrarAudioPlay(poiId) {
        if (!poiId || this.isOptOutAtivo()) return;
        const id = String(poiId);
        this.dados.poiAudioPlays[id] = (this.dados.poiAudioPlays[id] || 0) + 1;
        this.registrarEvento('audio_play', { poiId: id });
        this.salvarDados();
    }

    // Inicia cronômetro de permanência física (GPS < 75m)
    iniciarDwellTime(poiId) {
        if (!poiId || this.isOptOutAtivo()) return;
        if (this.activeDwell && this.activeDwell.poiId === poiId) return; // Já monitorando
        
        // Finaliza anterior se houver
        this.finalizarDwellTime();

        this.activeDwell = {
            poiId: String(poiId),
            startTime: Date.now()
        };
    }

    // Finaliza cronômetro de permanência física
    finalizarDwellTime() {
        if (!this.activeDwell) return;
        if (this.isOptOutAtivo()) {
            this.activeDwell = null;
            return;
        }

        const duracaoMs = Date.now() - this.activeDwell.startTime;
        const id = this.activeDwell.poiId;

        // Considera válido se ficou pelo menos 10 segundos no local e menos de 3 horas (evita anomalias)
        if (duracaoMs >= 10000 && duracaoMs <= 10800000) {
            this.dados.poiDwellTimeMs[id] = (this.dados.poiDwellTimeMs[id] || 0) + duracaoMs;
            this.registrarEvento('dwell_completed', { poiId: id, duracaoMs });
            this.salvarDados();
        }

        this.activeDwell = null;
    }

    // Registra busca por termo (filtrando possíveis dados pessoais acidentais)
    registrarBusca(termo, totalResultados) {
        if (this.isOptOutAtivo() || !termo || typeof termo !== 'string') return;
        const limpo = termo.trim().toLowerCase();
        if (!limpo || limpo.length > 60) return;
        if (/@/.test(limpo) || /\d{7,}/.test(limpo)) return;

        if (totalResultados === 0 && !this.dados.buscasSemResultado.includes(limpo)) {
            this.dados.buscasSemResultado.push(limpo);
            if (this.dados.buscasSemResultado.length > 50) this.dados.buscasSemResultado.shift();
        }

        this.registrarEvento('search', { termo: limpo, totalResultados });
        this.salvarDados();
    }

    registrarEvento(tipo, payload = {}) {
        if (this.isOptOutAtivo()) return;
        const payloadSeguro = (payload && typeof payload === 'object') ? payload : {};
        const evento = {
            tipo,
            payload: payloadSeguro,
            timestamp: new Date().toISOString(),
            perfilVisitante: (typeof syncManager !== 'undefined' && syncManager.perfil) 
                ? syncManager.perfil.tipoVisitante 
                : 'anonimo'
        };

        this.dados.eventosFila.push(evento);
        // Limita a fila local para os últimos 200 eventos
        if (this.dados.eventosFila.length > 200) {
            this.dados.eventosFila.shift();
        }

        // Se acumular mais de 10 eventos na fila, tenta descarregar em background
        if (this.dados.eventosFila.length >= 10) {
            this.descarregarFila();
        }
    }

    async descarregarFila() {
        if (this.isEnviandoFila || this.isOptOutAtivo()) return;
        if (!this.dados.eventosFila || this.dados.eventosFila.length === 0) return;
        if (typeof navigator !== 'undefined' && !navigator.onLine) return;
        if (typeof apiClient === 'undefined' || !apiClient.backendUrl) return;

        this.isEnviandoFila = true;
        const lote = this.dados.eventosFila.slice(0, 50);

        try {
            const enviado = await apiClient.enviarTelemetriaLote(lote);
            if (enviado) {
                this.dados.eventosFila = this.dados.eventosFila.slice(lote.length);
                this.salvarDados(true);
            }
        } catch (e) {
            console.warn('[MCA Telemetria] Falha silenciosa ao sincronizar lote:', e);
        } finally {
            this.isEnviandoFila = false;
        }
    }

    obterEstatisticas() {
        return {
            acessos: this.dados.poiAcessos,
            dwellTime: this.dados.poiDwellTimeMs,
            audios: this.dados.poiAudioPlays,
            buscasSemResultado: this.dados.buscasSemResultado
        };
    }
}

const telemetry = new TelemetryEngine();
