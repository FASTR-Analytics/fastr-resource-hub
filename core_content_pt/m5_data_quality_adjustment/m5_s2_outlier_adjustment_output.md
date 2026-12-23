---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Saída do ajuste de outlier

<div class="output-layout">
<div class="output-viz">

![Ajuste de outliers](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**O que vê:** Mapa de calor que mostra quanto o volume de serviços mudou após substituir os outliers por médias móveis.

**Fórmula:** % de alteração = |original - ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido. Substituir outliers normalmente reduz o volume, pois a maioria dos valores assinalados é elevada. Ajustes grandes justificam investigar a sua origem.

</div>
</div>
