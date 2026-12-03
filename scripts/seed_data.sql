-- ============================================================================
-- SEED DE DADOS INICIAIS: RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Arquivo gerado automaticamente via scripts/sync_catalog.js
-- ============================================================================

BEGIN;
SET LOCAL search_path = public, extensions;

-- 1. CARGA DE PONTOS DE INTERESSE (POIs)
INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (1, 'praca-rio-branco-marco-zero-do-recife', 'Praça Rio Branco | Marco Zero do Recife', 'Praça', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.87114, -8.063155), 4326), 'Localizada no Bairro do Recife, é o ponto inicial da cidade e homenageia o Barão de Rio Branco (1845-1912), figura de grande importância na diplomacia brasileira. A praça traz ao centro uma rosa dos ventos produzida por Cícero Dias e uma placa com coordenadas geográficas que marca o ponto zero do Recife. A partir desse marco são feitas as medições oficiais das distâncias rodoviárias do estado, instalada em 31 de janeiro de 1938 pelo Automóvel Clube de Pernambuco.', NULL, ARRAY['#Praça', '#RecifeAntigo', '#CíceroDias', '#EixoTurístico']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (2, 'porto-do-recife-terminal-de-passageiros-nelcy-da-silva-campos', 'Porto do Recife | Terminal de Passageiros Nelcy da Silva Campos', 'Edificação', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.869214, -8.056799), 4326), 'Utilizado desde 1535, foi o berço do povoado do Recife, que deu origem à cidade. Foi o primeiro porto de desembarque de pessoas escravizadas das Américas e o principal escoadouro de pau-brasil e açúcar da Capitania de Pernambuco durante o Brasil Colônia. Ainda atua na logística de cargas e recebe navios de cruzeiro. O terminal de passageiros homenageia Nelcy da Silva Campos, prático que em 12 de maio de 1985 evitou uma tragédia ao rebocar para longe da costa o navio Jatobá em chamas.', NULL, ARRAY['#Edificação', '#RecifeAntigo']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (3, 'torre-malakoff', 'Torre Malakoff', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.870838, -8.06077), 4326), 'Construída no século XIX com materiais da demolição do Forte do Bom Jesus, a torre possui estilo oriental tunisiano e serviu como observatório astronômico, portão monumental do Arsenal da Marinha e sede da Capitania dos Portos em Pernambuco. Recebeu esse nome pela semelhança com uma fortificação na península da Crimeia, defesa de Sebastopol. Nos anos 1920 quase foi demolida nas reformas portuárias, sendo tombada em 1992 pela Fundarpe.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#PraçaDoArsenal', '#Observatório', '#SéculoXIX']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (4, 'sinagoga-kahal-zur-israel', 'Sinagoga Kahal Zur Israel', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.871418, -8.061804), 4326), 'Fundada na primeira metade do século XVII, a congregação israelita da Rua do Bom Jesus é reconhecida como a mais antiga sinagoga das Américas. Os vestígios arqueológicos encontrados entre 1999 e 2000 permanecem expostos no espaço, que hoje funciona como museu e centro cultural judaico.', 'Visitação: Terça a sexta-feira das 9h às 17h30 e aos domingos das 14h às 17h30', ARRAY['#Templo', '#RecifeAntigo', '#RuaDoBomJesus', '#RecifeHolandês', '#SéculoXVII', '#MemóriaJudaica']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (5, 'paco-do-frevo', 'Paço do Frevo', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871539, -8.061317), 4326), 'Centro cultural dedicado à difusão, pesquisa, salvaguarda e formação ligadas ao frevo. Ocupa o antigo prédio da Western Telegraph Company, que operou até a década de 1970 e conectou a cidade diretamente à Europa por cabos telegráficos submarinos.', NULL, ARRAY['#Museu', '#RecifeAntigo', '#Frevo', '#PatrimônioImaterial', '#WesternTelegraph', '#EstiloEclético']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (6, 'centro-cultural-cais-do-sertao', 'Centro Cultural Cais do Sertão', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.870007, -8.060264), 4326), 'Instalado no antigo Armazém 10 e inaugurado em abril de 2014, o museu celebra a cultura sertaneja e a obra de Luiz Gonzaga, o Rei do Baião.', NULL, ARRAY['#Museu', '#RecifeAntigo', '#CulturaSertaneja', '#LuizGonzaga']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (7, 'centro-de-artesanato-de-pernambuco-roberto-lessa', 'Centro de Artesanato de Pernambuco | Roberto Lessa', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.87084, -8.062694), 4326), 'Instalado no antigo Armazém 11 do Porto do Recife, o espaço reformado abriga galeria e loja dedicada aos artesãos de todo o estado, com mais de 2,5 mil m² e peças produzidas por cerca de 1.800 artesãos pernambucanos.', NULL, ARRAY['#Artesanato', '#RecifeAntigo', '#Armazém11']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (8, 'igreja-madre-de-deus', 'Igreja Madre de Deus', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.873605, -8.064176), 4326), 'É considerada um dos mais importantes templos barrocos do Brasil, com preciosas talhas que ornamentam o interior da igreja. Guarda imagens raras, como a do Senhor do Bom Jesus dos Passos, vinda da antiga Matriz do Corpo Santo, que há mais de três séculos participa da procissão dos passos na Semana Santa.', 'Visitação: Terças e quintas, das 8h às 12h e das 13h às 16h; quartas e sextas, das 8h às 12h30 e das 14h às 17h; domingo, das 8h às 12h.', ARRAY['#Templo', '#RecifeAntigo', '#Barroco', '#SéculoXVIII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (9, 'igreja-de-nossa-senhora-do-pilar', 'Igreja de Nossa Senhora do Pilar', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.870142, -8.056162), 4326), 'Construída em 1680 sobre os alicerces do antigo Forte de São Jorge, destruído após a invasão holandesa da Companhia das Índias Ocidentais.', NULL, ARRAY['#Templo', '#RecifeAntigo', '#ForteDeSãoJorge', '#SéculoXVII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (11, 'chico-science', 'Chico Science', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.872886, -8.064636), 4326), '(1966-1997) Francisco de Assis França, conhecido como Chico Science, nasceu em Olinda e encontrou nos mangues e ruas do Recife a base da sua música. Líder da Nação Zumbi e um dos principais nomes do Manguebeat nos anos 1990, uniu maracatu e coco ao rock, hip hop e funk. Sua metáfora da "antena parabólica fincada na lama" projetou o Recife para fora e abriu espaço para expressões artísticas da periferia.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#RuaDaMoeda', '#Manguebeat', '#Anos90']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (12, 'antonio-maria', 'Antônio Maria', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871222, -8.062372), 4326), '(1921-1964) Nascido no Recife, Antônio Maria Araújo de Morais transitou entre a crônica, o rádio e a composição musical, retratando a boemia e a vida noturna urbana. Mesmo vivendo no Rio de Janeiro, manteve a saudade da cidade natal em obras como o "Frevo Nº 1 do Recife", onde cantava que a saudade do Recife o fazia embaraçar.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#RuaDoBomJesus', '#Frevo', '#Boemia']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (13, 'ascenso-ferreira', 'Ascenso Ferreira', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871401, -8.06375), 4326), '(1895-1965) Natural de Palmares, Ascenso Ferreira mudou-se cedo para o Recife e tornou-se uma das vozes do Modernismo brasileiro ao levar o folclore e a fala nordestina para livros como Catimbó (1963) e Cana Caiana (1941). Figura constante no centro da cidade, recitava seus poemas de forma performática, registrando os mercados, pregões e festas populares pernambucanas.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#CaisDaAlfândega', '#Modernismo', '#Folclore']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (14, 'rua-do-bom-jesus', 'Rua do Bom Jesus', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.871405, -8.062259), 4326), 'Considerada uma das ruas mais conhecidas do mundo, já teve os nomes de Rua do Bode, Rua da Cruz e Rua dos Judeus. Após um período de abandono ligado às transformações econômicas e à expansão urbana, o casario da rua foi recuperado e voltou a concentrar circulação cultural e turística.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#RuaDoBomJesus']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (15, 'rua-da-moeda', 'Rua da Moeda', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.872825, -8.064633), 4326), 'No fim do século XVII, a antiga Rua Maria Roiz passou a abrigar uma Oficina de Recunhagem devido à escassez de moedas no comércio recifense. Entre 1700 e 1702 recebeu uma Casa da Moeda, transferida posteriormente para Minas Gerais.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#CasaDaMoeda']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (16, 'rua-da-guia', 'Rua da Guia', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.873142, -8.061306), 4326), 'Chamada originalmente de Rua Nossa Senhora da Guia por causa de um nicho com a imagem da santa em uma das casas. Chegou a ser rebatizada como Rua da Restauração, mas a população manteve o nome original. Durante o século XX, a região concentrou pensões e cabarés da boemia portuária.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#BoemiaHistórica']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (17, 'ponte-mauricio-de-nassau', 'Ponte Maurício de Nassau', 'Ponte', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.875395, -8.063902), 4326), 'Atravessa o rio Capibaribe ligando o Bairro do Recife ao bairro de Santo Antônio e foi a primeira ponte de grande porte construída no Brasil, inaugurada em 28 de fevereiro de 1643 durante a administração de Maurício de Nassau. Traz em suas extremidades esculturas de bronze representando Comércio, Justiça, Sabedoria e Agricultura, tendo passado por diversas reconstruções até o formato atual.', NULL, ARRAY['#Ponte', '#SantoAntônio', '#RioCapibaribe', '#SéculoXVII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (18, 'capela-dourada', 'Capela Dourada', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877453, -8.062286), 4326), 'Capela da Ordem Terceira de São Francisco, construída entre 1696 e 1724, guarda um dos conjuntos mais expressivos de talha portuguesa no país, com o interior amplamente revestido a ouro. Integra o Conjunto Franciscano do Recife e compõe o percurso do Museu Franciscano de Arte Sacra.', 'Visitação: Segunda a sexta, das 8h às 16h', ARRAY['#Templo', '#SantoAntônio', '#CircuitoAfro', '#ResistênciaNegra', '#Escravidão', '#Irmandade']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (19, 'igreja-de-nossa-senhora-do-rosario-dos-homens-pretos', 'Igreja de Nossa Senhora do Rosário dos Homens Pretos', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877868, -8.065275), 4326), 'Datada do século XVII, a igreja foi erguida por irmandades de homens negros escravizados e libertos, com altares detalhados e imagens de santos negros como São Benedito e Santo Elesbão. Passou por sucessivas reformas no século XVIII até alcançar a forma atual.', NULL, ARRAY['#Templo', '#SantoAntônio', '#CircuitoAfro', '#ResistênciaNegra', '#SéculoXVII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (20, 'basilica-de-nossa-senhora-do-carmo', 'Basílica de Nossa Senhora do Carmo', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.879741, -8.065961), 4326), 'Edificada entre os séculos XVII e XVIII sobre a área do antigo Palácio da Boa Vista, residência de descanso de Maurício de Nassau, exibe fachada barroca e acervo expressivo de talhas douradas, imagens e pinturas sacras.', 'Visitação: Segunda a sexta, das 8h às 17h', ARRAY['#Templo', '#SantoAntônio', '#PátioDoCarmo', '#Barroco', '#SéculoXVIII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (21, 'basilica-nossa-senhora-da-penha', 'Basílica Nossa Senhora da Penha', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.87852, -8.068492), 4326), 'Construída entre 1870 e 1882 pelos padres capuchinhos segundo o modelo das basílicas do renascimento italiano, tem planta em cruz finalizada por semicírculo, fachada neoclássica com estatuária em mármore e murais de Murillo La Greca no interior.', NULL, ARRAY['#Templo', '#SãoJosé', '#EstiloRenascentista', '#Neoclássico', '#SéculoXIX', '#MercadoDeSãoJosé']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (22, 'convento-de-santo-antonio-do-recife', 'Convento de Santo Antônio do Recife', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877256, -8.062146), 4326), 'Erguido em 1606 pela ordem franciscana, abriga a igreja mais antiga do Recife ainda de pé. Durante a ocupação holandesa foi adaptado como fortificação militar até 1654 com o nome de Forte Ernesto e recebeu reforma barroca com azulejos portugueses e holandeses entre 1702 e 1770.', NULL, ARRAY['#Templo', '#SantoAntônio', '#HistóriaColonial', '#OrdemFranciscana', '#SéculoXVII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (23, 'igreja-do-santissimo-sacramento-matriz-de-santo-antonio', 'Igreja do Santíssimo Sacramento Matriz de Santo Antônio', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.878711, -8.064204), 4326), 'Construída entre 1752 e 1790 no terreno de uma antiga casa de pólvora holandesa, preserva na fachada elementos decorativos esculpidos em arenito dos arrecifes.', 'Visitação: Segunda a sexta, das 9h às 17h', ARRAY['#Templo', '#SantoAntônio', '#PraçaDaIndependência', '#Barroco', '#Neoclássico', '#SéculoXVIII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (24, 'nana-vasconcelos', 'Naná Vasconcelos', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871113, -8.063551), 4326), '(1944-2016) Juvenal de Holanda Vasconcelos, o Naná Vasconcelos, foi um percussionista recifense eleito oito vezes o melhor do mundo pela revista DownBeat. Revolucionou o uso do berimbau como instrumento solista e comandava anualmente o encontro das Nações de Maracatu na abertura do Carnaval do Marco Zero.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#MarcoZero', '#Percussão', '#Maracatu', '#Ancestralidade']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (26, 'igreja-de-nossa-senhora-da-conceicao-dos-militares', 'Igreja de Nossa Senhora da Conceição dos Militares', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.88012, -8.06417), 4326), 'Um dos mais refinados templos setecentistas do Brasil. O interior, incluindo forro e nave em talha rococó típica do norte de Portugal, guarda sob o coro o painel histórico que retrata a Batalha dos Guararapes.', 'Visitação: Segunda a sexta, das 8h às 16h', ARRAY['#Templo', '#SantoAntônio', '#RuaNova', '#Rococó', '#SéculoXVIII', '#Revoluções']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (27, 'igreja-de-sao-pedro-dos-clerigos', 'Igreja de São Pedro dos Clérigos', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.879025, -8.067197), 4326), 'Construída a partir de 1728 no Pátio de São Pedro, a Igreja de São Pedro dos Clérigos combina fachada imponente em cantaria e nave octogonal com pintura barroca ilusionista no forro.', 'Visitação: Segunda a sexta, das 8h às 16h', ARRAY['#Templo', '#SãoJosé', '#PátioDeSãoPedro', '#Barroco', '#CulturaPopular']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (28, 'barao-do-rio-branco', 'Barão do Rio Branco', 'Estátua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.87091, -8.062887), 4326), 'Inaugurada em 1917 na praça que leva seu nome, a escultura em bronze de 2,5 metros é obra do francês Félix Charpentier sobre pedestal de pedra de 4,5 metros. José Maria da Silva Paranhos estudou na Faculdade de Direito do Recife e atuou na definição pacífica das fronteiras brasileiras.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#MarcoZero']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (29, 'manuel-bandeira', 'Manuel Bandeira', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.879192, -8.058555), 4326), '(1886-1968) Nascido no Recife, Manuel Bandeira transformou memórias da infância na Rua da União em versos do Modernismo brasileiro, como no poema "Evocação do Recife" (1930): "Recife não a Veneza americana, não a Mauritsstad dos armadores das Índias Ocidentais... Recife da minha infância".', NULL, ARRAY['#Estátua', '#BoaVista', '#RuaDaAurora', '#RioCapibaribe', '#Modernismo']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (30, 'joao-cabral-de-melo-neto', 'João Cabral de Melo Neto', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880174, -8.059905), 4326), '(1920-1999) Poeta-engenheiro e diplomata nascido no Recife, autor de "Morte e Vida Severina" (1955), que renovou a poesia brasileira com linguagem seca e rigor formal. Usou o percurso do Rio Capibaribe para observar a paisagem humana e as desigualdades da cidade.', NULL, ARRAY['#Estátua', '#BoaVista', '#RuaDaAurora', '#CinemaSãoLuiz', '#RioCapibaribe']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (31, 'capiba', 'Capiba', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880382, -8.062336), 4326), '(1904-1997) Lourenço da Fonseca Barbosa, o mestre Capiba, nasceu na Paraíba e fez do Recife sua oficina musical. Pianista e compositor de mais de 200 canções, elevou o frevo-canção e o frevo de bloco com obras como "Madeira que cupim não rói" (1963) e "O Mais Querido".', NULL, ARRAY['#Estátua', '#SantoAntônio', '#RuaDoSol', '#Frevo', '#Carnaval']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (32, 'carlos-pena-filho', 'Carlos Pena Filho', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878279, -8.064143), 4326), '(1929-1960) Advogado e jornalista lembrado como o "Poeta do Azul" pelas imagens visuais de suas poesias. Apesar da morte precoce em acidente, deixou versos marcados pelas cores, luzes e cafés do centro do Recife.', NULL, ARRAY['#Estátua', '#SantoAntônio', '#PraçaDaIndependência', '#CronistaVisual', '#GeraçãoDe45']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (33, 'clarice-lispector', 'Clarice Lispector', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.885773, -8.062262), 4326), '(1920-1977) Nascida na Ucrânia e criada no Recife desde os dois anos de idade, Clarice Lispector desenvolveu sua escrita introspectiva entre os sobrados da Boa Vista e a Praça Maciel Pinheiro, ambiente retratado em contos como "Felicidade Clandestina" (1971).', NULL, ARRAY['#Estátua', '#BoaVista', '#PraçaMacielPinheiro', '#Literatura']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (34, 'solano-trindade', 'Solano Trindade', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878757, -8.067022), 4326), '(1908-1974) Nascido no bairro de São José, Solano Trindade foi poeta, pintor, folclorista e fundador do Teatro Popular Brasileiro. Idealizou em 1934 o Congresso Afro-Brasileiro no Recife e colocou as tradições populares e negras no centro da cena cultural.', NULL, ARRAY['#Estátua', '#SãoJosé', '#PátioDoTerço', '#CircuitoAfro', '#ResistênciaNegra', '#PoesiaNegra']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (35, 'luiz-gonzaga', 'Luiz Gonzaga', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.883102, -8.067008), 4326), '(1912-1989) Natural de Exu, no sertão pernambucano, Luiz Gonzaga teve o Recife como polo irradiador da música nordestina pelo país, levando o baião, o xote e o xaxado ao repertório nacional com canções como "Asa Branca".', NULL, ARRAY['#Estátua', '#SãoJosé', '#PraçaViscondeDeMauá', '#EstaçãoCentral', '#Baião', '#CulturaSertaneja']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (36, 'mauro-mota', 'Mauro Mota', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878881, -8.063053), 4326), '(1911-1984) Poeta, cronista e jornalista cultural que documentou as mudanças do Recife e os costumes urbanos em suas crônicas. Integrou a Academia Pernambucana de Letras (1955) e ocupou a Cadeira 26 da Academia Brasileira de Letras (1970).', NULL, ARRAY['#Estátua', '#SantoAntônio', '#PraçaDoSebo', '#Cronista']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (37, 'joaquim-cardozo', 'Joaquim Cardozo', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.875188, -8.063941), 4326), '(1897-1978) Engenheiro calculista nascido no Recife que viabilizou projetos arrojados de Oscar Niemeyer na Pampulha e em Brasília, ao mesmo tempo em que integrou o grupo modernista nordestino com poesia ligada ao relevo e à luz da cidade.', NULL, ARRAY['#Estátua', '#SantoAntônio', '#PonteMaurícioDeNassau', '#Engenharia', '#Modernismo']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (38, 'ariano-suassuna', 'Ariano Suassuna', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880237, -8.059997), 4326), '(1927-2014) Nascido na Paraíba e radicado no Recife, onde lecionou na UFPE, Ariano Suassuna criou o Movimento Armorial para unir tradições populares como o cordel e a xilogravura à música, ao teatro e às artes visuais, tornando-se autor de clássicos como "O Auto da Compadecida" (1955).', NULL, ARRAY['#Estátua', '#BoaVista', '#RuaDaAurora', '#MovimentoArmorial']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (39, 'alberto-da-cunha-melo', 'Alberto da Cunha Melo', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880622, -8.056578), 4326), '(1942-2007) Poeta, sociólogo e jornalista ligado à Geração de 1965, reconhecido pelo rigor dos sonetos e pela atenção às tensões sociais do Recife. Trabalhou na Fundação Joaquim Nabuco e na Fundarpe, recebendo em 2007 o Prêmio ABL de Poesia.', NULL, ARRAY['#Estátua', '#SantoAmaro', '#Parque13DeMaio', '#GeraçãoDe65', '#PoesiaIndependente']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (40, 'celina-de-holanda', 'Celina de Holanda', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.904696, -8.044897), 4326), '(1915-1999) Jornalista e poeta nascida no Cabo de Santo Agostinho, atuou na imprensa recifense e integrou a Geração de 65. Em 1979 cofundou a editora Edições Pirata ao lado de Jaci Bezerra e Alberto da Cunha Melo para publicar poesia independente.', NULL, ARRAY['#Estátua', '#Torre', '#AvenidaBeiraRio', '#RioCapibaribe', '#VozFeminina']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (41, 'liedo-maranhao', 'Liêdo Maranhão', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878238, -8.068161), 4326), '(1925-2014) Nascido em Amaraji e radicado no Recife, atuou como dentista enquanto documentava feiras, folhetos de cordel, xilogravuras e brinquedos artesanais. Sua estátua ocupa o pátio do Mercado de São José, ponto central de suas pesquisas com feirantes e poetas populares.', NULL, ARRAY['#Estátua', '#SantoAntônio', '#MercadoDeSãoJosé', '#Folclore', '#CulturaPopular']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (42, 'agencia-central-dos-correios', 'Agência Central dos Correios', 'Edificação', 'Recife Moderno', ST_SetSRID(ST_MakePoint(-34.880145, -8.062486), 4326), 'Localizada no bairro de Santo Antônio, na Avenida Guararapes, foi inaugurada nos anos 1940 durante o plano de remodelação urbana do centro. Com linhas sóbrias de transição entre o estilo eclético e o Art Déco funcionalista, consolidou a avenida como eixo administrativo e de comunicações do Recife.', 'Funciona de segunda a sexta-feira, das 8h às 17h.', ARRAY['#Edificação', '#SantoAntônio', '#ArtDéco', '#SéculoXX']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (43, 'cruz-do-patrao', 'Cruz do Patrão', 'Monumento', 'Recife Assombrado', ST_SetSRID(ST_MakePoint(-34.869949, -8.047213), 4326), 'Situada no antigo istmo portuário entre o Recife e Olinda, é um dos monumentos mais antigos da cidade. Erguida originalmente no século XVII como baliza de navegação, o entorno serviu no período colonial como cemitério para africanos escravizados mortos após a travessia atlântica, tornando-se referência de memória afro-brasileira e narrativas do Recife Assombrado.', NULL, ARRAY['#Monumento', '#RecifeAntigo', '#RecifeAssombrado', '#SéculoXVII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (44, 'ponte-do-limoeiro', 'Ponte do Limoeiro', 'Ponte', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.873078, -8.050538), 4326), 'Liga o Bairro do Recife ao bairro de Santo Amaro. Foi construída originalmente para a linha férrea da Great Western rumo a Limoeiro, seguindo o trajeto da atual Avenida Norte, e reinaugurada em julho de 1966 após conversão para o tráfego rodoviário.', NULL, ARRAY['#Ponte', '#RecifeAntigo', '#SantoAmaro']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (45, 'museu-militar-do-forte-do-brum', 'Museu Militar do Forte do Brum', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871118, -8.053077), 4326), 'Erguido a partir de 1629 pelos portugueses para defender a barra norte do porto e a foz do Capibaribe, o Forte de São João Batista do Brum foi ocupado pelos holandeses entre 1630 e 1654. Sob guarda do Exército Brasileiro, abriga acervo de armas antigas, canhões, mapas e documentos sobre as fortificações de Pernambuco.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#RecifeHolandês', '#Fortificação', '#SéculoXVII', '#HistóriaMilitar']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (47, 'memorial-da-justica-de-pernambuco', 'Memorial da Justiça de Pernambuco', 'Edificação', 'Edifício Público', ST_SetSRID(ST_MakePoint(-34.870366, -8.054755), 4326), 'Instalado no antigo edifício da Estação do Brum (ponto inicial da Estrada de Ferro Recife-Limoeiro da Great Western), foi restaurado para uso institucional a partir de maio de 1997. Preserva mobiliário de época, togas e processos históricos originais do Judiciário pernambucano, incluindo autos ligados a Virgolino Ferreira da Silva, o Lampião.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#AntigaEstação', '#EstradaDeFerro', '#SéculoXIX']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (48, 'prefeitura-da-cidade-do-recife-palacio-capibaribe', 'Prefeitura da Cidade do Recife | Palácio Capibaribe', 'Edificação', 'Edifício Público', ST_SetSRID(ST_MakePoint(-34.872208, -8.05424), 4326), 'Situado no Cais do Apolo, o edifício-sede da Prefeitura do Recife foi projetado por Jorge Martins Júnior e inaugurado na década de 1970. Rompendo com o casario eclético vizinho, adota linhas retas modernas, pilotis e grandes planos de vidro voltados para o Rio Capibaribe, homenageando também o ex-prefeito Antônio Farias no nome oficial.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#CaisDoApolo', '#ArquiteturaModerna']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (49, 'praca-do-arsenal-praca-arthur-oscar', 'Praça do Arsenal | Praça Arthur Oscar', 'Praça', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.871298, -8.061026), 4326), 'Formalmente chamada de Praça Arthur Oscar, é conhecida como Praça do Arsenal pela proximidade com o antigo Arsenal da Marinha. Reestruturada nos anos 1970 e cercada por casario restaurado, o Paço do Frevo e a Torre Malakoff, é um dos principais pontos de convivência e carnaval do Recife Antigo.', NULL, ARRAY['#Praça', '#RecifeAntigo', '#TorreMalakoff', '#EixoTurístico']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (50, 'caixa-cultural-recife', 'CAIXA Cultural Recife', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871302, -8.062588), 4326), 'Ocupa um prédio eclético de 1912 na Praça do Marco Zero projetado originalmente para o London & River Plate Bank, depois sede da Bolsa de Valores de Pernambuco e da Paraíba de 1977 a 2016. Reaberto como centro cultural, conta com galerias de arte, teatro e salas de oficinas.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#MarcoZero', '#EstiloEclético', '#SéculoXX']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (51, 'palacio-do-comercio-de-pernambuco', 'Palácio do Comércio de Pernambuco', 'Edificação', 'Edifício Público', ST_SetSRID(ST_MakePoint(-34.871423, -8.062774), 4326), 'Sede da Associação Comercial de Pernambuco (ACP) diante da Praça do Marco Zero. Inaugurado na década de 1910 durante a modernização portuária, destaca-se pela arquitetura eclética com inspiração neoclássica francesa e esculturas alegóricas voltadas ao comércio e à navegação.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#MarcoZero', '#Ecletismo']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (52, 'parque-de-esculturas-francisco-brennand', 'Parque de Esculturas Francisco Brennand', 'Parque', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.869158, -8.063928), 4326), 'Inaugurado em 2000 sobre o molhe de arenito em frente ao Marco Zero, reúne dezenas de obras cerâmicas e em bronze de Francisco Brennand. Tem como marco central a Torre de Cristal de 32 metros de altura sobre a linha do mar.', 'Acesso principal realizado por travessia em barcos a partir do Marco Zero ou por via terrestre em Brasília Teimosa.', ARRAY['#Parque', '#RecifeAntigo', '#FranciscoBrennand', '#EixoTurístico']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (53, 'museu-franciscano-de-arte-sacra', 'Museu Franciscano de Arte Sacra', 'Museu', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877243, -8.062343), 4326), 'Anexo à Capela Dourada no conjunto franciscano de Santo Antônio, reúne esculturas em madeira policromada, prataria, alfaias bordadas a ouro e mobiliário jacobino dos séculos XVII ao XIX ligados à arte sacra pernambucana.', NULL, ARRAY['#Museu', '#SantoAntônio', '#ArteSacra', '#Imaginária', '#Rococó']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (54, 'igreja-da-ordem-terceira-do-carmo', 'Igreja da Ordem Terceira do Carmo', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877178, -8.06255), 4326), 'Localizada no Pátio do Carmo, em Santo Antônio, teve sua construção iniciada no fim do século XVII e concluída no século XVIII. Combina fachada barroca, talha dourada e painéis de azulejos portugueses junto à Basílica do Carmo.', NULL, ARRAY['#Templo', '#SantoAntônio', '#PátioDoCarmo', '#Barroco', '#AzulejosPortugueses', '#SéculoXVIII']::text[], true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    titulo_pt = EXCLUDED.titulo_pt,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    localizacao = EXCLUDED.localizacao,
    descricao_pt = EXCLUDED.descricao_pt,
    observacao = EXCLUDED.observacao,
    tags = EXCLUDED.tags,
    atualizado_em = NOW();

-- 2. CARGA DE IMAGENS DO ACERVO
INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (3, 'imagens/Torre_Malakoff.jpg', NULL, 1)
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;
INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (5, 'imagens/paco_do_frevo_1.jpg', NULL, 1)
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;
INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (5, 'imagens/paco_do_frevo_2.jpg', NULL, 2)
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;
INSERT INTO poi_imagens (poi_id, url, url_original_drive, ordem) VALUES (52, 'imagens/Parque_das_Esculturas_1.jpg', NULL, 1)
ON CONFLICT (poi_id, ordem) DO UPDATE SET
    url = EXCLUDED.url,
    url_original_drive = EXCLUDED.url_original_drive;

-- 3. CARGA DE ROTEIROS TEMÁTICOS OFICIAIS
INSERT INTO roteiros (id, slug, nome_pt, cor, icone, ordem) VALUES
(1, 'origens', 'Origens do Recife', '#881337', 'sailing', 1),
(2, 'poesia', 'Circuito da Poesia', '#1f1b16', 'history_edu', 2),
(3, 'sagrado', 'Recife Sagrado', '#1d4ed8', 'church', 3)
ON CONFLICT (id) DO UPDATE SET
    nome_pt = EXCLUDED.nome_pt,
    cor = EXCLUDED.cor,
    icone = EXCLUDED.icone,
    ordem = EXCLUDED.ordem;

-- 4. MAPEAMENTO DOS PONTOS DE CADA ROTEIRO
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 1, 1) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 3, 2) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 4, 3) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 11, 1) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 12, 2) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 13, 3) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 24, 4) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 29, 5) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 30, 6) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 31, 7) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 32, 8) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 33, 9) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 34, 10) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 35, 11) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 36, 12) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 37, 13) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 38, 14) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 39, 15) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 40, 16) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 41, 17) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 4, 1) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 8, 2) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 9, 3) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 18, 4) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 53, 5) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 23, 6) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 26, 7) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 27, 8) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 20, 9) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 54, 10) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 21, 11) ON CONFLICT (roteiro_id, poi_id) DO UPDATE SET ordem = EXCLUDED.ordem;

-- 5. ATUALIZAÇÃO DAS SEQUÊNCIAS
SELECT setval('pois_id_seq', (SELECT COALESCE(MAX(id), 1) FROM pois));
SELECT setval('roteiros_id_seq', (SELECT COALESCE(MAX(id), 1) FROM roteiros));
SELECT setval('poi_imagens_id_seq', (SELECT COALESCE(MAX(id), 1) FROM poi_imagens));

COMMIT;
