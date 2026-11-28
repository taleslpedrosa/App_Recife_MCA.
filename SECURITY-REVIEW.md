# Revisao de Seguranca

Data da atualizacao: 2026-11-27
Versao documentada: `museu-recife-v20`

## Resumo executivo

A aplicacao opera como PWA estatico publicado em HTTPS no GitHub Pages (`https://taleslpedrosa.github.io/App_Recife_MCA./`), integrado ao backend Supabase (`sa-east-1`) com controle de acesso em nivel de linha (RLS), Politica de Seguranca de Conteudo (CSP) estrita sem `'unsafe-inline'` em `script-src` e bloqueio de escalacao de privilegios no banco.

## Controles ativos

- **Autorizacao curatorial e RLS (`schema.sql`, `scripts/migration_v2_security_storage_cms.sql`, `js/sync.js`):**
  - `SyncManager.isCurador()` verifica apenas `app_metadata.role === 'curador'` ou `roleVerificadoServidor === 'curador'`, sem confiar em `user_metadata` ou valores editaveis em `localStorage`.
  - A trigger `trg_proteger_role_perfil` impede autopromocao para `'curador'` por `INSERT` ou `UPDATE` direto em `public.perfis`.
  - Leitura de `telemetria_eventos`, moderacao de `colaboracoes_cidada` e views analiticas (`WITH (security_invoker = true)`) sao bloqueadas para a role `anon` (`REVOKE ALL`) e restritas a `public.auth_is_curador()`.
- **CSP e sanitizacao (`index.html`, `js/schema.js`, `js/ui/passport.js`):**
  - CSP em `<meta http-equiv="Content-Security-Policy">` restringe `script-src 'self';` sem manipuladores inline em `index.html`.
  - Coordenadas, textos HTML, URLs de imagens e buscas sem resultado passam por validacao/sanitizacao em runtime; seletores dinamicos de roteiro usam criacao segura de nos DOM (`textContent`).
- **Higiene de segredos e privacidade (`.gitignore`, `js/telemetry.js`, `PRIVACY.md`):**
  - `.gitignore` bloqueia `.env`, `.env.local` e `.env.*.local`, protegendo `SUPABASE_SERVICE_ROLE_KEY` e `DEVELOPER_ACCESS_TOKEN`.
  - `TelemetryEngine` oferece chave de recusa (`opt-out`), filtra possiveis e-mails ou sequencias numericas nas buscas e permite limpeza de registros locais.
- **Dependencias:** `npm audit --omit=dev` reporta zero vulnerabilidades em dependencias de producao.

## Riscos residuais e operacionais aceitos no contexto atual

- **Cabecalhos HTTP no GitHub Pages:** o GitHub Pages nao permite enviar `X-Frame-Options`, `Referrer-Policy` ou `Strict-Transport-Security` customizados, e `frame-ancestors` via tag `<meta>` e ignorado pelos navegadores. Caso exija endurecimento adicional de headers HTTP, migrar ou espelhar em provedor estatico com suporte a headers (Vercel, Netlify ou Cloudflare Pages).
- **Sessao JWT em `localStorage`:** a mitigacao contra exfiltracao de token depende da manutencao da CSP estrita (`script-src 'self'`) e da revisao de todas as renderizacoes em DOM.
- **Autenticacao em ambiente de desenvolvimento (`server.js`):** o endpoint `/api/curadoria` e o cookie `mca_developer_session=1` sao restritos a `localhost`/`127.0.0.1`, nao possuem escopo em producao e servem apenas para inspecao visual do modal com `DEVELOPER_ACCESS_TOKEN`.
- **Servicos externos de mapa e rotas:** requisicoes ao `router.project-osrm.org` (com coordenadas arredondadas para 4 casas decimais) e tiles Esri/OpenStreetMap dependem da disponibilidade e politica de logs dos provedores terceiros.
