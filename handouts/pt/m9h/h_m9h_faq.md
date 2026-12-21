---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Perguntas frequentes HFA

<p class="meta-line"><strong>Referência</strong> · <strong>HFA na plataforma</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">O que é esta ficha</p>

Respostas curtas às perguntas que os analistas HFA fazem mais vezes quando configuram um inquérito na plataforma e leem os seus resultados. Cada resposta termina com a ficha que dá os passos.

<p class="sb-label">As fichas</p>

01 Antes de começar: preparar os ficheiros do inquérito
02 Configurar o HFA
03 Adicionar uma ronda do inquérito
04 Importar uma ronda do inquérito
05 Adicionar ponderações de amostragem
06 Construir o conjunto de indicadores
07 Escrever e verificar o código dos indicadores
08 Rever os indicadores com o assistente de IA
09 Gerar os resultados HFA
10 Explorar os resultados HFA
11 Criar um gráfico ou uma tabela HFA
12 Ler os resultados HFA com cuidado

</aside>
<div class="p1-main">

## Configuração e mapas

**A ordem da configuração importa?**
Sim, em parte. Defina primeiro a **Configuração**, porque o número de níveis de zonas administrativas não pode ser alterado depois de existirem unidades HFA. Depois acrescente a ronda do inquérito, importe os seus dados e só então importe as ponderações (uma ponderação para uma unidade que ainda não está na lista é ignorada) e construa os indicadores (as ferramentas dos indicadores ficam a cinzento até existir uma ronda, e o código é verificado contra as variáveis dessa ronda). Carregue os mapas depois da primeira importação, porque as zonas vêm das unidades, e gere um pacote de resultados no fim.
Ver: *02 Configurar o HFA*

**O nível administrativo 0 é obrigatório para os mapas? De onde devem vir os ficheiros de mapas quando não há DHIS2?**
Não. Na plataforma, o primeiro nível de zona administrativa é o próprio país, e só carrega um ficheiro de limites para cada nível que quer cartografar, como a província ou o distrito. Sem DHIS2, peça à unidade de cartografia ou de SIG do ministério os seus ficheiros de limites oficiais, ou use limites públicos como os do Humanitarian Data Exchange ou do geoBoundaries, guardados em GeoJSON. Os nomes das zonas no ficheiro são depois associados às zonas das suas unidades.
<!-- TO CONFIRM: recommended source for boundary files when there is no DHIS2, and whether the FASTR team can supply them -->
Ver: *02 Configurar o HFA*

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ficheiros e importação

**É preciso fazer alguma coisa ao conjunto de dados ODK entre a recolha e o carregamento?**
Muito pouco. Exporte uma linha por unidade para a ronda, com uma coluna de identificador da unidade, e mantenha os nomes das colunas iguais aos nomes das perguntas do questionário (os prefixos de grupo do ODK não são problema). Mude o nome de qualquer pergunta cujo nome a plataforma reserva, e garanta que não há duas colunas a apontar para a mesma pergunta. As linhas duplicadas, as entrevistas de teste e as correções do tipo de unidade podem ser tratadas na própria importação.
<!-- TO CONFIRM: whether the analysis team wants any other cleaning before upload, for example recoding "Other" answers -->
Ver: *01 Antes de começar: preparar os ficheiros do inquérito*

**O XLSForm é necessário no passo das unidades?**
Não. Onde o passo das unidades o pede, é opcional e está indicado como tal. O questionário XLSForm é obrigatório para os dados propriamente ditos, no primeiro passo de cada importação, porque dá à plataforma as perguntas e as etiquetas das respostas.
<!-- TO CONFIRM: which screen "the facility step" refers to -->
Ver: *04 Importar uma ronda do inquérito*

**Os identificadores das unidades no conjunto de dados têm de corresponder a um ficheiro da amostra? Pode carregar-se o conjunto de dados como ficheiro da amostra?**
Não há um ficheiro separado de unidades ou da amostra para carregar. Cada importação de dados cria e atualiza a lista de unidades HFA a partir do próprio ficheiro do inquérito, por isso os identificadores do seu conjunto de dados são a lista. Use os mesmos identificadores de unidade em todas as rondas, para que a plataforma reconheça uma unidade que já conhece.
Ver: *04 Importar uma ronda do inquérito*

**O carregamento das unidades HFA é tarefa da equipa do HMIS?**
Não. A lista de unidades HFA é separada da lista de unidades do sistema de informação sanitária (HMIS), e as duas não estão ligadas. A equipa HFA constrói e mantém a sua própria lista através das suas importações de dados.
Ver: *04 Importar uma ronda do inquérito*

**No separador Dados, cada linha é uma variável numa ronda?**
Sim. Cada linha é uma variável do inquérito numa ronda. Uma pergunta feita em três rondas tem, portanto, três linhas.
Ver: *04 Importar uma ronda do inquérito*

**Quando é preciso um filtro de linhas num conjunto de dados limpo?**
Num ficheiro verdadeiramente limpo, nunca. Use-o quando o ficheiro tem linhas que não devem contar para esta ronda, como entrevistas de teste, entrevistas recusadas ou incompletas, ou unidades de outra ronda ou de fora da amostra. Uma linha que não cumpre alguma condição é deixada de fora antes da verificação dos duplicados.
<!-- TO CONFIRM: the analysis team's standard rule for incomplete or refused interviews -->
Ver: *04 Importar uma ronda do inquérito*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

**Como se trata um tipo de unidade "Outro" quando o ficheiro tem uma coluna "outro, especifique"?**
No passo **Alterações** da importação, em **Reatribuir valores**, acrescente a coluna "outro, especifique" como coluna de apoio ao lado da tabela. Vê então o que cada unidade escreveu e pode atribuí-la ao tipo certo, ou a um tipo novo.
Ver: *04 Importar uma ronda do inquérito*

**Como se acrescentam outros atributos das unidades, como etiquetas de tipo?**
Associe a coluna como coluna personalizada no passo **Estabelecimentos** da importação e dê-lhe uma etiqueta. A importação ativa essa coluna na configuração HFA por si.
Ver: *04 Importar uma ronda do inquérito*

**À medida que se acrescentam rondas, "Adicionar novos estabelecimentos e atualizar os existentes" é o modo de importação habitual?**
Essa escolha pertence à importação de unidades do HMIS. A importação HFA não tem modo para escolher: acrescenta as unidades que são novas na ronda e, no passo **Alterações**, decide se mantém ou aceita cada alteração a uma unidade existente. As unidades que não aparecem no ficheiro da nova ronda continuam na lista, e a importação substitui apenas os dados dessa ronda.
<!-- TO CONFIRM: that facilities absent from a later round's file are kept, not removed -->
Ver: *04 Importar uma ronda do inquérito*

## Rondas e ponderações

**Que mês e ano recebe um ponto temporal quando uma ronda se estende por vários meses?**
Por agora, uma ronda tem um só mês e ano. Use o mês em que terminou o trabalho de campo e ponha o período completo na etiqueta, por exemplo "Ronda 2 (mar.–mai. 2025)". Ainda não é possível dar a uma ronda um mês de início e um mês de fim.
<!-- TO CONFIRM: end month as the team's convention -->
Ver: *03 Adicionar uma ronda do inquérito*

**As ponderações precisam de um carregamento separado quando são uma coluna do conjunto de dados?**
Sim. A importação de dados não lê as ponderações. Em **Pesos de amostragem**, escolha o mesmo ficheiro de dados e associe as colunas do identificador da unidade e da ponderação, uma ronda de cada vez. Depois ative **Utilizar ponderações da amostra para os cálculos** antes de gerar os resultados.
Ver: *05 Adicionar ponderações de amostragem*

**É melhor um questionário para as rondas 1 a 4, ou um por ronda? Um indicador pode ficar de fora de algumas rondas?**
Carregue com cada ronda o questionário usado nessa ronda; se o mesmo formulário serviu várias rondas, use o mesmo ficheiro de cada vez. O código dos indicadores define-se ronda a ronda, por isso um indicador pode não ter código numa ronda em que a pergunta não foi feita.
Ver: *04 Importar uma ronda do inquérito* e *07 Escrever e verificar o código dos indicadores*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Indicadores

**Como se configuram variáveis categóricas, como o tipo de unidade ou a região, como indicadores? Um indicador por função sinalizadora EmONC é a abordagem certa?**
O tipo de unidade e a região não são indicadores: são colunas das unidades, usadas para dividir os resultados (o tipo de unidade precisa de **Tipos de estabelecimentos de saúde** ativo na configuração). Para uma pergunta de escolha única, crie um indicador sim/não por cada resposta que quer apresentar, como `q == 2`; cada opção de uma pergunta de escolha múltipla já é uma variável própria. Um indicador sim/não por função sinalizadora EmONC, como uma família, é a abordagem certa, com um índice "todas as funções sinalizadoras" construído a partir deles, se necessário.
<!-- TO CONFIRM: the analysis team's standard for EmONC signal functions and the index -->
Ver: *06 Construir o conjunto de indicadores* e *07 Escrever e verificar o código dos indicadores*

**Uma importação de indicadores aplica o código a todos os pontos temporais?**
Sim, se o pedir. Quando o ficheiro Excel tem uma só coluna de código e tem várias rondas, escolha **Aplicar a todos os N pontos temporais** no passo dos pontos temporais.
Ver: *06 Construir o conjunto de indicadores*

**O que quer dizer `== 1` no código, e é necessário?**
`== 1` quer dizer "o código da resposta é 1", que normalmente é "sim". É necessário: um indicador sim/não tem de dar sim ou não, e sem a comparação dá o número em bruto. Teste sempre o código do "sim"; nunca escreva `!= 2` ("não é 2, o código do não"), que deixa o "não sabe" contar como sim.
Ver: *07 Escrever e verificar o código dos indicadores*

**Porque é que alguns indicadores predefinidos referem duas variáveis para uma pergunta, por exemplo `chal_02_a==1 & chal_01_a==1`?**
A primeira variável é normalmente uma pergunta de seguimento, feita só quando a segunda, a pergunta de triagem, teve a resposta "sim". Juntá-las conta uma unidade como "sim" só quando as duas se verificam, e como "não" quando a resposta de triagem foi "não". Se o indicador deve contar apenas entre as unidades que responderam "sim" à pergunta de triagem, a condição de triagem deve ir antes para o filtro.
<!-- TO CONFIRM: analysis team's intent for these default indicators (all facilities, or only among those reporting the challenge) -->
Ver: *07 Escrever e verificar o código dos indicadores*

**Que casos são um tipo incoerente e quais são um erro na coluna Estado?**
Um erro é código que não pode ser lido (o editor mostra onde), ou um nome que não é nem uma variável dessa ronda nem outro indicador, incluindo uma variável escrita com as maiúsculas e minúsculas erradas. Um tipo incoerente é código cujo resultado não corresponde ao tipo do indicador, como um número num indicador sim/não. O código que difere entre rondas aparece na coluna separada **Consistente**.
Ver: *06 Construir o conjunto de indicadores* e *07 Escrever e verificar o código dos indicadores*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Resultados

**Porque faltam os resultados das rondas 3 e 4 numa figura?**
Um indicador sem código para uma ronda não tem valor observado nessa ronda; só é preenchido nos resultados com valores transportados. E quando **Parar o script se algum indicador falhar** está desativada (a predefinição), um indicador cujo código refere uma variável desconhecida é ignorado por completo. Verifique o código e o **Estado** do indicador nessas rondas e depois gere um novo pacote. O estado de verificação não afeta os resultados.
Ver: *09 Gerar os resultados HFA* e *12 Ler os resultados HFA com cuidado*

**Onde está a desagregação por tipo de unidade para as figuras?**
Ative **Tipos de estabelecimentos de saúde** na configuração HFA, ou associe a coluna do tipo na importação, e depois gere um novo pacote de resultados. A divisão por tipo de unidade aparece então no editor de visualizações.
Ver: *11 Criar um gráfico ou uma tabela HFA*
