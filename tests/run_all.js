#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function criarMockElemento(tagName = 'div', id = '') {
    const classSet = new Set();
    const attrs = new Map();
    const listeners = new Map();
    let _innerText = '';
    let _innerHTML = '';

    const el = {
        tagName: String(tagName || 'div').toUpperCase(),
        id,
        value: '',
        checked: false,
        disabled: false,
        files: [],
        style: {},
        children: [],
        className: '',
        parentNode: null,
        classList: {
            add: (...cls) => {
                cls.forEach(c => c && classSet.add(c));
                el.className = Array.from(classSet).join(' ');
            },
            remove: (...cls) => {
                cls.forEach(c => classSet.delete(c));
                el.className = Array.from(classSet).join(' ');
            },
            toggle: (c, force) => {
                const deveAdicionar = force === undefined ? !classSet.has(c) : Boolean(force);
                if (deveAdicionar) classSet.add(c);
                else classSet.delete(c);
                el.className = Array.from(classSet).join(' ');
                return deveAdicionar;
            },
            contains: (c) => classSet.has(c)
        },
        setAttribute: (k, v) => {
            attrs.set(k, String(v));
            if (k === 'class') {
                classSet.clear();
                String(v).split(/\s+/).filter(Boolean).forEach(c => classSet.add(c));
                el.className = String(v);
            }
        },
        getAttribute: (k) => {
            if (k === 'class') return el.className;
            return attrs.has(k) ? attrs.get(k) : null;
        },
        appendChild: (child) => {
            if (child) {
                child.parentNode = el;
                el.children.push(child);
            }
            return child;
        },
        append: (...items) => {
            items.forEach(item => {
                if (item && typeof item === 'object') {
                    el.appendChild(item);
                }
            });
        },
        replaceWith: (novo) => {
            if (!el.parentNode) return;
            const idx = el.parentNode.children.indexOf(el);
            if (idx > -1) {
                if (novo) novo.parentNode = el.parentNode;
                el.parentNode.children[idx] = novo;
            }
        },
        remove: () => {
            if (!el.parentNode) return;
            const idx = el.parentNode.children.indexOf(el);
            if (idx > -1) el.parentNode.children.splice(idx, 1);
            el.parentNode = null;
        },
        focus: () => {},
        click: () => {
            if (typeof el.onclick === 'function') el.onclick({ stopPropagation: () => {}, target: el });
        },
        addEventListener: (ev, fn) => {
            if (!listeners.has(ev)) listeners.set(ev, []);
            listeners.get(ev).push(fn);
        },
        dispatchEvent: (ev) => {
            const lista = listeners.get(ev.type || ev) || [];
            lista.forEach(fn => fn(ev));
        },
        querySelectorAll: () => [],
        querySelector: () => null,
        get innerText() { return _innerText; },
        set innerText(v) { _innerText = String(v ?? ''); },
        get textContent() { return _innerText; },
        set textContent(v) { _innerText = String(v ?? ''); },
        get innerHTML() { return _innerHTML; },
        set innerHTML(v) {
            _innerHTML = String(v ?? '');
            if (_innerHTML === '') el.children = [];
        }
    };
    return el;
}

function criarAmbienteNavegador() {
    const elementsById = new Map();
    const docListeners = new Map();
    const winListeners = new Map();
    const intervalos = [];
    const storageMap = new Map();

    const localStorageMock = {
        getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
        setItem: (k, v) => storageMap.set(k, String(v)),
        removeItem: (k) => storageMap.delete(k),
        clear: () => storageMap.clear(),
        get length() { return storageMap.size; },
        key: (i) => Array.from(storageMap.keys())[i] || null
    };

    function buscarElementoPorId(node, id) {
        if (!node) return null;
        if (node.id === id) return node;
        if (Array.isArray(node.children)) {
            for (const c of node.children) {
                const achado = buscarElementoPorId(c, id);
                if (achado) return achado;
            }
        }
        return null;
    }

    const bodyEl = criarMockElemento('body', 'body');
    const documentMock = {
        documentElement: { lang: 'pt-BR' },
        body: bodyEl,
        createElement: (tag) => criarMockElemento(tag),
        getElementById: (id) => {
            const noArvore = buscarElementoPorId(bodyEl, id);
            if (noArvore) return noArvore;
            if (!elementsById.has(id)) {
                elementsById.set(id, criarMockElemento('div', id));
            }
            return elementsById.get(id);
        },
        querySelectorAll: () => [],
        querySelector: () => null,
        offsetParent: {},
        addEventListener: (ev, fn) => {
            if (!docListeners.has(ev)) docListeners.set(ev, []);
            docListeners.get(ev).push(fn);
        },
        dispatchEvent: (ev) => {
            const fns = docListeners.get(ev?.type) || [];
            fns.forEach(fn => fn(ev));
        }
    };

    const mapLayerStub = () => ({
        addTo: function () { return this; },
        setLatLng: function () { return this; },
        getBounds: function () { return { isValid: () => true }; },
        bindPopup: function () { return this; },
        on: function () { return this; }
    });

    const LStub = {
        map: () => ({
            setView: function () { return this; },
            panTo: function () { return this; },
            fitBounds: function () { return this; },
            removeLayer: function () {},
            addLayer: function () {},
            on: function () { return this; },
            getContainer: () => criarMockElemento('div')
        }),
        control: {
            zoom: () => ({ addTo: () => ({}) }),
            scale: () => ({ addTo: () => ({}) })
        },
        tileLayer: () => ({ addTo: () => ({}) }),
        marker: () => mapLayerStub(),
        polyline: () => mapLayerStub(),
        layerGroup: () => ({ addTo: () => ({}), clearLayers: () => {}, addLayer: () => {} }),
        divIcon: (opts) => opts,
        latLngBounds: () => ({ extend: () => {}, isValid: () => true }),
        LatLng: function (lat, lng) { this.lat = lat; this.lng = lng; }
    };

    const windowMock = {
        location: {
            hostname: 'recife-mca.example',
            origin: 'https://recife-mca.example',
            pathname: '/',
            search: '',
            hash: '',
            protocol: 'https:',
            href: 'https://recife-mca.example/'
        },
        history: { replaceState: () => {} },
        localStorage: localStorageMock,
        document: documentMock,
        addEventListener: (ev, fn) => {
            if (!winListeners.has(ev)) winListeners.set(ev, []);
            winListeners.get(ev).push(fn);
        },
        dispatchEvent: (ev) => {
            const fns = winListeners.get(ev?.type || ev) || [];
            fns.forEach(fn => fn(ev));
        },
        alert: () => {},
        confirm: () => true,
        open: () => {}
    };

    const navigatorMock = {
        onLine: true,
        userAgent: 'NodeTestHarness',
        geolocation: {
            getCurrentPosition: () => {},
            watchPosition: () => 1,
            clearWatch: () => {}
        },
        permissions: {
            query: async () => ({ state: 'granted' })
        }
    };

    const fetchDefault = async () => ({
        ok: true,
        status: 200,
        json: async () => ({})
    });

    const context = {
        window: windowMock,
        document: documentMock,
        navigator: navigatorMock,
        localStorage: localStorageMock,
        L: LStub,
        console,
        Math,
        Date,
        JSON,
        Number,
        String,
        Array,
        Object,
        Map,
        Set,
        WeakMap,
        Promise,
        URL,
        URLSearchParams,
        AbortController,
        Blob: function (parts, opts) { this.parts = parts; this.type = opts?.type; },
        CustomEvent: function (type, opts) { this.type = type; this.detail = opts?.detail; },
        Event: function (type) { this.type = type; },
        setTimeout,
        clearTimeout,
        setInterval: (fn, ms) => {
            const id = setInterval(fn, ms);
            if (typeof id.unref === 'function') id.unref();
            intervalos.push(id);
            return id;
        },
        clearInterval,
        fetch: fetchDefault,
        atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
        btoa: (str) => Buffer.from(str, 'binary').toString('base64')
    };

    context.window.fetch = (...args) => context.fetch(...args);
    context.globalThis = context;
    vm.createContext(context);

    return {
        context,
        cleanup: () => intervalos.forEach(id => clearInterval(id)),
        resetDomId: (id) => elementsById.delete(id)
    };
}

function carregarScriptVm(ctx, relPath) {
    const absPath = path.join(ROOT, relPath);
    const code = fs.readFileSync(absPath, 'utf8');
    vm.runInContext(code, ctx, { filename: relPath });
}

function obterSimboloVm(ctx, nome) {
    if (ctx.window && ctx.window[nome] !== undefined) return ctx.window[nome];
    if (ctx[nome] !== undefined) return ctx[nome];
    try {
        return vm.runInContext(nome, ctx);
    } catch (e) {
        return undefined;
    }
}

async function runSuite() {
    const { context, cleanup } = criarAmbienteNavegador();
    let passed = 0;
    let failed = 0;

    async function check(nome, fn) {
        try {
            await fn();
            passed += 1;
            console.log(`  [PASS] ${nome}`);
        } catch (err) {
            failed += 1;
            console.error(`  [FAIL] ${nome}: ${err.message}`);
        }
    }

    try {
        // Carrega scripts da aplicação na ordem do index.html
        const scriptsApp = [
            'js/schema.js',
            'js/store.js',
            'js/i18n.js',
            'js/dados.js',
            'js/telemetry.js',
            'js/sync.js',
            'js/map.js',
            'js/routes.js',
            'js/ui/carousel.js',
            'js/ui/audioguide.js',
            'js/ui/notes.js',
            'js/ui/passport.js',
            'js/ui/modals.js',
            'js/ui/dashboard.js',
            'js/ui/gestures.js',
            'js/ui.js',
            'js/sheets.js',
            'js/config.js',
            'js/api.js'
        ];
        scriptsApp.forEach(s => carregarScriptVm(context, s));

        // Executa suítes browser (unit_tests.js & integration_tests.js) via TestRunner em VM
        if (fs.existsSync(path.join(ROOT, 'tests/test_runner.js'))) {
            carregarScriptVm(context, 'tests/test_runner.js');
            const TestRunnerCls = context.window.TestRunner;
            const antesCtx = new Set(Object.getOwnPropertyNames(context));
            if (fs.existsSync(path.join(ROOT, 'tests/unit_tests.js'))) {
                carregarScriptVm(context, 'tests/unit_tests.js');
            }
            if (fs.existsSync(path.join(ROOT, 'tests/integration_tests.js'))) {
                carregarScriptVm(context, 'tests/integration_tests.js');
            }
            const novasFuncoes = Object.getOwnPropertyNames(context).filter(
                k => !antesCtx.has(k) && typeof context[k] === 'function'
            );
            const runnerInst = new TestRunnerCls();
            vm.runInContext('this.__runnerInst = null;', context);
            context.__runnerInst = runnerInst;
            console.log('\n[1/2] Executando funções browser legadas:', novasFuncoes);
            for (const fnNome of novasFuncoes) {
                await context[fnNome](runnerInst);
            }
            runnerInst.imprimirRelatorioFinal();
            console.log(`  Suíte browser: ${runnerInst.totalPassou} passou, ${runnerInst.totalFalhou} falhou.`);
            assert.strictEqual(runnerInst.totalFalhou, 0, `Suíte browser apresentou ${runnerInst.totalFalhou} falha(s)`);
            passed += runnerInst.totalPassou;
        }

        console.log('\n[2/2] Executando testes consolidados dos 5 pilares:');

        await check('Catálogo contém 51 POIs válidos, 3 roteiros e ZERO campos vazios/duplicados', () => {
            const lista = obterSimboloVm(context, 'pois');
            const roteirosObj = obterSimboloVm(context, 'roteiros');
            assert.strictEqual(lista.length, 51, `Esperado 51 POIs, obtido ${lista.length}`);
            const ids = new Set();
            lista.forEach(p => {
                assert.ok(!ids.has(p.id), `ID duplicado: ${p.id}`);
                ids.add(p.id);
                assert.ok(p.titulo && p.titulo.trim().length > 2, `Título vazio em ${p.id}`);
                assert.ok(p.categoria && p.categoria.trim().length > 0, `Categoria vazia em ${p.id}`);
                assert.ok(Array.isArray(p.tags) && p.tags.length > 0, `Tags vazias em ${p.id}`);
                assert.ok(typeof p.lat === 'number' && !isNaN(p.lat), `Lat inválida em ${p.id}`);
                assert.ok(typeof p.lng === 'number' && !isNaN(p.lng), `Lng inválida em ${p.id}`);
            });
            assert.ok(roteirosObj.origens && roteirosObj.sagrado && roteirosObj.poesia, 'Circuitos ausentes');
        });

        await check('Schema sanitiza XSS e converte URLs do Google Drive para lh3 seguro', () => {
            const sanitizar = obterSimboloVm(context, 'sanitizarString');
            const converterDrive = obterSimboloVm(context, 'converterUrlGoogleDrive');
            const sanitizarUrl = obterSimboloVm(context, 'sanitizarUrlImagem');

            const limpo = sanitizar('<script>alert(1)</script>Patrimônio <b>Histórico</b>', true);
            assert.ok(!limpo.includes('<script>') && !limpo.includes('<b>'), `Sanitização falhou: ${limpo}`);
            assert.ok(limpo.includes('Patrimônio Histórico'), 'Texto válido perdido na sanitização');

            const drive = converterDrive('https://drive.google.com/file/d/1ABCxyz_99/view?usp=sharing');
            assert.strictEqual(drive, 'https://lh3.googleusercontent.com/d/1ABCxyz_99');
            assert.ok(!sanitizarUrl('javascript:alert(1)'), 'URL javascript: deve ser rejeitada');
        });

        await check('Carrossel trata 0 fotos (sem icone-192), 1 foto (sem setas/dots) e N fotos (controles + swipe)', () => {
            const container = context.document.createElement('figure');
            const cm = obterSimboloVm(context, 'CarouselModule');

            // 0 fotos
            cm.renderizar(container, { titulo: 'Teste 0', imagem: [] });
            assert.strictEqual(cm.fotos.length, 0);
            assert.ok(container.children.length === 1, 'Deveria renderizar 1 bloco placeholder');
            const placeholderJson = JSON.stringify(container.children, (k, v) => k === 'parentNode' ? undefined : v);
            assert.ok(!placeholderJson.includes('icone-192.png'), 'Placeholder não pode referenciar icone-192.png');

            // 1 foto -> nenhuma seta .carousel-btn nem .carousel-indicators
            cm.renderizar(container, {
                titulo: 'Teste 1',
                imagem: ['https://example.org/foto1.jpg'],
                imagemMeta: [{ url: 'https://example.org/foto1.jpg', legenda: 'Fachada', credito: 'Acervo' }]
            });
            assert.strictEqual(cm.fotos.length, 1);
            const classes1 = container.children.map(c => c.className || '');
            assert.ok(!classes1.some(c => c.includes('carousel-btn')), '1 foto não pode renderizar setas');
            assert.ok(!classes1.some(c => c.includes('carousel-indicators')), '1 foto não pode renderizar indicadores');
            assert.ok(classes1.some(c => c.includes('carousel-caption')), 'Legenda deve aparecer quando houver meta');

            // N fotos -> setas + contador + pontos + troca de índice + swipe
            cm.renderizar(container, {
                titulo: 'Teste N',
                imagem: ['https://example.org/a.jpg', 'https://example.org/b.jpg', 'https://example.org/c.jpg']
            });
            assert.strictEqual(cm.fotos.length, 3);
            assert.strictEqual(cm.indiceAtual, 0);
            const classesN = container.children.map(c => c.className || '');
            assert.ok(classesN.some(c => c.includes('carousel-btn prev')), 'Falta botão prev');
            assert.ok(classesN.some(c => c.includes('carousel-btn next')), 'Falta botão next');
            assert.ok(classesN.some(c => c.includes('carousel-indicators')), 'Faltam dots');

            container.ontouchstart({ touches: [{ clientX: 200 }] });
            container.ontouchend({ changedTouches: [{ clientX: 120 }] });
            assert.strictEqual(cm.indiceAtual, 1, 'Swipe para esquerda deveria avançar slide');
            cm.irParaFoto(2);
            assert.strictEqual(cm.indiceAtual, 2);
            cm.proximo();
            assert.strictEqual(cm.indiceAtual, 0, 'Próximo no último slide deve voltar ao início');
        });

        await check('Passaporte unifica estado no store.toggleVisitado e exibe contagem dinâmica (51)', () => {
            context.localStorage.clear();
            const storeObj = obterSimboloVm(context, 'store');
            const listaPois = obterSimboloVm(context, 'pois');
            const passportMod = obterSimboloVm(context, 'PassportModule');

            storeObj.setPois(listaPois);
            vm.runInContext('openedPoi = pois[0];', context);

            const marcado = passportMod.alternarCarimboPassaporte();
            assert.strictEqual(marcado, true);
            assert.ok(storeObj.carimbosVisitados.includes(listaPois[0].id));

            passportMod.atualizarInterfacePassaporte();
            const cont = context.document.getElementById('passaporte-contador');
            assert.strictEqual(cont.innerText, '1/51');

            const desmarcado = passportMod.alternarCarimboPassaporte();
            assert.strictEqual(desmarcado, false);
            assert.ok(!storeObj.carimbosVisitados.includes(listaPois[0].id));
        });

        await check('Identificação automática infere morador vs turista sem modais manuais', () => {
            context.localStorage.clear();
            const SyncCls = obterSimboloVm(context, 'SyncManager');
            // Coordenada no Marco Zero (RMR) -> morador
            context.localStorage.clear();
            const sm = new SyncCls();
            sm.inferirPerfilAutomatico({ lat: -8.0631, lng: -34.8711, idioma: 'pt' });
            assert.strictEqual(sm.perfil.tipoVisitante, 'morador');

            // Visitante em São Paulo -> turista_nacional
            context.localStorage.clear();
            const smBr = new SyncCls();
            smBr.inferirPerfilAutomatico({ lat: -23.5505, lng: -46.6333, idioma: 'pt' });
            assert.strictEqual(smBr.perfil.tipoVisitante, 'turista_nacional');

            // Visitante em Lisboa / EN -> turista_internacional
            context.localStorage.clear();
            const smInt = new SyncCls();
            smInt.inferirPerfilAutomatico({ lat: 38.7223, lng: -9.1393, idioma: 'en' });
            assert.strictEqual(smInt.perfil.tipoVisitante, 'turista_internacional');

            const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
            assert.ok(!html.includes('modal-onboarding'), 'Modal manual modal-onboarding deve estar ausente do index.html');
            assert.ok(!html.includes('abrirConfiguracaoPerfilLocal'), 'Botão manual abrirConfiguracaoPerfilLocal deve estar ausente');
        });

        await check('Roteamento OSRM calcula trajetória pelas ruas e suporta contingência offline', async () => {
            context.fetch = async (url) => {
                assert.ok(url.includes('router.project-osrm.org/route/v1/foot/'), `URL OSRM inválida: ${url}`);
                return {
                    ok: true,
                    status: 200,
                    json: async () => ({
                        routes: [{
                            distance: 640,
                            duration: 480,
                            geometry: {
                                coordinates: [
                                    [-34.8711, -8.0631],
                                    [-34.8725, -8.0622],
                                    [-34.8740, -8.0615]
                                ]
                            }
                        }]
                    })
                };
            };

            const buscarOsrm = obterSimboloVm(context, 'buscarRotaPedestreOsrm');
            const resOsrm = await buscarOsrm([[-8.0631, -34.8711], [-8.0615, -34.8740]]);
            assert.ok(resOsrm, 'OSRM deveria retornar geometria');
            assert.strictEqual(resOsrm.coords.length, 3);
            assert.deepStrictEqual(Array.from(resOsrm.coords[1]), [-8.0622, -34.8725]);
            assert.strictEqual(resOsrm.distanceMeters, 640);
            assert.strictEqual(resOsrm.durationMinutes, 8);

            // Offline fallback
            context.navigator.onLine = false;
            const resOffline = await buscarOsrm([[-8.0631, -34.8711], [-8.0615, -8.0640]]);
            assert.strictEqual(resOffline, null);
            context.navigator.onLine = true;
        });

        await check('Colaboração cidadã envia POST /rest/v1/colaboracoes_cidada (sem mailto:) e enfileira offline', async () => {
            const notesSrc = fs.readFileSync(path.join(ROOT, 'js/ui/notes.js'), 'utf8');
            assert.ok(!notesSrc.includes('mailto:'), 'notes.js não pode conter mailto:');

            const notesMod = obterSimboloVm(context, 'NotesModule');
            let ultimaRequisicao = null;
            context.fetch = async (url, opts) => {
                ultimaRequisicao = { url, opts };
                return { ok: true, status: 201, json: async () => ({}) };
            };

            vm.runInContext("openedPoi = { id: 1, titulo: 'Marco Zero' };", context);
            context.document.getElementById('colaborar-nome').value = 'Maria';
            context.document.getElementById('colaborar-email').value = 'maria@exemplo.br';
            context.document.getElementById('colaborar-tipo').value = 'Memória ou Relato Oral';
            context.document.getElementById('colaborar-mensagem').value = 'Lembro dos bondes passando na praça nos anos 1950.';

            const enviado = await notesMod.confirmarEnvioColaboracao();
            assert.strictEqual(enviado, true);
            assert.ok(ultimaRequisicao.url.endsWith('/rest/v1/colaboracoes_cidada'));
            assert.strictEqual(ultimaRequisicao.opts.method, 'POST');
            const body = JSON.parse(ultimaRequisicao.opts.body);
            assert.strictEqual(body.poi_id, 1);
            assert.strictEqual(body.nome_autor, 'Maria');

            // Falha de rede -> fila offline + flush posterior
            context.fetch = async () => { throw new Error('Network down'); };
            context.document.getElementById('colaborar-mensagem').value = 'Relato digitado sem internet no bairro do Recife.';
            const offlineOk = await notesMod.confirmarEnvioColaboracao();
            assert.strictEqual(offlineOk, false);
            assert.strictEqual(notesMod.obterFilaOffline().length, 1);

            context.fetch = async () => ({ ok: true, status: 201, json: async () => ({}) });
            const sincronizados = await notesMod.sincronizarFilaOffline();
            assert.strictEqual(sincronizados, 1);
            assert.strictEqual(notesMod.obterFilaOffline().length, 0);
        });

        await check('Dashboard da Curadoria agrega métricas reais por segmento sem multiplicador sintético', () => {
            const dm = obterSimboloVm(context, 'DashboardModule');
            const linhas = [
                { poi_id: 1, titulo: 'Marco Zero', segmento: 'morador', total_visualizacoes: 10, total_audio_plays: 4, total_visitas_fisicas: 3, tempo_total_permanencia_segundos: 120 },
                { poi_id: 1, titulo: 'Marco Zero', segmento: 'turista_nacional', total_visualizacoes: 25, total_audio_plays: 12, total_visitas_fisicas: 8, tempo_total_permanencia_segundos: 300 },
                { poi_id: 2, titulo: 'Torre Malakoff', segmento: 'turista_internacional', total_visualizacoes: 15, total_audio_plays: 6, total_visitas_fisicas: 2, tempo_total_permanencia_segundos: 180 }
            ];

            dm.segmentoAtivo = 'morador';
            const soMoradores = dm.agregarMetricasSegmento(linhas);
            assert.strictEqual(soMoradores.length, 1);
            assert.strictEqual(soMoradores[0].total_visualizacoes, 10);

            dm.segmentoAtivo = 'turista';
            const soTuristas = dm.agregarMetricasSegmento(linhas);
            assert.strictEqual(soTuristas.length, 2);
            assert.strictEqual(soTuristas.find(x => x.poi_id === 1).total_visualizacoes, 25);

            dm.segmentoAtivo = 'todos';
            const todos = dm.agregarMetricasSegmento(linhas);
            assert.strictEqual(todos.find(x => x.poi_id === 1).total_visualizacoes, 35);
        });

        await check('Governança: Documentação Viva (README + PRIVACY.md + sw.js + fontes offline)', () => {
            const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
            const privacy = fs.readFileSync(path.join(ROOT, 'PRIVACY.md'), 'utf8');
            const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
            const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
            const fontsCss = fs.readFileSync(path.join(ROOT, 'vendor/fonts/fonts.css'), 'utf8');

            assert.ok(!fs.existsSync(path.join(ROOT, 'AVISO_DE_PRIVACIDADE.md')), 'AVISO_DE_PRIVACIDADE.md duplicado não deveria existir');
            assert.ok(readme.includes('PRIVACY.md'), 'README.md deve referenciar PRIVACY.md');
            assert.ok(privacy.includes('sa-east-1') && privacy.includes('colaboracoes_cidada'), 'PRIVACY.md deve documentar infraestrutura Supabase e colaboracoes_cidada');

            const swMatch = sw.match(/CACHE_NAME\s*=\s*'([^']+)'/);
            assert.ok(swMatch, 'CACHE_NAME ausente em sw.js');
            assert.ok(readme.includes(swMatch[1]), `README.md deve mencionar versão de cache atual ${swMatch[1]}`);
            assert.ok(privacy.includes(swMatch[1]), `PRIVACY.md deve mencionar versão atual ${swMatch[1]}`);

            assert.ok(!html.includes('fonts.googleapis.com') && !html.includes('fonts.gstatic.com'), 'index.html não pode depender de Google Fonts externo');
            const fontFiles = Array.from(fontsCss.matchAll(/url\(['"]?\.\/([^'"\)]+)['"]?\)/g)).map(m => m[1]);
            assert.ok(fontFiles.length >= 18, `Esperado >= 18 fontes locais em vendor/fonts/fonts.css, obtido ${fontFiles.length}`);
            fontFiles.forEach(f => {
                assert.ok(fs.existsSync(path.join(ROOT, 'vendor/fonts', f)), `Arquivo de fonte local ausente: ${f}`);
            });
        });

        await check('Auditoria Pós-v18: .gitignore, CSP estrita, SyncManager seguro, contratos SQL e Opt-Out de telemetria', () => {
            const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
            assert.ok(/\n\.env(\r?\n|$)/.test('\n' + gitignore), '.gitignore deve ignorar arquivo .env');

            const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
            assert.ok(html.includes("script-src 'self';"), 'CSP script-src deve ser estrito sem unsafe-inline');
            assert.ok(!/\son(click|input|change)\s*=/i.test(html), 'index.html não deve possuir handlers inline');
            assert.ok(html.includes('og:image') && html.includes('twitter:card'), 'index.html deve declarar Open Graph e Twitter Card');

            const SyncCls = obterSimboloVm(context, 'SyncManager');
            const smSec = new SyncCls();
            smSec.perfil.role = 'curador';
            smSec.salvarSessao({
                access_token: 'tok',
                expires_at: Date.now() + 60000,
                user: { id: 'u1', email: 'a@b.c', app_metadata: { role: 'visitante' }, user_metadata: { role: 'curador' } }
            });
            assert.strictEqual(smSec.isCurador(), false, 'isCurador não deve confiar em user_metadata ou perfil.role do localStorage');
            smSec.roleVerificadoServidor = 'curador';
            assert.strictEqual(smSec.isCurador(), true, 'isCurador deve aceitar role confirmado pelo servidor');

            const tel = obterSimboloVm(context, 'telemetry');
            tel.definirOptOut(true);
            tel.registrarVisualizacaoPoi(1);
            assert.strictEqual(tel.dados.eventosFila.length, 0, 'Opt-out deve bloquear gravação na fila de telemetria');
            tel.definirOptOut(false);
            tel.registrarBusca('joao@teste.com', 0);
            assert.ok(!tel.dados.buscasSemResultado.includes('joao@teste.com'), 'Busca com e-mail deve ser filtrada');

            const schemaSql = fs.readFileSync(path.join(ROOT, 'schema.sql'), 'utf8');
            const migSql = fs.readFileSync(path.join(ROOT, 'scripts/migration_v2_security_storage_cms.sql'), 'utf8');
            assert.ok(schemaSql.includes("'em_analise'") && schemaSql.includes("'rejeitado'"), 'schema.sql deve aceitar em_analise e rejeitado');
            assert.ok(migSql.includes("'em_analise'") && migSql.includes("'rejeitado'"), 'migration_v2 deve atualizar CHECK constraint de colaboracoes_cidada');
            assert.ok(typeof obterSimboloVm(context, 'baixarImagemCertificado') === 'function', 'Exportação PNG do certificado deve estar exposta');
        });

        await check('Security Advisor SQL: schema.sql e migration_v3 sem WITH CHECK (true), sem listagem pública e funções endurecidas', () => {
            const schemaSql = fs.readFileSync(path.join(ROOT, 'schema.sql'), 'utf8');
            const migV3Sql = fs.readFileSync(path.join(ROOT, 'scripts/migration_v3_security_advisor_fixes.sql'), 'utf8');
            const migPostgisSql = fs.readFileSync(path.join(ROOT, 'scripts/migration_v3_postgis_extensions_schema.sql'), 'utf8');
            const seedSql = fs.readFileSync(path.join(ROOT, 'scripts/seed_data.sql'), 'utf8');

            const removerComentariosSql = (sql) => sql
                .replace(/\/\*[\s\S]*?\*\//g, '')
                .replace(/--[^\r\n]*/g, '');

            const extrairFuncaoSql = (sqlLimpo, nomeFuncao) => {
                const escaped = nomeFuncao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const re = new RegExp(
                    `CREATE\\s+OR\\s+REPLACE\\s+FUNCTION\\s+${escaped}\\s*\\([^)]*\\)[\\s\\S]*?\\$\\$[\\s\\S]*?\\$\\$\\s+LANGUAGE\\s+[a-z_]+[^;]*;`,
                    'i'
                );
                const m = sqlLimpo.match(re);
                return m ? m[0] : '';
            };

            const extrairPolicySql = (sqlLimpo, nomePolicy, tabela) => {
                const pEsc = nomePolicy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const tEsc = tabela.replace(/^public\./i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const re = new RegExp(`CREATE\\s+POLICY\\s+"${pEsc}"\\s+ON\\s+(?:public\\.)?${tEsc}\\b[^;]*;`, 'i');
                const m = sqlLimpo.match(re);
                return m ? m[0] : '';
            };

            const schemaSqlLimpo = removerComentariosSql(schemaSql);
            const migV3SqlLimpo = removerComentariosSql(migV3Sql);
            const migPostgisSqlLimpo = removerComentariosSql(migPostgisSql);
            const seedSqlLimpo = removerComentariosSql(seedSql);

            // 1. Zero WITH CHECK (true) em schema.sql e migration_v3 (após remoção de comentários SQL)
            assert.ok(!/WITH\s+CHECK\s*\(\s*true\s*\)/i.test(schemaSqlLimpo), 'schema.sql não pode conter WITH CHECK (true)');
            assert.ok(!/WITH\s+CHECK\s*\(\s*true\s*\)/i.test(migV3SqlLimpo), 'migration_v3_security_advisor_fixes.sql não pode conter WITH CHECK (true)');

            // 2. Política pública de listagem do bucket acervo-mca removida
            assert.ok(!/CREATE\s+POLICY\s+"Leitura pública acervo-mca"/i.test(schemaSqlLimpo), 'schema.sql não pode recriar policy de listagem acervo-mca');
            assert.ok(!/CREATE\s+POLICY\s+"Leitura pública acervo-mca"/i.test(migV3SqlLimpo), 'migration_v3 não pode recriar policy de listagem acervo-mca');
            assert.ok(/DROP\s+POLICY\s+IF\s+EXISTS\s+"Leitura pública acervo-mca"\s+ON\s+storage\.objects/i.test(migV3SqlLimpo), 'migration_v3 deve remover policy de listagem acervo-mca');

            // 3. Extensões no schema extensions em schema.sql e script opt-in de relocação PostGIS
            assert.ok(/CREATE\s+SCHEMA\s+IF\s+NOT\s+EXISTS\s+extensions/i.test(schemaSqlLimpo), 'schema.sql deve criar schema extensions');
            assert.ok(/CREATE\s+EXTENSION\s+IF\s+NOT\s+EXISTS\s+postgis\s+WITH\s+SCHEMA\s+extensions/i.test(schemaSqlLimpo), 'schema.sql deve instalar postgis em extensions');
            assert.ok(/CREATE\s+EXTENSION\s+IF\s+NOT\s+EXISTS\s+"uuid-ossp"\s+WITH\s+SCHEMA\s+extensions/i.test(schemaSqlLimpo), 'schema.sql deve instalar uuid-ossp em extensions');
            assert.ok(/DROP\s+EXTENSION\s+postgis\s+CASCADE/i.test(migPostgisSqlLimpo) && /_backup_pois_coords_v3/i.test(migPostgisSqlLimpo), 'migration_v3_postgis_extensions_schema.sql deve fazer backup antes de relocar PostGIS');
            assert.ok(/SET\s+LOCAL\s+search_path\s*=\s*public\s*,\s*extensions/i.test(seedSqlLimpo), 'seed_data.sql deve incluir extensions no search_path');

            // 4. Funções endurecidas com SET search_path = '', SECURITY INVOKER em auth_is_curador e REVOKE EXECUTE
            [schemaSqlLimpo, migV3SqlLimpo].forEach((sqlLimpo, idx) => {
                const rotulo = idx === 0 ? 'schema.sql' : 'migration_v3';

                const fnAuth = extrairFuncaoSql(sqlLimpo, 'public.auth_is_curador');
                assert.ok(fnAuth.length > 0, `${rotulo}: bloco de public.auth_is_curador() deve existir`);
                assert.ok(/SECURITY\s+INVOKER\s+STABLE\s+SET\s+search_path\s*=\s*''/i.test(fnAuth), `${rotulo}: auth_is_curador() deve ser SECURITY INVOKER STABLE SET search_path = ''`);
                assert.ok(!/SECURITY\s+DEFINER/i.test(fnAuth), `${rotulo}: auth_is_curador() não pode usar SECURITY DEFINER`);
                assert.ok(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+public\.auth_is_curador\(\)\s+FROM\s+PUBLIC\s*,\s*anon/i.test(sqlLimpo), `${rotulo}: auth_is_curador() deve revogar EXECUTE de PUBLIC e anon`);
                assert.ok(/GRANT\s+EXECUTE\s+ON\s+FUNCTION\s+public\.auth_is_curador\(\)\s+TO\s+authenticated/i.test(sqlLimpo), `${rotulo}: auth_is_curador() deve conceder EXECUTE a authenticated`);

                const fnProteger = extrairFuncaoSql(sqlLimpo, 'public.proteger_coluna_role_perfil');
                assert.ok(fnProteger.length > 0, `${rotulo}: bloco de public.proteger_coluna_role_perfil() deve existir`);
                assert.ok(/SECURITY\s+INVOKER\s+SET\s+search_path\s*=\s*''/i.test(fnProteger), `${rotulo}: proteger_coluna_role_perfil() deve ser SECURITY INVOKER SET search_path = ''`);
                assert.ok(!/SECURITY\s+DEFINER/i.test(fnProteger), `${rotulo}: proteger_coluna_role_perfil() não pode usar SECURITY DEFINER`);
                assert.ok(/'supabase_admin'/i.test(fnProteger), `${rotulo}: proteger_coluna_role_perfil() deve incluir supabase_admin`);
                assert.ok(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+public\.proteger_coluna_role_perfil\(\)\s+FROM\s+PUBLIC\s*,\s*anon\s*,\s*authenticated/i.test(sqlLimpo), `${rotulo}: proteger_coluna_role_perfil() deve revogar EXECUTE de PUBLIC, anon, authenticated`);

                const fnHandleNewUser = extrairFuncaoSql(sqlLimpo, 'public.handle_new_user');
                assert.ok(fnHandleNewUser.length > 0, `${rotulo}: bloco de public.handle_new_user() deve existir`);
                assert.ok(/SECURITY\s+DEFINER\s+SET\s+search_path\s*=\s*''/i.test(fnHandleNewUser), `${rotulo}: handle_new_user() deve ter SET search_path = ''`);
                assert.ok(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+public\.handle_new_user\(\)\s+FROM\s+PUBLIC\s*,\s*anon\s*,\s*authenticated/i.test(sqlLimpo), `${rotulo}: handle_new_user() deve revogar EXECUTE de PUBLIC, anon, authenticated`);

                // Policies de leitura pública separadas (anon nunca chama auth_is_curador) e perfis não-recursivo
                const polPoisPublica = extrairPolicySql(sqlLimpo, 'Leitura pública de POIs publicados', 'public.pois');
                assert.ok(polPoisPublica.length > 0, `${rotulo}: policy pública de pois deve existir`);
                assert.ok(/FOR\s+SELECT\s+TO\s+anon\s*,\s*authenticated\s+USING\s*\(\s*publicado\s*=\s*true\s*\)/i.test(polPoisPublica), `${rotulo}: policy pública de pois deve ser separada`);

                const polPerfisProprio = extrairPolicySql(sqlLimpo, 'Usuário gerencia o próprio perfil', 'public.perfis');
                assert.ok(polPerfisProprio.length > 0, `${rotulo}: policy de perfis deve existir`);
                assert.ok(/USING\s*\(\s*\(SELECT\s+auth\.uid\(\)\)\s*=\s*id\s*\)/i.test(polPerfisProprio), `${rotulo}: policy de perfis deve ser não-recursiva`);
            });

            // 5. migration_v3 autocontida para bancos v1 (REVOKE anon + ALTER VIEW security_invoker)
            assert.ok(/REVOKE\s+ALL\s+ON\s+TABLE\s+public\.perfis\s*,\s*public\.passaporte_carimbos\s*,\s*public\.notas_campo\s+FROM\s+anon/i.test(migV3SqlLimpo), 'migration_v3 deve revogar tabelas privadas de anon para compatibilidade v1');
            assert.ok(/ALTER\s+VIEW\s+public\.vw_metricas_por_poi\s+SET\s*\(\s*security_invoker\s*=\s*true\s*\)/i.test(migV3SqlLimpo), 'migration_v3 deve garantir security_invoker = true nas views');
            assert.ok(/REVOKE\s+ALL\s+ON\s+public\.vw_metricas_por_poi\s+FROM\s+anon/i.test(migV3SqlLimpo), 'migration_v3 deve revogar views de anon');
        });

        await check('Storage e Docs Security Advisor: zero listagem de bucket no JS e guia dos 19 itens completo', () => {
            const arquivosJs = [
                ...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => path.join('js', f)),
                ...fs.readdirSync(path.join(ROOT, 'js/ui')).filter(f => f.endsWith('.js')).map(f => path.join('js/ui', f)),
                ...fs.readdirSync(path.join(ROOT, 'scripts')).filter(f => f.endsWith('.js')).map(f => path.join('scripts', f))
            ];
            arquivosJs.forEach(rel => {
                const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
                assert.ok(!/\/storage\/v1\/object\/list\//i.test(src), `${rel} não pode chamar endpoint Storage list`);
                assert.ok(!/\.storage\b[\s\S]{0,120}\.list\s*\(/i.test(src), `${rel} não pode chamar Storage .list()`);
            });

            const guia = fs.readFileSync(path.join(ROOT, 'docs/SUPABASE-SECURITY-ADVISOR-GUIDE.md'), 'utf8');
            const secRev = fs.readFileSync(path.join(ROOT, 'SECURITY-REVIEW.md'), 'utf8');
            const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
            const swVer = sw.match(/CACHE_NAME\s*=\s*'([^']+)'/)[1];

            assert.ok(secRev.includes(swVer), `SECURITY-REVIEW.md deve mencionar versão atual ${swVer}`);
            assert.ok(secRev.includes('SUPABASE-SECURITY-ADVISOR-GUIDE.md'), 'SECURITY-REVIEW.md deve referenciar guia do Advisor');
            [
                'spatial_ref_sys',
                'postgis',
                'handle_new_user',
                'colaboracoes_cidada',
                'telemetria_eventos',
                'acervo-mca',
                'auth_is_curador',
                'proteger_coluna_role_perfil',
                'st_estimatedextent(text, text)',
                'st_estimatedextent(text, text, text)',
                'st_estimatedextent(text, text, text, boolean)',
                'auth_leaked_password_protection',
                '42501'
            ].forEach(termo => {
                assert.ok(guia.includes(termo), `Guia do Security Advisor deve documentar ${termo}`);
            });
        });

        await check('Cliente JS Security Hardening: sanitização de anexo_url, relato <= 5000, HTTP 4xx sem loop offline e telemetria válida', async () => {
            context.localStorage.clear();
            const api = obterSimboloVm(context, 'apiClient');
            const notesMod = obterSimboloVm(context, 'NotesModule');

            // 1. apiClient.enviarColaboracaoCidada: anexo_url inválido -> null, relato > 5000 -> sliced, sem status/notas_curador, poi_id <= 0 -> null
            let corpoEnviado = null;
            context.fetch = async (url, opts) => {
                corpoEnviado = JSON.parse(opts.body);
                return { ok: true, status: 201, json: async () => ({}) };
            };

            const resInvalido = await api.enviarColaboracaoCidada({
                poi_id: 0,
                nome_autor: 'Ana',
                email_contato: 'a',
                tipo_contribuicao: 'Outro',
                relato: 'A'.repeat(5500),
                anexo_url: 'javascript:alert(1)',
                status: 'aprovado',
                notas_curador: 'forjado'
            });
            assert.strictEqual(resInvalido.ok, true);
            assert.strictEqual(corpoEnviado.poi_id, null, 'poi_id 0 deve ser normalizado para null');
            assert.strictEqual(corpoEnviado.anexo_url, null, 'anexo_url javascript: deve virar null (nunca string vazia)');
            assert.strictEqual(corpoEnviado.email_contato, null, 'email_contato < 3 chars deve ser normalizado para null');
            assert.strictEqual(corpoEnviado.relato.length, 5000, 'relato deve ser limitado a 5000 caracteres');
            assert.strictEqual(corpoEnviado.status, undefined, 'cliente não deve enviar status');
            assert.strictEqual(corpoEnviado.notas_curador, undefined, 'cliente não deve enviar notas_curador');

            // URL HTTPS em maiúsculas deve ser aceita e normalizada
            await api.enviarColaboracaoCidada({
                poi_id: 3,
                nome_autor: 'Carlos',
                tipo_contribuicao: 'Fotografia Histórica',
                relato: 'Registro histórico válido da Torre Malakoff.',
                anexo_url: 'HTTPS://example.org/foto.jpg'
            });
            assert.strictEqual(corpoEnviado.poi_id, 3);
            assert.strictEqual(corpoEnviado.anexo_url, 'https://example.org/foto.jpg');

            // 2. NotesModule: rejeita tags HTML vazias (<br><br>) sem chamar fetch nem enfileirar
            let chamouFetch = false;
            context.fetch = async () => { chamouFetch = true; return { ok: true, status: 201 }; };
            context.document.getElementById('colaborar-nome').value = 'Ana';
            context.document.getElementById('colaborar-email').value = '';
            context.document.getElementById('colaborar-anexo').value = '';
            context.document.getElementById('colaborar-tipo').value = 'Outro';
            context.document.getElementById('colaborar-mensagem').value = '<br><br>';
            const htmlOnlyOk = await notesMod.confirmarEnvioColaboracao();
            assert.strictEqual(htmlOnlyOk, false);
            assert.strictEqual(chamouFetch, false, 'HTML-only < 5 chars não deve disparar fetch');
            assert.strictEqual(notesMod.obterFilaOffline().length, 0, 'HTML-only < 5 chars não deve ir para fila offline');

            // 3. NotesModule: HTTP 400 NÃO deve enfileirar offline em loop infinito
            context.fetch = async () => ({ ok: false, status: 400, json: async () => ({ message: 'RLS violation' }) });
            context.document.getElementById('colaborar-mensagem').value = 'Relato válido mas rejeitado por validação HTTP 400.';
            const http400Ok = await notesMod.confirmarEnvioColaboracao();
            assert.strictEqual(http400Ok, false);
            assert.strictEqual(notesMod.obterFilaOffline().length, 0, 'Erro HTTP 4xx não deve enfileirar na fila offline');

            // 4. apiClient.enviarTelemetriaLote: filtra itens inválidos antes do fetch, preserva válidos e não trava fila em HTTP 4xx
            let telemetriaPayload = null;
            let chamadasFetchTel = 0;
            context.fetch = async (url, opts) => {
                chamadasFetchTel += 1;
                telemetriaPayload = JSON.parse(opts.body);
                return { ok: true, status: 201 };
            };
            const telOk = await api.enviarTelemetriaLote([
                { tipo: 'poi_view', payload: { poiId: '0' }, perfilVisitante: 'anonimo' },
                { tipo: 'search', payload: { termo: '   ' }, perfilVisitante: 'anonimo' },
                { tipo: 'dwell_completed', payload: { poiId: '5', duracaoMs: -10 }, perfilVisitante: 'morador' },
                { tipo: 'evento_desconhecido', payload: { poiId: '1' }, perfilVisitante: 'anonimo' },
                { tipo: 'dwell_completed', payload: { poiId: '12', duracaoMs: 0 }, perfilVisitante: 'morador' },
                { tipo: 'search', payload: { termo: '  frevo  ' }, perfilVisitante: 'turista_nacional' },
                { tipo: 'colaboracao_cidada_enviada', payload: { poiId: '0' }, perfilVisitante: 'nao_definido' }
            ]);
            assert.strictEqual(telOk, true);
            assert.strictEqual(chamadasFetchTel, 1);
            assert.strictEqual(telemetriaPayload.length, 3, 'Itens inválidos devem ser filtrados antes do POST em lote');
            assert.strictEqual(telemetriaPayload[0].tipo_evento, 'dwell_completed');
            assert.strictEqual(telemetriaPayload[0].poi_id, 12);
            assert.strictEqual(telemetriaPayload[0].duracao_ms, 0, 'duracaoMs 0 deve ser preservado');
            assert.strictEqual(telemetriaPayload[1].tipo_evento, 'search');
            assert.strictEqual(telemetriaPayload[1].termo_busca, 'frevo');
            assert.strictEqual(telemetriaPayload[2].tipo_evento, 'colaboracao_cidada_enviada');
            assert.strictEqual(telemetriaPayload[2].poi_id, null, 'poiId 0 em colaboracao_cidada_enviada deve virar null');

            // Lote composto apenas por eventos inválidos não deve chamar fetch e deve retornar true
            chamadasFetchTel = 0;
            const telSoInvalidos = await api.enviarTelemetriaLote([
                { tipo: 'poi_view', payload: { poiId: '0' }, perfilVisitante: 'anonimo' },
                { tipo: 'search', payload: { termo: '' }, perfilVisitante: 'anonimo' }
            ]);
            assert.strictEqual(telSoInvalidos, true);
            assert.strictEqual(chamadasFetchTel, 0, 'Lote 100% inválido não deve disparar fetch');

            // HTTP 400 na telemetria não pode prender TelemetryEngine.descarregarFila() em loop infinito
            const tel = obterSimboloVm(context, 'telemetry');
            tel.definirOptOut(false);
            tel.dados.eventosFila = [
                { tipo: 'poi_view', payload: { poiId: '1' }, perfilVisitante: 'anonimo', timestamp: new Date().toISOString() }
            ];
            let chamadas400 = 0;
            context.fetch = async () => {
                chamadas400 += 1;
                return { ok: false, status: 400 };
            };
            await tel.descarregarFila();
            await tel.descarregarFila();
            assert.strictEqual(chamadas400, 1, 'HTTP 400 deve descartar o lote em vez de repetir infinitamente');
            assert.strictEqual(tel.dados.eventosFila.length, 0, 'Fila de telemetria deve ser esvaziada após rejeição 4xx');

            // HTTP 500 deve manter fila para retentativa futura
            tel.dados.eventosFila = [
                { tipo: 'poi_view', payload: { poiId: '2' }, perfilVisitante: 'anonimo', timestamp: new Date().toISOString() }
            ];
            context.fetch = async () => ({ ok: false, status: 500 });
            await tel.descarregarFila();
            assert.strictEqual(tel.dados.eventosFila.length, 1, 'Erro 5xx deve preservar lote na fila para retentativa');
            tel.dados.eventosFila = [];
        });

    } finally {
        cleanup();
    }

    console.log(`\nResumo da suíte: ${passed} passou(aram), ${failed} falhou(aram).`);
    process.exit(failed > 0 ? 1 : 0);
}

runSuite().catch(err => {
    console.error('Erro fatal na execução dos testes:', err);
    process.exit(1);
});
