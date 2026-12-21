---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step done">Importation</span> <span class="arrow">→</span> <span class="step done">Pondérations</span> <span class="arrow">→</span> <span class="step current">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Constituer le jeu d'indicateurs

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~30 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Au moins un point temporel (vague d'enquête) existe
- ☐ Ses données sont importées
- ☐ Votre compte peut configurer les données
- ☐ Facultatif : le fichier d'indicateurs de votre pays, en Excel

<p class="sb-label">Pourquoi c'est important</p>

Le fichier d'enquête contient des réponses, une colonne par question. Un indicateur transforme ces réponses en une mesure pour chaque établissement, comme « source d'eau améliorée disponible ». La plateforme n'affiche de résultats que pour les indicateurs de ce jeu. Un indicateur faux ou manquant donne un résultat faux ou manquant.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Ouvrir la page des indicateurs FOSA, charger un jeu de départ, lire les colonnes **Statut** et **Cohérent**, repérer les indicateurs en échec, et chercher les questions d'enquête qu'aucun indicateur n'utilise encore.

<h2 class="step-h"><span class="step-n">1</span><span>Ouvrir la page des indicateurs</span></h2>

Allez dans **Données** et, sous **Enquêtes FOSA**, cliquez sur **Indicateurs**. La page **INDICATEURS HFA** a quatre onglets :

- **Indicateurs** : la liste dans laquelle vous allez travailler.
- **Catégories** : les rubriques qui regroupent les indicateurs, comme le financement ou les ressources humaines, avec leurs sous-catégories.
- **Catégories de service** : un second regroupement par service de santé, comme la santé maternelle. Un indicateur peut appartenir à plusieurs.
- **Groupes de variantes** : des listes d'éléments qui servent à ventiler un indicateur, comme les stratégies de vaccination.

Si aucun point temporel n'existe encore, **Télécharger**, **Importer les indicateurs par défaut** et les éléments du menu **⋮** sont grisés. Ajoutez d'abord un point temporel (fiche *Ajouter une vague d'enquête*).

<div class="screenshot-placeholder">
Capture d'écran : page INDICATEURS HFA, onglet Indicateurs, liste vide avec Ajouter, Importer les indicateurs par défaut, Télécharger et le menu ⋮ (FR) → resources/screenshots/hfa_v2_fr/30_indicators_page_empty.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Charger un jeu de départ</span></h2>

On part rarement d'une liste vide. Il y a deux façons de charger des indicateurs en une fois.

- **Importer les indicateurs par défaut** charge le jeu FASTR standard, environ 475 indicateurs écrits pour le questionnaire standard. Utilisez-le quand votre enquête suit de près le questionnaire standard.
- **⋮ → Importer Excel** charge un fichier pays : un classeur Excel préparé pour votre enquête, par exemple par l'équipe d'analyse.

Les deux vous demandent de choisir **Ajouter aux existants**, qui n'ajoute que les indicateurs pas encore présents, ou **Remplacer tous les existants**, qui supprime d'abord le jeu actuel. Pour un remplacement, vous devez saisir la phrase affichée pour que le bouton **Importer** devienne actif. Cliquez d'abord sur **Télécharger** pour garder une copie du jeu actuel. Les graphiques déjà construits sur les anciens indicateurs peuvent ne plus fonctionner après un remplacement. <!-- TO CONFIRM: whether a replace with the same indicator ids keeps existing visualizations working, or always breaks them -->

Quand un fichier Excel n'a qu'une colonne de code mais que vous avez plusieurs vagues, l'importation affiche une étape sur les points temporels. Choisissez **Appliquer aux N points temporels** (N est votre nombre de vagues) pour donner le même code à toutes les vagues. Sinon, associez chaque colonne du fichier à une vague.

<div class="screenshot-placeholder">
Capture d'écran : Importer Excel, étape des points temporels avec une seule colonne de code et le choix Appliquer aux points temporels (FR) → resources/screenshots/hfa_v2_fr/31_import_excel_apply_all.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Lire les colonnes Statut et Cohérent</span></h2>

La plateforme vérifie le code de chaque indicateur par rapport aux variables d'enquête de chaque vague. Deux colonnes donnent le résultat.

**Statut** compte les vagues, par exemple « 2 prêt, 1 erreur ». Un tiret signifie que l'indicateur n'a de code dans aucune vague.

- **erreur** : le code ne peut pas être lu (une parenthèse manquante, un mot mal orthographié), ou il fait appel à une variable qui n'existe pas dans cette vague. Une variable écrite avec les mauvaises majuscules ou minuscules compte aussi comme absente.
- **type incohérent** : le résultat ne correspond pas au **Type** de l'indicateur. Un indicateur oui/non dont le code donne un nombre, ou un indicateur numérique dont le code donne oui/non.
- **prêt** : aucun problème trouvé.

**Cohérent** indique **Non** quand le code diffère d'une vague à l'autre. C'est normal si la question a changé entre les vagues ; sinon, c'est une erreur.

Cliquez sur l'icône de filtre dans l'en-tête d'une colonne pour n'afficher que les indicateurs en erreur, ou seulement ceux qui ne sont pas cohérents.

<div class="screenshot-placeholder">
Capture d'écran : onglet Indicateurs après l'import du jeu par défaut, colonne Statut avec les nombres prêt, type incohérent et erreur, et colonne Cohérent (FR) → resources/screenshots/hfa_v2_fr/32_status_consistent_columns.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Corriger ou supprimer les indicateurs qui échouent partout</span></h2>

Un indicateur en erreur dans toutes les vagues, sans aucun « prêt », échoue partout. La cause habituelle est une question que votre pays a posée autrement.

**Exemple.** Dans le questionnaire standard, la question sur la provenance des médicaments de l'établissement, `sh_03`, est une question à choix multiples. Chaque réponse devient une variable à part : `sh_03_c`, `sh_03_d`, etc. Six indicateurs par défaut les utilisent. Dans un pays où `sh_03` a été posée comme une question de texte, ces variables n'existent pas, car les réponses en texte ne sont pas reprises dans la plateforme. Les six indicateurs échouent dans toutes les vagues.

Pour chaque indicateur qui échoue partout, décidez :

- **Le corriger** si votre enquête a la même information sous un autre nom. Ouvrez-le et changez le code (fiche suivante).
- **Le supprimer** si votre enquête n'a pas cette information. Ouvrez-le et cliquez sur **Supprimer**.

La plateforme ne signale pas encore d'elle-même les indicateurs qui échouent dans toutes les vagues. Triez ou filtrez la colonne **Statut** sur les erreurs et lisez les nombres. <!-- TO CONFIRM: whether the default workbook has been corrected for sh_03 and similar text questions -->

<h2 class="step-h"><span class="step-n">5</span><span>Vérifier les variables inutilisées</span></h2>

Cliquez sur **⋮ → Vérifier les variables inutilisées**. La fenêtre liste, vague par vague, les variables d'enquête qu'aucun indicateur n'utilise. Chacune est soit une question qui mérite un indicateur, soit un élément à laisser de côté : détails de l'entretien, dates, noms, position GPS, consentement et texte « autre, préciser ».

**Ajouter** à côté d'une variable ouvre un formulaire de nouvel indicateur, avec le texte de la question déjà repris comme libellé. Choisissez sa catégorie, son type et son agrégation, puis enregistrez. Le nouvel indicateur n'a pas encore de code : cliquez sur sa ligne dans la liste et écrivez le code (fiche suivante).

<div class="screenshot-placeholder">
Capture d'écran : fenêtre Vérifier les variables inutilisées, variables regroupées par point temporel avec un bouton Ajouter sur chaque ligne (FR) → resources/screenshots/hfa_v2_fr/33_unused_variables.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Garder le jeu en ordre</span></h2>

Tant que la liste n'est triée sur aucune colonne, la liste suit l'ordre du jeu : l'ordre dans lequel l'analyse lit les indicateurs, et l'ordre dans lequel ils apparaissent dans les résultats. Un nouvel indicateur se place à la fin. Il n'y a pas de bouton pour déplacer les indicateurs. Pour changer l'ordre, demandez-le à l'assistant IA dans le chat, par exemple « regroupe les indicateurs de chaque catégorie, dans l'ordre de l'onglet Catégories ». La fiche sur la revue par l'IA en parle.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Point de contrôle

Vous savez :

- Nommer les quatre onglets de la page des indicateurs FOSA
- Dire quand utiliser **Importer les indicateurs par défaut** et quand utiliser **Importer Excel**
- Expliquer une erreur et un type incohérent dans la colonne **Statut**
- Trouver les indicateurs qui échouent dans toutes les vagues et les variables inutilisées

## Ce qui peut mal se passer

- **Les boutons d'importation sont grisés.** Aucun point temporel n'existe. Ajoutez-en un d'abord.
- **Tous les indicateurs sont en erreur.** Les noms de variables de votre fichier diffèrent de ceux du questionnaire standard. Demandez s'il existe un fichier pays avant de les corriger un par un.
- **Après une importation, une seule vague a du code.** L'étape des points temporels a associé la colonne de code à une seule vague. Importez de nouveau avec **Appliquer aux N points temporels**.

## Étape suivante

**Écrire et vérifier le code des indicateurs** : ouvrir un indicateur et lire, corriger ou écrire son code.
