<!-- AUTO-TRANSLATED from 02_data_extraction.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Extração de dados

**Nota:** Este capítulo baseia-se nos materiais de apresentação existentes da FASTR e pode ser revisto.

## Visão geral

Este capítulo explica porque é que a FASTR extrai do DHIS2 os dados de rotina sobre a prestação de serviços, que forma devem ter os dados extraídos e como extraí-los para a análise FASTR.

### Porquê extrair dados do DHIS2?

**Ajustamento da qualidade dos dados**

A abordagem FASTR ajusta de forma sistemática os dados de rotina do DHIS2 para os problemas de qualidade. Assim, os países podem utilizar esses dados com mais confiança e produzir estimativas fiáveis e úteis para as políticas. O método inclui passos padronizados para:

- Identificar os valores atípicos e ajustá-los
- Ajustar para a notificação incompleta
- Aplicar as mesmas medidas de qualidade dos dados a todos os indicadores e a todas as unidades sanitárias

Estes passos exigem processamento de dados e operações estatísticas que as ferramentas de análise próprias do DHIS2 não permitem fazer.

**Uma análise mais avançada**

A FASTR utiliza métodos estatísticos que têm em conta a sazonalidade (a subida e a descida normais dos serviços em certas alturas do ano) e as lacunas na notificação. Estes métodos vão além da análise descritiva de tendências disponível no DHIS2. O DHIS2 permite traçar as tendências brutas da prestação de serviços. A FASTR acrescenta:

- A deteção de aumentos ou diminuições estatisticamente significativos nos volumes de serviços
- O ajustamento para os problemas de qualidade dos dados
- A consideração explícita da variação sazonal esperada
- A comparação da prestação de serviços entre períodos-chave, por exemplo antes e depois de uma reforma política, de um choque ou de uma perturbação

A escolha entre usar apenas as análises do DHIS2 ou a abordagem FASTR depende do objetivo da análise. A FASTR foi concebida para análises que exigem mais rigor estatístico, resultados comparáveis ao longo do tempo e coerência entre níveis geográficos.

> **Extrair contagens, não percentagens**
>
> O pipeline FASTR precisa de **contagens brutas de serviços**: o número real de eventos notificados por cada unidade sanitária em cada mês (por exemplo, *"152 crianças receberam Penta1 nesta unidade sanitária em março de 2024"*). **Não** aceita percentagens, proporções, taxas nem valores de cobertura calculados previamente.
>
> **Porque é que isto é importante:**
>
> - **A deteção de valores atípicos assenta na dimensão dos números.** Uma unidade sanitária que notifica 850 consultas CPN1 quando costuma notificar entre 100 e 200 apresenta claramente um valor atípico. Se a mesma unidade sanitária notificar *"92% de cobertura"*, nada se aprende: uma percentagem não pode passar de 100, esconde o número de consultas que está por trás e apaga o sinal que serve para assinalar erros de notificação.
> - **As contagens podem somar-se entre unidades sanitárias; as percentagens não.** Para obter um total regional ou nacional, a plataforma soma as contagens das unidades sanitárias. Calcular a média das percentagens de unidades sanitárias de dimensões diferentes dá um resultado errado, porque um hospital com 100 camas e um posto de saúde com 5 camas teriam o mesmo peso.
> - **A plataforma constrói ela própria o denominador.** O módulo Denominadores de cobertura estima a população-alvo (mulheres grávidas, bebés, etc.) a partir dos dados do HMIS, de inquéritos e de projeções da ONU. O módulo Estimativas de cobertura calcula depois a cobertura como `count ÷ denominator`. Se for introduzida diretamente uma percentagem de cobertura, não há contagem a dividir nem nada a comparar.
> - **O ajustamento imputa contagens.** Os módulos de avaliação e de ajustamentos da qualidade dos dados detetam valores atípicos com limiares estatísticos aplicados aos valores brutos e preenchem os meses em falta com a média dos meses vizinhos. Nenhum destes métodos faz sentido estatístico com percentagens.
>
> **O que extrair:** apenas o numerador, ou seja, o número de serviços prestados, doses administradas, consultas registadas, óbitos registados, etc. A plataforma trata da agregação, do ajustamento e do cálculo da cobertura.
>
> **Erros comuns a evitar:**
>
> - *"Elementos de dados"* do DHIS2 que guardam diretamente uma percentagem de cobertura (por exemplo, `ANC1 coverage rate`): extrair antes a contagem que está por trás (por exemplo, `ANC1 visits — first contact`)
> - Indicadores já totalizados por mês ou trimestre ao nível do distrito: extrair antes uma linha por unidade sanitária e por mês
> - Indicadores calculados como *"% de crianças totalmente vacinadas"*: introduzir antes os componentes em separado (BCG, Penta1, Sarampo1, etc.)

### Que formato e que nível de pormenor são necessários?

Extraia os dados para cada **indicador de interesse**, ao **nível da unidade sanitária**, **mês a mês**, para todo o **período de análise**.

- Guarde os dados em **formato longo**, com uma linha por observação (um indicador, uma unidade sanitária, um mês)
- Guarde os dados em formato **.csv**
- Os dados podem estar num único ficheiro ou divididos em vários ficheiros; os ficheiros podem ser combinados quando são carregados na plataforma de análise

**Porquê dados mensais por unidade sanitária?**

Os dados mais pormenorizados dão a visão mais precisa dos padrões de notificação e dos problemas de qualidade dos dados. Os dados mensais por unidade sanitária permitem ajustar de forma fiável para a notificação incompleta, identificar problemas próprios de uma unidade sanitária e estimar as tendências ao longo do tempo, tendo em conta a variação sazonal. Este nível de pormenor é necessário para aplicar todo o método FASTR.

### Variáveis-chave

O conjunto de dados extraído deve incluir pelo menos as seguintes variáveis:

| Elemento | Descrição |
|--------|-------------|
| Unidades orgânicas | Identificador da unidade organizacional |
| Período | Período de tempo da observação |
| Nome do indicador | Nome do indicador |
| Total / contagem | Valor agregado do indicador |

**Termos da unidade organizacional**

Uma unidade organizacional ("org unit") é qualquer lugar da hierarquia do DHIS2, desde o país até à unidade sanitária.

| Termo | Descrição |
|------|-------------|
| `orgunitlevel1` | Nível administrativo mais elevado (por exemplo, país) |
| `orgunitlevel2` | Nível administrativo intermédio (por exemplo, estado ou província) |
| `orgunitlevel3` | Distrito ou equivalente |
| `orgunitlevel4` | Subdistrito ou unidade sanitária |
| `orgunitlevel5` | Unidade ou departamento dentro de uma unidade sanitária |
| `organisationunitid` | Identificador único DHIS2 da unidade organizacional |
| `organisationunitname` | Nome da unidade organizacional |
| `organisationunitcode` | Código padronizado da unidade organizacional |
| `organisationunitdescription` | Descrição da unidade organizacional |

**Termos do período**

| Termo | Descrição |
|------|-------------|
| `periodid` | Identificador único do período de referência |
| `periodname` | Designação legível do período (por exemplo, janeiro de 2024, Q1 2024) |
| `periodcode` | Código padronizado do período (por exemplo, 202401) |
| `perioddescription` | Descrição com as datas de início e de fim do período |

**Termos do elemento de dados**

| Termo | Descrição |
|------|-------------|
| `dataid` | Identificador único do elemento de dados |
| `dataname` | Nome do elemento de dados |
| `datacode` | Código padronizado do elemento de dados |
| `datadescription` | Descrição do elemento de dados |

**Outros termos**

| Termo | Descrição |
|------|-------------|
| `total` | Valor agregado do elemento de dados por unidade organizacional e período |
| `date_downloaded` | Data de extração dos dados, para auditoria e controlo de versões |

### Que quantidade de dados?

**Primeira análise FASTR**

Para uma primeira análise, extraia cerca de **cinco anos de dados passados**. Decida o período exato com base:

- Na disponibilidade e na completude dos dados
- Na estabilidade das definições dos indicadores ao longo do tempo
- No funcionamento do sistema nacional de dados de rotina

Uma série cronológica de vários anos dá estimativas mais fiáveis das tendências e da variação sazonal.

**Atualizações regulares da análise FASTR**

Para as atualizações regulares (por exemplo, todos os trimestres):

- Parta da base de dados FASTR existente e extraia os meses mais recentes que ainda não estão incluídos (normalmente um **período de três meses**)
- Volte a extrair os **três meses anteriores**, para incluir as notificações tardias e as correções dos dados recentes
- Se suspeitar de correções importantes nos dados mais antigos, volte a extrair um período passado mais longo

### Ferramentas para a extração de dados

*A documentação completa ainda está por redigir.*

Esta secção vai abranger:
- Opções de exportação de dados do DHIS2
- Extração através da API do DHIS2 (interface de programação de aplicações)
- Transformações a aplicar aos dados
- Verificações de qualidade dos dados extraídos

## Importar dados para a plataforma FASTR

A extração com a aplicação Data Downloader produz ficheiros. Numa instância nacional da plataforma FASTR, é a própria plataforma que obtém os mesmos dados diretamente do DHIS2, sem ficheiro pelo meio. Têm de estar preparadas três coisas, por esta ordem: uma ligação DHIS2 guardada, uma lista de indicadores e uma importação.

### A ligação DHIS2

Um administrador guarda uma ligação DHIS2 por instância, na página **Dados**, no cartão **Ligação DHIS2**. A ligação contém o URL do DHIS2 e as credenciais de um utilizador DHIS2 que pode ler dados e metadados. Fica guardada cifrada e é usada em todas as pesquisas e importações; ninguém tem de voltar a escrever as credenciais.

### A lista de indicadores

Todos os indicadores da instância estão numa única tabela (**Dados → HMIS → Indicadores**). Cada linha tem um **ID do indicador** (letras minúsculas, dígitos e sublinhados, por exemplo `anc1`), um **rótulo** mostrado nos gráficos e um **tipo**:

| Tipo | O que é | Como recebe dados |
|------|---------|-------------------|
| **Elemento DHIS2** | Um elemento de dados ou indicador do DHIS2, opcionalmente uma combinação de opções de categoria | Obtido por uma importação DHIS2 |
| **Carregado** | Valores fornecidos num ficheiro CSV | Carregado na página Importações |
| **Soma** | A soma de outros indicadores | Calculado a partir dos seus membros |
| **Calculado** | Uma fórmula sobre outros indicadores e números de população | Calculado pelo módulo Utilização dos serviços quando um pacote de resultados é gerado |

As linhas marcadas **Especial** são os indicadores que os módulos de análise leem pelo ID (`anc1`, `delivery`, `bcg`, `penta1` e os outros). Preencha estas linhas com o código DHIS2 certo; não as crie de novo.

Para adicionar elementos DHIS2, clique em **Adicionar do DHIS2** e pesquise no DHIS2 por nome ou ID. Clique em **Adicionar** ao lado de cada elemento e depois em **Seguinte: nomear indicadores**. Dê a cada elemento um ID e um rótulo e clique em **Guardar**. Para adicionar um subgrupo, como uma faixa etária, use a linha da combinação de opções de categoria do elemento, não a linha principal.

### A importação

A página **Dados → HMIS → Dados → Importações** tem três separadores, **Atual**, **Futuro** e **Histórico**, e um botão **Nova importação DHIS2**. O assistente de importação tem quatro passos:

1. **Indicadores**: assinale os indicadores a obter. Uma importação DHIS2 não consegue obter indicadores calculados, somas ou carregados; por isso, ficam de fora, e o assistente avisa.
2. **Hora**: **Agora**, **Uma vez, a uma hora definida**, ou **Recorrente** (diária, semanal, mensal ou de três em três meses, com hora de início e fuso horário). Uma importação recorrente mantém uma instância atualizada sem que ninguém tenha de se lembrar de a executar.
3. **Configuração**: o intervalo de períodos, indicado como ano e mês de início e número de meses.
4. **Rever e iniciar**: a ligação, os indicadores, o período e o número de pares (elemento DHIS2, mês) a obter. Antes do lançamento, este passo também verifica a seleção junto do DHIS2. Avisa sobre ids que apontam para uma fórmula do DHIS2 em vez de um elemento de dados, e sobre ids que o DHIS2 já não reconhece. Clique em **Iniciar a importação**.

A importação corre no servidor. O separador **Atual** mostra o progresso e o **Histórico** regista o resultado. A importação mantém todos os pares que tiveram sucesso, mesmo que alguns tenham falhado. O separador **Registo** da página de dados HMIS lista, por indicador, os meses com dados, a última importação e os meses falhados, e permite repetir apenas esses meses.

Uma importação muda os dados da instância. Não muda o que as visualizações, apresentações e relatórios mostram, porque estes produtos leem um pacote de resultados. Depois de uma importação, um administrador gera um novo pacote (**Resultados → Gerar novo pacote de resultados**), abre-o quando estiver **Pronto**, fixa-o e move cada produto para ele. Importar, gerar, fixar: é esta a rotina mensal de uma instância.

---

<!--
////////////////////////////////////////////////////////////////////
// //
// _____ _ _____ ____ _____ ____ ___ _ _ _____ _ _ //
// / ____| | |_ _| _ \| ____| / ___/ _ \| \ | |_ _| \ | |//
// | (___ | | | | | | | | |__ | | | | | | \| | | | | \| |//
// \___ \| | | | | | | | | | | __| | | | | | | . ` | | | | . ` |//
// ____) | |___ _| |_| |_| | |____ | |__| |_| | |\ | | | | |\ |//
// |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
// //
// Editar os diapositivos do workshop abaixo desta linha //
// //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m2_0 -->
## Mostra as mãos...

![w:120](../resources/icons/raise-hand.svg)

Extrai regularmente dados do DHIS2?

Se sim, quais são as principais razões?
<!-- /SLIDE -->

<!-- SLIDE:m2_1 -->
## Porquê extrair os dados do DHIS2?

**Ajuste da qualidade dos dados**

O FASTR ajusta a qualidade dos dados para alargar as análises possíveis com os dados do DHIS2 e produzir estimativas mais robustas.

**Complexidade da análise**

O FASTR utiliza métodos estatísticos que não existem no DHIS2, como modelos dos volumes esperados. Enquanto o DHIS2 pode traçar tendências ao longo do tempo utilizando dados em bruto, o FASTR pode ir mais longe, identificando aumentos ou diminuições significativas no volume de serviços, ajustando para questões de qualidade dos dados, contabilizando variações sazonais esperadas e comparando períodos-chave, como antes e depois de uma reforma.

Escolha o DHIS2 ou a abordagem FASTR consoante o objetivo da análise.
<!-- /SLIDE -->

<!-- SLIDE:m2_1a -->
## Contagens, não percentagens

<div class="columns">
<div>

| Extrair | **Não** extrair |
|------------|--------------------|
| Visitas CPN1 por unidade sanitária por mês | Taxa de cobertura CPN1 (%) |
| Doses de Penta1 administradas | Proporção de cobertura de vacinação |
| Partos nas unidades sanitárias | Indicadores de cobertura pré-calculados |

</div>
<div>

**Porquê contagens?**

- Uma percentagem limita-se a 100 e esconde o volume e os valores atípicos.
- Percentagens de unidades sanitárias de tamanhos diferentes não se somam num total regional.
- A plataforma calcula a cobertura com as contagens e os denominadores (módulos **Denominadores de cobertura** e **Estimativas de cobertura**).
- Os módulos **Avaliação** e **Ajustes da qualidade dos dados** precisam de contagens em bruto.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- O FASTR analisa contagens de serviços em bruto, não percentagens, proporções ou valores de cobertura pré-calculados.
- Esta é a regra mais importante para a extração de dados.
- Erro comum: extrair "elementos de dados" do DHIS2 que já armazenam a % de cobertura.
- Extrair sempre o numerador (número de serviços); a plataforma trata do resto.
- Se o indicador do DHIS2 disser "taxa", "%" ou "proporção", é o campo errado.
- Os ajustes de valores atípicos e de completude só funcionam com contagens em bruto.
- Exemplo concreto para ancorar a regra: visitas CPN1 (contagem) vs taxa de cobertura CPN1 (%).
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1b -->
<!-- _class: columns-image-right -->

## Formato e granularidade dos dados

![h:200 Formato de dados largo](resources/screenshots/data_format_wide.png)

- Os dados devem ser descarregados para cada **indicador de interesse**, ao nível das **instalações**, e **mensalmente** para o **período de interesse**
- Os dados devem ser guardados em formato longo, o que significa que cada linha representa uma única observação ou medição (ver exemplo)
- Os dados devem ser guardados em formato .csv e podem ser guardados num único ficheiro .csv ou em vários ficheiros .csv que serão combinados quando forem carregados para a plataforma de análise

<!--
NOTAS DO APRESENTADOR:
- Queremos usar os dados mais granulares a que temos acesso para fazer avaliações mais precisas da qualidade e dos ajustes dos dados
- Também queremos poder analisar as tendências ao longo do tempo, tendo em conta factores como a sazonalidade
- A utilização de dados mensais a nível das unidades sanitárias permite-nos efetuar uma análise mais sólida
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1d -->
## Quantos dados?

**Análise inicial FASTR**

- Descarregar cerca de cinco anos de dados históricos, o suficiente para avaliar bem as tendências ao longo do tempo
- O período exato depende da disponibilidade dos dados, da estabilidade das definições dos indicadores e do sistema de dados de rotina do país

**Atualização de rotina da análise FASTR**

- Partir da base de dados existente e descarregar os meses recentes ainda não incluídos (normalmente três meses numa análise trimestral)
- Incluir também os três meses anteriores, pois os dados recentes mudam muitas vezes com relatórios tardios ou ajustes da qualidade dos dados
- Se houver razões para crer que os dados históricos mudaram muito, pode voltar a descarregar um período mais longo
<!-- /SLIDE -->

<!-- SLIDE:m2_2 -->
## Extração de dados

<div class="columns">
<div>

Oferecemos duas ferramentas para a extração de dados DHIS2 em massa: um Data Downloader de fácil utilização e uma funcionalidade de importação direta dentro da plataforma de análise FASTR.

O Data Downloader fornece uma interface simplificada para descarregar dados DHIS2. Esta ferramenta é particularmente útil para explorar os metadados do DHIS2 e descarregar indicadores que requerem dimensões desagregadas.

O descarregador de dados está disponível em: https://github.com/worldbank/DHIS2-Downloader/releases/

</div>
<div>

![Data Downloader h:380](../resources/screenshots/data_downloader.png)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2a -->
## Extração de dados

A **plataforma de análise FASTR** pode importar dados diretamente do DHIS2. É muitas vezes a abordagem mais simples, depois de escolhidos os indicadores.

![h:185 Função de importação direta](resources/screenshots/platform/direct_import_1.png)

![h:185 Interface de importação direta](resources/screenshots/platform/direct_import_2.png)

<!-- /SLIDE -->

<!-- SLIDE:m2_2b -->
## DHIS2 Data Downloader

O Data Downloader é uma aplicação de ambiente de trabalho para extrair dados do DHIS2.

**Principais caraterísticas:**
- Ligação a qualquer instância DHIS2
- Navegar e selecionar elementos de dados e indicadores
- Descarregar dados por unidade sanitária em formato CSV
- Manter o histórico de descargas

**Descarregar do GitHub:** https://github.com/worldbank/DHIS2-Downloader/releases/

![demo h:35](../resources/icons/demo.svg) *O facilitador fará uma demonstração do Data Downloader*
<!-- /SLIDE -->

<!-- SLIDE:m2_2c -->
## Descarregador de dados: Iniciar sessão

![Ecrã de início de sessão do Descarregador de Dados h:450](../resources/screenshots/data_downloader/01_login.png)

<!--
NOTAS DO APRESENTADOR:
- Praticar o descarregamento de dados + backbone de instalações
- Necessidade de rever os níveis em que as instalações são comunicadas para saber se podemos utilizar a importação direta
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_2d -->
## Descarregador de dados: Visão geral

<div class="columns">
<div>

![Visão geral do downloader de dados h:380](../resources/screenshots/data_downloader/02_overview.png)

</div>
<div>

**Interface principal**

- Procurar elementos de dados e indicadores disponíveis
- Selecionar períodos de tempo e unidades organizacionais
- Configurar opções de descarregamento
- Iniciar a extração de dados

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2e -->
## Descarregador de dados: Histórico de downloads

<div class="columns">
<div>

![Histórico do Data Downloader h:380](../resources/screenshots/data_downloader/03_history.png)

</div>
<div>

**Acompanhe seus downloads**

- Ver todas as sessões de descarregamento anteriores
- Voltar a descarregar dados com os mesmos parâmetros
- Aceder aos registos e ao estado das transferências
- Gerir ficheiros descarregados

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2f -->
## Descarregador de dados: Dicionário de dados

<div class="columns">
<div>

![Dicionário do descarregador de dados h:380](../resources/screenshots/data_downloader/04_dictionary.png)

</div>
<div>

**Explorar dados disponíveis**

- Navegue por todos os elementos de dados do seu DHIS2
- Pesquisar por nome ou código
- Ver metadados e definições
- Identificar indicadores para a sua análise

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2g -->
## Descarregador de dados: Lista de instalações

<div class="columns">
<div>

![Lista de recursos do Data Downloader h:380](../resources/screenshots/data_downloader/05_facility_list.png)

</div>
<div>

**Gestão das instalações**

- Ver a lista completa de instalações
- Filtrar por nível administrativo
- Pesquisar por nome da unidade sanitária
- Exportar dados da unidade sanitária

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2h -->
## Descarregador de dados: Mapa das instalações

<div class="columns">
<div>

![Mapa de recursos do Data Downloader h:380](../resources/screenshots/data_downloader/06_facility_map.png)

</div>
<div>

**Visualização geográfica**

- Descarregar ficheiros de limites GeoJSON
- Alternar fronteiras administrativas por nível (Nível 1 = país, Nível 2 = regiões, etc.)
- Os níveis mais elevados apresentam pontos de instalação
- Útil para verificar a estrutura geográfica

</div>
</div>
<!-- /SLIDE -->

---

**Contacto**: <fastr@worldbank.org>
