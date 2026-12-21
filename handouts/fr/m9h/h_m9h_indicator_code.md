---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step done">Importation</span> <span class="arrow">→</span> <span class="step done">Pondérations</span> <span class="arrow">→</span> <span class="step done">Indicateurs</span> <span class="arrow">→</span> <span class="step current">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Écrire et vérifier le code des indicateurs

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Le jeu d'indicateurs est chargé (*Constituer le jeu d'indicateurs*)
- ☐ Le questionnaire est à portée de main, sur papier ou à l'écran, avec ses codes de réponse

<p class="sb-label">Pourquoi c'est important</p>

Le code d'un indicateur est une courte formule que la plateforme applique aux réponses de chaque établissement. Si la formule ne correspond pas au libellé, tous les graphiques construits dessus sont faux, et rien à l'écran ne le montrera. Savoir lire du code est une compétence dont tout analyste FOSA a besoin, même quand l'IA en écrit la plus grande partie.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Ouvrir un indicateur, lire son code en regard du questionnaire, écrire un nouvel indicateur avec un filtre, et copier du code d'une vague à l'autre.

<h2 class="step-h"><span class="step-n">1</span><span>Ouvrir l'éditeur</span></h2>

Cliquez sur n'importe quelle ligne de l'onglet **Indicateurs**. L'éditeur a trois parties.

**Colonne de gauche** : ce qu'est l'indicateur.

- **Libellé court** (facultatif, pour les graphiques chargés) et **Libellé long** (la définition complète). N'écrivez pas « % d'établissements » ni « nombre moyen de » : la plateforme ajoute elle-même ces mots.
- **Catégorie**, **Sous-catégorie**, **Catégories de service** et **Groupe de variantes** : sa place dans les listes.
- **Type** : **Booléen** (oui/non) ou **Numérique** (un nombre).
- **Agrégation** : la façon de combiner les établissements. Un indicateur oui/non avec une moyenne donne le pourcentage d'établissements. Un indicateur numérique avec une moyenne donne la moyenne par établissement ; avec une somme, le total pour l'ensemble des établissements.

**Au milieu** : un encadré par vague (point temporel), chacun avec **Code de l'indicateur** et **Code filtre**. Une vague sans code n'a pas de résultat pour cet indicateur.

**À droite** : le volet **Variables**, pour le champ de code dans lequel vous avez cliqué en dernier.

</div>
</div>

<div class="screenshot-placeholder">
Capture d'écran : éditeur d'indicateur FOSA, champs de la colonne de gauche, un encadré par point temporel avec Code de l'indicateur et Code filtre, volet Variables à droite (FR) → resources/screenshots/hfa_v2_fr/35_editor_overview.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Utiliser le volet Variables</span></h2>

Le titre indique pour quelle vague le volet s'affiche. **Dans ce code** liste les variables et les indicateurs que le champ utilise déjà : vérifiez-les avec le questionnaire. Viennent ensuite toutes les variables de cette vague, puis **Autres indicateurs**. Une seule zone de recherche filtre les deux listes. Cliquez sur une variable, un indicateur ou un opérateur pour l'insérer à l'endroit du curseur. Survolez un opérateur pour voir ce qu'il signifie.

<div class="screenshot-placeholder">
Capture d'écran : volet Variables avec Dans ce code, la liste des variables et le libellé de leur question, Autres indicateurs et la zone de recherche (FR) → resources/screenshots/hfa_v2_fr/36_variables_pane.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Lire le code : les règles</span></h2>

Une variable est une question, ou une option d'une question à choix multiples, avec un nom comme `inf_19`. L'enquête enregistre chaque réponse sous forme de nombre, le code de réponse : par exemple 1 pour oui, 2 pour non.

| Règle | Écrire | Pourquoi |
| --- | --- | --- |
| Tester directement le oui | `inf_19 == 1` | `==` veut dire « est égal à ». L'établissement compte comme oui quand son code de réponse est 1. |
| Deux codes valent oui | `fin_ch_01a IN (1, 2)` | Oui quand la réponse est 1 ou 2, par exemple « tout à fait d'accord » ou « d'accord ». |
| Ne jamais tester « n'est pas non » | pas `inf_19 != 2` | `!=` veut dire « n'est pas ». Une réponse « ne sait pas » n'est pas 2 : elle compterait comme oui. |
| Comparer avec des codes | `inf_19 == 1` | Pas `inf_19 == "yes"` : la plateforme lit les codes de réponse, pas les libellés. |
| Une option de choix multiple | `fin_01a_b == 1` | Chaque option est une variable à part : 1 si cochée, 0 sinon. |

**Les codes spéciaux** comme « ne sait pas », « refus », « sans objet » ou « autre » ne valent jamais oui. Cherchez leurs codes dans le questionnaire ; ce sont souvent des nombres négatifs comme -99. Tester directement le oui les tient à l'écart.

**Les cases vides.** Un établissement qui n'a pas répondu à une question du code est écarté de cet indicateur, sauf si le résultat est clair sans cette réponse. `a == 1 OR b == 1` vaut oui quand `a` vaut 1, même si `b` est vide.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Mettre les conditions « parmi » dans le filtre</span></h2>

Le filtre détermine quels établissements sont comptés. Utilisez-le quand le libellé dit « parmi les établissements qui… ».

**Exemple.** « Véhicule en état de marche, avec carburant et chauffeur », parmi les établissements qui ont un véhicule :

- **Code de l'indicateur** : `inf_07d == 1`
- **Code filtre** : `inf_07 == 1` (l'établissement a un véhicule)

Sans le filtre, les établissements sans véhicule comptent comme non, et le résultat répond à une autre question. Mentionnez aussi la condition dans le libellé.

Le filtre écarte aussi les réponses impossibles. « Nombre de femmes médecins » : code `hr_02a`, filtre `hr_02a <= hr_02` (les femmes médecins ne sont pas plus nombreuses que l'ensemble des médecins).

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Nombres et indicateurs composites</span></h2>

Pour un indicateur **Numérique**, le code peut faire des calculs avec `+`, `-`, `*` et `/`. Une durée demandée en années et en mois se convertit en mois : `sh_04a_y * 12 + sh_04a_m`.

Un **indicateur composite** combine d'autres indicateurs. Désignez-les par leur identifiant, affiché sous **Autres indicateurs**, comme `ind118`. Un oui compte pour 1 et un non pour 0.

- Tous les éléments présents (oui/non) : `ind118 == 1 AND ind124 == 1 AND ind130 == 1`
- Part des éléments présents (nombre, moyenne) : `(ind118 + ind124 + ind130) / 3`

Si vous partez d'indicateurs plutôt que de variables brutes, une correction apportée à un élément se répercute automatiquement dans l'indicateur composite. Un indicateur ne doit jamais faire appel à lui-même, directement ou par l'intermédiaire d'un autre indicateur.

<h2 class="step-h"><span class="step-n">6</span><span>En écrire un, l'enregistrer, le copier</span></h2>

1. Cliquez sur **Ajouter** dans l'onglet **Indicateurs**, remplissez les libellés, la catégorie, le type et l'agrégation, puis enregistrez. Cliquez sur sa ligne pour ouvrir l'éditeur.
2. Cliquez dans **Code de l'indicateur** pour la première vague. Insérez la variable depuis le volet, puis tapez `== 1`. Ajoutez un filtre si le libellé contient « parmi ».
3. Lisez le message éventuel sous le champ. Il nomme le problème, par exemple une variable qui n'existe pas dans cette vague.
4. Avec plusieurs vagues, cliquez sur **Copier vers les autres points temporels** dans l'encadré que vous avez rempli. Vérifiez ensuite chaque vague : si la question a changé, adaptez le code de cette vague ; si elle n'a pas été posée, laissez cette vague vide.
5. Cliquez sur **Sauvegarder** ou **Sauvegarder et quitter**. **Annuler** abandonne vos modifications.

Tout enregistrement remet l'indicateur à l'état **Vérification par l'IA requise** (fiche suivante). **Marquer comme vérifié** enregistre et le marque comme vérifié par vous. **Supprimer** le retire.

<div class="screenshot-placeholder">
Capture d'écran : éditeur avec le code et le filtre remplis pour la vague 1, Copier vers les autres points temporels sur l'encadré, Sauvegarder et Sauvegarder et quitter dans la barre du haut (FR) → resources/screenshots/hfa_v2_fr/37_code_filter_copy.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Questions fréquentes

**Pourquoi certains indicateurs par défaut utilisent-ils deux variables pour une seule question ?** Par exemple `chal_02_a == 1 & chal_01_a == 1`. En général, la seconde question n'est posée que si la première vaut oui : le code ne compte donc un établissement que si les deux valent oui. Quand la première question est une condition (« parmi les établissements touchés »), elle a plutôt sa place dans le filtre. <!-- TO CONFIRM (analysis team): the intent of chal_01/chal_02 pairs in the default set, and whether they should move to code + filter -->

**Comment créer des indicateurs à partir du type d'établissement ou de la région ?** Créez un indicateur oui/non par valeur, par exemple « type d'établissement : centre de santé » avec `id_fac_type == 2`. Utilisez le code du questionnaire. Pour des résultats *ventilés* par type d'établissement ou par région, vous n'avez pas besoin d'indicateurs : activez **Types d'établissements** dans la **Configuration** des enquêtes FOSA et générez un nouveau paquet de résultats. <!-- TO CONFIRM: whether one indicator per value is the standard, and whether these belong in an "ID" category -->

**Et les fonctions signal SONU ?** Un indicateur oui/non par fonction signal, dans une même famille avec le même début de libellé, par exemple « Fonction signal SONU réalisée au cours des 3 derniers mois : accouchement vaginal assisté ». Un indicateur composite peut ensuite compter les établissements qui les ont toutes réalisées. <!-- TO CONFIRM: one indicator per signal function is the standard; label wording and the 3-month period -->

**Un indicateur peut-il n'avoir aucun code dans certaines vagues ?** Oui. Cette vague n'a alors pas de valeur observée ; la fiche sur les résultats explique comment elle peut quand même apparaître.

## Ce qui peut mal se passer

- **« Variable … introuvable dans ce point temporel ».** La variable n'existe pas dans cette vague, ou son nom est différent. Cherchez-la dans le volet.
- **Un type incohérent signalé.** Un indicateur oui/non donne un nombre : vous avez oublié `== 1`.
- **Le résultat paraît trop élevé.** Cherchez un `!=` et un filtre manquant.

## Étape suivante

**Vérifier les indicateurs avec l'assistant IA** : laisser l'IA vérifier tout le jeu, puis contrôler son travail.
