// Base de Dados dos Pontos de Interesse (POIs)
// Arquivo gerado automaticamente a partir de dados_recife_google_sheets.csv via scripts/sync_catalog.js

const pois = [
    {
        "id": 1,
        "titulo": "Praça Rio Branco | Marco Zero do Recife",
        "tipo": "Praça",
        "lat": -8.063155,
        "lng": -34.87114,
        "descricao": "Localizada no Bairro do Recife, é o ponto inicial da cidade e homenageia o Barão de Rio Branco (1845-1912), figura de grande importância na diplomacia brasileira. A praça traz ao centro uma rosa dos ventos produzida por Cícero Dias e uma placa com coordenadas geográficas que marca o ponto zero do Recife. A partir desse marco são feitas as medições oficiais das distâncias rodoviárias do estado, instalada em 31 de janeiro de 1938 pelo Automóvel Clube de Pernambuco.",
        "imagem": "",
        "tags": [
            "#Praça",
            "#RecifeAntigo",
            "#CíceroDias",
            "#EixoTurístico"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 2,
        "titulo": "Porto do Recife | Terminal de Passageiros Nelcy da Silva Campos",
        "tipo": "Edificação",
        "lat": -8.056799,
        "lng": -34.869214,
        "descricao": "Utilizado desde 1535, foi o berço do povoado do Recife, que deu origem à cidade. Foi o primeiro porto de desembarque de pessoas escravizadas das Américas e o principal escoadouro de pau-brasil e açúcar da Capitania de Pernambuco durante o Brasil Colônia. Ainda atua na logística de cargas e recebe navios de cruzeiro. O terminal de passageiros homenageia Nelcy da Silva Campos, prático que em 12 de maio de 1985 evitou uma tragédia ao rebocar para longe da costa o navio Jatobá em chamas.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 3,
        "titulo": "Torre Malakoff",
        "tipo": "Edificação",
        "lat": -8.06077,
        "lng": -34.870838,
        "descricao": "Construída no século XIX com materiais da demolição do Forte do Bom Jesus, a torre possui estilo oriental tunisiano e serviu como observatório astronômico, portão monumental do Arsenal da Marinha e sede da Capitania dos Portos em Pernambuco. Recebeu esse nome pela semelhança com uma fortificação na península da Crimeia, defesa de Sebastopol. Nos anos 1920 quase foi demolida nas reformas portuárias, sendo tombada em 1992 pela Fundarpe.",
        "imagem": "imagens/Torre_Malakoff.jpg",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#PraçaDoArsenal",
            "#Observatório",
            "#SéculoXIX"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 4,
        "titulo": "Sinagoga Kahal Zur Israel",
        "tipo": "Templo",
        "lat": -8.061804,
        "lng": -34.871418,
        "descricao": "Fundada na primeira metade do século XVII, a congregação israelita da Rua do Bom Jesus é reconhecida como a mais antiga sinagoga das Américas. Os vestígios arqueológicos encontrados entre 1999 e 2000 permanecem expostos no espaço, que hoje funciona como museu e centro cultural judaico.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#RecifeAntigo",
            "#RuaDoBomJesus",
            "#RecifeHolandês",
            "#SéculoXVII",
            "#MemóriaJudaica"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Terça a sexta-feira das 9h às 17h30 e aos domingos das 14h às 17h30"
    },
    {
        "id": 5,
        "titulo": "Paço do Frevo",
        "tipo": "Edificação",
        "lat": -8.061317,
        "lng": -34.871539,
        "descricao": "Centro cultural dedicado à difusão, pesquisa, salvaguarda e formação ligadas ao frevo. Ocupa o antigo prédio da Western Telegraph Company, que operou até a década de 1970 e conectou a cidade diretamente à Europa por cabos telegráficos submarinos.",
        "imagem": [
            "imagens/paco_do_frevo_1.jpg",
            "imagens/paco_do_frevo_2.jpg"
        ],
        "tags": [
            "#Museu",
            "#RecifeAntigo",
            "#Frevo",
            "#PatrimônioImaterial",
            "#WesternTelegraph",
            "#EstiloEclético"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 6,
        "titulo": "Centro Cultural Cais do Sertão",
        "tipo": "Edificação",
        "lat": -8.060264,
        "lng": -34.870007,
        "descricao": "Instalado no antigo Armazém 10 e inaugurado em abril de 2014, o museu celebra a cultura sertaneja e a obra de Luiz Gonzaga, o Rei do Baião.",
        "imagem": "",
        "tags": [
            "#Museu",
            "#RecifeAntigo",
            "#CulturaSertaneja",
            "#LuizGonzaga"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 7,
        "titulo": "Centro de Artesanato de Pernambuco | Roberto Lessa",
        "tipo": "Edificação",
        "lat": -8.062694,
        "lng": -34.87084,
        "descricao": "Instalado no antigo Armazém 11 do Porto do Recife, o espaço reformado abriga galeria e loja dedicada aos artesãos de todo o estado, com mais de 2,5 mil m² e peças produzidas por cerca de 1.800 artesãos pernambucanos.",
        "imagem": "",
        "tags": [
            "#Artesanato",
            "#RecifeAntigo",
            "#Armazém11"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 8,
        "titulo": "Igreja Madre de Deus",
        "tipo": "Templo",
        "lat": -8.064176,
        "lng": -34.873605,
        "descricao": "É considerada um dos mais importantes templos barrocos do Brasil, com preciosas talhas que ornamentam o interior da igreja. Guarda imagens raras, como a do Senhor do Bom Jesus dos Passos, vinda da antiga Matriz do Corpo Santo, que há mais de três séculos participa da procissão dos passos na Semana Santa.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#RecifeAntigo",
            "#Barroco",
            "#SéculoXVIII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Terças e quintas, das 8h às 12h e das 13h às 16h; quartas e sextas, das 8h às 12h30 e das 14h às 17h; domingo, das 8h às 12h."
    },
    {
        "id": 9,
        "titulo": "Igreja de Nossa Senhora do Pilar",
        "tipo": "Templo",
        "lat": -8.056162,
        "lng": -34.870142,
        "descricao": "Construída em 1680 sobre os alicerces do antigo Forte de São Jorge, destruído após a invasão holandesa da Companhia das Índias Ocidentais.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#RecifeAntigo",
            "#ForteDeSãoJorge",
            "#SéculoXVII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    },
    {
        "id": 11,
        "titulo": "Chico Science",
        "tipo": "Estátua",
        "lat": -8.064636,
        "lng": -34.872886,
        "descricao": "(1966-1997) Francisco de Assis França, conhecido como Chico Science, nasceu em Olinda e encontrou nos mangues e ruas do Recife a base da sua música. Líder da Nação Zumbi e um dos principais nomes do Manguebeat nos anos 1990, uniu maracatu e coco ao rock, hip hop e funk. Sua metáfora da \"antena parabólica fincada na lama\" projetou o Recife para fora e abriu espaço para expressões artísticas da periferia.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#RecifeAntigo",
            "#RuaDaMoeda",
            "#Manguebeat",
            "#Anos90"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 12,
        "titulo": "Antônio Maria",
        "tipo": "Estátua",
        "lat": -8.062372,
        "lng": -34.871222,
        "descricao": "(1921-1964) Nascido no Recife, Antônio Maria Araújo de Morais transitou entre a crônica, o rádio e a composição musical, retratando a boemia e a vida noturna urbana. Mesmo vivendo no Rio de Janeiro, manteve a saudade da cidade natal em obras como o \"Frevo Nº 1 do Recife\", onde cantava que a saudade do Recife o fazia embaraçar.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#RecifeAntigo",
            "#RuaDoBomJesus",
            "#Frevo",
            "#Boemia"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 13,
        "titulo": "Ascenso Ferreira",
        "tipo": "Estátua",
        "lat": -8.06375,
        "lng": -34.871401,
        "descricao": "(1895-1965) Natural de Palmares, Ascenso Ferreira mudou-se cedo para o Recife e tornou-se uma das vozes do Modernismo brasileiro ao levar o folclore e a fala nordestina para livros como Catimbó (1963) e Cana Caiana (1941). Figura constante no centro da cidade, recitava seus poemas de forma performática, registrando os mercados, pregões e festas populares pernambucanas.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#RecifeAntigo",
            "#CaisDaAlfândega",
            "#Modernismo",
            "#Folclore"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 14,
        "titulo": "Rua do Bom Jesus",
        "tipo": "Rua",
        "lat": -8.062259,
        "lng": -34.871405,
        "descricao": "Considerada uma das ruas mais conhecidas do mundo, já teve os nomes de Rua do Bode, Rua da Cruz e Rua dos Judeus. Após um período de abandono ligado às transformações econômicas e à expansão urbana, o casario da rua foi recuperado e voltou a concentrar circulação cultural e turística.",
        "imagem": "",
        "tags": [
            "#Rua",
            "#RecifeAntigo",
            "#RuaDoBomJesus"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 15,
        "titulo": "Rua da Moeda",
        "tipo": "Rua",
        "lat": -8.064633,
        "lng": -34.872825,
        "descricao": "No fim do século XVII, a antiga Rua Maria Roiz passou a abrigar uma Oficina de Recunhagem devido à escassez de moedas no comércio recifense. Entre 1700 e 1702 recebeu uma Casa da Moeda, transferida posteriormente para Minas Gerais.",
        "imagem": "",
        "tags": [
            "#Rua",
            "#RecifeAntigo",
            "#CasaDaMoeda"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 16,
        "titulo": "Rua da Guia",
        "tipo": "Rua",
        "lat": -8.061306,
        "lng": -34.873142,
        "descricao": "Chamada originalmente de Rua Nossa Senhora da Guia por causa de um nicho com a imagem da santa em uma das casas. Chegou a ser rebatizada como Rua da Restauração, mas a população manteve o nome original. Durante o século XX, a região concentrou pensões e cabarés da boemia portuária.",
        "imagem": "",
        "tags": [
            "#Rua",
            "#RecifeAntigo",
            "#BoemiaHistórica"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 17,
        "titulo": "Ponte Maurício de Nassau",
        "tipo": "Ponte",
        "lat": -8.063902,
        "lng": -34.875395,
        "descricao": "Atravessa o rio Capibaribe ligando o Bairro do Recife ao bairro de Santo Antônio e foi a primeira ponte de grande porte construída no Brasil, inaugurada em 28 de fevereiro de 1643 durante a administração de Maurício de Nassau. Traz em suas extremidades esculturas de bronze representando Comércio, Justiça, Sabedoria e Agricultura, tendo passado por diversas reconstruções até o formato atual.",
        "imagem": "",
        "tags": [
            "#Ponte",
            "#SantoAntônio",
            "#RioCapibaribe",
            "#SéculoXVII"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 18,
        "titulo": "Capela Dourada",
        "tipo": "Templo",
        "lat": -8.062286,
        "lng": -34.877453,
        "descricao": "Capela da Ordem Terceira de São Francisco, construída entre 1696 e 1724, guarda um dos conjuntos mais expressivos de talha portuguesa no país, com o interior amplamente revestido a ouro. Integra o Conjunto Franciscano do Recife e compõe o percurso do Museu Franciscano de Arte Sacra.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#CircuitoAfro",
            "#ResistênciaNegra",
            "#Escravidão",
            "#Irmandade"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Segunda a sexta, das 8h às 16h"
    },
    {
        "id": 19,
        "titulo": "Igreja de Nossa Senhora do Rosário dos Homens Pretos",
        "tipo": "Templo",
        "lat": -8.065275,
        "lng": -34.877868,
        "descricao": "Datada do século XVII, a igreja foi erguida por irmandades de homens negros escravizados e libertos, com altares detalhados e imagens de santos negros como São Benedito e Santo Elesbão. Passou por sucessivas reformas no século XVIII até alcançar a forma atual.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#CircuitoAfro",
            "#ResistênciaNegra",
            "#SéculoXVII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    },
    {
        "id": 20,
        "titulo": "Basílica de Nossa Senhora do Carmo",
        "tipo": "Templo",
        "lat": -8.065961,
        "lng": -34.879741,
        "descricao": "Edificada entre os séculos XVII e XVIII sobre a área do antigo Palácio da Boa Vista, residência de descanso de Maurício de Nassau, exibe fachada barroca e acervo expressivo de talhas douradas, imagens e pinturas sacras.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#PátioDoCarmo",
            "#Barroco",
            "#SéculoXVIII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Segunda a sexta, das 8h às 17h"
    },
    {
        "id": 21,
        "titulo": "Basílica Nossa Senhora da Penha",
        "tipo": "Templo",
        "lat": -8.068492,
        "lng": -34.87852,
        "descricao": "Construída entre 1870 e 1882 pelos padres capuchinhos segundo o modelo das basílicas do renascimento italiano, tem planta em cruz finalizada por semicírculo, fachada neoclássica com estatuária em mármore e murais de Murillo La Greca no interior.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SãoJosé",
            "#EstiloRenascentista",
            "#Neoclássico",
            "#SéculoXIX",
            "#MercadoDeSãoJosé"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    },
    {
        "id": 22,
        "titulo": "Convento de Santo Antônio do Recife",
        "tipo": "Templo",
        "lat": -8.062146,
        "lng": -34.877256,
        "descricao": "Erguido em 1606 pela ordem franciscana, abriga a igreja mais antiga do Recife ainda de pé. Durante a ocupação holandesa foi adaptado como fortificação militar até 1654 com o nome de Forte Ernesto e recebeu reforma barroca com azulejos portugueses e holandeses entre 1702 e 1770.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#HistóriaColonial",
            "#OrdemFranciscana",
            "#SéculoXVII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    },
    {
        "id": 23,
        "titulo": "Igreja do Santíssimo Sacramento Matriz de Santo Antônio",
        "tipo": "Templo",
        "lat": -8.064204,
        "lng": -34.878711,
        "descricao": "Construída entre 1752 e 1790 no terreno de uma antiga casa de pólvora holandesa, preserva na fachada elementos decorativos esculpidos em arenito dos arrecifes.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#PraçaDaIndependência",
            "#Barroco",
            "#Neoclássico",
            "#SéculoXVIII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Segunda a sexta, das 9h às 17h"
    },
    {
        "id": 24,
        "titulo": "Naná Vasconcelos",
        "tipo": "Estátua",
        "lat": -8.063551,
        "lng": -34.871113,
        "descricao": "(1944-2016) Juvenal de Holanda Vasconcelos, o Naná Vasconcelos, foi um percussionista recifense eleito oito vezes o melhor do mundo pela revista DownBeat. Revolucionou o uso do berimbau como instrumento solista e comandava anualmente o encontro das Nações de Maracatu na abertura do Carnaval do Marco Zero.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#RecifeAntigo",
            "#MarcoZero",
            "#Percussão",
            "#Maracatu",
            "#Ancestralidade"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 26,
        "titulo": "Igreja de Nossa Senhora da Conceição dos Militares",
        "tipo": "Templo",
        "lat": -8.06417,
        "lng": -34.88012,
        "descricao": "Um dos mais refinados templos setecentistas do Brasil. O interior, incluindo forro e nave em talha rococó típica do norte de Portugal, guarda sob o coro o painel histórico que retrata a Batalha dos Guararapes.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#RuaNova",
            "#Rococó",
            "#SéculoXVIII",
            "#Revoluções"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Segunda a sexta, das 8h às 16h"
    },
    {
        "id": 27,
        "titulo": "Igreja de São Pedro dos Clérigos",
        "tipo": "Templo",
        "lat": -8.067197,
        "lng": -34.879025,
        "descricao": "Construída a partir de 1728 no Pátio de São Pedro, a Igreja de São Pedro dos Clérigos combina fachada imponente em cantaria e nave octogonal com pintura barroca ilusionista no forro.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SãoJosé",
            "#PátioDeSãoPedro",
            "#Barroco",
            "#CulturaPopular"
        ],
        "categoria": "Recife Sagrado",
        "observacao": "Visitação: Segunda a sexta, das 8h às 16h"
    },
    {
        "id": 28,
        "titulo": "Barão do Rio Branco",
        "tipo": "Estátua",
        "lat": -8.062887,
        "lng": -34.87091,
        "descricao": "Inaugurada em 1917 na praça que leva seu nome, a escultura em bronze de 2,5 metros é obra do francês Félix Charpentier sobre pedestal de pedra de 4,5 metros. José Maria da Silva Paranhos estudou na Faculdade de Direito do Recife e atuou na definição pacífica das fronteiras brasileiras.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#RecifeAntigo",
            "#MarcoZero"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 29,
        "titulo": "Manuel Bandeira",
        "tipo": "Estátua",
        "lat": -8.058555,
        "lng": -34.879192,
        "descricao": "(1886-1968) Nascido no Recife, Manuel Bandeira transformou memórias da infância na Rua da União em versos do Modernismo brasileiro, como no poema \"Evocação do Recife\" (1930): \"Recife não a Veneza americana, não a Mauritsstad dos armadores das Índias Ocidentais... Recife da minha infância\".",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#BoaVista",
            "#RuaDaAurora",
            "#RioCapibaribe",
            "#Modernismo"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 30,
        "titulo": "João Cabral de Melo Neto",
        "tipo": "Estátua",
        "lat": -8.059905,
        "lng": -34.880174,
        "descricao": "(1920-1999) Poeta-engenheiro e diplomata nascido no Recife, autor de \"Morte e Vida Severina\" (1955), que renovou a poesia brasileira com linguagem seca e rigor formal. Usou o percurso do Rio Capibaribe para observar a paisagem humana e as desigualdades da cidade.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#BoaVista",
            "#RuaDaAurora",
            "#CinemaSãoLuiz",
            "#RioCapibaribe"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 31,
        "titulo": "Capiba",
        "tipo": "Estátua",
        "lat": -8.062336,
        "lng": -34.880382,
        "descricao": "(1904-1997) Lourenço da Fonseca Barbosa, o mestre Capiba, nasceu na Paraíba e fez do Recife sua oficina musical. Pianista e compositor de mais de 200 canções, elevou o frevo-canção e o frevo de bloco com obras como \"Madeira que cupim não rói\" (1963) e \"O Mais Querido\".",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAntônio",
            "#RuaDoSol",
            "#Frevo",
            "#Carnaval"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 32,
        "titulo": "Carlos Pena Filho",
        "tipo": "Estátua",
        "lat": -8.064143,
        "lng": -34.878279,
        "descricao": "(1929-1960) Advogado e jornalista lembrado como o \"Poeta do Azul\" pelas imagens visuais de suas poesias. Apesar da morte precoce em acidente, deixou versos marcados pelas cores, luzes e cafés do centro do Recife.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAntônio",
            "#PraçaDaIndependência",
            "#CronistaVisual",
            "#GeraçãoDe45"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 33,
        "titulo": "Clarice Lispector",
        "tipo": "Estátua",
        "lat": -8.062262,
        "lng": -34.885773,
        "descricao": "(1920-1977) Nascida na Ucrânia e criada no Recife desde os dois anos de idade, Clarice Lispector desenvolveu sua escrita introspectiva entre os sobrados da Boa Vista e a Praça Maciel Pinheiro, ambiente retratado em contos como \"Felicidade Clandestina\" (1971).",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#BoaVista",
            "#PraçaMacielPinheiro",
            "#Literatura"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 34,
        "titulo": "Solano Trindade",
        "tipo": "Estátua",
        "lat": -8.067022,
        "lng": -34.878757,
        "descricao": "(1908-1974) Nascido no bairro de São José, Solano Trindade foi poeta, pintor, folclorista e fundador do Teatro Popular Brasileiro. Idealizou em 1934 o Congresso Afro-Brasileiro no Recife e colocou as tradições populares e negras no centro da cena cultural.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SãoJosé",
            "#PátioDoTerço",
            "#CircuitoAfro",
            "#ResistênciaNegra",
            "#PoesiaNegra"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 35,
        "titulo": "Luiz Gonzaga",
        "tipo": "Estátua",
        "lat": -8.067008,
        "lng": -34.883102,
        "descricao": "(1912-1989) Natural de Exu, no sertão pernambucano, Luiz Gonzaga teve o Recife como polo irradiador da música nordestina pelo país, levando o baião, o xote e o xaxado ao repertório nacional com canções como \"Asa Branca\".",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SãoJosé",
            "#PraçaViscondeDeMauá",
            "#EstaçãoCentral",
            "#Baião",
            "#CulturaSertaneja"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 36,
        "titulo": "Mauro Mota",
        "tipo": "Estátua",
        "lat": -8.063053,
        "lng": -34.878881,
        "descricao": "(1911-1984) Poeta, cronista e jornalista cultural que documentou as mudanças do Recife e os costumes urbanos em suas crônicas. Integrou a Academia Pernambucana de Letras (1955) e ocupou a Cadeira 26 da Academia Brasileira de Letras (1970).",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAntônio",
            "#PraçaDoSebo",
            "#Cronista"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 37,
        "titulo": "Joaquim Cardozo",
        "tipo": "Estátua",
        "lat": -8.063941,
        "lng": -34.875188,
        "descricao": "(1897-1978) Engenheiro calculista nascido no Recife que viabilizou projetos arrojados de Oscar Niemeyer na Pampulha e em Brasília, ao mesmo tempo em que integrou o grupo modernista nordestino com poesia ligada ao relevo e à luz da cidade.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAntônio",
            "#PonteMaurícioDeNassau",
            "#Engenharia",
            "#Modernismo"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 38,
        "titulo": "Ariano Suassuna",
        "tipo": "Estátua",
        "lat": -8.059997,
        "lng": -34.880237,
        "descricao": "(1927-2014) Nascido na Paraíba e radicado no Recife, onde lecionou na UFPE, Ariano Suassuna criou o Movimento Armorial para unir tradições populares como o cordel e a xilogravura à música, ao teatro e às artes visuais, tornando-se autor de clássicos como \"O Auto da Compadecida\" (1955).",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#BoaVista",
            "#RuaDaAurora",
            "#MovimentoArmorial"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 39,
        "titulo": "Alberto da Cunha Melo",
        "tipo": "Estátua",
        "lat": -8.056578,
        "lng": -34.880622,
        "descricao": "(1942-2007) Poeta, sociólogo e jornalista ligado à Geração de 1965, reconhecido pelo rigor dos sonetos e pela atenção às tensões sociais do Recife. Trabalhou na Fundação Joaquim Nabuco e na Fundarpe, recebendo em 2007 o Prêmio ABL de Poesia.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAmaro",
            "#Parque13DeMaio",
            "#GeraçãoDe65",
            "#PoesiaIndependente"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 40,
        "titulo": "Celina de Holanda",
        "tipo": "Estátua",
        "lat": -8.044897,
        "lng": -34.904696,
        "descricao": "(1915-1999) Jornalista e poeta nascida no Cabo de Santo Agostinho, atuou na imprensa recifense e integrou a Geração de 65. Em 1979 cofundou a editora Edições Pirata ao lado de Jaci Bezerra e Alberto da Cunha Melo para publicar poesia independente.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#Torre",
            "#AvenidaBeiraRio",
            "#RioCapibaribe",
            "#VozFeminina"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 41,
        "titulo": "Liêdo Maranhão",
        "tipo": "Estátua",
        "lat": -8.068161,
        "lng": -34.878238,
        "descricao": "(1925-2014) Nascido em Amaraji e radicado no Recife, atuou como dentista enquanto documentava feiras, folhetos de cordel, xilogravuras e brinquedos artesanais. Sua estátua ocupa o pátio do Mercado de São José, ponto central de suas pesquisas com feirantes e poetas populares.",
        "imagem": "",
        "tags": [
            "#Estátua",
            "#SantoAntônio",
            "#MercadoDeSãoJosé",
            "#Folclore",
            "#CulturaPopular"
        ],
        "categoria": "Circuito da Poesia",
        "observacao": null
    },
    {
        "id": 42,
        "titulo": "Agência Central dos Correios",
        "tipo": "Edificação",
        "lat": -8.062486,
        "lng": -34.880145,
        "descricao": "Localizada no bairro de Santo Antônio, na Avenida Guararapes, foi inaugurada nos anos 1940 durante o plano de remodelação urbana do centro. Com linhas sóbrias de transição entre o estilo eclético e o Art Déco funcionalista, consolidou a avenida como eixo administrativo e de comunicações do Recife.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#SantoAntônio",
            "#ArtDéco",
            "#SéculoXX"
        ],
        "categoria": "Recife Moderno",
        "observacao": "Funciona de segunda a sexta-feira, das 8h às 17h."
    },
    {
        "id": 43,
        "titulo": "Cruz do Patrão",
        "tipo": "Monumento",
        "lat": -8.047213,
        "lng": -34.869949,
        "descricao": "Situada no antigo istmo portuário entre o Recife e Olinda, é um dos monumentos mais antigos da cidade. Erguida originalmente no século XVII como baliza de navegação, o entorno serviu no período colonial como cemitério para africanos escravizados mortos após a travessia atlântica, tornando-se referência de memória afro-brasileira e narrativas do Recife Assombrado.",
        "imagem": "",
        "tags": [
            "#Monumento",
            "#RecifeAntigo",
            "#RecifeAssombrado",
            "#SéculoXVII"
        ],
        "categoria": "Recife Assombrado",
        "observacao": null
    },
    {
        "id": 44,
        "titulo": "Ponte do Limoeiro",
        "tipo": "Ponte",
        "lat": -8.050538,
        "lng": -34.873078,
        "descricao": "Liga o Bairro do Recife ao bairro de Santo Amaro. Foi construída originalmente para a linha férrea da Great Western rumo a Limoeiro, seguindo o trajeto da atual Avenida Norte, e reinaugurada em julho de 1966 após conversão para o tráfego rodoviário.",
        "imagem": "",
        "tags": [
            "#Ponte",
            "#RecifeAntigo",
            "#SantoAmaro"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 45,
        "titulo": "Museu Militar do Forte do Brum",
        "tipo": "Edificação",
        "lat": -8.053077,
        "lng": -34.871118,
        "descricao": "Erguido a partir de 1629 pelos portugueses para defender a barra norte do porto e a foz do Capibaribe, o Forte de São João Batista do Brum foi ocupado pelos holandeses entre 1630 e 1654. Sob guarda do Exército Brasileiro, abriga acervo de armas antigas, canhões, mapas e documentos sobre as fortificações de Pernambuco.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#RecifeHolandês",
            "#Fortificação",
            "#SéculoXVII",
            "#HistóriaMilitar"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 47,
        "titulo": "Memorial da Justiça de Pernambuco",
        "tipo": "Edificação",
        "lat": -8.054755,
        "lng": -34.870366,
        "descricao": "Instalado no antigo edifício da Estação do Brum (ponto inicial da Estrada de Ferro Recife-Limoeiro da Great Western), foi restaurado para uso institucional a partir de maio de 1997. Preserva mobiliário de época, togas e processos históricos originais do Judiciário pernambucano, incluindo autos ligados a Virgolino Ferreira da Silva, o Lampião.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#AntigaEstação",
            "#EstradaDeFerro",
            "#SéculoXIX"
        ],
        "categoria": "Edifício Público",
        "observacao": null
    },
    {
        "id": 48,
        "titulo": "Prefeitura da Cidade do Recife | Palácio Capibaribe",
        "tipo": "Edificação",
        "lat": -8.05424,
        "lng": -34.872208,
        "descricao": "Situado no Cais do Apolo, o edifício-sede da Prefeitura do Recife foi projetado por Jorge Martins Júnior e inaugurado na década de 1970. Rompendo com o casario eclético vizinho, adota linhas retas modernas, pilotis e grandes planos de vidro voltados para o Rio Capibaribe, homenageando também o ex-prefeito Antônio Farias no nome oficial.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#CaisDoApolo",
            "#ArquiteturaModerna"
        ],
        "categoria": "Edifício Público",
        "observacao": null
    },
    {
        "id": 49,
        "titulo": "Praça do Arsenal | Praça Arthur Oscar",
        "tipo": "Praça",
        "lat": -8.061026,
        "lng": -34.871298,
        "descricao": "Formalmente chamada de Praça Arthur Oscar, é conhecida como Praça do Arsenal pela proximidade com o antigo Arsenal da Marinha. Reestruturada nos anos 1970 e cercada por casario restaurado, o Paço do Frevo e a Torre Malakoff, é um dos principais pontos de convivência e carnaval do Recife Antigo.",
        "imagem": "",
        "tags": [
            "#Praça",
            "#RecifeAntigo",
            "#TorreMalakoff",
            "#EixoTurístico"
        ],
        "categoria": "Espaço Público",
        "observacao": null
    },
    {
        "id": 50,
        "titulo": "CAIXA Cultural Recife",
        "tipo": "Edificação",
        "lat": -8.062588,
        "lng": -34.871302,
        "descricao": "Ocupa um prédio eclético de 1912 na Praça do Marco Zero projetado originalmente para o London & River Plate Bank, depois sede da Bolsa de Valores de Pernambuco e da Paraíba de 1977 a 2016. Reaberto como centro cultural, conta com galerias de arte, teatro e salas de oficinas.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#MarcoZero",
            "#EstiloEclético",
            "#SéculoXX"
        ],
        "categoria": "Centro Cultural",
        "observacao": null
    },
    {
        "id": 51,
        "titulo": "Palácio do Comércio de Pernambuco",
        "tipo": "Edificação",
        "lat": -8.062774,
        "lng": -34.871423,
        "descricao": "Sede da Associação Comercial de Pernambuco (ACP) diante da Praça do Marco Zero. Inaugurado na década de 1910 durante a modernização portuária, destaca-se pela arquitetura eclética com inspiração neoclássica francesa e esculturas alegóricas voltadas ao comércio e à navegação.",
        "imagem": "",
        "tags": [
            "#Edificação",
            "#RecifeAntigo",
            "#MarcoZero",
            "#Ecletismo"
        ],
        "categoria": "Edifício Público",
        "observacao": null
    },
    {
        "id": 52,
        "titulo": "Parque de Esculturas Francisco Brennand",
        "tipo": "Parque",
        "lat": -8.063928,
        "lng": -34.869158,
        "descricao": "Inaugurado em 2000 sobre o molhe de arenito em frente ao Marco Zero, reúne dezenas de obras cerâmicas e em bronze de Francisco Brennand. Tem como marco central a Torre de Cristal de 32 metros de altura sobre a linha do mar.",
        "imagem": "imagens/Parque_das_Esculturas_1.jpg",
        "tags": [
            "#Parque",
            "#RecifeAntigo",
            "#FranciscoBrennand",
            "#EixoTurístico"
        ],
        "categoria": "Espaço Público",
        "observacao": "Acesso principal realizado por travessia em barcos a partir do Marco Zero ou por via terrestre em Brasília Teimosa."
    },
    {
        "id": 53,
        "titulo": "Museu Franciscano de Arte Sacra",
        "tipo": "Museu",
        "lat": -8.062343,
        "lng": -34.877243,
        "descricao": "Anexo à Capela Dourada no conjunto franciscano de Santo Antônio, reúne esculturas em madeira policromada, prataria, alfaias bordadas a ouro e mobiliário jacobino dos séculos XVII ao XIX ligados à arte sacra pernambucana.",
        "imagem": "",
        "tags": [
            "#Museu",
            "#SantoAntônio",
            "#ArteSacra",
            "#Imaginária",
            "#Rococó"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    },
    {
        "id": 54,
        "titulo": "Igreja da Ordem Terceira do Carmo",
        "tipo": "Templo",
        "lat": -8.06255,
        "lng": -34.877178,
        "descricao": "Localizada no Pátio do Carmo, em Santo Antônio, teve sua construção iniciada no fim do século XVII e concluída no século XVIII. Combina fachada barroca, talha dourada e painéis de azulejos portugueses junto à Basílica do Carmo.",
        "imagem": "",
        "tags": [
            "#Templo",
            "#SantoAntônio",
            "#PátioDoCarmo",
            "#Barroco",
            "#AzulejosPortugueses",
            "#SéculoXVIII"
        ],
        "categoria": "Recife Sagrado",
        "observacao": null
    }
];

// Roteiros (Rotas guiadas pelo mapa)
const roteiros = {
    "origens": {
        "name": "Origens do Recife",
        "color": "#881337",
        "routeIds": [
            1,
            3,
            4
        ]
    },
    "poesia": {
        "name": "Circuito da Poesia",
        "color": "#1f1b16",
        "routeIds": [
            11,
            12,
            13,
            24,
            29,
            30,
            31,
            32,
            33,
            34,
            35,
            36,
            37,
            38,
            39,
            40,
            41
        ]
    },
    "sagrado": {
        "name": "Recife Sagrado",
        "color": "#1d4ed8",
        "routeIds": [
            4,
            8,
            9,
            18,
            53,
            23,
            26,
            27,
            20,
            54,
            21
        ]
    }
};
