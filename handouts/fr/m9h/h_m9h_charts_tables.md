---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explorer</span> <span class="arrow">→</span> <span class="step current">Graphiques et tableaux</span> <span class="arrow">→</span> <span class="step">Lire avec prudence</span></div>

# Créer un graphique ou un tableau FOSA

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Vous avez fait *Explorer les résultats FOSA*
- ☐ Vous êtes sur la page **Produits**, dans votre propre dossier
- ☐ Vous savez quelle catégorie d'indicateurs vous voulez montrer

<p class="sb-label">Pourquoi c'est important</p>

Une visualisation enregistrée garde votre tableau ou votre graphique, avec ses filtres et ses couleurs, pour que vous puissiez le réutiliser et le copier dans une présentation ou un rapport. La plupart des résultats FOSA se lisent mieux en tableau : les indicateurs sur le côté, les vagues d'enquête ou les zones en haut.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Construire un tableau d'une catégorie d'indicateurs FOSA par vague d'enquête, afficher les tailles d'échantillon, le colorer en carte de chaleur, le ventiler par type d'établissement, et ajouter une note quand des valeurs sont reportées.

<h2 class="step-h"><span class="step-n">1</span><span>Commencer une nouvelle visualisation</span></h2>

Sur la page **Produits**, cliquez sur **Nouveau**, puis sur **Nouvelle visualisation**. Gardez le paquet de résultats épinglé et **Toutes les données** (ou choisissez votre propre portée), puis cliquez sur **Suivant**.

Dans une présentation ou un rapport, les boutons d'insertion proposent **Nouvelle visualisation…**, qui ouvre les mêmes étapes à partir de **Insérer une visualisation**.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Choisir la métrique FOSA</span></h2>

La fenêtre **Insérer une visualisation** a trois étapes : **Métrique**, **Préréglages** et **Configurer**. À gauche, cliquez sur le module FOSA, **Évaluation des établissements de santé**, dans la famille FOSA. <!-- TO CONFIRM: module label as shown in the Metric step --> Ses métriques sont :

| Métrique | Ce qu'elle contient |
|---|---|
| **Indicateurs HFA**, valeurs observées uniquement | La valeur de chaque indicateur à chaque vague, telle que mesurée |
| **Indicateurs HFA**, avec valeurs reportées | La même chose, avec les vagues vides complétées à partir de la vague la plus proche où l'indicateur a été mesuré |
| **Indicateurs HFA par variante** | Les indicateurs ventilés par élément de variante, en valeurs observées uniquement ou avec valeurs reportées |
| **Taux de « Ne sait pas » HFA** | Part des établissements qui ont répondu « ne sait pas » |
| **Taux de données manquantes HFA** | Part des établissements sans réponse enregistrée |

<!-- TO CONFIRM: how the two "HFA indicators" cards (and the two "HFA indicators by variant" cards) are told apart in the Metric step: "Observed only" and "With carry-forward" on the card? -->

Cliquez sur la première vignette **Indicateurs HFA** (valeurs observées uniquement), puis sur **Suivant**.


---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="screenshot-placeholder">
Capture d'écran : la fenêtre Insérer une visualisation, étape Métrique, avec le module FOSA choisi à gauche et ses cartes de métriques (FR) → resources/screenshots/hfa_v2_fr/70_new_viz_hfa_metrics.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Choisir un préréglage</span></h2>

Un **préréglage** est une façon toute prête de représenter une métrique, prévisualisée avec vos données. Les préréglages FOSA sont :

- **Indicateurs par point temporel (par catégorie de service)** : les indicateurs en lignes, les vagues en colonnes ;
- **Indicateurs par point temporel, avec valeurs reportées (par catégorie de service)** : la même chose avec les valeurs reportées ;
- **Indicateurs par élément de variante (par catégorie)** et sa version avec valeurs reportées : les indicateurs en lignes, les éléments de variante en colonnes, un groupe de colonnes par vague.

<!-- TO CONFIRM: the presets' labels say "per service category" but they split the table by indicator category; check which one the picker above the preview shows -->

Cliquez sur **Indicateurs par point temporel (par catégorie de service)**, puis sur **Insérer**. Le tableau s'ouvre dans l'éditeur.

Les taux de « ne sait pas » et de données manquantes n'ont pas de préréglage. Pour ceux-là, cliquez sur **Personnalisé**, puis sur **Suivant**, choisissez **Tableau** et cliquez sur **Insérer**. L'indicateur et la vague sont toujours inclus.

<div class="screenshot-placeholder">
Capture d'écran : l'étape Préréglages pour Indicateurs HFA, avec l'aperçu de Indicateurs par point temporel (par catégorie de service) (FR) → resources/screenshots/hfa_v2_fr/71_new_viz_hfa_presets.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Choisir la catégorie et nommer le tableau</span></h2>

Le préréglage montre une catégorie d'indicateurs à la fois. Un sélecteur au-dessus de l'aperçu permet de choisir la catégorie ; les flèches ‹ et › passent de l'une à l'autre. Dans une présentation ou un rapport, le tableau montre la catégorie choisie ici. Pour afficher le nom de la catégorie dans le titre, tapez **REPLICANT** dans **Titre** sur l'onglet **Texte**.

Cliquez sur le titre en haut de l'éditeur pour renommer la visualisation, par exemple *FOSA infrastructures, par vague*. Les modifications sont enregistrées automatiquement.

<div class="screenshot-placeholder">
Capture d'écran : l'éditeur avec le tableau des indicateurs FOSA, le sélecteur de catégorie au-dessus de l'aperçu et l'onglet Données ouvert (FR) → resources/screenshots/hfa_v2_fr/72_hfa_table_editor.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Afficher les tailles d'échantillon</span></h2>

Sur l'onglet **Présentation**, sous **Affichage**, cochez **Afficher les tailles d'échantillon dans les en-têtes de colonnes**. Chaque en-tête de colonne affiche maintenant « (n=…) », le nombre d'établissements derrière cette colonne. Cette case n'existe que pour les indicateurs FOSA.

<!-- TO CONFIRM: what n counts: facilities in the column (unweighted), or facilities with a value for the indicator; and whether it is the weighted or unweighted count when weights are on -->

Laissez-la cochée quand vous présentez : une colonne avec peu d'établissements donne des chiffres peu fiables.

<div class="screenshot-placeholder">
Capture d'écran : le tableau FOSA avec Afficher les tailles d'échantillon dans les en-têtes de colonnes coché, n affiché sous chaque vague (FR) → resources/screenshots/hfa_v2_fr/73_hfa_sample_sizes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Le colorer en carte de chaleur</span></h2>

Une carte de chaleur est un tableau dont les cellules sont colorées selon leur valeur. Sur l'onglet **Présentation**, sous **Mise en forme conditionnelle** :

- **Seuils** : des bandes de couleur entre des seuils, par exemple rouge en dessous de 70 % et vert à partir de 80 %. Choisissez un **Préréglage** comme **Seuils 80 % / 70 %**, et une **Direction** (**Plus élevé = meilleur** ou **Plus bas = meilleur**).
- **Échelle** : un dégradé de couleurs. Choisissez une **Palette**, ou **Personnalisé** avec vos propres couleurs **Départ** et **Arrivée**.

Les préréglages FOSA s'ouvrent avec des bandes de couleur déjà activées. <!-- TO CONFIRM: the HFA presets open with the 80% / 70% threshold bands --> Pour un indicateur numérique, comme un nombre moyen d'agents, les seuils en pourcentage ne conviennent pas : utilisez **Échelle**, ou saisissez vos propres seuils. **Masquer la légende** apparaît une fois la mise en forme activée.

<div class="screenshot-placeholder">
Capture d'écran : le tableau FOSA en carte de chaleur, Mise en forme conditionnelle sur Seuils avec le préréglage Seuils 80 % / 70 % (FR) → resources/screenshots/hfa_v2_fr/74_hfa_heatmap.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Le ventiler par type d'établissement</span></h2>

Sur l'onglet **Données**, dans **Affichage (désagréger)**, cochez la case du type d'établissement et choisissez **Colonnes** (ou **Groupes de colonnes**, pour garder les vagues en colonnes). Cochez ensuite **Inclure les résultats de tous les établissements** juste en dessous et choisissez **Début** ou **Fin** : cela ajoute une colonne **Tous les établissements** avec le résultat de tous les types d'établissements ensemble. <!-- TO CONFIRM: the facility type checkbox's label, and that the roll-up box reads "Include results for all facilities" for HFA -->

La case du type d'établissement n'apparaît que si deux conditions sont remplies :

1. **Types d'établissements** est coché dans la **Configuration** FOSA, ou la colonne du type a été associée lors de l'importation, de sorte que la plateforme connaît le type de chaque établissement.
2. Un **nouveau paquet de résultats** a été généré après cela. Les paquets plus anciens ne l'ont pas.

Les deux demandent la permission **Configurer les données**. Si la case n'apparaît pas, demandez à votre administrateur.

Le libellé **Tous les établissements** ne peut pas encore être modifié. Si votre public a besoin d'un autre mot, expliquez-le dans la **Note de bas de page**.

<div class="screenshot-placeholder">
Capture d'écran : le tableau FOSA ventilé par type d'établissement, avec la colonne Tous les établissements (FR) → resources/screenshots/hfa_v2_fr/75_hfa_facility_type.png
</div>

<h2 class="step-h"><span class="step-n">8</span><span>Ajouter une note sur les valeurs reportées</span></h2>

Si vous avez utilisé une métrique avec valeurs reportées, le tableau ne signale pas encore quelles valeurs ont été reportées. Ouvrez le tableau des valeurs observées dans Explorer (ou une copie de ce tableau sur la métrique des valeurs observées) et notez les vagues qui y sont vides. Ensuite, sur l'onglet **Texte**, saisissez une **Note de bas de page**, par exemple :

> *Les valeurs de la vague 3 pour ces indicateurs reprennent celles de la vague 2 : les questions n'ont pas été posées lors de la vague 3.*

<div class="screenshot-placeholder">
Capture d'écran : l'onglet Texte avec une note de bas de page sur les valeurs reportées, et la note sous le tableau (FR) → resources/screenshots/hfa_v2_fr/76_hfa_carry_forward_footnote.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">9</span><span>Le télécharger ou le réutiliser</span></h2>

**Télécharger**, dans l'en-tête, enregistre le tableau en **Image**, en **Données du tableau (telles qu'affichées)** pour Excel, ou en **Données agrégées pour la visualisation**. Avec un sélecteur de catégorie, seule la catégorie affichée à l'écran est téléchargée.

Pour mettre le tableau dans une présentation ou un rapport, utilisez **Visualisation existante…** puis **Insérer une copie**.

## Autres formes à essayer

- **Indicateurs par zone** : dans **Affichage (désagréger)**, mettez le niveau administratif en **Rangées** et gardez une seule vague dans **Filtre (sous-ensemble)**. Passez le **Type de présentation** sur **Carte** pour obtenir la carte d'un indicateur.
- **Un indicateur au fil des vagues** : **Graphique à barres** avec les vagues en **Barres**. Les vagues sont des photographies de l'enquête, pas une série continue : des barres rendent mieux compte de la réalité qu'une ligne.
- **Taux de « ne sait pas » et de données manquantes** à côté du tableau principal, pour montrer quels indicateurs reposent sur moins de réponses.

## Point de contrôle

Vous savez :

- Commencer une visualisation sur le module FOSA et choisir un préréglage
- Changer de catégorie avec le sélecteur au-dessus de l'aperçu
- Afficher les tailles d'échantillon et colorer le tableau en carte de chaleur
- Ajouter une ventilation par type d'établissement avec une colonne **Tous les établissements**, ou dire pourquoi elle manque
- Ajouter une note de bas de page quand des valeurs sont reportées

## Ce qui peut mal se passer

- **Pas de case pour le type d'établissement.** Les types d'établissements ne sont pas activés dans la configuration FOSA, ou le paquet est antérieur à ce changement. Voir l'étape 7.
- **« Trop de points de données sélectionnés… »** Filtrez sur moins d'indicateurs, de vagues ou de zones.
- **« Un réplicant doit être sélectionné. »** Choisissez une catégorie dans le sélecteur au-dessus de l'aperçu.
- **Une vague est vide.** L'indicateur n'a pas de valeur pour cette vague. Lisez *Lire les résultats FOSA avec prudence* avant de passer aux valeurs reportées.
