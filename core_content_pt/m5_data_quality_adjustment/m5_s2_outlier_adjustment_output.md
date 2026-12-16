---
marp: true
theme: fastr
paginate: true
---

## Saída do ajuste de outlier

<div style="display: flex; gap: 1em; align-items: flex-start;">
<div style="flex: 1.2;">

![Outlier adjustment](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**O que você vê:** Mapa de calor mostrando o quanto o volume de serviço mudou após a substituição de outliers por médias móveis.

**Fórmula:** % de alteração = |original - ajustado| / original × 100

**Interpretação:** Os valores mostram a dimensão da alteração, nunca o seu sentido. A substituição de outliers normalmente reduz o volume, pois a maioria dos valores assinalados é elevada. Ajustes grandes justificam uma investigação sobre a sua origem.

</div>
</div>
