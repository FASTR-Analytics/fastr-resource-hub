---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Recapitulativo de metodologia · Detecção de perturbações"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Recapitulativo de metodologia · Detecção de perturbações</span>

# Detecção de perturbações

<p class="meta-line"><strong>O que o módulo faz</strong> · <strong>Como ler os seus resultados</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">O que faz</p>

Este módulo encontra os meses em que um serviço foi **claramente mais baixo ou mais alto do que o esperado**, depois de ter em conta a época do ano, a tendência de longo prazo e o nível próprio de cada unidade de saúde.

<p class="sb-label">A pergunta que responde</p>

*«As unidades que reportaram prestaram menos do que costumam prestar nesta altura do ano?»*

<p class="sb-label">Construído sobre dados limpos</p>

Usa os dados do módulo Ajustes da qualidade dos dados corrigidos de valores atípicos, mas **sem** preencher os relatórios em falta. Precisa de ver essas lacunas, porque as trata à parte.

</aside>
<div class="p1-main">

## Como funciona

Um total pode descer por duas razões: algumas unidades não enviaram o relatório, ou as unidades que reportaram prestaram menos serviços. Só o segundo caso é uma perturbação dos serviços. Por isso, o módulo faz duas perguntas sobre cada unidade, em cada mês:

1. **A unidade reportou?**
2. **Quando reportou, quanto prestou** em comparação com o que costuma prestar nessa altura do ano?

A partir do histórico de cada unidade, o módulo calcula um número **esperado** de serviços para cada mês. Depois, para cada área, soma os números esperados **apenas das unidades que reportaram** nesse mês e compara-os com o que essas mesmas unidades reportaram. Uma unidade que ficou em silêncio sai dos dois lados, por isso não pode criar uma falsa perturbação.

À volta do número esperado, o módulo traça uma **banda** que mostra o grau de certeza. Um mês é assinalado como **défice** quando o número reportado fica abaixo da banda, e como **excedente** quando fica acima.

<div class="callout-footer">O método é bayesiano: estima a partir dos dados quão provável é cada valor esperado, e a banda contém o número esperado com 95% de probabilidade.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Como funciona · visualmente</span>

## Duas perguntas para cada unidade

![Duas perguntas por unidade: reportou este mês, e quando reportou, quanto prestou w:100%](../../../resources/diagrams_pt/disruption_bayes_two_questions.svg)

A grelha mostra três unidades ao longo de seis meses. Os quadrados cinzentos são meses sem relatório. A primeira pergunta é feita para cada quadrado; a segunda apenas para os quadrados com relatório.

Cada unidade é comparada com o seu **próprio** histórico, por isso um grande hospital e um pequeno posto de saúde têm cada um o seu nível esperado.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Resultado 1 · o gráfico de perturbações</span>

## Ler o gráfico

![Linha observada, linha esperada tracejada e banda cinzenta de 95%, a vermelho quando o observado fica abaixo da banda e a verde quando fica acima w:100%](../../../resources/diagrams_pt/disruption_bayes_chart.svg)

- **O que mostra**: o número reportado em cada mês (**linha contínua**), o número esperado (**linha tracejada**) e a **banda** cinzenta à volta. Quando a linha contínua fica abaixo da banda, a diferença é sombreada a **vermelho** (um défice); quando fica acima, a **verde** (um excedente). Um painel por indicador, a nível nacional ou para cada região ou distrito
- **Como ler**: um mês dentro da banda é variação normal e não é assinalado. Um único mês vermelho merece atenção; vários meses vermelhos seguidos são o padrão sobre o qual agir. Vermelho nos mesmos meses em vários indicadores aponta para algo que afetou todo o sistema
- **Atenção**: os últimos meses ainda podem mudar, porque chegam relatórios atrasados depois de os resultados serem gerados. Para indicadores em que uma subida é má, como os óbitos, marque **Inverter vermelho/verde para excedente/défice** nas definições do gráfico. A banda é mais larga em áreas pequenas e serviços raros, porque há menos dados

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Resultado 2 · na plataforma</span>

## Gráfico de perturbações e tabela de diferenças

![O gráfico de perturbações na plataforma: um painel por indicador, linha observada contínua, linha esperada tracejada e banda cinzenta w:100%](../../../resources/screenshots/platform_v2_en/13h_explore_disruption.png)

- **Gráfico de perturbações**: em **Explore**, escolha **Detecção de perturbações** e a métrica observado e esperado. Mude o nível de área para ver regiões ou distritos
- **Tabela e mapa de diferenças**: a diferença percentual entre reportado e esperado, (reportado − esperado) ÷ esperado, por região ou distrito, no último trimestre por predefinição. As células são coloridas a 5%, 10% e 20% abaixo ou acima do esperado. São patamares fixos: só o gráfico mostra se um mês fica fora da banda

<div class="callout-footer">Um mês vermelho significa que as unidades que reportaram prestaram menos do que o esperado. É um convite a perguntar o que aconteceu nesses meses (ruturas de stock, greves, insegurança, uma campanha), não uma prova de descida.</div>
