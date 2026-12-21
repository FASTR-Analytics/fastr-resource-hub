---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explorar</span> <span class="arrow">→</span> <span class="step done">Gráficos e tabelas</span> <span class="arrow">→</span> <span class="step current">Ler com cuidado</span></div>

# Ler os resultados HFA com cuidado

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ Tem uma tabela HFA aberta, em Explorar ou como visualização (fichas anteriores)
- ☐ Caneta e papel para a lista de verificação no fim

<p class="sb-label">Porque é importante</p>

Um número HFA parece simples: "62% das unidades sanitárias têm uma fonte de água melhorada". Por detrás dele há escolhas: que unidades contam, como são ponderadas e de que ronda vem realmente o valor. Verifique estes pontos antes de apresentar um número, para que o público o leia da forma que o inquérito permite.

</aside>
<div class="p1-main">

## O que vai fazer

Fazer sete verificações numa tabela HFA e preencher a lista de verificação no fim para o número que pensa apresentar.

<h2 class="step-h"><span class="step-n">1</span><span>Saber o que é o número</span></h2>

Cada indicador HFA tem um **tipo** e uma **agregação**, e os dois juntos decidem o que significa o seu valor:

| Tipo | Agregação | O valor é |
|---|---|---|
| Sim/não | Média | % de unidades em que a condição se verifica (o caso mais comum) |
| Sim/não | Total | Número de unidades em que se verifica |
| Número | Média | Média por unidade, por exemplo o número médio de enfermeiros |
| Número | Total | Soma de todas as unidades |

Um indicador sim/não só conta as unidades que o seu filtro mantém. "Veículo com combustível e motorista" pode ser contado entre as unidades que têm veículo, e não entre todas as unidades. Leia a etiqueta longa do indicador: deve dizê-lo.

Para ver o tipo, a agregação e o filtro de um indicador, abra **Dados** › **Indicadores** em HFA (é preciso a permissão **Ver os dados**), ou pergunte ao assistente de IA.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Verificar se os resultados são ponderados</span></h2>

As **ponderações de amostragem** corrigem o facto de as unidades terem sido sorteadas com probabilidades diferentes, por exemplo quando se sortearam mais hospitais do que a sua proporção no país justificaria. Os resultados ponderados representam todas as unidades do país; os resultados não ponderados representam as unidades inquiridas.

As ponderações só são usadas quando a opção do módulo HFA **Utilizar ponderações da amostra para os cálculos** está ativada. **Por predefinição, está desativada.** Para verificar um pacote, abra **Resultados**, clique no pacote, escolha o separador **HFA** e o módulo HFA, e leia **Definições**. A opção altera-se em **Predefinições dos módulos** e só tem efeito no próximo pacote gerado. <!-- TO CONFIRM: the setting may be removed soon, with weights used automatically whenever a round has them; update this step if so -->

<div class="screenshot-placeholder">
Captura de ecrã: o separador HFA de um pacote de resultados com o módulo HFA escolhido e Definições aberto, a mostrar Utilizar ponderações da amostra para os cálculos (PT) → resources/screenshots/hfa_v2_pt/80_package_hfa_settings.png
</div>

Mais três pontos a saber:

- Com a opção ativada, uma unidade sem ponderação conta com uma ponderação de 1. Uma ronda sem ponderações importadas fica, portanto, sem ponderação.
- Os totais ponderados são estimativas para todas as unidades, por isso não são números inteiros.
- Ponderações pensadas para estimativas nacionais ou regionais podem dar resultados pouco fiáveis para zonas pequenas, como os distritos.

<h2 class="step-h"><span class="step-n">3</span><span>Ver o tamanho da amostra</span></h2>

Ative **Mostrar tamanhos de amostra nos cabeçalhos das colunas** (no separador **Apresentação**). Uma coluna com poucas unidades, como um distrito ou um tipo de unidade, dá um valor frágil: uma ou duas unidades a mais ou a menos podem mudá-lo muito. Diga-o, ou mostre um nível de zona mais alto. <!-- TO CONFIRM: a minimum number of facilities below which the analysis team advises not to show a value (many survey programs use 25) -->

Cada indicador tem também o seu próprio número de unidades: o filtro, as respostas em branco e as respostas "não sabe" reduzem-no. O cabeçalho mostra o número da coluna, não o de cada indicador. <!-- TO CONFIRM: what the header n counts -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Separar os valores medidos dos transportados</span></h2>

Com os valores transportados, uma ronda em que um indicador não foi medido mostra uma cópia da ronda medida mais próxima (a anterior, ou a seguinte se a lacuna estiver no início). Esses valores **não são dados novos**:

- Uma linha plana entre duas rondas pode só querer dizer que a pergunta não foi feita entretanto.
- A variação entre uma ronda transportada e a ronda de onde foi copiada é zero por construção. Não a apresente como "estável".
- As tabelas e os gráficos ainda não assinalam os valores transportados. Acrescente uma nota de rodapé (ver *Criar um gráfico ou uma tabela HFA*, passo 8).

Para encontrar os valores transportados, compare em Explorar a mesma tabela com **Valores** em **Observados** e em **Com valores transportados**. Qualquer célula vazia em **Observados** foi transportada.

<div class="screenshot-placeholder">
Captura de ecrã: a mesma tabela de Explorar em Observados e em Com valores transportados, lado a lado, com as células transportadas assinaladas (PT) → resources/screenshots/hfa_v2_pt/81_observed_vs_carried.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Usar as taxas de "não sabe" e de valores em falta para verificar a qualidade</span></h2>

Abra **Taxas de « não sabe » e de valores em falta** em Explorar para os indicadores que pensa mostrar.

- **Não sabe**: normalmente bem abaixo de 10%. Uma taxa mais alta indica uma pergunta a que os inquiridos não conseguiram responder com segurança. Por predefinição, o módulo HFA trata uma resposta "não sabe" como valor em falta, por isso essas unidades saem do indicador.
- **Em falta**: acima de 20% sugere um problema nos saltos do formulário ou no trabalho de campo. Se as unidades sem resposta forem diferentes das outras, por exemplo se as unidades pequenas saltaram a pergunta mais vezes, o indicador fica enviesado.

Uma taxa pertence ao indicador, não à pergunta: uma pergunta sem resposta faz subir a taxa de todos os indicadores que a usam. Uma resposta "não se aplica" conta atualmente como "não", a menos que o filtro do indicador deixe essas unidades de fora. <!-- TO CONFIRM: analysis team's decision on whether "not applicable" should count as "no" or leave the facility out of the denominator -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Comparar rondas com cuidado</span></h2>

Cada ronda é uma fotografia tirada num momento diferente, muitas vezes com uma amostra de unidades diferente e às vezes com outro questionário. Antes de dizer que um indicador "subiu":

- Confirme que a pergunta era a mesma nas duas rondas: a mesma redação, as mesmas opções de resposta. A plataforma ainda não deteta mudanças no questionário. Em **Dados** › **Indicadores**, a coluna **Consistente** mostra quando o código de um indicador difere entre rondas, o que muitas vezes quer dizer que a pergunta mudou.
- Confirme que as unidades foram sorteadas da mesma forma e que as duas rondas são ponderadas (ou ambas não ponderadas).
- Confirme que nenhum dos valores é transportado (passo 4).

Prefira "era 54% na ronda 1 e 61% na ronda 3" a "subiu 7 pontos", e mostre as rondas como barras separadas em vez de uma linha contínua.

<h2 class="step-h"><span class="step-n">7</span><span>Saber o que a plataforma ainda não lhe diz</span></h2>

- **Não há intervalos de confiança nem testes de significância.** A plataforma dá apenas uma estimativa pontual, sem margem de erro, por isso não pode dizer se uma diferença entre rondas ou zonas se pode explicar pelo acaso. A coluna do estrato no ficheiro de ponderações é guardada, mas ainda não é usada. Para testar uma diferença, transfira os dados (**Transferir** › **Dados do ficheiro de resultados**) e fale com o estatístico do inquérito. Até lá, escreva "diferença observada", não "significativa".
- **Não há ligação entre as unidades HFA e as do HMIS.** A lista de unidades HFA é separada da do sistema de informação sanitária (HMIS), por isso não pode pôr os resultados HFA de uma unidade ao lado dos seus dados de rotina. Compare apenas ao nível da zona, e diga que as unidades podem não ser as mesmas.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Antes de apresentar um número HFA

Preencha para o número que pensa mostrar:

| Verificação | A sua resposta |
|---|---|
| Qual é o valor: % de unidades, número, média ou total? | |
| Entre que unidades (o filtro do indicador)? | |
| Ponderado ou não ponderado? | |
| Menor número de unidades numa coluna | |
| Há valores transportados? Nota de rodapé acrescentada? | |
| Taxa de "não sabe" mais alta / taxa de valores em falta mais alta | |
| A mesma pergunta em todas as rondas comparadas? | |

## Ponto de verificação

É capaz de:

- Dizer se um valor é uma % de unidades, uma contagem, uma média ou um total
- Descobrir se um pacote usou ponderações de amostragem
- Identificar os valores transportados e acrescentar-lhes uma nota de rodapé
- Ler as taxas de "não sabe" e de valores em falta como verificação dos dados
- Explicar porque uma diferença entre rondas se descreve como "observada" e não "significativa"

## A seguir

Use a lista de verificação com a sua equipa nas tabelas que pensa pôr num relatório. As *Perguntas frequentes HFA* respondem às perguntas que os analistas fazem mais vezes sobre ficheiros, rondas, indicadores e resultados.
