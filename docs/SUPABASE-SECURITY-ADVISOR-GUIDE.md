# Guia de Diagnóstico e Remediação — Supabase Security Advisor (`App_Recife_MCA`)

Este guia documenta os **19 apontamentos** reportados pelo **Supabase Security Advisor** (**1 erro** e **18 avisos**), explicando a causa raiz de cada item no repositório, as correções aplicadas nos arquivos SQL/JavaScript/testes e os passos manuais controlados no **SQL Editor** e no **Painel Auth** do Supabase.

> **Aviso de segurança operacional:** nenhum comando deve ser executado automaticamente contra produção. Aplique os scripts manualmente no projeto Supabase após revisão e backup, na ordem descrita na Seção 2.

---

## 1. Diagnóstico Completo dos 19 Itens do Security Advisor

| # | Código / Severidade | Objeto Alvo | Causa Raiz no Repositório | Solução no Repositório | Ação Manual no Supabase |
|---|---|---|---|---|---|
| 1 | `rls_disabled_in_public` (`0013`) **ERROR** | `public.spatial_ref_sys` | `schema.sql` v1/v2 executava `CREATE EXTENSION IF NOT EXISTS postgis;` sem `WITH SCHEMA extensions`, criando `public.spatial_ref_sys` em `public` sob propriedade de `supabase_admin`. | `schema.sql` atualizado para criar `extensions` e instalar `postgis` com `WITH SCHEMA extensions`; criado `scripts/migration_v3_postgis_extensions_schema.sql` (opt-in para bancos existentes). | Em banco existente: **Opção A** (ticket ao Suporte Supabase) ou **Opção B** (executar `scripts/migration_v3_postgis_extensions_schema.sql` após pre-flight e backup). |
| 2 | `extension_in_public` (`0014`) **WARN** | `postgis` | Mesma causa raiz do item #1 (`postgis` instalada no schema exposto `public`). | Mesma solução do item #1 (`WITH SCHEMA extensions` em `schema.sql` + `migration_v3_postgis_extensions_schema.sql`). | Mesma ação do item #1 (mover `postgis` para `extensions` resolve #1, #2 e #14–#19 em conjunto). |
| 3 | `function_search_path_mutable` (`0011`) **WARN** | `public.handle_new_user` | `scripts/migration_v2_security_storage_cms.sql` não recriou `public.handle_new_user()`, deixando bancos iniciados na v1 sem `search_path` fixo (e `schema.sql` usava `SET search_path = public`). | `schema.sql` e `scripts/migration_v3_security_advisor_fixes.sql` definem `SET search_path = ''` com referências totalmente qualificadas (`public.perfis`, `public.auth_is_curador()`) em `handle_new_user()`, `proteger_coluna_role_perfil()` e `auth_is_curador()`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 4 | `rls_policy_always_true` (`0024`) **WARN** | `public.colaboracoes_cidada` (`"Envio público de colaborações"`) | `schema.sql` definia `FOR INSERT TO anon, authenticated WITH CHECK (true)`, permitindo inclusive forjar `status` diferente de `'pendente'` ou `notas_curador` preenchido. | Substituído por `WITH CHECK` estrito (`status = 'pendente' AND notas_curador IS NULL`, limites de caracteres em `nome_autor`, `tipo_contribuicao`, `relato`, `email_contato`, `anexo_url ~ '^https?://'` e `poi_id > 0`). `js/api.js` normaliza `anexo_url` inválido para `null` e limita `relato <= 5000`; `js/ui/notes.js` valida `relato` (`5..5000`) pós-sanitização e não re-enfileira erro HTTP `4xx` offline. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 5 | `rls_policy_always_true` (`0024`) **WARN** | `public.telemetria_eventos` (`"Inserção pública anônima de telemetria"`) | `schema.sql` definia `FOR INSERT TO anon, authenticated WITH CHECK (true)`. | Substituído por `WITH CHECK` estrito validando `tipo_evento`, `perfil_visitante`, `poi_id IS NULL OR poi_id > 0`, `duracao_ms` (`0..10800000`), `termo_busca` (`1..120`) e invariantes por evento (`search` exige `termo_busca`; `poi_view`/`audio_play`/`dwell_completed` exigem `poi_id`). `js/api.js` garante `poi_id` inteiro positivo ou `null`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 6 | `public_bucket_allows_listing` (`0025`) **WARN** | Bucket `acervo-mca` (`"Leitura pública acervo-mca"` em `storage.objects`) | `schema.sql` e `migration_v2` criaram política `FOR SELECT USING (bucket_id = 'acervo-mca')` em bucket com `public = true`, habilitando listagem anônima de arquivos via Storage API. | Removida a política `"Leitura pública acervo-mca"` em `schema.sql` e adicionada `DROP POLICY IF EXISTS "Leitura pública acervo-mca" ON storage.objects;` em `migration_v3_security_advisor_fixes.sql`. Bucket segue `public = true` para URLs diretas e o app/CMS nunca chama `.list()`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 7 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.auth_is_curador()` | Função criada como `SECURITY DEFINER` em `public` com `EXECUTE` herdado por `PUBLIC` (incluindo `anon`), e avaliada em `pois`/`roteiros` para `anon`. | Convertida para `SECURITY INVOKER STABLE SET search_path = ''`, políticas de `perfis` tornadas não-recursivas (`(SELECT auth.uid()) = id` + `app_metadata.role` via JWT), `SELECT` de `pois`/`poi_imagens`/`roteiros`/`roteiro_pois` separado para que `anon` nunca avalie `auth_is_curador()`, e `REVOKE ALL ... FROM PUBLIC, anon; GRANT EXECUTE ... TO authenticated;`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 8 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.handle_new_user()` | Função de trigger `SECURITY DEFINER` criada em `public` sem revogar `EXECUTE` padrão de `PUBLIC`/`anon`/`authenticated`. | `REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;` em `schema.sql` e `migration_v3_security_advisor_fixes.sql` (triggers não exigem permissão `EXECUTE` para o chamador DML). | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 9 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.proteger_coluna_role_perfil()` | Função de trigger originalmente criada como `SECURITY DEFINER` em `public` (o que fazia `current_user` resolver para `postgres` em vez de `authenticated`), sem revogar `EXECUTE` padrão de `PUBLIC`/`anon`/`authenticated`. | Convertida para `SECURITY INVOKER SET search_path = ''` (eliminando `SECURITY DEFINER` e garantindo que `current_user` avalie a role real do chamador, permitindo alteração de `role` apenas para `postgres`, `service_role`, `supabase_admin` ou curador) + `REVOKE ALL ON FUNCTION public.proteger_coluna_role_perfil() FROM PUBLIC, anon, authenticated;` como defesa em profundidade em `schema.sql` e `migration_v3_security_advisor_fixes.sql`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 10 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.auth_is_curador()` | Função `SECURITY DEFINER` em `public` executável por `authenticated`. | Resolvido em conjunto com o item #7 ao converter `public.auth_is_curador()` para `SECURITY INVOKER` (deixa de ser `SECURITY DEFINER`). | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 11 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.handle_new_user()` | Função de trigger `SECURITY DEFINER` em `public` herdando `EXECUTE` para `authenticated` via `PUBLIC`. | Resolvido em conjunto com o item #8 via `REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 12 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.proteger_coluna_role_perfil()` | Função de trigger `SECURITY DEFINER` em `public` herdando `EXECUTE` para `authenticated` via `PUBLIC`. | Resolvido em conjunto com o item #9 ao converter `public.proteger_coluna_role_perfil()` para `SECURITY INVOKER` (deixa de ser `SECURITY DEFINER`) e manter `REVOKE ALL ... FROM PUBLIC, anon, authenticated;`. | Executar `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor. |
| 13 | `auth_leaked_password_protection` **WARN** | Supabase Auth (Projeto) | Verificação contra senhas vazadas (HaveIBeenPwned) desativada nas configurações do Supabase Auth. | Documentado em `SECURITY-REVIEW.md` e na Seção 3 abaixo (observando requisito de plano Pro e que o app usa login sem senha). | Ação manual no Dashboard (`Authentication -> Sign In / Providers -> Email -> Prevent use of leaked passwords`). |
| 14 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.st_estimatedextent(text, text)` | Sobrecarga da extensão `postgis` instalada em `public`, marcada como `SECURITY DEFINER` e pertencente a `supabase_admin`. | `schema.sql` instala `postgis` em `extensions` (não exposto pela API PostgREST); `migration_v3_postgis_extensions_schema.sql` realiza relocação opt-in em bancos existentes. | Mesmo procedimento do item #1 (Suporte Supabase ou `migration_v3_postgis_extensions_schema.sql`). |
| 15 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.st_estimatedextent(text, text, text)` | Mesma causa raiz do item #14 (2ª sobrecarga de `st_estimatedextent` exposta em `public` para `anon`). | Mesmo tratamento do item #14. | Mesmo procedimento do item #1. |
| 16 | `anon_security_definer_function_executable` (`0028`) **WARN** | `public.st_estimatedextent(text, text, text, boolean)` | Mesma causa raiz do item #14 (3ª sobrecarga de `st_estimatedextent` exposta em `public` para `anon`). | Mesmo tratamento do item #14. | Mesmo procedimento do item #1. |
| 17 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.st_estimatedextent(text, text)` | Mesma causa raiz do item #14, reportada para a role `authenticated` (1ª sobrecarga). | Mesmo tratamento do item #14 (`extensions` não é exposto a `anon`/`authenticated` via PostgREST). | Mesmo procedimento do item #1. |
| 18 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.st_estimatedextent(text, text, text)` | Mesma causa raiz do item #14, reportada para a role `authenticated` (2ª sobrecarga). | Mesmo tratamento do item #14. | Mesmo procedimento do item #1. |
| 19 | `authenticated_security_definer_function_executable` (`0029`) **WARN** | `public.st_estimatedextent(text, text, text, boolean)` | Mesma causa raiz do item #14, reportada para a role `authenticated` (3ª sobrecarga). | Mesmo tratamento do item #14. | Mesmo procedimento do item #1. |

> **Observação arquitetural sobre `WITH CHECK (true)` vs. RPCs:** não foram criadas funções RPC `SECURITY DEFINER` em `public` para `telemetria_eventos` ou `colaboracoes_cidada` porque o lint `0028` (`anon_security_definer_function_executable`) sinaliza *qualquer* função `SECURITY DEFINER` em schema exposto executável por `anon`. Endurecer as expressões `WITH CHECK` diretamente nas políticas RLS zera os avisos `0024` sem introduzir novos `0028`/`0029` e mantém compatibilidade integral com `js/api.js`.

---

## 2. Ordem de Execução no SQL Editor do Supabase

### Passo 1 — Backup prévio
1. Acesse o painel do projeto no Supabase: **Database -> Backups**.
2. Confirme que existe um backup recente válido (ou crie um snapshot manual antes de qualquer alteração em produção).

### Passo 2 — Aplicar a migração não-destrutiva (`migration_v3_security_advisor_fixes.sql`)
Este script **não altera nem apaga dados** e resolve imediatamente os itens **#3 a #12**:
1. Abra **SQL Editor -> New query**.
2. Cole integralmente o conteúdo de `scripts/migration_v3_security_advisor_fixes.sql` e execute (**Run**).
3. Verifique se a transação finalizou com sucesso (`Success. No rows returned`).
4. Impacto imediato:
   - `auth_is_curador()` e `proteger_coluna_role_perfil()` passam a `SECURITY INVOKER` com `SET search_path = ''`, sem recursão em `perfis`, bloqueando auto-promoção para `curador` e removendo `SECURITY DEFINER` de ambas.
   - `handle_new_user()` mantém `SECURITY DEFINER SET search_path = ''` e tem `EXECUTE` revogado de `PUBLIC`, `anon` e `authenticated` (junto com `REVOKE ALL` defensivo em `proteger_coluna_role_perfil()`).
   - Políticas `SELECT` de `pois`, `poi_imagens`, `roteiros` e `roteiro_pois` separam acesso público (`publicado = true`) do acesso curatorial.
   - `colaboracoes_cidada` e `telemetria_eventos` validam payload e estado inicial no `WITH CHECK`.
   - `"Leitura pública acervo-mca"` é removida de `storage.objects` (as imagens continuam acessíveis via URL pública `/storage/v1/object/public/acervo-mca/...`).
   - As views `vw_metricas_*` continuam funcionando normalmente para curadores autenticados.

### Passo 3 — Tratar PostGIS, `spatial_ref_sys` e `st_estimatedextent` (Itens #1, #2, #14–#19)
Escolha **uma** das duas opções abaixo:

#### Opção A (Recomendada em produção — Risco zero): Suporte Supabase
1. Abra um chamado em **Support** no Dashboard do Supabase solicitando:
   - Movimentação/reinstalação gerenciada da extensão `postgis` do schema `public` para o schema `extensions` (visando eliminar `rls_disabled_in_public` em `public.spatial_ref_sys`, `extension_in_public` em `postgis` e os avisos `0028`/`0029` de `public.st_estimatedextent`), preservando a coluna `public.pois.localizacao`, as colunas geradas `lat`/`lng` e o índice `idx_pois_localizacao`.
2. Caso o suporte informe que não realiza a movimentação automática ou você queira aplicar em janela controlada, utilize a **Opção B**.

#### Opção B (Autoatendimento controlado em janela de manutenção): `migration_v3_postgis_extensions_schema.sql`
1. **Pre-flight obrigatório (somente leitura):** execute no SQL Editor a consulta de dependências listada no cabeçalho de `scripts/migration_v3_postgis_extensions_schema.sql` para confirmar que **apenas** `pois` (`localizacao`, `lat`, `lng`, `idx_pois_localizacao`) depende de `postgis`. Se houver objetos customizados criados fora do repositório, **não** execute o script antes de planejar a recriação desses objetos.
2. **Backup obrigatório:** confirme backup/export de `public.pois` antes de rodar.
3. Cole e execute `scripts/migration_v3_postgis_extensions_schema.sql` no SQL Editor:
   - O script roda dentro de `BEGIN ... COMMIT` (transação atômica: qualquer falha desfaz todas as alterações automaticamente).
   - Faz snapshot de `(id, lat, lng)` em `public._backup_pois_coords_v3` e exige contagem não-vazia e paridade integral.
   - Executa `DROP EXTENSION postgis CASCADE`, cria `extensions` (`CREATE SCHEMA IF NOT EXISTS extensions`), instala `postgis` em `extensions` e concede `USAGE ON SCHEMA extensions TO postgres, anon, authenticated, service_role`.
   - Recria `localizacao` (`extensions.geography(POINT, 4326)`), repovoa a partir do backup, valida 100% dos registros, restaura `NOT NULL`, recria as colunas geradas `lat`/`lng` e o índice `idx_pois_localizacao`, valida paridade de coordenadas (`< 1e-6`) e remove a tabela temporária de backup.

### Passo 4 — Verificação pós-migração e atualização do Security Advisor
Execute no SQL Editor para conferir o estado final (somente leitura):
```sql
-- 1. Schema da extensão postgis (esperado: 'extensions')
SELECT e.extname, n.nspname AS schema_atual
FROM pg_extension e
JOIN pg_namespace n ON n.oid = e.extnamespace
WHERE e.extname IN ('postgis', 'uuid-ossp');

-- 2. Funções do app: prosecdef, proconfig (search_path) e ACLs
SELECT p.proname, p.prosecdef, p.proconfig, p.proacl
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('auth_is_curador', 'handle_new_user', 'proteger_coluna_role_perfil');

-- 3. Ausência de WITH CHECK (true) e da policy pública de listagem do bucket
SELECT schemaname, tablename, policyname, cmd, with_check
FROM pg_policies
WHERE (schemaname = 'public' AND with_check = 'true')
   OR (schemaname = 'storage' AND policyname = 'Leitura pública acervo-mca');
```
Em seguida, acesse **Reports / Advisors -> Security Advisor -> Refresh** no Dashboard do Supabase.

> **Nota para novos bancos (greenfield):** ao inicializar um projeto do zero, basta executar `schema.sql` seguido por `scripts/seed_data.sql` (ambos já configurados para `extensions` e políticas endurecidas).

---

## 3. Ação Manual no Painel Auth (`auth_leaked_password_protection` — Item #13 na tabela)

1. No Dashboard do Supabase, acesse **Authentication -> Sign In / Providers** (ou **Authentication -> Providers -> Email**).
2. Localize a opção **Prevent use of leaked passwords** (integração com a base *HaveIBeenPwned*).
3. Ative a chave e clique em **Save**.

### Observações importantes sobre plano e risco real
- **Requisito de plano:** o Supabase exige o **plano Pro ou superior** para habilitar *Leaked Password Protection*. Caso o projeto opere no **Free Tier**, o botão aparecerá bloqueado para upgrade e o aviso permanecerá no Advisor como limitação de plataforma.
- **Contexto da aplicação (`App_Recife_MCA`):** `js/sync.js` utiliza exclusivamente autenticação **sem senha** (**Google OAuth** via `/auth/v1/authorize` e **Magic Link / OTP** via `/auth/v1/otp` e `/auth/v1/verify`). Não existem fluxos de cadastro ou login por senha (`signUp` / `signInWithPassword`) no código cliente, o que reduz materialmente a superfície de risco associada a senhas vazadas mesmo enquanto o projeto estiver no plano gratuito.

---

## 4. Explicação Técnica das Restrições de Superusuário e Propriedade (PostGIS)

No Supabase Cloud, a role administrativa disponível ao desenvolvedor (`postgres`) possui privilégios elevados gerenciados por `supautils`, mas **não é superusuária irrestrita**:

1. **Por que `ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;` falha (`42501`):**
   - Ao instalar `postgis` no schema `public`, a tabela de sistemas de referência espacial `public.spatial_ref_sys` é criada pela extensão com proprietário `supabase_admin`.
   - Tentativas da role `postgres` executarem `ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;` resultam em **`ERROR: 42501: must be owner of table spatial_ref_sys`**.
   - Além disso, habilitar RLS em `spatial_ref_sys` no schema `public` não é a abordagem recomendada porque essa tabela contém apenas metadados públicos de projeções EPSG e deve permanecer fora da API pública.

2. **Por que `ALTER EXTENSION postgis SET SCHEMA extensions;` não funciona (`0A000`):**
   - A partir do PostGIS 3.x, o arquivo de controle da extensão define `relocatable = false` (devido a funções, tipos e referências internas ao próprio schema de instalação).
   - O PostgreSQL rejeita a realocação direta com **`ERROR: 0A000: extension "postgis" does not support SET SCHEMA`**.

3. **Por que `public.st_estimatedextent(...)` (6 avisos) não pode ser corrigido apenas com `REVOKE`:**
   - As 3 sobrecargas de `st_estimatedextent` (`(text, text)`, `(text, text, text)`, `(text, text, text, boolean)`) são funções internas da extensão `postgis` marcadas como `SECURITY DEFINER` e de propriedade de `supabase_admin`.
   - Como pertencem a `supabase_admin` e residem no schema `public` (exposto pelo PostgREST), o Advisor dispara 3 avisos `0028` (para `anon`) e 3 avisos `0029` (para `authenticated`).
   - A correção definitiva é instalar/realocar `postgis` no schema `extensions`, que **não** faz parte dos schemas expostos pela API Data/PostgREST do Supabase — eliminando simultaneamente o erro de `spatial_ref_sys`, o aviso `extension_in_public` e todos os 6 avisos de `st_estimatedextent`.
