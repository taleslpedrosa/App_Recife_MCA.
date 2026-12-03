// Módulo de Notas Pessoais de Campo e Colaboração Cidadã (REST API + Fila Offline)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const NotesModule = {
    notaPrefix: 'recife_mca_nota_',
    queueStorageKey: 'recife_mca_colab_fila',
    onlineListenerVinculado: false,

    vincularSincronizacaoOnline() {
        if (this.onlineListenerVinculado || typeof window === 'undefined') return;
        this.onlineListenerVinculado = true;
        window.addEventListener('online', () => {
            this.sincronizarFilaOffline();
        });
    },

    carregarNotaPoi(poiId) {
        this.vincularSincronizacaoOnline();
        let texto = '';
        try {
            texto = localStorage.getItem(`${this.notaPrefix}${poiId}`) || '';
        } catch (e) {
            console.warn('[MCA Notes] Erro ao ler nota local:', e);
        }

        const campoNota = document.getElementById('poi-comentario-input');
        const badgeSalvo = document.getElementById('poi-nota-status');

        if (campoNota) campoNota.value = texto;
        if (badgeSalvo) badgeSalvo.classList.toggle('hidden', !texto.trim());
    },

    salvarNotaPoi(textoOpcional) {
        if (typeof openedPoi === 'undefined' || !openedPoi) return;
        const poiId = openedPoi.id;
        const campoNota = document.getElementById('poi-comentario-input');
        const badgeSalvo = document.getElementById('poi-nota-status');

        const valorBruto = typeof textoOpcional === 'string' ? textoOpcional : (campoNota ? campoNota.value : '');
        const valorLimpo = typeof valorBruto === 'string' ? valorBruto : '';

        try {
            if (valorLimpo.trim()) {
                localStorage.setItem(`${this.notaPrefix}${poiId}`, valorLimpo.trim());
            } else {
                localStorage.removeItem(`${this.notaPrefix}${poiId}`);
            }
        } catch (e) {
            console.warn('[MCA Notes] Erro ao salvar nota localmente:', e);
        }

        if (badgeSalvo) badgeSalvo.classList.toggle('hidden', !valorLimpo.trim());

        if (typeof syncManager !== 'undefined') {
            if (valorLimpo.trim() && typeof syncManager.salvarNotaNuvem === 'function') {
                syncManager.salvarNotaNuvem(poiId, valorLimpo.trim());
            } else if (!valorLimpo.trim() && typeof syncManager.removerNotaNuvem === 'function') {
                syncManager.removerNotaNuvem(poiId);
            }
        }
    },

    limparNotaPoi() {
        if (typeof openedPoi === 'undefined' || !openedPoi) return;
        const campo = document.getElementById('poi-comentario-input');
        if (campo) campo.value = '';
        this.salvarNotaPoi('');
    },

    abrirModalColaborar() {
        this.vincularSincronizacaoOnline();
        const modal = document.getElementById('modal-colaborar');
        const poiNome = document.getElementById('colaborar-poi-nome');
        const feedback = document.getElementById('colaborar-feedback');
        if (!modal) return;

        if (poiNome) {
            poiNome.innerText = (typeof openedPoi !== 'undefined' && openedPoi)
                ? openedPoi.titulo
                : 'Acervo Geral do Recife';
        }
        if (feedback) {
            feedback.textContent = '';
            feedback.className = 'hidden text-xs px-3 py-2 rounded-lg border';
        }

        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.abrirModalPorId === 'function') {
            ModalsModule.abrirModalPorId('modal-colaborar');
        } else {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    },

    fecharModalColaborar() {
        if (typeof ModalsModule !== 'undefined' && typeof ModalsModule.fecharModalPorId === 'function') {
            ModalsModule.fecharModalPorId('modal-colaborar');
        } else {
            const modal = document.getElementById('modal-colaborar');
            if (modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        }
    },

    exibirFeedbackColaboracao(mensagem, tipo = 'sucesso') {
        const el = document.getElementById('colaborar-feedback');
        if (!el) return;
        el.textContent = mensagem;
        el.classList.remove('hidden');
        if (tipo === 'erro') {
            el.className = 'text-xs px-3 py-2 rounded-lg border border-terracotta/30 bg-terracotta/10 text-terracotta';
        } else if (tipo === 'aviso') {
            el.className = 'text-xs px-3 py-2 rounded-lg border border-ink/20 bg-paper-raised text-ink-secondary';
        } else {
            el.className = 'text-xs px-3 py-2 rounded-lg border border-moss/30 bg-moss/10 text-moss font-medium';
        }
    },

    obterFilaOffline() {
        try {
            const lista = JSON.parse(localStorage.getItem(this.queueStorageKey) || '[]');
            return Array.isArray(lista) ? lista : [];
        } catch (e) {
            return [];
        }
    },

    enfileirarOffline(payload) {
        try {
            const fila = this.obterFilaOffline();
            fila.push({
                ...payload,
                enfileirado_em: new Date().toISOString()
            });
            localStorage.setItem(this.queueStorageKey, JSON.stringify(fila.slice(-20)));
        } catch (e) {
            console.warn('[MCA Notes] Não foi possível guardar colaboração na fila offline:', e);
        }
    },

    async sincronizarFilaOffline() {
        if (typeof apiClient === 'undefined' || !apiClient.backendUrl || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
            return 0;
        }
        const fila = this.obterFilaOffline();
        if (fila.length === 0) return 0;

        const pendentes = [];
        let enviados = 0;

        for (const item of fila) {
            const res = await apiClient.enviarColaboracaoCidada(item);
            if (res.ok) {
                enviados += 1;
            } else if (!res.offline && typeof res.status === 'number' && res.status >= 400 && res.status < 500) {
                console.warn('[MCA Notes] Item inválido descartado da fila offline:', res.status);
            } else {
                pendentes.push(item);
            }
        }

        try {
            if (pendentes.length > 0) {
                localStorage.setItem(this.queueStorageKey, JSON.stringify(pendentes));
            } else {
                localStorage.removeItem(this.queueStorageKey);
            }
        } catch (e) {}

        return enviados;
    },

    async confirmarEnvioColaboracao() {
        const inputAutor = document.getElementById('colaborar-nome') || document.getElementById('colaborar-autor');
        const inputEmail = document.getElementById('colaborar-email');
        const inputAnexo = document.getElementById('colaborar-anexo');
        const selectTipo = document.getElementById('colaborar-tipo');
        const inputRelato = document.getElementById('colaborar-mensagem') || document.getElementById('colaborar-relato');
        const btnEnviar = document.getElementById('btn-enviar-colaboracao');

        const limparTxt = (v) => (typeof sanitizarString === 'function' ? sanitizarString(v) : String(v || '').replace(/<[^>]*>/g, '').trim());
        const autor = limparTxt(inputAutor?.value || '') || 'Visitante';
        const email = limparTxt(inputEmail?.value || '');
        const anexoUrl = (inputAnexo?.value || '').trim();
        const tipo = limparTxt(selectTipo?.value || '') || 'Outro';
        const relato = limparTxt(inputRelato?.value || '');

        if (!relato || relato.length < 5) {
            this.exibirFeedbackColaboracao('Escreva um breve relato ou informação histórica (mínimo de 5 caracteres) antes de enviar.', 'erro');
            if (inputRelato) inputRelato.focus();
            return false;
        }

        if (relato.length > 5000) {
            this.exibirFeedbackColaboracao('O relato excede o limite de 5000 caracteres. Reduza o texto antes de enviar.', 'erro');
            if (inputRelato) inputRelato.focus();
            return false;
        }

        const payload = {
            poi_id: (typeof openedPoi !== 'undefined' && openedPoi) ? openedPoi.id : null,
            nome_autor: autor,
            email_contato: email || null,
            tipo_contribuicao: tipo,
            relato,
            anexo_url: anexoUrl || null
        };

        const textoOriginal = btnEnviar ? btnEnviar.innerText : '';
        if (btnEnviar) {
            btnEnviar.disabled = true;
            btnEnviar.innerText = 'Enviando...';
        }

        let resultado = { ok: false, offline: true };
        try {
            if (typeof apiClient !== 'undefined' && typeof apiClient.enviarColaboracaoCidada === 'function') {
                resultado = await apiClient.enviarColaboracaoCidada(payload);
            }
        } finally {
            if (btnEnviar) {
                btnEnviar.disabled = false;
                if (textoOriginal) btnEnviar.innerText = textoOriginal;
            }
        }

        if (resultado.ok) {
            this.exibirFeedbackColaboracao(
                typeof i18n !== 'undefined' ? i18n.t('colaboracaoEnviada') : 'Colaboração enviada para análise da curadoria. Obrigado.',
                'sucesso'
            );
            if (inputRelato) inputRelato.value = '';
            if (inputEmail) inputEmail.value = '';
            if (inputAnexo) inputAnexo.value = '';
            if (inputAutor) inputAutor.value = '';
            if (typeof telemetry !== 'undefined' && telemetry.registrarEvento) {
                telemetry.registrarEvento('colaboracao_cidada_enviada', { poiId: payload.poi_id, tipo });
            }
            return true;
        }

        if (!resultado.offline && typeof resultado.status === 'number' && resultado.status >= 400 && resultado.status < 500) {
            this.exibirFeedbackColaboracao(
                'Não foi possível validar os dados informados. Verifique o texto do relato (5 a 5000 caracteres) e os campos opcionais.',
                'erro'
            );
            return false;
        }

        this.enfileirarOffline(payload);
        this.exibirFeedbackColaboracao(
            typeof i18n !== 'undefined' ? i18n.t('colaboracaoOffline') : 'Sem conexão no momento. Seu relato foi salvo no dispositivo e será enviado ao reconectar.',
            'aviso'
        );
        if (inputRelato) inputRelato.value = '';
        return false;
    }
};

window.NotesModule = NotesModule;
window.carregarNotaPoi = (poiId) => NotesModule.carregarNotaPoi(poiId);
window.salvarNotaPoi = (texto) => NotesModule.salvarNotaPoi(texto);
window.limparNotaPoi = () => NotesModule.limparNotaPoi();
window.abrirModalColaborar = () => NotesModule.abrirModalColaborar();
window.fecharModalColaborar = () => NotesModule.fecharModalColaborar();
window.confirmarEnvioColaboracao = () => NotesModule.confirmarEnvioColaboracao();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotesModule;
}
