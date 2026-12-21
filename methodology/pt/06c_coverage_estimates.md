<!-- AUTO-TRANSLATED from 06c_coverage_estimates.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Estimativas de cobertura

## Contexto e finalidade

### Objetivo do módulo

A estimativa da cobertura quantifica a cobertura dos serviços de saúde combinando os volumes de serviços ajustados do Sistema de Informação de Gestão da Saúde (HMIS), as projeções populacionais das Perspectivas da População Mundial das Nações Unidas (WPP da ONU) e os dados de inquéritos aos agregados familiares. Atualmente, os dados de inquérito provêm sobretudo dos Inquéritos Demográficos e de Saúde (DHS) e dos Inquéritos de Indicadores Múltiplos (MICS), e outros inquéritos representativos a nível nacional podem ser acrescentados à medida que ficam disponíveis. O resultado é a proporção da população-alvo que recebeu um determinado serviço de saúde, uma medida padronizada do alcance dos serviços para monitorização, comparação e análise posterior.

O trabalho está dividido entre dois módulos que são sempre executados em sequência:

- **Denominadores de cobertura** (parte 1) constrói as populações-alvo (denominadores) de várias formas, calcula a cobertura com cada uma delas e escolhe uma cadeia de denominadores para toda a análise, comparando as cadeias com o WPP da ONU.

- **Estimativas de cobertura** (parte 2) aplica a cadeia escolhida, ou uma cadeia que o utilizador impõe em seu lugar, e prolonga a cobertura dos inquéritos para os anos sem inquérito, usando as tendências dos dados HMIS.

Em conjunto, os dois módulos convertem os volumes administrativos de serviços em estimativas de cobertura que podem ser acompanhadas ao longo do tempo e comparadas entre níveis geográficos.

### Fundamentação analítica

A cobertura dos serviços de saúde é uma métrica central para avaliar o desempenho e a equidade do sistema de saúde. O módulo Ajustes da qualidade dos dados produz volumes de serviços ajustados, mas estes números, por si só, não indicam até que ponto os serviços chegam às pessoas a quem se destinam. As estimativas de cobertura colocam a prestação de serviços em contexto, relacionando os volumes de serviços com as necessidades da população.

Os módulos respondem a quatro desafios:

- **Múltiplas fontes de dados**: os dados HMIS são combinados com dados de inquéritos e com as projeções populacionais da ONU

- **Incerteza sobre o denominador**: diferentes formas de estimar as populações-alvo dão resultados diferentes, pelo que várias são construídas e comparadas

- **Lacunas temporais**: os inquéritos realizam-se a cada três a cinco anos; os módulos projetam estimativas para os anos intermédios usando as tendências do HMIS

- **Análise subnacional**: a cobertura pode ser acompanhada a nível nacional, regional e distrital

### Pontos-chave

| Componente | Detalhes |
|-----------|---------|
| **Dados de entrada** | Volumes de serviços HMIS ajustados (nacionais e subnacionais) provenientes do módulo Ajustes da qualidade dos dados<br>Dados de cobertura dos inquéritos (DHS, MICS e outros inquéritos) e dados populacionais do WPP da ONU, importados pela plataforma como cópias fixadas |
| **Resultados** | **Denominadores de cobertura**: populações-alvo para cada opção de denominador, cobertura com cada opção e o denominador que a cadeia escolhida atribui a cada indicador<br>**Estimativas de cobertura**: cobertura final por indicador e ano, com os valores baseados no HMIS, os valores dos inquéritos e os valores de inquérito projetados lado a lado |
| **Finalidade** | Estimar a cobertura dos serviços de saúde relacionando os volumes de serviços com as populações-alvo, ancorada nos valores dos inquéritos e verificada face às projeções populacionais da ONU |

> **Lembrete: os dados HMIS de entrada devem ser contagens, não % de cobertura**
>
> A estimativa da cobertura funciona dividindo o número de serviços prestados (a **contagem** que passa pelos módulos de qualidade dos dados) por um denominador de população-alvo que a própria plataforma constrói. Se a sua extração original do HMIS continha taxas de cobertura pré-calculadas em vez de contagens de serviços, este módulo não tem nada para calcular — a contagem é o numerador e a plataforma fornece o denominador. Consulte [Extração de dados](02_data_extraction.md) para saber o que extrair do seu HMIS.

---

## Fluxo de trabalho analítico

### Visão geral das etapas analíticas

#### Parte 1: Denominadores de cobertura

**Etapa 1: Carregar e preparar as fontes de dados**
O módulo carrega os volumes HMIS ajustados, os dados de inquérito e os dados do WPP da ONU para o país. Os volumes HMIS são somados de meses para anos, e o número de meses reportados é conservado. Para cada ano, o valor de inquérito usado para construir os denominadores provém dos inquéritos realizados nesse ano (primeiro DHS, depois outros inquéritos, depois MICS) e é transportado para os anos seguintes até ao inquérito seguinte.

**Etapa 2: Calcular várias opções de denominador**
Cada serviço HMIS que serve de ponto de entrada dá a sua própria estimativa da população-alvo. O volume do serviço é dividido pela cobertura desse serviço segundo o inquérito. Por exemplo, se 10.000 mulheres receberam ANC1 e o inquérito indica que a cobertura de ANC1 é de 80%, o número estimado de gravidezes é 10.000 ÷ 0,80 = 12.500. A partir desse ponto de partida, as taxas demográficas (perda de gravidez, gémeos, nados-mortos, mortalidade neonatal e pós-neonatal) dão as outras populações-alvo: partos, nascimentos, nados-vivos, lactentes elegíveis para a DPT e crianças elegíveis para as vacinas contra o sarampo. A nível nacional, é construído um conjunto adicional de denominadores a partir das projeções populacionais do WPP da ONU.

**Etapa 3: Calcular a cobertura para cada denominador**
A cobertura é o volume do serviço dividido por cada opção de denominador, pelo que cada indicador obtém várias estimativas de cobertura, uma por denominador.

**Etapa 4: Escolher uma cadeia de denominadores**
A nível nacional, o módulo compara cada cadeia baseada no HMIS (ANC1, parto, Penta1) com o WPP da ONU para as mesmas populações-alvo (gravidezes, nados-vivos, lactentes elegíveis para a DPT). Para cada cadeia, calcula a mediana dos rácios entre os valores da cadeia e os valores do WPP da ONU, e escolhe a cadeia cujo rácio mediano está mais próximo de 1,0. A comparação usa todos os anos em que existem tanto o valor da cadeia como o valor do WPP da ONU, para as três populações-alvo, pelo que não se limita aos anos de inquérito. A cadeia BCG é apenas nacional e fica fora desta escolha automática; só pode ser escolhida manualmente. O WPP da ONU é a referência para a comparação e nunca é ele próprio escolhido como denominador. Os inquéritos não são usados para escolher a cadeia.

**Etapa 5: Aplicar a cadeia a todos os indicadores e áreas geográficas**
A cadeia escolhida é usada para todos os indicadores e para a área administrativa 2 e a área administrativa 3, bem como para o nível nacional, de modo que uma única fonte coerente alimenta todas as áreas geográficas. Se nenhum valor do WPP da ONU coincidir com nenhuma cadeia, o módulo usa a cadeia do parto e escreve um aviso no registo de execução.

**Etapa 6: Guardar os resultados**
O módulo guarda as populações-alvo para cada opção de denominador, a cobertura para cada opção juntamente com a cobertura da cadeia escolhida (marcada `best`) e os valores dos inquéritos, e uma tabela do denominador que a cadeia atribui a cada indicador em cada nível.

#### Parte 2: Estimativas de cobertura

**Etapa 1: Escolher o denominador**
O módulo tem um único parâmetro, **Denominador a utilizar em todos os cálculos de cobertura**. O valor predefinido, `auto`, mantém a cadeia escolhida pelo módulo Denominadores de cobertura. As outras opções (`anc1`, `delivery`, `bcg`, `penta1`) impõem essa cadeia para todos os indicadores e todos os níveis geográficos.

**Etapa 2: Manter a cadeia escolhida**
O módulo mantém as linhas de cobertura da cadeia escolhida e põe de lado os valores dos inquéritos. Isto dá um valor de cobertura baseado no HMIS por indicador, ano e área.

**Etapa 3: Encontrar a âncora do inquérito**
Para cada área e indicador, o valor de inquérito mais recente é a âncora da projeção.

**Etapa 4: Projetar a cobertura do inquérito para a frente**
Para cada ano após o último inquérito, a projeção é o último valor de inquérito mais a variação da cobertura baseada no HMIS desde o ano do inquérito: último valor de inquérito + (cobertura HMIS deste ano − cobertura HMIS no ano do inquérito). Isto mantém o nível fixado pelo inquérito e segue a tendência observada nos dados HMIS.

**Etapa 5: Combinar e guardar**
Cada linha de resultados contém três valores lado a lado: a cobertura baseada no HMIS, o valor de inquérito quando houve inquérito nesse ano e o valor de inquérito projetado. É guardado um ficheiro por nível geográfico.

### Pontos de decisão principais

**1. Escolha da cadeia de denominadores**

O módulo Denominadores de cobertura escolhe uma cadeia comparando as cadeias baseadas no HMIS com o WPP da ONU a nível nacional, e essa cadeia é usada para todos os indicadores e todos os níveis geográficos. No módulo Estimativas de cobertura, o parâmetro **Denominador a utilizar em todos os cálculos de cobertura** mantém esta escolha (`auto`) ou impõe outra cadeia (`anc1`, `delivery`, `bcg` ou `penta1`). A escolha determina se todos os números de cobertura assentam, por exemplo, nas consultas ANC1 ou nas doses de Penta1. Quando o parâmetro é `auto`, a coluna `denominator` dos resultados indica `best` e não nomeia a cadeia; a cadeia usada consta do resultado do módulo Denominadores de cobertura que dá o denominador por indicador, e do respetivo registo de execução.

**2. Intervalos entre inquéritos**

Os inquéritos aos agregados familiares realizam-se em intervalos irregulares, normalmente a cada três a cinco anos. Para construir os denominadores, o módulo Denominadores de cobertura transporta cada valor de inquérito até ao inquérito seguinte, o que pressupõe uma cobertura constante nesse intervalo. O módulo Estimativas de cobertura projeta depois a cobertura para a frente com as tendências do HMIS, de modo que as alterações na prestação de serviços se refletem nos anos sem inquérito.

**3. Dados nacionais e subnacionais**

A cobertura subnacional requer volumes HMIS subnacionais e valores de inquérito subnacionais:

- Se os dados de inquérito não contiverem valores subnacionais para o país, a análise recua para o nível nacional apenas. Os ficheiros de resultados subnacionais continuam a ser escritos, mas vazios.

- Se um indicador não tiver valor de inquérito subnacional numa área, o valor nacional **não** é usado em seu lugar. Não é possível construir um denominador baseado no HMIS para esse indicador nessa área, e ele não aparece nos resultados subnacionais.

- Se a cadeia BCG for imposta, não há resultados subnacionais, porque a cadeia BCG é calculada apenas a nível nacional.

Aplicam-se duas substituições de inquérito em todos os níveis: quando o parto assistido por pessoal qualificado (SBA) não tem valor de inquérito, é usado o valor do parto, e quando os cuidados pós-natais da mãe (`pnc1_mother`) não têm valor, é usado o valor de `pnc1`.

**4. Ajustes demográficos**

Cada indicador tem a sua própria população-alvo, como as mulheres grávidas para os cuidados pré-natais ou os lactentes sobreviventes para a vacinação. Os módulos passam de uma população-alvo para outra com taxas demográficas de perda de gravidez, gémeos, nados-mortos e mortalidade. Estas taxas são parâmetros do módulo Denominadores de cobertura, com valores predefinidos que os países podem substituir pelos seus próprios.

### Processamento de dados e resultados

**Integração dos dados de entrada**

Os módulos combinam os volumes anuais de serviços HMIS por área, os valores de cobertura dos inquéritos transportados entre anos de inquérito e as projeções populacionais do WPP da ONU para o país.

**Construção dos denominadores**

A partir da relação entre os volumes de serviços HMIS e a cobertura dos inquéritos, o módulo deriva denominadores implícitos no HMIS: a dimensão da população coerente com os serviços prestados e com a cobertura encontrada pelo inquérito. As taxas demográficas transformam depois cada um deles na população-alvo de cada um dos outros indicadores.

**Cálculo da cobertura**

A cobertura é calculada com cada opção de denominador. A cadeia usada nas estimativas finais é escolhida pela sua proximidade ao WPP da ONU a nível nacional. A diferença entre cada valor de cobertura e o valor do inquérito também é calculada, apenas para revisão; não tem qualquer papel na escolha.

**Projeção temporal**

Para os anos após o inquérito mais recente, a cobertura é projetada somando ao último valor de inquérito a variação baseada no HMIS desde o ano do inquérito.

---

### Resultados da análise e visualização

As estimativas de cobertura são apresentadas em três níveis geográficos:

**1. Cobertura calculada a partir dos dados HMIS (nacional)**

Tendências da cobertura nacional, comparando as estimativas baseadas no HMIS com os valores dos inquéritos.

![Cobertura calculada a partir dos dados HMIS a nível nacional.](resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

**2. Cobertura calculada a partir dos dados HMIS (área administrativa 2)**

Cobertura no primeiro nível subnacional (**admin_area_2**), mostrando as diferenças entre regiões.

![Cobertura calculada a partir dos dados HMIS ao nível da área administrativa 2.](resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

**3. Cobertura calculada a partir dos dados HMIS (área administrativa 3)**

Cobertura num nível subnacional mais fino (**admin_area_3**), para uma monitorização mais local.

![Cobertura calculada a partir dos dados HMIS ao nível da área administrativa 3.](resources/default_outputs/Module4_3_Coverage_HMIS_Admin3.png)

**Guia de interpretação**

Os gráficos de cobertura mostram até três séries:

- **Estimativa baseada em inquéritos (quando disponível)**: o valor do DHS, do MICS ou de outro inquérito, apresentado nos anos de inquérito
- **Estimativa de inquérito projetada (quando faltam dados de inquérito)**: o último valor de inquérito transportado para a frente com as tendências do HMIS
- **Cobertura calculada a partir dos dados HMIS**: volume do serviço dividido pelo denominador escolhido

A cobertura é apresentada em percentagem. Valores acima de 100% indicam um denominador demasiado pequeno ou uma sobrenotificação.

---

## Referência detalhada

Esta secção descreve como os dois módulos calculam os seus resultados, para os analistas que pretendam verificar o método ou ler os ficheiros de resultados. Os parâmetros são definidos por um administrador em **Predefinições dos módulos** na plataforma. No código, Denominadores de cobertura é o módulo `m005` (precisa dos dados ajustados de `m002`, Ajustes da qualidade dos dados) e Estimativas de cobertura é o módulo `m006` (precisa de `m005`). Os ficheiros de resultados de `m005` começam por `M5_` e os de `m006` por `M6_`.

### Parâmetros

??? "Parâmetros de Denominadores de cobertura (`m005`)"

    | Parâmetro na plataforma | Nome no código | Valor predefinido |
    |---|---|---|
    | Valor de contagem a utilizar | `SELECTED_COUNT_VARIABLE` | Count (adjusted for outliers), `count_final_outliers` |
    | Nível para o qual calcular a cobertura | `ANALYSIS_LEVEL` | National and admin area 2, `NATIONAL_PLUS_AA2` |
    | Taxa de perda de gravidez | `PREGNANCY_LOSS_RATE` | 0.03 |
    | Taxa de gémeos | `TWIN_RATE` | 0.015 |
    | Taxa de nados-mortos | `STILLBIRTH_RATE` | 0.02 |
    | Taxa de mortalidade neonatal | `P1_NMR` | 0.03 |
    | Taxa de mortalidade pós-neonatal | `P2_PNMR` | 0.02 |
    | Taxa de mortalidade infantil | `INFANT_MORTALITY_RATE` | 0.05 |
    | Taxa de mortalidade de menores de 5 anos | `UNDER5_MORTALITY_RATE` | 0.07 |

    As opções de contagem são Count (unadjusted), Count (adjusted for outliers), Count (adjusted for completeness) e Count (adjusted for outliers and completeness). As opções de nível são National only, National and admin area 2 e National, admin area 2, and admin area 3. As taxas são proporções (0.03 = 3%, ou 30 por 1.000). As taxas específicas do país podem ser obtidas nos relatórios DHS, no Grupo Interagências das Nações Unidas para a Estimativa da Mortalidade Infantil (UN IGME) ou nas estatísticas vitais nacionais.

??? "Parâmetro de Estimativas de cobertura (`m006`)"

    | Parâmetro na plataforma | Nome no código | Valor predefinido | Opções |
    |---|---|---|---|
    | Denominador a utilizar em todos os cálculos de cobertura | `DENOMINATOR_CHAIN` | `auto` | `auto`, `anc1`, `delivery`, `bcg`, `penta1` |

    `auto` usa a cadeia escolhida por Denominadores de cobertura. Qualquer outro valor impõe essa cadeia para todos os indicadores e níveis; `bcg` dá apenas resultados nacionais. Os níveis geográficos provêm da execução de Denominadores de cobertura: Estimativas de cobertura processa todos os níveis para os quais essa execução produziu resultados.

### Dados de entrada

??? "Ficheiros de entrada e regras sobre a fonte dos inquéritos"

    Os **volumes HMIS** provêm de Ajustes da qualidade dos dados: `M2_adjusted_data_national.csv` e `M2_adjusted_data_admin_area.csv`. As contagens mensais são somadas por ano, e o número de meses reportados por ano (`nummonth`) é conservado.

    Os **dados de inquérito** (`survey_data_unified.csv`) e os **dados do WPP da ONU** (`population_estimates_only.csv`) são ficheiros fixados com o módulo. A plataforma obtém-nos e verifica-os quando o módulo é instalado ou atualizado e copia-os para a execução; nada é descarregado durante a execução do módulo. Ambos são filtrados pelo código ISO3 do país. Os valores dos inquéritos são proporções entre 0 e 1. São usados os anos de inquérito de 2000 até ao ano corrente.

    **Que valor de inquérito é usado.** Aplicam-se duas regras:

    - Para os denominadores, só contam os inquéritos efetivamente realizados num dado ano, pela ordem DHS, depois outros inquéritos, depois MICS. As estimativas modeladas (WUENIC, UN IGME, WPP da ONU ou linhas marcadas como modeladas) são excluídas. O valor escolhido é transportado até ao ano do inquérito seguinte.
    - Para os pontos de inquérito apresentados junto das estimativas de cobertura, a ordem é DHS, depois MICS, depois outros inquéritos, e as estimativas modeladas só são usadas num ano sem inquérito real.

    As taxas de mortalidade provenientes dos dados de inquérito (neonatal e infantil) seguem uma única fonte para toda a série: o DHS, se o país tiver algum, caso contrário a fonte disponível seguinte, normalmente o UN IGME. São usadas apenas para os denominadores do sarampo do WPP da ONU (ver abaixo). A mortalidade pós-neonatal é a mortalidade infantil menos a mortalidade neonatal.

    **Variáveis do WPP da ONU** usadas: taxa bruta de natalidade (`crudebr_unwpp`), população total (`poptot_unwpp`) e população com menos de 1 ano (`totu1pop_unwpp`).

### Cálculo dos denominadores

#### A cascata demográfica

Os denominadores seguem a sequência biológica desde a gravidez até à população-alvo de cada serviço. Com as taxas predefinidas, 10.000 gravidezes dão:

```
Gravidezes:                                          10,000
→ Partos (perda de gravidez 3%):                     10,000 × (1 − 0.03)        =  9,700
→ Nascimentos (gémeos somam nascimentos, taxa de gémeos 1.5%):  9,700 ÷ (1 − 0.5 × 0.015)  =  9,773
→ Nados-vivos (nados-mortos 2%):                      9,773 × (1 − 0.02)         =  9,578
→ Elegíveis para DPT (mortalidade neonatal 3%):       9,578 × (1 − 0.03)         =  9,290
→ Elegíveis para sarampo 1 (pós-neonatal 2%):         9,290 × (1 − 0.02)         =  9,105
```

A etapa dos gémeos aumenta o número: um parto de gémeos dá dois nascimentos. As cadeias que começam mais abaixo na cascata (parto, BCG, Penta1) percorrem as mesmas etapas em sentido inverso para chegar às populações anteriores.

#### Cadeias construídas a partir dos serviços HMIS

Cada cadeia parte de uma contagem HMIS dividida pela cobertura do mesmo serviço segundo o inquérito, sendo a cobertura uma proporção entre 0 e 1:

$$
d_{\text{entry}} = \frac{\text{contagem}_{\text{serviço}}}{\text{cobertura do inquérito}_{\text{serviço}}}
$$

A tabela mostra o ponto de entrada de cada cadeia e as populações-alvo que produz. Todas as cadeias são calculadas em todos os níveis geográficos, exceto a BCG, que é apenas nacional.

| Cadeia | Ponto de entrada | Populações-alvo produzidas |
|---|---|---|
| ANC1 (`danc1_`) | Gravidezes | pregnancy, delivery, birth, livebirth, dpt, measles1, measles2 |
| Parto (`ddelivery_`) | Nados-vivos | livebirth, birth, pregnancy, dpt, measles1, measles2 |
| SBA (`dsba_`) | Nados-vivos | igual ao parto |
| Nados-vivos (`dlivebirths_`) | Nados-vivos | livebirth, pregnancy, delivery, birth, dpt, measles1, measles2 |
| Penta1 (`dpenta1_`) | Lactentes elegíveis para a DPT | dpt, livebirth, birth, pregnancy, measles1, measles2 |
| BCG (`dbcg_`, apenas nacional) | Nados-vivos | livebirth, birth, pregnancy, dpt, measles1, measles2 |

Todas as cadeias com um valor de nados-vivos obtêm também denominadores para a vitamina A e a vacinação completa (ver abaixo). Só as cadeias ANC1, parto, Penta1 e BCG podem ser escolhidas para as estimativas finais.

??? "Fórmulas das cadeias baseadas no HMIS"

    Com PL = taxa de perda de gravidez, TW = taxa de gémeos, SB = taxa de nados-mortos, NMR = taxa de mortalidade neonatal e PNMR = taxa de mortalidade pós-neonatal (os parâmetros do módulo):

    **Descer na cascata** (usado pela cadeia ANC1):

    $$
    \text{delivery} = \text{pregnancy} \times (1 - PL)
    $$

    $$
    \text{birth} = \frac{\text{delivery}}{1 - 0.5 \times TW}
    $$

    $$
    \text{livebirth} = \text{birth} \times (1 - SB)
    $$

    **Subir na cascata** (usado pelas cadeias parto, SBA, BCG e Penta1):

    $$
    \text{birth} = \frac{\text{livebirth}}{1 - SB}
    $$

    $$
    \text{pregnancy} = \frac{\text{birth} \times (1 - 0.5 \times TW)}{1 - PL}
    $$

    Para a cadeia Penta1, os nados-vivos são obtidos primeiro a partir da população elegível para a DPT:

    $$
    \text{livebirth} = \frac{\text{dpt}}{1 - NMR}
    $$

    A cadeia dos nados-vivos calcula diretamente as gravidezes como livebirth × (1 − 0.5 × TW) ÷ ((1 − SB) × (1 − PL)), o que dá o mesmo resultado, e depois os partos como pregnancy × (1 − PL).

    **Populações-alvo da vacinação** (todas as cadeias HMIS):

    $$
    \text{dpt} = \text{livebirth} \times (1 - NMR)
    $$

    $$
    \text{measles1} = \text{dpt} \times (1 - PNMR)
    $$

    $$
    \text{measles2} = \text{dpt} \times (1 - 2 \times PNMR)
    $$

??? "Fórmulas dos denominadores do WPP da ONU (apenas nacional)"

    Os denominadores do WPP da ONU (`dwpp_`) são construídos a partir das projeções populacionais em vez dos volumes de serviços:

    $$
    d_{\text{wpp-livebirth}} = \frac{\text{taxa bruta de natalidade}}{1000} \times \text{população total}
    $$

    $$
    d_{\text{wpp-pregnancy}} = \frac{d_{\text{wpp-livebirth}}}{1 - SB} \times \frac{1 - 0.5 \times TW}{1 - PL}
    $$

    $$
    d_{\text{wpp-dpt}} = \text{população com menos de 1 ano}
    $$

    $$
    d_{\text{wpp-measles1}} = \text{população com menos de 1 ano} \times \left(1 - \frac{\text{NMR}_{\text{inquérito}}}{1000}\right)
    $$

    $$
    d_{\text{wpp-measles2}} = \text{população com menos de 1 ano} \times \left(1 - \frac{\text{NMR}_{\text{inquérito}}}{1000}\right) \times \left(1 - \frac{2 \times \text{PNMR}_{\text{inquérito}}}{1000}\right)
    $$

    As fórmulas do sarampo usam as taxas de mortalidade neonatal e pós-neonatal por 1.000 provenientes dos dados de inquérito, e não os parâmetros do módulo. Quando um ano tem menos de 12 meses de dados HMIS, os denominadores do WPP da ONU são ajustados por meses reportados ÷ 12, para corresponderem ao período abrangido pelos volumes.

??? "Denominadores da vitamina A e da vacinação completa"

    Para cada denominador de nados-vivos (de qualquer cadeia, incluindo o WPP da ONU):

    $$
    d_{\text{vitaminA}} = d_{\text{livebirth}} \times (1 - \text{taxa de mortalidade de menores de 5 anos}) \times 4.5
    $$

    $$
    d_{\text{fully immunized}} = d_{\text{livebirth}} \times (1 - \text{taxa de mortalidade infantil})
    $$

    O fator 4.5 é a duração, em anos, da faixa etária da vitamina A (6–59 meses).

#### Que denominador cada indicador usa

| População-alvo | Indicadores |
|---|---|
| pregnancy | anc1, anc4 |
| livebirth | delivery, sba, bcg, pnc1, pnc1_mother |
| dpt | penta1, penta2, penta3, opv1, opv2, opv3, pcv1, pcv2, pcv3, rota1, rota2, ipv1, ipv2 |
| measles1 | measles1 |
| measles2 | measles2 |
| vitaminA | vitaminA |
| fully_immunized | fully_immunized |

A cobertura é a contagem HMIS dividida pelo denominador, expressa como proporção. Os anos em que a contagem é zero não dão valor de cobertura.

O indicador de entrada de uma cadeia é circular: a cobertura de ANC1 medida com a cadeia ANC1 é simplesmente o valor de ANC1 do inquérito. Estas linhas (por exemplo `danc1_pregnancy` para `anc1`) são excluídas da lista de cobertura por denominador. Permanecem nas linhas `best` quando a cadeia ANC1 é escolhida automaticamente, e estão ausentes quando a cadeia é imposta manualmente.

### Seleção da cadeia

??? "Como funciona a escolha automática"

    $$
    \text{cadeia escolhida} = \arg \min_{c} \left| \operatorname{median}_{t,p} \left( \frac{D_{c,p,t}}{D_{\text{wpp},p,t}} \right) - 1 \right|
    $$

    em que $D_{c,p,t}$ é o denominador nacional da cadeia $c$ para a população-alvo $p$ no ano $t$, $D_{\text{wpp},p,t}$ o valor correspondente do WPP da ONU, $c$ uma das cadeias ANC1, parto ou Penta1, e $p$ uma das populações gravidez, nados-vivos e elegíveis para a DPT. Só contam os pares em que ambos os valores são positivos, e todos os anos em que ambos existem são agrupados.

    - A BCG é excluída porque é apenas nacional; pode ainda assim ser imposta.
    - O WPP da ONU é a referência e não pode ser escolhido.
    - Se não houver denominador do WPP da ONU, ou se nenhuma cadeia coincidir com o WPP da ONU, é usada a cadeia do parto e é escrito um aviso no registo de execução.
    - A diferença entre cada valor de cobertura e o valor do inquérito é calculada apenas para revisão.
    - O registo de execução apresenta o rácio mediano de cada cadeia e a cadeia escolhida.

    Nos resultados combinados, a cobertura da cadeia escolhida é repetida sob o rótulo `best`, para que Estimativas de cobertura a possa selecionar sem saber de que cadeia se trata. As linhas `best` só existem para os pares indicador-ano com um valor de inquérito (observado ou transportado) para esse indicador.

### Projeção do inquérito

??? "Fórmula de projeção"

    Para cada área, indicador e denominador, seja $t_s$ o ano do último inquérito e $S_{t_s}$ o seu valor. Para cada ano $t > t_s$:

    $$
    \hat{C}_t = S_{t_s} + \left(C_{\text{HMIS},t} - C_{\text{HMIS},t_s}\right)
    $$

    No ano do inquérito, a projeção é igual ao valor do inquérito. Os anos anteriores ao último inquérito não têm projeção. Quando falta a cobertura HMIS no próprio ano do inquérito, a projeção recorre ao último valor de inquérito mais a soma das variações anuais do HMIS desde esse ano. Se os dados HMIS só começarem alguns anos após o último inquérito, o valor do inquérito é transportado ao longo dos anos em falta.

    O método mantém o nível do inquérito e segue a tendência do HMIS. Pressupõe que a tendência do HMIS reflete uma alteração real da cobertura, pelo que se torna menos fiável à medida que se afasta do ano do inquérito e quando a qualidade dos dados HMIS se altera.

### Etapas de execução do fluxo de trabalho

??? "Execução passo a passo dos dois módulos"

    **Denominadores de cobertura (`m005`)**, para o nível nacional e depois para cada nível subnacional com dados:

    1. Carregar os volumes HMIS, os dados de inquérito e os dados do WPP da ONU; filtrar pelo país
    2. Verificar os dados de inquérito subnacionais e os nomes das áreas, e baixar o nível de análise quando necessário
    3. Somar as contagens HMIS por ano; preparar os valores dos inquéritos (transportados) e os valores do WPP da ONU
    4. Construir todos os denominadores e, depois, os denominadores da vitamina A e da vacinação completa
    5. Calcular a cobertura para cada indicador e denominador
    6. A nível nacional, escolher a cadeia automaticamente e aplicá-la a todos os níveis
    7. Guardar os denominadores, os resultados combinados e a tabela de denominador por indicador

    **Estimativas de cobertura (`m006`)**, para cada nível com resultados:

    1. Ler os resultados combinados de Denominadores de cobertura; ignorar os níveis sem linhas
    2. Manter as linhas `best` (com `auto`) ou as linhas da cadeia imposta
    3. Calcular as variações anuais da cobertura HMIS
    4. Projetar para a frente o último valor de inquérito
    5. Combinar a cobertura HMIS, os valores dos inquéritos e as projeções; preencher os anos em falta para que cada série seja contínua
    6. Guardar um ficheiro por nível, com um ficheiro vazio para cada nível sem dados

### Ficheiros de resultados

??? "Resultados de Denominadores de cobertura (`m005`)"

    **`M5_denominators_national.csv`, `M5_denominators_admin2.csv`, `M5_denominators_admin3.csv`**

    Colunas: `admin_area_1`, `admin_area_2` ou `admin_area_3`, `year`, `denominator` (por exemplo `danc1_livebirth`), `source_indicator` (por exemplo `source_anc1`, `source_wpp`), `target_population` (por exemplo `target_livebirth`), `value` (a população estimada). As linhas começam em 2016.

    **`M5_combined_results_national.csv`, `M5_combined_results_admin2.csv`, `M5_combined_results_admin3.csv`**

    Colunas: `admin_area_1`, `admin_area_2` ou `admin_area_3`, `year`, `indicator_common_id`, `denominator_best_or_survey`, `value`, `source`, `source_detail`.

    - `denominator_best_or_survey` é um nome de denominador (por exemplo `ddelivery_livebirth` ou `dwpp_dpt`), `best` (a cadeia escolhida) ou `survey` (um valor de inquérito)
    - `value` é a cobertura expressa como proporção (1 = 100%), ou o valor de inquérito nas linhas `survey`
    - `source` e `source_detail` indicam o inquérito e o seu nome ou ano nas linhas `survey`; estão vazias nas outras linhas

    Exemplo:

    ```
    admin_area_1  year  indicator_common_id  denominator_best_or_survey  value
    Country_Name  2020  penta3               best                        0.853
    Country_Name  2020  penta3               survey                      0.842
    Country_Name  2020  penta3               ddelivery_dpt               0.853
    Country_Name  2020  penta3               dwpp_dpt                    0.821
    ```

    **`M5_selected_denominator_per_indicator.csv`**

    Colunas: `indicator_common_id`, `denominator_national`, `denominator_admin2`, `denominator_admin3`. Cada coluna dá o denominador que a cadeia escolhida automaticamente atribui ao indicador nesse nível (por exemplo `danc1_pregnancy` para `anc1` quando é escolhida a cadeia ANC1), ou `NOT_AVAILABLE`. Este ficheiro e o registo de execução são onde fica registada a cadeia escolhida. Denominadores de cobertura faz sempre a escolha automática; uma cadeia imposta em Estimativas de cobertura não altera este ficheiro.

??? "Resultados de Estimativas de cobertura (`m006`)"

    **`M6_coverage_estimation_national.csv`, `M6_coverage_estimation_admin2.csv`, `M6_coverage_estimation_admin3.csv`**

    | Coluna | Descrição |
    |--------|-------------|
    | `admin_area_1` | País |
    | `admin_area_2` ou `admin_area_3` | Área subnacional (apenas ficheiros admin2 e admin3) |
    | `year` | Ano civil |
    | `indicator_common_id` | Código do indicador |
    | `denominator` | `best` quando o parâmetro é `auto`; caso contrário, o denominador da cadeia imposta (por exemplo `danc1_pregnancy`) |
    | `coverage_cov` | Cobertura calculada a partir dos dados HMIS |
    | `coverage_original_estimate` | Valor do inquérito nos anos de inquérito |
    | `coverage_avgsurveyprojection` | Valor do inquérito projetado com as tendências do HMIS |
    | `survey_raw_source` | Fonte do valor de inquérito (por exemplo `dhs`, `mics`); vazia nas outras linhas |
    | `survey_raw_source_detail` | Nome ou ano do inquérito tal como consta dos dados de inquérito; vazio nas outras linhas |

    Todos os valores de cobertura são proporções entre 0 e 1, apresentadas em percentagem na plataforma.

### Salvaguardas e resolução de problemas

??? "Salvaguardas incorporadas nos módulos"

    - **País**: os dados de inquérito e do WPP da ONU são filtrados pelo código ISO3 do país. Sem dados de inquérito para o país, a execução prossegue apenas com o WPP da ONU, quando disponível.
    - **Nível de análise**: sem dados de inquérito subnacionais, a execução recua para o nível nacional apenas. Para a área administrativa 3, os nomes das áreas administrativas 3 do HMIS têm de corresponder às áreas subnacionais dos inquéritos; caso contrário, a execução recua para a área administrativa 2.
    - **Nomes das áreas**: quando os nomes das áreas administrativas 2 do HMIS e dos inquéritos não correspondem, a área administrativa 2 é ignorada. Se, em vez disso, os nomes das áreas administrativas 3 do HMIS corresponderem às áreas dos inquéritos, a análise é feita ao nível da área administrativa 3.
    - **Indicadores em falta**: o registo de execução lista os indicadores esperados que faltam nos dados HMIS e assinala os identificadores HMIS que diferem apenas em maiúsculas/minúsculas ou pontuação (por exemplo `OPV1`), uma vez que os identificadores são lidos pelo nome exato.
    - **Níveis vazios**: um nível sem dados recebe na mesma os seus ficheiros de resultados, vazios mas com as colunas corretas.

??? "Resolução de problemas comuns"

    **Sem resultados subnacionais**
    Verifique se existem dados de inquérito subnacionais para o país e se os nomes das áreas administrativas correspondem entre o HMIS e os dados de inquérito. O registo de execução indica que níveis foram ignorados e porquê.

    **Cobertura acima de 100% para muitos indicadores**
    O denominador pode ser demasiado pequeno ou o HMIS pode estar a contar em excesso. Reveja os resultados de Ajustes da qualidade dos dados, compare as cadeias nos resultados combinados e experimente impor outra cadeia.

    **Um indicador não aparece nos resultados**
    O indicador pode não ter valor de inquérito nesse nível, o seu identificador HMIS pode não corresponder ao identificador esperado ou (no modo `auto`) pode não ter qualquer valor de inquérito, uma vez que as linhas `best` precisam de um.

    **A projeção é implausível (abaixo de 0% ou acima de 100%)**
    Grandes oscilações na cobertura HMIS passam diretamente para a projeção. Verifique a série HMIS nos anos após o último inquérito.

??? "Verificações de validação"

    Após uma execução, verifique:

    1. Valores de cobertura fora do intervalo plausível (negativos ou acima de 100%)
    2. Lacunas nas séries temporais
    3. Se `coverage_cov` e `coverage_avgsurveyprojection` seguem tendências semelhantes
    4. Que cadeia foi escolhida, no ficheiro de denominador por indicador ou no registo de execução, e a que distância de 1,0 ficou o rácio mediano de cada cadeia
    5. Quanto mudam os resultados quando se impõe outra cadeia
    6. Se as tendências subnacionais são coerentes com as nacionais
    7. Como se comparam as projeções com um novo inquérito quando este fica disponível

---

<!--
////////////////////////////////////////////////////////////////////
//                                                                //
//   _____ _     _____ ____  _____    ____ ___  _   _ _____ _   _ //
//  / ____| |   |_   _|  _ \| ____|  / ___/ _ \| \ | |_   _| \ | |//
//  | (___ | |     | | | | | | |__   | |  | | | |  \| | | | |  \| |//
//   \___ \| |     | | | | | |  __|  | |  | | | | . ` | | | | . ` |//
//   ____) | |___ _| |_| |_| | |____ | |__| |_| | |\  | | | | |\  |//
//  |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
//                                                                //
//     Editar os diapositivos do workshop abaixo desta linha      //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m6_5b -->
## Estimativa da cobertura

Abordámos a utilização dos serviços — o que foi reportado e onde os volumes estão a mudar. A estimativa da cobertura responde a uma pergunta diferente: **que proporção da população-alvo recebeu efetivamente cada serviço**.

O FASTR constrói a cobertura em duas partes:

- Primeiro, constrói e valida as cadeias de denominadores.
- Depois, aplica a cadeia escolhida para calcular a cobertura e projeta valores entre inquéritos.

A separação das duas partes permite que a cadeia de denominadores seja revista e substituída de forma independente.
<!-- /SLIDE -->

<!-- SLIDE:m6_6 -->
## Estimativa da cobertura dos serviços

![Equação da cobertura h:180](../resources/diagrams_pt/coverage_equation.svg)

**Cobertura** = serviços prestados ÷ população-alvo

O HMIS diz-nos quantos serviços foram prestados (numerador), mas não a dimensão da população-alvo (denominador). A cobertura padrão do HMIS usa populações de área de influência, que são frequentemente inexatas. Os inquéritos (DHS/MICS) fornecem uma cobertura fiável, mas apenas a cada ~5 anos ou mais.
<!-- /SLIDE -->

<!-- SLIDE:m6_6b -->
## A nossa abordagem à análise da cobertura dos serviços

A nossa abordagem deriva e valida denominadores populacionais, melhorando significativamente as estimativas de cobertura reportadas pelos sistemas HMIS.

Nos países com dados precisos, esta abordagem ajuda a identificar desigualdades subnacionais e atualiza estimativas desatualizadas, enquanto nos países com dados menos precisos as tendências continuam a fornecer informações valiosas sobre o desempenho.

Usamos estas estimativas para acompanhar as tendências recentes e as disparidades subnacionais na cobertura de serviços de saúde selecionados.
<!-- /SLIDE -->

<!-- SLIDE:m6_6c -->
## Processo analítico em duas partes

O módulo de estimativa da cobertura funciona em duas partes sequenciais:

| Parte | Componentes |
|------|------------|
| **Parte 1: Denominadores de cobertura** | Construir cadeias de denominadores candidatas, combinando os volumes do HMIS com a cobertura dos inquéritos em cada ponto de entrada e alargando-as depois com taxas demográficas. Comparar as cadeias ANC1, parto e Penta1 com o WPP da ONU a nível nacional e selecionar a cadeia cujo rácio mediano face ao WPP da ONU está mais próximo de 1,0 (a BCG só pode ser escolhida manualmente). |
| **Parte 2: Estimativas de cobertura** | Aplicar a cadeia selecionada a todos os indicadores. Projetar os valores dos inquéritos para os anos pós-inquérito usando as variações anuais do HMIS. Gerar as estimativas finais de cobertura a nível nacional e subnacional. |

<!--
NOTAS DO APRESENTADOR:
- Cobertura = serviços / população-alvo - o desafio é conhecer a população-alvo
- O HMIS usa normalmente populações de área de influência, que são frequentemente inexatas
- A nossa abordagem: derivar denominadores dos volumes do HMIS e da cobertura dos inquéritos e depois escolher uma cadeia comparando-a com o WPP da ONU
- A Parte 1 calcula os denominadores e escolhe a cadeia, a Parte 2 gera as estimativas
- Isto permite acompanhar as tendências e as disparidades subnacionais na cobertura
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_7 -->
## Exemplo de cobertura dos serviços

![Exemplo de cobertura ANC4+ h:420](../resources/diagrams_pt/coverage_example_anc4.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_8 -->
## Denominadores por tipo de serviço

Cada indicador de saúde corresponde a uma população-alvo específica:

| Serviço | População-alvo (denominador) |
|---------|--------------------------------|
| ANC1, ANC4 | Mulheres grávidas |
| Parto institucional | Nados-vivos |
| BCG | Nados-vivos |
| Penta1, Penta3 | Lactentes que sobrevivem ao período neonatal |
| Sarampo1, Sarampo2 | Lactentes que sobrevivem também ao período pós-neonatal |

<!--
NOTAS DO APRESENTADOR:
- Diferentes serviços têm diferentes populações-alvo
- ANC: mulheres grávidas (antes do parto)
- Parto, BCG: nados-vivos (no momento ou pouco depois do nascimento)
- Vacinas Penta: lactentes que sobreviveram ao período neonatal (primeiros 28 dias)
- Vacinas contra o sarampo: esses lactentes, reduzidos ainda pelas mortes pós-neonatais
- Compreender as populações-alvo é fundamental para escolher os denominadores corretos
- Os ajustes demográficos convertem uma população-alvo noutra
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_9 -->
## Relações esperadas que ajudam a estimar os denominadores

![Fluxograma da cascata de denominadores](../resources/diagrams_pt/denominator_cascade.svg)

<!--
NOTAS DO APRESENTADOR:
A cascata demográfica mostra como as populações se transformam ao longo das fases da vida
- Começar pelas gravidezes → aplicar a perda de gravidez → partos
- Partos → ajustar para gémeos → nascimentos
- Nascimentos → subtrair os nados-mortos → nados-vivos
- Nados-vivos → subtrair as mortes neonatais → elegíveis para a DPT
- Elegíveis para a DPT → subtrair as mortes pós-neonatais → elegíveis para o sarampo
- Cada etapa usa uma taxa demográfica definida no módulo Denominadores de cobertura (os valores predefinidos podem ser substituídos pelos valores do país)
- Esta lógica funciona nos dois sentidos (para a frente e para trás)

Fórmulas-chave:
- Preg = Del/(1-PLR)
- Del = Preg*(1-PLR)
- TB = Del/(1-0.5*TWR)
- Del = TB*(1-0.5*TWR)
- TB = LB/(1-SBR)
- LB = TB*(1-SBR)
- Preg = (LB*(1-0.5*TWR))/((1-SBR)*(1-PLR))

A nível provincial, usamos todos os valores predefinidos!
-->
<!-- /SLIDE -->



<!-- SLIDE:m6_10 -->
## Estimar os denominadores a partir da ANC-1

Exemplo prático. O inquérito indica que 80% das mulheres grávidas recebem ANC1. O HMIS reporta 10.000 consultas ANC1 no período, portanto 10.000 ÷ 0,80 ≈ 12.500 gravidezes. A partir das gravidezes, o FASTR percorre a cascata: gravidezes → partos (aplicar a taxa de perda de gravidez) → nascimentos (somar os gémeos) → nados-vivos (aplicar a taxa de nados-mortos) → lactentes elegíveis para a DPT e o sarampo (aplicar a mortalidade neonatal e pós-neonatal). Cada taxa é um parâmetro do módulo com um valor predefinido que pode ser substituído pelos números do próprio país. A cadeia termina com a população elegível para cada serviço a jusante (DPT, sarampo, vitamina A, vacinação completa), sem ser necessário pedir ao inquérito o valor de cada um.

![Exemplo da cascata de denominadores h:340](../resources/diagrams_pt/denominator_cascade_example.svg)

<!--
NOTAS DO APRESENTADOR:
- Percorrer o exemplo devagar: consultas ANC1 → taxa de cobertura → gravidezes → etapas da cascata
- Os 80% vêm do inquérito, os 10.000 vêm do HMIS - é a união das duas fontes de dados
- A taxa de cada etapa é específica do país; os números acima das setas no diagrama são ilustrativos
- Ponto final com as taxas predefinidas: ~11.613 crianças elegíveis para a vacinação DPT (a partir de 12.500 gravidezes)
- Os números são ilustrativos - as taxas reais variam de país para país
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_11 -->
## Derivar denominadores a partir dos pontos de entrada

Cada indicador HMIS (ANC1, partos, BCG, Penta1) serve de **ponto de entrada** para calcular denominadores. A partir de qualquer ponto de entrada, a cascata deriva outras populações nos dois sentidos:

- **Para a frente:** aplicar taxas de mortalidade/perda para descer na cascata
  - *Exemplo:* elegíveis para a DPT → elegíveis para Sarampo1 → elegíveis para Sarampo2
- **Para trás:** inverter as taxas de mortalidade (voltar a somar as mortes) para subir na cascata
  - *Exemplo:* Penta1 → nados-vivos → nascimentos → gravidezes

Isto dá-nos **várias estimativas independentes do denominador** para cada população-alvo. A plataforma mantém depois uma cadeia, comparando as cadeias ANC1, parto e Penta1 com o WPP da ONU.

<!--
NOTAS DO APRESENTADOR:
- Cada indicador HMIS pode servir de ponto de entrada para o cálculo do denominador
- A cascata funciona nos dois sentidos - para a frente e para trás
- Para a frente: aplicar taxas de mortalidade para obter as populações a jusante
- Para trás: inverter a lógica (voltar a somar as mortes) para obter as populações a montante
- Exemplo: a partir da Penta1, pode estimar-se os nados-vivos, depois os nascimentos e depois as gravidezes
- Vários pontos de entrada dão-nos várias estimativas independentes do denominador
- Ter várias estimativas permite compará-las; é mantida uma cadeia, a mais próxima do WPP da ONU
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_13 -->
## Metodologia de seleção do denominador

O FASTR constrói **quatro cadeias de denominadores candidatas**, cada uma ancorada num serviço HMIS de ponto de entrada diferente (ANC1, partos, BCG, Penta1). Para cada cadeia, a plataforma:

1. **Calcula retroativamente a população do ponto de entrada**, combinando o volume do serviço HMIS com a cobertura do inquérito mais recente para esse serviço. (Exemplo: volume de ANC1 ÷ cobertura de ANC1 no inquérito → gravidezes estimadas.)
2. **Prolonga-a através da cascata demográfica**, usando parâmetros específicos do país — perda de gravidez, nados-mortos, mortalidade neonatal e pós-neonatal — para derivar as outras populações-alvo de que a cadeia precisa (nados-vivos, lactentes sobreviventes, etc.).

Para escolher entre as cadeias ANC1, parto e Penta1, a plataforma compara cada uma com as **Perspectivas da População Mundial das Nações Unidas (WPP da ONU)** a nível nacional, em todos os anos em que ambos existem, e seleciona a cadeia cujo rácio mediano face ao WPP da ONU está mais próximo de 1,0. A cadeia BCG é apenas nacional, pelo que fica fora da escolha automática e só pode ser escolhida manualmente.

**Uma cadeia, aplicada de forma uniforme.** A cadeia escolhida é depois usada para todos os indicadores e todos os níveis geográficos.

**Substituição pelo utilizador.** No módulo Estimativas de cobertura, um analista pode substituir a seleção automática com o parâmetro **Denominador a utilizar em todos os cálculos de cobertura** (`anc1`, `delivery`, `bcg` ou `penta1`) se considerações programáticas justificarem uma escolha diferente.

<!--
NOTAS DO APRESENTADOR:
- A lógica de seleção está na função select_best_chain() do m005.
- O WPP da ONU é a *âncora* usada para comparar as cadeias; os inquéritos NÃO são o critério de seleção.
- Rácio mediano mais próximo de 1,0 = cadeia cuja população calculada corresponde, em média, mais de perto ao WPP da ONU.
- Os rácios agrupam todos os anos em que existem tanto o valor da cadeia como o do WPP da ONU, para as gravidezes, os nados-vivos e os lactentes elegíveis para a DPT. A BCG não faz parte da escolha automática.
- Uma cadeia aplica-se a TODOS os indicadores da análise - não há cadeias diferentes por indicador.
- A mesma cadeia aplica-se a TODOS os níveis geográficos (nacional, admin2, admin3).
- Os utilizadores podem substituí-la manualmente através do parâmetro DENOMINATOR_CHAIN no m006.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_14 -->
## Resultado da cobertura: tendências nacionais

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Cobertura nacional h:320](../resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que se vê:** gráfico de linhas que mostra a cobertura ao longo do tempo. Preto = inquérito, Cinzento = derivado do HMIS, Vermelho = projetado.

**Fórmula:** % de cobertura = (serviços / população-alvo) × 100

**Interpretação:** compare os valores do HMIS e dos inquéritos — grandes diferenças sugerem problemas de denominador. Os valores projetados prolongam os inquéritos usando as tendências do HMIS.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_14b -->
<!-- _class: output -->
## Resultado da cobertura: comparação subnacional

<div class="output-layout">
<div class="output-viz">

![Cobertura subnacional h:320](../resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

</div>
<div class="output-text">

**O que se vê:** estimativas de cobertura por área subnacional, que permitem a comparação geográfica.

**Fórmula:** % de cobertura = (serviços / população-alvo) × 100

**Interpretação:** identificar as áreas de baixa cobertura para definir prioridades. Uma cobertura >100% sugere subestimação do denominador ou dupla contagem.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_19 -->
## Módulo de cobertura: parâmetros de configuração

<div style="font-size: 0.8em;">

| Parâmetro | Descrição |
|-----------|-------------|
| **Valor de contagem a utilizar** | Que contagem ajustada usar no cálculo da cobertura |
| **Nível para o qual calcular a cobertura** | Níveis geográficos da estimativa da cobertura: nacional, provincial (área administrativa 2) ou distrital (área administrativa 3) |
| **Taxa de perda de gravidez** | Proporção de gravidezes que terminam em perda antes do parto |
| **Taxa de gémeos** | Proporção de partos que resultam em gémeos |
| **Taxa de nados-mortos** | Proporção de nascimentos que são nados-mortos |
| **Taxa de mortalidade neonatal** | Mortes nos primeiros 28 dias por nado-vivo |
| **Taxa de mortalidade pós-neonatal** | Mortes entre os 28 dias e 1 ano por nado-vivo |
| **Taxa de mortalidade infantil** | Mortes antes de 1 ano de idade por nado-vivo |
| **Taxa de mortalidade de menores de 5 anos** | Mortes antes dos 5 anos por nado-vivo |

</div>

As taxas de mortalidade específicas do país podem ser obtidas nos relatórios DHS, no UN IGME ou nas estatísticas vitais nacionais.

<!--
NOTAS DO APRESENTADOR:
- Os parâmetros de configuração controlam o cálculo dos denominadores
- Variável de contagem: que dados ajustados usar (predefinição: ajustada para valores atípicos)
- Níveis de análise: nacional, provincial, distrital - escolher com base na qualidade dos dados
- Taxas demográficas: são fornecidos valores predefinidos (por ex. neonatal 0.03, pós-neonatal 0.02, infantil 0.05, menores de 5 anos 0.07), mas devem ser usados valores específicos do país
- Fontes das taxas: relatórios DHS, estimativas do UN IGME, estatísticas vitais nacionais
- As taxas de mortalidade afetam significativamente o cálculo dos denominadores
- Maior mortalidade = denominadores de população sobrevivente mais pequenos
-->
<!-- /SLIDE -->

<!-- ═══════════════════════════════════════════════════════════════════════════
     DIAPOSITIVOS CONDENSADOS: Métodos + Interpretação combinados
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m6_s3 -->
## O que é a cobertura?

Em linguagem simples, a **cobertura** diz-lhe que proporção das pessoas que precisavam de um serviço o recebeu efetivamente. É uma percentagem: serviços prestados divididos pela população-alvo, vezes 100.

Uma cobertura elevada significa que o sistema está a chegar à maioria das pessoas a quem deve chegar. Uma cobertura baixa significa que pessoas que precisavam do serviço não o obtiveram — ou não estava disponível, ou não era acessível, ou não foi utilizado.

---

## Cobertura: o problema do denominador

O numerador é fácil — é o que as unidades sanitárias reportam no DHIS2. Mas o **denominador** (quantas pessoas precisavam do serviço) não está no DHIS2. Sem ele, é possível contar os serviços prestados, mas não dizer que proporção da população isso representa.

![Equação da cobertura h:280](../resources/diagrams_pt/coverage_equation.svg)

---

## Denominadores por tipo de serviço

O denominador não é um número único — é um grupo diferente para cada serviço. A ANC mede-se face às gravidezes, a BCG face aos nados-vivos, a Penta face aos lactentes sobreviventes.

<div style="font-size: 0.85em;">

| Serviço | População-alvo (denominador) |
|---|---|
| **ANC1, ANC4** | Mulheres grávidas no período |
| **Parto assistido por pessoal qualificado** | Nados-vivos |
| **Cuidados pós-natais — mãe** | Nados-vivos |
| **BCG (ao nascer)** | Nados-vivos |
| **PENTA1, PENTA3** | Lactentes sobreviventes da coorte elegível pela idade |
| **Sarampo 1 (9 meses)** | Lactentes sobreviventes com 9–12 meses de idade |
| **PNC1 — recém-nascido** | Nados-vivos |

</div>

---

## Como o FASTR deduz o denominador

O FASTR percorre a cadeia em sentido inverso para estimar a população-alvo a partir do que as unidades sanitárias já reportam.

**Exemplo.** Um inquérito indica que 80% das mulheres grávidas recebem ANC1. O HMIS reporta 10.000 consultas ANC1. Há, portanto, cerca de **10.000 ÷ 0,80 = 12.500 gravidezes** nesse período.

A partir do número de gravidezes, a cascata demográfica dá os partos, os nados-vivos e os lactentes sobreviventes — usando taxas específicas do país para as perdas de gravidez, os nados-mortos, os gémeos e a mortalidade infantil.

![A cadeia de cálculo do denominador h:320](../resources/diagrams_pt/denominator_cascade_example.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3c -->
## Exemplo de cobertura dos serviços: ANC4+

O que entra na taxa de cobertura de um indicador. **Numerador** = o número de mulheres grávidas com quatro ou mais consultas pré-natais, retirado diretamente do DHIS2. **Denominador** = o número total de gravidezes na população durante o mesmo período.

O numerador é fácil: as unidades sanitárias reportam-no todos os meses. O denominador é a parte difícil: o DHIS2 não contém uma contagem de gravidezes. Sem um denominador defensável, a percentagem de cobertura não tem significado.

Os próximos diapositivos explicam como o FASTR constrói esse denominador a partir dos dados de que dispõe.

![Fórmula da cobertura para ANC4+ h:280](../resources/diagrams_pt/coverage_example_anc4.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3f -->
## Quatro pontos de entrada e uma referência

O FASTR constrói o denominador a partir dos dados de que dispõe. Quatro cadeias ancoram-se num serviço HMIS de rotina cuja cobertura é conhecida através dos inquéritos; as projeções demográficas da ONU servem de referência.

- **ANC1** → calcula retroativamente as gravidezes
- **Parto institucional** → calcula retroativamente os nados-vivos
- **Vacinação BCG** → calcula retroativamente os nados-vivos *(apenas nacional, só escolhida manualmente)*
- **Vacinação Penta1** → calcula retroativamente os lactentes elegíveis para a DPT
- **Perspectivas da População Mundial das Nações Unidas** → projeções nacionais de nascimentos e lactentes, usadas para comparar as cadeias *(nunca escolhidas como denominador)*

Cada cadeia produz uma cascata de denominadores completa para todos os outros indicadores. O FASTR compara as cadeias ANC1, parto e Penta1 com o WPP da ONU e mantém a mais próxima — ver os próximos diapositivos.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3ga -->
## Usar as relações demográficas para estimar os denominadores

Quando se tem um ponto de entrada — por exemplo, o número de gravidezes a partir da ANC1 — é possível encadear rácios demográficos para calcular a população-alvo de todos os outros serviços. Cada seta da cascata é uma taxa definida no módulo, com um valor predefinido que pode ser substituído por números nacionais (DHS, UN IGME, estatísticas vitais):

- Gravidezes → nados-vivos usa as taxas de perda de gravidez, de gémeos e de nados-mortos
- Nados-vivos → lactentes elegíveis para a DPT usa a mortalidade neonatal
- Lactentes elegíveis para a DPT → crianças elegíveis para o sarampo usa a mortalidade pós-neonatal

Combinando a cadeia, o FASTR consegue deduzir o denominador de qualquer serviço a partir de qualquer dado de entrada.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3h -->
## Relações esperadas que ajudam a estimar os denominadores

![Fluxograma da cascata de denominadores](../resources/diagrams_pt/denominator_cascade.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3j -->
## Quatro cadeias paralelas, vence a que melhor se ajusta

A ANC1 não é o único ponto de entrada. O FASTR faz o mesmo cálculo retroativo a partir de **quatro serviços diferentes**:

- **ANC1** → estima as gravidezes
- **Parto institucional** → estima os nados-vivos
- **BCG** → estima os nados-vivos *(apenas nacional)*
- **Penta1** → estima os lactentes elegíveis para a DPT

Cada ponto de entrada produz uma cascata completa. O FASTR compara depois as cadeias ANC1, parto e Penta1 com as Perspectivas da População Mundial das Nações Unidas e **mantém a cadeia cujo rácio mediano está mais próximo de 1,0**. A BCG fica fora desta escolha automática e só pode ser escolhida manualmente. A cadeia selecionada é depois aplicada de forma uniforme a todos os indicadores, para que as estimativas de cobertura em todo o país sejam internamente coerentes.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3g -->
## Como o FASTR estima a cobertura

Juntando as peças, o FASTR estima a cobertura em três passos:

1. **Construir os denominadores de várias formas.** Calcular retroativamente as populações-alvo a partir de cada ponto de entrada HMIS de rotina (ANC1, parto institucional, BCG, Penta1), combinando os volumes de serviços com os valores de cobertura dos inquéritos. *Exemplo: 10.000 consultas ANC1 com uma cobertura de 80% no inquérito implicam ~12.500 gravidezes.* Em paralelo, derivar denominadores a partir das projeções demográficas da ONU.

2. **Selecionar a melhor cadeia.** Comparar, ano a ano, os denominadores das cadeias ANC1, parto e Penta1 com os projetados pela ONU. A cadeia cujo rácio mediano está mais próximo de 1,0 é mantida e aplicada de forma uniforme a todos os indicadores.

3. **Projetar a cobertura para a frente.** Ancorar no último valor de inquérito disponível e aplicar as tendências anuais do HMIS para prolongar as estimativas de cobertura pelos anos posteriores ao inquérito.

> Os inquéritos ancoram o cálculo retroativo; o WPP da ONU arbitra entre as cadeias; as tendências do HMIS levam a estimativa para a frente.
<!-- /SLIDE -->

<!-- SLIDE:m6_s4 -->
## Resultado da cobertura: tendências nacionais

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Cobertura nacional h:320](../resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que se vê:** gráfico de linhas que mostra a cobertura ao longo do tempo. Preto = inquérito, Cinzento = derivado do HMIS, Vermelho = projetado.

**Fórmula:** % de cobertura = (serviços / população-alvo) × 100

**Interpretação:** compare os valores do HMIS e dos inquéritos - grandes diferenças sugerem problemas de denominador. Os valores projetados prolongam os inquéritos usando as tendências do HMIS.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_s4b -->
<!-- _class: output -->
## Resultado da cobertura: comparação subnacional

<div class="output-layout">
<div class="output-viz">

![Cobertura subnacional h:320](../resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

</div>
<div class="output-text">

**O que se vê:** estimativas de cobertura por área subnacional, que permitem a comparação geográfica.

**Fórmula:** % de cobertura = (serviços / população-alvo) × 100

**Interpretação:** identificar as áreas de baixa cobertura para definir prioridades. Uma cobertura >100% sugere subestimação do denominador ou dupla contagem.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Dois resultados apresentados: tendências nacionais e comparação subnacional
- Nacional: comparar HMIS (cinzento), inquérito (preto), projetado (vermelho)
- A diferença entre o HMIS e o inquérito indica a precisão do denominador
- Subnacional: identificar disparidades geográficas para definir prioridades
- Cobertura >100%: denominador demasiado pequeno ou serviços contados duas vezes
- Cobertura muito baixa: denominador demasiado grande ou subnotificação
- Usar estes resultados para orientar o planeamento dos programas e a afetação de recursos
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s6 -->
## O que o processo FASTR acrescenta ao DHIS2

O DHIS2 guarda os dados; o FASTR transforma-os nas análises que acabou de ver. Três contributos, que correspondem aos três subtemas desta secção:

- **Volumes ajustados pela qualidade.** Os valores atípicos e as lacunas de reporte são corrigidos antes de qualquer análise, pelo que as tendências, alterações e perturbações que lê refletem a prestação de serviços — e não ruído dos dados.
- **Deteção de perturbações.** Os volumes de serviços são comparados com o ritmo esperado de cada indicador (tendência de longo prazo + sazonalidade). As quedas e os excedentes reais são assinalados automaticamente; o ruído de um único mês não é.
- **Cobertura com um denominador derivado.** Os denominadores são calculados retroativamente a partir dos pontos de entrada do HMIS e comparados com as Perspectivas da População Mundial das Nações Unidas, o que dá um valor de cobertura mais defensável do que basear-se apenas nas populações de área de influência.

O mesmo processo corre todos os trimestres, pelo que os países obtêm resultados com um ritmo regular, em vez de esperarem por uma análise pontual.
<!-- /SLIDE -->

<!-- SLIDE:m6_s7 -->
## Mensagem principal

> "O FASTR não lhe dará todas as respostas, mas pode dizer-lhe **onde procurar**."

**O que o FASTR pode fazer:**

- Analisar a utilização dos serviços e as tendências de cobertura nas áreas subnacionais e ao longo do tempo
- Avaliar a prontidão dos serviços das unidades de cuidados de saúde primários e obter retorno atempado dos gestores das unidades sanitárias
- Identificar "sinais de alerta" que precisam de acompanhamento imediato

**Estes dados permitem-lhe:**

- **Orientar recursos** para programas, serviços ou distritos que estão a ficar para trás
- **Corrigir o rumo** quando os programas não estão a atingir os resultados pretendidos
- **Identificar desvios positivos** com que aprender
- **Compreender as causas profundas** através da triangulação com outras fontes de dados
<!-- /SLIDE -->

<!-- SLIDE:m6_20 -->
## O que o processo FASTR acrescenta ao DHIS2

O DHIS2 guarda os dados; o FASTR transforma-os nas análises que acabou de ver. Três contributos, que correspondem aos três subtemas desta secção:

- **Volumes ajustados pela qualidade.** Os valores atípicos e as lacunas de reporte são corrigidos antes de qualquer análise, pelo que as tendências, alterações e perturbações que lê refletem a prestação de serviços — e não ruído dos dados.
- **Deteção de perturbações.** Os volumes de serviços são comparados com o ritmo esperado de cada indicador (tendência de longo prazo + sazonalidade). As quedas e os excedentes reais são assinalados automaticamente; o ruído de um único mês não é.
- **Cobertura com um denominador derivado.** Os denominadores são calculados retroativamente a partir dos pontos de entrada do HMIS e comparados com as Perspectivas da População Mundial das Nações Unidas, o que dá um valor de cobertura mais defensável do que basear-se apenas nas populações de área de influência.

O mesmo processo corre todos os trimestres, pelo que os países obtêm resultados com um ritmo regular, em vez de esperarem por uma análise pontual.
<!-- /SLIDE -->

<!-- SLIDE:m6_21 -->
## Mensagem principal

> "O FASTR não lhe dará todas as respostas, mas pode dizer-lhe **onde procurar**."

**O que o FASTR pode fazer:**

- Analisar a utilização dos serviços e as tendências de cobertura nas áreas subnacionais e ao longo do tempo
- Avaliar a prontidão dos serviços das unidades de cuidados de saúde primários e obter retorno atempado dos gestores das unidades sanitárias
- Identificar "sinais de alerta" que precisam de acompanhamento imediato

**Estes dados permitem-lhe:**

- **Orientar recursos** para programas, serviços ou distritos que estão a ficar para trás
- **Corrigir o rumo** quando os programas não estão a atingir os resultados pretendidos
- **Identificar desvios positivos** com que aprender
- **Compreender as causas profundas** através da triangulação com outras fontes de dados
<!-- /SLIDE -->
