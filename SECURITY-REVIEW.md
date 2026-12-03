# Revisao de Seguranca

Data da atualizacao: 2026-12-02
Versao documentada: `museu-recife-v21`

## Resumo executivo

A aplicacao opera como PWA estatico publicado em HTTPS no GitHub Pages (`https://taleslpedrosa.github.io/App_Recife_MCA./`), integrado ao backend Supabase (`sa-east-1`) com controle de acesso em nivel de linha (RLS), Politica de Seguranca de Conteudo (CSP) estrita sem `'unsafe-inline'` em `script-src` e bloqueio de escalacao de privilegios no banco.

## Controles ativos

- **Autorizacao curatorial e RLS (`schema.sql`, `scripts/migration_v2_security_storage_cms.sql`, `scripts/migration_v3_security_advisor_fixes.sql`, `js/sync.js`):**
  - `SyncManager.isCurador()` verifica apenas `app_metadata.role === 'curador'` ou `roleVerificadoServidor === 'curador'`, sem confiar em `user_metadata` ou valores editaveis em `localStorage`.
  - `public.auth_is_curador()` opera como `SECURITY INVOKER STABLE SET search_path = ''`, com `EXECUTE` revogado de `PUBLIC` e `anon` e concedido apenas a `authenticated`. As politicas de `public.perfis` sao nao-recursivas (`(SELECT auth.uid()) = id` e leitura curatorial via `app_metadata.role` do JWT), evitando ciclo `42P17`.
  - As politicas `SELECT` de `pois`, `poi_imagens`, `roteiros` e `roteiro_pois` separam leitura publica (`TO anon, authenticated` apenas de itens publicados) de leitura curatorial (`TO authenticated`), impedindo que `anon` avalie `auth_is_curador()`.
  - A funcao de trigger `public.proteger_coluna_role_perfil()` opera como `SECURITY INVOKER SET search_path = ''` (avaliando `current_user` com a role real do chamador para impedir autopromocao por `authenticated`, permitindo alteracao apenas para `postgres`, `service_role`, `supabase_admin` ou curador verificado) com `REVOKE ALL ... FROM PUBLIC, anon, authenticated` como defesa em profundidade.
  - A funcao de trigger `public.handle_new_user()` permanece `SECURITY DEFINER SET search_path = ''` (necessario para disparar em `auth.users`) com `REVOKE ALL ... FROM PUBLIC, anon, authenticated` e referencias totalmente qualificadas por schema.
  - A trigger `trg_proteger_role_perfil` impede autopromocao para `'curador'` por `INSERT` ou `UPDATE` direto em `public.perfis`.
  - Leitura de `telemetria_eventos`, moderacao de `colaboracoes_cidada` e views analiticas (`WITH (security_invoker = true)`) sao bloqueadas para a role `anon` (`REVOKE ALL`) e restritas a `public.auth_is_curador()`.
- **Endurecimento de insercoes publicas (`WITH CHECK` explicito + cliente JS):**
  - `telemetria_eventos` (`"Inserção pública anônima de telemetria"`) e `colaboracoes_cidada` (`"Envio público de colaborações"`) substituiram `WITH CHECK (true)` por validacoes estritas de dominio, comprimento, formato `https?://` de `anexo_url`, travamento de `status = 'pendente'` e `notas_curador IS NULL`.
  - `js/api.js` normaliza `anexo_url` invalido para `null`, limita `relato` a 5000 caracteres e valida `poi_id` como inteiro positivo; `js/ui/notes.js` valida `relato` pos-sanitizacao (`5..5000` caracteres) e nao re-enfileira rejeicoes HTTP `4xx` na fila offline.
- **Storage (`acervo-mca`) e extensoes (`extensions` schema):**
  - O bucket `acervo-mca` permanece `public = true` para entrega direta de imagens via URL publica, sem politica `SELECT` em `storage.objects` (`"Leitura pública acervo-mca"` removida, eliminando listagem publica via `public_bucket_allows_listing`), e o cliente/CMS nunca chama `.list()`.
  - Em `schema.sql`, `postgis` e `uuid-ossp` sao instalados no schema `extensions` (isolado da API PostgREST), e `scripts/migration_v3_postgis_extensions_schema.sql` fornece procedimento opt-in atomico para bancos ja existentes.
  - O diagnostico completo dos 19 itens do Supabase Security Advisor e o passo a passo operacional estao documentados em [docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md](docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md).
- **CSP e sanitizacao (`index.html`, `js/schema.js`, `js/ui/passport.js`):**
  - CSP em `<meta http-equiv="Content-Security-Policy">` restringe `script-src 'self';` sem manipuladores inline em `index.html`.
  - Coordenadas, textos HTML, URLs de imagens e buscas sem resultado passam por validacao/sanitizacao em runtime; seletores dinamicos de roteiro usam criacao segura de nos DOM (`textContent`).
- **Higiene de segredos e privacidade (`.gitignore`, `js/telemetry.js`, `PRIVACY.md`):**
  - `.gitignore` bloqueia `.env`, `.env.local` e `.env.*.local`, protegendo `SUPABASE_SERVICE_ROLE_KEY` e `DEVELOPER_ACCESS_TOKEN`.
  - `TelemetryEngine` oferece chave de recusa (`opt-out`), filtra possiveis e-mails ou sequencias numericas nas buscas e permite limpeza de registros locais.
- **Dependencias:** `npm audit --omit=dev` reporta zero vulnerabilidades em dependencias de producao.

## Riscos residuais e operacionais aceitos no contexto atual

- **Protecao contra senhas vazadas (`auth_leaked_password_protection`):** depende de ativacao manual no painel Supabase (`Authentication -> Sign In / Providers -> Email -> Prevent use of leaked passwords`) e requer plano Supabase Pro ou superior. O risco e mitigado porque a aplicacao utiliza apenas autenticacao sem senha (Google OAuth e Magic Link/OTP em `js/sync.js`).
- **Cabecalhos HTTP no GitHub Pages:** o GitHub Pages nao permite enviar `X-Frame-Options`, `Referrer-Policy` ou `Strict-Transport-Security` customizados, e `frame-ancestors` via tag `<meta>` e ignorado pelos navegadores. Caso exija endurecimento adicional de headers HTTP, migrar ou espelhar em provedor estatico com suporte a headers (Vercel, Netlify ou Cloudflare Pages).
- **Sessao JWT em `localStorage`:** a mitigacao contra exfiltracao de token depende da manutencao da CSP estrita (`script-src 'self'`) e da revisao de todas as renderizacoes em DOM.
- **Autenticacao em ambiente de desenvolvimento (`server.js`):** o endpoint `/api/curadoria` e o cookie `mca_developer_session=1` sao restritos a `localhost`/`127.0.0.1`, nao possuem escopo em producao e servem apenas para inspecao visual do modal com `DEVELOPER_ACCESS_TOKEN`.
- **Servicos externos de mapa e rotas:** requisicoes ao `router.project-osrm.org` (com coordenadas arredondadas para 4 casas decimais) e tiles Esri/OpenStreetMap dependem da disponibilidade e politica de logs dos provedores terceiros.
