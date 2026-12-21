---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explorar</span> <span class="arrow">→</span> <span class="step current">Gráficos e tabelas</span> <span class="arrow">→</span> <span class="step">Ler com cuidado</span></div>

# Criar um gráfico ou uma tabela HFA

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ Fez a ficha *Explorar os resultados HFA*
- ☐ Está na página **Produtos**, na sua própria pasta
- ☐ Sabe que categoria de indicadores quer mostrar

<p class="sb-label">Porque é importante</p>

Uma visualização guardada conserva a sua tabela ou o seu gráfico, com os filtros e as cores, para o poder reutilizar e copiar para uma apresentação ou um relatório. A maior parte dos resultados HFA mostra-se melhor numa tabela: indicadores em linhas, rondas do inquérito ou zonas em colunas.

</aside>
<div class="p1-main">

## O que vai fazer

Construir uma tabela de uma categoria de indicadores HFA por ronda do inquérito, mostrar os tamanhos de amostra, colori-la como mapa de calor, dividi-la por tipo de unidade sanitária e acrescentar uma nota quando há valores transportados.

<h2 class="step-h"><span class="step-n">1</span><span>Começar uma nova visualização</span></h2>

Na página **Produtos**, clique em **Novo** e depois em **Nova visualização**. Mantenha o pacote de resultados fixado e **Todos os dados** (ou escolha o seu próprio âmbito) e clique em **Seguinte**.

Numa apresentação ou num relatório, os botões de inserção oferecem **Nova visualização…**, que abre os mesmos passos a partir de **Inserir visualização**.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Escolher a métrica HFA</span></h2>

A janela **Inserir visualização** tem três passos: **Métrica**, **Predefinições** e **Configurar**. À esquerda, clique no módulo HFA, **Avaliação de unidades sanitárias**, listado na família HFA. <!-- TO CONFIRM: module label as shown in the Metric step --> As suas métricas são:

| Métrica | O que contém |
|---|---|
| **Indicadores HFA**, só valores observados | O valor de cada indicador em cada ronda, tal como foi medido |
| **Indicadores HFA**, com valores transportados | O mesmo, com as rondas vazias preenchidas a partir da ronda medida mais próxima |
| **Indicadores HFA por variante** | Indicadores divididos por item de variante, só valores observados ou com valores transportados |
| **Taxa de "Não sabe" HFA** | Proporção de unidades que responderam "não sabe" |
| **Taxa de dados em falta HFA** | Proporção de unidades sem resposta registada |

<!-- TO CONFIRM: how the two "HFA indicators" cards (and the two "HFA indicators by variant" cards) are told apart in the Metric step: "Observed only" and "With carry-forward" on the card? -->

Clique no primeiro cartão **Indicadores HFA** (só valores observados) e depois em **Seguinte**.


---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="screenshot-placeholder">
Captura de ecrã: a janela Inserir visualização, passo Métrica, com o módulo HFA escolhido à esquerda e os cartões das suas métricas (PT) → resources/screenshots/hfa_v2_pt/70_new_viz_hfa_metrics.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Escolher uma predefinição</span></h2>

Uma **predefinição** é uma forma já pronta de desenhar uma métrica, pré-visualizada com os seus dados. As predefinições HFA são:

- **Indicadores por momento temporal (por categoria de serviço)**: indicadores em linhas, rondas em colunas;
- **Indicadores por momento temporal, com valores transportados (por categoria de serviço)**: o mesmo, com os valores transportados;
- **Indicadores por item de variante (por categoria)** e a sua versão com valores transportados: indicadores em linhas, itens de variante em colunas, um grupo de colunas por ronda.

<!-- TO CONFIRM: the presets' labels say "per service category" but they split the table by indicator category; check which one the picker above the preview shows -->

Clique em **Indicadores por momento temporal (por categoria de serviço)** e depois em **Inserir**. A tabela abre no editor.

As taxas de "não sabe" e de dados em falta não têm predefinição. Para essas, clique em **Personalizado**, depois em **Seguinte**, escolha **Tabela** e clique em **Inserir**. O indicador e a ronda são sempre incluídos.

<div class="screenshot-placeholder">
Captura de ecrã: o passo Predefinições para Indicadores HFA, com a pré-visualização de Indicadores por momento temporal (por categoria de serviço) (PT) → resources/screenshots/hfa_v2_pt/71_new_viz_hfa_presets.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Escolher a categoria e dar nome à tabela</span></h2>

A predefinição mostra uma categoria de indicadores de cada vez. Um seletor por cima da pré-visualização escolhe a categoria; as setas ‹ e › passam de uma para a outra. Numa apresentação ou num relatório, a tabela mostra a categoria escolhida aqui. Para escrever o nome da categoria no título, escreva **REPLICANT** em **Legenda**, no separador **Texto**.

Clique no título no topo do editor para mudar o nome da visualização, por exemplo *Infraestruturas HFA, por ronda*. As alterações guardam-se sozinhas.

<div class="screenshot-placeholder">
Captura de ecrã: o editor com a tabela dos indicadores HFA, o seletor de categoria por cima da pré-visualização e o separador Dados aberto (PT) → resources/screenshots/hfa_v2_pt/72_hfa_table_editor.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Mostrar os tamanhos de amostra</span></h2>

No separador **Apresentação**, em **Exibição**, marque **Mostrar tamanhos de amostra nos cabeçalhos das colunas**. Cada cabeçalho de coluna mostra agora "(n=…)", o número de unidades por detrás dessa coluna. Esta caixa só existe para os indicadores HFA.

<!-- TO CONFIRM: what n counts: facilities in the column (unweighted), or facilities with a value for the indicator; and whether it is the weighted or unweighted count when weights are on -->

Mantenha-a ativa quando apresentar: uma coluna com poucas unidades dá números frágeis.

<div class="screenshot-placeholder">
Captura de ecrã: a tabela HFA com Mostrar tamanhos de amostra nos cabeçalhos das colunas marcado, n por baixo de cada ronda (PT) → resources/screenshots/hfa_v2_pt/73_hfa_sample_sizes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Colorir como mapa de calor</span></h2>

Um mapa de calor é uma tabela cujas células são coloridas segundo o seu valor. No separador **Apresentação**, em **Formatação condicional**:

- **Limiares**: faixas de cor entre valores de corte, por exemplo vermelho abaixo de 70% e verde a partir de 80%. Escolha uma **Predefinição** como **Limiares 80% / 70%** e uma **Direção** (**Mais alto é melhor** ou **Mais baixo é melhor**).
- **Escala**: um degradé de cores. Escolha uma **Paleta**, ou **Personalizado** com as suas próprias cores em **De** e **Para**.

As predefinições HFA começam já com as faixas de cor ativas. <!-- TO CONFIRM: the HFA presets open with the 80% / 70% threshold bands --> Para um indicador numérico, como o número médio de profissionais, os cortes em percentagem não servem: use **Escala**, ou escreva os seus próprios cortes. **Ocultar legenda** aparece quando a formatação está ativa.

<div class="screenshot-placeholder">
Captura de ecrã: a tabela HFA como mapa de calor, Formatação condicional em Limiares com a predefinição Limiares 80% / 70% (PT) → resources/screenshots/hfa_v2_pt/74_hfa_heatmap.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Dividir por tipo de unidade sanitária</span></h2>

No separador **Dados**, em **Apresentação (desagregar)**, marque a caixa do tipo de unidade e escolha **Colunas** (ou **Grupos de colunas**, para manter as rondas em colunas). Depois marque, por baixo, **Incluir resultados de todos os estabelecimentos** e escolha **Início** ou **Fim**: isto acrescenta uma coluna **Todos os estabelecimentos** com o resultado de todos os tipos de unidade em conjunto. <!-- TO CONFIRM: the facility type checkbox's label, and that the roll-up box reads "Include results for all facilities" for HFA -->

A caixa do tipo de unidade só aparece quando se cumprem duas condições:

1. **Tipos de estabelecimentos de saúde** está marcado na **Configuração** HFA, ou a coluna do tipo foi associada na importação, por isso a plataforma tem o tipo de cada unidade.
2. Foi gerado um **novo pacote de resultados** depois disso. Os pacotes mais antigos não o têm.

As duas exigem a permissão **Configurar os dados**. Se a caixa não aparecer, fale com o seu administrador.

Ainda não é possível mudar a etiqueta **Todos os estabelecimentos**. Se o seu público precisar de outra palavra, explique-o na **Nota de rodapé**.

<div class="screenshot-placeholder">
Captura de ecrã: a tabela HFA dividida por tipo de unidade, com a coluna Todos os estabelecimentos (PT) → resources/screenshots/hfa_v2_pt/75_hfa_facility_type.png
</div>

<h2 class="step-h"><span class="step-n">8</span><span>Acrescentar uma nota sobre os valores transportados</span></h2>

Se usou uma métrica com valores transportados, a tabela ainda não assinala que valores foram transportados. Abra a tabela observada em Explorar (ou uma cópia desta tabela com a métrica observada) e anote que rondas aparecem vazias. Depois, no separador **Texto**, escreva uma **Nota de rodapé**, por exemplo:

> *Os valores da ronda 3 destes indicadores repetem os da ronda 2: as perguntas não foram feitas na ronda 3.*

<div class="screenshot-placeholder">
Captura de ecrã: o separador Texto com uma nota de rodapé sobre os valores transportados, e a nota por baixo da tabela (PT) → resources/screenshots/hfa_v2_pt/76_hfa_carry_forward_footnote.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">9</span><span>Transferir ou reutilizar</span></h2>

**Transferir**, no cabeçalho, guarda a tabela como **Imagem**, como **Dados da tabela (tal como apresentados)** para o Excel, ou como **Dados agregados para a visualização**. Com um seletor de categoria, só é transferida a categoria que está no ecrã.

Para pôr a tabela numa apresentação ou num relatório, use aí **Visualização existente…** e **Inserir uma cópia**.

## Outras formas a experimentar

- **Indicadores por área**: em **Apresentação (desagregar)**, ponha o nível de zona em **Linhas** e mantenha uma só ronda em **Filtro (subconjunto)**. Mude o **Tipo de apresentação** para **Mapa** para ter o mapa de um indicador.
- **Um indicador ao longo das rondas**: **Gráfico de barras** com as rondas em **Barras**. As rondas são fotografias do inquérito, não uma série contínua, por isso as barras são mais honestas do que uma linha.
- **Taxas de « não sabe » e de valores em falta** ao lado da tabela principal, para mostrar que indicadores assentam em menos respostas.

## Ponto de verificação

É capaz de:

- Começar uma visualização com o módulo HFA e escolher uma predefinição
- Mudar de categoria com o seletor por cima da pré-visualização
- Mostrar os tamanhos de amostra e colorir a tabela como mapa de calor
- Acrescentar uma divisão por tipo de unidade com uma coluna **Todos os estabelecimentos**, ou dizer porque não aparece
- Acrescentar uma nota de rodapé quando há valores transportados

## O que pode correr mal

- **Não há caixa do tipo de unidade.** Os tipos de unidade não estão ativos na configuração HFA, ou o pacote é anterior a essa alteração. Ver o passo 7.
- **"Demasiados pontos de dados selecionados…"** Filtre para menos indicadores, rondas ou zonas.
- **"Tem de selecionar um replicante."** Escolha uma categoria no seletor por cima da pré-visualização.
- **Uma ronda está vazia.** O indicador não tem valor nessa ronda. Consulte *Ler os resultados HFA com cuidado* antes de passar para os valores transportados.
