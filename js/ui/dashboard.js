// Painel de Curadoria e Mini-CMS (Métricas Reais Segmentadas, Moderação e Acervo)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const DashboardModule = {
    segmentoAtivo: 'todos',
    abaAtiva: 'metricas',
    cacheMetricasNuvem: null,
    cacheColaboracoes: [],

    isAmbienteLocalhost() {
        if (typeof window === 'undefined' || !window.location) return false;
        const h = window.location.hostname;
        return h === 'localhost' || h === '127.0.0.1';
    },

    async abrirDashboardCuradoria() {
        const curadorSupabase = typeof syncManager !== 'undefined' && typeof syncManager.isCurador === 'function' && syncManager.isCurador();

        if (!curadorSupabase) {
            if (!this.isAmbienteLocalhost()) {
                alert('Painel restrito a curadores autenticados. Entre com sua conta de curadoria no menu lateral.');
                if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.abrirModalAuth === 'function') {
                    ModalsModule.abrirModalAuth();
                }
                return;
            }

            const pin = prompt('Digite o PIN da Curadoria (ambiente local):');
            if (!pin) return;

            try {
                const res = await fetch('/api/curadoria', {
                    headers: { 'Authorization': `Bearer ${pin.trim()}` }
                });
                if (!res.ok) {
                    alert('PIN incorreto ou endpoint /api/curadoria indisponível.');
                    return;
                }
            } catch (err) {
                alert('Painel restrito a curadores autenticados.');
                return;
            }
        }

        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.abrirModalPorId === 'function') {
            ModalsModule.abrirModalPorId('modal-dashboard-curadoria');
        } else {
            const modal = document.getElementById('modal-dashboard-curadoria');
            if (!modal) return;
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        this.alternarAbaCuradoria('metricas');
        await this.carregarMetricasReais();
        this.popularSelectPoisCms();
    },

    fecharDashboardCuradoria() {
        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.fecharModalPorId === 'function') {
            ModalsModule.fecharModalPorId('modal-dashboard-curadoria');
        } else {
            const modal = document.getElementById('modal-dashboard-curadoria');
            if (!modal) return;
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    },

    alternarAbaCuradoria(aba) {
        this.abaAtiva = aba;
        ['metricas', 'colaboracoes', 'acervo'].forEach(nome => {
            const btn = document.getElementById(`tab-btn-${nome}`);
            const painel = document.getElementById(`tab-painel-${nome}`);
            const ativo = nome === aba;
            if (btn) {
                btn.classList.toggle('border-carmim', ativo);
                btn.classList.toggle('text-ink', ativo);
                btn.classList.toggle('border-transparent', !ativo);
                btn.classList.toggle('text-ink-muted', !ativo);
                btn.setAttribute('aria-selected', ativo ? 'true' : 'false');
            }
            if (painel) {
                painel.classList.toggle('hidden', !ativo);
            }
        });

        if (aba === 'colaboracoes') {
            this.carregarColaboracoesCms();
        } else if (aba === 'acervo') {
            this.popularSelectPoisCms();
        }
    },

    async carregarMetricasReais() {
        const escopoEl = document.getElementById('dash-escopo-label');
        const fonteEl = document.getElementById('dash-fonte-label');
        if (escopoEl) escopoEl.innerText = 'Consultando views no Supabase...';

        let nuvem = null;
        if (typeof apiClient !== 'undefined' && typeof apiClient.obterMetricasCuradoria === 'function') {
            nuvem = await apiClient.obterMetricasCuradoria();
        }

        this.cacheMetricasNuvem = nuvem;

        if (escopoEl) {
            escopoEl.innerText = nuvem
                ? 'Escopo: agregado global (Supabase RLS)'
                : 'Escopo: apenas sessão local';
        }
        if (fonteEl) {
            fonteEl.innerText = nuvem ? 'Supabase (views seguras)' : 'Apenas dispositivo';
        }

        this.renderizarGraficosDashboard();
    },

    obterPoisCatalogo() {
        if (typeof store !== 'undefined' && Array.isArray(store.state?.pois) && store.state.pois.length > 0) {
            return store.state.pois;
        }
        return typeof pois !== 'undefined' && Array.isArray(pois) ? pois : [];
    },

    filtrarDashboard(segmento) {
        this.segmentoAtivo = segmento || 'todos';
        ['todos', 'morador', 'turista'].forEach(seg => {
            const btn = document.getElementById(`btn-dash-${seg}`);
            if (!btn) return;
            const ativo = seg === this.segmentoAtivo;
            btn.className = ativo
                ? 'h-7 px-3 rounded-md text-xs font-medium bg-paper-card text-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)] transition-colors duration-150'
                : 'h-7 px-3 rounded-md text-xs font-normal text-ink-muted hover:text-ink transition-colors duration-150';
        });
        this.renderizarGraficosDashboard();
    },

    agregarMetricasSegmento(linhasSegmento) {
        const mapa = new Map();
        linhasSegmento.forEach(row => {
            if (this.segmentoAtivo === 'morador' && row.segmento !== 'morador') return;
            if (this.segmentoAtivo === 'turista' && row.segmento !== 'turista_nacional' && row.segmento !== 'turista_internacional') return;

            const atual = mapa.get(row.poi_id) || {
                poi_id: row.poi_id,
                titulo: row.titulo,
                total_visualizacoes: 0,
                total_audio_plays: 0,
                total_visitas_fisicas: 0,
                tempo_total_permanencia_segundos: 0
            };

            atual.total_visualizacoes += Number(row.total_visualizacoes || 0);
            atual.total_audio_plays += Number(row.total_audio_plays || 0);
            atual.total_visitas_fisicas += Number(row.total_visitas_fisicas || 0);
            atual.tempo_total_permanencia_segundos += Number(row.tempo_total_permanencia_segundos || 0);
            mapa.set(row.poi_id, atual);
        });
        return Array.from(mapa.values());
    },

    renderizarListaBarras(container, lista, campo, sufixo, corClasse) {
        if (!container) return;
        container.innerHTML = '';

        if (lista.length === 0) {
            const p = document.createElement('p');
            p.className = 'text-xs text-ink-muted py-2';
            p.textContent = 'Sem registros para o segmento selecionado.';
            container.appendChild(p);
            return;
        }

        const maximo = Math.max(...lista.map(r => Number(r[campo] || 0)), 1);
        lista.forEach(item => {
            const valor = Math.round(Number(item[campo] || 0));
            const row = document.createElement('div');
            row.className = 'space-y-1';

            const head = document.createElement('div');
            head.className = 'flex items-center justify-between text-xs gap-2';

            const titulo = document.createElement('span');
            titulo.className = 'font-medium text-ink truncate';
            titulo.textContent = item.titulo || `POI #${item.poi_id}`;

            const stat = document.createElement('span');
            stat.className = 'font-mono text-[11px] tabular-nums text-ink-secondary shrink-0';
            stat.textContent = `${valor}${sufixo}`;

            head.appendChild(titulo);
            head.appendChild(stat);

            const track = document.createElement('div');
            track.className = 'h-1.5 bg-paper-raised rounded-full overflow-hidden';

            const fill = document.createElement('div');
            fill.className = `h-full ${corClasse} rounded-full`;
            fill.style.width = `${Math.max(4, Math.round((valor / maximo) * 100))}%`;

            track.appendChild(fill);
            row.appendChild(head);
            row.appendChild(track);
            container.appendChild(row);
        });
    },

    renderizarGraficosDashboard() {
        const totalAcessosEl = document.getElementById('dash-total-acessos');
        const totalDwellEl = document.getElementById('dash-total-dwell');
        const totalAudiosEl = document.getElementById('dash-total-audios');
        const totalVisitasEl = document.getElementById('dash-total-visitas');
        const acessosContainer = document.getElementById('dash-ranking-acessos');
        const dwellContainer = document.getElementById('dash-ranking-dwell');
        const buscasContainer = document.getElementById('dash-buscas-sem-resultado');

        const chartMorador = document.getElementById('chart-moradores');
        const chartTurista = document.getElementById('chart-turistas');
        const pctMoradorEl = document.getElementById('dash-moradores-pct');
        const pctTuristaEl = document.getElementById('dash-turistas-pct');

        const nuvem = this.cacheMetricasNuvem;
        const segmentos = Array.isArray(nuvem?.metricasPorSegmento) ? nuvem.metricasPorSegmento : [];
        const rankingFallback = Array.isArray(nuvem?.rankingPois) ? nuvem.rankingPois : [];
        const perfis = Array.isArray(nuvem?.perfilVisitantes) ? nuvem.perfilVisitantes : [];
        const buscas = Array.isArray(nuvem?.buscasSemResultado) ? nuvem.buscasSemResultado : [];

        // Sumário real de perfil inferido (alinhado às colunas da view vw_perfil_visitantes)
        let somaMorador = 0;
        let somaTurista = 0;
        perfis.forEach(p => {
            const segmentoNome = p.segmento || p.tipo_visitante || '';
            const qtd = Number(p.total_eventos ?? p.total_visitantes ?? 0);
            if (segmentoNome === 'morador') somaMorador += qtd;
            else if (segmentoNome === 'turista_nacional' || segmentoNome === 'turista_internacional') somaTurista += qtd;
        });

        const totalClassificados = somaMorador + somaTurista;
        const pctM = totalClassificados > 0 ? Math.round((somaMorador / totalClassificados) * 100) : 0;
        const pctT = totalClassificados > 0 ? Math.round((somaTurista / totalClassificados) * 100) : 0;

        if (chartMorador) chartMorador.style.width = `${pctM}%`;
        if (chartTurista) chartTurista.style.width = `${pctT}%`;
        if (pctMoradorEl) pctMoradorEl.innerText = totalClassificados > 0 ? `${pctM}% (${somaMorador})` : 'Sem amostras';
        if (pctTuristaEl) pctTuristaEl.innerText = totalClassificados > 0 ? `${pctT}% (${somaTurista})` : 'Sem amostras';

        // Agrega métricas reais conforme segmento selecionado (sem multiplicador sintético)
        const linhas = segmentos.length > 0
            ? this.agregarMetricasSegmento(segmentos)
            : (this.segmentoAtivo === 'todos' ? rankingFallback : []);

        const totalViews = linhas.reduce((acc, r) => acc + Number(r.total_visualizacoes || 0), 0);
        const totalSegs = linhas.reduce((acc, r) => acc + Number(r.tempo_total_permanencia_segundos || 0), 0);
        const totalAudios = linhas.reduce((acc, r) => acc + Number(r.total_audio_plays || 0), 0);
        const totalVisitas = linhas.reduce((acc, r) => acc + Number(r.total_visitas_fisicas || 0), 0);

        if (totalAcessosEl) totalAcessosEl.innerText = String(totalViews);
        if (totalDwellEl) totalDwellEl.innerText = `${Math.round(totalSegs / 60)} min`;
        if (totalAudiosEl) totalAudiosEl.innerText = String(totalAudios);
        if (totalVisitasEl) totalVisitasEl.innerText = String(totalVisitas);

        const topAcessos = linhas.slice().sort((a, b) => b.total_visualizacoes - a.total_visualizacoes);
        const topDwell = linhas.slice().sort((a, b) => b.tempo_total_permanencia_segundos - a.tempo_total_permanencia_segundos);

        this.renderizarListaBarras(acessosContainer, topAcessos, 'total_visualizacoes', ' views', 'bg-carmim');
        this.renderizarListaBarras(dwellContainer, topDwell, 'tempo_total_permanencia_segundos', 's', 'bg-ink/70');

        if (buscasContainer) {
            buscasContainer.innerHTML = '';
            if (buscas.length === 0) {
                const vazioB = document.createElement('p');
                vazioB.className = 'text-xs text-ink-muted';
                vazioB.textContent = 'Nenhuma busca sem resultados registrada.';
                buscasContainer.appendChild(vazioB);
            } else {
                buscas.forEach(b => {
                    const chip = document.createElement('span');
                    chip.className = 'inline-flex items-center gap-1 px-2 py-1 rounded bg-paper-raised border border-ink/10 text-xs text-ink-secondary';
                    const termo = b.termo || b.termo_normalizado || '';
                    const total = Number(b.total_buscas ?? b.total_ocorrencias ?? 0);
                    chip.textContent = `"${termo}" (${total})`;
                    buscasContainer.appendChild(chip);
                });
            }
        }
    },

    exportarDadosAnonimosJSON() {
        const pacote = {
            exportado_em: new Date().toISOString(),
            segmento_ativo: this.segmentoAtivo,
            catalogo_total_pois: this.obterPoisCatalogo().length,
            metricas_nuvem: this.cacheMetricasNuvem || null
        };
        const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `recife-mca-metricas-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    },

    async carregarColaboracoesCms(filtroStatus = '') {
        const container = document.getElementById('cms-colaboracoes-lista');
        if (!container) return;

        container.innerHTML = '<p class="text-xs text-ink-muted py-4">Carregando colaborações...</p>';
        const lista = typeof apiClient !== 'undefined' && apiClient.listarColaboracoes
            ? await apiClient.listarColaboracoes(filtroStatus || null)
            : [];

        this.cacheColaboracoes = Array.isArray(lista) ? lista : [];
        container.innerHTML = '';

        if (this.cacheColaboracoes.length === 0) {
            const p = document.createElement('p');
            p.className = 'text-xs text-ink-muted py-4';
            p.textContent = 'Nenhuma colaboração encontrada para o filtro selecionado.';
            container.appendChild(p);
            return;
        }

        this.cacheColaboracoes.forEach(item => {
            const card = document.createElement('div');
            card.className = 'p-3 rounded-xl border border-ink/10 bg-paper space-y-2';

            const topo = document.createElement('div');
            topo.className = 'flex flex-wrap items-center justify-between gap-2 text-xs';

            const infoAutor = document.createElement('span');
            infoAutor.className = 'font-medium text-ink';
            const nomePoi = item.pois?.titulo_pt || (item.poi_id ? `POI #${item.poi_id}` : 'Acervo Geral');
            infoAutor.textContent = `${item.nome_autor || 'Anônimo'} · ${nomePoi} (${item.tipo_contribuicao || 'Outro'})`;

            const badgeStatus = document.createElement('span');
            badgeStatus.className = 'px-2 py-0.5 rounded font-mono text-[10px] uppercase border border-ink/15 bg-paper-raised text-ink-secondary';
            badgeStatus.textContent = item.status || 'pendente';

            topo.appendChild(infoAutor);
            topo.appendChild(badgeStatus);

            const relatoEl = document.createElement('p');
            relatoEl.className = 'text-xs text-ink-secondary leading-relaxed whitespace-pre-line';
            relatoEl.textContent = item.relato || '';

            const acoes = document.createElement('div');
            acoes.className = 'flex flex-wrap items-center gap-2 pt-1';

            const inputNotas = document.createElement('input');
            inputNotas.type = 'text';
            inputNotas.value = item.notas_curador || '';
            inputNotas.placeholder = 'Nota interna de curadoria...';
            inputNotas.className = 'flex-1 min-w-[160px] h-8 px-2.5 rounded-lg border border-ink/15 bg-paper-card text-xs text-ink';

            const criarBotaoStatus = (label, statusAlvo, classeExtra) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = label;
                btn.className = `h-8 px-2.5 rounded-lg text-xs font-medium ${classeExtra}`;
                btn.onclick = () => this.moderarColaboracaoCms(item.id, statusAlvo, inputNotas.value);
                return btn;
            };

            acoes.appendChild(inputNotas);
            acoes.appendChild(criarBotaoStatus('Aprovar', 'aprovado', 'bg-moss text-white'));
            acoes.appendChild(criarBotaoStatus('Analisar', 'em_analise', 'bg-paper-raised text-ink border border-ink/15'));
            acoes.appendChild(criarBotaoStatus('Rejeitar', 'rejeitado', 'bg-terracotta/10 text-terracotta border border-terracotta/30'));

            card.appendChild(topo);
            card.appendChild(relatoEl);
            if (item.email_contato) {
                const emailEl = document.createElement('p');
                emailEl.className = 'text-[11px] font-mono text-ink-muted';
                emailEl.textContent = `Contato: ${item.email_contato}`;
                card.appendChild(emailEl);
            }
            card.appendChild(acoes);
            container.appendChild(card);
        });
    },

    async moderarColaboracaoCms(id, status, notas) {
        if (typeof apiClient === 'undefined' || !apiClient.atualizarColaboracao) return;
        const ok = await apiClient.atualizarColaboracao(id, status, notas);
        if (ok) {
            await this.carregarColaboracoesCms();
        } else {
            alert('Falha ao atualizar status da colaboração.');
        }
    },

    popularSelectPoisCms() {
        const select = document.getElementById('cms-poi-select');
        if (!select) return;

        const lista = this.obterPoisCatalogo().slice().sort((a, b) => a.id - b.id);
        select.innerHTML = '';

        lista.forEach(p => {
            const opt = document.createElement('option');
            opt.value = String(p.id);
            opt.textContent = `#${p.id} - ${p.titulo}`;
            select.appendChild(opt);
        });

        const idInicial = (typeof openedPoi !== 'undefined' && openedPoi?.id) ? openedPoi.id : (lista[0]?.id || null);
        if (idInicial) {
            select.value = String(idInicial);
            this.selecionarPoiCms(idInicial);
        }
    },

    selecionarPoiCms(poiId) {
        const idNum = parseInt(poiId, 10);
        const poi = this.obterPoisCatalogo().find(p => p.id === idNum);
        if (!poi) return;

        const tituloEl = document.getElementById('cms-poi-titulo');
        const catEl = document.getElementById('cms-poi-categoria');
        const descEl = document.getElementById('cms-poi-descricao');
        const obsEl = document.getElementById('cms-poi-observacao');
        const galeriaEl = document.getElementById('cms-poi-fotos-atuais');

        if (tituloEl) tituloEl.value = poi.titulo || '';
        if (catEl) catEl.value = poi.categoria || '';
        if (descEl) descEl.value = poi.descricao || '';
        if (obsEl) obsEl.value = poi.observacao || '';

        if (galeriaEl) {
            const fotos = Array.isArray(poi.imagem) ? poi.imagem : [];
            galeriaEl.textContent = fotos.length > 0
                ? `${fotos.length} imagem(ns): ${fotos.join(' | ')}`
                : 'Nenhuma fotografia cadastrada para este ponto.';
        }
    },

    async salvarEdicaoPoiCms() {
        const select = document.getElementById('cms-poi-select');
        const tituloEl = document.getElementById('cms-poi-titulo');
        const catEl = document.getElementById('cms-poi-categoria');
        const descEl = document.getElementById('cms-poi-descricao');
        const obsEl = document.getElementById('cms-poi-observacao');
        const feedback = document.getElementById('cms-poi-feedback');

        if (!select || !select.value || typeof apiClient === 'undefined' || !apiClient.salvarPoiCms) return;
        if (feedback) feedback.textContent = 'Salvando alterações no Supabase...';

        const ok = await apiClient.salvarPoiCms({
            id: select.value,
            titulo: tituloEl?.value || '',
            categoria: catEl?.value || '',
            descricao: descEl?.value || '',
            observacao: obsEl?.value || ''
        });

        if (feedback) {
            feedback.textContent = ok
                ? 'Alterações publicadas e recarregadas do Supabase.'
                : 'Falha ao salvar alterações (verifique sua permissão de curador).';
        }
    },

    async enviarFotoStorageCms() {
        const select = document.getElementById('cms-poi-select');
        const fileInput = document.getElementById('cms-foto-file');
        const legendaInput = document.getElementById('cms-foto-legenda');
        const creditoInput = document.getElementById('cms-foto-credito');
        const feedback = document.getElementById('cms-foto-feedback');

        const file = fileInput?.files?.[0];
        if (!select?.value || !file) {
            if (feedback) feedback.textContent = 'Selecione um POI e um arquivo de imagem antes de enviar.';
            return;
        }

        if (feedback) feedback.textContent = 'Enviando imagem para o bucket acervo-mca...';

        const res = await apiClient.uploadImagemAcervo(
            select.value,
            file,
            legendaInput?.value || '',
            creditoInput?.value || ''
        );

        if (res.ok) {
            if (feedback) feedback.textContent = `Upload concluído para acervo-mca: ${res.url}`;
            if (fileInput) fileInput.value = '';
            if (legendaInput) legendaInput.value = '';
            if (creditoInput) creditoInput.value = '';
            this.selecionarPoiCms(select.value);
        } else if (feedback) {
            feedback.textContent = `Erro no upload: ${res.erro || 'falha desconhecida'}`;
        }
    }
};

window.DashboardModule = DashboardModule;
window.abrirDashboardCuradoria = () => DashboardModule.abrirDashboardCuradoria();
window.fecharDashboardCuradoria = () => DashboardModule.fecharDashboardCuradoria();
window.filtrarDashboard = (seg) => DashboardModule.filtrarDashboard(seg);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DashboardModule;
}
