---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step current">Vagues</span> <span class="arrow">→</span> <span class="step">Importation</span> <span class="arrow">→</span> <span class="step">Pondérations</span> <span class="arrow">→</span> <span class="step">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Ajouter une vague d'enquête

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~5 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Votre compte a la permission **Configurer les données**
- ☐ Votre équipe s'est mise d'accord sur un nom pour chaque vague, par exemple « Vague 1 » ou « Référence déc. 2024 »
- ☐ Vous savez quel mois chaque vague doit porter

<p class="sb-label">Pourquoi c'est important</p>

Dans la plateforme, une vague d'enquête s'appelle un **point temporel**. Chaque valeur importée, chaque pondération d'échantillonnage et chaque code d'indicateur appartient à un point temporel. Son nom est celui que tout le monde lira sur chaque graphique et chaque tableau.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Créer le point temporel de la vague que vous allez importer, et apprendre à renommer, réordonner ou supprimer un point temporel.

<h2 class="step-h"><span class="step-n">1</span><span>Ouvrir les points temporels</span></h2>

Cliquez sur **Données** dans la navigation latérale, puis sur **Points temporels** sous **Enquêtes FOSA**. Depuis la page **Données** des enquêtes FOSA, **Gérer les points temporels** ouvre la même liste.

La première fois, la liste est vide et vous invite à en ajouter un.

<div class="screenshot-placeholder">
Capture d'écran : la page Points temporels des enquêtes FOSA avec deux vagues, chacune avec un crayon, une corbeille et une poignée de déplacement, et le bouton Ajouter un point temporel (FR) → resources/screenshots/hfa_v2_fr/08_time_points_list.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Ajouter un point temporel</span></h2>

Cliquez sur **Ajouter un point temporel** et remplissez :

- **Libellé** : le nom de la vague tel qu'il apparaîtra dans les résultats, par exemple « Vague 2 » ou « Évaluation finale juin 2026 »
- **Année** et **Mois** : la période calendaire de la vague

Cliquez sur **Sauvegarder**.

Vous pouvez aussi le faire sans quitter l'importation : à l'étape **Correspondances** de l'importation, **Ajouter un point temporel** ouvre le même petit formulaire, et le nouveau point temporel est sélectionné pour vous.

<div class="screenshot-placeholder">
Capture d'écran : le formulaire Ajouter un point temporel avec Libellé, Année et Mois remplis, et le bouton Sauvegarder (FR) → resources/screenshots/hfa_v2_fr/09_add_time_point.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Choisir le mois d'une vague qui s'étale sur plusieurs mois</span></h2>

Un point temporel correspond à un seul mois. La collecte des données dure souvent deux ou trois mois. La plateforme ne peut pas encore enregistrer un mois de début et un mois de fin : choisissez donc un mois par vague et appliquez la même règle à toutes les vagues. Premier mois, dernier mois ou milieu de la collecte, c'est à l'équipe de choisir ; notez la règle pour l'appliquer aux vagues suivantes.

<!-- TO CONFIRM: month convention for multi-month rounds -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Renommer, réordonner ou supprimer</span></h2>

- **Renommer ou changer le mois** : cliquez sur le crayon de la ligne, faites la modification, puis **Sauvegarder**.
- **Réordonner** : faites glisser les lignes dans l'ordre où les vagues ont eu lieu.
- **Supprimer** : cliquez sur la corbeille de la ligne. Cela supprime aussi les données et les pondérations d'échantillonnage de la vague. Ne le faites que pour une vague créée par erreur.

<!-- TO CONFIRM: does the drag order (rather than Year/Month) decide which round counts as "previous" when values are carried forward, and the order on charts? -->

<div class="screenshot-placeholder">
Capture d'écran : une ligne de point temporel en train d'être déplacée à une nouvelle position dans la liste (FR) → resources/screenshots/hfa_v2_fr/10_reorder_time_points.png
</div>

## Point de contrôle

- Le point temporel de votre vague figure dans la liste, avec le libellé et le mois convenus
- Les vagues sont listées dans l'ordre où elles ont eu lieu

## Ce qui peut mal se passer

- **Vous devez réimporter une vague.** Ne supprimez pas son point temporel. Une nouvelle importation pour le même point temporel remplace les données de cette vague et conserve ses pondérations et son code d'indicateur. <!-- TO CONFIRM: sampling weights are kept when a round's data is re-imported (sources say so only for Delete data) -->
- **Un libellé contient une faute après la publication des résultats.** Corrigez-le avec le crayon. Le paquet de résultats suivant affiche le nouveau libellé.

<!-- TO CONFIRM: does a label change reach existing results packages, or only packages generated after the change? -->

## Étape suivante

**Importer une vague d'enquête** : téléverser le fichier de données et le questionnaire dans ce point temporel.
