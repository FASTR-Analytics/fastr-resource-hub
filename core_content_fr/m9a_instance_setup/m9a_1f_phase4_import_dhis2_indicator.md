---
marp: true
theme: fastr
paginate: true
---

## Indicateurs calculés : formule et règles

<div class="columns-text-left">
<div>

Cliquez sur **Ajouter un indicateur**, choisissez **Calculé**, puis renseignez :

- **Formule** : indicateurs et chiffres de population, p. ex. `anc4 / anc1`. **Insérer un indicateur** et **Insérer une population** collent les noms.
- **Format** : nombre, pourcentage ou taux pour 10 000.
- **Direction** : **Plus élevé = meilleur** ou **Plus bas = meilleur**.
- **Cible** (facultative) et **Règle de mise en forme conditionnelle** : seuils, p. ex. 70 et 80, pour les tranches rouge, jaune et verte.

Pas de valeurs avant que le module **Utilisation des services** tourne dans un paquet de résultats.

</div>
<div>

![w:100%](../../resources/screenshots/indicateurs_v2/07_creer_calcule.png)

</div>
</div>

<!--
NOTES DU PRÉSENTATEUR :
- Les chiffres de population viennent de la page **Population** de l'instance. Autre exemple de formule : `anc1 / population_pregnancies`.
- La direction est d'abord **Non définie** ; la règle de mise en forme conditionnelle en exige une.
- Les seuils sont croissants.
- Une fois définie, la règle colore l'indicateur sur chaque tableau de bord.
-->
