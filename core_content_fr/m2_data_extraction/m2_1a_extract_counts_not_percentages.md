---
marp: true
theme: fastr
paginate: true
---

## Extraire des volumes, pas des pourcentages

<div class="columns">
<div>

| À extraire | À **ne pas** extraire |
|------------|------------------------|
| Visites CPN1 par établissement par mois | Taux de couverture CPN1 (%) |
| Doses Penta1 administrées | Proportion de couverture vaccinale |
| Accouchements en établissement | Indicateurs de couverture pré-calculés |

</div>
<div>

**Pourquoi des volumes ?**

- Un pourcentage plafonne à 100 et masque le volume : on n'y détecte pas les valeurs aberrantes.
- Des pourcentages ne s'additionnent pas entre formations sanitaires de tailles différentes pour un total régional.
- La plateforme calcule la couverture avec les volumes et les dénominateurs de population (modules **Dénominateurs de couverture** et **Estimations de couverture**).
- Les modules **Évaluation** et **Ajustements de la qualité des données** ont besoin de volumes bruts.

</div>
</div>

<!--
NOTES DU PRÉSENTATEUR :
- FASTR analyse des volumes bruts de services, pas des pourcentages, des proportions ou des chiffres de couverture pré-calculés.
- C'est la règle la plus importante pour l'extraction des données.
- Les ajustements pour valeurs aberrantes et complétude ne fonctionnent que sur des volumes bruts.
- Erreur fréquente : extraire des « data elements » DHIS2 qui contiennent déjà la couverture en %.
- Toujours extraire le numérateur (volume de services) ; la plateforme s'occupe du reste.
- Si l'indicateur DHIS2 contient « taux », « % » ou « proportion », ce n'est pas le bon champ.
- Exemple concret à utiliser : visites CPN1 (volume) vs taux de couverture CPN1 (%).
-->
