# Aviso de Privacidade e Proteção de Dados

**Projeto:** Recife: Museu a Céu Aberto (MCA)  
**Curadoria e Encarregado pelo Tratamento de Dados (DPO):** Tales Pedrosa  
**Contato:** tales.pedrosa@gmail.com  
**Versão da aplicação documentada:** `museu-recife-v20`  
**Última atualização:** 27 de novembro de 2026

Este documento descreve, em conformidade com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018) e princípios de minimização de dados, quais informações são tratadas ao usar o aplicativo, com qual finalidade e como você pode controlá-las.

## 1. O que fica apenas no seu aparelho

Sem criar conta, o aplicativo funciona em modo local no seu navegador (`localStorage`):

- Carimbos de visita registrados no Passaporte Cultural (`recife_mca_passaporte`).
- Anotações pessoais de campo por ponto histórico (`recife_mca_nota_<id>`).
- Fila local de colaborações cidadãs digitadas sem internet (`recife_mca_colab_fila`), apagada automaticamente após envio ao servidor.
- Preferência de idioma (`pt`, `en`, `es`) e registro de dias ativos locais (`recife_mca_dias_ativos`) para funcionamento do app.

Se você optar por entrar com Google ou Magic Link por e-mail (via Supabase Auth), seus carimbos, notas e perfil sincronizam com sua conta no banco em nuvem para uso entre aparelhos.

## 2. Geolocalização e rotas a pé

Quando você autoriza o acesso à localização pelo botão "Ativar GPS" ou ao solicitar uma rota:

- As coordenadas são processadas na memória do navegador para centralizar o mapa, calcular a distância até o ponto selecionado, liberar o carimbo por proximidade (menor ou igual a 75 m) e traçar rotas a pé pelas vias públicas.
- Para desenhar caminhos seguindo as ruas, os pontos de origem e destino são consultados no serviço público de roteamento OSRM (`router.project-osrm.org`, perfil `foot`), com coordenadas arredondadas para `4` casas decimais (~11 m) e sem envio de nome, e-mail ou identificador pessoal.
- O aplicativo não grava nem envia histórico contínuo do seu trajeto de deslocamento.

## 3. Identificação automática de perfil e telemetria estatística

Para orientar a gestão pública cultural sobre o perfil de visitação sem exibir formulários manuais ao visitante:

- O aplicativo infere automaticamente a categoria aproximada do visitante (`morador`, `turista_nacional` ou `turista_internacional`) combinando sinais amplos de região geográfica (Região Metropolitana do Recife vs. demais áreas), recorrência local de dias ativos e idioma escolhido na interface.
- Contagens agregadas e anônimas de uso (visualizações de monumentos, reproduções de audiodescrição, carimbos no local, tempo de leitura e termos buscados sem resultado filtrados contra e-mails e sequências numéricas) são enviadas para a infraestrutura Supabase hospedada na região de São Paulo (`sa-east-1`).
- Você pode desativar completamente o envio e o registro local de telemetria a qualquer momento pela chave "Desativar telemetria estatística anônima" dentro do modal de Privacidade.
- Um identificador aleatório de sessão/dispositivo gerado localmente acompanha essas contagens apenas quando a telemetria está ativa, sem vínculo automático a nome civil, CPF ou endereço residencial.

## 4. Colaborações cidadãs enviadas pelo formulário

Quando você preenche o formulário "Colaborar" para sugerir correções históricas, memórias orais ou imagens:

- Os dados informados (nome ou apelido, e-mail opcional de retorno, categoria do relato, texto, URL opcional de anexo e ponto relacionado) são enviados por requisição direta para a tabela `colaboracoes_cidada` no Supabase.
- Apenas curadores autenticados têm acesso de leitura e moderação às colaborações enviadas.

## 5. Acesso ao painel de métricas e controle de permissões

- Dados analíticos segmentados por perfil de visitante e resultados de busca são restritos a contas com papel de `curador` no Supabase, mediante políticas de segurança em nível de linha (RLS) e views executadas com privilégios do usuário autenticado (`security_invoker`).
- Nenhuma informação é vendida, cedida a redes de publicidade ou cruzada com corretores de dados. Não utilizamos cookies publicitários nem rastreadores como Google Analytics.

## 6. Direitos do titular (LGPD, Art. 18)

A qualquer momento você pode:

- **Apagar registros locais:** abra "Perfil automático" no menu lateral e clique em "Apagar meus dados locais" para remover passaporte, anotações e identificadores salvos no navegador.
- **Revogar permissão de localização:** desative o GPS nas permissões do navegador ou sistema operacional.
- **Solicitar revisão ou exclusão em nuvem:** caso tenha enviado uma colaboração com identificação ou criado conta autenticada, entre em contato pelo e-mail `tales.pedrosa@gmail.com`.

Este aviso é atualizado sempre que houver alteração na coleta, armazenamento ou finalidade dos dados do aplicativo, em conjunto com o arquivo [README.md](README.md).
