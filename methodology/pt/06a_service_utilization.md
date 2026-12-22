<!-- AUTO-TRANSLATED from 06a_service_utilization.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Análise da utilização dos serviços

## Contexto e objetivo

### Objetivo do módulo

O módulo Utilização dos serviços mostra a quantidade de cada serviço de saúde prestado ao longo do tempo: quantas consultas pré-natais, partos, vacinações ou consultas são registados todos os meses, e como esses números variam de um trimestre para o outro e de um ano para o outro. Mostra também os indicadores calculados, como taxas e proporções, e um painel de indicadores que colore cada indicador em função das suas próprias metas.

Responde à primeira pergunta que um programa coloca aos seus dados de rotina: há mais ou menos pessoas a utilizar o serviço do que antes, e onde? Não indica se uma alteração é invulgar depois de tidas em conta a tendência e a sazonalidade habituais. Essa questão é respondida pelo [módulo Detecção de perturbações](06b_disruption_detection.md), que estima o volume esperado para cada mês e assinala os meses que se afastam desse valor.

### Fundamento analítico

As contagens mensais brutas são difíceis de interpretar diretamente. Os volumes aumentam e diminuem com a estação do ano, uma unidade sanitária que deixa de reportar faz baixar o total e um único registo errado pode duplicar o número de um distrito num mês. O módulo Utilização dos serviços parte, portanto, dos dados ajustados produzidos pelo módulo Ajustes da qualidade dos dados, soma as contagens por área e por período e apresenta-as em algumas vistas padrão fáceis de comparar.

A análise é descritiva: mostra o que foi registado, não porquê. Para a interpretar bem, é preciso saber que sentido é favorável para cada indicador. Mais partos nas unidades sanitárias é uma boa notícia; mais natimortos, não.

### Pontos-chave

| Componente | Detalhes |
|-----------|---------|
| **Entradas** | Contagens mensais ajustadas do módulo Ajustes da qualidade dos dados, com uma única contagem escolhida em **Predefinições dos módulos** (ajustada para valores atípicos por predefinição)<br>Valores de população, para os indicadores cuja fórmula utiliza uma população |
| **Resultados** | Um valor por indicador, área e mês, que os gráficos somam por trimestre, ano e área<br>Cinco vistas pré-definidas: Tabela de painel de indicadores; Valores dos indicadores ao longo do tempo (mensal); Variação trimestral; Variação anual; Variação anual por Área administrativa 2 |
| **Objetivo** | Descrever e comparar os volumes de serviços e os valores dos indicadores ao longo do tempo e entre áreas, como ponto de partida para a interpretação |

---

## Fluxo de trabalho analítico

### Visão geral das etapas analíticas

1. **Partir dos dados ajustados.** O módulo Ajustes da qualidade dos dados produz contagens mensais por unidade sanitária e por indicador em quatro versões: não ajustadas, ajustadas para valores atípicos, ajustadas para a completude e ajustadas para ambos. O módulo Utilização dos serviços usa uma delas, escolhida em **Predefinições dos módulos** antes de gerar um pacote de resultados. Por predefinição, é a contagem ajustada para valores atípicos.

2. **Somar por área.** As contagens das unidades sanitárias são somadas por área administrativa da instância, mês a mês. Os gráficos podem depois mostrar qualquer nível de área e qualquer período (mês, trimestre ou ano).

3. **Calcular os indicadores calculados.** Para os indicadores definidos por uma fórmula, por exemplo uma proporção de partos ou uma taxa por população, o módulo prepara as partes da fórmula (numerador, denominador, população). Quando um gráfico é desenhado, as partes são somadas para a área e o período mostrados e a fórmula é aplicada uma única vez.

4. **Comparar períodos.** As vistas trimestral e anual mostram o total de cada período ao lado do anterior, com a variação percentual escrita em cada barra. As variações superiores a 10% em qualquer sentido são coloridas.

5. **Comparar com as metas.** O painel de indicadores mostra os últimos 12 meses para cada indicador e área, a verde, amarelo ou vermelho segundo os limiares definidos para esse indicador.

### Pontos-chave de decisão

**Que contagem utilizar**

A contagem ajustada para valores atípicos é a predefinição e a escolha habitual para relatórios. As contagens ajustadas para a completude estimam qual teria sido o volume se todas as unidades sanitárias tivessem reportado; são úteis para o planeamento, mas devem ser apresentadas como estimativas. A escolha é feita uma vez em **Predefinições dos módulos** e aplica-se a todos os pacotes de resultados gerados a seguir; cada pacote mantém a definição com que foi produzido. O módulo Ajustes da qualidade dos dados mostra quanto cada ajuste altera os volumes.

**Nível geográfico**

Os totais nacionais e regionais são suficientemente estáveis para serem lidos mês a mês. Os totais distritais são mais irregulares, sobretudo nos indicadores de baixo volume, em que uma pequena variação em números se traduz numa grande percentagem. Verifique as variações distritais em relação à tendência regional antes de agir.

**Sentido do indicador**

Para a maioria dos indicadores de serviços de saúde materna, neonatal e infantil, um aumento é favorável. Para alguns, como natimortos ou mortes maternas, um aumento é desfavorável. Cada indicador tem uma **Direção** (Mais alto é melhor ou Mais baixo é melhor) na página **Indicadores**, e os seus limiares seguem esse sentido. A direção determina as cores do painel de indicadores. Não altera as cores dos gráficos de variação trimestral e anual, que mostram sempre um aumento a verde, a menos que a opção **Inverter vermelho/verde para superior/inferior** esteja marcada nas definições do gráfico.

### Resultados da análise e visualização

O módulo inclui cinco vistas pré-definidas. Cada uma pode ser filtrada por indicador e área e adaptada no editor de visualizações.

**1. Tabela de painel de indicadores**

Uma tabela com uma coluna por indicador e uma linha por região (Área administrativa 2), referente aos últimos 12 meses. Cada célula é colorida segundo a regra própria do indicador: verde quando cumpre a meta, amarelo quando está próximo, vermelho quando está longe. Os limiares e a direção são definidos para cada indicador calculado na página **Indicadores**. Os indicadores sem regra aparecem sem cor.

**2. Valores dos indicadores ao longo do tempo (mensal)**

Um gráfico de linhas dos valores mensais, com um painel por indicador. Serve para ver a tendência geral e detetar quedas ou picos repentinos.

![Volumes mensais de serviços, um painel por indicador.](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

**3. Variação trimestral**

Um gráfico de barras dos totais trimestrais dos últimos 12 meses, com uma linha por indicador. Cada barra indica a variação percentual em relação ao trimestre anterior.

![Variação trimestral, uma linha por indicador.](../resources/default_outputs/Module3_QoQ_change.png)

**4. Variação anual**

Um gráfico de barras dos totais anuais, com uma linha por indicador. Cada barra indica a variação percentual em relação ao ano anterior.

**5. Variação anual por Área administrativa 2**

O mesmo gráfico anual, com uma coluna por região, para comparar regiões lado a lado.

**Como ler os gráficos de variação**

- A altura de uma barra é o total desse trimestre ou ano.
- O rótulo é a variação percentual em relação à barra anterior. A primeira barra não tem rótulo, porque não há termo de comparação.
- As barras verdes subiram mais de 10%, as vermelhas desceram mais de 10% e as cinzentas variaram menos do que isso. O limiar pode ser definido entre 0% e 25% nas definições do gráfico.
- A variação anual compara os totais de anos civis. Se o último ano estiver incompleto, por exemplo apenas de janeiro a setembro, o seu total parecerá muito mais baixo do que o ano anterior completo e a barra mostrará uma grande queda. O mesmo acontece com um último trimestre incompleto. Verifique o período indicado por baixo do título do gráfico antes de ler a última barra.

---

## Referência detalhada

### Entradas e definições

| Entrada | Origem |
|-------|--------|
| Contagens ajustadas | Módulo Ajustes da qualidade dos dados, uma linha por unidade sanitária, mês e indicador |
| Contagem utilizada | **Predefinições dos módulos** › Utilização dos serviços › Variável de contagem a utilizar: não ajustada, ajustada para valores atípicos (predefinição), ajustada para a completude, ou ajustada para ambos |
| Fórmulas dos indicadores | Página **Indicadores**: o tipo de cada indicador (Carregado, Elemento DHIS2, Soma, Calculado) e, para os indicadores calculados, a sua fórmula |
| População | Valores de população da instância, usados apenas quando uma fórmula inclui uma população |

O módulo guarda uma linha por indicador, área e mês. Quando nenhuma fórmula usa uma população, as linhas ficam no nível administrativo mais fino dos dados do HMIS. Quando alguma fórmula usa uma população, ficam no nível dos valores de população, e os níveis mais finos são somados.

### Indicadores calculados e taxas

Um indicador calculado é uma fórmula construída a partir de outros indicadores e, se necessário, de uma população. O módulo guarda separadamente as partes de cada fórmula. Um gráfico soma cada parte para a área e o período que mostra e aplica depois a fórmula uma única vez. Um valor regional ou anual é, portanto, a fórmula aplicada aos totais, nunca uma média de percentagens mensais ou distritais.

As partes são preparadas quando um pacote de resultados é gerado, pelo que uma alteração a um indicador ou à sua fórmula aparece no pacote seguinte.

As taxas por população são anualizadas: o numerador é dividido pela população multiplicada pelo número de meses abrangidos e dividida por 12. Uma taxa mensal ou trimestral lê-se, assim, como uma taxa anual e pode ser comparada diretamente com um valor anual.

Os valores de população são repartidos entre os valores anuais e prolongados no máximo um ano para além do último. Quando uma área ou um ano não tem valor de população nesse intervalo, a taxa não tem valor para essa área e período, e os totais mais amplos incluem apenas as áreas e períodos que o têm. Uma taxa nunca é mais precisa do que as estimativas de população em que se baseia.

Uma linha só é mantida se a fórmula der um número. Um indicador cuja fórmula não pode ser calculada em lado nenhum, por exemplo porque uma das partes nunca é reportada, não aparece no pacote.

### Métricas de variação

A **variação trimestral** compara o total de um trimestre com o trimestre anterior:

$$
\text{Variação trimestral (\%)} = \frac{\text{este trimestre} - \text{trimestre anterior}}{\text{trimestre anterior}} \times 100
$$

A **variação anual** compara o total de um ano civil (janeiro a dezembro) com o ano civil anterior:

$$
\text{Variação anual (\%)} = \frac{\text{este ano} - \text{ano anterior}}{\text{ano anterior}} \times 100
$$

Ambas são calculadas para cada indicador e área mostrados. Quando o valor anterior é zero ou está em falta, não é mostrada variação. As instâncias que usam o calendário etíope agrupam os trimestres segundo esse calendário.

### Cores e limiares

| Vista | O que define a cor |
|------|---------------------|
| Variação trimestral, Variação anual | A variação percentual comparada com um limiar (10% por predefinição, ajustável de 0% a 25%). Acima do limiar: verde; abaixo de menos o limiar: vermelho; entre os dois: cinzento. **Inverter vermelho/verde para superior/inferior** troca o vermelho e o verde para indicadores em que um aumento é desfavorável. |
| Tabela de painel de indicadores | A regra de formatação condicional de cada indicador, definida na página **Indicadores**. A regra segue a **Direção** do indicador. |

### Interpretação

- Uma barra colorida levanta uma questão; a resposta vem do contexto. Verifique se houve campanhas, ruturas de stock, greves, alterações de política e problemas de reporte nos mesmos meses.
- Antes de ler a última barra de um gráfico anual ou trimestral, verifique se o período está completo.
- Para indicadores de baixo volume e áreas pequenas, observe a variação em números ao lado da percentagem.
- Movimentos sustentados ao longo de vários períodos têm mais peso do que um único trimestre colorido.
- Os últimos meses de uma série são provisórios, porque os relatórios atrasados chegam depois de o pacote ter sido gerado.
- Para saber se uma variação é maior do que a tendência e a sazonalidade habituais fariam prever, use o módulo Detecção de perturbações.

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

<!-- SLIDE:m6_0 -->
## Dos dados ajustados à análise

O módulo Ajustes da qualidade dos dados produziu o conjunto de dados ajustado: valores atípicos substituídos, lacunas preenchidas.

O módulo Utilização dos serviços usa **uma única contagem**, escolhida em **Predefinições dos módulos** antes de gerar um pacote de resultados: não ajustada, ou ajustada para valores atípicos, completude ou ambos. Por predefinição: ajustada para valores atípicos.

Os próximos diapositivos abordam duas perspetivas da prestação de serviços:

- **Utilização dos serviços**: volumes e indicadores calculados ao longo do tempo, variação trimestral e anual, painel de indicadores
- **Deteção de perturbações**: um modelo estatístico que assinala quando os volumes se desviam do que o histórico da unidade sanitária prevê

<!--
NOTAS DO APRESENTADOR:
- A análise da utilização dos serviços é onde o trabalho de ajuste compensa
- Os dados ajustados mostram os padrões subjacentes; os dados não ajustados mostram o que foi efetivamente reportado
- A estimativa da cobertura, que divide os serviços por uma população-alvo, vem depois
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_1 -->
## Análise da utilização de serviços

A análise da utilização de serviços mede as mudanças nos volumes de serviços de saúde ao longo do tempo. Ao comparar a prestação de serviços em anos consecutivos, esta análise identifica aumentos ou diminuições nos padrões de utilização entre regiões e indicadores.

A principal métrica é a **variação percentual anual**, que quantifica as mudanças na prestação de serviços entre anos consecutivos. A fórmula calcula a diferença entre os volumes do ano atual e do ano anterior, expressa em percentagem do ano anterior. As alterações superiores a ±10% são coloridas para revisão, uma vez que representam normalmente alterações significativas na prestação de serviços e não uma variação normal. A comparação usa os totais de anos civis, pelo que um último ano incompleto aparece como uma queda.
<!-- /SLIDE -->

<!-- SLIDE:m6_1c -->
## Produção de utilização de serviços

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Número de serviços reportados h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Gráfico de linhas mostrando volumes absolutos de serviços ao longo do tempo por indicador.

**O que ele mostra:** Contagem de serviços prestados a cada mês/trimestre.

**Interpretação:** Procure tendências gerais (aumento/diminuição) e quedas ou picos repentinos que possam necessitar de investigação.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1d -->
## Variação trimestral em relação ao trimestre anterior

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Mudança de um trimestre para outro h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Gráfico de barras dos totais trimestrais. Cada barra indica a variação percentual em relação ao trimestre anterior; as variações superiores a ±10% são coloridas a verde (aumento) ou a vermelho (queda).

**Fórmula:** Variação QoQ % = (trimestre atual - trimestre anterior) / trimestre anterior × 100

**Interpretação:** As alterações assinaladas requerem acompanhamento - trata-se de uma alteração real do programa, de um problema de dados ou de um evento esperado?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1e -->
<!-- _class: output -->
## Variação anual

<div class="output-layout">
<div class="output-viz">

![Variação do volume de serviços h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**O que você vê:** Gráfico de barras dos totais por ano civil. Cada barra indica a variação percentual em relação ao ano anterior; as variações superiores a ±10% são coloridas a verde (aumento) ou a vermelho (queda). Um último ano incompleto aparece como uma grande queda.

**Fórmula:** Variação anual % = (este ano - ano passado) / ano passado × 100

**Interpretação:** As alterações assinaladas requerem acompanhamento - trata-se de uma alteração real do programa, de um problema de dados ou de um evento esperado?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1f -->
## Direccionalidade do indicador

Uma alteração assinalada só se torna uma descoberta quando se sabe em que direção se quer que o indicador se mova.

- **Os indicadores de utilização de serviços** (consultas pré-natais, assistência qualificada ao parto, imunizações) devem **aumentar** à medida que os sistemas se reforçam.
- **Os indicadores de morbilidade e mortalidade** (mortes maternas, desnutrição grave, incidência de doenças) devem **cair**.
- **Os indicadores de intervalo** situam-se entre dois limiares. A taxa de cesarianas é o caso canónico - demasiado baixa significa falta de acesso, demasiado alta significa excesso de medicalização.

Um aumento de 15% nos cuidados pós-natais é uma boa notícia; o mesmo aumento nas mortes maternas não é. Verifique sempre a direção antes de ler o sinal.
<!-- /SLIDE -->





<!-- ═══════════════════════════════════════════════════════════════════════════
     SLIDES CONDENSADOS: Métodos + Interpretação Combinados
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m6_s00 -->
## Análise de dados

Três coisas que o FASTR faz com os seus dados:

1. **Utilização de serviços** - quantos serviços foram prestados, como é que isso mudou de trimestre para trimestre e de ano para ano, e que direção significa "bom" para cada indicador.
2. **Deteção de interrupções** - separar as quedas reais no serviço da variação sazonal normal, aprendendo o ritmo esperado de cada indicador.
3. **Cobertura** - combinar o numerador (volume do HMIS) com um denominador defensável (população-alvo) para estimar a percentagem de pessoas que precisavam de um serviço e o receberam.

Cada sub-tópico termina com os resultados FASTR que verá na plataforma e como os ler.
<!-- /SLIDE -->

<!-- SLIDE:m6_s0b -->
## O que é utilização de serviço?

A utilização de serviços mede **quantos serviços de saúde estão a ser prestados** - consultas pré-natais, vacinas, partos, consultas externas - para quem, onde e ao longo do tempo.

O seu acompanhamento indica-lhe se o sistema está a satisfazer a procura. Uma tendência crescente pode mostrar um melhor acesso; uma tendência decrescente pode indicar uma rutura de stock, uma greve, um choque ou uma diminuição real das necessidades.

O FASTR calcula a utilização dos serviços a partir dos dados do HMIS, discriminados por indicador, geografia e período de tempo. Os resultados que se seguem mostram o volume em si, a forma como se alterou em termos trimestrais e anuais, e qual a direção das boas notícias para cada indicador.
<!-- /SLIDE -->

<!-- SLIDE:m6_s2 -->
## Utilização de serviços: detectando mudanças

Os volumes de serviços sobem e descem naturalmente - mais casos de malária na estação das chuvas, por exemplo. Como é que se distingue uma **variação normal** de uma **perturbação real**?

**O FASTR aprende o ritmo normal** de cada indicador em cada área:
- Tendência a longo prazo (os serviços estão a crescer ou a diminuir?)
- Sazonalidade (que meses são normalmente mais elevados?)

Depois compara os **volumes observados** com os **volumes esperados**:

- **abaixo** do esperado → potencial perturbação (rutura de stock? greve? conflito?)
- **Acima** do esperado → aumento invulgar (campanha de vacinação? novo programa?)

O módulo mede **quantos serviços foram perdidos ou ganhos** e durante que período.
<!-- /SLIDE -->


<!-- SLIDE:m6_s1 -->
## Análise da utilização de serviços

A análise da utilização de serviços acompanha o número de serviços de saúde que estão a ser prestados ao longo do tempo, identificando tendências, anomalias e comparações entre áreas.

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Número de serviços comunicados h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Gráfico de linhas mostrando volumes absolutos de serviços ao longo do tempo por indicador.

**O que ele mostra:** Contagem de serviços prestados a cada mês/trimestre.

**Interpretação:** Procure tendências gerais (aumento/diminuição) e quedas ou picos repentinos que possam necessitar de investigação.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_s1b -->
<!-- _class: output -->
## Variação anual

<div class="output-layout">
<div class="output-viz">

![Variação do volume de serviços h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**O que você vê:** Gráfico de barras dos totais por ano civil. Cada barra indica a variação percentual em relação ao ano anterior; as variações superiores a ±10% são coloridas a verde (aumento) ou a vermelho (queda). Um último ano incompleto aparece como uma grande queda.

**Fórmula:** Variação anual % = (este ano - ano passado) / ano passado × 100

**Interpretação:** As alterações assinaladas requerem acompanhamento - trata-se de uma alteração real do programa, de um problema de dados ou de um evento esperado?

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Versão condensada combinando tendências de serviço e comparação anual
- O primeiro gráfico mostra volumes absolutos - identifica padrões gerais
- O segundo gráfico mostra as alterações relativas - mais fácil de comparar entre indicadores
- As alterações anuais >±10% são coloridas - o limiar é configurável
- Verifique o período: um último ano incompleto aparece como uma queda
- Para as alterações assinaladas, perguntar: problema de qualidade dos dados, alteração real do programa ou evento externo?
- Os indicadores de contagem não requerem denominadores de população - útil quando os denominadores são incertos
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s0c -->
## Direccionalidade do indicador

Uma alteração assinalada só se torna uma descoberta quando se sabe em que direção se quer que o indicador se mova.

- **Os indicadores de utilização de serviços** (consultas pré-natais, assistência qualificada ao parto, imunizações) devem **aumentar** à medida que os sistemas se reforçam.
- **Os indicadores de morbilidade e mortalidade** (mortes maternas, desnutrição grave, incidência de doenças) devem **cair**.
- **Os indicadores de intervalo** situam-se entre dois limiares. A taxa de cesarianas é o caso canónico - demasiado baixa significa falta de acesso, demasiado alta significa excesso de medicalização.

Um aumento de 15% nos cuidados pós-natais é uma boa notícia; o mesmo aumento nas mortes maternas não é. Verifique sempre a direção antes de ler o sinal.
<!-- /SLIDE -->

<!-- SLIDE:m6_s1a -->
## Variação trimestral

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Mudança de um trimestre para outro h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Gráfico de barras dos totais trimestrais. Cada barra indica a variação percentual em relação ao trimestre anterior; as variações superiores a ±10% são coloridas a verde (aumento) ou a vermelho (queda).

**Fórmula:** Variação QoQ % = (trimestre atual - trimestre anterior) / trimestre anterior × 100

**Interpretação:** As alterações assinaladas requerem acompanhamento - trata-se de uma alteração real do programa, de um problema de dados ou de um evento esperado?

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- As alterações trimestrais >±10% são coloridas - o limiar é configurável
- Para alterações sinalizadas, perguntar: problema de qualidade dos dados, alteração real do programa ou evento externo?
- Os indicadores de contagem não requerem denominadores de população - útil quando os denominadores são incertos
- Complementar à visão anual: capta as alterações mais recentes
-->
<!-- /SLIDE -->

