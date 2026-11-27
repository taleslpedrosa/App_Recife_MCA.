/**
 * Script Administrativo (Fase 2): Migração de Imagens para Supabase Storage (bucket 'acervo-mca')
 *
 * Pré-requisitos no .env (ou variáveis de ambiente):
 *   SUPABASE_URL=https://<projeto>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=<chave-service-role>
 *
 * Uso:
 *   node scripts/upload_media_to_storage.js [--dry-run]
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const BUCKET_NAME = 'acervo-mca';

function carregarEnvLocal() {
    if (!fs.existsSync(ENV_PATH)) return;
    const linhas = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
    for (const linha of linhas) {
        const limpa = linha.trim();
        if (!limpa || limpa.startsWith('#')) continue;
        const eqIdx = limpa.indexOf('=');
        if (eqIdx === -1) continue;
        const chave = limpa.slice(0, eqIdx).trim();
        const valor = limpa.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[chave]) {
            process.env[chave] = valor;
        }
    }
}

function detectarMime(nomeArquivo) {
    const ext = path.extname(nomeArquivo).toLowerCase();
    if (ext === '.webp') return 'image/webp';
    if (ext === '.png') return 'image/png';
    if (ext === '.avif') return 'image/avif';
    return 'image/jpeg';
}

function extrairIdDrive(url) {
    if (!url || !url.includes('drive.google.com')) return null;
    const m1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return m1 ? m1[1] : (m2 ? m2[1] : null);
}

async function obterBufferImagem(urlOuCaminho) {
    if (/^https?:\/\//i.test(urlOuCaminho)) {
        const driveId = extrairIdDrive(urlOuCaminho);
        const urlDownload = driveId
            ? `https://drive.google.com/uc?export=download&id=${driveId}`
            : urlOuCaminho;

        const res = await fetch(urlDownload);
        if (!res.ok) {
            throw new Error(`Falha ao baixar ${urlDownload}: HTTP ${res.status}`);
        }
        const buf = Buffer.from(await res.arrayBuffer());
        const contentType = res.headers.get('content-type') || 'image/jpeg';
        const ext = contentType.includes('webp') ? '.webp'
            : contentType.includes('png') ? '.png' : '.jpg';
        return { buffer: buf, contentType, ext };
    }

    const caminhoLocal = path.resolve(ROOT_DIR, urlOuCaminho.replace(/^\.\//, ''));
    if (!fs.existsSync(caminhoLocal)) {
        throw new Error(`Arquivo local não encontrado: ${caminhoLocal}`);
    }
    return {
        buffer: fs.readFileSync(caminhoLocal),
        contentType: detectarMime(caminhoLocal),
        ext: path.extname(caminhoLocal).toLowerCase() || '.jpg'
    };
}

async function enviarParaStorage(supabaseUrl, serviceKey, objectPath, buffer, contentType) {
    const endpoint = `${supabaseUrl}/storage/v1/object/${BUCKET_NAME}/${objectPath}`;
    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'apikey': serviceKey,
            'Authorization': `Bearer ${serviceKey}`,
            'Content-Type': contentType,
            'x-upsert': 'true'
        },
        body: buffer
    });

    if (!res.ok) {
        const errTxt = await res.text();
        throw new Error(`Upload falhou (${res.status}): ${errTxt}`);
    }
    return `${supabaseUrl}/storage/v1/object/public/${BUCKET_NAME}/${objectPath}`;
}

async function executar() {
    carregarEnvLocal();
    const dryRun = process.argv.includes('--dry-run');
    const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

    if (!supabaseUrl || !serviceKey) {
        console.error('Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env para executar a migração de mídia.');
        process.exit(1);
    }

    const headers = {
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Accept': 'application/json'
    };

    const resImgs = await fetch(`${supabaseUrl}/rest/v1/poi_imagens?select=id,poi_id,url,url_original_drive,ordem&order=poi_id.asc,ordem.asc`, { headers });
    if (!resImgs.ok) {
        throw new Error(`Erro ao consultar poi_imagens: HTTP ${resImgs.status}`);
    }

    const registros = await resImgs.json();
    console.log(`Encontrados ${registros.length} registros em poi_imagens.`);

    let migradas = 0;
    for (const reg of registros) {
        if (reg.url && reg.url.includes(`/storage/v1/object/public/${BUCKET_NAME}/`)) {
            console.log(`[SKIP] POI ${reg.poi_id} (ordem ${reg.ordem}) já está no Storage.`);
            continue;
        }

        const origem = reg.url || reg.url_original_drive;
        if (!origem) continue;

        console.log(`[MIGRANDO] POI ${reg.poi_id} (ordem ${reg.ordem}): ${origem}`);
        if (dryRun) {
            migradas++;
            continue;
        }

        const { buffer, contentType, ext } = await obterBufferImagem(origem);
        const objectPath = `pois/poi-${reg.poi_id}-foto-${reg.ordem}${ext}`;
        const publicUrl = await enviarParaStorage(supabaseUrl, serviceKey, objectPath, buffer, contentType);

        const driveOriginal = reg.url_original_drive || (origem.includes('google') ? origem : null);
        const resPatch = await fetch(`${supabaseUrl}/rest/v1/poi_imagens?id=eq.${reg.id}`, {
            method: 'PATCH',
            headers: {
                ...headers,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
                url: publicUrl,
                url_original_drive: driveOriginal
            })
        });

        if (!resPatch.ok) {
            throw new Error(`Falha ao atualizar poi_imagens id=${reg.id}: HTTP ${resPatch.status}`);
        }
        migradas++;
        console.log(`  -> Publicada em: ${publicUrl}`);
    }

    console.log(`\nConcluído. Total processado${dryRun ? ' (dry-run)' : ''}: ${migradas}.`);
}

if (require.main === module) {
    executar().catch(err => {
        console.error('Erro na migração de mídia:', err);
        process.exit(1);
    });
}

module.exports = { extrairIdDrive, detectarMime };
