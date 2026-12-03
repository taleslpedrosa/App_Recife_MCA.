// Cliente de API e Camada de Abstração de Dados (Supabase REST + Fallback Local-First)
// Projeto: Recife: Museu a Céu Aberto (MCA)

class McaApiClient {
    constructor(config = {}) {
        const globalCfg = (typeof window !== 'undefined' && window.MCA_CONFIG) ? window.MCA_CONFIG : {};
        this.backendUrl = this.limparUrl(config.backendUrl || globalCfg.SUPABASE_URL || '');
        this.anonKey = config.anonKey || globalCfg.SUPABASE_ANON_KEY || '';
        this.timeoutMs = config.timeoutMs || 3500;
        this.storageKeyCache = 'mca_recife_pois_cache';
        this.storageKeyRoteirosCache = 'mca_recife_roteiros_cache';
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

    obterHeadersAuth(usarSessaoUsuario = false, extra = {}) {
        const tokenUsuario = usarSessaoUsuario && typeof syncManager !== 'undefined' && syncManager.isAutenticado()
            ? syncManager.sessao.access_token
            : null;
        const token = tokenUsuario || this.anonKey;
        const headers = { 'Accept': 'application/json', ...extra };
        if (this.anonKey) headers['apikey'] = this.anonKey;
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    }

    /**
     * Normaliza payload retornado do backend relacional/Supabase
     * preservando traduções EN/ES, audiodescrição e metadados das fotos
     */
    normalizarPoisBackend(listaBackend) {
        if (!Array.isArray(listaBackend)) return [];
        return listaBackend.map((item, idx) => {
            let lat = item.lat;
            let lng = item.lng;
            if (item.localizacao && Array.isArray(item.localizacao.coordinates)) {
                lng = item.localizacao.coordinates[0];
                lat = item.localizacao.coordinates[1];
            }

            let imagens = [];
            let imagemMeta = [];
            if (Array.isArray(item.poi_imagens) && item.poi_imagens.length > 0) {
                const ordenadas = item.poi_imagens
                    .slice()
                    .sort((a, b) => (a.ordem || 1) - (b.ordem || 1));

                imagemMeta = ordenadas
                    .map(img => ({
                        url: img.url || img.url_original_drive || '',
                        legenda: img.legenda || '',
                        credito: img.credito || ''
                    }))
                    .filter(m => Boolean(m.url));

                imagens = imagemMeta.map(m => m.url);
            } else if (item.imagem) {
                imagens = Array.isArray(item.imagem) ? item.imagem : [item.imagem];
            }

            const tags = Array.isArray(item.tags)
                ? item.tags
                : (item.tags ? String(item.tags).split(',').map(t => t.trim()).filter(Boolean) : []);

            const poiNormalizado = {
                id: item.id || (idx + 1),
                slug: item.slug || null,
                titulo: item.titulo || item.titulo_pt || '',
                titulo_en: item.titulo_en || null,
                titulo_es: item.titulo_es || null,
                tipo: item.tipo || null,
                categoria: item.categoria || '',
                lat: typeof normalizarCoordenada === 'function' ? normalizarCoordenada(lat, true) : Number(lat),
                lng: typeof normalizarCoordenada === 'function' ? normalizarCoordenada(lng, false) : Number(lng),
                descricao: item.descricao || item.descricao_pt || '',
                descricao_en: item.descricao_en || null,
                descricao_es: item.descricao_es || null,
                audiodescricao: item.audiodescricao || item.audiodescricao_pt || null,
                audiodescricao_en: item.audiodescricao_en || null,
                audiodescricao_es: item.audiodescricao_es || null,
                tags,
                imagem: imagens,
                imagemMeta,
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
     * Carrega POIs e Roteiros com Fallback em 3 Níveis:
     * 1. Backend REST/Supabase
     * 2. Google Sheets via GViz / Cache local
     * 3. Acervo estático local (dados.js)
     */
    async inicializarDados() {
        if (this.backendUrl && this.backendUrl !== '') {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

                const endpointPois = `${this.backendUrl}/rest/v1/pois?select=*,poi_imagens(*)&publicado=eq.true&order=id.asc`;
                const resPois = await fetch(endpointPois, {
                    headers: this.obterHeadersAuth(false),
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (resPois.ok) {
                    const dadosBrutos = await resPois.json();
                    const novosPois = this.normalizarPoisBackend(dadosBrutos);
                    if (novosPois.length > 0) {
                        await this.carregarRoteiros();
                        this.atualizarStoreECache(novosPois);
                        console.log(`[MCA API] ${novosPois.length} POIs carregados com sucesso via Supabase.`);
                        return novosPois;
                    }
                } else {
                    console.warn(`[MCA API] Resposta HTTP ${resPois.status} ao consultar POIs no Supabase.`);
                }
            } catch (err) {
                console.warn('[MCA API] Falha ou timeout no Backend remoto. Recorrendo à contingência:', err.message || err);
            }
        }

        if (typeof inicializarGoogleSheets === 'function') {
            await inicializarGoogleSheets();
            return window.pois || (typeof store !== 'undefined' ? store.state?.pois : []);
        }

        if (typeof pois !== 'undefined' && Array.isArray(pois)) {
            this.atualizarStoreECache(pois);
            return pois;
        }

        return [];
    }

    async carregarRoteiros() {
        if (!this.backendUrl) return null;
        try {
            const endpoint = `${this.backendUrl}/rest/v1/roteiros?select=slug,nome_pt,nome_en,nome_es,cor,icone,ordem,roteiro_pois(poi_id,ordem)&publicado=eq.true&order=ordem.asc`;
            const res = await fetch(endpoint, { headers: this.obterHeadersAuth(false) });
            if (!res.ok) return null;

            const lista = await res.json();
            if (!Array.isArray(lista) || lista.length === 0) return null;

            const mapaRoteiros = {};
            lista.forEach(r => {
                const pontosOrdenados = Array.isArray(r.roteiro_pois)
                    ? r.roteiro_pois.slice().sort((a, b) => (a.ordem || 1) - (b.ordem || 1)).map(rp => Number(rp.poi_id))
                    : [];
                if (r.slug && pontosOrdenados.length > 0) {
                    const limparTxt = (v, fb = '') => (typeof sanitizarString === 'function' ? sanitizarString(v, true) : String(v || '')) || fb;
                    mapaRoteiros[limparTxt(r.slug)] = {
                        name: limparTxt(r.nome_pt, 'Circuito'),
                        name_en: limparTxt(r.nome_en) || limparTxt(r.nome_pt, 'Trail'),
                        name_es: limparTxt(r.nome_es) || limparTxt(r.nome_pt, 'Circuito'),
                        color: /^#[0-9a-fA-F]{3,8}$/.test(r.cor || '') ? r.cor : '#881337',
                        icon: limparTxt(r.icone, 'route'),
                        routeIds: pontosOrdenados
                    };
                }
            });

            if (Object.keys(mapaRoteiros).length > 0) {
                if (typeof store !== 'undefined' && store.setRoteiros) {
                    store.setRoteiros(mapaRoteiros);
                } else if (typeof window !== 'undefined') {
                    window.roteiros = mapaRoteiros;
                }
                try {
                    localStorage.setItem(this.storageKeyRoteirosCache, JSON.stringify(mapaRoteiros));
                } catch (e) {}
                return mapaRoteiros;
            }
        } catch (err) {
            console.warn('[MCA API] Falha ao atualizar roteiros remotos; mantendo padrão local.', err);
        }
        return null;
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
        if (typeof document !== 'undefined') {
            document.dispatchEvent(new CustomEvent('mca:dados-atualizados', { detail: { pois: listaPois } }));
        }
    }

    /**
     * Envia lote de telemetria em segundo plano (fetch keepalive + Prefer: return=minimal)
     */
    async enviarTelemetriaLote(eventos) {
        if (!this.backendUrl || !Array.isArray(eventos) || eventos.length === 0) return false;
        if (typeof telemetry !== 'undefined' && telemetry.isOptOutAtivo && telemetry.isOptOutAtivo()) return false;

        const tiposValidos = new Set(['poi_view', 'dwell_completed', 'audio_play', 'search', 'colaboracao_cidada_enviada']);
        const perfisValidos = new Set(['morador', 'turista_nacional', 'turista_internacional', 'anonimo', 'nao_definido']);

        const eventosValidos = eventos
            .map(e => {
                if (!e || typeof e !== 'object' || !tiposValidos.has(e.tipo)) return null;

                const poiNum = e.payload?.poiId !== null && e.payload?.poiId !== undefined && e.payload?.poiId !== ''
                    ? Number(e.payload.poiId)
                    : null;
                const poiIdValido = Number.isInteger(poiNum) && poiNum > 0 ? poiNum : null;

                const duracaoNum = e.payload?.duracaoMs !== null && e.payload?.duracaoMs !== undefined && e.payload?.duracaoMs !== ''
                    ? Math.round(Number(e.payload.duracaoMs))
                    : null;
                const duracaoValida = Number.isInteger(duracaoNum) && duracaoNum >= 0 && duracaoNum <= 10800000
                    ? duracaoNum
                    : null;

                const termoBruto = typeof e.payload?.termo === 'string'
                    ? e.payload.termo.trim().slice(0, 120).trim()
                    : '';
                const termoValido = termoBruto.length >= 1 ? termoBruto : null;

                if ((e.tipo === 'poi_view' || e.tipo === 'audio_play') && poiIdValido === null) {
                    return null;
                }
                if (e.tipo === 'dwell_completed' && (poiIdValido === null || duracaoValida === null)) {
                    return null;
                }
                if (e.tipo === 'search' && termoValido === null) {
                    return null;
                }

                return {
                    tipo_evento: e.tipo,
                    poi_id: poiIdValido,
                    duracao_ms: duracaoValida,
                    termo_busca: termoValido,
                    perfil_visitante: perfisValidos.has(e.perfilVisitante) ? e.perfilVisitante : 'anonimo',
                    criado_em: e.timestamp || new Date().toISOString()
                };
            })
            .filter(Boolean);

        if (eventosValidos.length === 0) {
            return true;
        }

        const endpoint = `${this.backendUrl}/rest/v1/telemetria_eventos`;
        const headers = this.obterHeadersAuth(false, {
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        });

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(eventosValidos),
                keepalive: true
            });
            if (res.ok || res.status === 201) return true;
            if (res.status >= 400 && res.status < 500) {
                console.warn(`[MCA API] Lote de telemetria rejeitado (HTTP ${res.status}); descartando lote para evitar loop.`);
                return true;
            }
            return false;
        } catch (e) {
            return false;
        }
    }

    /**
     * Fase 6: Envia colaboração cidadã direto para o banco (sem mailto:)
     */
    async enviarColaboracaoCidada(dados) {
        if (!this.backendUrl) {
            return { ok: false, offline: true, erro: 'Backend não configurado' };
        }
        const endpoint = `${this.backendUrl}/rest/v1/colaboracoes_cidada`;
        const headers = this.obterHeadersAuth(true, {
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        });

        const poiNum = dados.poi_id !== null && dados.poi_id !== undefined && dados.poi_id !== ''
            ? Number(dados.poi_id)
            : null;
        const poiIdValido = Number.isInteger(poiNum) && poiNum > 0 ? poiNum : null;
        const anexoSanitizado = dados.anexo_url ? sanitizarUrlImagem(dados.anexo_url) : '';
        const anexoNormalizado = /^https?:\/\//i.test(anexoSanitizado)
            ? anexoSanitizado.replace(/^https?:\/\//i, m => m.toLowerCase()).slice(0, 500)
            : '';
        const emailLimpo = dados.email_contato ? sanitizarString(dados.email_contato).slice(0, 200) : '';

        const payload = {
            poi_id: poiIdValido,
            nome_autor: sanitizarString(dados.nome_autor || 'Anônimo').slice(0, 150) || 'Anônimo',
            email_contato: emailLimpo && emailLimpo.length >= 3 ? emailLimpo : null,
            tipo_contribuicao: sanitizarString(dados.tipo_contribuicao || 'Outro').slice(0, 60) || 'Outro',
            relato: sanitizarString(dados.relato || '').slice(0, 5000),
            anexo_url: anexoNormalizado && anexoNormalizado.length >= 8 ? anexoNormalizado : null
        };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload)
            });
            return { ok: res.ok || res.status === 201, status: res.status };
        } catch (err) {
            return { ok: false, offline: true, erro: err.message || 'Erro de rede' };
        }
    }

    /**
     * Consulta métricas da curadoria autenticada via Views protegidas (security_invoker)
     */
    async obterMetricasCuradoria() {
        if (!this.backendUrl) return null;
        if (typeof syncManager === 'undefined' || !syncManager.isCurador()) return null;

        const headers = this.obterHeadersAuth(true);

        try {
            const [resPois, resSeg, resPerfis, resBuscas] = await Promise.all([
                fetch(`${this.backendUrl}/rest/v1/vw_metricas_por_poi?order=total_visualizacoes.desc,tempo_total_permanencia_segundos.desc`, { headers }),
                fetch(`${this.backendUrl}/rest/v1/vw_metricas_poi_por_segmento`, { headers }),
                fetch(`${this.backendUrl}/rest/v1/vw_perfil_visitantes`, { headers }),
                fetch(`${this.backendUrl}/rest/v1/vw_buscas_sem_resultado?limit=15`, { headers })
            ]);

            if (!resPois.ok && resPois.status === 401) {
                return null;
            }

            return {
                rankingPois: resPois.ok ? await resPois.json() : [],
                metricasPorSegmento: resSeg.ok ? await resSeg.json() : [],
                perfilVisitantes: resPerfis.ok ? await resPerfis.json() : [],
                buscasSemResultado: resBuscas.ok ? await resBuscas.json() : []
            };
        } catch (err) {
            console.warn('[MCA API] Erro ao buscar métricas da curadoria:', err);
            return null;
        }
    }

    // ========================================================================
    // MÉTODOS DO MINI-CMS DA CURADORIA (RESTRITOS A ROLE = 'curador')
    // ========================================================================

    async listarColaboracoes(status = null) {
        if (!this.backendUrl || typeof syncManager === 'undefined' || !syncManager.isCurador()) return [];
        const filtroStatus = status ? `&status=eq.${encodeURIComponent(status)}` : '';
        const endpoint = `${this.backendUrl}/rest/v1/colaboracoes_cidada?select=*,pois(titulo_pt)&order=criado_em.desc${filtroStatus}&limit=50`;
        try {
            const res = await fetch(endpoint, { headers: this.obterHeadersAuth(true) });
            return res.ok ? await res.json() : [];
        } catch (err) {
            console.warn('[MCA CMS] Erro ao listar colaborações:', err);
            return [];
        }
    }

    async atualizarColaboracao(id, status, notasCurador = '') {
        if (!this.backendUrl || typeof syncManager === 'undefined' || !syncManager.isCurador()) return false;
        const endpoint = `${this.backendUrl}/rest/v1/colaboracoes_cidada?id=eq.${parseInt(id, 10)}`;
        try {
            const res = await fetch(endpoint, {
                method: 'PATCH',
                headers: this.obterHeadersAuth(true, {
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                }),
                body: JSON.stringify({
                    status,
                    notas_curador: sanitizarString(notasCurador) || null
                })
            });
            return res.ok;
        } catch (err) {
            console.warn('[MCA CMS] Erro ao atualizar colaboração:', err);
            return false;
        }
    }

    async salvarPoiCms(poiDados) {
        if (!this.backendUrl || typeof syncManager === 'undefined' || !syncManager.isCurador()) return false;
        const idNum = parseInt(poiDados.id, 10);
        const endpoint = `${this.backendUrl}/rest/v1/pois?id=eq.${idNum}`;
        try {
            const res = await fetch(endpoint, {
                method: 'PATCH',
                headers: this.obterHeadersAuth(true, {
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                }),
                body: JSON.stringify({
                    titulo_pt: sanitizarString(poiDados.titulo),
                    categoria: sanitizarString(poiDados.categoria) || null,
                    descricao_pt: sanitizarString(poiDados.descricao),
                    observacao: sanitizarString(poiDados.observacao) || null,
                    atualizado_em: new Date().toISOString()
                })
            });
            if (res.ok) {
                await this.inicializarDados();
            }
            return res.ok;
        } catch (err) {
            console.warn('[MCA CMS] Erro ao salvar POI:', err);
            return false;
        }
    }

    async uploadImagemAcervo(poiId, file, legenda = '', credito = '') {
        if (!this.backendUrl || !file || typeof syncManager === 'undefined' || !syncManager.isCurador()) {
            return { ok: false, erro: 'Sem permissão de curador ou arquivo ausente' };
        }

        const extMatch = (file.name || '').match(/\.([a-zA-Z0-9]+)$/);
        const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
        const objectPath = `pois/poi-${parseInt(poiId, 10)}-${Date.now()}.${ext}`;
        const storageUrl = `${this.backendUrl}/storage/v1/object/acervo-mca/${objectPath}`;

        try {
            const resUpload = await fetch(storageUrl, {
                method: 'POST',
                headers: this.obterHeadersAuth(true, {
                    'Content-Type': file.type || 'image/jpeg',
                    'x-upsert': 'true'
                }),
                body: file
            });

            if (!resUpload.ok) {
                return { ok: false, erro: `Upload falhou (HTTP ${resUpload.status})` };
            }

            const publicUrl = `${this.backendUrl}/storage/v1/object/public/acervo-mca/${objectPath}`;

            // Descobre próxima ordem disponível
            const resExistentes = await fetch(`${this.backendUrl}/rest/v1/poi_imagens?poi_id=eq.${parseInt(poiId, 10)}&select=ordem`, {
                headers: this.obterHeadersAuth(true)
            });
            const existentes = resExistentes.ok ? await resExistentes.json() : [];
            const maxOrdem = existentes.reduce((max, item) => Math.max(max, Number(item.ordem || 0)), 0);

            const resInsert = await fetch(`${this.backendUrl}/rest/v1/poi_imagens`, {
                method: 'POST',
                headers: this.obterHeadersAuth(true, {
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                }),
                body: JSON.stringify({
                    poi_id: parseInt(poiId, 10),
                    url: publicUrl,
                    ordem: maxOrdem + 1,
                    legenda: sanitizarString(legenda) || null,
                    credito: sanitizarString(credito) || null
                })
            });

            if (resInsert.ok) {
                await this.inicializarDados();
            }

            return { ok: resInsert.ok, url: publicUrl };
        } catch (err) {
            return { ok: false, erro: err.message || 'Falha no upload' };
        }
    }
}

// Instância global singleton
const apiClient = new McaApiClient();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { McaApiClient, apiClient };
}
