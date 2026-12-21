---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Fichiers</span> <span class="arrow">→</span> <span class="step">Configuration</span> <span class="arrow">→</span> <span class="step">Vagues</span> <span class="arrow">→</span> <span class="step">Importation</span> <span class="arrow">→</span> <span class="step">Pondérations</span> <span class="arrow">→</span> <span class="step">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Avant de commencer : préparer les fichiers d'enquête

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Le fichier de données d'une vague d'enquête, exporté d'ODK ou de votre outil d'enquête
- ☐ Le questionnaire de cette vague au format XLSForm (un fichier Excel)
- ☐ Excel ou un programme similaire pour ouvrir les deux fichiers

<p class="sb-label">Pourquoi c'est important</p>

La plateforme lit votre enquête à travers ces deux fichiers. La plupart des problèmes d'importation viennent d'un nom de colonne qui ne correspond pas au questionnaire, d'un identifiant d'établissement manquant ou d'un code de réponse que le questionnaire ne prévoit pas. Dix minutes de vérification ici évitent une importation ratée plus tard.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Vérifier que le fichier de données et le questionnaire d'une vague correspondent bien l'un à l'autre et respectent les quelques règles dont la plateforme a besoin. Rien n'est encore téléversé.

<h2 class="step-h"><span class="step-n">1</span><span>Connaître les deux fichiers</span></h2>

Chaque vague d'enquête s'importe avec deux fichiers :

- **Le fichier de données**, un CSV (un tableau enregistré en texte, avec des virgules entre les colonnes). Une ligne par établissement, une colonne par question, et une colonne avec l'**identifiant de l'établissement**, le code qui identifie chaque établissement.
- **Le questionnaire**, un XLSForm. C'est le formulaire Excel utilisé par ODK et les outils similaires, avec une feuille **survey** (les questions) et une feuille **choices** (les options de réponse et leurs libellés). La plateforme y lit les noms des questions, les libellés des questions et les libellés des réponses.

Utilisez la version du questionnaire qui correspond à la vague. Si la vague 2 a ajouté ou modifié des questions, importez la vague 2 avec le formulaire de la vague 2.

<div class="screenshot-placeholder">
Capture d'écran : un XLSForm ouvert dans Excel, feuille survey avec les colonnes type, name et label, onglet de la feuille choices visible (FR) → resources/screenshots/hfa_v2_fr/01_xlsform_survey_sheet.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Vérifier les noms des colonnes</span></h2>

La plateforme associe chaque colonne du fichier de données à une question du formulaire d'après son nom.

- **Les majuscules ne comptent pas.** `SERV_08B` dans le fichier correspond à la question `serv_08b`. Dans la plateforme, toutes les variables d'enquête sont enregistrées en minuscules.
- **Les chemins de groupe ODK sont acceptés.** Une colonne nommée `section_a/SERV_08B` est associée d'après la partie qui suit la dernière barre oblique : elle correspond donc à `serv_08b`.
- **Deux colonnes ne peuvent pas correspondre à la même question.** Si le fichier contient à la fois `serv_08b` et `SERV_08B`, l'importation s'arrête et cite les deux.
- **Deux questions ne peuvent pas différer seulement par les majuscules**, comme `Q1` et `q1`. L'importation s'arrête.

Certains noms sont réservés, car la plateforme les utilise elle-même. Une question ne peut pas s'appeler `and`, `or`, `not`, `in`, `abs`, `coalesce` ou `nullif`, être un mot réservé du langage de programmation R, comme `if`, `else`, `for`, `while` ou `function`, ni s'appeler `weight`, `time_point` ou `facility_id`. Si votre formulaire en contient un, renommez la question dans le formulaire et la colonne dans le fichier de données avant d'importer.

<!-- TO CONFIRM: are question names starting with admin_area_ or facility_ also refused at import, or only unusable in indicator code? -->

<h2 class="step-h"><span class="step-n">3</span><span>Vérifier les réponses</span></h2>

- **Les questions de texte ne sont pas utilisées.** Les réponses en texte libre, comme une case « autre, préciser », ne deviennent pas des variables. Les questions oui/non, à choix unique, à choix multiples et numériques, si.
- **Une question à choix multiples devient une variable par option.** Chaque variable vaut 1 si l'option a été cochée et 0 sinon. Pour la question `sh_03` avec les options `c` et `x`, vous obtenez `sh_03_c` et `sh_03_x`.
- **Chaque code de réponse doit figurer dans la feuille choices.** Pour une question à choix multiples, un code absent de la liste de choix du formulaire est écarté sans avertissement. Cela arrive souvent avec des options qu'un pays a ajoutées au questionnaire mais pas au formulaire.
- **Gardez les libellés de réponse en toutes lettres**, comme « Ne sait pas » ou « Sans objet ». La plateforme s'appuie sur ces libellés pour reconnaître les réponses qui ne sont pas un vrai oui ou un vrai non.

<!-- TO CONFIRM: are date, calculate and other XLSForm question types also left out, like text? -->

<div class="screenshot-placeholder">
Capture d'écran : la feuille choices d'un XLSForm, avec les colonnes list_name, name et label et une option « Ne sait pas » (FR) → resources/screenshots/hfa_v2_fr/02_xlsform_choices_sheet.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Vérifier les établissements</span></h2>

- Chaque ligne a un identifiant d'établissement. Les lignes sans identifiant sont écartées de l'importation.
- Chaque établissement apparaît une seule fois. Si un établissement a été enquêté deux fois, l'importation vous demande quelle ligne garder : vous pouvez donc laisser les deux, mais il est plus rapide de le savoir à l'avance.
- Le fichier a une colonne pour chaque niveau d'unité administrative sous le pays (par exemple région et district), avec la même orthographe sur toutes les lignes.
- Si vous voulez des résultats ventilés par type ou par statut (public, privé, confessionnel), le fichier contient une colonne pour chacun.

<div class="screenshot-placeholder">
Capture d'écran : le fichier de données ouvert dans Excel, avec les colonnes identifiant de l'établissement, région, district et type d'établissement, suivies des colonnes de questions (FR) → resources/screenshots/hfa_v2_fr/03_csv_columns.png
</div>

## Point de contrôle

Avant de téléverser, vous pouvez répondre oui à chacun de ces points :

- Le fichier de données est un CSV avec une ligne par établissement et une colonne d'identifiant d'établissement
- Le questionnaire est un XLSForm avec une feuille **survey** et une feuille **choices**, dans la version utilisée pour cette vague
- Aucune question n'utilise un nom réservé
- Aucune paire de colonnes ou de questions ne diffère seulement par les majuscules
- Chaque code de choix multiple présent dans les données figure dans la feuille choices
- Les entretiens de test et les entretiens incomplets sont soit supprimés, soit faciles à repérer grâce à une colonne (vous pourrez les écarter pendant l'importation)

## Ce qui peut mal se passer

- **Le questionnaire est un fichier Word ou un tableau Excel qui n'est pas un XLSForm.** La plateforme ne sait pas encore lire ce type de fichier. Convertissez-le d'abord en XLSForm avec une feuille **survey** et une feuille **choices**. <!-- TO CONFIRM: who helps countries convert a Word or Excel questionnaire (FASTR team contact)? -->
- **Aucune colonne ne correspond au formulaire.** L'importation s'arrête tout de suite. Vous avez probablement choisi le formulaire d'une autre enquête ou d'une autre vague.

## Étape suivante

**Paramétrer la configuration FOSA** : indiquer à la plateforme combien de niveaux d'unités administratives votre enquête utilise et quelles colonnes d'établissement elle contient.
