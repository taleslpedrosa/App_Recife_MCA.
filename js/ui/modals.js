// Gerenciador de Modais Institucionais, Privacidade e Conta/Curadoria
// Projeto: Recife: Museu a Céu Aberto (MCA)

const ModalsModule = {
    ultimoFocoAnterior: null,
    modalIdsTodos: [
        'modal-sobre',
        'modal-privacidade',
        'modal-auth',
        'modal-colaborar',
        'modal-dashboard-curadoria',
        'modal-passaporte',
        'modal-certificado'
    ],
    mapaLabelsPerfil: {
        morador: 'Morador do Recife (identificação automática)',
        turista_nacional: 'Visitante nacional (identificação automática)',
        turista_internacional: 'Visitante internacional (identificação automática)',
        nao_definido: 'Em identificação automática durante a navegação'
    },

    abrirModalPorId(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        if (typeof document !== 'undefined' && document.activeElement && !modal.contains(document.activeElement)) {
            this.ultimoFocoAnterior = document.activeElement;
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.setAttribute('aria-hidden', 'false');

        const primeiroFocavel = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (primeiroFocavel && typeof primeiroFocavel.focus === 'function') {
            primeiroFocavel.focus();
        }
    },

    fecharModalPorId(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        const estavaAberto = !modal.classList.contains('hidden');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modal.setAttribute('aria-hidden', 'true');
        if (estavaAberto && this.ultimoFocoAnterior && typeof this.ultimoFocoAnterior.focus === 'function') {
            this.ultimoFocoAnterior.focus();
            this.ultimoFocoAnterior = null;
        }
    },

    abrirModalSobre() {
        this.abrirModalPorId('modal-sobre');
    },

    fecharModalSobre() {
        this.fecharModalPorId('modal-sobre');
    },

    sincronizarToggleOptOut() {
        const checkbox = document.getElementById('toggle-telemetria-optout');
        const statusEl = document.getElementById('status-telemetria-optout');
        const desativada = typeof telemetry !== 'undefined' && typeof telemetry.isOptOutAtivo === 'function' && telemetry.isOptOutAtivo();
        if (checkbox) checkbox.checked = Boolean(desativada);
        if (statusEl) {
            statusEl.textContent = desativada
                ? 'Telemetria desativada neste dispositivo.'
                : 'Telemetria estatística anônima ativa.';
        }
    },

    alternarOptOutTelemetria(desativar) {
        if (typeof telemetry !== 'undefined' && typeof telemetry.definirOptOut === 'function') {
            telemetry.definirOptOut(Boolean(desativar));
        }
        this.sincronizarToggleOptOut();
    },

    abrirModalPrivacidade() {
        this.sincronizarToggleOptOut();
        this.abrirModalPorId('modal-privacidade');
    },

    fecharModalPrivacidade() {
        this.fecharModalPorId('modal-privacidade');
    },

    atualizarResumoPerfilAutomatico() {
        const tipo = (typeof syncManager !== 'undefined' && syncManager.perfil?.tipoVisitante) || 'nao_definido';
        const chaveI18n = {
            morador: 'morador',
            turista_nacional: 'turistaNacional',
            turista_internacional: 'turistaInternacional',
            nao_definido: 'naoDefinido'
        }[tipo] || 'naoDefinido';

        const label = typeof i18n !== 'undefined'
            ? i18n.t(chaveI18n)
            : (this.mapaLabelsPerfil[tipo] || this.mapaLabelsPerfil.nao_definido);

        const resumoNaoLogado = document.getElementById('auth-perfil-auto-resumo');
        const tipoLogado = document.getElementById('auth-user-tipo');
        if (resumoNaoLogado) resumoNaoLogado.innerText = label;
        if (tipoLogado) tipoLogado.innerText = label;
    },

    abrirModalAuth() {
        const modal = document.getElementById('modal-auth');
        if (!modal) return;

        this.atualizarResumoPerfilAutomatico();

        const painelNaoLogado = document.getElementById('auth-painel-naologado');
        const painelLogado = document.getElementById('auth-painel-logado');
        const logadoBadge = document.getElementById('auth-logado-badge');
        const logadoEmail = document.getElementById('auth-logado-email');
        const logadoDesc = document.getElementById('auth-logado-desc');
        const userRoleEl = document.getElementById('auth-user-role');
        const btnLogout = document.getElementById('btn-auth-logout');
        const otpBox = document.getElementById('auth-otp-container');
        const feedbackEl = document.getElementById('auth-magic-feedback');

        if (otpBox) otpBox.classList.add('hidden');
        if (feedbackEl) {
            feedbackEl.textContent = '';
            feedbackEl.classList.add('hidden');
        }

        const autenticado = typeof syncManager !== 'undefined' && syncManager.isAutenticado();

        if (autenticado && typeof syncManager !== 'undefined') {
            if (painelNaoLogado) painelNaoLogado.classList.add('hidden');
            if (painelLogado) painelLogado.classList.remove('hidden');
            if (logadoBadge) logadoBadge.classList.remove('hidden');
            if (btnLogout) btnLogout.classList.remove('hidden');
            if (logadoEmail) logadoEmail.innerText = syncManager.sessao?.user?.email || 'Conta conectada';
            if (logadoDesc) logadoDesc.innerText = 'Seus carimbos e anotações de campo sincronizam automaticamente com sua conta.';
            if (userRoleEl) userRoleEl.classList.toggle('hidden', !syncManager.isCurador());
        } else {
            if (painelNaoLogado) painelNaoLogado.classList.remove('hidden');
            if (painelLogado) painelLogado.classList.add('hidden');
            if (logadoBadge) logadoBadge.classList.add('hidden');
            if (btnLogout) btnLogout.classList.add('hidden');
            if (userRoleEl) userRoleEl.classList.add('hidden');
        }

        this.abrirModalPorId('modal-auth');
    },

    fecharModalAuth() {
        this.fecharModalPorId('modal-auth');
    },

    async enviarMagicLinkPwa() {
        const inputEmail = document.getElementById('auth-magic-email');
        const feedbackEl = document.getElementById('auth-magic-feedback');
        const otpBox = document.getElementById('auth-otp-container');
        const email = (inputEmail?.value || '').trim();

        if (!email || !email.includes('@')) {
            if (feedbackEl) {
                feedbackEl.textContent = 'Informe um endereço de e-mail válido.';
                feedbackEl.classList.remove('hidden');
            }
            if (inputEmail) inputEmail.focus();
            return;
        }

        if (feedbackEl) {
            feedbackEl.textContent = 'Enviando código de acesso...';
            feedbackEl.classList.remove('hidden');
        }

        const ok = typeof syncManager !== 'undefined' && await syncManager.enviarMagicLink(email);
        if (ok) {
            if (otpBox) otpBox.classList.remove('hidden');
            if (feedbackEl) {
                feedbackEl.textContent = 'Link e código enviados. Verifique seu e-mail.';
                feedbackEl.classList.remove('hidden');
            }
        } else if (feedbackEl) {
            feedbackEl.textContent = 'Não foi possível enviar agora. Tente novamente em instantes.';
            feedbackEl.classList.remove('hidden');
        }
    },

    async validarCodigoOtpPwa() {
        const inputEmail = document.getElementById('auth-magic-email');
        const inputOtp = document.getElementById('auth-otp-token');
        const feedbackEl = document.getElementById('auth-magic-feedback');
        const email = (inputEmail?.value || '').trim();
        const token = (inputOtp?.value || '').trim();

        if (!email || !token) {
            if (feedbackEl) {
                feedbackEl.textContent = 'Preencha o e-mail e o código recebido.';
                feedbackEl.classList.remove('hidden');
            }
            return;
        }

        const ok = typeof syncManager !== 'undefined' && await syncManager.verificarCodigoOtp(email, token);
        if (ok) {
            this.abrirModalAuth();
        } else if (feedbackEl) {
            feedbackEl.textContent = 'Código inválido ou expirado. Solicite um novo link.';
            feedbackEl.classList.remove('hidden');
        }
    },

    limparDadosLocaisMvp() {
        if (!confirm('Apagar passaporte, notas de campo, caches locais e preferências salvos neste dispositivo?')) {
            return;
        }
        try {
            if (typeof localStorage !== 'undefined') {
                Object.keys(localStorage).forEach((chave) => {
                    if (chave.startsWith('recife_mca_') || chave.startsWith('mca_recife_')) {
                        localStorage.removeItem(chave);
                    }
                });
            }
            if (typeof store !== 'undefined') {
                store.carimbosVisitados = [];
            }
            if (typeof PassportModule !== 'undefined' && PassportModule.atualizarInterfacePassaporte) {
                PassportModule.atualizarInterfacePassaporte();
            }
            if (typeof filtrarGeral === 'function') {
                filtrarGeral(true);
            }
            this.fecharModalAuth();
        } catch (e) {
            console.warn('[MCA] Erro ao limpar dados locais:', e);
        }
    },

    vincularEventosGlobais() {
        if (typeof window === 'undefined' || this._eventosVinculados) return;
        this._eventosVinculados = true;

        window.addEventListener('click', (e) => {
            if (e.target && e.target.id && this.modalIdsTodos.includes(e.target.id)) {
                this.fecharModalPorId(e.target.id);
            }
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.modalIdsTodos.forEach(id => this.fecharModalPorId(id));
                return;
            }
            if (e.key === 'Tab' && typeof document !== 'undefined') {
                const abertoId = this.modalIdsTodos.find(id => {
                    const el = document.getElementById(id);
                    return el && !el.classList.contains('hidden');
                });
                if (!abertoId) return;
                const modal = document.getElementById(abertoId);
                const focaveis = modal ? Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null) : [];
                if (focaveis.length === 0) return;
                const primeiro = focaveis[0];
                const ultimo = focaveis[focaveis.length - 1];
                if (e.shiftKey && document.activeElement === primeiro) {
                    e.preventDefault();
                    ultimo.focus();
                } else if (!e.shiftKey && document.activeElement === ultimo) {
                    e.preventDefault();
                    primeiro.focus();
                }
            }
        });
    }
};

ModalsModule.vincularEventosGlobais();

// Exportações globais para chamadas HTML e callbacks em sync.js
window.ModalsModule = ModalsModule;
window.abrirSobre = () => ModalsModule.abrirModalSobre();
window.fecharSobre = () => ModalsModule.fecharModalSobre();
window.abrirModalSobre = () => ModalsModule.abrirModalSobre();
window.fecharModalSobre = () => ModalsModule.fecharModalSobre();
window.abrirModalPrivacidade = () => ModalsModule.abrirModalPrivacidade();
window.fecharModalPrivacidade = () => ModalsModule.fecharModalPrivacidade();
window.abrirModalAuth = () => ModalsModule.abrirModalAuth();
window.fecharModalAuth = () => ModalsModule.fecharModalAuth();
window.enviarMagicLinkPwa = () => ModalsModule.enviarMagicLinkPwa();
window.validarCodigoOtpPwa = () => ModalsModule.validarCodigoOtpPwa();
window.limparDadosLocaisMvp = () => ModalsModule.limparDadosLocaisMvp();
window.alternarOptOutTelemetria = (val) => ModalsModule.alternarOptOutTelemetria(val);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModalsModule;
}
