// Gerenciador de Internacionalização (PT-BR, EN, ES)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const DICIONARIO_TRADUCOES = {
    pt: {
        tituloPrincipal: 'Recife: Museu a Céu Aberto',
        subtituloPrincipal: 'Patrimônio Cultural e Arquitetônico',
        catalogoTitulo: 'Catálogo',
        btnAcervo: 'Catálogo',
        passaporteTitulo: 'Passaporte',
        passaporteDesc: 'Locais visitados e progresso nos roteiros',
        locaisCarimbados: 'Locais carimbados',
        sairRota: 'Sair da rota',
        roteirosSugeridos: 'Roteiros sugeridos',
        origensTitulo: 'Origens do Recife',
        origensSub: 'Onde a cidade começou',
        sagradoTitulo: 'Recife Sagrado',
        sagradoSub: 'Templos e história da fé',
        poesiaTitulo: 'Circuito da Poesia',
        poesiaSub: 'Monumentos literários',
        pesquisarPorNome: 'Pesquisar',
        placeholderBusca: 'Nome ou endereço',
        epocaHistorica: 'Época histórica',
        categorias: 'Categorias',
        todas: 'Todas',
        pontosNoRoteiro: 'pontos',
        verMais: 'Ver mais',
        verMenos: 'Menos',
        modeloCartografico: 'Modelo cartográfico',
        mapaTuristico: 'Turístico',
        mapaClassico: 'Clássico',
        mapaAltoContraste: 'Alto contraste',
        idioma: 'Idioma',
        perfilLocal: 'Perfil automático',
        perfilLocalDesc: 'Identificação automática no aparelho, sem necessidade de formulário.',
        sobreProjeto: 'Sobre',
        voceEstaAqui: 'Você está neste local histórico. Carimbe sua visita',
        comoChegarMaps: 'Maps',
        comoChegarAqui: 'Rota',
        btnCarimbar: 'Carimbar visita no Passaporte',
        btnCarimbado: 'Local carimbado no Passaporte',
        suasNotas: 'Notas de campo',
        descNotas: 'Impressões da visita salvas apenas neste dispositivo.',
        limparNota: 'Limpar',
        salvarNota: 'Salvar nota',
        colaborarChamada: 'Tem memórias ou documentos deste lugar?',
        btnColaborar: 'Colaborar',
        apagarDadosLocais: 'Apagar meus dados locais',
        minhaLocalizacao: 'Ativar GPS',
        gpsAtivo: 'GPS ativo',
        gpsSolicitando: 'Buscando GPS',
        gpsNegado: 'Permitir GPS',
        rotaPedestreOsrm: 'Rota a pé pelas ruas',
        rotaOffline: 'Rota aproximada (sem rede)',
        circuitosRelacionados: 'Circuitos relacionados',
        enviarColaboracao: 'Enviar contribuição',
        colaboracaoEnviada: 'Colaboração enviada para análise da curadoria. Obrigado.',
        colaboracaoOffline: 'Sem conexão no momento. Seu relato foi salvo no dispositivo e será enviado ao reconectar.',
        perfilAutomaticoLabel: 'Perfil identificado automaticamente',
        morador: 'Morador do Recife',
        turistaNacional: 'Visitante nacional',
        turistaInternacional: 'Visitante internacional',
        naoDefinido: 'Em identificação automática',
        compartilhar: 'Compartilhar',
        fechar: 'Fechar'
    },
    en: {
        tituloPrincipal: 'Recife: Open-Air Museum',
        subtituloPrincipal: 'Cultural & Architectural Heritage',
        catalogoTitulo: 'Catalog',
        btnAcervo: 'Catalog',
        passaporteTitulo: 'Passport',
        passaporteDesc: 'Visited places and trail progress',
        locaisCarimbados: 'Stamped landmarks',
        sairRota: 'Exit trail',
        roteirosSugeridos: 'Curated trails',
        origensTitulo: 'Origins of Recife',
        origensSub: 'Where the city began',
        sagradoTitulo: 'Sacred Recife',
        sagradoSub: 'Temples and history of faith',
        poesiaTitulo: 'Poetry Trail',
        poesiaSub: 'Literary monuments',
        pesquisarPorNome: 'Search',
        placeholderBusca: 'Name or address',
        epocaHistorica: 'Historical era',
        categorias: 'Categories',
        todas: 'All',
        pontosNoRoteiro: 'stops',
        verMais: 'Show more',
        verMenos: 'Show less',
        modeloCartografico: 'Map style',
        mapaTuristico: 'Tourist',
        mapaClassico: 'Classic',
        mapaAltoContraste: 'High contrast',
        idioma: 'Language',
        perfilLocal: 'Automatic profile',
        perfilLocalDesc: 'Automatically detected on device without manual forms.',
        sobreProjeto: 'About',
        voceEstaAqui: 'You are at this historic site. Stamp your visit',
        comoChegarMaps: 'Maps',
        comoChegarAqui: 'Walk route',
        btnCarimbar: 'Stamp visit in Passport',
        btnCarimbado: 'Stamped in Passport',
        suasNotas: 'Field notes',
        descNotas: 'Personal impressions saved locally on this device.',
        limparNota: 'Clear',
        salvarNota: 'Save note',
        colaborarChamada: 'Do you have memories or documents of this place?',
        btnColaborar: 'Contribute',
        apagarDadosLocais: 'Clear my local data',
        minhaLocalizacao: 'Enable GPS',
        gpsAtivo: 'GPS active',
        gpsSolicitando: 'Locating GPS',
        gpsNegado: 'Allow GPS',
        rotaPedestreOsrm: 'Walking route via streets',
        rotaOffline: 'Approximate route (offline)',
        circuitosRelacionados: 'Related trails',
        enviarColaboracao: 'Send contribution',
        colaboracaoEnviada: 'Contribution submitted for curator review. Thank you.',
        colaboracaoOffline: 'Offline right now. Saved locally and will sync when back online.',
        perfilAutomaticoLabel: 'Automatically detected profile',
        morador: 'Recife resident',
        turistaNacional: 'Domestic visitor',
        turistaInternacional: 'International visitor',
        naoDefinido: 'Detecting automatically',
        compartilhar: 'Share',
        fechar: 'Close'
    },
    es: {
        tituloPrincipal: 'Recife: Museo a Cielo Abierto',
        subtituloPrincipal: 'Patrimonio Cultural y Arquitectónico',
        catalogoTitulo: 'Catálogo',
        btnAcervo: 'Catálogo',
        passaporteTitulo: 'Pasaporte',
        passaporteDesc: 'Lugares visitados y progreso en las rutas',
        locaisCarimbados: 'Lugares sellados',
        sairRota: 'Salir de la ruta',
        roteirosSugeridos: 'Rutas sugeridas',
        origensTitulo: 'Orígenes de Recife',
        origensSub: 'Donde comenzó la ciudad',
        sagradoTitulo: 'Recife Sagrado',
        sagradoSub: 'Templos e historia de la fe',
        poesiaTitulo: 'Circuito de la Poesía',
        poesiaSub: 'Monumentos literarios',
        pesquisarPorNome: 'Buscar',
        placeholderBusca: 'Nombre o dirección',
        epocaHistorica: 'Época histórica',
        categorias: 'Categorías',
        todas: 'Todas',
        pontosNoRoteiro: 'puntos',
        verMais: 'Ver más',
        verMenos: 'Ver menos',
        modeloCartografico: 'Estilo de mapa',
        mapaTuristico: 'Turístico',
        mapaClassico: 'Clásico',
        mapaAltoContraste: 'Alto contraste',
        idioma: 'Idioma',
        perfilLocal: 'Perfil automático',
        perfilLocalDesc: 'Identificación automática en el dispositivo sin formularios.',
        sobreProjeto: 'Sobre',
        voceEstaAqui: 'Estás en este sitio histórico. Sella tu visita',
        comoChegarMaps: 'Maps',
        comoChegarAqui: 'Ruta',
        btnCarimbar: 'Sellar visita en el Pasaporte',
        btnCarimbado: 'Lugar sellado en el Pasaporte',
        suasNotas: 'Notas de campo',
        descNotas: 'Impresiones de la visita guardadas solo en este dispositivo.',
        limparNota: 'Limpiar',
        salvarNota: 'Guardar nota',
        colaborarChamada: '¿Tienes memorias o documentos de este lugar?',
        btnColaborar: 'Colaborar',
        apagarDadosLocais: 'Borrar mis datos locales',
        minhaLocalizacao: 'Activar GPS',
        gpsAtivo: 'GPS activo',
        gpsSolicitando: 'Buscando GPS',
        gpsNegado: 'Permitir GPS',
        rotaPedestreOsrm: 'Ruta a pie por las calles',
        rotaOffline: 'Ruta aproximada (sin conexión)',
        circuitosRelacionados: 'Circuitos relacionados',
        enviarColaboracao: 'Enviar contribución',
        colaboracaoEnviada: 'Colaboración enviada para revisión de curaduría. Gracias.',
        colaboracaoOffline: 'Sin conexión ahora. Guardada localmente para envío automático.',
        perfilAutomaticoLabel: 'Perfil identificado automáticamente',
        morador: 'Residente de Recife',
        turistaNacional: 'Visitante nacional',
        turistaInternacional: 'Visitante internacional',
        naoDefinido: 'Identificación automática',
        compartilhar: 'Compartir',
        fechar: 'Cerrar'
    }
};

class I18nManager {
    constructor() {
        const salvo = typeof localStorage !== 'undefined' ? localStorage.getItem('recife_mca_idioma') : null;
        this.idioma = salvo && DICIONARIO_TRADUCOES[salvo] ? salvo : 'pt';
    }

    getIdioma() {
        return this.idioma;
    }

    setIdioma(lang) {
        if (!DICIONARIO_TRADUCOES[lang]) return;
        this.idioma = lang;
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('recife_mca_idioma', lang);
        }
        this.aplicarNoDom();
    }

    t(chave) {
        const dict = DICIONARIO_TRADUCOES[this.idioma] || DICIONARIO_TRADUCOES.pt;
        return dict[chave] || DICIONARIO_TRADUCOES.pt[chave] || chave;
    }

    aplicarNoDom() {
        if (typeof document === 'undefined') return;
        document.documentElement.lang = this.idioma === 'pt' ? 'pt-BR' : this.idioma;

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const chave = el.getAttribute('data-i18n');
            if (chave) el.innerText = this.t(chave);
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const chave = el.getAttribute('data-i18n-placeholder');
            if (chave) el.placeholder = this.t(chave);
        });

        document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
            const chave = el.getAttribute('data-i18n-aria-label');
            if (chave) el.setAttribute('aria-label', this.t(chave));
        });
    }

    aplicarTraducoes() {
        return this.aplicarNoDom();
    }
}

const i18n = new I18nManager();
const traducoes = DICIONARIO_TRADUCOES;

if (typeof window !== 'undefined') {
    window.i18n = i18n;
    window.traducoes = DICIONARIO_TRADUCOES;
    window.I18nManager = I18nManager;
    document.addEventListener('DOMContentLoaded', () => i18n.aplicarNoDom());
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { I18nManager, i18n, DICIONARIO_TRADUCOES, traducoes };
}
