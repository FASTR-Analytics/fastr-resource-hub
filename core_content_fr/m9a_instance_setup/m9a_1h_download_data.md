---
marp: true
theme: fastr
paginate: true
---

## Après le lancement : En cours, Historique, Registre

<div class="columns-text-left">
<div>

L'importation tourne **sur le serveur** : fermez l'onglet ou déconnectez-vous, elle continue.

- Onglet **En cours** : progression de l'importation
- Onglet **Historique** : fin, paires réussies ou en échec
- Onglet **Registre** (page Données SNIS) : par indicateur, mois avec données, dernière importation, mois en échec à relancer

Ce qui a réussi est gardé. Peu d'échecs : souvent pas de données DHIS2 ce mois-là.

</div>
<div>

![w:100%](../../resources/screenshots/dhis2_import_v2/09_resultats.png)

</div>
</div>

**Ensuite :** un administrateur génère un paquet de résultats et l'épingle, pour que les produits utilisent les nouvelles données.

<!--
NOTES POUR LE PRÉSENTATEUR :
- Vous pouvez travailler ailleurs pendant l'importation.
- Historique : quand l'importation s'est terminée et combien de paires ont réussi ou échoué.
- Une importation garde tout ce qui a réussi ; rien n'est annulé. Beaucoup d'échecs pointent vers le mappage des indicateurs.
- Le Registre permet de relancer seulement les mois en échec.
- Les importations changent l'instance ; les produits lisent des paquets.
-->
