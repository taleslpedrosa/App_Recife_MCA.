// Módulo Desacoplado: Passaporte Cultural & Gamificação Histórica
// Projeto: Recife: Museu a Céu Aberto (MCA)

const PassportModule = (() => {
    let roteiroCertificadoAtivo = null;

    function obterLocaisVisitados() {
        if (typeof store !== 'undefined' && Array.isArray(store.carimbosVisitados)) {
            return store.carimbosVisitados;
        }
        try {
            const salvo = localStorage.getItem('recife_mca_passaporte');
            return salvo ? JSON.parse(salvo) : [];
        } catch (e) {
            console.warn('Erro ao ler passaporte do localStorage:', e);
            return [];
        }
    }

    function obterRoteirosAtivos() {
        if (typeof store !== 'undefined' && store.state?.roteiros && Object.keys(store.state.roteiros).length > 0) {
            return store.state.roteiros;
        }
        return typeof roteiros !== 'undefined' ? roteiros : {};
    }

    function alternarCarimboPassaporte() {
        const poi = typeof openedPoi !== 'undefined' ? openedPoi : null;
        if (!poi) return false;

        let resultado = false;
        if (typeof store !== 'undefined' && store.toggleVisitado) {
            resultado = store.toggleVisitado(poi.id);
        } else {
            const visitados = obterLocaisVisitados().slice();
            const id = poi.id;
            const index = visitados.indexOf(id);
            if (index > -1) {
                visitados.splice(index, 1);
                resultado = false;
            } else {
                visitados.push(id);
                resultado = true;
            }
            try {
                localStorage.setItem('recife_mca_passaporte', JSON.stringify(visitados));
            } catch (e) {
                console.warn('[MCA Passport] Erro ao salvar passaporte localmente:', e);
            }
        }

        atualizarEstadoBotaoCarimbo();
        atualizarInterfacePassaporte();

        if (typeof filtrarGeral === 'function' && (typeof isRouteMode === 'undefined' || !isRouteMode)) {
            filtrarGeral(true);
        }

        return resultado;
    }

    function atualizarEstadoBotaoCarimbo() {
        const poi = typeof openedPoi !== 'undefined' ? openedPoi : null;
        const btn = document.getElementById('btn-carimbar-passaporte');
        const ico = document.getElementById('ico-carimbo-passaporte');
        const txt = document.getElementById('txt-carimbo-passaporte');
        if (!btn || !ico || !txt || !poi) return;

        const visitados = obterLocaisVisitados();
        const jaVisitou = visitados.includes(poi.id);
        const labelCarimbado = typeof i18n !== 'undefined' ? i18n.t('btnCarimbado') : 'Local carimbado no Passaporte';
        const labelCarimbar = typeof i18n !== 'undefined' ? i18n.t('btnCarimbar') : 'Carimbar visita no Passaporte';

        if (jaVisitou) {
            btn.className = "w-full mt-3 h-10 px-4 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.99] border bg-moss-soft hover:bg-moss/15 border-moss/30 text-moss";
            ico.className = "material-symbols-outlined text-[18px] text-moss";
            ico.innerText = "check_circle";
            txt.innerText = labelCarimbado;
        } else {
            btn.className = "w-full mt-3 h-10 px-4 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.99] border border-ink/15 bg-paper-card hover:bg-paper-raised text-ink";
            ico.className = "material-symbols-outlined text-[18px] text-carmim";
            ico.innerText = "bookmark_add";
            txt.innerText = labelCarimbar;
        }
    }

    function atualizarInterfacePassaporte() {
        const listaPois = typeof obterListaPois === 'function' ? obterListaPois() : (typeof pois !== 'undefined' ? pois : []);
        const contador = document.getElementById('passaporte-contador');
        const contadorDetalhe = document.getElementById('passaporte-contador-detalhe');
        const barra = document.getElementById('passaporte-barra');
        const listaRoteiros = document.getElementById('passaporte-roteiros-lista');
        if (!contador || !barra || listaPois.length === 0) return;

        const visitados = obterLocaisVisitados();
        const totalPois = listaPois.length;
        const totalVisitados = visitados.length;
        const porcentagem = Math.min(100, Math.round((totalVisitados / totalPois) * 100));

        contador.innerText = `${totalVisitados}/${totalPois}`;
        if (contadorDetalhe) contadorDetalhe.innerText = `${totalVisitados}/${totalPois}`;
        barra.style.width = `${porcentagem}%`;

        const roteirosAtivos = obterRoteirosAtivos();
        if (listaRoteiros && Object.keys(roteirosAtivos).length > 0) {
            listaRoteiros.innerHTML = '';
            Object.keys(roteirosAtivos).forEach(chave => {
                const rot = roteirosAtivos[chave];
                if (!rot || !Array.isArray(rot.routeIds)) return;
                const visitadosNoRoteiro = rot.routeIds.filter(id => visitados.includes(id)).length;
                const totalNoRoteiro = rot.routeIds.length;
                const concluido = totalNoRoteiro > 0 && visitadosNoRoteiro === totalNoRoteiro;

                if (concluido) {
                    const card = document.createElement('div');
                    card.className = 'flex items-center justify-between gap-2 p-3 rounded-xl border border-carmim/25 bg-carmim-soft/60';

                    const esquerda = document.createElement('div');
                    esquerda.className = 'flex items-center gap-2.5 min-w-0';

                    const ico = document.createElement('span');
                    ico.className = 'material-symbols-outlined text-[18px] text-carmim shrink-0';
                    ico.setAttribute('aria-hidden', 'true');
                    ico.textContent = 'workspace_premium';

                    const info = document.createElement('div');
                    info.className = 'min-w-0';

                    const tituloR = document.createElement('span');
                    tituloR.className = 'text-[13px] font-medium text-ink block truncate';
                    tituloR.textContent = rot.name;

                    const contagemR = document.createElement('span');
                    contagemR.className = 'font-mono text-xs tabular-nums text-carmim';
                    contagemR.textContent = `${visitadosNoRoteiro}/${totalNoRoteiro} concluído`;

                    info.appendChild(tituloR);
                    info.appendChild(contagemR);
                    esquerda.appendChild(ico);
                    esquerda.appendChild(info);

                    const btnCert = document.createElement('button');
                    btnCert.type = 'button';
                    btnCert.className = 'shrink-0 h-9 px-3 rounded-lg bg-carmim hover:bg-carmim-hover text-paper-card text-xs font-medium transition-colors duration-150';
                    btnCert.textContent = 'Certificado';
                    btnCert.addEventListener('click', () => exibirCertificado(chave));

                    card.appendChild(esquerda);
                    card.appendChild(btnCert);
                    listaRoteiros.appendChild(card);
                } else {
                    const pctR = totalNoRoteiro > 0 ? Math.round((visitadosNoRoteiro / totalNoRoteiro) * 100) : 0;
                    const card = document.createElement('div');
                    card.className = 'p-3 rounded-xl border border-ink/10 bg-paper';

                    const head = document.createElement('div');
                    head.className = 'flex justify-between items-center mb-1.5';

                    const tituloR = document.createElement('span');
                    tituloR.className = 'text-[13px] font-medium text-ink';
                    tituloR.textContent = rot.name;

                    const contagemR = document.createElement('span');
                    contagemR.className = 'font-mono text-xs tabular-nums text-ink-muted';
                    contagemR.textContent = `${visitadosNoRoteiro}/${totalNoRoteiro}`;

                    head.appendChild(tituloR);
                    head.appendChild(contagemR);

                    const track = document.createElement('div');
                    track.className = 'w-full bg-paper-raised h-1.5 rounded-full overflow-hidden';

                    const fill = document.createElement('div');
                    fill.className = 'bg-ink/60 h-full rounded-full transition-[width] duration-300 ease-editorial';
                    fill.style.width = `${pctR}%`;

                    track.appendChild(fill);
                    card.appendChild(head);
                    card.appendChild(track);
                    listaRoteiros.appendChild(card);
                }
            });
        }
    }

    function abrirModalPassaporte() {
        atualizarInterfacePassaporte();
        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.abrirModalPorId === 'function') {
            ModalsModule.abrirModalPorId('modal-passaporte');
        } else {
            const modal = document.getElementById('modal-passaporte');
            if (modal) {
                modal.classList.remove('hidden');
                modal.setAttribute('aria-hidden', 'false');
            }
        }
        if (typeof toggleMenu === 'function' && document.getElementById('side-menu')?.classList.contains('is-open')) {
            toggleMenu();
        }
    }

    function fecharModalPassaporte() {
        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.fecharModalPorId === 'function') {
            ModalsModule.fecharModalPorId('modal-passaporte');
        } else {
            const modal = document.getElementById('modal-passaporte');
            if (modal) {
                modal.classList.add('hidden');
                modal.setAttribute('aria-hidden', 'true');
            }
        }
    }

    function exibirCertificado(roteiroChave) {
        const roteirosAtivos = obterRoteirosAtivos();
        const modal = document.getElementById('modal-certificado');
        const tituloEl = document.getElementById('cert-roteiro-nome');
        const dataEl = document.getElementById('cert-data');
        if (!modal || !roteirosAtivos[roteiroChave]) return;

        roteiroCertificadoAtivo = roteirosAtivos[roteiroChave];
        if (tituloEl) tituloEl.innerText = roteiroCertificadoAtivo.name;
        if (dataEl) {
            const hoje = new Date();
            dataEl.innerText = hoje.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
        }

        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.abrirModalPorId === 'function') {
            ModalsModule.abrirModalPorId('modal-certificado');
        } else {
            modal.classList.remove('hidden');
        }
    }

    function fecharCertificado() {
        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.fecharModalPorId === 'function') {
            ModalsModule.fecharModalPorId('modal-certificado');
        } else {
            const modal = document.getElementById('modal-certificado');
            if (modal) modal.classList.add('hidden');
        }
        roteiroCertificadoAtivo = null;
    }

    function compartilharCertificado() {
        if (!roteiroCertificadoAtivo) return;
        const texto = `Concluí o roteiro "${roteiroCertificadoAtivo.name}" no Recife: Museu a Céu Aberto.`;
        const url = window.location.origin + window.location.pathname;

        if (navigator.share) {
            navigator.share({
                title: `Certificado de conclusão - ${roteiroCertificadoAtivo.name}`,
                text: texto,
                url
            }).catch(() => {});
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(`${texto}\n${url}`).then(() => {
                alert('Texto do certificado copiado para a área de transferência.');
            });
        }
    }

    function baixarImagemCertificado() {
        if (!roteiroCertificadoAtivo || typeof document === 'undefined') return;
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1350;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Fundo papel quente e moldura dupla editorial
        ctx.fillStyle = '#f7f4ee';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 10;
        ctx.strokeRect(48, 48, 984, 1254);

        ctx.strokeStyle = 'rgba(31, 27, 22, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(72, 72, 936, 1206);

        ctx.fillStyle = '#881337';
        ctx.font = '600 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PASSAPORTE CULTURAL DO RECIFE', 540, 220);

        ctx.fillStyle = '#1f1b16';
        ctx.font = '600 58px Georgia, serif';
        ctx.fillText('Certificado de Percurso', 540, 320);

        ctx.fillStyle = '#5e554a';
        ctx.font = '400 32px sans-serif';
        ctx.fillText('Roteiro concluído a pé no Recife: Museu a Céu Aberto', 540, 460);

        ctx.fillStyle = '#881337';
        ctx.font = '700 54px Georgia, serif';
        ctx.fillText(String(roteiroCertificadoAtivo.name || 'Circuito Cultural'), 540, 620);

        const totalParadas = Array.isArray(roteiroCertificadoAtivo.routeIds) ? roteiroCertificadoAtivo.routeIds.length : 0;
        ctx.fillStyle = '#1f1b16';
        ctx.font = '500 30px monospace';
        ctx.fillText(`${totalParadas}/${totalParadas} marcos históricos carimbados`, 540, 740);

        const dataTxt = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
        ctx.fillStyle = '#5e554a';
        ctx.font = '400 28px monospace';
        ctx.fillText(`Recife, PE - ${dataTxt}`, 540, 1080);

        ctx.fillStyle = '#7b7266';
        ctx.font = '400 22px monospace';
        ctx.fillText('recife.museuaceuaberto.org', 540, 1180);

        const link = document.createElement('a');
        link.download = `certificado-${String(roteiroCertificadoAtivo.name || 'recife-mca').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        link.remove();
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
        compartilharCertificado,
        baixarImagemCertificado
    };
})();

// Exportações globais para compatibilidade com chamadas JS e delegação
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
window.baixarImagemCertificado = PassportModule.baixarImagemCertificado;
