// Módulo Desacoplado: Gerenciamento de Diálogos e Modais
// Projeto: Recife: Museu a Céu Aberto (untangle-codebase)

const ModalsModule = (() => {
    function abrirSobre() {
        const modal = document.getElementById('modal-sobre');
        if (modal) modal.classList.remove('hidden');
        if (typeof toggleMenu === 'function' && document.getElementById('side-menu')?.classList.contains('is-open')) {
            toggleMenu();
        }
    }

    function fecharSobre() {
        const modal = document.getElementById('modal-sobre');
        if (modal) modal.classList.add('hidden');
    }

    function abrirModalPrivacidade() {
        const modal = document.getElementById('modal-privacidade');
        if (modal) modal.classList.remove('hidden');
    }

    function fecharModalPrivacidade() {
        const modal = document.getElementById('modal-privacidade');
        if (modal) modal.classList.add('hidden');
    }

    function abrirModalAuth() {
        const modal = document.getElementById('modal-auth');
        if (!modal) return;

        const divLogado = document.getElementById('auth-painel-logado');
        const divNaoLogado = document.getElementById('auth-painel-naologado');
        const badgeNuvem = document.getElementById('auth-logado-badge');
        const emailTitulo = document.getElementById('auth-logado-email');
        const descTexto = document.getElementById('auth-logado-desc');
        const btnLogout = document.getElementById('btn-auth-logout');
        const badgeRole = document.getElementById('auth-user-role');
        const elTipo = document.getElementById('auth-user-tipo');

        const mapTipo = {
            morador: 'Morador da cidade',
            turista_nacional: 'Turista brasileiro',
            turista_internacional: 'Turista internacional',
            nao_definido: 'Não especificado'
        };

        const isLogadoNuvem = (typeof syncManager !== 'undefined') && syncManager.isAutenticado();
        const tipoVisitante = (typeof syncManager !== 'undefined') ? syncManager.perfil?.tipoVisitante : null;
        const perfilConfigurado = Boolean(tipoVisitante && tipoVisitante !== 'nao_definido');

        if (isLogadoNuvem) {
            if (divLogado) divLogado.classList.remove('hidden');
            if (divNaoLogado) divNaoLogado.classList.add('hidden');
            if (badgeNuvem) badgeNuvem.classList.remove('hidden');
            if (emailTitulo) emailTitulo.innerText = syncManager.sessao.user?.email || 'Conta Conectada';
            if (descTexto) descTexto.innerText = 'Carimbos e notas sincronizados em tempo real com o banco de dados.';
            if (btnLogout) btnLogout.classList.remove('hidden');
            if (badgeRole) {
                badgeRole.classList.toggle('hidden', !syncManager.isCurador());
            }
            if (elTipo) {
                elTipo.innerText = mapTipo[syncManager.perfil.tipoVisitante] || 'Visitante';
            }
        } else if (perfilConfigurado) {
            if (divLogado) divLogado.classList.remove('hidden');
            if (divNaoLogado) divNaoLogado.classList.add('hidden');
            if (badgeNuvem) badgeNuvem.classList.add('hidden');
            if (emailTitulo) emailTitulo.innerText = 'Perfil local';
            if (descTexto) descTexto.innerText = 'Perfil e visitas salvos somente neste dispositivo.';
            if (btnLogout) btnLogout.classList.add('hidden');
            if (badgeRole) badgeRole.classList.add('hidden');
            if (elTipo) {
                elTipo.innerText = mapTipo[syncManager.perfil.tipoVisitante] || 'Visitante';
            }
        } else {
            if (divLogado) divLogado.classList.add('hidden');
            if (divNaoLogado) divNaoLogado.classList.remove('hidden');
        }

        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
    }

    async function enviarMagicLinkPwa() {
        const input = document.getElementById('auth-magic-email');
        const feedback = document.getElementById('auth-magic-feedback');
        const otpContainer = document.getElementById('auth-otp-container');
        if (!input || !feedback) return;
        const email = input.value.trim();
        if (!email || !email.includes('@')) {
            feedback.innerText = 'Por favor, digite um e-mail válido.';
            feedback.className = 'text-[11px] text-terracotta mt-1 block';
            return;
        }

        feedback.innerText = 'Enviando link de acesso e código de segurança...';
        feedback.className = 'text-[11px] text-ink-muted mt-1 block';

        if (typeof syncManager !== 'undefined') {
            const ok = await syncManager.enviarMagicLink(email);
            if (ok) {
                feedback.innerText = 'Link enviado! Você pode clicar no link do e-mail ou digitar o código de 6 dígitos abaixo:';
                feedback.className = 'text-[11px] text-emerald-700 font-medium mt-1 block';
                if (otpContainer) {
                    otpContainer.classList.remove('hidden');
                    const otpInput = document.getElementById('auth-otp-token');
                    if (otpInput) otpInput.focus();
                }
            } else {
                feedback.innerText = 'Não foi possível enviar o link. Verifique a conexão e tente novamente.';
                feedback.className = 'text-[11px] text-terracotta mt-1 block';
            }
        }
    }

    async function validarCodigoOtpPwa() {
        const inputEmail = document.getElementById('auth-magic-email');
        const inputOtp = document.getElementById('auth-otp-token');
        const feedback = document.getElementById('auth-magic-feedback');
        if (!inputEmail || !inputOtp || !feedback) return;

        const email = inputEmail.value.trim();
        const token = inputOtp.value.trim();
        if (!token) {
            feedback.innerText = 'Por favor, digite o código de 6 dígitos.';
            feedback.className = 'text-[11px] text-terracotta mt-1 block';
            return;
        }

        feedback.innerText = 'Validando código de segurança...';
        feedback.className = 'text-[11px] text-ink-muted mt-1 block';

        if (typeof syncManager !== 'undefined') {
            const ok = await syncManager.verificarCodigoOtp(email, token);
            if (ok) {
                feedback.innerText = 'Autenticação realizada com sucesso! Sincronizando passaporte...';
                feedback.className = 'text-[11px] text-emerald-700 font-medium mt-1 block';
                setTimeout(() => {
                    abrirModalAuth();
                }, 800);
            } else {
                feedback.innerText = 'Código inválido ou expirado. Verifique os números digitados.';
                feedback.className = 'text-[11px] text-terracotta mt-1 block';
            }
        }
    }

    function fecharModalAuth() {
        const modal = document.getElementById('modal-auth');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    function abrirConfiguracaoPerfilLocal() {
        abrirModalOnboarding();
        fecharModalAuth();
    }

    function limparDadosLocaisMvp() {
        if (!confirm('Deseja apagar perfil, passaporte, notas e telemetria armazenados neste dispositivo?')) return;

        const prefixos = ['recife_mca_', 'mca_recife_'];
        Object.keys(localStorage).forEach(chave => {
            if (prefixos.some(prefixo => chave.startsWith(prefixo))) {
                localStorage.removeItem(chave);
            }
        });

        if (typeof store !== 'undefined') {
            store.state.visitados = [];
        }
        alert('Os dados locais da aplicação foram apagados.');
        location.reload();
    }

    function abrirModalOnboarding() {
        const modal = document.getElementById('modal-onboarding');
        if (modal) modal.classList.remove('hidden');
    }

    function fecharModalOnboarding() {
        const modal = document.getElementById('modal-onboarding');
        if (modal) modal.classList.add('hidden');
    }

    function salvarOnboardingPerfil() {
        const tipoEl = document.querySelector('input[name="onboarding-tipo"]:checked');
        const cidadeEl = document.getElementById('onboarding-cidade');
        const interesseEl = document.getElementById('onboarding-interesse');

        const tipoVisitante = tipoEl ? tipoEl.value : 'turista_nacional';
        const cidadeOrigem = cidadeEl ? cidadeEl.value.trim() : '';
        const interessePrincipal = interesseEl ? interesseEl.value : 'historia';

        if (typeof syncManager !== 'undefined') {
            syncManager.atualizarPerfil({
                tipoVisitante,
                cidadeOrigem,
                interessePrincipal
            });
            syncManager.atualizarIndicadorUI();
        }

        fecharModalOnboarding();
    }

    return {
        abrirSobre,
        fecharSobre,
        abrirModalPrivacidade,
        fecharModalPrivacidade,
        abrirModalAuth,
        fecharModalAuth,
        abrirConfiguracaoPerfilLocal,
        limparDadosLocaisMvp,
        abrirModalOnboarding,
        fecharModalOnboarding,
        salvarOnboardingPerfil,
        enviarMagicLinkPwa,
        validarCodigoOtpPwa
    };
})();

// Exportações globais para compatibilidade retroativa
window.ModalsModule = ModalsModule;
window.abrirSobre = ModalsModule.abrirSobre;
window.fecharSobre = ModalsModule.fecharSobre;
window.abrirModalPrivacidade = ModalsModule.abrirModalPrivacidade;
window.fecharModalPrivacidade = ModalsModule.fecharModalPrivacidade;
window.abrirModalAuth = ModalsModule.abrirModalAuth;
window.fecharModalAuth = ModalsModule.fecharModalAuth;
window.abrirConfiguracaoPerfilLocal = ModalsModule.abrirConfiguracaoPerfilLocal;
window.limparDadosLocaisMvp = ModalsModule.limparDadosLocaisMvp;
window.abrirModalOnboarding = ModalsModule.abrirModalOnboarding;
window.fecharModalOnboarding = ModalsModule.fecharModalOnboarding;
window.salvarOnboardingPerfil = ModalsModule.salvarOnboardingPerfil;
window.enviarMagicLinkPwa = ModalsModule.enviarMagicLinkPwa;
window.validarCodigoOtpPwa = ModalsModule.validarCodigoOtpPwa;
