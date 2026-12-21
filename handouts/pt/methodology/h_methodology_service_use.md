---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Recapitulativo de metodologia · Utilização de serviços"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Recapitulativo de metodologia · Utilização de serviços</span>

# Utilização de serviços

<p class="meta-line"><strong>O que o módulo faz</strong> · <strong>Como ler os seus resultados</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">O que faz</p>

Este módulo mostra **quantos serviços** são prestados em cada mês (consultas pré-natais, partos, vacinações, consultas) e como esses números mudam de um trimestre ou de um ano para o seguinte.

<p class="sb-label">A pergunta que responde</p>

*«Há mais ou menos pessoas a usar este serviço do que antes, e onde?»*

<p class="sb-label">Construído sobre dados limpos</p>

Usa os dados **ajustados** do módulo Ajustes da qualidade dos dados, para que um mês em falta ou um registo errado não distorça os totais.

</aside>
<div class="p1-main">

## Como funciona

O módulo soma os números mensais de cada unidade de saúde, área a área. Um gráfico pode depois mostrar qualquer nível (nacional, região, distrito) e qualquer período (mês, trimestre ou ano).

Inclui vistas pré-definidas:

- **Valores dos indicadores ao longo do tempo**: uma linha por indicador, mês a mês
- **Variação trimestral** e **Variação anual**: uma barra por trimestre ou por ano, com a variação percentual em relação à barra anterior
- **Variação anual por região**: o mesmo, região a região, lado a lado
- **Painel de indicadores**: os últimos 12 meses de cada indicador e região, a verde, amarelo ou vermelho conforme as metas definidas para esse indicador

Nos indicadores calculados, como uma taxa por população, as partes da fórmula são somadas primeiro e a fórmula é aplicada uma única vez aos totais. Um valor regional nunca é uma média de percentagens distritais.

<div class="callout-footer">Este módulo descreve o que foi registado. Para saber se uma variação é invulgar depois de ter em conta a época do ano e a tendência, use o módulo Detecção de perturbações.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Resultado 1 · mês a mês</span>

## Valores dos indicadores ao longo do tempo

![Volumes mensais de serviços, um painel por indicador w:100%](../../../resources/default_outputs/Module3_5_Number_of_services_reported.png)

- **O que mostra**: um painel por indicador, com o número de serviços registados em cada mês
- **Como ler**: siga cada linha para ver a direção geral (a subir, estável ou a descer) e depois procure subidas ou quedas bruscas. Compare os painéis: uma queda nos mesmos meses em vários indicadores aponta para algo que afetou todo o sistema, como uma greve ou uma rutura de stock
- **Atenção**: os últimos meses ainda podem subir, porque chegam relatórios atrasados depois de os resultados serem gerados

<div class="callout-footer">Exemplo: neste gráfico, a 1.ª consulta pré-natal sobe lentamente de cerca de 23 000 por mês em 2019 para mais de 30 000 em 2025.</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Resultado 2 · quanto mudou</span>

## Variação anual e trimestral

![Volume de serviços por ano, com a variação percentual em relação ao ano anterior w:100%](../../../resources/default_outputs/Module3_1_Change_in_service_volume.png)

- **O que mostra**: o total de cada ano (ou trimestre), uma linha por indicador. O rótulo de uma barra é a variação percentual em relação à barra anterior. Uma barra fica **verde** quando subiu mais de 10%, **vermelha** quando desceu mais de 10%, e cinzenta nos outros casos. Os 10% podem ser alterados nas definições do gráfico
- **Como ler**: leia uma linha para ver se um serviço está a crescer, a diminuir ou estável e depois leia o rótulo de qualquer barra colorida para ver quanto
- **Atenção**: um último período incompleto. Um ano que termina em setembro é comparado com um ano anterior completo, por isso vai parecer uma descida. Verifique sempre as datas por baixo do título do gráfico antes de ler a última barra

<div class="callout-footer">Exemplo: todos os indicadores têm uma barra vermelha em 2025, entre cerca de −13% e −19%. Mas o gráfico termina em setembro de 2025, por isso 2025 tem apenas 9 meses contra 12 em 2024. O gráfico mensal mostra os mesmos serviços ainda a subir. Estas barras vermelhas não são uma descida real.</div>
