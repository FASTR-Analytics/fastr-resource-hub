---
marp: true
theme: fastr
paginate: true
---

## Étape 3 : importer les données, quatre étapes

**Données → SNIS → Données → Importations**, puis **Nouvelle importation DHIS2**.

<div class="columns-text-left">
<div>

| Étape | Action |
|---|---|
| **Indicateurs** | Cochez les indicateurs |
| **Heure** | **Maintenant**, **Une fois, à une heure donnée** ou **Récurrente** |
| **Configuration** | Mois de départ, nombre de mois |
| **Vérifier et lancer** | Puis **Lancer l'importation** |

</div>
<div>

![w:100%](../../resources/screenshots/dhis2_import_v2/08_wizard_lancer.png)

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- L'assistant utilise la connexion enregistrée ; il n'y a rien à taper.
- Indicateurs : la case du haut sélectionne tout.
- Configuration fixe la plage de périodes : année et mois de départ, nombre de mois.
- Vérifier et lancer : avant de lancer, vérifiez la connexion, les indicateurs, la fenêtre et le nombre de paires (élément, mois).
- Depuis la version 1.76, l'étape de vérification interroge d'abord DHIS2 sur votre sélection. Elle avertit quand un ID pointe vers une formule DHIS2 plutôt qu'un élément de données, ou quand DHIS2 ne connaît plus l'ID.
-->
