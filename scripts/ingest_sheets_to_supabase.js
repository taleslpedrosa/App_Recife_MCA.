/**
 * Wrapper de compatibilidade para ingestão inicial de dados no Supabase.
 * Delega diretamente ao gerador único scripts/sync_catalog.js.
 */
const { sincronizarTudo } = require('./sync_catalog');

try {
    sincronizarTudo();
} catch (err) {
    console.error('Falha na execução do script:', err);
    process.exit(1);
}
