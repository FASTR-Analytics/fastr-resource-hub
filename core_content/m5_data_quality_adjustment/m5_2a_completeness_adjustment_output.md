---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Completeness adjustment output

<div class="output-layout">
<div class="output-viz">

![Completeness adjustment](../../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing how much service volume changed after imputing missing data with rolling averages.

**Formula:** % change = |original − adjusted| / original × 100

**Interpretation:** Values show the size of the change, never its direction; filling missing months adds volume. Large adjustments indicate areas needing completeness improvement at source.

</div>
</div>
