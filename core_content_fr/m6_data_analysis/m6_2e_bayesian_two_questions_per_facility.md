---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Version bayésienne : deux questions par formation sanitaire

<div class="output-layout">
<div class="output-viz">

![Deux questions par formation sanitaire w:640](../../resources/diagrams_fr/disruption_bayes_two_questions.svg)

</div>
<div class="output-text">

**Question 1 :** cette formation sanitaire a-t-elle rapporté ce mois-ci ? Posée pour chaque formation sanitaire et chaque mois.

**Question 2 :** quand elle rapporte, combien délivre-t-elle ? Posée seulement pour les mois avec un rapport.

**Pourquoi les séparer :** un total bas peut venir de formations sanitaires silencieuses ou de formations qui délivrent moins. Seul le second cas est une perturbation de service.

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- C'est le module Détection des perturbations de la plateforme. Il a remplacé en 2026 la méthode antérieure à cartes de contrôle.
- Le modèle travaille par formation sanitaire, mois par mois, puis additionne par province et district. Pas de modèle séparé par zone.
- La question 1 est un modèle oui/non du rapportage. La question 2 est un modèle de comptage du volume de services, ajusté seulement là où un rapport existe.
- Chaque formation sanitaire a son propre niveau de base : un hôpital et un poste de santé sont comparés chacun à leur propre historique.
- La tendance et la saison sont dans les deux questions : une baisse de saison sèche ou une hausse nationale lente n'est pas appelée perturbation.
-->
