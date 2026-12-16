<!-- AUTO-TRANSLATED from 05_data_quality_adjustment.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Ajustamento da qualidade dos dados

## Contexto e objetivo

### Objetivo do módulo

O módulo Ajustes da qualidade dos dados aborda duas limitações comuns dos dados de rotina das unidades sanitárias: valores extremos resultantes de erros de comunicação ou de introdução de dados (**valores atípicos**) e lacunas resultantes de comunicação incompleta (**dados em falta**). Em vez de excluir as observações afetadas, o módulo substitui estes valores por estimativas derivadas estatisticamente e informadas pelos padrões históricos de comunicação de cada unidade sanitária.

O processo de ajuste aplica métodos de suavização de séries temporais que se baseiam nas tendências observadas e na sazonalidade dos dados ao nível das unidades sanitárias. As médias móveis e os perfis históricos específicos de cada unidade sanitária são utilizados para corrigir valores anómalos, preservando os padrões subjacentes de prestação de serviços.

Para apoiar a transparência e a flexibilidade analítica, o módulo gera quatro conjuntos de dados paralelos: dados não ajustados, dados apenas com correções de valores atípicos, dados apenas com valores em falta imputados e dados com ambos os ajustes aplicados. Isto permite aos utilizadores avaliar a sensibilidade dos resultados a diferentes pressupostos de qualidade dos dados e selecionar o conjunto de dados mais adequado ao seu objetivo analítico.

### Fundamentação analítica

Os dados de rotina do sistema de informação de gestão da saúde (HMIS) contêm frequentemente erros de comunicação e lacunas que podem distorcer as tendências observadas e obscurecer os padrões subjacentes na prestação de serviços. Os valores extremos podem criar picos artificiais nos volumes de serviços, enquanto a comunicação incompleta pode resultar em declínios aparentes que refletem problemas de qualidade dos dados e não verdadeiras mudanças na prestação de serviços. Estas limitações são particularmente importantes quando os dados do HMIS são utilizados para o acompanhamento do desempenho, a comparação entre unidades geográficas ou a análise de tendências.

Ao tratar sistematicamente os valores atípicos e os dados em falta antes da análise, este módulo melhora a consistência e a interpretabilidade dos dados do HMIS. Isto ajuda a garantir que os resultados analíticos subsequentes se baseiam em padrões de prestação de serviços observados e não em artefactos introduzidos pela variabilidade da comunicação ou por limitações de qualidade dos dados.

### Pontos-chave

| Componente | Detalhes |
|-----------|---------|
| **Entradas** | Dados brutos do HMIS (`hmis_ISO3.csv`)<br>Sinalizadores de valores atípicos do módulo Avaliação da qualidade dos dados (`M1_output_outliers.csv`)<br>Sinalizadores de completude do módulo Avaliação da qualidade dos dados (`M1_output_completeness.csv`) |
| **Saídas** | Dados ajustados ao nível da unidade sanitária (`M2_adjusted_data.csv`)<br>Dados agregados subnacionais (`M2_adjusted_data_admin_area.csv`)<br>Dados agregados nacionais (`M2_adjusted_data_national.csv`)<br>Metadados de exclusão (`M2_low_volume_exclusions.csv`) |
| **Finalidade** | Substituir valores atípicos e preencher dados em falta utilizando padrões históricos específicos de cada unidade sanitária; produz quatro cenários de ajuste (nenhum, apenas valores atípicos, apenas completude, ambos) |

---

## Fluxo de trabalho analítico

### Visão geral das etapas analíticas

O módulo aplica um processo padronizado em várias etapas para ajustar os dados de rotina das unidades sanitárias, preservando os padrões subjacentes de prestação de serviços:

**Etapa 1: Carregar e preparar os dados**
O módulo integra três entradas: volumes de serviços comunicados ao nível da unidade sanitária (`hmis_ISO3.csv`), sinalizadores de valores atípicos que identificam valores anómalos (`M1_output_outliers.csv` do módulo Avaliação da qualidade dos dados) e sinalizadores de completude que indicam meses com comunicação incompleta (`M1_output_completeness.csv` do módulo Avaliação da qualidade dos dados). Os indicadores para os quais o ajuste não é adequado (qualquer indicador cujo nome contenha `death`, `still_birth` ou `stillbirth`, sem distinção entre maiúsculas e minúsculas) são identificados e excluídos das etapas de ajuste subsequentes.

**Etapa 2: Identificar indicadores de baixo volume**
Antes de aplicar quaisquer ajustes, cada indicador é avaliado quanto à suficiência do volume. Os indicadores que nunca atingem 100 eventos comunicados em qualquer mês ao longo da série temporal completa (`count >= 100`) são assinalados e excluídos do ajuste, uma vez que os métodos de suavização estatística não são significativos para indicadores com contagens consistentemente baixas. A lista de indicadores de baixo volume excluídos é guardada em `M2_low_volume_exclusions.csv`.

**Etapa 3: Ajustar os valores atípicos**
Para as observações assinaladas como valores atípicos, o módulo calcula valores de substituição com base nos padrões históricos de comunicação da própria unidade sanitária. Um conjunto hierárquico de métodos é aplicado sequencialmente:

- Média móvel centrada de sete meses (o próprio mês, com os três meses anteriores e os três meses seguintes)

- Média móvel prospetiva de sete meses (o mês e os seis meses seguintes)

- Média móvel retrospetiva de sete meses (o mês e os seis meses anteriores)

Uma média móvel só é utilizada se pelo menos três dos seus sete meses tiverem valores válidos.

- Mesmo mês do calendário do ano anterior

- Média histórica específica da unidade sanitária

**Etapa 4: Preencher os dados em falta e incompletos**
Para os meses identificados como em falta ou incompletos, os valores são imputados utilizando a mesma sequência aplicada ao ajuste de valores atípicos: médias móveis centrada, prospetiva e retrospetiva, depois o mesmo mês do ano anterior e, por fim, a média da unidade sanitária. Esta abordagem evita quedas artificiais para zero causadas por lacunas temporárias na comunicação, mantendo a coerência com as tendências específicas de cada unidade sanitária.

Só são preenchidos os meses dentro do período de comunicação ativo da unidade sanitária. Os meses em que a unidade sanitária estava inativa (seis ou mais meses consecutivos em falta antes da sua primeira comunicação ou depois da última) e os indicadores que a unidade sanitária nunca comunicou não são preenchidos, porque não constam da saída de completude do módulo Avaliação da qualidade dos dados.

**Etapa 5: Criar vários cenários**
Para apoiar a transparência e a análise de sensibilidade, o módulo produz quatro conjuntos de dados paralelos:

- Dados não ajustados (valores originais comunicados)

- Dados apenas com ajustes de valores atípicos

- Dados apenas com ajustes para comunicação em falta ou incompleta

- Dados com ajustes de valores atípicos e de completude aplicados

**Etapa 6: Agregar aos níveis geográficos**
Após o ajuste, os dados ao nível das unidades sanitárias são agregados aos níveis subnacional e nacional. Todos os cenários de ajuste são preservados em cada nível geográfico, permitindo a análise a diferentes escalas administrativas.

**Etapa 7: Exportar os resultados**
O módulo gera ficheiros de saída estruturados para os conjuntos de dados ao nível das unidades sanitárias, subnacional e nacional, juntamente com um ficheiro de metadados que documenta os indicadores excluídos do ajuste e os motivos da sua exclusão.

### Diagrama de fluxo de trabalho

<iframe src="../resources/diagrams/mod2_workflow.html" width="100%" height="800" style="border: 1px solid #ccc; border-radius: 4px;" title="Ajustes da qualidade dos dados: fluxo de trabalho interativo"></iframe>

### Pontos de decisão chave

**Identificação dos valores sujeitos a ajuste**

O módulo aplica ajustes a duas categorias de observações:

- Valores assinalados como atípicos pelos procedimentos de deteção estatística implementados no módulo Avaliação da qualidade dos dados
- Valores correspondentes a meses identificados como incompletos ou em falta devido a lacunas na comunicação, dentro do período de comunicação ativo da unidade sanitária

Os meses em que uma unidade sanitária estava inativa e os indicadores que uma unidade sanitária nunca comunicou não são preenchidos. Isto é importante na leitura dos volumes ajustados para a completude: uma unidade sanitária que deixou de comunicar durante seis meses ou mais no fim da série não acrescenta nada para esses meses.

Certos indicadores são explicitamente excluídos do ajuste:

- Indicadores de mortalidade e de nados-mortos (qualquer `indicator_common_id` cujo nome contenha `death`, `still_birth` ou `stillbirth`, sem distinção entre maiúsculas e minúsculas, abrangendo óbitos de menores de cinco anos, óbitos maternos, óbitos neonatais, nados-mortos, etc.), uma vez que representam eventos discretos para os quais a suavização ou a imputação não são adequadas
- Indicadores de baixo volume que nunca atingem 100 eventos comunicados em qualquer mês, para os quais o ajuste estatístico não é significativo

**Seleção do cenário de ajuste**

O módulo gera quatro cenários de ajuste para acomodar diferentes contextos analíticos e condições de qualidade dos dados:

- **Sem ajuste**: mantém os valores comunicados e é adequado para exercícios de validação ou contextos em que a qualidade dos dados é avaliada como elevada
- **Apenas ajuste de valores atípicos**: aplica correções quando estão presentes valores extremos, mas a completude da comunicação é estável
- **Apenas ajuste de completude**: aborda as lacunas na comunicação, preservando os valores comunicados nos períodos com dados completos
- **Ajustes de valores atípicos e de completude**: aplica ambas as correções quando existem limitações de qualidade dos dados nas duas dimensões

### Processamento de dados e resultados

**Estrutura de entrada**
O módulo recebe os volumes mensais de serviços ao nível da unidade sanitária, juntamente com os sinalizadores de qualidade dos dados gerados no módulo Avaliação da qualidade dos dados, incluindo os indicadores de valores atípicos e o estado de completude. Cada combinação unidade sanitária–indicador–mês é tratada como uma observação distinta para potencial ajuste.

**Aplicação dos ajustes**
Com base no cenário selecionado, são geradas contagens de serviços ajustadas. As observações assinaladas como atípicas são substituídas por valores derivados de médias históricas específicas da unidade sanitária, excluindo os períodos anómalos. Para os meses com comunicação incompleta ou em falta, os valores são imputados utilizando padrões históricos ao nível da unidade sanitária para manter a continuidade da série temporal.

**Geração de conjuntos de dados paralelos**
São produzidas quatro versões paralelas das contagens ajustadas: valores não ajustados, valores ajustados para valores atípicos, valores ajustados para a completude e valores com ambos os ajustes aplicados. Esta estrutura permite que as análises a jusante avaliem explicitamente a sensibilidade a diferentes pressupostos de qualidade dos dados.

**Agregação e estrutura dos resultados**
Os dados ajustados ao nível das unidades sanitárias são agregados aos níveis distrital, subnacional e nacional, mantendo os quatro cenários de ajuste. Cada registo de saída inclui a unidade geográfica, o indicador, o período de tempo e as contagens de serviços correspondentes em cada cenário, apoiando uma análise flexível para diferentes casos de utilização e objetivos analíticos.

### Resultados da análise e visualização

A análise FASTR gera quatro resultados visuais principais que comparam os volumes de serviços antes e depois dos ajustes:

**1. Impacto do ajuste de valores atípicos**

Tabela em mapa de calor (**Tabela de impacto do ajuste de valores atípicos**) que mostra a variação percentual do volume de serviços devida ao ajuste de valores atípicos, por indicador e área geográfica.

![Variação percentual do volume devida ao ajuste de valores atípicos.](resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

**2. Impacto do ajuste de completude**

Tabela em mapa de calor (**Tabela de impacto do ajuste de completude**) que mostra a variação percentual do volume de serviços devida ao ajuste de completude (dados em falta), por indicador e área geográfica.

![Variação percentual do volume devida ao ajuste de completude.](resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

**3. Impacto do ajuste combinado**

Tabela em mapa de calor (**Tabela de impacto do ajuste combinado**) que mostra a variação percentual do volume de serviços quando são aplicados os ajustes de valores atípicos e de completude.

![Variação percentual do volume devida aos ajustes de valores atípicos e de completude.](resources/default_outputs/Default_3._Percent_change_in_volume_due_to_both_outlier_and_completeness_adjustment.png)

**4. Comparação dos ajustes de qualidade dos dados**

Gráfico de linhas que compara o volume anual de serviços em cada um dos quatro cenários (volume comunicado, ajustado para valores atípicos, ajustado para a completude, ajustado para valores atípicos e completude), com um painel por indicador.

**Guia de interpretação**

Para todos os mapas de calor (resultados 1-3):

- **Linhas**: áreas geográficas (zonas/regiões)
- **Colunas**: indicadores de saúde
- **Valores**: dimensão da variação do volume de serviços após o ajuste, como proporção do volume comunicado: |não ajustado − ajustado| / não ajustado. O valor nunca é negativo: mostra quanto o volume mudou, não em que sentido

Para o mapa de calor do ajuste de valores atípicos (resultado 1):

- A substituição dos valores atípicos normalmente reduz o volume, porque a maioria dos valores assinalados é invulgarmente elevada
- Valores próximos de zero indicam que foram detetados poucos valores atípicos

Para o mapa de calor do ajuste de completude (resultado 2):

- O preenchimento dos meses em falta aumenta o volume
- Valores próximos de zero indicam que a comunicação já estava completa

Para o mapa de calor do ajuste combinado (resultado 3):

- Mostra a dimensão da variação líquida após ambos os ajustes
- A etapa dos valores atípicos normalmente reduz o volume e a etapa da completude aumenta-o, pelo que os dois efeitos se podem anular parcialmente. Um valor pequeno nem sempre significa poucos ajustes; compare com os resultados 1 e 2

Para o gráfico de comparação (resultado 4):

- Mostra o sentido de cada ajuste: se cada linha ajustada fica acima ou abaixo do volume comunicado

---

## Referência pormenorizada

### Parâmetros de configuração

**O módulo Ajustes da qualidade dos dados não tem parâmetros em Predefinições dos módulos**: os ajustes são executados com a mesma lógica interna para cada pacote de resultados. As configurações documentadas abaixo estão fixas no código do módulo e são descritas aqui por transparência, não para configuração.

??? "Indicadores excluídos (fixos no código)"

    Alguns indicadores são excluídos de todos os ajustes devido à sua natureza sensível. A exclusão é feita através de uma correspondência de expressão regular, sem distinção entre maiúsculas e minúsculas, sobre `indicator_common_id`:

    ```r
    EXCLUDED_PATTERN <- "death|still_?birth"
    ```

    Isto corresponde a qualquer indicador cujo nome contenha `death` (por exemplo, `u5_deaths`, `maternal_deaths`, `neonatal_deaths`), `still_birth` ou `stillbirth`. Para estes indicadores, o `count` bruto original é preservado em cada coluna de cenário (`count_final_none`, `count_final_outliers`, `count_final_completeness`, `count_final_both`).

    **Fundamentação**: as contagens de mortalidade e de nados-mortos não devem ser suavizadas nem imputadas, uma vez que representam eventos discretos que podem ter uma variação temporal genuína. O seu ajuste pode ocultar padrões epidemiológicos importantes ou sinais de surtos.

??? "Exclusões de baixo volume (fixas no código)"

    Os indicadores são também automaticamente excluídos do **ajuste** se nenhuma observação unidade sanitária-mês atingir 100 (`count >= 100`) em qualquer parte do conjunto de dados. Isto evita um ajuste estatístico sem sentido em indicadores com contagens consistentemente baixas. Os indicadores de baixo volume excluídos têm o seu `count` bruto preservado nas quatro colunas de cenário, tal como os indicadores de mortalidade e de nados-mortos excluídos.

    **Lógica de exclusão**:

    ```r
    low_volume_check <- raw_data[, .(has_volume = any(count >= 100, na.rm = TRUE)),
                                 by = indicator_common_id]
    low_volume_check[, low_volume_exclude := !has_volume]
    LOW_VOLUME_INDICATORS <- low_volume_check[has_volume == FALSE, indicator_common_id]
    ```

    A lista completa (com um sinalizador `low_volume_exclude` TRUE/FALSE por indicador) é guardada em `M2_low_volume_exclusions.csv` por transparência.

??? "Configuração da janela móvel (fixa no código)"

    O módulo utiliza uma **janela de 7 meses** para todas as médias móveis (`WINDOW_MONTHS <- 7`; uma largura ímpar, para que a janela centrada seja simétrica). Uma janela só é utilizada se pelo menos 3 dos seus 7 meses tiverem valores válidos (`MIN_VALID_MONTHS <- 3`). Esta escolha equilibra:

    **Vantagens**:

    - Capta tendências de médio prazo
    - Reduz o impacto das flutuações de curto prazo
    - Pontos de dados suficientes para médias estáveis
    - Funciona bem tanto para indicadores estáveis como sazonais

    **Desvantagens**:

    - Pode não captar mudanças rápidas na prestação de serviços
    - Pode suavizar em excesso em casos de mudanças programáticas genuínas
    - Exige pelo menos 3 meses válidos na janela; caso contrário, é tentado o método seguinte

### Especificações de entrada/saída

??? "Ficheiros de entrada"

    O módulo requer três ficheiros de entrada de etapas de processamento anteriores:

    | Ficheiro | Fonte | Descrição | Variáveis-chave |
    |------|--------|-------------|---------------|
    | `hmis_ISO3.csv` | Dados brutos do HMIS | Volumes de serviços ao nível da unidade sanitária | `facility_id`, `indicator_common_id`, `period_id`, `count`, colunas de áreas administrativas |
    | `M1_output_outliers.csv` | Módulo Avaliação da qualidade dos dados | Sinalizadores de valores atípicos para cada combinação unidade sanitária-mês-indicador | `facility_id`, `indicator_common_id`, `period_id`, `outlier_flag` |
    | `M1_output_completeness.csv` | Módulo Avaliação da qualidade dos dados | Sinalizadores de completude para cada combinação unidade sanitária-mês-indicador | `facility_id`, `indicator_common_id`, `period_id`, `completeness_flag` |

??? "Estrutura dos dados de entrada"

    **Dados brutos do HMIS (`hmis_ISO3.csv`)**:

    ```text
    facility_id | admin_area_1 | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count
    ------------|--------------|--------------|--------------|-----------|---------------------|-------
    FAC001      | ISO3         | Province_A   | District_A   | 202301    | anc1                | 145
    FAC001      | ISO3         | Province_A   | District_A   | 202302    | anc1                | 152
    FAC001      | ISO3         | Province_A   | District_A   | 202303    | anc1                | 890  # Outlier
    ```

    Não existe nenhuma linha para 202304: a unidade sanitária não comunicou nesse mês.

    **Sinalizadores de valores atípicos (`M1_output_outliers.csv`)**:

    ```text
    facility_id | indicator_common_id | period_id | outlier_flag
    ------------|---------------------|-----------|-------------
    FAC001      | anc1                | 202301    | 0
    FAC001      | anc1                | 202302    | 0
    FAC001      | anc1                | 202303    | 1           # Flagged as outlier
    ```

    **Sinalizadores de completude (`M1_output_completeness.csv`)**:

    ```text
    facility_id | indicator_common_id | period_id | completeness_flag
    ------------|---------------------|-----------|------------------
    FAC001      | anc1                | 202301    | 1             # Complete
    FAC001      | anc1                | 202302    | 1             # Complete
    FAC001      | anc1                | 202303    | 1             # Complete
    FAC001      | anc1                | 202304    | 0             # Incomplete (not reported)
    ```

??? "Ficheiros de saída"

    O módulo gera quatro ficheiros de saída:

    | Ficheiro | Nível | Descrição | Colunas-chave |
    |------|-------|-------------|-------------|
    | `M2_adjusted_data.csv` | Unidade sanitária | Volumes ajustados para todos os cenários ao nível da unidade sanitária | `facility_id`, áreas administrativas (excl. admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_admin_area.csv` | Subnacional | Volumes ajustados agregados nas áreas administrativas subnacionais | Áreas administrativas (excl. admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_national.csv` | Nacional | Volumes ajustados agregados ao nível nacional | `admin_area_1`, `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_low_volume_exclusions.csv` | Metadados | Indicadores excluídos do ajuste devido a volumes baixos | `indicator_common_id`, `low_volume_exclude` |

??? "Estrutura dos dados de saída"

    **Saída ao nível da unidade sanitária** (`M2_adjusted_data.csv`):

    ```text
    facility_id | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count_final_none | count_final_outliers | count_final_completeness | count_final_both
    ------------|--------------|--------------|-----------|---------------------|------------------|----------------------|--------------------------|------------------
    FAC001      | Province_A   | District_A   | 202301    | anc1                | 145              | 145                  | 145                      | 145
    FAC001      | Province_A   | District_A   | 202302    | anc1                | 152              | 152                  | 152                      | 152
    FAC001      | Province_A   | District_A   | 202303    | anc1                | 890              | 148.5                | 890                      | 148.5
    FAC001      | Province_A   | District_A   | 202304    | anc1                | NA               | NA                   | 148.5                    | 148.5
    ```

    Com apenas quatro meses de dados, nenhuma janela de 7 meses tem 3 valores válidos, pelo que tanto o valor atípico (202303) como o mês em falta (202304) são substituídos pela média da unidade sanitária calculada sobre os valores válidos, (145 + 152) / 2 = 148,5.

    Cada coluna `count_final_*` representa um cenário de ajuste diferente:

    - `count_final_none`: nenhum ajuste aplicado (valores originais)
    - `count_final_outliers`: apenas o ajuste de valores atípicos aplicado
    - `count_final_completeness`: apenas o ajuste de completude aplicado
    - `count_final_both`: ajustes de valores atípicos e de completude aplicados

### Documentação das funções-chave

??? "Bibliotecas necessárias"

    O módulo depende dos seguintes pacotes do R:

    -   `data.table` - Manipulação de dados de alto desempenho, agregação e cálculos de janela móvel (`frollmean` e `frollsum`)
    -   `zoo` e `lubridate` - Carregados pelo script; o mês e o ano são lidos diretamente a partir de `period_id`

??? "1. `roll_fill()`"

    Calcula uma média móvel sobre a série de uma unidade sanitária para um indicador.

    **Parâmetros**: a tabela de dados, a coluna de valores válidos, a coluna de saída e o alinhamento (`"center"`, `"left"` para prospetivo, `"right"` para retrospetivo).

    **Lógica**: calcula a média dos valores válidos numa janela de `WINDOW_MONTHS` (7) linhas e só mantém o resultado quando pelo menos `MIN_VALID_MONTHS` (3) dos 7 valores são válidos. As linhas são meses consecutivos, porque a saída de completude tem uma linha por mês do período ativo da unidade sanitária.

??? "2. `smly_lookup()`"

    Procura o valor do mesmo mês do ano anterior para as linhas ainda por preencher: a contagem bruta do mesmo mês do calendário um ano antes, utilizada apenas se essa contagem não estiver em falta, não estiver assinalada como valor atípico e existir exatamente um registo desse tipo.

??? "3. `adjust_outliers_step()`"

    Substitui os valores com `outlier_flag == 1`, utilizando, por ordem: média móvel centrada, média móvel prospetiva, média móvel retrospetiva, mesmo mês do ano anterior, média da unidade sanitária. Os valores válidos são contagens não em falta que não estão assinaladas como valores atípicos.

??? "4. `adjust_completeness_step()`"

    Preenche as combinações unidade sanitária-mês em que a contagem de trabalho está em falta, utilizando a mesma ordem: médias móveis centrada, prospetiva e retrospetiva, mesmo mês do ano anterior, média da unidade sanitária.

??? "5. `apply_adjustments_scenarios()`"

    Executa os quatro cenários sobre uma única tabela e devolve-a com quatro colunas `count_final_*`.

    **Parâmetros**:

    - `raw_data` (data.table): dados originais do HMIS
    - `completeness_data` (data.table): saída de completude do módulo Avaliação da qualidade dos dados
    - `outlier_data` (data.table): sinalizadores de valores atípicos

    **Lógica de processamento**:

    - As linhas provêm da saída de completude: uma linha por unidade sanitária, indicador e mês do período ativo da unidade sanitária. Os sinalizadores de valores atípicos e as contagens brutas são associados a estas linhas
    - `none` mantém a contagem bruta; `outliers` executa `adjust_outliers_step()`; `both` executa depois `adjust_completeness_step()` sobre os valores ajustados para valores atípicos; `completeness` executa `adjust_completeness_step()` sobre as contagens brutas
    - Mantém o `count` bruto em todos os cenários para os indicadores que correspondem ao padrão `death|still_?birth` e para os indicadores de baixo volume

### Métodos estatísticos e algoritmos

??? "Metodologia de ajuste de valores atípicos"

    O ajuste de valores atípicos é aplicado a qualquer valor unidade sanitária-mês assinalado no módulo Avaliação da qualidade dos dados (`outlier_flag == 1`). O objetivo é substituir estes valores atípicos utilizando dados históricos válidos da mesma unidade sanitária e do mesmo indicador.

    **Abordagem estatística**:

    As médias móveis são utilizadas para estimar os valores esperados. Uma média móvel é a média de um conjunto de períodos de tempo em torno do período de referência. Esta técnica suaviza as flutuações de curto prazo e realça as tendências de longo prazo.

    **Definição de valores válidos**:

    Apenas os valores que satisfazem TODOS os critérios seguintes são utilizados nos cálculos:

    - `!is.na(count)` (não em falta)
    - `outlier_flag == 0` (não assinalado como valor atípico)

    **Implementação**:

    O módulo utiliza `frollmean()` e `frollsum()` do pacote `data.table`. Uma janela de 7 meses só é utilizada quando pelo menos 3 dos seus meses têm valores válidos:

    ```r
    WINDOW_MONTHS    <- 7
    MIN_VALID_MONTHS <- 3

    roll_fill <- function(dt, valid_col, out_col, align) {
      dt[, (out_col) := frollmean(get(valid_col), WINDOW_MONTHS, na.rm = TRUE, align = align),
         by = .(facility_id, indicator_common_id)]
      dt[, n_valid := frollsum(as.integer(!is.na(get(valid_col))), WINDOW_MONTHS, align = align),
         by = .(facility_id, indicator_common_id)]
      dt[is.na(n_valid) | n_valid < MIN_VALID_MONTHS, (out_col) := NA_real_]
      dt[, n_valid := NULL]
    }
    ```

??? "Hierarquia de ajuste para valores atípicos"

    O processo de ajuste segue esta **ordem hierárquica** (parando no primeiro método disponível):

    1.  **Média centrada de 7 meses**

        -   Utiliza o mês do valor atípico, com os três meses anteriores e os três meses seguintes; o próprio valor atípico não é um valor válido
        -   Fornece uma média equilibrada com base nas tendências próximas
        -   Aplicada quando pelo menos 3 dos 7 meses têm valores válidos
        -   Etiqueta do método no registo: `roll6`

    2.  **Média prospetiva de 7 meses**

        -   Utilizada se a média centrada não puder ser calculada (por exemplo, no início da série temporal)
        -   Utiliza o mês e os seis meses seguintes
        -   Etiqueta do método: `forward`

    3.  **Média retrospetiva de 7 meses**

        -   Utilizada se nem a média centrada nem a prospetiva estiverem disponíveis
        -   Utiliza o mês e os seis meses anteriores
        -   Etiqueta do método: `backward`

    4.  **Mesmo mês do ano anterior**

        -   Se nenhuma média móvel estiver disponível, é utilizado o valor do **mesmo mês do calendário do ano anterior** (por exemplo, jan. 2023 para jan. 2024)
        -   Só é aplicado se esse valor anterior for válido (não assinalado como valor atípico e não em falta) e apenas quando for encontrado exatamente um registo correspondente do ano anterior
        -   Particularmente útil para indicadores sazonais (por exemplo, malária, infeções respiratórias)
        -   Etiqueta do método: `same_month_last_year` (função `smly_lookup()`)

    5.  **Média de todos os valores históricos (recurso final)**

        -   Se todos os métodos anteriores falharem, é utilizada a média de todos os valores históricos válidos dessa combinação unidade sanitária-indicador
        -   Fornece uma linha de base específica da unidade sanitária quando não existe um padrão temporal disponível
        -   Etiqueta do método: `fallback`

    **Caso extremo**:

    Se nem mesmo a média de recurso ao nível da unidade sanitária puder ser calculada (por exemplo, a unidade sanitária não tem nenhuma observação válida sem valor atípico para esse indicador), o valor atípico permanece como `NA` nas colunas dos cenários ajustados.

??? "Metodologia de ajuste de completude"

    O ajuste de completude é aplicado a qualquer combinação unidade sanitária-mês em que a contagem de trabalho esteja em falta (`is.na(count_working)`). No cenário `completeness`, isto deve-se ao facto de o `count` original ser `NA` (ou seja, a unidade sanitária não comunicou nesse mês). No cenário `both`, a contagem de trabalho também pode ser `NA` porque a etapa dos valores atípicos não produziu uma substituição.

    **Que meses podem ser preenchidos**: as linhas provêm da saída de completude do módulo Avaliação da qualidade dos dados. Essa saída tem uma linha por mês do período ativo de cada unidade sanitária para cada indicador que comunicou, incluindo os meses não comunicados (`completeness_flag = 0`). Dois tipos de meses não constam dessa saída e, por isso, **nunca são preenchidos**:

    - os meses em que a unidade sanitária estava inativa (seis ou mais meses consecutivos em falta antes da sua primeira comunicação ou depois da última)
    - os indicadores que a unidade sanitária nunca comunicou

    **Abordagem estatística**:

    É aplicada a mesma metodologia de média móvel, mas a definição de "valores válidos" difere ligeiramente:

    **Valores válidos para o ajuste de completude**:

    - `!is.na(count_working)` (não em falta, possivelmente já ajustado para valores atípicos)
    - `outlier_flag == 0` (não assinalado como valor atípico nos dados originais)

    **Diferenças principais em relação ao ajuste de valores atípicos**:

    - A contagem de trabalho pode já estar ajustada para valores atípicos (no cenário `both`)
    - Os meses cujo valor original foi assinalado como atípico não são utilizados como valores válidos, mesmo depois do ajuste

    **Implementação**:

    ```r
    dt[, valid_count := fifelse(!is.na(count_working) & outlier_flag == 0L, count_working, NA_real_)]
    roll_fill(dt, "valid_count", "roll6", "center")
    roll_fill(dt, "valid_count", "fwd6",  "left")
    roll_fill(dt, "valid_count", "bwd6",  "right")
    ```

??? "Hierarquia de ajuste para a completude"

    A substituição segue esta **ordem hierárquica**:

    1.  **Média centrada de 7 meses**

        -   Utiliza o mês em falta, com os três meses anteriores e os três meses seguintes
        -   Aplicada quando pelo menos 3 dos 7 meses têm valores válidos
        -   Etiqueta do método: `roll6`

    2.  **Média prospetiva de 7 meses**

        -   Utilizada se a média centrada não puder ser calculada (por exemplo, no início da série temporal)
        -   Etiqueta do método: `forward`

    3.  **Média retrospetiva de 7 meses**

        -   Utilizada se não estiverem disponíveis valores centrados ou prospetivos (por exemplo, no fim da série temporal)
        -   Etiqueta do método: `backward`

    4.  **Mesmo mês do ano anterior**

        -   A contagem bruta do mesmo mês do calendário um ano antes, se não estiver em falta, não for um valor atípico e existir exatamente um registo desse tipo
        -   Etiqueta do método: `same_month_last_year`

    5.  **Média de todos os valores históricos (recurso final)**

        -   Se nenhum outro método funcionar, utiliza a média de todos os valores válidos dessa combinação unidade sanitária-indicador
        -   Fornece uma linha de base específica da unidade sanitária
        -   Etiqueta do método: `fallback`

    **Caso extremo**:

    Se a unidade sanitária não tiver nenhum valor válido para esse indicador, a própria média de recurso é `NA` e o valor permanece em falta nas colunas dos cenários ajustados.

??? "Lógica de processamento dos cenários"

    O módulo calcula os quatro cenários de ajuste sobre uma única tabela em `apply_adjustments_scenarios()`:

    **Cenário 1: Nenhum** (`count_final_none`)

    - Dados brutos originais sem modificações
    - Serve de linha de base para comparação

    **Cenário 2: Valores atípicos** (`count_final_outliers`)

    - Apenas os valores atípicos são substituídos (`adjust_outliers_step()`)
    - Os valores em falta permanecem em falta
    - Caso de utilização: quando a completude é elevada, mas os valores atípicos são uma preocupação

    **Cenário 3: Completude** (`count_final_completeness`)

    - Apenas os valores em falta são preenchidos (`adjust_completeness_step()` sobre as contagens brutas)
    - Os valores atípicos são mantidos nos dados
    - Caso de utilização: quando a qualidade dos dados é boa, mas a comunicação é esporádica

    **Cenário 4: Ambos** (`count_final_both`)

    - **Processamento sequencial**: primeiro são ajustados os valores atípicos, depois a completude
    - Ajuste mais abrangente
    - Caso de utilização: quando ambos os problemas de qualidade dos dados são frequentes

    **Ordem de processamento para o cenário "Ambos"**:

    1. O ajuste de valores atípicos cria `count_working` com os valores atípicos substituídos
    2. O ajuste de completude opera depois sobre `count_working`, utilizando os valores já ajustados
    3. Isto assegura que a imputação da completude utiliza valores limpos (sem valores atípicos) quando disponíveis

    **Importante**:

    Os indicadores excluídos mantêm o seu `count` bruto original em todos os cenários. Isto aplica-se tanto aos indicadores de mortalidade e de nados-mortos (identificados através da expressão regular `EXCLUDED_PATTERN`) como aos indicadores de baixo volume:

    ```r
    data_adj[, excluded := grepl(EXCLUDED_PATTERN, indicator_common_id, ignore.case = TRUE) |
                           indicator_common_id %in% LOW_VOLUME_INDICATORS]
    data_adj[, count_final_outliers := fifelse(excluded, as.numeric(count), count_working)]
    ```

    Como resultado, as quatro colunas `count_final_*` destes indicadores são todas iguais ao valor bruto.

??? "Métodos de agregação"

    Todas as agregações geográficas utilizam **somas simples**:

    ```r
    sum(count_final_both, na.rm = TRUE)
    ```

    **Fundamentação**:

    - Os volumes de serviços são aditivos (por exemplo, total de partos = soma dos partos das unidades sanitárias)
    - Os valores em falta (`NA`) são tratados como zero na agregação
    - Coerente com as práticas habituais de comunicação do HMIS

    **Atenção**:

    Se muitas unidades sanitárias tiverem valores `NA` após o ajuste, os totais subnacionais/nacionais podem ser subestimados. O cenário `count_final_none` fornece um ponto de referência para avaliar o impacto.

??? "Tratamento de dados em falta nos cálculos"

    O módulo aplica `na.rm = TRUE` em todos os cálculos móveis:

    ```r
    frollmean(valid_count, 7, na.rm = TRUE, align = "center")
    ```

    **Implicação**:

    As médias móveis são calculadas apenas a partir dos valores válidos disponíveis. Uma janela só é utilizada se pelo menos 3 dos seus 7 meses tiverem valores válidos; caso contrário, é tentado o método seguinte da hierarquia. Uma janela que ultrapasse o início ou o fim da série da unidade sanitária não está disponível.

### Exemplos de código

??? "Exemplo 1: Ajuste de valores atípicos"

    **Cenário**:

    Uma unidade sanitária comunica uma contagem invulgarmente elevada de primeiras consultas pré-natais (ANC1) em abril de 2023.

    **Dados**:

    ```text
    period_id | count | outlier_flag | Surrounding valid values
    ----------|-------|--------------|-------------------------
    202301    | 145   | 0            | valid
    202302    | 152   | 0            | valid
    202303    | 148   | 0            | valid
    202304    | 890   | 1            | OUTLIER
    202305    | 155   | 0            | valid
    202306    | 147   | 0            | valid
    202307    | 150   | 0            | valid
    ```

    **Cálculo do ajuste** (média centrada de 7 meses, de 202301 a 202307):

    - Valores válidos: [145, 152, 148, 155, 147, 150] (exclui o valor atípico 890)
    - Média: (145 + 152 + 148 + 155 + 147 + 150) / 6 = 149,5
    - **Valor ajustado**: 149,5

    **Método utilizado**:

    `roll6`

??? "Exemplo 2: Ajuste de completude"

    **Cenário**:

    Uma unidade sanitária não comunica os testes de malária em abril de 2023.

    **Dados**:

    ```text
    period_id | count | completeness_flag | Surrounding valid values
    ----------|-------|-------------------|-------------------------
    202301    | 45    | 1                 | valid
    202302    | 47    | 1                 | valid
    202303    | 48    | 1                 | valid
    202304    | NA    | 0                 | INCOMPLETE
    202305    | 52    | 1                 | valid
    202306    | 50    | 1                 | valid
    202307    | 49    | 1                 | valid
    ```

    **Cálculo do ajuste** (média centrada de 7 meses, de 202301 a 202307):

    - Valores válidos: [45, 47, 48, 52, 50, 49]
    - Média: 291 / 6 = 48,5
    - **Valor imputado**: 48,5

    **Método utilizado**:

    `roll6`

??? "Exemplo 3: Indicador sazonal com o mesmo mês do ano anterior"

    **Cenário**:

    Os casos de malária mostram uma forte sazonalidade e um valor atípico de junho de 2023 precisa de ser ajustado.

    **Dados**:

    ```text
    period_id | count | outlier_flag | Notes
    ----------|-------|--------------|-------
    202206    | 234   | 0            | June 2022 (valid)
    202207-202305 | NA | 0           | not reported
    202306    | 1850  | 1            | June 2023 (OUTLIER)
    ```

    **Lógica do ajuste**:

    1. Médias móveis centrada, prospetiva e retrospetiva indisponíveis (menos de 3 meses válidos em todas as janelas)
    2. Método do mesmo mês do ano anterior ativado
    3. Valor de junho de 2022 = 234 (válido)
    4. **Valor ajustado**: 234

    **Método utilizado**:

    `same_month_last_year`

??? "Exemplo 4: Comparação de cenários"

    **Unidade sanitária**:

    FAC001

    **Indicador**:

    Partos institucionais

    **Período**:

    T1 2023

    **Dados originais**:

    ```text
    Month    | Count | Outlier? | Complete?
    ---------|-------|----------|----------
    Jan 2023 | 78    | No       | Yes
    Feb 2023 | 450   | Yes      | Yes       # Outlier
    Mar 2023 | NA    | -        | No        # Incomplete
    ```

    **Resultados dos cenários**:

    | Mês      | Nenhum | Valores atípicos | Completude | Ambos |
    |----------|------|----------|--------------|------|
    | jan. 2023 | 78   | 78       | 78           | 78   |
    | fev. 2023 | 450  | 82 (a)   | 450          | 82 (a) |
    | mar. 2023 | NA   | NA       | 80 (b)       | 80 (b) |

    (a) Ajustado utilizando uma média móvel (os meses circundantes, não apresentados, fornecem os valores válidos)

    (b) Imputado utilizando uma média móvel

    **Interpretação**:

    - **Nenhum**: dados brutos com problemas evidentes
    - **Valores atípicos**: fevereiro corrigido, mas março continua em falta
    - **Completude**: março preenchido, mas o valor atípico de fevereiro mantém-se
    - **Ambos**: conjunto de dados mais completo e limpo

??? "Exemplo 5: Agregação geográfica"

    **Código de agregação subnacional**:

    ```r
    adjusted_data_admin_area_final <- adjusted_data_export[
      ,
      .(
        count_final_none         = sum(count_final_none,         na.rm = TRUE),
        count_final_outliers     = sum(count_final_outliers,     na.rm = TRUE),
        count_final_completeness = sum(count_final_completeness, na.rm = TRUE),
        count_final_both         = sum(count_final_both,         na.rm = TRUE)
      ),
      by = c(geo_admin_area_sub, "indicator_common_id", "period_id")
    ]
    ```

    **Código de agregação nacional**:

    ```r
    adjusted_data_national_final <- adjusted_data_export[
      ,
      .(
        count_final_none         = sum(count_final_none,         na.rm = TRUE),
        count_final_outliers     = sum(count_final_outliers,     na.rm = TRUE),
        count_final_completeness = sum(count_final_completeness, na.rm = TRUE),
        count_final_both         = sum(count_final_both,         na.rm = TRUE)
      ),
      by = .(admin_area_1, indicator_common_id, period_id)
    ]
    ```

### Resolução de problemas

??? "Problemas comuns"

    **Problema 1: Todos os valores permanecem sem ajuste**

    **Causas possíveis**:

    - O nome do indicador corresponde ao padrão de exclusão `death|still_?birth`
    - Indicador assinalado como de baixo volume (nenhuma observação atingiu `count >= 100`)
    - Nenhum sinalizador de valor atípico (`outlier_flag == 1`) e nenhum valor em falta nos dados de entrada

    **Solução**:

    Verificar `M2_low_volume_exclusions.csv` e confirmar que as saídas da Avaliação da qualidade dos dados contêm sinalizadores

    **Problema 2: Os valores ajustados não parecem razoáveis**

    **Causas possíveis**:

    - Dados históricos válidos insuficientes para as médias móveis
    - Mudanças genuínas do programa a ser suavizadas
    - Padrões sazonais não captados pela janela de 7 meses

    **Solução**:

    - Rever os gráficos das séries temporais de cada unidade sanitária
    - Considerar utilizar o cenário "apenas valores atípicos" se a completude for boa
    - Validar com base nos registos de implementação do programa

    **Problema 3: Muitos valores NA após o ajuste**

    **Causas possíveis**:

    - A unidade sanitária tem dados muito escassos
    - Não há valores válidos disponíveis para nenhum método de ajuste
    - Os meses em que a unidade sanitária estava inativa não constam dos dados ajustados, pelo que nunca são preenchidos

    **Solução**:

    - Esperado para unidades sanitárias com um historial de comunicação limitado
    - Considerar uma filtragem de qualidade dos dados ao nível da unidade sanitária
    - Os agregados nacionais/subnacionais somarão os valores disponíveis

    **Problema 4: Os totais subnacionais/nacionais não correspondem ao esperado**

    **Causas possíveis**:

    - Valores NA tratados como zero na agregação
    - Cenários diferentes produzem totais diferentes
    - Baixa completude geral da comunicação

    **Solução**:

    - Comparar `count_final_none` com `count_final_both` para avaliar o impacto do ajuste
    - Rever as estatísticas de completude do módulo Avaliação da qualidade dos dados
    - Considerar limiares de qualidade dos dados para a inclusão

??? "Controlos de garantia de qualidade"

    O módulo inclui vários controlos de qualidade:

    1. **Exclusões de baixo volume**: identifica e exclui automaticamente os indicadores que nunca atingem `count >= 100`
    2. **Rastreamento dos ajustes**: conta e indica o número de valores ajustados por cada método (`roll6`, `forward`, `backward`, `same_month_last_year`, `fallback`)
    3. **Indicadores excluídos**: garante que os indicadores de mortalidade e de nados-mortos (identificados através da expressão regular `death|still_?birth`) nunca são ajustados
    4. **Registo na consola**: fornece o progresso detalhado e estatísticas de resumo

    **Exemplo de saída da consola**:

    ```text
    Applying adjustments across scenarios...
     -> Adjusting outliers...
         Roll6 adjusted: 1,245
         Forward-filled: 89
         Backward-filled: 67
         Same-month LY: 34
         Fallback mean: 12
     -> Adjusting for completeness...
         Roll6 filled: 2,103
         Forward-filled: 234
         Backward-filled: 178
         Same-month LY: 21
         Fallback mean: 45
    ```

### Notas de utilização

??? "Escolher o cenário adequado"

    | Situação | Cenário recomendado | Fundamentação |
    |-----------|---------------------|-----------|
    | Elevada qualidade dos dados, problemas mínimos | `none` | Nenhum ajuste necessário |
    | Valores atípicos esporádicos, boa completude | `outliers` | Tratar a qualidade sem imputação |
    | Boa qualidade, baixa frequência de comunicação | `completeness` | Preencher lacunas preservando os valores reais |
    | Qualidade e completude fracas | `both` | Limpeza abrangente |
    | Incerteza sobre a qualidade dos dados | Comparar todos os cenários | Análise de sensibilidade |

??? "Etapas de validação"

    Depois de executar este módulo, considere:

    1. **Comparar cenários**: examinar as diferenças entre `count_final_none` e `count_final_both`
    2. **Rever as exclusões**: verificar se `M2_low_volume_exclusions.csv` contém indicadores inesperados
    3. **Análise agregada**: assegurar que os totais subnacionais e nacionais são razoáveis
    4. **Gráficos temporais**: visualizar as tendências antes/depois do ajuste para identificar suavização excessiva
    5. **Verificações pontuais ao nível da unidade sanitária**: rever os ajustes para uma amostra de unidades sanitárias

??? "Limitações"

    1. **As janelas móveis pressupõem estabilidade**: os ajustes funcionam melhor quando a prestação de serviços é relativamente estável. Mudanças genuínas do programa (por exemplo, novas campanhas) podem ser suavizadas incorretamente.

    2. **Sem incerteza do ajuste**: o módulo fornece estimativas pontuais sem intervalos de confiança. Os valores ajustados devem ser tratados como estimativas.

    3. **Ajustes específicos de cada unidade sanitária**: não há partilha de informação entre unidades sanitárias. As unidades sanitárias com dados muito escassos podem ter ajustes instáveis.

    4. **Padrões sazonais**: embora o mesmo mês do ano anterior ajude, uma forte sazonalidade dentro do ano pode não ser totalmente captada por janelas de 7 meses.

    5. **Tratamento de NA na agregação**: os valores em falta são tratados como zero ao somar para níveis geográficos mais elevados, o que pode subestimar os totais se a proporção de dados em falta for elevada.

---

**Contacto**: <fastr@worldbank.org>

---

<!--
////////////////////////////////////////////////////////////////////
// //
// _____ _ _____ ____ _____ ____ ___ _ _ _____ _ _ //
// / ____| | |_ _| _ \| ____| / ___/ _ \| \ | |_ _| \ | |//
// | (___ | | | | | | | | |__ | | | | | | \| | | | | \| |//
// \___ \| | | | | | | | | | __| | | | | | | . ` | | | | . ` |//
// ____) | |___ _| |_| |_| | |____ | |__| |_| | |\ | | | | |\ |//
// |_____/|_____|_____|____/|______| \____\___/|_| \_|| |_| |_| \_|//
// //
// Editar os diapositivos do workshop abaixo desta linha //
// //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m5_1 -->
## Da deteção à correção

O módulo Avaliação da qualidade dos dados assinalou os problemas de qualidade dos dados - valores extremos, relatórios em falta, inconsistências internas. O módulo Ajustes da qualidade dos dados continua a partir daí.

O FASTR substitui os valores assinalados por estimativas razoáveis a partir dos padrões históricos de cada unidade sanitária, para que as análises de utilização de serviços e de cobertura a jusante funcionem com dados mais limpos.

Para apoiar a transparência, o FASTR produz **quatro conjuntos de dados paralelos**:

- **Não ajustados** - valores originais comunicados
- **Outliers ajustados** - valores extremos substituídos
- **Completude ajustada** - valores em falta imputados
- **Ajustados** - todas as correcções aplicadas

Os próximos slides apresentam cada ajuste e seu resultado.
<!-- /SLIDE -->

<!-- SLIDE:m5_3 -->
## Por que ajustar para outliers?

Um único valor extremo - digamos, um pico de 10× no relatório causado por um erro de entrada de dados - pode distorcer a tendência de serviço subjacente para toda uma unidade sanitária. O gráfico mostra os mesmos dados antes e depois do ajuste de outliers: o pico é removido, o padrão subjacente é preservado.

![Outlier impact h:340](../resources/diagrams_pt/outlier_impact.svg)

<!--
NOTAS DO APRESENTADOR:
- Painel esquerdo: dados em bruto com o pico causado pelo erro de introdução de dados.
- Painel da direita: a mesma série após o ajuste de outlier utilizando médias móveis.
- Ponto-chave: a tendência é preservada, apenas o artefacto é removido.
- É por esta razão que as estimativas de utilização de serviços e de cobertura a jusante se tornam mais fiáveis.
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_3a -->
## Como funciona o ajuste de outlier

Para cada valor assinalado, o FASTR calcula uma **média móvel** dos meses circundantes - uma janela de sete meses que capta o nível típico de comunicação da unidade sanitária sem ser distorcido pelo próprio valor atípico. O valor anómalo é então substituído por essa média.

Quando uma janela centrada de sete meses não é possível (por exemplo, o outlier situa-se perto do início ou do fim da série temporal), o FASTR recorre a uma hierarquia de alternativas:

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | 3 meses antes + o mês + 3 meses depois, com pelo menos 3 meses válidos |
| 2 | Média de 7 meses para frente | Dados anteriores insuficientes (outlier próximo ao início da série) |
| 3 | Média de 7 meses para trás | Dados seguintes insuficientes (outlier perto do fim da série) |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis; útil para indicadores fortemente sazonais |
| 5 | Média histórica da unidade sanitária | Recurso final quando não existem dados comparáveis recentes |

A substituição é sempre ancorada no histórico de relatórios da própria unidade sanitária - nunca importada de outra unidade sanitária ou de uma média nacional.
<!-- /SLIDE -->

<!-- SLIDE:m5_3b -->
<!-- _class: output -->
## Saída de ajuste de outlier

<div class="output-layout">
<div class="output-viz">

![Outlier adjustment](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando o quanto o volume de serviço mudou após a substituição de valores atípicos por médias móveis.

**Fórmula:** % de alteração = |original − ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido. A substituição de outliers normalmente reduz o volume, pois a maioria dos valores assinalados é elevada. Ajustes grandes justificam uma investigação sobre a sua origem.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_2 -->
## Como funciona o ajuste de completude

Uma unidade sanitária que falha um mês de relatório parece, nos dados brutos, ter uma queda súbita para zero - uma queda nos serviços que não aconteceu de facto. O FASTR preenche estas lacunas com estimativas extraídas de um quadro de média móvel de sete meses ancorado no historial de relatórios da própria unidade sanitária.

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | Existem dados suficientes antes e depois da lacuna |
| 2 | Média de 7 meses para frente | O intervalo está no início da série temporal |
| 3 | Média de 7 meses para trás | O intervalo está no final da série temporal |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis |
| 5 | Média histórica da unidade sanitária | Recurso final |

Só são preenchidos os meses dentro do período de comunicação ativo da unidade sanitária; os meses em que a unidade sanitária estava inativa não são preenchidos.

O resultado: as lacunas temporárias na comunicação de dados já não se traduzem em declínios artificiais no volume de serviços medido.
<!-- /SLIDE -->

<!-- SLIDE:m5_2a -->
<!-- _class: output -->
## Resultado do ajustamento de completude

<div class="output-layout">
<div class="output-viz">

![Ajuste de completude](../../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a alteração do volume de serviço após a imputação de dados em falta com médias móveis.

**Fórmula:** % de alteração = |original − ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido; o preenchimento dos meses em falta acrescenta volume. Ajustes grandes indicam áreas que precisam de ser melhoradas na fonte.

</div>
</div>
<!-- /SLIDE -->


<!-- ═══════════════════════════════════════════════════════════════════════════
     SLIDES CONDENSADOS: Métodos + Interpretação combinados
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m5_s1 -->
## Como funciona o ajuste

Os valores anómalos e os valores em falta são substituídos utilizando **médias móveis de 7 meses** a partir dos dados históricos de cada unidade sanitária. A mesma abordagem hierárquica aplica-se a ambos os ajustamentos:

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | Dados suficientes antes e depois do valor |
| 2 | Média de 7 meses para frente | O valor está no início da série |
| 3 | Média de 7 meses para trás | O valor está no final da série |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis |
| 5 | Média histórica da unidade sanitária | Recurso final |

A substituição é baseada no próprio padrão da unidade sanitária, de modo que cada ajuste permanece ancorado ao que a unidade sanitária normalmente reporta.
<!-- /SLIDE -->

<!-- SLIDE:m5_s1a -->
## Por que ajustar para outliers?

![Porquê ajustar para outliers - antes e depois](../resources/diagrams_pt/outlier_impact.svg)

<!--
NOTAS DO APRESENTADOR:
- Exemplo visual que mostra o impacto do ajuste de outlier
- O painel esquerdo mostra dados em bruto com um pico causado por um erro de introdução de dados
- O painel da direita mostra os mesmos dados após o ajuste de outlier utilizando médias móveis
- Ponto-chave: a tendência subjacente é preservada enquanto o pico artificial é removido
- Isto torna mais fiáveis as estimativas de utilização e cobertura dos serviços a jusante
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s2 -->
## Saída do ajuste de outlier

<div style="display: flex; gap: 1em; align-items: flex-start;">
<div style="flex: 1.2;">

![Outlier adjustment](../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Mapa de calor mostrando o quanto o volume de serviço mudou após a substituição de outliers por médias móveis.

**Fórmula:** % de alteração = |original - ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido. A substituição de outliers normalmente reduz o volume, pois a maioria dos valores assinalados é elevada. Ajustes grandes justificam uma investigação sobre a sua origem.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_1a -->
## Indicadores excluídos do ajustamento

Alguns indicadores estão excluídos do processo de ajustamento:

- **Indicadores de mortalidade e de nados-mortos** (mortes maternas, mortes neonatais, mortes de menores de 5 anos, nados-mortos): Estes representam eventos discretos em que o alisamento ou a imputação não são adequados
- **Indicadores de baixo volume**: Os indicadores que nunca excedem 100 eventos notificados em qualquer mês são excluídos do ajustamento

<!--
NOTAS DO APRESENTADOR:
- Este módulo aborda as questões identificadas na AQD
- Conceito-chave: substituímos os valores problemáticos por estimativas baseadas no histórico da própria unidade sanitária
- Quatro conjuntos de dados paralelos permitem a análise de sensibilidade - até que ponto os resultados mudam?
- A mortalidade foi excluída porque a suavização de eventos raros discretos é inadequada
- Baixo volume excluído porque o ajustamento acrescenta ruído a dados já escassos
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s0 -->
## Da deteção à correção

O módulo Avaliação da qualidade dos dados assinalou os problemas de qualidade dos dados - valores extremos, relatórios em falta, inconsistências internas. O módulo Ajustes da qualidade dos dados continua a partir daí.

O FASTR substitui os valores assinalados por estimativas razoáveis a partir dos padrões históricos de cada unidade sanitária, para que as análises de utilização de serviços e de cobertura a jusante funcionem com dados mais limpos.

Para apoiar a transparência, o FASTR produz **quatro conjuntos de dados paralelos**:

- **Não ajustados** - valores originais comunicados
- **Outliers ajustados** - valores extremos substituídos
- **Completude ajustada** - valores em falta imputados
- **Ajustados** - todas as correcções aplicadas

Os próximos slides apresentam cada ajuste e seu resultado.
<!-- /SLIDE -->

<!-- SLIDE:m5_s0a -->
## Indicadores excluídos do ajuste

Duas categorias de indicadores são excluídas do processo de ajustamento:

- **Indicadores de mortalidade e de nados-mortos** (mortes maternas, mortes neonatais, mortes de menores de 5 anos, nados-mortos) - eventos discretos em que o alisamento ou a imputação não são apropriados.
- **Indicadores de baixo volume** - indicadores que nunca excedem 100 eventos notificados em qualquer mês. O ajustamento acrescentaria ruído a dados já escassos.
<!-- /SLIDE -->

<!-- SLIDE:m5_s2b -->
<!-- _class: output -->
## Saída do ajuste de completude

<div class="output-layout">
<div class="output-viz">

![Ajuste de completude](../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a alteração do volume de serviço após a imputação de dados em falta com médias móveis.

**Fórmula:** % de alteração = |original - ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido; o preenchimento dos meses em falta acrescenta volume. Ajustes grandes indicam áreas que precisam ser melhoradas em termos de completude.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Dois resultados mostrados: ajuste de outlier e ajuste de completude
- Ambos os mapas de calor mostram a dimensão da alteração em percentagem do volume comunicado; os valores nunca são negativos
- Mapa de calor de outliers: sobretudo contagens inflacionadas reduzidas; mapa de calor da completude: lacunas preenchidas, acrescentando volume
- Os grandes ajustamentos (cores escuras) indicam áreas/indicadores com problemas de qualidade dos dados
- Utilize-os para identificar onde concentrar os esforços de melhoria da qualidade dos dados
- Comparar regiões: quais as que têm mais problemas de anomalias do que problemas de completude?
-->
<!-- /SLIDE -->
