// Gerenciador do perfil e autenticação do visitante (Local-First com Nuvem Opcional)
// Projeto: Recife: Museu a Céu Aberto (MCA)

class SyncManager {
    constructor() {
        this.profileStorageKey = 'recife_mca_profile_v1';
        this.sessionStorageKey = 'recife_mca_session_v1';
        this.perfil = this.carregarPerfil();
        this.sessao = this.carregarSessao();

        // Se estiver no navegador, verifica se retornou de redirect OAuth com token no hash
        if (typeof window !== 'undefined') {
            this.verificarSessaoUrl();
        }
    }

    carregarPerfil() {
        try {
            const salvo = localStorage.getItem(this.profileStorageKey);
            return salvo ? JSON.parse(salvo) : {
                tipoVisitante: 'nao_definido', // 'morador' | 'turista_nacional' | 'turista_internacional'
                cidadeOrigem: '',
                interessePrincipal: 'historia',
                role: 'visitante'
            };
        } catch (e) {
            return { tipoVisitante: 'nao_definido', cidadeOrigem: '', interessePrincipal: 'historia', role: 'visitante' };
        }
    }

    carregarSessao() {
        try {
            const salva = localStorage.getItem(this.sessionStorageKey);
            if (!salva) return null;
            const sessao = JSON.parse(salva);
            // Verifica se o token expirou
            if (sessao.expires_at && Date.now() > sessao.expires_at) {
                this.removerSessao();
                return null;
            }
            return sessao;
        } catch (e) {
            return null;
        }
    }

    salvarSessao(dadosSessao) {
        if (!dadosSessao) return;
        this.sessao = dadosSessao;
        try {
            localStorage.setItem(this.sessionStorageKey, JSON.stringify(dadosSessao));
        } catch (e) {
            console.warn('Erro ao salvar sessão local:', e);
        }
        this.atualizarIndicadorUI();
    }

    removerSessao() {
        this.sessao = null;
        try {
            localStorage.removeItem(this.sessionStorageKey);
        } catch (e) {}
        this.atualizarIndicadorUI();
    }

    isAutenticado() {
        return Boolean(this.sessao && this.sessao.access_token);
    }

    isCurador() {
        if (!this.isAutenticado()) return false;
        const userRole = this.sessao.user?.app_metadata?.role || this.sessao.user?.user_metadata?.role;
        return userRole === 'curador' || this.perfil.role === 'curador';
    }

    salvarEstado() {
        try {
            localStorage.setItem(this.profileStorageKey, JSON.stringify(this.perfil));
        } catch (e) {
            console.warn('Erro ao persistir perfil local:', e);
        }
        this.atualizarIndicadorUI();
    }

    autenticar(dados = {}) {
        return this.atualizarPerfil(dados);
    }

    inferirPerfilPorCoordenadas(lat, lng) {
        if (lat === null || lat === undefined || lng === null || lng === undefined || isNaN(lat) || isNaN(lng)) return;
        if (this.perfil.tipoVisitante && this.perfil.tipoVisitante !== 'nao_definido') return;

        // Limites aproximados da Região Metropolitana do Recife (RMR)
        const isRMR = (lat >= -8.45 && lat <= -7.70 && lng >= -35.25 && lng <= -34.75);
        // Limites aproximados do território brasileiro
        const isBrasil = (lat >= -33.75 && lat <= 5.27 && lng >= -73.98 && lng <= -34.79);

        let tipo = 'morador';
        let origemSugerida = 'Recife - PE';

        if (!isRMR) {
            if (isBrasil) {
                tipo = 'turista_nacional';
                origemSugerida = 'Brasil';
            } else {
                tipo = 'turista_internacional';
                origemSugerida = 'Internacional';
            }
        }

        this.atualizarPerfil({
            tipoVisitante: tipo,
            cidadeOrigem: this.perfil.cidadeOrigem || origemSugerida,
            inferidoPorGps: true
        });
    }

    atualizarPerfil(dados) {
        this.perfil = {
            ...this.perfil,
            ...dados,
            updatedAt: new Date().toISOString()
        };
        this.salvarEstado();

        // Se estiver autenticado, sincroniza também na nuvem
        if (this.isAutenticado() && typeof apiClient !== 'undefined' && apiClient.backendUrl) {
            this.sincronizarPerfilNuvem();
        }
    }

    isMorador() {
        return this.perfil.tipoVisitante === 'morador';
    }

    isTurista() {
        return this.perfil.tipoVisitante === 'turista_nacional' || this.perfil.tipoVisitante === 'turista_internacional';
    }

    // ========================================================================
    // MÉTODOS DE AUTENTICAÇÃO COM SUPABASE AUTH (REST)
    // ========================================================================

    verificarSessaoUrl() {
        if (!window.location.hash) return;
        try {
            const hash = window.location.hash.substring(1);
            const params = new URLSearchParams(hash);
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');

            if (accessToken) {
                const expiresIn = parseInt(params.get('expires_in') || '3600', 10);
                
                // Decodifica JWT payload básico
                let userObj = null;
                try {
                    const payloadB64 = accessToken.split('.')[1];
                    userObj = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));
                } catch(e) {}

                this.salvarSessao({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                    expires_at: Date.now() + (expiresIn * 1000),
                    user: {
                        id: userObj?.sub || userObj?.id,
                        email: userObj?.email || '',
                        app_metadata: userObj?.app_metadata || {},
                        user_metadata: userObj?.user_metadata || {}
                    }
                });

                // Limpa o hash da URL mantendo a navegação limpa
                if (window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                }

                // Sincroniza dados com a nuvem após login bem-sucedido
                this.sincronizarAposLogin();
            }
        } catch (e) {
            console.warn('[MCA Auth] Erro ao processar token de autenticação da URL:', e);
        }
    }

    iniciarLoginGoogle() {
        if (typeof apiClient === 'undefined' || !apiClient.backendUrl) {
            alert('Backend Supabase não configurado em js/config.js');
            return;
        }
        if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
            alert('O redirecionamento de autenticação OAuth requer um servidor local (ex: http://localhost:8000) e não pode ser executado via protocolo file://.');
            return;
        }
        const redirectUrl = encodeURIComponent(window.location.origin + window.location.pathname);
        const url = `${apiClient.backendUrl}/auth/v1/authorize?provider=google&redirect_to=${redirectUrl}`;
        window.location.href = url;
    }

    async enviarMagicLink(email) {
        if (!email || typeof apiClient === 'undefined' || !apiClient.backendUrl) return false;
        try {
            const res = await fetch(`${apiClient.backendUrl}/auth/v1/otp`, {
                method: 'POST',
                headers: {
                    'apikey': apiClient.anonKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email.trim(),
                    create_user: true
                })
            });
            return res.ok;
        } catch (e) {
            console.warn('[MCA Auth] Erro ao solicitar Magic Link:', e);
            return false;
        }
    }

    async verificarCodigoOtp(email, token) {
        if (!email || !token || typeof apiClient === 'undefined' || !apiClient.backendUrl) return false;
        const tipos = ['email', 'magiclink', 'signup'];
        for (const tipo of tipos) {
            try {
                const res = await fetch(`${apiClient.backendUrl}/auth/v1/verify`, {
                    method: 'POST',
                    headers: {
                        'apikey': apiClient.anonKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        type: tipo,
                        email: email.trim(),
                        token: token.trim()
                    })
                });

                if (res.ok) {
                    const data = await res.json();
                    this.salvarSessao({
                        access_token: data.access_token,
                        refresh_token: data.refresh_token,
                        expires_at: Date.now() + ((data.expires_in || 3600) * 1000),
                        user: data.user
                    });
                    await this.sincronizarAposLogin();
                    return true;
                }
            } catch (e) {
                console.warn(`[MCA Auth] Erro ao validar OTP com type=${tipo}:`, e);
            }
        }
        return false;
    }

    async fazerLogout() {
        if (this.isAutenticado() && typeof apiClient !== 'undefined' && apiClient.backendUrl) {
            try {
                await fetch(`${apiClient.backendUrl}/auth/v1/logout`, {
                    method: 'POST',
                    headers: {
                        'apikey': apiClient.anonKey,
                        'Authorization': `Bearer ${this.sessao.access_token}`
                    }
                });
            } catch (e) {}
        }

        this.removerSessao();
        this.perfil.role = 'visitante';
        this.salvarEstado();

        // Esconde painel da curadoria se não estiver em ambiente dev local
        const acessoCuradoria = document.getElementById('acesso-curadoria');
        if (acessoCuradoria && !this.isCurador()) {
            acessoCuradoria.classList.add('hidden');
        }

        // Atualiza modal de auth se estiver aberto
        if (typeof abrirModalAuth === 'function') {
            abrirModalAuth();
        }
    }

    // ========================================================================
    // SINCRONIZAÇÃO BIDIRECIONAL DE CARIMBOS, NOTAS E PERFIL (LOCAL-FIRST)
    // ========================================================================

    async sincronizarAposLogin() {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;

        const userId = this.sessao.user.id;
        const authHeader = {
            'apikey': apiClient.anonKey,
            'Authorization': `Bearer ${this.sessao.access_token}`,
            'Accept': 'application/json'
        };

        try {
            // 1. Busca perfil do usuário na tabela perfis
            const resPerfil = await fetch(`${apiClient.backendUrl}/rest/v1/perfis?id=eq.${userId}`, { headers: authHeader });
            if (resPerfil.ok) {
                const perfis = await resPerfil.json();
                if (perfis.length > 0) {
                    const remoto = perfis[0];
                    this.perfil = {
                        ...this.perfil,
                        tipoVisitante: remoto.tipo_visitante !== 'nao_definido' ? remoto.tipo_visitante : this.perfil.tipoVisitante,
                        cidadeOrigem: remoto.cidade_origem || this.perfil.cidadeOrigem,
                        role: remoto.role || this.perfil.role
                    };
                    this.salvarEstado();
                } else {
                    // Se não existe linha de perfil, insere o perfil atual
                    await this.sincronizarPerfilNuvem();
                }
            }

            // 2. Sincronização Bidirecional de Carimbos do Passaporte
            const resCarimbos = await fetch(`${apiClient.backendUrl}/rest/v1/passaporte_carimbos?user_id=eq.${userId}&select=poi_id`, { headers: authHeader });
            if (resCarimbos.ok) {
                const carimbosRemotos = await resCarimbos.json();
                const idsRemotos = new Set(carimbosRemotos.map(c => Number(c.poi_id)));

                // Carimbos locais atuais
                const carimbosLocais = (typeof store !== 'undefined' && store.state?.visitados)
                    ? store.state.visitados
                    : (JSON.parse(localStorage.getItem('recife_mca_passaporte') || '[]'));

                // Desce da nuvem os carimbos que não existem localmente
                idsRemotos.forEach(id => {
                    if (!carimbosLocais.includes(id)) {
                        if (typeof store !== 'undefined' && store.toggleVisitado) {
                            store.toggleVisitado(id, true);
                        } else {
                            carimbosLocais.push(id);
                            localStorage.setItem('recife_mca_passaporte', JSON.stringify(carimbosLocais));
                        }
                    }
                });

                // Sobe para a nuvem os carimbos que estão apenas no dispositivo
                const paraSubir = carimbosLocais
                    .filter(id => !idsRemotos.has(Number(id)))
                    .map(id => ({
                        user_id: userId,
                        poi_id: Number(id),
                        validado_por_gps: true
                    }));

                if (paraSubir.length > 0) {
                    await fetch(`${apiClient.backendUrl}/rest/v1/passaporte_carimbos`, {
                        method: 'POST',
                        headers: {
                            ...authHeader,
                            'Content-Type': 'application/json',
                            'Prefer': 'resolution=ignore-duplicates'
                        },
                        body: JSON.stringify(paraSubir)
                    });
                }
            }

            // 3. Sincronização Bidirecional de Notas de Campo (Caderno Pessoal)
            await this.sincronizarNotasNuvem();

            // Atualiza interfaces
            if (typeof atualizarInterfacePassaporte === 'function') {
                atualizarInterfacePassaporte();
            }
            this.atualizarIndicadorUI();
            console.log('[MCA Auth] Sincronização do Passaporte e Notas concluída com sucesso!');
        } catch (err) {
            console.warn('[MCA Auth] Falha ao sincronizar dados do visitante com a nuvem:', err);
        }
    }

    async sincronizarNotasNuvem() {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;

        const userId = this.sessao.user.id;
        const authHeader = {
            'apikey': apiClient.anonKey,
            'Authorization': `Bearer ${this.sessao.access_token}`,
            'Accept': 'application/json'
        };

        try {
            // 1. Coleta notas locais do localStorage
            const notasLocais = {};
            if (typeof localStorage !== 'undefined') {
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith('recife_mca_nota_')) {
                        const poiId = k.replace('recife_mca_nota_', '');
                        const val = localStorage.getItem(k);
                        if (val && val.trim()) {
                            notasLocais[poiId] = val.trim();
                        }
                    }
                }
            }

            // 2. Busca notas na nuvem
            const resNotas = await fetch(`${apiClient.backendUrl}/rest/v1/notas_campo?user_id=eq.${userId}&select=poi_id,texto`, { headers: authHeader });
            if (resNotas.ok) {
                const notasRemotas = await resNotas.json();
                const mapRemotas = new Map();
                notasRemotas.forEach(n => mapRemotas.set(String(n.poi_id), n.texto));

                // Desce para o dispositivo notas que estão na nuvem e faltam localmente
                mapRemotas.forEach((texto, poiId) => {
                    if (!notasLocais[poiId] && typeof localStorage !== 'undefined') {
                        localStorage.setItem(`recife_mca_nota_${poiId}`, texto);
                    }
                });

                // Sobe para a nuvem notas locais que não estão no banco ou são diferentes
                const paraSubir = [];
                Object.entries(notasLocais).forEach(([poiId, texto]) => {
                    if (!mapRemotas.has(poiId) || mapRemotas.get(poiId) !== texto) {
                        paraSubir.push({
                            user_id: userId,
                            poi_id: Number(poiId),
                            texto: texto,
                            atualizado_em: new Date().toISOString()
                        });
                    }
                });

                if (paraSubir.length > 0) {
                    await fetch(`${apiClient.backendUrl}/rest/v1/notas_campo`, {
                        method: 'POST',
                        headers: {
                            ...authHeader,
                            'Content-Type': 'application/json',
                            'Prefer': 'resolution=merge-duplicates'
                        },
                        body: JSON.stringify(paraSubir)
                    });
                }
            }
        } catch (e) {
            console.warn('[MCA Auth] Falha ao sincronizar notas com a nuvem:', e);
        }
    }

    async salvarNotaNuvem(poiId, texto) {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;
        try {
            await fetch(`${apiClient.backendUrl}/rest/v1/notas_campo`, {
                method: 'POST',
                headers: {
                    'apikey': apiClient.anonKey,
                    'Authorization': `Bearer ${this.sessao.access_token}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'resolution=merge-duplicates'
                },
                body: JSON.stringify({
                    user_id: this.sessao.user.id,
                    poi_id: Number(poiId),
                    texto: texto.trim(),
                    atualizado_em: new Date().toISOString()
                })
            });
        } catch (e) {
            console.warn('[MCA Auth] Erro ao sincronizar nota na nuvem:', e);
        }
    }

    async removerNotaNuvem(poiId) {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;
        try {
            await fetch(`${apiClient.backendUrl}/rest/v1/notas_campo?user_id=eq.${this.sessao.user.id}&poi_id=eq.${poiId}`, {
                method: 'DELETE',
                headers: {
                    'apikey': apiClient.anonKey,
                    'Authorization': `Bearer ${this.sessao.access_token}`
                }
            });
        } catch (e) {
            console.warn('[MCA Auth] Erro ao remover nota na nuvem:', e);
        }
    }

    async sincronizarCarimboIndividual(poiId, isVisitado) {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;
        const userId = this.sessao.user.id;
        const authHeader = {
            'apikey': apiClient.anonKey,
            'Authorization': `Bearer ${this.sessao.access_token}`
        };

        try {
            if (isVisitado) {
                await fetch(`${apiClient.backendUrl}/rest/v1/passaporte_carimbos`, {
                    method: 'POST',
                    headers: {
                        ...authHeader,
                        'Content-Type': 'application/json',
                        'Prefer': 'resolution=ignore-duplicates'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        poi_id: Number(poiId),
                        validado_por_gps: true
                    })
                });
            } else {
                await fetch(`${apiClient.backendUrl}/rest/v1/passaporte_carimbos?user_id=eq.${userId}&poi_id=eq.${poiId}`, {
                    method: 'DELETE',
                    headers: authHeader
                });
            }
        } catch (e) {
            console.warn('[MCA Auth] Falha ao sincronizar carimbo individual com a nuvem:', e);
        }
    }

    async sincronizarPerfilNuvem() {
        if (!this.isAutenticado() || typeof apiClient === 'undefined' || !apiClient.backendUrl) return;
        try {
            await fetch(`${apiClient.backendUrl}/rest/v1/perfis?id=eq.${this.sessao.user.id}`, {
                method: 'PATCH',
                headers: {
                    'apikey': apiClient.anonKey,
                    'Authorization': `Bearer ${this.sessao.access_token}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    tipo_visitante: this.perfil.tipoVisitante,
                    cidade_origem: this.perfil.cidadeOrigem,
                    atualizado_em: new Date().toISOString()
                })
            });
        } catch (e) {}
    }

    atualizarIndicadorUI() {
        const btnAuth = document.getElementById('btn-auth-user');
        const txtUser = document.getElementById('txt-auth-username');
        const acessoCuradoria = document.getElementById('acesso-curadoria');
        if (!btnAuth) return;

        if (this.isAutenticado()) {
            const email = this.sessao.user?.email || 'Conectado';
            const labelCurador = this.isCurador() ? `Curador: ${email}` : email;
            if (txtUser) txtUser.innerText = labelCurador;
            btnAuth.setAttribute('aria-label', `Conectado: ${email}`);
            btnAuth.title = `Conectado como ${email}`;

            // Exibe o botão da curadoria se o usuário tiver permissão de curador
            if (acessoCuradoria && this.isCurador()) {
                acessoCuradoria.classList.remove('hidden');
            }
        } else {
            const label = typeof i18n !== 'undefined' ? i18n.t('perfilLocal') : 'Perfil local';
            if (txtUser) txtUser.innerText = label;
            btnAuth.setAttribute('aria-label', label);
            btnAuth.title = label;
        }
    }
}

const syncManager = new SyncManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SyncManager, syncManager };
}
