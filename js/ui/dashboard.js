// Módulo Desacoplado: Painel de Inteligência da Curadoria (Dashboard Analítico)
// Projeto: Recife: Museu a Céu Aberto (untangle-codebase + unslop)

const DashboardModule = (() => {
    let filtroDashboardAtual = 'todos'; // 'todos' | 'morador' | 'turista'
    let cacheMetricasNuvem = null;

    function abrirDashboardCuradoria() {
        fetch('/api/curadoria', { credentials: 'same-origin' })
            .then(response => {
                if (response.status === 403) throw new Error('Forbidden');
                return response.json();
            })
            .then(() => abrirModalDashboardCuradoria())
            .catch(() => fecharDashboardCuradoria());
    }

    function abrirModalDashboardCuradoria() {
        const modal = document.getElementById('modal-dashboard-curadoria');
        if (!modal) return;
        renderizarGraficosDashboard();
        carregarMetricasNuvem();
        modal.classList.remove('hidden');
        if (typeof toggleMenu === 'function' && document.getElementById('side-menu')?.classList.contains('is-open')) {
            toggleMenu();
        }
    }

    async function carregarMetricasNuvem() {
        if (typeof apiClient !== 'undefined' && apiClient.backendUrl) {
            try {
                const metricas = await apiClient.obterMetricasCuradoria();
                if (metricas && Array.isArray(metricas.rankingPois) && metricas.rankingPois.length > 0) {
                    cacheMetricasNuvem = metricas;
                    renderizarGraficosDashboard();
                }
            } catch (e) {
                console.warn('[Dashboard] Recorrendo à telemetria local:', e);
            }
        }
    }

    function fecharDashboardCuradoria() {
        const modal = document.getElementById('modal-dashboard-curadoria');
        if (modal) modal.classList.add('hidden');
    }

    function filtrarDashboard(tipo) {
        filtroDashboardAtual = tipo;
        ['todos', 'morador', 'turista'].forEach(t => {
            const btn = document.getElementById(`btn-dash-${t}`);
            if (!btn) return;
            if (t === tipo) {
                btn.className = "h-7 px-3 rounded-md text-xs font-medium bg-paper-card text-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)] transition-colors duration-150";
            } else {
                btn.className = "h-7 px-3 rounded-md text-xs font-normal text-ink-muted hover:text-ink transition-colors duration-150";
            }
        });
        renderizarGraficosDashboard();
    }

    function correspondeAoFiltroLocal() {
        if (filtroDashboardAtual === 'todos') return true;
        if (typeof syncManager === 'undefined') return false;
        if (filtroDashboardAtual === 'morador') return syncManager.isMorador();
        if (filtroDashboardAtual === 'turista') return syncManager.isTurista();
        return true;
    }

    function renderizarGraficosDashboard() {
        const listaAcessos = document.getElementById('dash-ranking-acessos');
        const listaDwell = document.getElementById('dash-ranking-dwell');
        const totalAcessosEl = document.getElementById('dash-total-acessos');
        const totalDwellEl = document.getElementById('dash-total-dwell');
        const fonteLabel = document.getElementById('dash-fonte-label');
        const escopoLabel = document.getElementById('dash-escopo-label');
        const notaLabel = document.getElementById('dash-nota-agregacao');
        const totalAcessosLabel = document.getElementById('dash-total-acessos-label');
        if (!listaAcessos || !listaDwell) return;

        // Se houver métricas agregadas da nuvem (Supabase Views)
        if (cacheMetricasNuvem && Array.isArray(cacheMetricasNuvem.rankingPois)) {
            const poisNuvem = cacheMetricasNuvem.rankingPois;
            const totalAcessosNuvem = poisNuvem.reduce((acc, p) => acc + (p.total_visualizacoes || 0), 0);

            if (totalAcessosNuvem > 0) {
                if (fonteLabel) fonteLabel.innerText = "Nuvem (Supabase)";
                if (escopoLabel) escopoLabel.innerText = "Consolidado da Cidade";
                if (totalAcessosLabel) totalAcessosLabel.innerText = "Visualizações Totais";
                if (notaLabel) {
                    notaLabel.innerText = "Métricas em tempo real agregadas entre todos os visitantes via PostgreSQL Views no Supabase.";
                }

                let fator = 1.0;
                if (filtroDashboardAtual !== 'todos' && Array.isArray(cacheMetricasNuvem.perfilVisitantes)) {
                    const perfis = cacheMetricasNuvem.perfilVisitantes;
                    const totalGeral = perfis.reduce((s, r) => s + Number(r.total_eventos || 0), 0);
                    if (totalGeral > 0) {
                        if (filtroDashboardAtual === 'morador') {
                            const rM = perfis.find(r => r.segmento === 'morador');
                            fator = rM ? (Number(rM.total_eventos) / totalGeral) : 0.5;
                        } else if (filtroDashboardAtual === 'turista') {
                            const rT = perfis.filter(r => r.segmento.includes('turista'));
                            const somaT = rT.reduce((s, r) => s + Number(r.total_eventos || 0), 0);
                            fator = somaT > 0 ? (somaT / totalGeral) : 0.5;
                        }
                    }
                }

                // 1. Ranking de Acessos da Nuvem
                const rankingA = poisNuvem
                    .map(p => ({
                        id: p.poi_id,
                        titulo: p.titulo,
                        acessos: Math.max(0, Math.round((p.total_visualizacoes || 0) * fator))
                    }))
                    .sort((a, b) => b.acessos - a.acessos);

                const maxA = rankingA[0]?.acessos || 1;
                let htmlA = '';
                rankingA.slice(0, 5).forEach((item, idx) => {
                    const pct = item.acessos > 0 ? Math.round((item.acessos / maxA) * 100) : 0;
                    htmlA += `
                        <div>
                            <div class="flex justify-between items-baseline gap-2 text-xs mb-1">
                                <span class="font-medium text-ink truncate">${idx + 1}. ${item.titulo}</span>
                                <span class="font-mono text-ink-secondary tabular-nums shrink-0">${item.acessos}</span>
                            </div>
                            <div class="w-full bg-paper-raised h-1.5 rounded-full overflow-hidden">
                                <div class="bg-carmim h-full rounded-full transition-[width] duration-300 ease-editorial" style="width: ${pct}%"></div>
                            </div>
                        </div>
                    `;
                });
                listaAcessos.innerHTML = htmlA;
                if (totalAcessosEl) {
                    const somaAcessos = rankingA.reduce((s, i) => s + i.acessos, 0);
                    totalAcessosEl.innerText = String(somaAcessos);
                }

                // 2. Ranking de Permanência (Dwell) da Nuvem
                const rankingD = poisNuvem
                    .map(p => ({
                        id: p.poi_id,
                        titulo: p.titulo,
                        minutos: Math.round(((p.tempo_total_permanencia_segundos || 0) * fator) / 60)
                    }))
                    .sort((a, b) => b.minutos - a.minutos);

                const maxD = rankingD[0]?.minutos || 1;
                let htmlD = '';
                rankingD.slice(0, 5).forEach((item, idx) => {
                    const pct = item.minutos > 0 ? Math.round((item.minutos / maxD) * 100) : 0;
                    htmlD += `
                        <div>
                            <div class="flex justify-between items-baseline gap-2 text-xs mb-1">
                                <span class="font-normal text-ink-secondary truncate">${idx + 1}. ${item.titulo}</span>
                                <span class="font-mono text-ink-muted tabular-nums shrink-0">${item.minutos} min</span>
                            </div>
                            <div class="w-full bg-paper-raised h-1.5 rounded-full overflow-hidden">
                                <div class="bg-ink/40 h-full rounded-full transition-[width] duration-300 ease-editorial" style="width: ${pct}%"></div>
                            </div>
                        </div>
                    `;
                });
                listaDwell.innerHTML = htmlD;
                if (totalDwellEl) {
                    const somaMin = rankingD.reduce((s, i) => s + i.minutos, 0);
                    totalDwellEl.innerText = `${somaMin} min`;
                }
                return;
            }
        }

        // Modo de Contingência / Fallback Local (Sessão do Dispositivo)
        const stats = (typeof telemetry !== 'undefined') ? telemetry.obterEstatisticas() : { acessos: {}, dwellTime: {} };
        const listaPois = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pontosDeInteresse !== 'undefined' ? pontosDeInteresse : []);
        if (listaPois.length === 0) return;

        if (fonteLabel) fonteLabel.innerText = "Apenas dispositivo";
        if (escopoLabel) escopoLabel.innerText = "Escopo: sessão local";
        if (totalAcessosLabel) totalAcessosLabel.innerText = "Visualizações locais";
        if (notaLabel) {
            notaLabel.innerText = "Estes indicadores refletem a telemetria da sessão local. Ao carregar a nuvem, serão exibidas as métricas consolidadas.";
        }

        const ativoNoFiltro = correspondeAoFiltroLocal();

        const rankingAcessos = listaPois.map(p => {
            const id = String(p.id);
            const acessos = ativoNoFiltro ? (stats.acessos[id] || 0) : 0;
            return {
                id: p.id,
                titulo: p.titulo,
                acessos
            };
        }).sort((a, b) => b.acessos - a.acessos);

        const totalAcessosReal = rankingAcessos.reduce((soma, item) => soma + item.acessos, 0);
        const maxAcessos = rankingAcessos[0]?.acessos || 1;

        let htmlA = '';
        rankingAcessos.slice(0, 5).forEach((item, idx) => {
            const pct = item.acessos > 0 ? Math.round((item.acessos / maxAcessos) * 100) : 0;
            htmlA += `
                <div>
                    <div class="flex justify-between items-baseline gap-2 text-xs mb-1">
                        <span class="font-medium text-ink truncate">${idx + 1}. ${item.titulo}</span>
                        <span class="font-mono text-ink-secondary tabular-nums shrink-0">${item.acessos}</span>
                    </div>
                    <div class="w-full bg-paper-raised h-1.5 rounded-full overflow-hidden">
                        <div class="bg-carmim h-full rounded-full transition-[width] duration-300 ease-editorial" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        });
        listaAcessos.innerHTML = htmlA;
        if (totalAcessosEl) totalAcessosEl.innerText = String(totalAcessosReal);

        const rankingDwell = listaPois.map(p => {
            const id = String(p.id);
            const msBase = ativoNoFiltro ? (stats.dwellTime[id] || 0) : 0;
            const minutos = Math.round(msBase / 60000);
            return {
                id: p.id,
                titulo: p.titulo,
                minutos
            };
        }).sort((a, b) => b.minutos - a.minutos);

        const maxDwell = rankingDwell[0]?.minutos || 1;
        let htmlD = '';
        rankingDwell.slice(0, 5).forEach((item, idx) => {
            const pct = item.minutos > 0 ? Math.round((item.minutos / maxDwell) * 100) : 0;
            htmlD += `
                <div>
                    <div class="flex justify-between items-baseline gap-2 text-xs mb-1">
                        <span class="font-normal text-ink-secondary truncate">${idx + 1}. ${item.titulo}</span>
                        <span class="font-mono text-ink-muted tabular-nums shrink-0">${item.minutos} min</span>
                    </div>
                    <div class="w-full bg-paper-raised h-1.5 rounded-full overflow-hidden">
                        <div class="bg-ink/40 h-full rounded-full transition-[width] duration-300 ease-editorial" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        });
        listaDwell.innerHTML = htmlD;

        const totalDwellMinutos = ativoNoFiltro
            ? listaPois.reduce((soma, p) => soma + ((stats.dwellTime[String(p.id)] || 0) / 60000), 0)
            : 0;
        if (totalDwellEl) {
            totalDwellEl.innerText = `${Math.round(totalDwellMinutos)} min`;
        }
    }

    return {
        abrirDashboardCuradoria,
        abrirModalDashboardCuradoria,
        fecharDashboardCuradoria,
        filtrarDashboard,
        renderizarGraficosDashboard
    };
})();

// Exportações globais para compatibilidade retroativa
window.DashboardModule = DashboardModule;
window.abrirDashboardCuradoria = DashboardModule.abrirDashboardCuradoria;
window.abrirModalDashboardCuradoria = DashboardModule.abrirModalDashboardCuradoria;
window.fecharDashboardCuradoria = DashboardModule.fecharDashboardCuradoria;
window.filtrarDashboard = DashboardModule.filtrarDashboard;
window.renderizarGraficosDashboard = DashboardModule.renderizarGraficosDashboard;
