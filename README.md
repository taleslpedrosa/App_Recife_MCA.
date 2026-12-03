# Recife: Museu a Céu Aberto (MCA)

Aplicação web progressiva (PWA) de cartografia histórica do Recife que cataloga 51 pontos de interesse, monumentos e espaços de memória urbana em formato offline-first, com roteiros culturais temáticos, passaporte de visitas, audiodescrição e painel de curadoria.

**Versão de cache PWA atual:** `museu-recife-v21`  
**Privacidade e proteção de dados (LGPD):** consulte [PRIVACY.md](PRIVACY.md)

## Funcionalidades principais

- **Mapa interativo e offline-first:** construído com Leaflet (`vendor/leaflet`), camadas cartográficas Esri/OpenStreetMap, barra de escala métrica, legenda recolhível, marcadores com codificação dupla acessível para daltonismo e precache enxuto de fontes locais (`vendor/fonts`) via Service Worker (`sw.js`), com imagens de POIs cacheadas sob demanda.
- **51 pontos históricos e 3 circuitos curados:** *Origens do Recife* (`origens`), *Recife Sagrado* (`sagrado`, em azul de alto contraste) e *Circuito da Poesia* (`poesia`), com badges cruzados na ficha de cada monumento.
- **Rotas a pé pelas ruas:** solicitação explícita de permissão de GPS, cálculo pedestre dinâmico via OSRM (`foot` profile, coordenadas minimizadas em 4 casas decimais) acompanhando o movimento do visitante e contingência com cache local dos circuitos.
- **Galeria adaptativa de mídia:** componente em `js/ui/carousel.js` adaptado para 0 fotos (estado de catalogação instantâneo), 1 foto (exibição direta sem controles redundantes) ou múltiplas fotos (carrossel com suporte a toque e teclado).
- **Passaporte cultural, certificado exportável e notas de campo:** registro de carimbos sincronizado entre `store.js`, mapa, menu lateral e Supabase opcional (`Supabase Auth` via Google ou Magic Link), além de exportação de certificado PNG via Canvas.
- **Colaboração cidadã direta:** formulário conectado à API REST (`POST /rest/v1/colaboracoes_cidada`) com campo de URL de anexo opcional e fila offline local.
- **Identificação automática e privacidade verificável:** inferência em segundo plano (`morador`, `turista_nacional`, `turista_internacional`), chave de recusa (opt-out) na coleta de telemetria, filtro de busca contra PII acidental e Política de Segurança de Conteúdo estrita (`script-src 'self'`).
- **Painel da curadoria e Mini-CMS:** acesso autenticado para curadores (`app_metadata.role = 'curador'` ou papel verificado no servidor) com métricas segmentadas reais (`vw_metricas_poi_por_segmento`), moderação de colaborações cidadãs, edição textual de POIs e upload de fotografias para o bucket `acervo-mca`.

## Estrutura do projeto

- `index.html`: interface principal, CSP, cabeçalho, menu lateral, modais e painel de detalhes (`#bottom-sheet`).
- `css/style.css` e `css/tailwind.generated.css`: tokens visuais editoriais e layout responsivo para telas retrato e paisagem (`@media (max-height: 540px) and (orientation: landscape)`).
- `vendor/`: dependências locais do Leaflet (`vendor/leaflet/`) e fontes/ícones embarcados (`vendor/fonts/`), sem requisições externas de fonte em tempo de execução.
- `js/schema.js`: validação de coordenadas, sanitização XSS e normalização de URLs de mídia.
- `js/dados.js`: catálogo base em JavaScript gerado automaticamente a partir de `dados_recife_google_sheets.csv`.
- `js/store.js`, `js/api.js`, `js/sync.js`, `js/telemetry.js`: estado reativo, cliente REST Supabase, autenticação opcional, perfil automático e fila anônima de telemetria.
- `js/map.js`, `js/routes.js`, `js/ui.js`, `js/ui/*.js`: mapa, roteamento OSRM, carrossel, passaporte, audiodescrição, notas/colaboração, modais e Mini-CMS de curadoria.
- `schema.sql`, `scripts/migration_v2_security_storage_cms.sql`, `scripts/migration_v3_security_advisor_fixes.sql` e `scripts/migration_v3_postgis_extensions_schema.sql`: esquema PostgreSQL/PostGIS (`extensions` schema), triggers/funções endurecidas com `SET search_path = ''`, políticas RLS não-recursivas e sem `WITH CHECK (true)`, views com `security_invoker`, bucket `acervo-mca` sem listagem pública e scripts de remediação incremental.
- `SECURITY-REVIEW.md` e `docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md`: revisão de segurança da aplicação e guia completo dos 19 itens do Supabase Security Advisor (ações no SQL Editor, Auth e limitações de objetos gerenciados por extensão).
- `scripts/sync_catalog.js` e `scripts/upload_media_to_storage.js`: sincronização CSV -> `js/dados.js` + `scripts/seed_data.sql` e migração em lote de fotos para o Supabase Storage.
- `tests/`: suíte automatizada executada via Node (`tests/run_all.js`) e verificação de governança em `tests/run_tests.ps1`.

## Como executar localmente

1. Instale as dependências de desenvolvimento (Tailwind CSS):

   ```bash
   npm install
   ```

2. Gere o CSS compilado do Tailwind, execute os testes automatizados e inicie o servidor local de desenvolvimento:

   ```bash
   npm run build:css
   npm test
   npm run serve
   ```

3. Abra `http://127.0.0.1:4173` (ou `http://localhost:4173`) no navegador.

## Sincronização do catálogo e banco de dados (Supabase)

- **Atualizar catálogo a partir da planilha CSV:**

  ```bash
  node scripts/sync_catalog.js
  ```

  O comando valida os registros de `dados_recife_google_sheets.csv` e regenera `js/dados.js` e `scripts/seed_data.sql`.

- **Aplicar segurança e migrações no Supabase:**  
  Em bancos novos, execute `schema.sql` seguido por `scripts/seed_data.sql`. Em bancos já inicializados (v1/v2), execute `scripts/migration_v3_security_advisor_fixes.sql` no SQL Editor (não-destrutivo) e consulte [docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md](docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md) para a relocação opcional do PostGIS (`scripts/migration_v3_postgis_extensions_schema.sql`) e ativação manual de proteção contra senhas vazadas no painel Auth.

- **Migrar imagens do acervo para o bucket `acervo-mca`:**  
  Adicione `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` ao seu arquivo `.env` local (nunca versionado) e execute:

  ```bash
  node scripts/upload_media_to_storage.js
  ```

## Governança e documentação viva

Toda alteração de código, coleta de dados, catálogo ou versão de cache em `sw.js` exige atualização correspondente deste [README.md](README.md) e do arquivo [PRIVACY.md](PRIVACY.md). O cumprimento dessa regra, a integridade das fontes locais e os módulos JavaScript são verificados automaticamente em `npm test`.
