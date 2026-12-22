---
marp: true
theme: fastr
paginate: true
---

<!-- _class: compact -->

## Complétude de l'indicateur

La complétude de l'indicateur vérifie si les formations sanitaires censées déclarer un indicateur le font effectivement. Elle porte sur des éléments de données précis, pas seulement sur la soumission du formulaire mensuel.

**Définition :** Pourcentage de formations sanitaires déclarantes chaque mois par rapport à celles censées déclarer.
- Une formation sanitaire est « déclarante » s'il y a une valeur non manquante pour l'indicateur ce mois-là
- Une formation sanitaire est « censée déclarer » si elle a déclaré un volume quelconque pour cet indicateur au moins une fois au cours de la période analysée

Une complétude plus élevée et stable améliore la fiabilité des données.

<div class="highlight">

**Notes sur la complétude :**

- Une complétude élevée ne signifie pas que le SNIS couvre toute la prestation de services du pays : certains services sont fournis hors des formations sanitaires, et certaines formations sanitaires peuvent ne pas déclarer.
- Là où DHIS2 ne stocke pas les zéros, la complétude de l'indicateur peut être sous-estimée si beaucoup de formations sanitaires ont de faibles volumes pour cet indicateur.

</div>
