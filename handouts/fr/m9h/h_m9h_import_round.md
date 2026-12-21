---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step current">Importation</span> <span class="arrow">→</span> <span class="step">Pondérations</span> <span class="arrow">→</span> <span class="step">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Importer une vague d'enquête

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~25 min + temps serveur</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Le fichier de données et le questionnaire sont vérifiés (voir **Préparer les fichiers d'enquête**)
- ☐ La configuration FOSA est paramétrée
- ☐ Le point temporel de la vague existe, ou vous l'ajouterez à l'étape 2
- ☐ Votre compte a la permission **Configurer les données**

<p class="sb-label">Pourquoi c'est important</p>

Cette importation charge les réponses et construit aussi la liste des établissements FOSA à partir du même fichier. Les choix que vous faites ici, comme la ligne à garder pour un doublon ou la région à laquelle appartient un établissement, se retrouvent dans tous les résultats.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Parcourir les six étapes de la fenêtre d'importation, lancer l'importation et vérifier qu'elle s'est terminée. Rien n'est enregistré avant que vous cliquiez sur **Démarrer l'importation** à la fin : vous pouvez donc fermer la fenêtre à n'importe quelle étape sans conséquence.

<h2 class="step-h"><span class="step-n">1</span><span>Téléversement</span></h2>

Cliquez sur **Données**, puis sur **Données** sous **Enquêtes FOSA**, puis sur **Importations** et **Nouvelle importation**. La fenêtre **Nouvelle importation HFA** s'ouvre.

Choisissez le **Fichier de données CSV** (**Téléverser un fichier CSV**, ou choisissez-le sous **Ou sélectionnez un fichier existant**) et le **Fichier questionnaire XLSForm**. La plateforme lit les deux en même temps ; s'ils ne correspondent pas, une erreur s'affiche ici. Cliquez sur **Suivant**.

<div class="screenshot-placeholder">
Capture d'écran : Nouvelle importation HFA, étape Téléversement, avec un fichier de données CSV et un XLSForm sélectionnés (FR) → resources/screenshots/hfa_v2_fr/11_import_upload.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Correspondances</span></h2>

- **Colonne ID établissement** : la colonne qui contient l'identifiant de l'établissement. Elle est souvent remplie pour vous ; vérifiez-la.
- **Point temporel** : la vague à laquelle appartient ce fichier, ou **Ajouter un point temporel**.
- **Filtre de lignes (facultatif)** : sert à écarter les lignes dont vous ne voulez pas, comme les entretiens de test ou les entretiens marqués incomplets. Cliquez sur **Ajouter une condition**, choisissez une colonne, **égal à** ou **différent de**, et une valeur, par exemple « consent différent de 0 ». Une ligne qui ne remplit pas l'une des conditions est écartée. Sur un fichier propre, sans lignes de test ni lignes incomplètes, aucun filtre n'est nécessaire.

<div class="screenshot-placeholder">
Capture d'écran : étape Correspondances avec la colonne d'identifiant d'établissement, un point temporel sélectionné et une condition de filtre de lignes (FR) → resources/screenshots/hfa_v2_fr/12_import_mappings.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Établissements</span></h2>

Saisissez le nom du pays pour le premier niveau d'unité administrative, puis choisissez la colonne du fichier pour chaque niveau en dessous. Associez tous les niveaux ou aucun ; pour la première importation, tous les niveaux sont nécessaires. Choisissez ensuite les colonnes du type d'établissement, de la propriété et de toute colonne personnalisée. Une colonne personnalisée qui n'est pas encore activée demande un libellé.

Une **Colonne de correction** est facultative : lorsqu'une cellule de cette colonne est remplie, sa valeur remplace celle de la colonne principale pour la ligne. Utilisez-la quand des superviseurs ont noté des régions ou des types corrigés dans une colonne à part.

Sous chaque colonne, un aperçu montre combien de valeurs différentes elle contient, combien sont vides et les plus fréquentes. Repérez les variantes d'orthographe d'un même district. Cliquez sur **Suivant**.

<div class="screenshot-placeholder">
Capture d'écran : étape Établissements avec les colonnes d'unités administratives associées, une colonne de type d'établissement avec l'aperçu de ses valeurs, et le sélecteur de colonne de correction (FR) → resources/screenshots/hfa_v2_fr/13_import_facilities.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Doublons</span></h2>

Les établissements qui ont plus d'une ligne sont listés. Choisissez la ligne à garder pour chacun, ou cliquez sur **Première ligne** ou **Dernière ligne** pour décider pour tous. S'il n'y en a aucun, l'étape l'indique. Cliquez sur **Suivant**.

<div class="screenshot-placeholder">
Capture d'écran : étape Doublons listant deux établissements avec deux lignes chacun, et les boutons Première ligne / Dernière ligne (FR) → resources/screenshots/hfa_v2_fr/14_import_duplicates.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Modifications</span></h2>

Cette étape liste ce que l'importation changerait dans la liste des établissements FOSA : les nouveaux établissements, et les établissements connus dont la région, le type ou une autre colonne diffère de la valeur du fichier. Pour chaque groupe, cliquez sur **Tout conserver** pour garder les valeurs actuelles ou sur **Tout prendre** pour prendre celles du fichier. Cliquez sur un groupe pour décider établissement par établissement. Une valeur saisie à la main, ou venant d'une vague plus récente, est conservée sauf si vous la changez.

- **Première importation :** aucun identifiant d'établissement n'est encore connu ; cochez donc **Ces établissements sont nouveaux : les ajouter**.
- **Unités touchées :** l'étape montre aussi les unités administratives qui disparaîtraient, avec les portées et les cartes qui les utilisent, et les nouvelles unités qu'ajoute le fichier.
- **Réassigner des valeurs :** cochez des valeurs comme « Autre » et choisissez la bonne pour chaque établissement. Si le fichier a une colonne « autre, préciser », par exemple une colonne avec le type écrit en toutes lettres, affichez-la à côté du tableau pour voir ce que chaque établissement a écrit.

<div class="screenshot-placeholder">
Capture d'écran : étape Modifications avec un groupe de changements de type d'établissement, Tout conserver / Tout prendre, et le tableau Réassigner des valeurs avec une colonne « autre, préciser » à côté (FR) → resources/screenshots/hfa_v2_fr/15_import_changes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Vérifier et lancer</span></h2>

Lisez le résumé : fichiers, colonne d'identifiant d'établissement, point temporel, filtres, correspondances des colonnes, nouveaux établissements et changements retenus. L'importation **remplace toutes les données existantes de ce point temporel**. Cliquez sur **Démarrer l'importation**.

<div class="screenshot-placeholder">
Capture d'écran : étape Vérifier et lancer avec le résumé et le bouton Démarrer l'importation (FR) → resources/screenshots/hfa_v2_fr/16_import_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Suivre l'importation</span></h2>

La page Importations affiche **Importation en cours** : **Préparation...** pendant que le fichier est lu et vérifié, puis **Intégration...** pendant qu'il est enregistré. **Annuler l'importation** l'arrête. Vous pouvez fermer la page ; l'importation continue sur le serveur.

Un fichier propre est enregistré automatiquement. Si certaines lignes n'avaient pas d'identifiant d'établissement, ou si de nouveaux établissements avaient des unités administratives incomplètes, un encadré **Importation à vérifier** montre ce qui a été trouvé. Cliquez sur **Intégrer malgré tout** pour enregistrer le reste, ou sur **Abandonner** pour annuler l'importation et corriger le fichier.

<div class="screenshot-placeholder">
Capture d'écran : la page Importations avec un encadré Importation à vérifier, ses résultats de préparation et les boutons Intégrer malgré tout / Abandonner (FR) → resources/screenshots/hfa_v2_fr/17_import_needs_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Vérifier le résultat</span></h2>

Les importations terminées sont listées sous **Historique**. Cliquez sur l'une d'elles pour voir le détail : lignes écartées et pourquoi, établissements nouveaux ou déjà connus, questions du formulaire sans colonne dans le fichier, et colonnes du fichier sans question.

<div class="screenshot-placeholder">
Capture d'écran : onglet Historique avec une importation FOSA terminée ouverte, montrant le détail de la préparation (FR) → resources/screenshots/hfa_v2_fr/18_import_history.png
</div>

Sur la page **Données** des enquêtes FOSA, chaque ligne de l'onglet **Données** correspond à une variable d'enquête dans une vague. Vérifiez que la vague est présente et que les variables attendues sont listées.

<div class="screenshot-placeholder">
Capture d'écran : la page Données des enquêtes FOSA, onglet Données, avec les lignes de variables d'un point temporel (FR) → resources/screenshots/hfa_v2_fr/19_hfa_data_tab.png
</div>

## Point de contrôle

- L'importation est listée comme terminée sous **Historique**
- La page **Établissements** des enquêtes FOSA liste les établissements du fichier
- L'onglet **Données** affiche les variables de la vague

## Ce qui peut mal se passer

- **Beaucoup de questions n'ont pas de colonne dans le fichier.** Le formulaire et le fichier viennent de vagues ou de versions différentes. Abandonnez et importez avec le formulaire correspondant.
- **Des indicateurs affichent de nouveau « Vérification par l'IA requise ».** Une nouvelle importation pour une vague qui a déjà du code d'indicateur renvoie ces indicateurs en vérification. C'est normal.
- **Vous avez importé le mauvais fichier.** Importez le bon dans le même point temporel ; il remplace les données de la vague. Pour retirer les données de la vague sans les remplacer, utilisez **Supprimer les données** sur la page **Données** des enquêtes FOSA.

## Étape suivante

**Ajouter les pondérations d'échantillonnage** de cette vague, si votre enquête en a.
