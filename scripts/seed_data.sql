-- ============================================================================
-- SEED DE DADOS INICIAIS: RECIFE: MUSEU A CÉU ABERTO (MCA)
-- Executar no SQL Editor do Supabase após rodar o schema.sql
-- ============================================================================

BEGIN;

-- 1. CARGA DE PONTOS DE INTERESSE (POIs)
INSERT INTO pois (id, slug, titulo_pt, tipo, categoria, localizacao, descricao_pt, observacao, tags, publicado)
VALUES (1, 'praca-rio-branco-marco-zero-do-recife', 'Praça Rio Branco | Marco Zero do Recife', 'Praça', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.87114, -8.063155), 4326), 'Localizado no Bairro do Recife, é o ponto inicial da cidade, homenageia o Barão de Rio Branco (1845-1912), figura de grande importância para o Brasil. A praça possui ao centro uma rosa dos ventos produzida por Cicero Dias. Ao centro, encontra-se uma placa contendo as coordenadas geográficas, representando o Marco Zero da cidade. A partir deste marco que são feitas todas as medidas oficiais de distâncias rodoviárias do estado, tendo sido instalada em 31 de janeiro de 1938, pelo Automovel Clube de Pernambuco.', NULL, ARRAY['#Praça', '#RecifeAntigo', '#Cicero Dias', '#EixoTuristico']::text[], true)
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
VALUES (2, 'porto-do-recife-terminal-de-passageiros-nelcy-da-silva-campos', 'Porto do Recife | Terminal de Passageiros Nelcy da Silva Campos', 'Edificação', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.869214, -8.056799), 4326), 'Utilizado de 1535, foi o berço do povoado do Recife, que depois deu origem a cidade. Foi o primeiro porto de pessoas escravizadas das Américas, assim como a principal saida de pau-Brasil e açúcar da Capitania de Pernambuco durante o Brasil Colônia. Atualmente, ainda atua na logistica de cargas, mas seu foco encontra-se no turismo, recebendo navios de cruzeiro. O terminal de passageiros do porto homenageia Nelcy da Silva Campos, um prático que em 12 de maio de 1985 evitou uma tragédia de grandes proporções ao rebocar para longe da costa o navio Jatobá, que pegou fogo no porto.', NULL, ARRAY['#Edificação', '#RecifeAntigo']::text[], true)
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
VALUES (3, 'torre-malakoff', 'Torre Malakoff', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.870838, -8.06077), 4326), 'Construída no século XIX utilizando materiais provenientes da demolição do Forte do Bom Jesus, a torre possui um estilo oriental tunisiano, funcionando como observatório astronômico e portão monumental do Arsenal da Marinha, assim como sede da Capitania dos Portos em Pernambuco. Recebeu esse nome devido a sua semelhança com uma fortificação da peninsula da Criméia, que servia como centro de defesa de Sebastopol. Na década de 1920, por pouco não veio abaixo devido as reformas da região portuária, sendo no ano de 1992 tombada pela Fundação do Patrimônio Histórico e Artistico de Pernambuco (Fundarpe).', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#PraçaDoArsenal', '#Observatório', '#SéculoXIX']::text[], true)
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
VALUES (4, 'sinagoga-kahal-zur-israel', 'Sinagoga Kahal Zur Israel', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.871418, -8.061804), 4326), 'Fundada na primeira metade do século XVII, a congregação israelita da Rua do Bom Jesus é reconhecida como a mais antiga sinagogas das Américas. Os vestigios que comprovam a existência do local de culto foram encontrados em escavações arqueológicas entre os anos de 1999 e 2000 e hoje estão expostos no espaço que funciona como museu e centro cultural judaico.', 'Visitação: Terça a sexta-feira das 9h às 17h30 e aos domingos das 14h às 17h30', ARRAY['#Templo', '#RecifeAntigo', '#RuaDoBomJesus', '#Recife Holandës', '#SéculoXVII', '#MemóriaJudaica']::text[], true)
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
VALUES (5, 'paco-do-frevo', 'Paço do Frevo', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871539, -8.061317), 4326), 'Centro cultural dedicado à difusão, pesquisa, salvaguarda e formação relacionadas ao Frevo. O equipamento ocupa o antigo prédio da Western Telegraph Company que funcionou até a década de 1970, desempenhando um importante papel no desenvolvimento da cidade por conecta-la diretamente a Europa aravés de cabos telegráficos submarinos.', NULL, ARRAY['#Museu', '#Recife Antigo', '#Frevo', '#Patrimoniolmaterial', '#Western Telegraph', '#EstiloEclético']::text[], true)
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
VALUES (6, 'centro-cultural-cais-do-sertao', 'Centro Cultural Cais do Sertão', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.870007, -8.060264), 4326), 'Localizado no antigo Armazém 10, foi inaugurado em abril de 2014 busca celebrar a cultura sertaneja e Luiz Gonzaga, o Rei do Baião.', NULL, ARRAY['#Museu', '#RecifeAntigo', '#CulturaSertaneja', '#LuizGonzaga']::text[], true)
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
VALUES (7, 'centro-de-artesanato-de-pernambuco-roberto-lessa', 'Centro de Artesanato de Pernambuco | Roberto Lessa', 'Edificação', NULL, ST_SetSRID(ST_MakePoint(-34.87084, -8.062694), 4326), 'Antigo Armazém 11, atualmente reformado e utilizado como... Uma loja dedicada aos artesãos de todo o estado, tem uma área de mais de 2,5 mil m² e abriga peças produzidas por mais de 1800 artesãos.', NULL, ARRAY[]::text[], true)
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
VALUES (8, 'igreja-madre-de-deus', 'Igreja Madre de Deus', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.873605, -8.064176), 4326), 'é considerada um dos mais belos templos barrocos do Brasil. Preciosas talhas omamo interior da templo. No acervo, imagens raras, como a do Senhor do Bom Jesus dos Passos, que veio da antiga Matriz do Corpo Santo e há mais de três séculos participa da procissão dos passos, nas celebrações da Semana Santa.', 'Visitação: Terças e Quintas, das 08h00 às 12h e das 13h às 16h; Quartas e Sextas, das 08h às 12h30 e das 14h às 17h Domingo, das 08h00 às 12h.', ARRAY['#Templo', '#RecifeAntigo', '#Barroco', '#SéculoXVIII']::text[], true)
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
VALUES (9, 'igreja-de-nossa-senhora-do-pilar', 'Igreja de Nossa Senhora do Pilar', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.870142, -8.056162), 4326), 'Contruida em 1680 sobre os alicerces do antigo Forte de São Jorge, que foi destruído após a invasão holandesa (Companhia das Indias Ocidentais).', NULL, ARRAY['#Templo', '#RecifeAntigo', '#Forte De São Jorge', '#SéculoXVII']::text[], true)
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
VALUES (11, 'chico-science', 'Chico Science', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.872886, -8.064636), 4326), '(1966-1997) Francisco de Assis França, mais conhecido como Chico Science, nasceu em Olinda, mas foi nos mangues e nas ruas do Recife que encontrou as fontes para sua revolução. Lider da banda Chico Science & Nação Zumbi e um dos principais ideologos do movimento Manguebeat, Chico realizou uma verdadeira alquimia cultural nos anos 90, fundindo o maracatu e o coco com o rock, o hip hop e o funk. Foi um artista que ampliou a conexão do Recife com o mundo, tirando a cidade de uma paralisia cultural e estética, propondo a metáfora da "antena parabólica fincada na lama". Essas ações o transformaram em um herói, um músico que amplificou as vozes e expressões artisticas das periferias, consolidando o manguebeat como um movimento de resistência e inovação cultural.', NULL, ARRAY['#Estátua', '#Recife Antigo', '#RuaDaMoeda', '#Manguebeat', '#Anos90']::text[], true)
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
VALUES (12, 'antonio-maria', 'Antônio Maria', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871222, -8.062372), 4326), '1921-1964() Nascido no Recife, Antônio Maria Araújo de Morais foi uma das figuras mais multifacetadas do Brasil no século XX. Sempre em busca da comunicação, transitou entre as crônicas, o radialismo e a composição, ele personificou a boemia e a melancolia urbana. Foi no Rio de Janeiro que se tornou o maior cronista da vida noturna, porém, sua alma nunca salu do Recife, fato que fica evidente em inesquecíveis composições como o "Frevo Nº 1 do Recife", onde entoava: Que adianta se o Recife está longe E a saudade é tão grande Que eu até me embaraço. A sensibilidade impar com que narrava as dores de amor e a saudade de sua terra natal é um traço importante de sua obra. E como todo recifense bairrista, Antônio Maria é o eterno apaixonado que, mesmo distante, manteve o Recife o mais próximo possivel, celebrando suas ruas e festas em textos e canções que exalam nostalgia.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#RuaDoBomlesus', '#Frevo', '#Boemia']::text[], true)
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
VALUES (13, 'ascenso-ferreira', 'Ascenso Ferreira', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871401, -8.06375), 4326), '1895-1965() Natural de Palmares, Ascenso Ferreira de Almeida mudou-se cedo para o Recife e tornou-se uma das vozes mais autênticas do Modernismo brasileiro, ajudando a transformar o folclore e a fala do povo nordestino em poesia através de obras como Catimbo (1963) e Cana Caiana (1941). Ascenso Ferreira foi uma figura central na descentralização do Movimento Modernista ao incorporar uma estética regional/nordestina e ritmica. No Recife, era figura constante no centro, recitando de maneira performática seus poemas. Sua vida e obra se entrelaçam com a cidade: ele deu voz ao Recife dos mercados, dos pregões e das festas populares, tornando a capital pernambucana imortal em sua poesia.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#CaisDaAlfândega', '#Modernismo', '#Folclore']::text[], true)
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
VALUES (14, 'rua-do-bom-jesus', 'Rua do Bom Jesus', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.871405, -8.062259), 4326), 'Eleita uma das ruas mais bonitas do mundo, já possuiu vários nomes diferentes como Rua do Bode, Rua da Cruz e Rua dos Judeus. Depois de um perído de abondo, ocasionado pelas mudanças economicas e expansão da cidade, a região central passa por uma intervenção estratégica e o casario da Rua do Bom Jesus é recuperado transformando-se em polo turistico.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#Rua']::text[], true)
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
VALUES (15, 'rua-da-moeda', 'Rua da Moeda', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.872825, -8.064633), 4326), 'Ao final do século XVII a então Rua Maria Roiz passou a abrigar uma Oficina de Recunhagem (realização de novas gravuras em moedas já existentes) devido a escassez de moedas no camercio recifense. Entre os anos de 1700 e 1702, o espaço passa a acomodar uma Casa da Moeda, sendo em seguida transferida para Minas Gerais.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#CasaDaMoeda']::text[], true)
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
VALUES (16, 'rua-da-guia', 'Rua da Guia', 'Rua', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.873142, -8.061306), 4326), 'Seu nome original é Rua Nossa Senhora da Guia, devido a um nicho presente em uma das casas da rua que continha a imagem da Santa. Ao longos dos anos, chegou até a mudar de nome para Rua da Restauração, mas a população permanceu chamando de Rua da Guia. No século XX a região do Bairro do Recife, incluindo a rua, concentrava pensões e cabarés.', NULL, ARRAY['#Rua', '#RecifeAntigo', '#Boemia Histórica']::text[], true)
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
VALUES (17, 'ponte-mauricio-de-nassau', 'Ponte Mauricio de Nassau', 'Ponte', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.875395, -8.063902), 4326), 'Atravessa o rio Capibaribe conectando o bairro do Recife ao bairro de Santo Antônio, foi a primeira ponte de grande porte construída no Brasil. Sua inauguração ocorreu em 28 de fevereiro de 1643, durante a administração de Maurício de Nassau na invasão holandesa. Possui em cada uma e suas extremidades 2 estátuas em bronze representando a Deusa do Comércio, a Deusa de Justiça, Deusa da Sabedoria e a Deusa da Agricultura. Ao longo dos anos passou por diversas reformas e reconstruções até obter a atual estrutura.', 'Visitação: Segunda a sexta, das 08h às 11h30 e das 14h às 17h; Sábado, das 08h às 11h30', ARRAY['#Templo', '#SantoAntonio', '#Barroco', '#SéculoXVII']::text[], true)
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
VALUES (18, 'capela-dourada', 'Capela Dourada', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877453, -8.062286), 4326), 'Capela da Ordem Terceira de São Francisco, construida entre 1696 e 1724, apresenta um dos mais importantes conjuntos de talhas portuguesas no Brasil. É conhecida por Capela Dourada pelo fato de cada polegada de seu interior estar revestida de ouro. Integra o Conjunto Franciscano do Recife e é a única do circuito que cobra taxa de visitação, já que compõem o Museu Franciscano de Arte Sacra.', 'Visitação: Segunda a sexta, das 08h às 16h', ARRAY['#Templo', '#Santo Antônio', '#CircuitoAfro', '#Resistência Negra', '#Escravidão', '#Irmandade']::text[], true)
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
VALUES (19, 'igreja-de-nossa-senhora-do-rosario-dos-homens-pretos', 'Igreja de Nossa Senhora do Rosário dos Homens Pretos', 'Templo', NULL, ST_SetSRID(ST_MakePoint(-34.877868, -8.065275), 4326), 'Datada de 1630, a igreja foi construida por escravos negros, que queriam um templa tão belo quanto os erguidos pela nobreza, com ricos detalhes nos altares, fachada e imagens de santos negras como São Benedito e São Eslebão. A igreja passou por várias reformas no século XVIII até ficar com o aspecto atual.', NULL, ARRAY[]::text[], true)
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
VALUES (20, 'basilica-de-nossa-senhora-do-carmo', 'Basilica de Nossa Senhora do Carmo', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.879741, -8.065961), 4326), 'Edificada entre os séculos XVII e XVIII, no local onde antes existiu o Palácio da Boa Vista, casa de descanso de Mauricio de Nassau, apresenta estilo barroco e é uma das mais representativas igrejas do estado com rico acervo de talhas, imagens e pinturas falar da festa.', 'Visitação: Segunda a sexta, das 08h às 17h;', ARRAY['#Templo', '#Santo Antônio', '#PátioDoCarmo', '#Barroco', '#Século XVIII']::text[], true)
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
VALUES (21, 'basilica-nossa-senhora-da-penha', 'Basilica Nossa Senhora da Penha', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.87852, -8.068492), 4326), 'Foi construida entre os anos de 1870 e 1882 pelos padres Capuchinos, segundo modelo das basilicas do renascimento italiano: Tem planta baixa em cruz finalizada por semicirculo e fachada neoclássica com estatuaria em marmore no exterior, como a de Nossa Senhora da Penha. Destaque também para os murais de Murillo La Greca no seu interior.', NULL, ARRAY['#Templo', '#SãoJosé', '#EstiloRenascentista', '#Neoclássico', '#Século XIX', '#MercadoDeSãojosé']::text[], true)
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
VALUES (22, 'convento-de-santo-antonio-do-recife', 'Convento de Santo Antônio do Recife', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877256, -8.062146), 4326), 'Construido em 1606 pela ordem franciscana, possui a igreja mais antiga do Recife ainda de pè. Com a ocupação holandesa em Pernambuco, o convento foi adaptado para uso militar até 1654, recebendo o nome de Forte Ernesto. Entre 1702 e 1770 foi reformado no estilo barroco e possui azulejos portugueses e holandeses.', NULL, ARRAY['#Templo', '#Santo Antônio', '#História Colonial', '#OrdemFranciscana', '#SéculoXVII']::text[], true)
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
VALUES (23, 'igreja-do-santissimo-sacramento-matriz-de-santo-antonio', 'Igreja do Santissimo Sacramento Matriz de Santo Antônio', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.878711, -8.064204), 4326), 'Construída entre 1752 e 1790 no local onde havia uma antiga casa de pólvora dos holandeses. Mantém as caracteristica originais da fachada principal com elementos decorativos modelados nos arenitos dos arrecifes.', 'Visitação: Segunda a Sexta de 09:00 ás 17:00', ARRAY['#Templo', '#Santo Antônio', '#PraçaDaIndependência', '#Barroco', '#Neoclássico', '#SéculoXVIII']::text[], true)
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
VALUES (24, 'nana-vasconcelos', 'Naná Vasconcelos', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.871113, -8.063551), 4326), '1944-2016() Juvenal de Holanda Vasconcelos, o Naná Vasconcelos, foi um percussionista extraordinário que levou os sons da selva e das ruas do Recife para os palcos mais prestigiados do mundo. Eleito oito vezes o melhor percussionista do planeta pela revista DownBeat, Naná revolucionou o uso do berimbau, tratando-o como um instrumento sinfónico e solista. Anualmente regia o Tumaraca, o encontro das Nações de Maracatu que fazem a abertura do Carnaval no Marco Zero do Recife, unindo centenas de batuqueiros em uma orquestra colossal. Naná conseguiu demonstrar que a batida do coração do Recife é universal, transformando o Marco Zero em um templo da percussão mundial.', NULL, ARRAY['#Estátua', '#RecifeAntigo', '#MarcoZero', '#Percussão', '#Maracatu', '#Ancestralidade']::text[], true)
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
VALUES (26, 'igreja-de-nossa-senhora-da-conceicao-dos-militares', 'Igreja de Nossa Senhora da Conceição dos Militares', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.88012, -8.06417), 4326), 'um dos mais belos templos seteceritistas do Brasil. Seu interior, inclusive o forro e a nave, em talha típica do norte de Portugal, no estilo rococó, é uma das obras-primas do mundo luso brasileiro. Sob o coro, um painel representa a Batalha dos Guararapes.', 'Visitação: Segunda a Sexta de 08:00 às 16:00', ARRAY['#Templo', '#Santo Antônio', '#RuaNova', '#Rococó', '#SéculoXVIII', '#Revoluções']::text[], true)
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
VALUES (27, 'igreja-de-sao-pedro-dos-clerigos', 'Igreja de São Pedro dos Clérigos', 'Templo', 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.879025, -8.067197), 4326), 'Construida em 1728 a Igreja de São Pedro dos Clérigos destaca-se pela sua suntuosa fachada localizada no Pátio de São Pedro. O local conta com uma belissima pintura barroca no forro de sua nave em formato octogonal.', 'Visitação: Segunda a Sexta de 08:00 ás 16:00', ARRAY['#Templo', '#SãoJosé', '#PátioDeSão Pedro', '#Barroco', '#CulturaPopular']::text[], true)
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
VALUES (28, 'barao-do-rio-branco', 'Barão do Rio Branco', 'Estátua', NULL, ST_SetSRID(ST_MakePoint(-34.87091, -8.062887), 4326), 'Situada na Praça que também o homenageia, a escultura em bronze foi inaugurada em 1917. A obra é do escultor francês Félix Chaepentier, possuindo 2,5 metros de altura e está assentada em um pedestal de pedra de 4,5 metros contendo inscrições sobre suas lutas territoriais. José Maria da Silva Paranhos, o Barão do Rio Branco é o patrono da diplomacia brasileira e realizou parte de seus estudos na Faculdade de Direito do Recife, foi responsavél por consolidar pacificamente as fronteiras do Brasil, incorporando/mantendo aproximadamente 900.000 km² do território nacional.', NULL, ARRAY[]::text[], true)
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
VALUES (29, 'manoel-bandeira', 'Manoel Bandeira', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.879192, -8.058555), 4326), '(1886-1968) Embora tenha vivido boa parte da vida no Rio de Janeiro, o Recife foi o local onde nasceu e cresceu Manoel Bandeira, um dos maiores poetas da lingua portuguesa. Manuel Bandeira destacou-se no Modernismo brasileiro ao tratar o cotidiano com uma linguagem simples e uma postura autoirónica, conferindo aos temas corriqueiros uma dimensão poética e significativa. Sua obra é profundamente marcada pela infância vivida pelas ruas do Recife, como a Rua da União, onde a tuberculose e a iminência da morte moldaram sua visão de mundo. O poema "Evocação do Recife" (1930) é, talvez, a mais bela certidão de nascimento poetica da cidade, onde ele descreve um Recife que não existe mais no mapa, mas que permanece vivo na memória e no afeto de cada recifense. "Recife Não a Veneza americana Não a Mauritssatd dos armadores das Indias Ocidentais Não o Recife dos Mascates Nem mesmo o Recife que aprendi a amar depois - Recife das revoluções libertárias Mas o Recife sem história nem literatura Recife sem mais nada Recife da minha infância"', NULL, ARRAY['#Estátua', '#Boa Vista', '#RuaDaAurora', '#RioCapibaribe', '#Modernismo']::text[], true)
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
VALUES (30, 'joao-cabral-de-melo-neto', 'João Cabral de Melo Neto', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880174, -8.059905), 4326), '1920-1999() O poeta-engenheiro, João Cabral de Melo Neto nasceu no Recife e revolucionou a poesia brasileira com seu estilo seco, objetivo e avesso a sentimentalismos fáceis. Diplomata de carreira, ele levou a aridez do sertão de Pernambuco para sua escrita, sendo o autor da obra-prima Morte e Vida Severina (1955), sendo o responsável pela criação de uma estética que denunciava a misèria social sem perder o rigor formal. Para o Recife, João Cabral é o poeta que melhor compreendeu o Rio Capibaribe, utilizando as águas e o percurso do río como uma metáfora para a condição humana e a estrutura social da cidade que ele observava com precisão cirúrgica..', NULL, ARRAY['#Estátua', '#Boa Vista', '#RuaDaAurora', '#CinemaSãoLuiz', '#RioCapibaribe']::text[], true)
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
VALUES (31, 'capiba', 'Capiba', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880382, -8.062336), 4326), '(1904-1997) Lourenço da Fonseca Barbosa, o mestre Capiba, é o sinônimo do frevo pernambucano. Embora tenha nascido na Paraiba, adotou o Recife como seu palco e oficina criativa. Além de eximio pianista e compositor de música erudita e sambas, foi no frevo de bloco que ele se tornou eterno, compondo hinos como "Madeira que cupim não ról" (1963). Capiba foi essencial para o refinamento da música carnavalesca, investindo em poesias e melodias elaboradas no ritmo das ruas, possui uma obra com mais de 200 canções entre elas, o frevo-canção "O Mais Querido" em homenagem ao Santa Cruz Futebol Clube.', NULL, ARRAY['#Estátua', '#Santo Antônio', '#RuaDoSol', '#Frevo', '#Carnaval']::text[], true)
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
VALUES (32, 'carlos-pena-filho', 'Carlos Pena Filho', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878279, -8.064143), 4326), '(1929-1960) Advogado e jornalista, Carlos Pena Filho é carinhosamente lembrado como o "Poeta do Azul" por suas recorrentes referências a esta cor em seus versos. Sua trajetória foi breve devido a um trágico acidente, mas foi suficiente para deixar uma obra repleta de lirismo visual e uma perfeição técnica invejável. Ele tinha o dom de pintar o Recife com palavras, capturando as cores e as luzes da cidade de forma quase impressionista. Sua habilidade em traduzir a elegância e a melancolia recifense, levou o autor a elaborar versos que retratam espaços de sociabilidade da cidade, assim como destacando o azul do céu e a luz que só o Recife possui.', NULL, ARRAY['#Estátua', '#Santo Antônio', '#PraçaDaIndependência', '#CronistaVisual', '#GeraçãoDe45']::text[], true)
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
VALUES (33, 'clarice-lispector', 'Clarice Lispector', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.885773, -8.062262), 4326), '1920-1977() Nascida na Ucrânia e radicada no Recife desde os dois anos de idade, Clarice Lispector afirmava categoricamente que era pernambucana. Uma das escritoras mais influentes do século XX, ela desenvolveu na infância recifense a sensibilidade introspectiva que marcaria sua literatura existencialista. O Recife de Clarice é o da Praça Maciel Pinheiro e dos sobrados do bairro da Boa Vista, cenários que aparecem em obras autobiográficas como "Felicidade Clandestina" (1971). Possui uma relação com a cidade é profunda e visceral com o Recife, que para ela, foi o lugar onde descobriu o mundo e as palavras, sendo um porto emocional para onde sua alma sempre retornava em busca de identidade..', NULL, ARRAY['#Estátua', '#Boa Vista', '#Praça Maciel Pinheiro', '#Literatura']::text[], true)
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
VALUES (34, 'solano-trindade', 'Solano Trindade', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878757, -8.067022), 4326), '1908-1974() Natural do bairro de São José, Solano Trindade foi um gigante da cultura negra brasileira. Poeta, pintor, folclorista e ativista, ele dedicou sua vida à exaltação da herança africana e à luta contra o preconceito. Fundador do Teatro Popular Brasileiro, Solano levou o maracatu e o coco para os palcos nacionais. Idealizou em 1934 o Congresso Afro-Brasileiro no Recife, possuindo uma imensa importância para o movimento negro, sendo um dos pioneiros em colocar o povo trabalhador e a cultura afro-brasileira como protagonistas da arte. No Recife, ele é o "Poeta do Povo", uma figura que emana a resistência e a beleza das tradições populares que nascem nos pátios das igrejas e nos terreiros.', NULL, ARRAY['#Estátua', '#SãoJosé', '#PátioDo Terço', '#CircuitoAfro', '#Resistência Negra', '#PoesiaNegra']::text[], true)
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
VALUES (35, 'luiz-gonzaga', 'Luiz Gonzaga', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.883102, -8.067008), 4326), '(1912-1989) O grande Rei do Baião, nascido em Exu, no sertão, encontrou no Recife o polo irradiador de sua arte para o mundo. Luiz Gonzaga foi o responsável por nacionalizar a música do Nordeste, apresentando ao Brasil o baião, o xote e o xaxado. Sua trajetória transformou a sanfona em um símbolo de resistência e identidade nacional. Embora tenha conquistado o sucesso no Rio, o Recife sempre foi seu quartel-general afetivo e o local onde sua música se fundia com as tradições urbanas. A contribuição de Luiz Gonzaga foi decisiva para a cultura do Nordeste. Por meio de canções como ''Asa Branca'', ele retratou a vida e os valores do sertanejo, dando ao povo nordestino uma representação de sua própria identidade com respeito e valorização.', NULL, ARRAY['#Estátua', '#SãoJosé', '#Praça Visconde DeMauá', '#EstaçãoCentral', '#Baião', '#CulturaSertaneja']::text[], true)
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
VALUES (36, 'mauro-mota', 'Mauro Mota', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878881, -8.063053), 4326), '1911-1984() Mauro Mota foi um poeta e cronista que dedicou sua sensibilidade a observar o Recife que se transformava diante de seus olhos. Membro da Academia Pernambucana de Letras, sua escrita era marcada por uma simplicidade elegante e um profundo amor pelas tradições locais. Ele atuou intensamente no jornalismo cultural, preservando a memória de figuras e costumes que a modernidade ameaçava apagar. Foi eleito em 1955 para a Academia Pernambucana de Letras e em 1970 para a Cadeira 26 da Academia Brasileira de Letras. Narrando os objetos e espaços cotidianos em suas crônicas, Mário enxergava poesia nas pequenas coisas e que ajudou a registrar a identidade urbana com um olhar sempre humanista.', NULL, ARRAY['#Estátua', '#Santo Antônio', '#PraçaDoSebo', '#Cronista']::text[], true)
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
VALUES (37, 'joaquim-cardozo', 'Joaquim Cardozo', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.875188, -8.063941), 4326), '1897-1978() Joaquim Cardozo foi uma das mentes mais brilhantes e peculiares de sua geração, equilibrando em sua trajetória o rigor dos cálculos da engenharia com a leveza da poesia. Como engenheiro, ele foi o calculista por trás das curvas ousadas das obras de Oscar Niemeyer em Brasilia e na Pampulha. Como poeta, foi um dos expoentes do Modernismo no Nordeste. Nascido no Recife, sua poesia é profundamente influenciada pela luz e pelo relevo da cidade, que ele via de forma técnica e lirica ao mesmo tempo.', NULL, ARRAY['#Estátua', '#Santo Antônio', '#Ponte Mauricio DeNassau', '#Engenharia', '#Modernismo']::text[], true)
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
VALUES (38, 'ariano-suassusa', 'Ariano Suassusa', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880237, -8.059997), 4326), '(1927-2014) Embora nascido na Paraíba, Ariano Suassuna foi um dos maiores defensores da cultura pernambucana e um cidadão recifense de coração. Criador do Movimento Armorial, ele propós uma arte erudita brasileira baseada nas raízes populares do Nordeste, como o cordel e a xilogravura. Autor de clássicos como O Auto da Compadecida (1955), Ariano foi um intelectual público que lutou contra a descaracterização da cultura nordestina frente à globalização. No Recife, onde viveu por décadas e lecionou na Universidade Federal de Pernambuco (UFPE), ele consolidou seu trabalho artístico-intelectual e sua atuação politica.', NULL, ARRAY['#Estátua', '#Boa Vista', '#RuaDaAurora', '#MovimentoArmorial']::text[], true)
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
VALUES (39, 'alberto-da-cunha-melo', 'Alberto da Cunha Melo', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.880622, -8.056578), 4326), '1942-2007() Alberto da Cunha Melo foi um dos poetas mais densos e respeitados de sua geração (Geração de 1965), conquistando admiração em todo o Brasil pelo rigor formal de seus sonetos e pela profundidade social de sua obra. Além de poeta, foi sociólogo e jornalista, o que conferia à sua poesia uma camada extra de reflexão sobre as injustiças e a condição humana. No Recife, ele viveu intensamente o ambiente intelectual e as angústias da vida urbana, sendo uma voz que não se calava diante das desigualdades. Sua importância está na manutenção de uma poesia alta e reflexiva em tempos de superficialidade, sendo um mestre da palavra para as gerações mais jovens de escritores. Além de contribuir com diversos jornais, trabalhou na Fundação Joaquim Nabuco, na FUNDARPE e em 2007 recebeu o 1º lugar do Prêmio ABL (Academia Brasileira de Letras) de Poesia em 2007.', NULL, ARRAY['#Estátua', '#Santo Amaro', '#Parque 13DeMaio', '#GeraçãoDe45', '#Poesialndependente']::text[], true)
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
VALUES (40, 'celina-de-holanda', 'Celina de Holanda', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.904696, -8.044897), 4326), '(1915-1999) Celina de Holanda foi uma jornalista e poeta nascida no Cabo de Santo Agostinho, pertencente à Geração de 65, teve sua trajetória marcada por uma sensibilidade aguda, explorando temas como a passagem do tempo, a memória e a natureza de forma lirica e delicada. Atuou por muitos anos na imprensa do Recife, sendo uma das mulheres pioneiras a ocupar espaços de relevância no jornalismo local. Junto com outros autores como Jaci Bezerra e Alberto da Cunha Melo, idealizou em 1979 as Edições Pirata, uma editora de livros com foco na subcultura e trabalhos populares.', NULL, ARRAY['#Estátua', '#Torre', '#Avenida Beira Rio', '#RioCapibaribe', '#VozFeminina']::text[], true)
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
VALUES (41, 'liedo-maranhao', 'Liêdo Maranhão', 'Estátua', 'Circuito da Poesia', ST_SetSRID(ST_MakePoint(-34.878238, -8.068161), 4326), '1925-2014() Nascido em Amaraji, no interior de Pernambuco, se estabeleceu na capital onde trabalhou como dentista. Porém, nas ruas, mercados e feiras encontrou sua verdadeira vocação o que lhe transformou em um dos maiores colecionadores e estudiosos da cultura popular brasileira, dedicando décadas de sua vida a catalogar e salvar do esquecimento o que ele chamava de "as coisas do povo". Sua trajetória foi marcada por um olhar atento e generoso sobre o cotidiano das classes populares e para isso produziu livros, fotografias e filmes em super-8 para registrar a vida nos mercados públicos, a arte dos folhetos de cordel, as xilogravuras e os brinquedos artesanais. Além disso, atuou como uma ponte entre o mundo acadêmico e a sabedoria das ruas. Possuindo uma forte ligação com o bairro de São José, ele era uma presença constante nos corredores do mercado, onde conversava com feirantes, artesãos e poetas populares. É por este motivo que a sua estátua está estrategicamente posicionada no Pátio do Mercado de São José, local que foi seu habitat natural.', NULL, ARRAY['#Estátua', '#Santo Antônio', '#Praça DoDiário', '#Folclore', '#CulturaPopular']::text[], true)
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
VALUES (42, 'agencia-central-dos-correios', 'Agência Central dos Correios', 'Edificação', 'Recife Moderno', ST_SetSRID(ST_MakePoint(-34.880145, -8.062486), 4326), 'Santo Antônio EstiloEclético SéculoXX Um importante marco da arquitetura moderna e da infraestrutura de serviços do Recife na primeira metade do século XX, foi inaugurado nos anos 1940, tendo sido projetado durante o plano de remodelação urbana do centro da cidade, simbolizando a modernização e a integração nacional através dos serviços postais e telegráficos. O prédio destaca-se por suas linhas sóbrias e monumentais, com uma transição estética que reflete o estilo Art Déco, visando o funcionalismo. Sua presença na Avenida Guararapes ajuda a consolidar a presença da nova via, que foi desenhada para ser o coração financeiro e administrativo da capital pernambucana na época. Além de seu valor arquitetônico, o local permanece ha décadas como um ponto de referência essencial na rotina urbana e nos fluxos de comunicação do Recife.', 'Funciona de segunda a sexta-feira, das 08h às 17h ou 09h às 17h.', ARRAY[]::text[], true)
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
VALUES (43, 'cruz-do-patrao', 'Cruz do Patrão', NULL, 'Recife Assombrado', ST_SetSRID(ST_MakePoint(-34.869949, -8.047213), 4326), 'Localizada na área portuaria, na região do istmo que ligava o Recife a Olinda, a Cruz do Patrão é um dos monumentos mais antigos e envoltos em misticismo da cidade. Erguida originalmente no século XVII, a construção servia como baliza para a navegação interna e demarcação do porto. Durante o periodo colonial o local foi utilizado como cemitério para os africanos escravizados que morriam logo após a travessia do Atlântico, antes de serem comercializados. É um espaço de memória imaterial fundamental para a história do Recife, frequentemente associado a lendas urbanas e cultos religiosos de matriz africana, com o tempo passou a ser vista como um marco associado à morte, à despedida e à condenação. A Cruz do Patrão é um significativo marco do Recife Assombrado.', NULL, ARRAY[]::text[], true)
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
VALUES (44, 'ponte-do-limoeiro', 'Ponte do Limoeiro', NULL, NULL, ST_SetSRID(ST_MakePoint(-34.873078, -8.050538), 4326), 'A Ponte do Limoeiro cumpre um papel fundamental na articulação urbana do Recife, interligando o bairro do Recife (o Recife Antigo) ao de Santo Amaro. Possui este nome porque foi construida originalmente como parte da linha férrea da Great Western, que ligava o Recife à cidade de Limoeiro, no agreste pernambucano, seguindo o trajeto da atual Avenida Norte. Em julho de 1966 a ponte foi reinaugurada após conversão para o fluxo de veículos, devido a desativação da linha férrea.', NULL, ARRAY[]::text[], true)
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
VALUES (45, 'museu-militar-do-fornte-do-brum', 'Museu Militar do Fornte do Brum', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871118, -8.053077), 4326), 'Testemunha da ocupação holandesa (1630-1654), o Forte de São João Batista do Brum teve sua construção iniciada pelos portugueses no ano de 1629 para proteger o acesso norte do porto e a foz do Rio Capibaribe, sendo recuperado pelos neerlandeses após a invasão. Depois da Restauração Pernambucana (1654), a estrutura passou por mais uma reconstrução pelos portugueses. Atualmente sob a guarda do Exército Brasileiro, o espaço funciona como museu militar, abrigando um acervo de armas antigas, canhões, mapas e documentos que narram a evolução das fortificações e os conflitos bélicos que moldaram o território pernambucano.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#Recife Holandës', '#Fortetificação', '#SéculoXVII', '#História Militar']::text[], true)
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
VALUES (47, 'memorial-da-justica-de-pernambuco', 'Memorial da Justiça de Pernambuco', 'Edificação', 'Edifício Público', ST_SetSRID(ST_MakePoint(-34.870366, -8.054755), 4326), 'Instalado no edificio onde funcionou a Estação do Brum (estação inicial da Estrada de Ferro de Recife à Limoeiro da Great Western, o Memorial da Justiça de Pernambuco recebeu a permissão para uso do local em maio de 1997. Além da restauração, houve a necessidade de adaptar o imóvel para o seu novo uso e o projeto de restauração foi realizado pelos arquitetos Hélio Moreira e José Luiz da Mota Menezes, contando com o apoio do desenhista Ademilson Mendes da Silva, da arquiteta Luciana de Vasconcelos Menezes e do escultor Jobson Figueiredo na recuperação dos ferros e outros trabalhos com metais. O espaço preserva e expõe a memória institucional do Poder Judiciário pernambucano, com um acervo que reúne processos históricos notáveis como o Processo Criminal de Virgolino Ferreira da Silva, o Lampião, além de mobiliário de época, vestimentas togadas e documentos textuais que servem como fonte primária indispensável para compreender a evolução social, juridica e politica da região.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#AntigaEstação', '#EstradaDeFerro', '#SéculoXIX']::text[], true)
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
VALUES (48, 'prefeitura-da-cidade-do-recife-palacio-capibaribe', 'Prefeitura da Cidade do Recife | Palácio Capibaribe', 'Edificação', 'Edificio Público', ST_SetSRID(ST_MakePoint(-34.872208, -8.05424), 4326), 'Situado no Cais do Apolo, o Edificio-Sede da Prefeitura da Cidade do Recife, Palácio Capibaribe Antônio Farias, é um marco da arquitetura moderna na paisagem central da cidade, foi projetado por Jorge Martins Junior e inaugurado na década de 1970. Construido na segunda metade do século XX, o prédio rompe com a estética eclética e colonial dos arredores, adotando linhas retas, pilotis e grandes vedações em vidro que se voltam para o Rio Capibaribe. Inicialmente, o edificio chamava-se apenas "Palácio Capibaribe", mas posteriormente, passou a incorporar "António Farias" ao seu nome, em homenagem ao Prefeito da Cidade entre os anos de 1975 e 1979.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#CaisDoApolo', '#Arquitetura Moderna']::text[], true)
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
VALUES (49, 'praca-do-arsenal-praca-arthur-oscar', 'Praça do Arsenal | Praça Arthur Oscar', 'Praça', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.871298, -8.061026), 4326), 'Batizada formalmente como Praça Arthur Oscar, é popularmente conhecida como Praça do Arsenal, devido ao antigo Arsenal da Marinha, complexo militar que funcionava em suas cercanias. Reformulada na década de 1970 sob a influência do paisagismo moderno, a praça converteu-se no coração cultural e de sociabilidade do Recife Antigo. É rodeada por casarios históricos restaurados, próxima a equipamentos culturais (como o Paço do Frevo e a Torre Malakoff), configurando-se como um dos principais palcos de manifestacões carnavalescas e das festividades urbanas.', NULL, ARRAY['#Praça', '#RecifeAntigo', '#Torre Malakoff', '#EixoTuristico']::text[], true)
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
VALUES (50, 'caixa-cultural-recife', 'CAIXA Cultural Recife', 'Edificação', 'Centro Cultural', ST_SetSRID(ST_MakePoint(-34.871302, -8.062588), 4326), 'Ocupando um imponente edificio de linhas ecléticas construído no início do século XX na Praça Marco Zero, originalmente projetado para sediar o London & River Plate Bank em 1912, foi adquirido pela Bolsa de Valores de Pernambuco e da Paraiba em 1977, sendo a sua sede até o ano de 2016. A CAIXA Cultural Recife é um exemplo de reconversão funcional do patrimônio edificado, em 2016 quando o espaço foi comprado pela CAIXA, estabeleceu em uma localização estratégica um dinâmico centro cultural equipado com galerias de arte, teatro, salas de oficinas e espaços expositivos que promovem a difusão da cultura nacional e local.', NULL, ARRAY['#Edificação', '#RecifeAntigo', '#MarcoZero', '#EstiloEclético', '#SéculoXX']::text[], true)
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
VALUES (51, 'palacio-do-comercio-de-pernambuco', 'Palácio do Comércio de Pernambuco', 'Edificação', NULL, ST_SetSRID(ST_MakePoint(-34.871423, -8.062774), 4326), 'Sede da Associação Comercial de Pernambuco (ACP), o Palácio do Comércio está localizado estrategicamente de frente para a Praça Marco Zero. Inaugurado na década de 1910, o edificio é uma das joias do ecletismo arquitetônico recifense, com forte inspiração neoclássica francesa. Sua fachada imponente, adornada com esculturas alegóricas que remetem ao comércio e à navegação, relaciona-se com um período de grande opulência e de imposição da força política da burguesia mercantil recifense no período de remodelação e modernização do porto da cidade.', NULL, ARRAY[]::text[], true)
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
VALUES (52, 'parque-de-esculturas-francisco-brennand', 'Parque de Esculturas Francisco Brennand', 'Parque', 'Espaço Público', ST_SetSRID(ST_MakePoint(-34.869158, -8.063928), 4326), 'Construído no ano 2000 em comemoração aos 500 anos do descobrimento do Brasil, o Parque de Esculturas está fixado sobre o recife de arenito natural que protege o porto e dá nome à cidade, posicionando-se exatamente em frente à Praça do Marco Zero. O espaço funciona como um verdadeiro museu a céu aberto dedicado à obra do artista pernambucano Francisco Brennand. O conjunto reúne dezenas de peças cerâmicas e de bronze que dialogam com a mitologia, a fauna e os primórdios da civilização, tendo como ápice visual a monumental Torre de Cristal: uma coluna de argila de 32 metros de altura inspirada em uma flor brennandiana, que demarca a linha do horizonte marinho do Recife.', 'Acesso principal realizado por meio de travessia em pequenos barcos no Marco Zero ou pelo Bairro de Brasília Teimosa.', ARRAY['#Parque', '#RecifeAntigo', '#Francisco Brennand', '#EixoTuristico']::text[], true)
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
VALUES (53, 'museu-franciscano-de-arte-sacra', 'Museu Franciscano de Arte Sacra', NULL, 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877243, -8.062343), 4326), 'O edifício é um anexo da histórica Capela Dourada, situada no complexo de edificios da Ordem Terceira de São Francisco (bairro de Santo Antônio), o Museu Franciscano de Arte Sacra guarda uma das coleções mais ricas de imaginária (conjunto de estátuas e figuras sacras) e arte litúrgica do Nordeste brasileiro. O acervo é composto por esculturas em madeira policromada, peças de prataria, vestes litúrgicas bordadas a ouro e mobiliário jacobino dos séculos XVII, XVIII e XIX. O espaço oferece um panorama profundo da estética barroca e rococó e do papel das ordens religiosas na formação cultural pernambucana.', NULL, ARRAY['#Museu', '#Santo Antônio', '#ArteSacra', '#Imaginária', '#Rococó']::text[], true)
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
VALUES (54, 'igreja-da-ordem-terceira-do-carmo', 'Igreja da Ordem Terceira do Carmo', NULL, 'Recife Sagrado', ST_SetSRID(ST_MakePoint(-34.877178, -8.06255), 4326), 'Localizada no pátio de mesmo nome, no bairro de Santo Antônio, a Igreja da Ordem Terceira do Carmo começou a ser erguida no final do século XVII e foi concluida no século XVIII. Destaca-se na paisagem urbana por sua imponente fachada barroca e seu interior ricamente decorado com talha dourada e painéis de azulejos portugueses que narram a vida dos santos carmelitas. O templo compõe, junto Basilica do Carmo, um dos conjuntos arquitetônicos religiosos mais expressivos do Recife, testemunhando o apogeu da arte sacra colonial e a forte presença das ordens terceiras na vida civil da época.', NULL, ARRAY['#Templo', '#SantoAntonio', '#PátioDoCarmo', '#Barroco', '#AzulejosPortugueses', '#SéculoXVIII']::text[], true)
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
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'unq_poi_imagem_ordem'
    ) THEN
        ALTER TABLE poi_imagens ADD CONSTRAINT unq_poi_imagem_ordem UNIQUE (poi_id, ordem);
    END IF;
END $$;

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
(1, 'origens', 'Origens do Recife', '#d32f2f', 'history', 1),
(2, 'poesia', 'Circuito da Poesia', '#0277bd', 'menu_book', 2),
(3, 'sagrado', 'Recife Sagrado', '#0284c7', 'church', 3)
ON CONFLICT (id) DO NOTHING;

-- 4. MAPEAMENTO DOS PONTOS DE CADA ROTEIRO
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 1, 1) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 3, 2) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (1, 4, 3) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 11, 1) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 12, 2) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 13, 3) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 24, 4) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 29, 5) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 30, 6) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 31, 7) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 32, 8) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 33, 9) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 34, 10) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 35, 11) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 36, 12) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 37, 13) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 38, 14) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 39, 15) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 40, 16) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (2, 41, 17) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 4, 1) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 8, 2) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 9, 3) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 18, 4) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 53, 5) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 23, 6) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 26, 7) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 27, 8) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 20, 9) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 54, 10) ON CONFLICT DO NOTHING;
INSERT INTO roteiro_pois (roteiro_id, poi_id, ordem) VALUES (3, 21, 11) ON CONFLICT DO NOTHING;

-- 5. ATUALIZAÇÃO DAS SEQUÊNCIAS DO POSTGRESQL
SELECT setval('pois_id_seq', (SELECT COALESCE(MAX(id), 1) FROM pois));
SELECT setval('roteiros_id_seq', (SELECT COALESCE(MAX(id), 1) FROM roteiros));
SELECT setval('poi_imagens_id_seq', (SELECT COALESCE(MAX(id), 1) FROM poi_imagens));

COMMIT;
