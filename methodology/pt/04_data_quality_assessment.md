<!-- AUTO-TRANSLATED from 04_data_quality_assessment.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Avaliação da qualidade dos dados (AQD)

## Antecedentes e objetivo

### Objetivo do módulo

O módulo de Avaliação da qualidade dos dados (AQD) avalia a fiabilidade dos dados de rotina do Sistema de Informação de Gestão da Saúde (HMIS) comunicados pelas unidades sanitárias. Funciona como uma etapa inicial de controlo de qualidade dentro do pipeline FASTR, revendo os relatórios mensais das unidades sanitárias para identificar problemas de qualidade dos dados antes da sua utilização na análise a jusante.

O módulo avalia a qualidade dos dados em três dimensões complementares: valores atípicos, que identificam valores comunicados muito afastados do volume habitual de uma unidade sanitária (sobretudo valores invulgarmente elevados) e que podem refletir erros de comunicação ou de introdução de dados; completude, que mede a regularidade e a continuidade dos relatórios das unidades sanitárias ao longo do tempo; e consistência, que avalia se os indicadores relacionados apresentam as relações esperadas. Estas dimensões são combinadas numa pontuação global de AQD, que fornece uma medida sumária normalizada da fiabilidade dos dados.

Os dados de rotina do HMIS são uma fonte primária para monitorizar a prestação de serviços de saúde, tanto ao nível das unidades sanitárias como da população, captando eventos como vacinas administradas e partos assistidos por pessoal de saúde qualificado. Tal como acontece com todos os dados recolhidos por rotina, os dados do HMIS estão sujeitos a limitações de qualidade. O módulo de AQD do FASTR aplica uma análise sistemática dos dados mensais ao nível das unidades sanitárias e dos indicadores para identificar e caracterizar estas limitações. Os resultados são resumidos como estimativas anuais, que podem refletir dados de anos parciais, dependendo da disponibilidade de dados no momento da análise (por exemplo, as análises realizadas a meio do ano podem incluir dados apenas para os meses disponíveis).

### Justificação analítica

A qualidade dos dados afeta diretamente a fiabilidade dos indicadores de saúde e das estimativas de cobertura. Antes de se calcularem as taxas de utilização dos serviços ou a cobertura da população, é necessário avaliar se os dados subjacentes das unidades sanitárias são suficientemente fiáveis. Este módulo identifica os padrões de dados que podem distorcer os resultados analíticos, permitindo que os utilizadores tomem decisões informadas sobre o tratamento dos dados nas etapas subsequentes do pipeline.

### Abordagem FASTR à qualidade dos dados

O FASTR adota uma abordagem multifacetada, baseada na convicção de que a qualidade dos dados não deve ser uma barreira à sua utilização. A abordagem privilegia avaliações granulares da qualidade dos dados ao nível das unidades sanitárias; concentra-se em indicadores de grande volume que produzem estimativas mais estáveis; dá ênfase à variação ao longo do tempo e do espaço em vez de estimativas pontuais; e interpreta os resultados em colaboração com os decisores nacionais. A utilização dos dados e o fornecimento de feedback são vistos como o primeiro passo para melhorar a qualidade dos dados.

### Pontos-chave

| Componente | Detalhes |
|-----------|---------|
| **Entradas** | Dados brutos do HMIS (`hmis_ISO3.csv`) com os volumes de serviços das unidades sanitárias por mês e indicador<br>Identificadores geográficos/de área administrativa<br>Nomes padronizados dos indicadores |
| **Saídas** | `M1_output_outliers.csv` — sinalizadores de valores atípicos por unidade sanitária, mês e indicador<br>`M1_output_outlier_list.csv` — apenas os valores atípicos sinalizados (lista de revisão)<br>`M1_output_completeness.csv` — sinalizadores de completude por unidade sanitária, mês e indicador<br>`M1_output_consistency_geo.csv` — resultados de consistência subnacional por par de rácios<br>`M1_output_dqa.csv` — pontuações compostas de AQD (média e aprovação/reprovação) |
| **Objetivo** | Avaliar a fiabilidade dos dados do HMIS através da deteção de valores atípicos, da avaliação da completude e da verificação da consistência, de modo a garantir entradas fiáveis para a estimativa da cobertura |

> **Lembrete: as entradas devem ser contagens, não percentagens**
>
> Este módulo espera **contagens de serviços em bruto** (por exemplo, número de consultas, doses, partos comunicados por cada unidade sanitária em cada mês). Percentagens, taxas ou valores de cobertura pré-calculados não podem ser analisados aqui — a deteção de valores atípicos compara os valores com a distribuição de volume da própria unidade sanitária (uma percentagem limitada a 100 não tem qualquer sinal) e os sinalizadores de completude dependem de ter sido comunicada uma contagem. Consulte [Extração de dados](02_data_extraction.md) para saber o que deve extrair do seu HMIS.

---

## Fluxo de trabalho analítico

### Visão geral das etapas analíticas

O módulo aplica uma sequência estruturada de verificações da qualidade dos dados, progredindo de observações individuais para uma avaliação global da fiabilidade dos dados:

**Etapa 1: Preparação dos dados**  
Os relatórios mensais das unidades sanitárias são carregados e organizados para análise. As datas são padronizadas e as unidades geográficas e os indicadores de saúde disponíveis no conjunto de dados são identificados.

**Etapa 2: Deteção de valores atípicos**  
Para cada unidade sanitária e indicador (por exemplo, doses de vacina pentavalente ou consultas pré-natais), o módulo identifica valores muito afastados do nível habitual da unidade sanitária, sobretudo valores invulgarmente elevados, que podem refletir erros de comunicação ou de introdução de dados. São utilizadas duas abordagens complementares: a deteção estatística de valores atípicos com base em desvios do padrão histórico de comunicação da unidade sanitária, e verificações proporcionais que sinalizam os meses que representam uma parte implausivelmente grande do volume de serviços da unidade sanitária para esse indicador nos últimos 12 meses.

**Etapa 3: Avaliação da completude**  
O módulo avalia a regularidade dos relatórios das unidades sanitárias ao longo do tempo, construindo uma cronologia completa de relatórios para cada combinação unidade sanitária–indicador e identificando os meses em falta. As unidades sanitárias com períodos prolongados sem comunicação (seis meses ou mais) são classificadas como inativas e não como incompletas.

**Etapa 4: Avaliação da consistência**  
Espera-se que os indicadores relacionados sigam relações previsíveis. Por exemplo, o número de primeiras consultas pré-natais deve exceder o número de quartas consultas. O módulo avalia estas relações utilizando rácios de indicadores calculados ao nível distrital, o que reduz o enviesamento devido à deslocação de pacientes entre unidades sanitárias, e sinaliza os desvios em relação aos padrões esperados.

**Etapa 5: Verificação da disponibilidade dos indicadores**  
Antes de aplicar as avaliações de consistência, o módulo verifica se os pares de indicadores necessários estão presentes nos dados. Quando faltam indicadores, a análise adapta-se à informação disponível sem gerar erros.

**Etapa 6: Cálculo da pontuação de AQD**  
Para um conjunto definido de indicadores principais (normalmente, a primeira dose da vacina pentavalente, a primeira consulta pré-natal e as consultas externas), os resultados das verificações de valores atípicos, completude e consistência são combinados numa pontuação global de AQD. Uma unidade sanitária-mês só recebe a pontuação mais elevada se todos os indicadores principais cumprirem as normas mínimas nas três dimensões. O par de consistência BCG/partos é apresentado nos resultados de consistência, mas nunca é contado na pontuação de AQD.

**Etapa 7: Saídas**  
O módulo gera um conjunto de saídas estruturadas, incluindo sinalizadores de valores atípicos, indicadores de completude, resultados de consistência e pontuações finais de AQD. Estas saídas são utilizadas nos módulos FASTR seguintes e fornecem uma base transparente para a revisão e a melhoria da qualidade dos dados.

### Diagrama do fluxo de trabalho

<iframe src="../resources/diagrams/mod1_workflow.html" width="100%" height="800" style="border: 1px solid #ccc; border-radius: 4px;" title="Avaliação da qualidade dos dados: fluxo de trabalho interativo"></iframe>

### Pontos de decisão chave

**Quando é que um valor é considerado atípico?**

Os valores atípicos são identificados através da avaliação da variação, dentro de cada unidade sanitária, dos relatórios mensais de cada indicador. Um valor é sinalizado como atípico se cumprir **qualquer um** dos seguintes critérios:

1. O valor está a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana da unidade sanitária para o indicador, calculada sobre toda a série; **ou**  
2. O valor representa mais de 80 por cento do volume total comunicado pela unidade sanitária para esse indicador nos últimos 12 meses (o próprio mês e os 11 meses anteriores).

Em ambos os casos, o valor só é sinalizado se a contagem comunicada for superior a 100.

O MAD é calculado utilizando apenas os valores iguais ou superiores à mediana, de modo a refletir a dispersão dos meses normais e elevados da unidade sanitária. A distância à mediana é medida nos dois sentidos, pelo que um valor muito abaixo da mediana também pode ser sinalizado quando continua acima de 100. Na prática, a maioria dos valores sinalizados é invulgarmente elevada.

**Porque é que a consistência é avaliada ao nível distrital e não ao nível da unidade sanitária?**

Os pacientes procuram frequentemente cuidados em diferentes unidades sanitárias dentro do mesmo distrito, dependendo do serviço. Por exemplo, uma mulher pode fazer a sua primeira consulta pré-natal num centro de saúde primário, mas dar à luz num hospital distrital. A avaliação da consistência ao nível distrital tem em conta esta deslocação dos pacientes e fornece uma representação mais exata dos padrões de utilização dos serviços.

**O que acontece quando faltam os indicadores necessários?**

O módulo adapta-se aos dados disponíveis. Se faltarem os pares de indicadores necessários para a avaliação da consistência, as verificações de consistência não são aplicadas e a pontuação de AQD é calculada utilizando apenas as dimensões de valores atípicos e de completude. O mesmo acontece para qualquer unidade sanitária-mês em que nenhum dos pares escolhidos possa ser pontuado, por exemplo quando BCG/partos é o único par escolhido, uma vez que esse par nunca conta na pontuação. A análise prossegue com as dimensões de qualidade que podem ser avaliadas.

**Como são tratadas as unidades sanitárias inativas?**

As unidades sanitárias que não comunicam durante seis ou mais meses consecutivos no início ou no fim do seu período de comunicação são classificadas como inativas para esses meses, e não como incompletas. Isto evita penalizar as unidades sanitárias que ainda não começaram a comunicar ou que cessaram definitivamente as suas atividades.

### Processamento de dados e saídas

**Visão geral da transformação**

O módulo transforma os relatórios brutos das unidades sanitárias em conjuntos de dados com sinalizadores de qualidade através das seguintes etapas:

1. **Formato de entrada**: observações mensais com identificador da unidade sanitária, período de referência, indicador e contagem comunicada  
2. **Enriquecimento**: cálculo de estatísticas de apoio, incluindo valores medianos, resíduos baseados no MAD e contribuições proporcionais de volume  
3. **Completamento**: geração explícita de registos para os meses em falta, convertendo as lacunas implícitas nos relatórios em pontos de dados observáveis  
4. **Agregação**: agregação dos dados das unidades sanitárias ao nível distrital para a avaliação da consistência  
5. **Sinalização**: atribuição de sinalizadores binários de qualidade para valores atípicos, completude e consistência  
6. **Pontuação**: combinação dos sinalizadores de qualidade em pontuações contínuas (0–1) e nos indicadores correspondentes de aprovação/reprovação  
7. **Formato de saída**: produção de vários ficheiros de saída adaptados a diferentes utilizações analíticas, incluindo a revisão rápida de valores atípicos, a análise completa da qualidade dos dados e as entradas para os módulos FASTR seguintes  

O módulo processa os dados em formato longo, com um registo por combinação unidade sanitária–indicador–período, e produz medidas padronizadas de qualidade dos dados que são utilizadas pelos módulos seguintes para orientar as decisões de ajuste, ponderação ou exclusão dos dados.

### Resultados da análise e visualização

A análise FASTR gera seis saídas visuais principais (cada uma é também produzida como mapa subnacional correspondente, exceto a completude ao longo do tempo):

**1. Mapa de calor de valores atípicos**

Tabela de mapa de calor com as zonas como linhas e os indicadores de saúde como colunas, codificada por cores de acordo com a percentagem de valores atípicos.

![Percentagem de unidades sanitárias-mês com valores atípicos.](resources/default_outputs/Default_1._Proportion_of_outliers.png)


**2. Completude dos indicadores**

Tabela de mapa de calor com as zonas como linhas e os indicadores de saúde como colunas, codificada por cores de acordo com a percentagem de completude.

![Percentagem de unidades sanitárias-mês com dados completos.](resources/default_outputs/Default_2._Proportion_of_completed_records.png)


**3. Completude dos indicadores ao longo do tempo**

Gráficos cronológicos horizontais que mostram as tendências de completude de cada indicador durante o período de análise.

![Percentagem de unidades sanitárias-mês com dados completos ao longo do tempo.](resources/default_outputs/Default_3._Proportion_of_completed_records_over_time.png)

**4. Consistência interna**

Tabela de mapa de calor com as zonas como linhas e as categorias de referência de consistência como colunas, codificada por cores de acordo com o desempenho.

![Percentagem de áreas subnacionais que cumprem os critérios de consistência.](resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)


**5. Pontuação global de AQD**

Tabela de mapa de calor com as zonas como linhas e os períodos de tempo como colunas, codificada por cores de acordo com a percentagem da pontuação de AQD.

![Percentagem de unidades sanitárias-mês com qualidade de dados adequada ao longo do tempo.](resources/default_outputs/Default_5._Overall_DQA_score.png)

**6. Pontuação média de AQD**

Tabela de mapa de calor com as zonas como linhas e os períodos de tempo como colunas, codificada por cores de acordo com a pontuação média de AQD.

![Pontuação média da qualidade dos dados nas unidades sanitárias-mês.](resources/default_outputs/Default_6._Mean_DQA_score.png)


**Guia de interpretação**

Para os mapas de calor (saídas 1, 2, 4, 5, 6):

- **Linhas**: áreas geográficas (zonas/regiões)
- **Colunas**: indicadores de saúde ou períodos de tempo

Para o mapa de calor de valores atípicos (saída 1):

- **Valores**: percentagem de unidades sanitárias-mês sinalizadas como atípicas
- Percentagens mais baixas indicam menos valores extremos

Para o mapa de calor da completude dos indicadores (saída 2):

- **Valores**: percentagem de unidades sanitárias-mês com comunicação completa
- Percentagens mais elevadas indicam uma comunicação mais completa

Para o gráfico da completude dos indicadores ao longo do tempo (saída 3):

- **Gráfico cronológico horizontal** que mostra as tendências de completude por indicador
- **Eixo X**: período de tempo
- **Eixo Y**: percentagem de completude
- Mostra se a comunicação está a melhorar, a diminuir ou estável

Para o mapa de calor da consistência interna (saída 4):

- **Valores**: percentagem de áreas que cumprem as referências de consistência
- Mostra se os indicadores relacionados seguem as relações esperadas (por exemplo, ANC1 ≥ ANC4)

Para os mapas de calor da pontuação de AQD (saídas 5–6):

- **Saída 5**: percentagem de unidades sanitárias-mês que passam em todas as verificações de qualidade
- **Saída 6**: pontuação média de AQD nas unidades sanitárias-mês
- Pontuações mais elevadas indicam uma melhor qualidade global dos dados

---

## Referência pormenorizada

Esta secção fornece detalhes técnicos para os implementadores, programadores e analistas que precisam de compreender a metodologia subjacente.

Na plataforma, as definições abaixo são configuradas por um administrador em **Predefinições dos módulos** (em **Resultados**) e aplicam-se a todos os pacotes de resultados gerados a partir desse momento. Um pacote que já existe mantém as definições com que foi executado.

### Parâmetros de configuração

O módulo utiliza vários parâmetros configuráveis que controlam o comportamento da análise:

???+ "Definições geográficas"

    ```r
    # Country identifier
    COUNTRY_ISO3 <- "GIN"  # ISO3 country code

    # Geographic level for consistency analysis
    GEOLEVEL <- "admin_area_3"  # Admin level (1=national, 2=region, 3=district, etc.)
    ```

    O parâmetro `GEOLEVEL` determina o nível de agregação para a análise de consistência. Os níveis administrativos mais baixos (3-4) captam padrões locais, mas podem ter dados escassos. Os níveis mais elevados (2) fornecem estimativas mais estáveis, mas podem ocultar inconsistências locais.

??? "Parâmetros de deteção de valores atípicos"

    ```r
    # Proportion threshold for outlier detection
    OUTLIER_PROPORTION_THRESHOLD <- 0.8  # Flag if single month > 80% of the trailing 12-month total

    # Minimum count to consider for outlier flagging
    MINIMUM_COUNT_THRESHOLD <- 100  # Only flag outliers with count > 100

    # Number of Median Absolute Deviations for statistical outlier detection
    MADS <- 10  # Flag if value > 10 MADs from median
    ```

    **Orientações de ajuste:**
    - **Deteção mais sensível**: reduzir `OUTLIER_PROPORTION_THRESHOLD` para 0,6-0,7 e reduzir `MADS` para 8
    - **Deteção menos sensível**: aumentar `OUTLIER_PROPORTION_THRESHOLD` para 0,9 e aumentar `MADS` para 12-15
    - **Unidades sanitárias pequenas**: reduzir `MINIMUM_COUNT_THRESHOLD` para 50
    - **Apenas unidades sanitárias grandes**: aumentar `MINIMUM_COUNT_THRESHOLD` para 200 ou mais

??? "Seleção dos indicadores de AQD"

    ```r
    # Core indicators used for DQA scoring (default)
    DQA_INDICATORS <- c("anc1", "penta1", "opd")

    # Consistency pairs to evaluate (default)
    CONSISTENCY_PAIRS_USED <- c("penta", "anc", "delivery")
    ```

    **Valores aceites para `DQA_INDICATORS`** (definição da plataforma **Indicadores submetidos à AQD**): qualquer combinação de `anc1`, `penta1` e `opd` (os três, quaisquer dois, ou um).

    **Valores aceites para `CONSISTENCY_PAIRS_USED`** (definição da plataforma **Pares de coerência utilizados**): a plataforma oferece apenas nove combinações:

    - `penta, anc, delivery, malaria`
    - `penta, anc, delivery` (predefinição)
    - `penta, anc`
    - `penta, delivery`
    - `anc, delivery`
    - `anc`
    - `delivery`
    - `penta`
    - `malaria`

    Assim, o par da malária só pode ser utilizado em conjunto com os outros três pares ou isoladamente.

??? "Intervalos de referência de consistência"

    ```r
    all_consistency_ranges <- list(
      pair_penta    = c(lower = 0.95, upper = Inf),  # Penta1 >= 0.95 * Penta3
      pair_anc      = c(lower = 0.95, upper = Inf),  # ANC1 >= 0.95 * ANC4
      pair_delivery = c(lower = 0.7, upper = 1.3),   # 0.7 <= BCG/Delivery <= 1.3
      pair_malaria  = c(lower = 0.9, upper = 1.1)    # 0.9 <= confirmed cases / cases treated with ACT <= 1.1
    )
    ```

    Os intervalos refletem as expectativas programáticas. Por exemplo, a ANC1 deve ser sempre pelo menos 95% da ANC4 (há mais mulheres a iniciar os cuidados do que a completar quatro consultas). A tolerância de 5% tem em conta variações na introdução de dados. A BCG, sendo uma vacina administrada à nascença, deve ser aproximadamente igual aos partos nas unidades sanitárias, com uma tolerância de 30% para variações. O lado dos partos deste par utiliza `delivery`, ou `sba` quando `delivery` não está nos dados. Os casos confirmados de malária (`rdt_positive` mais `micro_positive`) devem ser aproximadamente iguais aos casos tratados com ACT (`confirmed_malaria_treated_with_act`), com uma margem de 10%.

    Os intervalos estão fixados no código do módulo; não são definições em **Predefinições dos módulos**. O par BCG/partos aparece nas saídas de consistência, mas é sempre excluído da pontuação de AQD.

### Especificações de entrada/saída

#### Estrutura do ficheiro de entrada

**Ficheiro necessário**: `hmis_[COUNTRY_ISO3].csv`

**Colunas necessárias:**
- `facility_id` (carácter/inteiro): identificador único de cada unidade sanitária
- `period_id` (inteiro): período de tempo no formato AAAAMM (por exemplo, 202401 para janeiro de 2024)
- `indicator_common_id` (carácter): nomes padronizados dos indicadores (por exemplo, "penta1", "anc1", "opd")
- `count` (numérico): volume de serviços ou contagem para o indicador
- `admin_area_1` a `admin_area_8` (carácter): colunas de área geográfica/administrativa

**Exemplo de formato:**

```csv
facility_id,period_id,indicator_common_id,count,admin_area_1,admin_area_2,admin_area_3
FAC001,202401,penta1,45,Country_A,Province_A,District_A
FAC001,202401,anc1,67,Country_A,Province_A,District_A
FAC001,202402,penta1,52,Country_A,Province_A,District_A
```

**Requisitos de dados:**
- Recomendam-se pelo menos 12 meses de dados para uma deteção robusta de valores atípicos (a verificação proporcional utiliza uma janela dos últimos 12 meses)
- Valores em falta representados como NA ou como linhas ausentes (ambos são tratados)
- As contagens nulas devem ser zeros explícitos, e não valores em falta
- Colunas geográficas detetadas automaticamente (as colunas 2-8 são opcionais)

#### Ficheiros de saída

??? "M1_output_outlier_list.csv - apenas valores atípicos sinalizados"

    **Objetivo**: lista de referência rápida apenas com as observações sinalizadas como atípicas

    **Colunas:**

    - `facility_id`: identificador da unidade sanitária
    - `admin_area_[2-8]`: áreas geográficas (incluídas dinamicamente com base nos dados)
    - `indicator_common_id`: nome do indicador de saúde
    - `period_id`: período de tempo (AAAAMM)
    - `count`: volume de serviços comunicado

    **Caso de utilização**: gestores de dados que analisam valores atípicos específicos para investigação ou correção

??? "M1_output_outliers.csv - todos os registos com sinalizadores de valores atípicos"

    **Objetivo**: conjunto de dados completo com sinalizadores de valores atípicos para todas as combinações unidade sanitária-indicador-período

    **Colunas:**

    - `facility_id`: identificador da unidade sanitária
    - `admin_area_[2-8]`: áreas geográficas (incluídas dinamicamente com base nos dados)
    - `period_id`: período de tempo (AAAAMM)
    - `indicator_common_id`: nome do indicador de saúde
    - `outlier_flag`: sinalizador final combinado de valor atípico (0 = não atípico, 1 = atípico)

    **Caso de utilização**:

    - Entrada para o módulo Ajustes da qualidade dos dados
    - Análise estatística dos padrões de valores atípicos
    - Produção de visualizações da prevalência de valores atípicos

??? "M1_output_completeness.csv - estado de completude"

    **Objetivo**: sinalizadores de completude para todas as combinações unidade sanitária-indicador-período, incluindo registos criados explicitamente para os meses em falta

    **Colunas:**

    - `facility_id`: identificador da unidade sanitária
    - `admin_area_[2-8]`: áreas geográficas (incluídas dinamicamente com base nos dados)
    - `indicator_common_id`: nome do indicador de saúde
    - `period_id`: período de tempo (AAAAMM)
    - `completeness_flag`: 0=Incompleto (em falta), 1=Completo (comunicado)

    **Características especiais**:

    - Contém linhas explícitas para os meses sem comunicação
    - Os períodos inativos (6+ meses no início/fim com completeness_flag=2) são excluídos da exportação
    - Séries cronológicas completas para cada combinação unidade sanitária-indicador
    - Uma unidade sanitária só aparece para um indicador se tiver comunicado esse indicador pelo menos uma vez

    **Caso de utilização**:

    - Cálculo das percentagens de completude
    - Identificação de lacunas na comunicação
    - Análise de tendências do comportamento de comunicação

??? "M1_output_consistency_geo.csv - consistência ao nível geográfico"

    **Objetivo**: sinalizadores de consistência calculados ao nível geográfico especificado (por exemplo, distrito)

    **Colunas:**

    - `admin_area_[2-8]`: identificadores geográficos até ao GEOLEVEL especificado (incluídos dinamicamente com base nos dados)
    - `period_id`: período de tempo (AAAAMM)
    - `ratio_type`: nome do par de consistência (por exemplo, "pair_penta", "pair_anc")
    - `sconsistency`: sinalizador binário (1=consistente, 0=inconsistente, NA=não é possível calcular)

    **Formato**: formato longo com uma linha por área geográfica, período e tipo de rácio

    **Caso de utilização**:

    - Compreender os padrões de prestação de serviços ao nível distrital
    - Identificar áreas geográficas com problemas de consistência
    - Criar mapas de calor de consistência por zona

??? "M1_output_dqa.csv - pontuações finais de AQD"

    **Objetivo**: pontuações compostas de qualidade dos dados por unidade sanitária e período de tempo

    **Colunas:**

    - `facility_id`: identificador da unidade sanitária
    - `admin_area_[2-8]`: áreas geográficas (incluídas dinamicamente com base nos dados)
    - `period_id`: período de tempo (AAAAMM)
    - `dqa_mean`: média das pontuações das componentes (0-1)
    - `dqa_score`: aprovação/reprovação global binária (1 = todas as verificações aprovadas; 0 = pelo menos uma verificação falhou)

    **Caso de utilização**:

    - Filtrar dados para os módulos seguintes (por exemplo, utilizar apenas as unidades sanitárias-mês com dqa_score=1)
    - Acompanhar as tendências da qualidade dos dados ao longo do tempo
    - Identificar as unidades sanitárias que precisam de apoio para melhorar a qualidade dos dados

### Documentação das funções principais

??? "load_and_preprocess_data()"

    **Assinatura**: `load_and_preprocess_data(file_path)`

    **Objetivo**: carrega os dados do HMIS e prepara-os para análise, incluindo o indicador composto da malária

    **Parâmetros:**

    - `file_path` (carácter): caminho para o ficheiro CSV do HMIS

    **Devolve**: lista que contém:

    - `data`: data.table pré-processada
    - `geo_cols`: vetor com os nomes das colunas geográficas detetadas

    **Processo:**
    1. Deteta todas as colunas de área administrativa (admin_area_1 a admin_area_8)
    2. Lê apenas as colunas utilizadas do ficheiro CSV do HMIS
    3. Mantém `period_id` como inteiro no formato AAAAMM, que se ordena corretamente no tempo
    4. Cria um indicador composto da malária quando `rdt_positive`, `micro_positive` e `confirmed_malaria_treated_with_act` estão todos presentes:
       - Combina `rdt_positive` + `micro_positive` em `rdt_positive_plus_micro`
       - Este indicador composto é utilizado na verificação de consistência da malária

    **Exemplo:**

    ```r
    inputs <- load_and_preprocess_data("hmis_ISO3.csv")
    data <- inputs$data
    geo_cols <- inputs$geo_cols
    ```

??? "validate_consistency_pairs()"

    **Assinatura**: `validate_consistency_pairs(consistency_params, data)`

    **Objetivo**: verifica se os pares de indicadores necessários existem no conjunto de dados antes de executar a análise de consistência

    **Parâmetros:**

    - `consistency_params`: lista que contém consistency_pairs e consistency_ranges
    - `data`: o conjunto de dados do HMIS

    **Devolve**: consistency_params atualizada apenas com os pares válidos (lista vazia se não houver pares válidos)

    **Processo:**
    1. Verifica quais os indicadores disponíveis no conjunto de dados
    2. Remove os pares de consistência em que um ou ambos os indicadores estão em falta
    3. Emite um aviso com a lista dos pares removidos
    4. Devolve uma lista vazia se não restar nenhum par válido

    **Exemplo de saída:**

    ```
    Warning: The following consistency pairs were removed due to missing indicators: pair_delivery, pair_malaria
    ```

??? "outlier_analysis()"

    **Assinatura**: `outlier_analysis(data, geo_cols, outlier_params)`

    **Objetivo**: identifica valores atípicos estatísticos nos volumes de serviços das unidades sanitárias utilizando dois métodos de deteção

    **Parâmetros:**

    - `data`: dados do HMIS com facility_id, indicator_common_id, period_id, count
    - `geo_cols`: vetor com os nomes das colunas geográficas
    - `outlier_params`: lista que contém:
      - `outlier_pc_threshold`: limiar de proporção (predefinição 0,8)
      - `count_threshold`: limiar mínimo de contagem (predefinição 100)

    **Devolve**: dataframe com sinalizadores de valores atípicos e métricas de diagnóstico para cada combinação unidade sanitária-indicador-período

    **Campos calculados:**

    - `median_volume`: contagem mediana por unidade sanitária-indicador
    - `mad_volume`: MAD calculado sobre os valores >= mediana
    - `mad_residual`: resíduo padronizado (|count - median| / MAD)
    - `outlier_mad`: sinalizador binário (1 se mad_residual > MADS)
    - `pc`: contribuição proporcional para o total dos últimos 12 meses (janela móvel que termina no período da linha)
    - `outlier_pc`: sinalizador binário (1 se pc > limiar)
    - `outlier_flag`: sinalizador final (1 se um dos métodos sinalizar E count > limiar mínimo)

    **Etapas do algoritmo:**

    **Etapa 1**: calcular o volume mediano de cada combinação unidade sanitária-indicador

    **Etapa 2**: calcular o MAD utilizando apenas os valores iguais ou superiores à mediana
    - Evita o enviesamento causado por unidades sanitárias com muitos meses de baixo volume
    - Padroniza os resíduos dividindo a distância absoluta |count - median| pelo MAD
    - Sinaliza outlier_mad = 1 se mad_residual > parâmetro MADS
    - Como a distância é absoluta, os valores muito abaixo da mediana também podem ser sinalizados

    **Etapa 3**: calcular a contribuição proporcional
    - Para cada combinação unidade sanitária-indicador-período, somar a contagem dos últimos 12 meses que terminam nesse período (janela móvel)
    - Calcular pc = count / window_total (pc é NA se o total da janela for 0)
    - Sinaliza outlier_pc = 1 se pc > OUTLIER_PROPORTION_THRESHOLD
    - Este denominador de janela móvel substitui um denominador de ano civil, que sinalizava erradamente as unidades sanitárias cuja única comunicação ocorria no início de um ano civil (o seu único mês era o seu próprio denominador)

    **Etapa 4**: combinar os sinalizadores
    - outlier_flag final = 1 se (outlier_mad = 1 OU outlier_pc = 1) E count > MINIMUM_COUNT_THRESHOLD
    - O limiar (predefinição 100) garante que apenas volumes substanciais são sinalizados, evitando falsos positivos em unidades sanitárias de baixo volume

??? "process_completeness()"

    **Assinatura**: `process_completeness(outlier_data_main)`

    **Objetivo**: função principal de orquestração que gera séries cronológicas completas e atribui sinalizadores de completude a todos os indicadores

    **Parâmetros:**

    - `outlier_data_main`: resultados da análise de valores atípicos (contém todas as combinações unidade sanitária-indicador-período com contagens)

    **Devolve**: conjunto de dados em formato longo com sinalizadores de completude para todas as combinações unidade sanitária-indicador-período

    **Processo:**

    1. Identifica globalmente o primeiro e o último período de comunicação de cada indicador
    2. Chama `generate_full_series_per_indicator()` para cada indicador
    3. Aplica a lógica de classificação da completude (completo/incompleto/inativo)
    4. Junta os metadados geográficos
    5. Combina os resultados de todos os indicadores
    6. Remove os períodos inativos (completeness_flag = 2)

    **Estrutura de saída:**

    - Linhas explícitas para os períodos comunicados e não comunicados
    - Sinalizador de completude: 0 (incompleto), 1 (completo), 2 (inativo - removido)
    - Série cronológica completa do primeiro ao último período de comunicação por indicador

??? "generate_full_series_per_indicator()"

    **Assinatura**: `generate_full_series_per_indicator(outlier_data, indicator_id, timeframe)`

    **Objetivo**: cria uma série cronológica mensal completa para um indicador específico, preenchendo as lacunas em que as unidades sanitárias não comunicaram

    **Parâmetros:**

    - `outlier_data`: data.table com os resultados dos valores atípicos
    - `indicator_id`: indicador específico a processar (por exemplo, "penta1")
    - `timeframe`: tabela de dados com first_pid e last_pid para cada indicador

    **Devolve**: série cronológica completa com linhas explícitas para os períodos comunicados e não comunicados

    **Processo:**

    1. Filtra os dados para o indicador específico
    2. Gera uma sequência mensal do primeiro ao último period_id desse indicador
    3. Cria uma grelha completa unidade sanitária-período (todas as unidades sanitárias × todos os meses) com o produto cartesiano `CJ()`
    4. Junta os dados efetivamente comunicados
    5. As contagens em falta indicam períodos sem comunicação
    6. Aplica o algoritmo de deteção de inatividade

    **Algoritmo de deteção de inatividade:**

    ```r
    # A facility is flagged inactive (offline_flag = 2) if:
    # 1. Missing 6+ consecutive months BEFORE first report, OR
    # 2. Missing 6+ consecutive months AFTER last report

    offline_flag := fifelse(
      (missing_group == 1 & missing_count >= 6 & !first_report_idx) |
      (missing_group == max(missing_group) & missing_count >= 6 & !last_report_idx),
      2L, 0L
    )
    ```

    **Exemplo de cronologia:**

    ```
    Facility A reporting pattern for indicator "penta1":
    Period:  202001 202002 202003 202004 202005 202006 202007 202008 202009 202010 202011 202012
    Count:   NA     NA     NA     NA     NA     NA     50     30     NA     NA     40     35
    Flag:    2      2      2      2      2      2      1      1      0      0      1      1
             [-------------Inactive-------------] [-------Active period with gaps-------]

    Explanation:
    - First 6 months: Inactive (6 consecutive months missing before the first report at 202007)
    - 202007-202008: Complete (reported)
    - 202009-202010: Incomplete (gaps in active period)
    - 202011-202012: Complete (reported)

    If only 4 months were missing before the first report, those months would be
    flagged 0 (incomplete), not inactive.
    ```

??? "geo_consistency_analysis()"

    **Assinatura**: `geo_consistency_analysis(data, geo_cols, geo_level, consistency_params)`

    **Objetivo**: calcula os rácios de consistência ao nível geográfico para ter em conta os pacientes que procuram serviços em várias unidades sanitárias dentro de um distrito/bairro

    **Parâmetros:**

    - `data`: dados de valores atípicos (com os valores atípicos já sinalizados)
    - `geo_cols`: vetor com os nomes das colunas geográficas
    - `geo_level`: nível geográfico de agregação (por exemplo, "admin_area_3")
    - `consistency_params`: lista com consistency_pairs e consistency_ranges

    **Devolve**: dataframe em formato longo com os resultados de consistência ao nível geográfico

    **Processo:**

    1. Exclui os valores atípicos (define a contagem como NA quando outlier_flag = 1)
    2. Agrega os dados ao nível geográfico especificado por período (soma das unidades sanitárias)
    3. Converte para formato largo (uma coluna por indicador)
    4. Calcula o rácio de cada par de indicadores
    5. Sinaliza a consistência com base nos intervalos predefinidos

    **Colunas de saída:**

    - Identificadores geográficos (até ao nível especificado)
    - `period_id`: período de tempo
    - `ratio_type`: nome do par de consistência (por exemplo, "pair_penta")
    - `consistency_ratio`: valor do rácio calculado
    - `sconsistency`: sinalizador binário (1 = consistente, 0 = inconsistente, NA = não é possível calcular)

    **Exemplo de saída:**

    ```
    admin_area_2  admin_area_3  period_id  ratio_type    consistency_ratio  sconsistency
    District_A    Ward_1        202401     pair_penta    1.05               1
    District_A    Ward_1        202401     pair_anc      0.88               0
    District_A    Ward_2        202401     pair_penta    0.97               1
    ```

    **Fundamentação**: medir a consistência ao nível geográfico tem em conta a deslocação dos pacientes entre unidades sanitárias e dá uma imagem mais exata dos padrões de utilização dos serviços numa comunidade.

??? "expand_geo_consistency_to_facilities()"

    **Assinatura**: `expand_geo_consistency_to_facilities(facility_metadata, geo_consistency_results, geo_level)`

    **Objetivo**: atribui os resultados de consistência ao nível geográfico a cada unidade sanitária

    **Parâmetros:**

    - `facility_metadata`: lista de unidades sanitárias com as respetivas atribuições geográficas
    - `geo_consistency_results`: saída de geo_consistency_analysis()
    - `geo_level`: nível geográfico utilizado na análise de consistência

    **Devolve**: conjunto de dados ao nível da unidade sanitária com sinalizadores de consistência

    **Processo:**

    - Extrai a lista de unidades sanitárias com as respetivas atribuições geográficas
    - Efetua uma junção à esquerda para replicar as pontuações de consistência do nível geográfico em todas as unidades sanitárias dessa área
    - Utiliza uma relação muitos-para-muitos para tratar vários períodos e tipos de rácio

    **Fundamentação**: como a consistência é medida ao nível geográfico (tendo em conta a deslocação dos pacientes entre unidades sanitárias), todas as unidades sanitárias do mesmo distrito/bairro recebem as mesmas pontuações de consistência.

??? "dqa_with_consistency()"

    **Assinatura**: `dqa_with_consistency(completeness_data, consistency_data, outlier_data, geo_cols, dqa_rules)`

    **Objetivo**: calcula pontuações de AQD completas, incluindo as verificações de consistência quando existem pares de consistência disponíveis

    **Parâmetros:**

    - `completeness_data`: saída de process_completeness()
    - `consistency_data`: resultados de consistência por unidade sanitária em formato largo
    - `outlier_data`: saída de outlier_analysis()
    - `geo_cols`: vetor com os nomes das colunas geográficas
    - `dqa_rules`: lista que especifica os valores exigidos para cada dimensão

    **Configuração das regras de AQD:**

    ```r
    dqa_rules <- list(
      completeness = 1,   # Must be complete (flag = 1)
      outlier_flag = 0,   # Must NOT be an outlier (flag = 0)
      sconsistency = 1    # Must be consistent (flag = 1)
    )
    ```

    **Algoritmo de pontuação:**

    **1. Pontuação de completude-valores atípicos** (por unidade sanitária-período):
    - Cada indicador de AQD obtém 0-2 pontos (1 pela completude + 1 pela ausência de valor atípico)
    - Máximo possível = 2 × número de indicadores de AQD
    - Pontuação = total de pontos / máximo de pontos

    **2. Pontuação de consistência** (por unidade sanitária-período):
    - O par BCG/partos (`pair_delivery`) é removido primeiro: nunca conta na pontuação de AQD
    - Só conta os pares em que ambos os indicadores existem (os pares NA são excluídos do denominador)
    - Pontuação = número de pares aprovados / número de pares disponíveis
    - Se nenhum par estiver disponível, não há pontuação de consistência: a consistência é excluída para essa unidade sanitária-período

    **3. Pontuação média de AQD:**
    - Média da pontuação de completude-valores atípicos e da pontuação de consistência
    - Fórmula: `(completeness_outlier_score + consistency_score) / 2`
    - Quando nenhum par está disponível, `dqa_mean` é igual à pontuação de completude-valores atípicos

    **4. Pontuação binária de AQD:**
    - 1 se todas as verificações forem aprovadas (completo, sem valores atípicos e consistente em todos os pares disponíveis)
    - 0 se alguma verificação falhar

    **Tratamento de indicadores em falta:**
    A função trata de forma inteligente os casos em que faltam alguns indicadores de consistência:
    - Os valores NA nos pares de consistência NÃO são substituídos por 0
    - Apenas os pares disponíveis contribuem para o denominador
    - Isto evita penalizar as unidades sanitárias por indicadores que não fornecem

    **Exemplo de cálculo:**

    ```
    Facility X in period 202401:
    - DQA Indicators: penta1, anc1, opd (3 indicators)
    - Completeness: All 3 complete → 3 points
    - Outliers: None → 3 points
    - Total: 6/6 → completeness_outlier_score = 1.0

    Consistency Pairs:
    - pair_penta (penta1/penta3): Pass (1)
    - pair_anc (anc1/anc4): Fail (0)
    - pair_delivery: not counted (always left out of the DQA score)

    Consistency calculation:
    - Available pairs: 2 (penta, anc)
    - Passing pairs: 1 (penta)
    - consistency_score = 1/2 = 0.5

    Final scores:
    - dqa_mean = (1.0 + 0.5) / 2 = 0.75
    - dqa_score = 0 (not all pairs passed)
    ```

??? "dqa_without_consistency()"

    **Assinatura**: `dqa_without_consistency(completeness_data, outlier_data, geo_cols, dqa_rules)`

    **Objetivo**: calcula as pontuações de AQD utilizando apenas as verificações de completude e de valores atípicos quando os dados de consistência não estão disponíveis ou não existe nenhum par de consistência válido

    **Quando é utilizada:**

    - Nenhum par de consistência definido na configuração
    - Todos os pares de consistência têm indicadores em falta
    - O conjunto de dados não contém indicadores emparelhados

    **Pontuação:**

    - Utiliza apenas as componentes de completude e de valores atípicos
    - `dqa_mean` = `completeness_outlier_score`
    - `dqa_score` = 1 se todas as verificações de completude e de valores atípicos forem aprovadas, 0 caso contrário

    **Estrutura de saída:**

    ```r
    dqa_results <- data.frame(
      facility_id,
      admin_area_X,              # Dynamic geographic columns
      period_id,
      completeness_outlier_score, # Range: 0-1
      dqa_mean,                   # Range: 0-1 (equals completeness_outlier_score)
      dqa_score                   # Binary: 0 or 1
    )
    ```

### Métodos estatísticos e algoritmos

??? "Cálculo do desvio absoluto mediano (MAD)"

    O MAD é uma medida robusta de variabilidade, menos sensível a valores atípicos do que o desvio-padrão.

    **Algoritmo MAD padrão:**
    1. Calcular a mediana do conjunto de dados
    2. Calcular os desvios absolutos: |valor - mediana| para cada ponto de dados
    3. Encontrar a mediana destes desvios absolutos
    4. Multiplicar por 1,4826 (o valor predefinido da função `mad()` do R), para que o MAD seja comparável a um desvio-padrão em dados com distribuição normal

    **Modificação FASTR:**
    O módulo aplica `mad()` apenas aos valores iguais ou superiores à mediana da unidade sanitária, de modo que o MAD reflita a dispersão dos meses normais e elevados e não seja puxado para baixo por muitos meses de baixo volume. O MAD é centrado na mediana destes valores; o resíduo é depois medido a partir da mediana global da unidade sanitária.

    **Cálculo do grau de atipicidade:**

    $$
    \text{MAD Residual} = \frac{|\text{volume} - \text{median volume}|}{\text{MAD}}
    $$

    **Classificação dos valores atípicos:**
    - Se o resíduo MAD for > 10 (configurável através do parâmetro `MADS`), o valor é sinalizado como valor atípico baseado no MAD (`outlier_mad = 1`)
    - O resíduo utiliza a distância absoluta, pelo que podem ser sinalizados tanto valores muito abaixo como muito acima da mediana
    - O `outlier_flag` final exige também count > 100

    **Exemplo:**

    ```
    Facility ABC, Indicator: penta1
    Monthly counts: 20, 25, 22, 28, 24, 26, 150, 23, 27, 25, 21, 24

    Step 1: Median of all 12 values = 24.5
    Step 2: Values >= median: 25, 28, 26, 150, 27, 25
    Step 3: Median of these values = 26.5
            Absolute deviations from 26.5: 1.5, 1.5, 0.5, 123.5, 0.5, 1.5
    Step 4: MAD = median(0.5, 0.5, 1.5, 1.5, 1.5, 123.5) x 1.4826 = 1.5 x 1.4826 = 2.22
    Step 5: For count=150: MAD residual = |150 - 24.5| / 2.22 = 56.4
    Step 6: 56.4 > 10 AND 150 > 100, therefore outlier_flag = 1
    ```

??? "Deteção proporcional de valores atípicos"

    Este método identifica os meses em que uma única observação representa uma proporção invulgarmente grande do volume comunicado pela unidade sanitária para o indicador nos 12 meses anteriores.

    **Algoritmo:**
    1. Para cada combinação unidade sanitária-indicador-período, somar a contagem dos últimos 12 meses que terminam nesse período (janela móvel por unidade sanitária × indicador)
    2. Calcular a proporção: `pc = monthly_count / window_total` (NA se o total da janela for 0)
    3. Sinalizar como valor atípico proporcional (`outlier_pc = 1`) se `pc > OUTLIER_PROPORTION_THRESHOLD` (predefinição 0,8)
    4. O `outlier_flag` final exige também count > 100

    **Fundamentação:**
    Uma unidade sanitária que comunica 80% do volume dos últimos 12 meses num único mês indica provavelmente um erro de introdução de dados (por exemplo, comunicação cumulativa em vez de mensal, ou um dígito a mais). A janela dos últimos 12 meses substitui um denominador anterior baseado no ano civil: uma unidade sanitária cuja única comunicação ocorria no início de um ano civil era o seu próprio denominador (pc ≈ 1,0) e era sinalizada erradamente.

    **Exemplo:**

    ```
    Facility XYZ, Indicator: anc1
    Monthly counts (Jun 2023 – May 2024):
      Jun  Jul  Aug  Sep  Oct  Nov  Dec  Jan  Feb  Mar  Apr  May
       15   18   12   16   14   17   13   16   15   14   12  890

    For May 2024 (count=890):
    window_total = 15+18+12+16+14+17+13+16+15+14+12+890 = 1052
    pc = 890 / 1052 = 0.846
    0.846 > 0.8 AND 890 > 100, therefore outlier_flag = 1
    ```

??? "Referências dos rácios de consistência"

    O módulo aplica referências definidas programaticamente aos pares de indicadores:

    **Consistência ANC:**

    $$
    \text{ANC consistency} =
    \begin{cases}
    1, & \frac{\text{ANC1 Volume}}{\text{ANC4 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretação**: mais mulheres devem iniciar os cuidados pré-natais (ANC1) do que completar quatro consultas (ANC4). Espera-se que o rácio seja ≥ 0,95, o que permite uma tolerância de até 5% para variações nos dados.

    **Consistência Penta:**

    $$
    \text{Penta consistency} =
    \begin{cases}
    1, & \frac{\text{Penta1 Volume}}{\text{Penta3 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretação**: mais crianças devem receber a Penta1 do que completar a série de três doses (Penta3).

    **Consistência BCG/partos:**

    $$
    \text{BCG/delivery consistency} =
    \begin{cases}
    1, & 0.7 \leq \frac{\text{BCG volume}}{\text{Delivery volume}} \leq 1.3 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretação**: a BCG é uma vacina administrada à nascença, pelo que as vacinações com BCG devem ser aproximadamente iguais aos partos nas unidades sanitárias. O intervalo mais alargado (±30%) tem em conta os bebés nascidos noutros locais que recebem a BCG na unidade sanitária e os bebés nascidos na unidade sanitária que recebem a BCG noutro local. Quando `delivery` não está nos dados, utiliza-se `sba` (partos assistidos por pessoal qualificado). Este par é apresentado nas saídas de consistência, mas nunca é contado na pontuação de AQD.

    **Consistência da malária** (par opcional):

    $$
    \text{Malaria consistency} =
    \begin{cases}
    1, & 0.9 \leq \frac{\text{RDT positive + microscopy positive}}{\text{Confirmed cases treated with ACT}} \leq 1.1 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretação**: os casos confirmados de malária devem ser aproximadamente iguais aos casos confirmados tratados com ACT, com uma margem de 10%. O par só é construído quando `rdt_positive`, `micro_positive` e `confirmed_malaria_treated_with_act` estão todos nos dados, e só é utilizado quando **Pares de coerência utilizados** inclui `malaria`.

    **Pormenor de implementação:**
    A consistência é avaliada ao nível do distrito/bairro (especificado por `GEOLEVEL`) para ter em conta os pacientes que recorrem a várias unidades sanitárias da sua área para diferentes serviços.

??? "Cálculo da completude"

    Para um determinado indicador num determinado mês:

    $$
    \text{Completeness} = \frac{\text{Number of reporting facilities}}{\text{Number of expected facilities}} \times 100
    $$

    **Definição de unidades sanitárias esperadas:**
    Espera-se que uma unidade sanitária comunique um indicador se alguma vez o tiver comunicado durante o período de análise E se não estiver sinalizada como inativa.

    **Definição de unidade sanitária inativa:**
    Uma unidade sanitária é sinalizada como inativa nos períodos em que não comunicou durante seis ou mais meses consecutivos antes do seu primeiro relatório ou depois do seu último relatório.

    **Exemplo:**

    ```
    District has 20 facilities that have ever reported penta1 data in 2024
    In March 2024:
    - 18 facilities submitted penta1 data
    - 2 facilities did not submit (but are not inactive)

    Completeness = 18 / 20 × 100 = 90%
    ```

    **Nota importante**: um nível elevado de completude não indica necessariamente que o HMIS seja representativo de toda a prestação de serviços no país, uma vez que alguns serviços podem não ser prestados nas unidades sanitárias ou algumas unidades sanitárias podem não comunicar. Nos países em que o DHIS2 não armazena zeros, a completude dos indicadores pode ser subestimada se houver muitas unidades sanitárias de baixo volume.

??? "Cálculo da pontuação composta de AQD"

    A pontuação de AQD combina três dimensões de qualidade para um conjunto definido de indicadores principais.

    **Pontuações das componentes:**

    **1. Pontuação de completude-valores atípicos:**

    $$
    \text{Completeness-outlier score} = \frac{\sum (\text{completeness pass} + \text{outlier pass})}{2 \times \text{number of DQA indicators}}
    $$

    **2. Pontuação de consistência:**

    $$
    \text{Consistency score} = \frac{\text{Number of pairs passing benchmarks}}{\text{Number of available pairs}}
    $$

    O par BCG/partos não é contado. Quando nenhum par está disponível para uma unidade sanitária-mês, não há pontuação de consistência e a pontuação média de AQD é igual à pontuação de completude-valores atípicos.

    **3. Pontuação média de AQD:**

    $$
    \text{DQA mean} = \frac{\text{Completeness-outlier score} + \text{Consistency score}}{2}
    $$

    **4. Pontuação binária de AQD:**

    $$
    \text{DQA score} =
    \begin{cases}
    1, & \text{if all checks pass (complete, no outliers, consistent)} \\
    0, & \text{if any check fails}
    \end{cases}
    $$

    **Critérios de aprovação da pontuação binária:**
    - TODOS os indicadores de AQD devem estar completos (completeness_flag = 1)
    - TODOS os indicadores de AQD devem estar livres de valores atípicos (outlier_flag = 0)
    - TODOS os pares de consistência disponíveis, exceto BCG/partos, devem cumprir as referências (sconsistency = 1)

    **Exemplo de cálculo:**

    ```
    Facility 123, Period 202403
    DQA Indicators: penta1, anc1, opd

    Completeness: penta1=1, anc1=1, opd=1 → 3 points
    Outliers: penta1=0, anc1=0, opd=0 → 3 points
    Completeness-Outlier Score = 6 / (2×3) = 1.0

    Consistency Pairs:
    - pair_penta: 1 (pass)
    - pair_anc: 1 (pass)
    Consistency Score = 2 / 2 = 1.0

    DQA Mean = (1.0 + 1.0) / 2 = 1.0
    DQA Score = 1 (all checks passed)
    ```

### Utilização dos ficheiros de saída

??? "Exemplo: resumir o ficheiro de saída da AQD em R"

    ```r
    # Load DQA results
    dqa_results <- read.csv("M1_output_dqa.csv")

    # Filter to high-quality facility-months only
    high_quality <- dqa_results %>%
      filter(dqa_score == 1)

    # Calculate percentage of facility-months passing DQA by district
    quality_by_district <- dqa_results %>%
      group_by(admin_area_2, period_id) %>%
      summarize(
        total_facility_months = n(),
        passing_quality = sum(dqa_score == 1),
        pct_passing = 100 * passing_quality / total_facility_months
      )

    # Identify facilities with consistently poor quality (never passing)
    poor_quality_facilities <- dqa_results %>%
      group_by(facility_id) %>%
      summarize(
        months_analyzed = n(),
        months_passed = sum(dqa_score == 1),
        pct_passed = 100 * months_passed / months_analyzed
      ) %>%
      filter(pct_passed == 0)
    ```

### Resolução de problemas

??? "Problema: o módulo ignora a análise de consistência"

    **Sintomas:**

    - O registo do módulo mostra "No valid consistency pairs found"
    - `M1_output_consistency_geo.csv` tem apenas cabeçalhos
    - As pontuações de AQD são calculadas sem a componente de consistência

    **Causa:** em todos os pares escolhidos, falta pelo menos um indicador nos dados. Cada par precisa dos seus dois indicadores:

    - `pair_penta`: `penta1` e `penta3`
    - `pair_anc`: `anc1` e `anc4`
    - `pair_delivery`: `bcg` e `delivery` (ou `sba` quando `delivery` não está nos dados)
    - `pair_malaria`: `rdt_positive`, `micro_positive` e `confirmed_malaria_treated_with_act`

    **Soluções:**

    1. Em **Predefinições dos módulos**, escolher uma combinação de pares de coerência cujos indicadores estejam nos dados
    2. Verificar se os indicadores estão associados aos nomes de indicadores FASTR esperados quando os dados são importados
    3. Aceitar que a AQD seja calculada sem a componente de consistência

??? "Problema: demasiados valores sinalizados como atípicos"

    **Sintomas:**

    - Uma proporção muito elevada de `outlier_flag = 1` em `M1_output_outliers.csv`
    - Um `M1_output_outlier_list.csv` muito longo

    **Diagnóstico:** os limiares podem ser demasiado sensíveis para o contexto dos seus dados.

    **Soluções** (todas em **Predefinições dos módulos**):

    1. Aumentar **Número de MADs** (predefinição 10), por exemplo para 15
    2. Aumentar **Limiar de proporção para a deteção de valores atípicos** (predefinição 0,8), por exemplo para 0,9
    3. Aumentar **Limiar mínimo de contagem para consideração** (predefinição 100), por exemplo para 200, para se concentrar nos volumes maiores
    4. Rever os dados: verificar se existem problemas reais de qualidade que exijam limpeza dos dados em vez de ajuste dos parâmetros

??? "Problema: não foram gerados resultados de AQD"

    **Sintomas:**

    - `M1_output_dqa.csv` está vazio ou tem apenas cabeçalhos
    - O registo do módulo mostra "Skipping DQA analysis - none of the required indicators found"

    **Causa:** nenhum dos indicadores escolhidos em **Indicadores submetidos à AQD** existe nos dados. O módulo utiliza os indicadores escolhidos que estiverem presentes, pelo que isto só acontece quando nenhum deles está.

    **Solução:** em **Predefinições dos módulos**, escolher uma combinação que inclua indicadores presentes nos dados.

??? "Problema: os rácios de consistência parecem incorretos"

    **Sintomas:**

    - A maioria das áreas falha as verificações de consistência

    **Diagnóstico:** o nível geográfico utilizado para a consistência pode não ser adequado aos dados, por exemplo quando as áreas contêm apenas uma ou duas unidades sanitárias.

    **Soluções:**

    1. Se as áreas tiverem muito poucas unidades sanitárias, escolher um nível mais elevado (por exemplo `admin_area_2`) em **Nível administrativo utilizado para associar as unidades sanitárias à coerência geográfica correspondente**, em **Predefinições dos módulos**
    2. Se os rácios forem geralmente inferiores a 0,95 para os pares ANC ou Penta, isso pode indicar problemas programáticos reais (abandono elevado) e não problemas de qualidade dos dados
    3. Os intervalos de referência estão fixados no código do módulo e não podem ser alterados em **Predefinições dos módulos**

??? "Problema: as percentagens de completude parecem baixas"

    **Sintomas:**

    - Uma proporção elevada de `completeness_flag = 0` em `M1_output_completeness.csv`

    **Diagnóstico:** pode ser legítimo (má comunicação) ou uma consequência da forma como o seu DHIS2 armazena os valores zero.

    **Considerações:**

    1. Se o seu DHIS2 não armazena zeros, as unidades sanitárias de baixo volume podem parecer incompletas quando, legitimamente, não tinham serviços a comunicar
    2. As percentagens de completude devem ser interpretadas no seu contexto - 70% de completude pode ser aceitável, dependendo do sistema de saúde

### Notas de utilização

??? "Orientações de interpretação"

    **Sinalizadores de valores atípicos:**
    - outlier_flag = 1 sugere potenciais problemas de qualidade dos dados, mas exige investigação
    - Nem todos os valores atípicos sinalizados são erros (campanhas de serviços reais podem desencadear sinalizações)

    **Completude:**
    - A percentagem de completude varia consoante o contexto do sistema de saúde
    - 80-90% ou mais é geralmente bom, mas depende do país
    - A tendência ao longo do tempo é mais informativa do que a percentagem absoluta
    - Uma completude baixa para indicadores específicos pode refletir lacunas reais nos serviços

    **Consistência:**
    - sconsistency = 0 pode indicar problemas de qualidade dos dados OU problemas de desempenho programático (por exemplo, abandono elevado)
    - Exige conhecimento programático para ser interpretada
    - Os padrões geográficos podem ajudar a distinguir problemas sistemáticos de erros aleatórios

    **Pontuações de AQD:**
    - dqa_score = 1 indica que os dados passaram em todas as verificações e podem ser utilizados sem ajuste
    - dqa_score = 0 exige investigação adicional
    - dqa_mean dá uma visão mais matizada (0,75 = maioritariamente bom, 0,25 = maioritariamente fraco)

??? "Escolher as saídas a analisar"

    **Para a avaliação inicial**:

    - Começar pelos mapas de calor de síntese da AQD para identificar áreas/indicadores com problemas
    - Concentrar-se nos indicadores de grande volume (ANC1, Penta1, partos), que são mais fiáveis
    - Analisar as tendências de completude ao longo do tempo antes das estimativas pontuais

    **Para uma investigação mais aprofundada**:

    - Utilizar os ficheiros de detalhe dos valores atípicos para ver os valores específicos sinalizados
    - Cruzar os problemas de consistência com o conhecimento programático
    - Comparar os padrões em áreas geográficas adjacentes

    **Ordem de prioridade**:

    1. Completude - determina se os dados representam o quadro completo
    2. Valores atípicos - distorcem diretamente as estatísticas agregadas
    3. Consistência - pode indicar problemas sistémicos ou de introdução de dados

??? "Limitações"

    **Limitações estatísticas**:

    - A deteção de valores atípicos baseada no MAD pressupõe distribuições aproximadamente simétricas
    - Os intervalos de referência de consistência estão fixados no módulo e podem não se adequar a todos os contextos
    - A avaliação da completude exige uma lista mestra de unidades sanitárias exata

    **Advertências de interpretação**:

    - Nem todos os problemas sinalizados são erros (campanhas e surtos causam picos reais)
    - As falhas de consistência podem refletir problemas programáticos e não de qualidade dos dados
    - As agregações geográficas podem ocultar a variação ao nível das unidades sanitárias

    **Requisitos de dados**:

    - Recomendam-se pelo menos 12 meses de dados para uma deteção estável de valores atípicos
    - Os identificadores das unidades sanitárias devem ser coerentes entre períodos
    - A falta de identificadores geográficos limita a análise subnacional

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

<!-- SLIDE:m4_0 -->
## Pipeline analítico FASTR

![Pipeline analítico w:1000](../resources/diagrams_pt/analytical_pipeline.svg)

O FASTR passa por seis módulos: **Avaliação da qualidade dos dados**, **Ajustes da qualidade dos dados**, **Utilização dos serviços**, **Detecção de perturbações**, **Denominadores de cobertura** e **Estimativas de cobertura**. Estes avaliam a qualidade dos dados, ajustam os problemas encontrados, analisam os volumes de serviços, detetam perturbações, constroem os denominadores da população-alvo e, por fim, estimam a cobertura.

Veremos como funciona cada passo de cada vez.
<!-- /SLIDE -->

<!-- SLIDE:m4_1 -->
## Abordagem FASTR à qualidade dos dados

O FASTR adopta uma abordagem multifacetada, baseada na convicção de que **a qualidade dos dados não deve ser uma barreira à sua utilização**. A utilização de dados e o fornecimento de feedback é, por si só, o primeiro passo para melhorar a qualidade dos dados.

- Avaliamos e ajustamos a qualidade dos dados ao nível das unidades sanitárias, com base nos registos HMIS através do acesso API.
- Concentramo-nos em indicadores de grande volume, porque os serviços mais utilizados produzem estimativas mais estáveis.
- Damos ênfase à variação no tempo e no espaço em vez de estimativas pontuais precisas.
- Interpretamos os resultados de forma colaborativa com os decisores nacionais, para que as conclusões se traduzam em ação.
<!-- /SLIDE -->

<!-- SLIDE:m4_1b -->
## Fundamentação para a avaliação da qualidade dos dados

**Desafio:** Os dados de rotina das unidades de saúde podem conter limitações de qualidade:
- Os valores reportados podem estar fora de intervalos plausíveis
- As lacunas nos relatórios afectam a completude dos dados
- Existem incoerências entre indicadores relacionados

&nbsp;

**Implicações:** As limitações da qualidade dos dados afectam a tomada de decisões
- Avaliações inexactas das tendências da prestação de serviços
- Identificação incorrecta de áreas que requerem intervenção
- Afetação de recursos insuficiente
<!-- /SLIDE -->

<!-- SLIDE:m4_1a -->
<!-- _class: dense-table -->

## Medidas de qualidade dos dados - detalhadas

| Domínio da qualidade dos dados | O que mede? | Como é avaliada? |
|---|---|---|
| **Completude** | Todos os dados esperados estão presentes? | • Completude dos relatórios — os formulários mensais foram enviados por todas as unidades sanitárias esperadas?<br>• Completude dos indicadores — os elementos de dados específicos estão presentes, e não apenas o formulário? |
| **Pontualidade** | Os dados foram apresentados a tempo? | • Se as unidades apresentaram os seus relatórios antes do prazo estabelecido. |
| **Consistência** | Os valores reportados são plausíveis? | • Valores atípicos — valores extremos em relação aos outros valores da série<br>• Consistência ao longo do tempo — tendências do mesmo indicador ao longo dos períodos<br>• Consistência entre indicadores relacionados (por exemplo, ANC1 ≥ ANC4)<br>• Concordância com outras fontes de dados<br>• Consistência dos dados populacionais subjacentes |
| **Exatidão** | Os dados refletem a prestação real de serviços? | • Revisão dos documentos de origem da unidade sanitária e comparação com os valores do HMIS (fator de verificação dos dados). |
<!-- /SLIDE -->

<!-- SLIDE:m4_1e -->
## Como é que a análise da qualidade dos dados FASTR difere da análise AQD feita no DHIS2?

<div style="font-size: 0.8em;">

**Objetivo da avaliação da qualidade dos dados**

- **DHIS2:** centra-se na avaliação da qualidade dos dados para reforçar regularmente a qualidade dos dados ao longo do tempo
- **FASTR:** centra-se na avaliação da qualidade dos dados para informar uma análise que responde a uma questão política premente

**Ajustamento da qualidade dos dados**

- **DHIS2:** centra-se na identificação de problemas de qualidade dos dados e no trabalho com as unidades sanitárias para melhorar as práticas de comunicação
- **FASTR:** centra-se na aplicação de técnicas de ajustamento analítico para ter em conta os problemas de qualidade dos dados na análise; o objetivo é gerar as estimativas mais sólidas apesar dos desafios de qualidade dos dados

**Seleção de indicadores, medidas e limiares** - O FASTR concentra-se nos elementos de AQD mais relevantes para a análise

- O objetivo da avaliação da qualidade dos dados orienta a seleção de indicadores, medidas e limiares
- O DHIS2 permite a configuração de um painel de controlo de AQD para qualquer seleção de indicadores no DHIS2; o FASTR seleciona os indicadores que serão utilizados numa análise específica
- O AQD do DHIS2 inclui a atualidade como uma medida da qualidade dos dados. O FASTR não inclui a atualidade. A atualidade é uma consideração importante para reforçar os relatórios de rotina, mas é menos importante fazer uma análise com os dados que temos atualmente disponíveis
- O DHIS2 AQD inclui a completude dos relatórios (por exemplo, foi apresentado um relatório) e a completude dos indicadores (por exemplo, foi registado um valor para um elemento de dados individual), enquanto o FASTR se concentra apenas na completude dos indicadores

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_1f -->
## Como é que a análise da qualidade dos dados FASTR difere da análise AQD feita no DHIS2?

<div style="font-size: 0.8em;">

**Continuação da seleção de indicadores, medidas e limiares**

O objetivo da avaliação da qualidade dos dados orienta a seleção de indicadores, medidas e limiares.

- A AQD do DHIS2 avalia quatro medidas de consistência interna: presença de valores atípicos, consistência ao longo do tempo, consistência entre indicadores relacionados e consistência entre os dados comunicados e os registos originais (esta métrica requer uma avaliação do local/recolha de dados). O FASTR centra-se em duas destas medidas: presença de valores anómalos e consistência entre indicadores relacionados, uma vez que são importantes para a análise e podem ser efectuadas de forma rotineira e remota, sem visitas às unidades de saúde.

- O FASTR e o DHIS2 AQD utilizam métodos diferentes de deteção de valores atípicos (MAD vs. desvios-padrão); o FASTR centra-se na identificação de valores atípicos MUITO grandes que têm uma influência indevida na análise e para os quais serão feitos ajustamentos; o DHIS2 AQD centra-se na identificação de valores atípicos que devem ser acompanhados ao nível da unidade de saúde, sem impacto negativo significativo mesmo que alguns valores corretos sejam assinalados como potenciais valores atípicos, uma vez que estes serão investigados mais aprofundadamente.

- A AQD do DHIS2 pode avaliar a concordância com fontes de dados externas, tais como inquéritos periódicos à população e a consistência dos dados da população que servem de denominador para a análise da cobertura. O FASTR não inclui isto na avaliação da qualidade dos dados, mas incorpora-o na nossa análise de cobertura.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_2 -->
## Completude do indicador

<div style="font-size: 0.8em;">

**O que mede:** A medida em que os estabelecimentos comunicam dados sobre indicadores principais selecionados

**Por que é importante:**
- Uma maior completude melhora a fiabilidade dos dados
- A estabilidade ao longo do tempo reforça a análise de tendências

**Distinção-chave:** Completude do indicador ≠ Completude do relatório. Esta métrica examina elementos de dados específicos, e não apenas se o formulário mensal foi enviado.

**Para a análise FASTR, a completude é definida como:** A percentagem de estabelecimentos que apresentam relatórios todos os meses em relação ao número total de estabelecimentos que se espera que apresentem relatórios.
- Considera-se que um estabelecimento está a "comunicar" se houver um valor não omisso registado para o indicador e o mês
- Espera-se que um estabelecimento comunique se tiver comunicado qualquer volume para esse indicador pelo menos uma vez no período analisado
- As unidades sanitárias que não comunicam durante seis ou mais meses consecutivos no início ou no fim do seu período de comunicação são classificadas como **inactivas** e não como incompletas. Isto evita penalizar as unidades sanitárias que ainda não começaram a comunicar ou que cessaram permanentemente as suas actividades

</div>

<!--
NOTAS DO APRESENTADOR:
- A completude dos indicadores mede a medida em que os estabelecimentos que devem comunicar dados sobre os indicadores principais selecionados o fazem de facto
- Uma maior completude melhora a fiabilidade dos dados, especialmente quando a completude é estável ao longo do tempo
- Esta medida é diferente da completude global da comunicação, na medida em que analisa a completude de elementos de dados específicos e não apenas a receção do formulário de comunicação mensal
- Para a análise FASTR, a completude é definida como A percentagem de estabelecimentos que comunicam dados em cada mês em relação ao número total de estabelecimentos que se espera que comuniquem dados
- Considera-se que um estabelecimento está a "comunicar" se houver um valor não omisso registado para o indicador e o mês
- Espera-se que um estabelecimento comunique se tiver comunicado qualquer volume para esse indicador pelo menos uma vez no período analisado e não estiver inativo
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_2a -->
## Notas sobre a completude

- Um elevado nível de completude não indica necessariamente que o HMIS é representativo de toda a prestação de serviços no país, uma vez que alguns serviços podem não ser prestados nas unidades sanitárias, ou algumas unidades sanitárias podem não comunicar

- Para os países onde o sistema DHIS2 não armazena 0's, a completude do indicador pode ser subestimada se houver muitos estabelecimentos de baixo volume para um determinado indicador
<!-- /SLIDE -->

<!-- SLIDE:m4_2b -->
<!-- _class: output -->
## Indicador de completude de saída

<div class="output-layout">
<div class="output-viz">

![Saída de completude](../../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a completude por indicador e região ao longo do tempo.

**Fórmula:** % de completude = (unidades sanitárias declaradas / unidades sanitárias previstas) × 100

**Interpretação:** Procure lacunas sistemáticas por região ou indicador, tendências de declínio ou padrões sazonais. Um baixo nível de completude sugere a existência de obstáculos à comunicação de dados que requerem atenção.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Percorrer o mapa de calor: as linhas são indicadores, as colunas são períodos de tempo
- A intensidade da cor mostra o nível de completude - mais escuro = mais completo
- Aponte quaisquer padrões: quedas sazonais? Indicadores específicos com problemas?
- Sublinhe: estamos a analisar a completude dos indicadores e não a apresentação de formulários
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3 -->
## Outliers

A presença de outliers examina se um ponto de dados numa série de valores é extremo (ou anormalmente alto ou baixo) em relação a outros na série.

Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade de dados.

Para a análise FASTR, identificamos valores muito afastados do volume habitual de serviços comunicado pelo estabelecimento. A maioria dos valores sinalizados é suspeitosamente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100.

<!--
NOTAS DO APRESENTADOR:
- A presença de outliers examina se um ponto de dados numa série de valores é extremo (seja anormalmente alto ou baixo) em relação a outros na série
- Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade dos dados
- Para a análise FASTR, os valores atípicos são valores muito afastados do volume habitual de serviços comunicado pelo estabelecimento. A maioria dos valores sinalizados é invulgarmente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100
- Os valores anómalos são identificados através da avaliação da variação dentro da unidade de saúde nos relatórios mensais para cada indicador
- Um outlier é definido como: um valor a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana do estabelecimento para o indicador, OU um valor que representa mais de 80% do volume do estabelecimento para esse indicador nos últimos 12 meses
- E para o qual: o volume não está em falta e o volume é maior que 100
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3c -->
## Metodologia de deteção de outlier

Os valores atípicos são identificados através da avaliação da variação dentro da unidade sanitária nos relatórios mensais para cada indicador.

Um outlier é definido como:

Um valor a mais de **10 vezes o desvio absoluto mediano (MAD)** da mediana do estabelecimento para o indicador (acima ou abaixo), **OU** um valor que representa **mais de 80%** do volume do estabelecimento para esse indicador nos últimos 12 meses

**E** para o qual:

- O volume **não está em falta**
- O volume é **superior a 100**

<!--
NOTAS DO APRESENTADOR:
- Para a análise FASTR, o período de tempo considerado para identificar outliers usando a abordagem MAD abrange todo o conjunto de dados. Isto significa que se o conjunto de dados incluir cinco anos de dados, o valor mediano para cada indicador será calculado ao longo de todo o período de cinco anos
- Para a análise FASTR, a abordagem proporcional utiliza uma janela móvel dos últimos 12 meses: a contagem de cada mês é comparada com o total desse mês e dos 11 meses anteriores. No início dos dados, quando existem menos meses, o total abrange apenas os meses disponíveis
- A regra do MAD mede a distância à mediana nos dois sentidos, pelo que um mês muito abaixo do nível habitual do estabelecimento também pode ser sinalizado. O limiar de contagem de 100 exclui a maioria dos meses baixos: um mês baixo só é sinalizado em estabelecimentos cujo volume habitual é elevado
- Os dados em falta de um sistema DHIS2 podem dever-se à não comunicação ou à comunicação de zero serviços prestados (os zeros não são frequentemente armazenados no DHIS2). Não podemos distinguir entre dados em falta devido à não comunicação e dados em falta devido à comunicação de zero serviços. Como tal, os valores em falta são excluídos da análise
- Restringimos a deteção de valores atípicos a volumes de serviços superiores a 100, uma vez que tal ajuda a concentrarmo-nos em dados significativos, estáveis e operacionalmente importantes. Reduz o ruído devido à volatilidade dos pequenos volumes e concentra-se nos valores anómalos com maior impacto (por exemplo, os grandes volumes são susceptíveis de ter implicações mais significativas na análise)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3a -->
## Investigando um outlier sinalizado

Quando o FASTR sinaliza um valor como outlier, faça estas cinco perguntas antes de decidir o que fazer:

| # | Pergunta | O que procurar |
|---|----------|------------------|
| 1 | **Erro de entrada de dados?** | Erro de digitação, zero extra, valor no campo errado |
| 2 | **Problema de relatório?** | Relatórios em falta de outras unidades sanitárias que alteram o total |
| 3 | **Evento real?** | Campanha, surto, abertura de nova unidade sanitária |
| 4 | **Alteração da definição?** | O indicador foi redefinido ou a agregação foi alterada |
| 5 | **Devemos excluí-lo?** | Ele distorce o quadro geral? |
<!-- /SLIDE -->

<!-- SLIDE:m4_3d -->
<!-- _class: output -->
## Saída de deteção de outlier

<div class="output-layout">
<div class="output-viz">

![Outliers output](../../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando a proporção de valores sinalizados como discrepantes por indicador e região.

**Fórmula:** % de valores atípicos = (valores sinalizados / valores totais) × 100

**Interpretação:** Taxas elevadas podem indicar erros de introdução de dados ou eventos legítimos, como campanhas. Rever os registos das unidades sanitárias para distinguir entre os dois.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Os valores anómalos são valores extremos em relação ao volume habitual de relatórios de uma unidade sanitária; a maioria é suspeitosamente elevada, mas um valor baixo acima de 100 também pode ser sinalizado.
- As taxas elevadas de valores anómalos podem refletir erros de introdução de dados OU eventos programáticos reais (campanhas, picos). A investigação distingue os dois - ver m4_3a "Investigação de um valor atípico assinalado".
- A fórmula e o método seguem m4_3c "Metodologia de deteção de valores atípicos".
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_4 -->
<style scoped>
table { font-size: 0.7em; }
td, th { padding: 4px 8px !important; }
</style>

## Consistência entre indicadores relacionados

Os indicadores do programa com uma relação previsível são examinados para determinar se existe a relação esperada entre eles. Por outras palavras, este processo examina se a relação observada entre os indicadores, tal como é mostrada nos dados reportados, é a esperada.

<div class="columns">
<div>

| Par de indicadores | Relação esperada |
|----------------|----------------------|
| ANC1 / ANC4 | Rácio deve ser ≥ 0,95 |
| Penta1 / Penta3 | Rácio deve ser ≥ 0,95 |
| BCG / Partos na unidade sanitária | Dentro de 30% (≥0,7 e ≤1,3) |
| Malária confirmada / Tratada com ACT (opcional) | Dentro de 10% (≥0,9 e ≤1,1) |

Esperamos que o número de mulheres grávidas que recebem uma primeira consulta de ANC seja sempre maior do que o número de mulheres grávidas que recebem uma quarta consulta de ANC.

A BCG é uma vacina de dose à nascença, pelo que esperamos que estes indicadores sejam iguais. No entanto, reconhecemos que pode haver mais variabilidade nesta relação prevista, pelo que definimos um intervalo de 30%.

</div>
<div>

![Ilustração de consistência h:280](../resources/diagrams_pt/consistency_illustration.svg)

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A coerência verifica as relações lógicas: ANC1 deve ser sempre ≥ ANC4 (não se pode ter a 4ª consulta sem a 1ª)
- Avaliamos ao nível do DISTRITO porque os pacientes deslocam-se entre unidades sanitárias dentro de um distrito
- Exemplo: a mulher tem ANC1 no posto de saúde, ANC4 no hospital distrital - continua a ser consistente a nível distrital
- BCG vs. partos permite uma tolerância de 30% porque nem todos os partos ocorrem em estabelecimentos de saúde
- O par BCG/partos é apresentado nas saídas de consistência, mas não é contado na pontuação de AQD
- O par da malária só é utilizado quando é escolhido nas definições e os indicadores da malária estão nos dados
- Perguntar: No vosso contexto, é comum os pacientes procurarem serviços diferentes em estabelecimentos diferentes?
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_4b -->
<!-- _class: two-panel -->

## Porquê avaliar a consistência a nível distrital?

<div class="panel-layout">
<div>

Os pacientes muitas vezes acedem a diferentes serviços em diferentes unidades sanitárias dentro de um distrito:

- Uma mulher pode receber **ANC1** num posto de saúde próximo, mas deslocar-se a um centro de saúde para **ANC4**
- Uma criança pode receber **Penta1** numa clínica local, mas completar **Penta3** num hospital distrital

A verificação da consistência ao nível do estabelecimento de saúde não detectaria estes padrões. A agregação ao nível distrital capta a imagem completa da utilização de serviços numa área geográfica.

</div>
<div>

![Consistência do distrito](../resources/diagrams_pt/district_consistency.svg)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_4c -->
<!-- _class: output -->
## Saída de consistência interna

<div class="output-layout">
<div class="output-viz">

![Consistency output](../../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a percentagem de distritos onde os pares de indicadores cumprem as relações esperadas (por exemplo, ANC1 ≥ ANC4).

**Fórmula:** % de consistência = (distritos que atendem aos critérios / total de distritos) × 100

**Interpretação:** A baixa consistência pode indicar problemas de fluxo de dados, dupla contagem ou subnotificação sistemática a nível distrital.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5 -->
## Pontuação resumida da qualidade dos dados

Uma medida composta de qualidade de dados fornece uma visão geral de como um conjunto de dados atende aos padrões de qualidade.

Ao integrar várias dimensões da qualidade dos dados numa única pontuação, simplifica a interpretação de informações detalhadas de várias medidas. Isto permite que os sistemas de saúde avaliem rapidamente a fiabilidade dos dados, facilitando a identificação de tendências e problemas num relance.

**Definição de qualidade de dados adequada:**

- Não há dados de indicadores em falta para OPD, Penta1 e ANC1, quando disponíveis
- Ausência de valores anómalos para OPD, Penta1 e ANC1, quando disponíveis
- Relatórios consistentes entre Penta1/Penta3 e ANC1/ANC4 (o par BCG/partos não é contado)
<!-- /SLIDE -->

<!-- SLIDE:m4_5e -->
## Guia de interpretação rápida

| Intervalo de pontuação | O que significa | O que fazer |
|-------------|---------------|------------|
| **Acima de 80%** | Fiável - usar com confiança para análise | Prosseguir com a análise |
| **60-80%** | Utilizável com cautela - algumas lacunas de qualidade | Observar limitações, investigar dimensões fracas |
| **Abaixo de 60%** | Investigar antes de utilizar | Identificar qual a dimensão (completude, outliers, consistência) que está a diminuir a pontuação |
<!-- /SLIDE -->

<!-- SLIDE:m4_5c -->
<!-- _class: output -->
## Resultado da pontuação geral da qualidade dos dados

<div class="output-layout">
<div class="output-viz">

![Resultado da pontuação AQD](../../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a percentagem de unidades sanitárias-mês que passam **todos** os controlos de qualidade, por região e período.

**Pontuação:** Binária - cada estabelecimento-mês é adequado (passa em todas as verificações) ou não. A percentagem reflecte a parte que passa.

**Interpretação:** Uma medida rigorosa. Pontuações baixas indicam que muitos estabelecimentos-mês falham pelo menos uma verificação. Utilize esta medida para identificar regiões e indicadores que necessitam de melhorar a qualidade dos dados.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5d -->
<!-- _class: output -->
## Saída da pontuação média do AQD

<div class="output-layout">
<div class="output-viz">

![Pontuação média de AQD](../../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando a pontuação média de AQD nas unidades sanitárias-mês, por região e período.

**Pontuação:** Média da pontuação de completude-valores atípicos e da pontuação de consistência. Varia de 0% a 100%.

**Interpretação:** Uma medida mais matizada do que a pontuação global. Captura o progresso parcial - uma região pode ter uma pontuação de 75% mesmo que nem todas as verificações sejam aprovadas. Utilize esta medida para acompanhar as melhorias ao longo do tempo.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A pontuação média do AQD captura o crédito parcial - útil para acompanhar a melhoria trimestre a trimestre.
- Isso encerra o módulo AQD. A seguir, veremos como o FASTR se ajusta aos problemas que este módulo apresenta.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_6 -->
## Módulo AQD: parâmetros de configuração

| Parâmetro | Descrição |
|-----------|-------------|
| **Limiar de proporção para a deteção de valores atípicos** | Ajusta o limiar de contribuição proporcional para sinalizar um estabelecimento-mês como outlier |
| **Limiar mínimo de contagem para consideração** | Define a contagem mínima necessária para que um estabelecimento-mês seja considerado um outlier |
| **Número de MADs** | Os outliers são definidos como observações a mais de X vezes o desvio absoluto mediano (MAD) da mediana do estabelecimento para o indicador |
| **Indicadores submetidos à AQD** | Define quais os indicadores incluídos na avaliação dos outliers e da completude para inclusão na pontuação AQD |
| **Pares de coerência utilizados** | Define quais os pares de indicadores utilizados para a análise de consistência (os intervalos de rácios esperados estão fixados no módulo) |
| **Nível administrativo utilizado para associar as unidades sanitárias à coerência geográfica correspondente** | Define o nível administrativo em que a consistência é avaliada (predefinição admin_area_3) |

<!--
NOTAS DO APRESENTADOR:
- Um administrador define estes parâmetros em **Predefinições dos módulos** (em **Resultados**); aplicam-se a todos os pacotes de resultados gerados a partir desse momento
- Os valores padrão funcionam bem para a maioria dos contextos, mas podem ser personalizados
- O multiplicador MAD de 10 é conservador - apenas assinala os valores extremos
- A contagem mínima de 100 evita que as unidades sanitárias de baixo volume sejam demasiado assinaladas
- Os pares de consistência podem ser modificados com base nos indicadores que está a analisar
-->
<!-- /SLIDE -->

<!-- ═══════════════════════════════════════════════════════════════════════════
     SLIDES CONDENSADOS: Métodos + Interpretação Combinados
     Para seminários que exigem uma visão geral mais curta e de alto nível
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m4_s0 -->
## Pipeline analítico FASTR

![Pipeline analítico w:1000](../resources/diagrams_pt/analytical_pipeline.svg)

O FASTR passa por seis módulos: **Avaliação da qualidade dos dados**, **Ajustes da qualidade dos dados**, **Utilização dos serviços**, **Detecção de perturbações**, **Denominadores de cobertura** e **Estimativas de cobertura**. Estes avaliam a qualidade dos dados, ajustam os problemas encontrados, analisam os volumes de serviços, detetam perturbações, constroem os denominadores da população-alvo e, por fim, estimam a cobertura.

Veremos como funciona cada passo de cada vez.
<!-- /SLIDE -->

<!-- SLIDE:m4_s1b -->
## Abordagem FASTR para a qualidade dos dados

A FASTR adopta uma abordagem multifacetada, baseada na convicção de que **a qualidade dos dados não deve ser uma barreira à sua utilização**.

- Realizar avaliações granulares da qualidade dos dados a nível dos estabelecimentos
- Concentrar-se em indicadores de grande volume que produzam estimativas mais estáveis
- Dar ênfase à variação no tempo e no espaço em vez de estimativas pontuais
- Interpretar os resultados de forma colaborativa com os decisores nacionais

**A utilização de dados e o fornecimento de feedback são vistos como o primeiro passo para melhorar a qualidade dos dados.**
<!-- /SLIDE -->

<!-- SLIDE:m4_s2 -->
## Fundamentação para a avaliação da qualidade dos dados

**Desafio:** Os dados de rotina das unidades de saúde podem conter limitações de qualidade:
- Valores reportados fora de intervalos plausíveis
- Lacunas nos relatórios que afectam a completude
- Inconsistências entre indicadores relacionados

**Implicações:** Estas limitações podem distorcer a tomada de decisões:
- Avaliação imprecisa das tendências da prestação de serviços
- Identificação incorrecta das áreas que necessitam de intervenção
- Afetação de recursos subaproveitada
<!-- /SLIDE -->

<!-- SLIDE:m4_s2b -->
## Objectivos da avaliação da qualidade dos dados

**Objetivo 1: Permitir o ajuste analítico**
A avaliação sistemática suporta ajustes direcionados, melhorando a utilidade dos dados do HMIS para a tomada de decisões baseadas em evidências.

**Objetivo 2: Monitorizar as tendências da qualidade dos dados**
- Informar a seleção de indicadores com base em perfis de qualidade
- Orientar intervenções direcionadas e supervisão de apoio
- Avaliar a eficácia das iniciativas de melhoria ao longo do tempo
<!-- /SLIDE -->

<!-- SLIDE:m4_s3 -->
## Completude do indicador

A completude dos indicadores mede se os estabelecimentos que deveriam comunicar dados sobre indicadores específicos o fazem efetivamente. Isto é diferente da completude geral dos relatórios - estamos a analisar elementos de dados específicos e não apenas se o formulário mensal foi apresentado.

**Definição:** Percentagem de estabelecimentos que comunicam dados todos os meses em relação aos estabelecimentos que deveriam comunicar dados.
- Um estabelecimento está a "comunicar" se houver um valor não omisso para o indicador nesse mês
- Um estabelecimento está "previsto para comunicar" se tiver comunicado qualquer volume para esse indicador pelo menos uma vez no período analisado

Um nível de completude mais elevado e estável aumenta a fiabilidade dos dados.

<div style="background: #E8F4F3; border-left: 4px solid #1A8A8A; padding: 0.5em 1em; font-size: 0.75em; margin-top: 0.5em;">

**Notas sobre a completude:**

- Um nível elevado de completude não indica necessariamente que o HMIS é representativo de toda a prestação de serviços no país, uma vez que alguns serviços podem não ser prestados nas unidades sanitárias, ou algumas unidades sanitárias podem não comunicar dados.
- Para os países em que o sistema DHIS2 não armazena 0's, a completude do indicador pode ser subestimada se houver muitos estabelecimentos de baixo volume para um determinado indicador.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s3a -->
<!-- _class: output -->
## Indicador de completude de saída

<div class="output-layout">
<div class="output-viz">

![Saída de completude](../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a completude por indicador e região ao longo do tempo.

**Fórmula:** % de completude = (unidades sanitárias declaradas / unidades sanitárias previstas) × 100

**Interpretação:** Procure lacunas sistemáticas por região ou indicador, tendências de declínio ou padrões sazonais. Um baixo nível de completude sugere a existência de obstáculos à comunicação de dados que requerem atenção.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Percorrer o mapa de calor: as linhas são indicadores, as colunas são períodos de tempo
- A intensidade da cor mostra o nível de completude - mais escuro = mais completo
- Aponte quaisquer padrões: quedas sazonais? Indicadores específicos com problemas?
- Sublinhe: estamos a analisar a completude dos indicadores e não a apresentação de formulários
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3b -->
## Deteção de outlier

Os valores anómalos são valores muito afastados do volume habitual de relatórios de um estabelecimento, na maioria das vezes valores suspeitosamente **elevados**. Podem resultar de erros de introdução de dados ou de alterações programáticas genuínas (por exemplo, campanhas).

**Nota:** a verificação mede a distância à mediana nos dois sentidos, pelo que um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100. A maioria dos meses baixos fica abaixo desse limiar e não é sinalizada.

**Como são identificados os valores anómalos:** Para cada estabelecimento e indicador, avaliamos a variação dentro do estabelecimento nos relatórios mensais. Um valor é assinalado se se desviar significativamente do padrão típico do estabelecimento (utilizando limiares estatísticos baseados no desvio absoluto mediano).

<!--
NOTAS DO APRESENTADOR:
- A presença de outliers examina se um ponto de dados numa série de valores é extremo (anormalmente alto ou baixo) em relação a outros na série
- Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade dos dados
- Para a análise FASTR, os valores atípicos são valores muito afastados do volume habitual de serviços comunicado pelo estabelecimento. A maioria dos valores sinalizados é invulgarmente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100
- Os valores anómalos são identificados através da avaliação da variação dentro da unidade de saúde nos relatórios mensais para cada indicador
- Um outlier é definido como: um valor a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana do estabelecimento para o indicador, OU um valor que representa mais de 80% do volume do estabelecimento para esse indicador nos últimos 12 meses
- E para o qual: o volume não está em falta e o volume é maior que 100
- Para a análise FASTR, o período de tempo considerado para identificar os valores atípicos utilizando a abordagem MAD abrange todo o conjunto de dados. Isto significa que, se o conjunto de dados incluir cinco anos de dados, o valor mediano para cada indicador será calculado ao longo de todo o período de cinco anos
- Para a análise FASTR, a abordagem proporcional utiliza uma janela móvel dos últimos 12 meses: a contagem de cada mês é comparada com o total desse mês e dos 11 meses anteriores. No início dos dados, quando existem menos meses, o total abrange apenas os meses disponíveis
- A regra do MAD mede a distância à mediana nos dois sentidos, pelo que um mês muito abaixo do nível habitual do estabelecimento também pode ser sinalizado. O limiar de contagem de 100 exclui a maioria dos meses baixos: um mês baixo só é sinalizado em estabelecimentos cujo volume habitual é elevado
- Os dados em falta num sistema DHIS2 podem dever-se à não comunicação ou à comunicação de zero serviços prestados (os zeros não são frequentemente armazenados no DHIS2). Não podemos distinguir entre dados em falta devido à não comunicação e dados em falta devido à comunicação de zero serviços. Como tal, os valores em falta são excluídos da análise
- Restringimos a deteção de valores atípicos a volumes de serviços superiores a 100, uma vez que tal ajuda a concentrarmo-nos em dados significativos, estáveis e operacionalmente importantes. Reduz o ruído devido à volatilidade dos pequenos volumes e concentra-se nos valores anómalos com maior impacto (por exemplo, os grandes volumes são susceptíveis de ter implicações mais significativas na análise)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3bb -->
<!-- _class: output -->
## Saída de deteção de outlier

<div class="output-layout">
<div class="output-viz">

![Outliers output](../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando a proporção de valores sinalizados como discrepantes por indicador e região.

**Fórmula:** % de valores atípicos = (valores sinalizados / valores totais) × 100

**Interpretação:** Taxas elevadas podem indicar erros de introdução de dados ou eventos legítimos, como campanhas. Rever os registos das unidades sanitárias para distinguir entre os dois.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A presença de outliers examina se um ponto de dados numa série de valores é extremo (seja anormalmente alto ou baixo) em relação a outros na série
- Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade dos dados
- Para a análise FASTR, os valores atípicos são valores muito afastados do volume habitual de serviços comunicado pelo estabelecimento. A maioria dos valores sinalizados é invulgarmente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100
- Os valores anómalos são identificados através da avaliação da variação dentro da unidade de saúde nos relatórios mensais para cada indicador
- Um outlier é definido como: um valor a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana do estabelecimento para o indicador, OU um valor que representa mais de 80% do volume do estabelecimento para esse indicador nos últimos 12 meses
- E para o qual: o volume não está em falta e o volume é maior que 100
- Para a análise FASTR, o período de tempo considerado para identificar os valores atípicos utilizando a abordagem MAD abrange todo o conjunto de dados. Isto significa que, se o conjunto de dados incluir cinco anos de dados, o valor mediano para cada indicador será calculado ao longo de todo o período de cinco anos
- Para a análise FASTR, a abordagem proporcional utiliza uma janela móvel dos últimos 12 meses: a contagem de cada mês é comparada com o total desse mês e dos 11 meses anteriores. No início dos dados, quando existem menos meses, o total abrange apenas os meses disponíveis
- A regra do MAD mede a distância à mediana nos dois sentidos, pelo que um mês muito abaixo do nível habitual do estabelecimento também pode ser sinalizado. O limiar de contagem de 100 exclui a maioria dos meses baixos: um mês baixo só é sinalizado em estabelecimentos cujo volume habitual é elevado
- Os dados em falta num sistema DHIS2 podem dever-se à não comunicação ou à comunicação de zero serviços prestados (os zeros não são frequentemente armazenados no DHIS2). Não podemos distinguir entre dados em falta devido à não comunicação e dados em falta devido à comunicação de zero serviços. Como tal, os valores em falta são excluídos da análise
- Restringimos a deteção de valores atípicos a volumes de serviços superiores a 100, uma vez que tal ajuda a concentrarmo-nos em dados significativos, estáveis e operacionalmente importantes. Reduz o ruído devido à volatilidade dos pequenos volumes e concentra-se nos valores anómalos com maior impacto (por exemplo, os grandes volumes são susceptíveis de ter implicações mais significativas na análise)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s4 -->
## Consistência interna

<div style="font-size: 0.9em;">

A consistência interna verifica se os indicadores relacionados mantêm as relações lógicas esperadas. O FASTR avalia os seguintes pares de indicadores para medir a consistência interna:

| Par de indicadores | Relação esperada |
|----------------|----------------------|
| ANC1/ANC4 | Rácio deve ser pelo menos 0,95 |
| Penta1/Penta3 | Rácio deve ser pelo menos 0,95 |
| BCG/Parto na unidade sanitária | Rácio deve estar dentro de 30% (i.e. >=0,7 e <=1,3) |

Esperamos que o número de mulheres grávidas que recebem uma primeira consulta de ANC seja sempre superior ao número de mulheres grávidas que recebem uma quarta consulta de ANC.

A BCG é uma vacina de dose à nascença, pelo que esperamos que a BCG e o parto num estabelecimento de saúde sejam iguais. No entanto, reconhecemos que pode haver mais variabilidade nesta relação prevista, pelo que estabelecemos um intervalo de 30%.

O FASTR avalia a consistência a nível **distrital** em vez de a nível do estabelecimento de saúde. Isto deve-se ao facto de os pacientes procurarem frequentemente cuidados em diferentes unidades sanitárias dentro do mesmo distrito - uma mulher pode ter a sua consulta ANC1 num posto de saúde mas deslocar-se ao hospital distrital para a ANC4. A avaliação a nível distrital tem em conta esta deslocação das pacientes.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s4b -->
<!-- _class: output -->
## Saída de consistência interna

<div class="output-layout">
<div class="output-viz">

![Consistency output](../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a % de distritos onde os pares de indicadores cumprem as relações esperadas (por exemplo, ANC1 ≥ ANC4).

**Fórmula:** % de consistência = (distritos que atendem aos critérios / total de distritos) × 100

**Interpretação:** A baixa consistência pode indicar problemas de fluxo de dados, dupla contagem ou subnotificação sistemática a nível distrital.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5 -->
## Pontuação resumida da qualidade dos dados

Uma medida composta de qualidade de dados fornece uma visão geral de como um conjunto de dados atende aos padrões de qualidade.

Ao integrar várias dimensões da qualidade dos dados numa única pontuação, simplifica a interpretação de informações detalhadas de várias medidas. Isto permite que os sistemas de saúde avaliem rapidamente a fiabilidade dos dados, facilitando a identificação de tendências e problemas num relance.

**Definição de qualidade de dados adequada:**

- Não há dados de indicadores em falta para OPD, Penta1 e ANC1, quando disponíveis
- Ausência de valores anómalos para OPD, Penta1 e ANC1, quando disponíveis
- Relatórios consistentes entre Penta1/Penta3 e ANC1/ANC4 (o par BCG/partos não é contado)

<!--
NOTAS DO APRESENTADOR:
- A pontuação AQD combina todas as dimensões numa pontuação resumida
- 100% = completo + sem valores anómalos + consistente - o objetivo para dados de qualidade
- Utilizar o mapa de calor para identificar áreas prioritárias para a melhoria da qualidade dos dados
- Isto completa o módulo AQD - de seguida, veremos como ajustar estes problemas
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s5b -->
<!-- _class: output -->
## Resultado da pontuação geral da qualidade dos dados

<div class="output-layout">
<div class="output-viz">

![Resultado da pontuação AQD](../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra a percentagem de unidades sanitárias-mês que passam **todos** os controlos de qualidade, por região e período.

**Pontuação:** Binária - cada estabelecimento-mês é adequado (passa em todas as verificações) ou não. A percentagem reflecte a parte que passa.

**Interpretação:** Uma medida rigorosa. Pontuações baixas indicam que muitos estabelecimentos-mês falham pelo menos uma verificação. Utilize esta medida para identificar regiões e indicadores que necessitam de melhorar a qualidade dos dados.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5c -->
<!-- _class: output -->
## Saída da pontuação média do AQD

<div class="output-layout">
<div class="output-viz">

![Pontuação média de AQD](../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando a pontuação média de AQD nas unidades sanitárias-mês, por região e período.

**Pontuação:** Média da pontuação de completude-valores atípicos e da pontuação de consistência. Varia de 0% a 100%.

**Interpretação:** Uma medida mais matizada do que a pontuação global. Capta o progresso parcial - uma região pode ter uma pontuação de 75% mesmo que nem todas as verificações sejam aprovadas. Utilize esta medida para acompanhar as melhorias ao longo do tempo.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A pontuação AQD combina todas as dimensões numa pontuação resumida
- 100% = completo + sem valores atípicos + consistente - o objetivo para dados de qualidade
- Utilizar o mapa de calor para identificar áreas prioritárias para a melhoria da qualidade dos dados
- Isto completa o módulo AQD - de seguida, veremos como ajustar estes problemas
-->
<!-- /SLIDE -->
