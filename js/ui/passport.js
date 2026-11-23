// Módulo Desacoplado: Passaporte Cultural & Gamificação Histórica
// Projeto: Recife: Museu a Céu Aberto (untangle-codebase)

const PassportModule = (() => {
    let roteiroCertificadoAtivo = null;

    function obterLocaisVisitados() {
        try {
            const salvo = localStorage.getItem('recife_mca_passaporte');
            return salvo ? JSON.parse(salvo) : [];
        } catch (e) {
            console.warn('Erro ao ler passaporte do localStorage:', e);
            return [];
        }
    }

    function salvarLocaisVisitados(visitados) {
        try {
            localStorage.setItem('recife_mca_passaporte', JSON.stringify(visitados));
        } catch (e) {
            console.warn('Erro ao salvar carimbo no passaporte:', e);
        }
    }

    function alternarCarimboPassaporte() {
        const poi = typeof openedPoi !== 'undefined' ? openedPoi : null;
        if (!poi) return;

        const visitados = obterLocaisVisitados();
        const id = poi.id;
        const index = visitados.indexOf(id);

        if (index > -1) {
            visitados.splice(index, 1);
        } else {
            visitados.push(id);
        }

        salvarLocaisVisitados(visitados);
        atualizarEstadoBotaoCarimbo();
        atualizarInterfacePassaporte();

        if (typeof store !== 'undefined' && store.emit) {
            store.emit('passport:updated', { visitados, lastPoiId: id });
        }
    }

    function atualizarEstadoBotaoCarimbo() {
        const poi = typeof openedPoi !== 'undefined' ? openedPoi : null;
        const btn = document.getElementById('btn-carimbar-passaporte');
        const ico = document.getElementById('ico-carimbo-passaporte');
        const txt = document.getElementById('txt-carimbo-passaporte');
        if (!btn || !ico || !txt || !poi) return;

        const visitados = obterLocaisVisitados();
        const jaVisitou = visitados.includes(poi.id);

        if (jaVisitou) {
            btn.className = "w-full mt-3 h-10 px-4 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.99] border bg-moss-soft hover:bg-moss/15 border-moss/30 text-moss";
            ico.className = "material-symbols-outlined text-[18px] text-moss";
            ico.innerText = "check_circle";
            txt.innerText = "Local carimbado no Passaporte";
        } else {
            btn.className = "w-full mt-3 h-10 px-4 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.99] border border-ink/15 bg-paper-card hover:bg-paper-raised text-ink";
            ico.className = "material-symbols-outlined text-[18px] text-carmim";
            ico.innerText = "bookmark_add";
            txt.innerText = "Carimbar visita no Passaporte";
        }
    }

    function atualizarInterfacePassaporte() {
        const listaPois = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pontosDeInteresse !== 'undefined' ? pontosDeInteresse : []);
        const contador = document.getElementById('passaporte-contador');
        const contadorDetalhe = document.getElementById('passaporte-contador-detalhe');
        const barra = document.getElementById('passaporte-barra');
        const listaRoteiros = document.getElementById('passaporte-roteiros-lista');
        if (!contador || !barra || listaPois.length === 0) return;

        const visitados = obterLocaisVisitados();
        const totalPois = listaPois.length || 54;
        const totalVisitados = visitados.length;
        const porcentagem = Math.min(100, Math.round((totalVisitados / totalPois) * 100));

        contador.innerText = `${totalVisitados}/${totalPois}`;
        if (contadorDetalhe) contadorDetalhe.innerText = `${totalVisitados}/${totalPois}`;
        barra.style.width = `${porcentagem}%`;

        if (listaRoteiros && typeof roteiros !== 'undefined') {
            let htmlR = '';
            Object.keys(roteiros).forEach(chave => {
                const rot = roteiros[chave];
                if (!rot || !rot.routeIds) return;
                const visitadosNoRoteiro = rot.routeIds.filter(id => visitados.includes(id)).length;
                const totalNoRoteiro = rot.routeIds.length;
                const concluido = totalNoRoteiro > 0 && visitadosNoRoteiro === totalNoRoteiro;

                if (concluido) {
                    htmlR += `
                        <div class="flex items-center justify-between gap-2 p-3 rounded-xl border border-carmim/25 bg-carmim-soft/60">
                            <div class="flex items-center gap-2.5 min-w-0">
                                <span class="material-symbols-outlined text-[18px] text-carmim shrink-0" aria-hidden="true">workspace_premium</span>
                                <div class="min-w-0">
                                    <span class="text-[13px] font-medium text-ink block truncate">${rot.name}</span>
                                    <span class="font-mono text-xs tabular-nums text-carmim">${visitadosNoRoteiro}/${totalNoRoteiro} concluído</span>
                                </div>
                            </div>
                            <button onclick="exibirCertificado('${chave}')" class="shrink-0 h-8 px-3 rounded-lg bg-carmim hover:bg-carmim-hover text-paper-card text-xs font-medium transition-colors duration-150">
                                Certificado
                            </button>
                        </div>
                    `;
                } else {
                    const pctR = totalNoRoteiro > 0 ? Math.round((visitadosNoRoteiro / totalNoRoteiro) * 100) : 0;
                    htmlR += `
                        <div class="p-3 rounded-xl border border-ink/10 bg-paper">
                            <div class="flex justify-between items-center mb-1.5">
                                <span class="text-[13px] font-medium text-ink">${rot.name}</span>
                                <span class="font-mono text-xs tabular-nums text-ink-muted">${visitadosNoRoteiro}/${totalNoRoteiro}</span>
                            </div>
                            <div class="w-full bg-paper-raised h-1.5 rounded-full overflow-hidden">
                                <div class="bg-ink/60 h-full rounded-full transition-[width] duration-300 ease-editorial" style="width: ${pctR}%"></div>
                            </div>
                        </div>
                    `;
                }
            });
            listaRoteiros.innerHTML = htmlR;
        }
    }

    function abrirModalPassaporte() {
        atualizarInterfacePassaporte();
        const modal = document.getElementById('modal-passaporte');
        if (modal) {
            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
        }
        if (typeof toggleMenu === 'function' && document.getElementById('side-menu')?.classList.contains('is-open')) {
            toggleMenu();
        }
    }

    function fecharModalPassaporte() {
        const modal = document.getElementById('modal-passaporte');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    function exibirCertificado(roteiroChave) {
        const modal = document.getElementById('modal-certificado');
        const tituloEl = document.getElementById('cert-roteiro-nome');
        const dataEl = document.getElementById('cert-data');
        if (!modal || typeof roteiros === 'undefined' || !roteiros[roteiroChave]) return;

        roteiroCertificadoAtivo = roteiros[roteiroChave];
        if (tituloEl) tituloEl.innerText = roteiroCertificadoAtivo.name;
        if (dataEl) {
            const hoje = new Date();
            dataEl.innerText = hoje.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
        }

        modal.classList.remove('hidden');
    }

    function fecharCertificado() {
        const modal = document.getElementById('modal-certificado');
        if (modal) modal.classList.add('hidden');
        roteiroCertificadoAtivo = null;
    }

    function compartilharCertificado() {
        if (!roteiroCertificadoAtivo) return;
        const texto = `Concluí o roteiro "${roteiroCertificadoAtivo.name}" no Recife: Museu a Céu Aberto.`;
        const url = window.location.origin + window.location.pathname;

        if (navigator.share) {
            navigator.share({
                title: `Certificado de conclusão — ${roteiroCertificadoAtivo.name}`,
                text: texto,
                url: url
            }).catch(() => {});
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(`${texto}\n${url}`).then(() => {
                alert('Texto do certificado copiado para a área de transferência.');
            });
        }
    }

    return {
        obterLocaisVisitados,
        alternarCarimboPassaporte,
        atualizarEstadoBotaoCarimbo,
        atualizarInterfacePassaporte,
        abrirModalPassaporte,
        fecharModalPassaporte,
        exibirCertificado,
        fecharCertificado,
        compartilharCertificado
    };
})();

// Exportações globais para compatibilidade retroativa
window.PassportModule = PassportModule;
window.obterLocaisVisitados = PassportModule.obterLocaisVisitados;
window.alternarCarimboPassaporte = PassportModule.alternarCarimboPassaporte;
window.atualizarEstadoBotaoCarimbo = PassportModule.atualizarEstadoBotaoCarimbo;
window.atualizarInterfacePassaporte = PassportModule.atualizarInterfacePassaporte;
window.abrirModalPassaporte = PassportModule.abrirModalPassaporte;
window.fecharModalPassaporte = PassportModule.fecharModalPassaporte;
window.exibirCertificado = PassportModule.exibirCertificado;
window.fecharCertificado = PassportModule.fecharCertificado;
window.compartilharCertificado = PassportModule.compartilharCertificado;
