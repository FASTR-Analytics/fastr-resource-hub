---
marp: true
theme: fastr
paginate: true
---

## Indicateurs calculés : formule et règles

<div class="columns-text-left">
<div>

Cliquez sur **Ajouter un indicateur**, choisissez le type **Calculé**, et renseignez :

- **Formule** : à partir des indicateurs existants et des chiffres de population, p. ex. `anc4 / anc1` ou `anc1 / population_pregnancies`. **Insérer un indicateur** et **Insérer une population** collent les bons noms.
- **Format** : nombre, pourcentage ou taux pour 10 000.
- **Direction** : **Plus élevé = meilleur** ou **Plus bas = meilleur** (d'abord **Non définie** ; la règle en exige une).
- **Cible** (facultative) et **Règle de mise en forme conditionnelle** : des seuils croissants, p. ex. 70 et 80, qui définissent les tranches rouge, jaune et verte.

Il n'a pas de valeurs tant que le module **Utilisation des services** n'a pas tourné dans un paquet de résultats. Sa règle le colore sur chaque tableau de bord.

</div>
<div>

![w:100%](../../resources/screenshots/indicateurs_v2/07_creer_calcule.png)

</div>
</div>

<!--
NOTES DU PRÉSENTATEUR :
- Les chiffres de population viennent de la page **Population** de l'instance.
-->
