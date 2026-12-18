---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step done">Importação</span> <span class="arrow">→</span> <span class="step done">Ponderações</span> <span class="arrow">→</span> <span class="step current">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Construir o conjunto de indicadores

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~30 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ Existe pelo menos um ponto temporal (ronda do inquérito)
- ☐ Os seus dados estão importados
- ☐ A sua conta pode configurar os dados
- ☐ Opcional: o ficheiro de indicadores do seu país, em Excel

<p class="sb-label">Porque é importante</p>

O ficheiro do inquérito contém respostas, uma coluna por pergunta. Um indicador transforma essas respostas numa medida para cada unidade sanitária, como "fonte de água melhorada disponível". A plataforma só mostra resultados para os indicadores deste conjunto. Um indicador errado ou em falta dá um resultado errado ou em falta.

</aside>
<div class="p1-main">

## O que vai fazer

Abrir a página dos indicadores HFA, carregar um conjunto inicial, ler as colunas **Estado** e **Consistente**, encontrar os indicadores que falham e procurar perguntas do inquérito que nenhum indicador usa ainda.

<h2 class="step-h"><span class="step-n">1</span><span>Abrir a página dos indicadores</span></h2>

Vá a **Dados** e, em **HFA**, clique em **Indicadores**. A página **INDICADORES HFA** tem quatro separadores:

- **Indicadores**: a lista com que vai trabalhar.
- **Categorias**: os títulos que agrupam os indicadores, como financiamento ou recursos humanos, com as suas subcategorias.
- **Categorias de serviço**: um segundo agrupamento por serviço de saúde, como saúde materna. Um indicador pode pertencer a várias.
- **Grupos de variantes**: listas de itens usadas para desagregar um indicador, como as estratégias de vacinação.

Se ainda não existir nenhum ponto temporal, **Transferir**, **Importar indicadores predefinidos** e os itens do menu **⋮** aparecem a cinzento. Adicione primeiro um ponto temporal (folheto *Adicionar uma ronda do inquérito*).

<div class="screenshot-placeholder">
Captura de ecrã: página INDICADORES HFA, separador Indicadores, lista vazia com Adicionar, Importar indicadores predefinidos, Transferir e o menu ⋮ (PT) → resources/screenshots/hfa_v2_pt/30_indicators_page_empty.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Carregar um conjunto inicial</span></h2>

Raramente se começa com uma lista vazia. Há duas formas de carregar vários indicadores de uma vez.

- **Importar indicadores predefinidos** carrega o conjunto FASTR padrão, cerca de 475 indicadores escritos para o questionário padrão. Use-o quando o seu inquérito segue de perto o questionário padrão.
- **⋮ → Importar Excel** carrega um ficheiro do país: um livro Excel preparado para o seu inquérito, por exemplo pela equipa de análise.

As duas opções pedem-lhe que escolha **Adicionar aos existentes**, que só acrescenta os indicadores que ainda não existem, ou **Substituir todos os existentes**, que elimina primeiro o conjunto atual. Para substituir, tem de escrever a frase indicada antes de **Importar** funcionar. Clique primeiro em **Transferir** para guardar uma cópia do conjunto atual. Os gráficos já criados com os indicadores antigos podem deixar de funcionar depois de uma substituição. <!-- TO CONFIRM: whether a replace with the same indicator ids keeps existing visualizations working, or always breaks them -->

Quando um ficheiro Excel tem uma só coluna de código e o inquérito tem várias rondas, a importação mostra um passo de pontos temporais. Escolha **Aplicar a todos os N pontos temporais** (N é o número de rondas) para dar o mesmo código a todas as rondas. Caso contrário, associe cada coluna do ficheiro a uma ronda.

<div class="screenshot-placeholder">
Captura de ecrã: Importar Excel, passo de pontos temporais com uma coluna de código e a opção Aplicar a todos os pontos temporais (PT) → resources/screenshots/hfa_v2_pt/31_import_excel_apply_all.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Ler as colunas Estado e Consistente</span></h2>

A plataforma verifica o código de cada indicador contra as variáveis do inquérito de cada ronda. Duas colunas dão o resultado.

**Estado** conta as rondas, por exemplo "2 pronto, 1 erro". Um traço significa que o indicador não tem código em nenhuma ronda.

- **erro**: o código não pode ser lido (falta um parêntese, uma palavra está mal escrita), ou refere uma variável que não existe nessa ronda. Uma variável escrita com maiúsculas ou minúsculas trocadas também conta como inexistente.
- **tipo incoerente**: o resultado não corresponde ao **Tipo** do indicador. Um indicador de sim/não cujo código dá um número, ou um indicador numérico cujo código dá sim/não.
- **pronto**: não foi encontrado nenhum problema.

**Consistente** mostra **Não** quando o código difere entre rondas. Isso está certo quando a pergunta mudou entre rondas, e é um erro nos outros casos.

Clique no ícone de filtro no cabeçalho de uma coluna para mostrar só os indicadores com erros, ou só os inconsistentes.

<div class="screenshot-placeholder">
Captura de ecrã: separador Indicadores depois de importar o conjunto predefinido, coluna Estado com as contagens de pronto, tipo incoerente e erro, e a coluna Consistente (PT) → resources/screenshots/hfa_v2_pt/32_status_consistent_columns.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Corrigir ou eliminar os indicadores que falham em todas as rondas</span></h2>

Um indicador com erros em todas as rondas e nenhum "pronto" falha em todo o lado. A causa habitual é uma pergunta que o seu país fez de outra forma.

**Exemplo.** No questionário padrão, a pergunta sobre onde a unidade sanitária obtém os medicamentos, `sh_03`, é de escolha múltipla. Cada resposta torna-se uma variável própria: `sh_03_c`, `sh_03_d`, e assim por diante. Seis indicadores predefinidos usam-nas. Num país onde `sh_03` foi feita como pergunta de texto, essas variáveis não existem, porque as respostas de texto não entram na plataforma. Os seis indicadores falham em todas as rondas.

Para cada indicador que falha em todas as rondas, decida:

- **Corrigi-lo** se o seu inquérito tiver a mesma informação com outro nome. Abra-o e altere o código (folheto seguinte).
- **Eliminá-lo** se o seu inquérito não tiver a informação. Abra-o e clique em **Eliminar**.

A plataforma ainda não assinala sozinha os indicadores que "falham em todas as rondas". Ordene ou filtre a coluna **Estado** pelos erros e leia as contagens. <!-- TO CONFIRM: whether the default workbook has been corrected for sh_03 and similar text questions -->

<h2 class="step-h"><span class="step-n">5</span><span>Verificar as variáveis não utilizadas</span></h2>

Clique em **⋮ → Verificar variáveis não utilizadas**. A janela mostra as variáveis do inquérito que nenhum indicador usa, ronda a ronda. Cada uma é uma pergunta que merece um indicador, ou algo a deixar de fora: dados da entrevista, datas, nomes, posição GPS, consentimento e texto de "outro, especifique".

**Adicionar**, ao lado de uma variável, abre um formulário para um novo indicador, com o texto da pergunta já preenchido como etiqueta. Escolha a categoria, o tipo e a agregação, e guarde. O novo indicador ainda não tem código: clique na sua linha na lista e escreva o código (folheto seguinte).

<div class="screenshot-placeholder">
Captura de ecrã: janela Verificar variáveis não utilizadas, variáveis agrupadas por ponto temporal com um botão Adicionar em cada linha (PT) → resources/screenshots/hfa_v2_pt/33_unused_variables.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Manter o conjunto em ordem</span></h2>

Enquanto não ordenar por uma coluna, a lista mostra a ordem do conjunto: a ordem em que a análise lê os indicadores e em que eles aparecem nos resultados. Um novo indicador fica no fim. Não há nenhum botão para mudar os indicadores de posição. Para alterar a ordem, peça ao assistente de IA no chat, por exemplo "junta os indicadores de cada categoria, pela ordem do separador Categorias". O folheto sobre a revisão com a IA trata deste assunto.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ponto de verificação

Consegue:

- Dizer o nome dos quatro separadores da página dos indicadores HFA
- Dizer quando usar **Importar indicadores predefinidos** e quando usar **Importar Excel**
- Explicar um erro e um tipo incoerente na coluna **Estado**
- Encontrar os indicadores que falham em todas as rondas e as variáveis não utilizadas

## O que pode correr mal

- **Os botões de importação estão a cinzento.** Não existe nenhum ponto temporal. Adicione um primeiro.
- **Todos os indicadores mostram erros.** Os nomes das variáveis no seu ficheiro diferem do questionário padrão. Pergunte se existe um ficheiro do país antes de os corrigir um a um.
- **Depois de uma importação, só uma ronda tem código.** O passo de pontos temporais associou a coluna de código a uma só ronda. Volte a importar com **Aplicar a todos os N pontos temporais**.

## A seguir

**Escrever e verificar o código dos indicadores**: abrir um indicador e ler, corrigir ou escrever o seu código.
