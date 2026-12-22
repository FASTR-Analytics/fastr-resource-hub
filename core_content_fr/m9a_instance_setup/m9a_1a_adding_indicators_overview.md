---
marp: true
theme: fastr
paginate: true
---

## Ajouter des indicateurs : une table, quatre types

Tous les indicateurs sont dans **une seule table** : **Données → SNIS → Indicateurs**.

<div class="columns-text-left">
<div>

| Type | Source des chiffres |
|---|---|
| **Élément DHIS2** | Une importation DHIS2 |
| **Téléversé** | Un fichier CSV |
| **Somme** | Ses membres |
| **Calculé** | Une formule (`anc4 / anc1`) |

Lignes **Spécial** (`anc1`, `delivery`, `bcg`…) : à remplir, pas à recréer.

</div>
<div>

![w:100%](../../resources/screenshots/indicateurs_v2/02_liste_indicateurs.png)

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Votre instance contient déjà les indicateurs SRMNIA-N prioritaires. Elle n'a peut-être pas tous ceux dont vos rapports ont besoin.
- Élément DHIS2 : un élément de données ou un indicateur DHIS2, rempli par une importation DHIS2. Téléversé : des valeurs d'un fichier CSV, chargées sur la page Importations. Somme : d'autres indicateurs additionnés, calculée à partir de ses membres. Calculé : une formule, calculée par le module Utilisation des services à la génération du paquet.
- Les lignes Spécial sont lues par les modules par leur ID : il faut les remplir, pas les recréer.
-->
