# Script de Execução Automatizada da Suíte de Testes da Aplicação
# Projeto: Recife: Museu a Céu Aberto

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "RECIFE: MUSEU A CÉU ABERTO - SUÍTE DE TESTES AUTOMATIZADOS" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$totalTestes = 0
$totalPassou = 0
$totalFalhou = 0

function Assert-Test($nome, $condicao) {
    $global:totalTestes++
    if ($condicao) {
        Write-Host "  [OK] $nome" -ForegroundColor Green
        $global:totalPassou++
    } else {
        Write-Host "  [FALHA] $nome" -ForegroundColor Red
        $global:totalFalhou++
    }
}

# 1. Carrega scripts do projeto para verificação
$schema = Get-Content "js/schema.js" -Raw
$store = Get-Content "js/store.js" -Raw
$i18n = Get-Content "js/i18n.js" -Raw
$dados = Get-Content "js/dados.js" -Raw
$routes = Get-Content "js/routes.js" -Raw
$sheets = Get-Content "js/sheets.js" -Raw
$ui = Get-Content "js/ui.js" -Raw
$app = Get-Content "js/app.js" -Raw
$index = Get-Content "index.html" -Raw

Write-Host "`n--- 1. TESTES UNITÁRIOS DE INTEGRIDADE & SCHEMA ---" -ForegroundColor Yellow

Assert-Test "Schema Validator: BoundingBoxRecife configurada corretamente" (
    $schema -match "minLat:\s*-8\.50" -and $schema -match "maxLng:\s*-34\.70"
)

Assert-Test "Schema Validator: Sanitização estrita contra tags HTML e caracteres de controle" (
    $schema -match "replace\(/\<\[\^\>\]\*\>/g"
)

Write-Host "`n--- 2. TESTES DE INTERNACIONALIZAÇÃO (I18N) ---" -ForegroundColor Yellow

Assert-Test "i18n: Dicionários completos em pt, en e es" (
    $i18n -match "pt:\s*\{" -and $i18n -match "en:\s*\{" -and $i18n -match "es:\s*\{"
)

Write-Host "`n--- 3. TESTES DE GAMIFICAÇÃO & PASSAPORTE CULTURAL ---" -ForegroundColor Yellow

$passport = Get-Content "js/ui/passport.js" -Raw
$notes = Get-Content "js/ui/notes.js" -Raw
$dashboard = Get-Content "js/ui/dashboard.js" -Raw

Assert-Test "Passaporte: Funções de carimbo e contagem presentes no passport.js" (
    $passport -match "alternarCarimboPassaporte" -and
    $passport -match "atualizarInterfacePassaporte" -and
    $passport -match "exibirCertificado"
)

Assert-Test "Gamificação: Modal de Certificado de Conclusão presente no index.html" (
    $index -match "id=['`"]modal-certificado['`"]" -and
    $index -match "id=['`"]cert-roteiro-nome['`"]"
)

Assert-Test "Gamificação: Detecção de proximidade GPS menor que 75m ativa badge no routes.js" (
    $routes -match "distMeters\s*<=\s*75" -and
    $routes -match "badgeProximidade\.classList\.remove\('hidden'\)"
)

Write-Host "`n--- 4. TESTES DE CURADORIA COLABORATIVA ---" -ForegroundColor Yellow

Assert-Test "Curadoria: Modal com campos estruturados no index.html" (
    $index -match "id=['`"]modal-colaborar['`"]" -and
    $index -match "id=['`"]colaborar-nome['`"]" -and
    $index -match "id=['`"]colaborar-tipo['`"]"
)

Assert-Test "Curadoria: Envio de colaboração via API REST (sem mailto:) em notes.js" (
    $notes -match "confirmarEnvioColaboracao" -and
    $notes -match "enviarColaboracaoCidada" -and
    $notes -notmatch "mailto:"
)

Write-Host "`n--- 5. TESTES DE AUTENTICAÇÃO, TELEMETRIA & DASHBOARD ---" -ForegroundColor Yellow

$telemetry = Get-Content "js/telemetry.js" -Raw
$sync = Get-Content "js/sync.js" -Raw

Assert-Test "Telemetria: Classe TelemetryEngine com registro de cliques e Dwell Time" (
    $telemetry -match "class\s+TelemetryEngine" -and
    $telemetry -match "registrarVisualizacaoPoi" -and
    $telemetry -match "iniciarDwellTime" -and
    $telemetry -match "finalizarDwellTime"
)

Assert-Test "Autenticação & Perfil: SyncManager com detecção de Morador vs. Turista" (
    $sync -match "class\s+SyncManager" -and
    $sync -match "autenticar\(" -and
    $sync -match "isMorador\(" -and
    $sync -match "isTurista\("
)

Assert-Test "Autenticação Cloud: Métodos OAuth, Magic Link, OTP e Logout implementados em SyncManager" (
    $sync -match "iniciarLoginGoogle\(" -and
    $sync -match "enviarMagicLink\(" -and
    $sync -match "verificarCodigoOtp\(" -and
    $sync -match "fazerLogout\("
)

Assert-Test "Passaporte & Notas Cloud: Sincronização bidirecional de carimbos e notas de campo" (
    $sync -match "sincronizarAposLogin\(" -and
    $sync -match "sincronizarNotasNuvem\(" -and
    $sync -match "sincronizarCarimboIndividual\(" -and
    $sync -match "salvarNotaNuvem\("
)

Assert-Test "Interface Auth: Formulário de Magic Link e validação de código OTP no HTML" (
    $index -match "id=['`"]auth-magic-email['`"]" -and
    $index -match "id=['`"]auth-otp-container['`"]" -and
    $index -match "id=['`"]auth-otp-token['`"]"
)

Assert-Test "Interface: Modais de Auth, Privacidade e Dashboard CMS (sem onboarding manual)" (
    $index -match "id=['`"]modal-auth['`"]" -and
    $index -match "id=['`"]modal-privacidade['`"]" -and
    $index -match "id=['`"]modal-dashboard-curadoria['`"]" -and
    $index -match "id=['`"]dash-ranking-acessos['`"]" -and
    $index -match "id=['`"]dash-ranking-dwell['`"]" -and
    $index -notmatch "id=['`"]modal-onboarding['`"]"
)

Assert-Test "Dashboard: Funções de renderização analítica, segmentação real e Mini-CMS" (
    $dashboard -match "abrirDashboardCuradoria" -and
    $dashboard -match "renderizarGraficosDashboard" -and
    $dashboard -match "filtrarDashboard" -and
    $dashboard -match "agregarMetricasSegmento"
)

Write-Host "`n--- 6. TESTES DE DEPENDÊNCIAS & PRECACHE PWA ---" -ForegroundColor Yellow

$sw = Get-Content "sw.js" -Raw
$api = Get-Content "js/api.js" -Raw

Assert-Test "Camada de API: McaApiClient com fallback em 3 níveis e normalizador implementados" (
    $api -match "class\s+McaApiClient" -and
    $api -match "normalizarPoisBackend\(" -and
    $api -match "inicializarDados\(" -and
    $api -match "const\s+apiClient\s*=\s*new\s+McaApiClient"
)

Assert-Test "PWA: Módulo api.js incluído no ASSETS_ESTRUTURAIS do Service Worker" (
    $sw -match "api\.js"
)

$swCacheVer = if ($sw -match "CACHE_NAME\s*=\s*'(museu-recife-v\d+)'") { $matches[1] } else { "" }
Assert-Test "PWA: Versão de cache atualizada no sw.js e sincronizada com fontes offline" (
    ($swCacheVer -eq "museu-recife-v21") -and
    ((Get-Content "README.md" -Raw) -match [regex]::Escape($swCacheVer)) -and
    ((Get-Content "PRIVACY.md" -Raw) -match [regex]::Escape($swCacheVer)) -and
    ((Get-Content "SECURITY-REVIEW.md" -Raw) -match [regex]::Escape($swCacheVer)) -and
    ($sw -match "vendor/fonts/fonts\.css")
)

$schemaSql = Get-Content "schema.sql" -Raw -Encoding UTF8
$migV3Sql = Get-Content "scripts/migration_v3_security_advisor_fixes.sql" -Raw -Encoding UTF8
$schemaSqlCode = ($schemaSql -replace '(?s)/\*.*?\*/', '') -replace '(?m)--.*$', ''
$migV3SqlCode = ($migV3Sql -replace '(?s)/\*.*?\*/', '') -replace '(?m)--.*$', ''
Assert-Test "Security Advisor SQL: schema.sql e migration_v3 sem WITH CHECK (true) e sem listagem pública do bucket" (
    ($schemaSqlCode -notmatch "WITH\s+CHECK\s*\(\s*true\s*\)") -and
    ($migV3SqlCode -notmatch "WITH\s+CHECK\s*\(\s*true\s*\)") -and
    ($schemaSqlCode -notmatch 'CREATE\s+POLICY\s+"Leitura pública acervo-mca"') -and
    ($migV3SqlCode -notmatch 'CREATE\s+POLICY\s+"Leitura pública acervo-mca"') -and
    ($migV3SqlCode -match 'DROP\s+POLICY\s+IF\s+EXISTS\s+"Leitura pública acervo-mca"') -and
    ($schemaSqlCode -match "WITH\s+SCHEMA\s+extensions") -and
    (Test-Path "scripts/migration_v3_postgis_extensions_schema.sql") -and
    (Test-Path "docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md")
)

Assert-Test "Segurança: .gitignore protege .env e CSP não permite unsafe-inline em script-src" (
    ((Get-Content ".gitignore" -Raw) -match "\.env") -and
    ($index -match "script-src\s+'self';") -and
    ($sync -notmatch "user_metadata\?\.role")
)

Assert-Test "Arquitetura Modular (untangle-codebase): Submódulos desacoplados de UI presentes" (
    (Test-Path "js/ui/carousel.js") -and
    (Test-Path "js/ui/audioguide.js") -and
    (Test-Path "js/ui/notes.js") -and
    (Test-Path "js/ui/passport.js") -and
    (Test-Path "js/ui/modals.js") -and
    (Test-Path "js/ui/dashboard.js") -and
    (Test-Path "js/ui/gestures.js")
)

Assert-Test "PWA: Novos módulos (telemetry.js, sync.js) incluídos no ASSETS_ESTRUTURAIS" (
    $sw -match "telemetry\.js" -and $sw -match "sync\.js"
)

Assert-Test "HTML: Todos os módulos na ordem correta antes de app.js" (
    $index -match "schema\.js[\s\S]*telemetry\.js[\s\S]*sync\.js[\s\S]*store\.js[\s\S]*i18n\.js[\s\S]*dados\.js[\s\S]*map\.js[\s\S]*routes\.js[\s\S]*ui\.js[\s\S]*sheets\.js[\s\S]*app\.js"
)

Write-Host "`n==========================================================" -ForegroundColor Cyan
Write-Host "RESULTADO: $totalPassou de $totalTestes TESTES APROVADOS! (Falhas: $totalFalhou)" -ForegroundColor $(if ($totalFalhou -eq 0) { "Green" } else { "Red" })
Write-Host "==========================================================" -ForegroundColor Cyan

if ($totalFalhou -eq 0) {
    exit 0
} else {
    exit 1
}
