---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Explorer</span> <span class="arrow">→</span> <span class="step">Graphiques et tableaux</span> <span class="arrow">→</span> <span class="step">Lire avec prudence</span></div>

# Explorer les résultats FOSA

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Vous êtes connecté à la plateforme
- ☐ Un paquet de résultats avec des résultats FOSA est prêt (voir *Générer les résultats FOSA*)
- ☐ Vous avez choisi une catégorie d'indicateurs qui vous intéresse, par exemple les infrastructures ou les intrants médicaux

<p class="sb-label">Pourquoi c'est important</p>

Explorer montre tous les indicateurs FOSA déjà calculés par la plateforme, vague par vague et zone par zone, sans rien construire. Commencez par là pour voir ce que dit l'enquête, puis construisez les graphiques que vous voulez garder.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Ouvrir les résultats FOSA dans Explorer, lire une catégorie d'indicateurs d'une vague à l'autre, voir ce qu'apporte le report des valeurs, regarder les résultats par zone et sur une carte, vérifier les taux de « ne sait pas » et de valeurs manquantes, et limiter ce que vous voyez avec une portée.

<h2 class="step-h"><span class="step-n">1</span><span>Ouvrir l'onglet FOSA</span></h2>

Cliquez sur **Explorer** dans la navigation latérale, puis sur l'onglet **FOSA** en haut. Deux listes déroulantes se trouvent à droite de cette ligne :

- Le **paquet de résultats**. Le paquet épinglé, marqué « (épinglé) », est choisi à l'ouverture d'Explorer. Chaque paquet correspond à un calcul complet des analyses ; une nouvelle vague d'enquête n'apparaît qu'après la génération d'un nouveau paquet.
- La **portée**. **Toutes les données** montre tout. Une portée est un ensemble de restrictions enregistré, par exemple une seule région ou seulement certaines vagues (étape 7).

<div class="screenshot-placeholder">
Capture d'écran : Explorer avec l'onglet FOSA sélectionné, la liste des paquets de résultats sur le paquet épinglé et la liste des portées sur Toutes les données (FR) → resources/screenshots/hfa_v2_fr/60_explore_hfa_tab.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Choisir le module et la vue</span></h2>

Sur la ligne du dessous, ouvrez la liste des **modules** et choisissez **Évaluation des établissements de santé**. <!-- TO CONFIRM: module label as shown in the Explore dropdown, and whether it sits under Primary results --> Ouvrez ensuite la liste des **vues**. Le module FOSA a quatre vues :

| Vue | Ce qu'elle montre |
|---|---|
| **Indicateurs par vague d'enquête** | Une ligne par indicateur, une colonne par vague |
| **Indicateurs par zone** | Une ligne par zone, une colonne par indicateur, en tableau ou en carte |
| **Indicateurs par élément de variante** | Les indicateurs ventilés par élément, par exemple par stratégie de vaccination |
| **Taux de « ne sait pas » et de valeurs manquantes** | La fréquence des réponses « ne sait pas » ou vides derrière chaque indicateur |

<h2 class="step-h"><span class="step-n">3</span><span>Lire les indicateurs par vague d'enquête</span></h2>

Choisissez **Indicateurs par vague d'enquête**. La ligne de filtres au-dessus du tableau contient :

- une liste pour choisir la **catégorie** d'indicateurs affichée, une catégorie à la fois (tapez pour chercher) ; <!-- TO CONFIRM: the table is faceted by indicator category (not service category); check the dropdown's label on screen -->
- la case des indicateurs, qui affiche **Tous les indicateurs (N)** tant que vous n'en cochez aucun ;
- les vagues d'enquête à afficher.

Chaque cellule correspond à un indicateur dans une vague. Survolez une cellule pour voir sa ligne, sa colonne et sa valeur sous le tableau. **Chercher une colonne** va directement à une vague, et **Télécharger** enregistre le tableau dans un fichier CSV qui s'ouvre dans Excel.

<div class="screenshot-placeholder">
Capture d'écran : le tableau Indicateurs par vague d'enquête pour une catégorie, Valeurs sur Observées, indicateurs en lignes et vagues en colonnes (FR) → resources/screenshots/hfa_v2_fr/61_explore_by_round_observed.png
</div>

**Notez :** un indicateur de votre catégorie, sa valeur à la première vague et à la dernière vague.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Comparer Observées et Avec valeurs reportées</span></h2>

Le choix **Valeurs** a deux options :

- **Observées** : seulement ce que l'enquête a mesuré. Si une question n'a pas été posée lors d'une vague, ou si l'indicateur n'a pas de code pour cette vague, la cellule est vide.
- **Avec valeurs reportées** : les vagues vides sont complétées. Une vague sans valeur pour un indicateur prend la valeur de la vague précédente qui l'a mesuré. Si le manque est au début (les premières vagues), elle prend la valeur de la vague suivante qui l'a mesuré.

Passez de **Observées** à **Avec valeurs reportées** et cherchez les cellules qui étaient vides et contiennent maintenant un chiffre. Ces chiffres sont des copies, pas de nouvelles données : une valeur reportée est toujours exactement la même que celle de la vague d'où elle vient.

<div class="screenshot-placeholder">
Capture d'écran : le même tableau avec Valeurs sur Avec valeurs reportées, une vague vide sous Observées désormais remplie (FR) → resources/screenshots/hfa_v2_fr/62_explore_by_round_carried.png
</div>

Le report des valeurs ne comble qu'une vague où l'indicateur n'a aucune valeur, nulle part dans le pays. Il ne comble pas une région qui n'a simplement aucun établissement dans une vague. L'ordre des vagues qui détermine la « précédente » et la « suivante » est celui de la page **Points temporels**. <!-- TO CONFIRM: carry-forward follows the drag order on the Time points page rather than Year and Month -->

**Notez :** un indicateur qui change entre **Observées** et **Avec valeurs reportées**, et la vague d'où la valeur a été copiée.

<h2 class="step-h"><span class="step-n">5</span><span>Regarder par zone, puis sur une carte</span></h2>

Choisissez la vue **Indicateurs par zone**. Chaque ligne est maintenant une zone et chaque colonne un indicateur.

- La liste des niveaux permet de choisir les lignes : **National**, ou l'un des niveaux administratifs de votre pays (avec les noms de votre pays, comme Région ou District).
- Le filtre des vagues permet de choisir la vague affichée. <!-- TO CONFIRM: in Indicators by area, is the round chosen in the period/round filter, one round at a time? -->
- **Valeurs** fonctionne comme à l'étape 4.

Cliquez sur **Carte** pour colorer les zones selon un indicateur. Si la page indique qu'il n'y a pas de carte, aucun fichier de contours (GeoJSON) n'a été téléversé pour ce niveau dans les données FOSA ; utilisez le tableau.

<div class="screenshot-placeholder">
Capture d'écran : Indicateurs par zone en carte au premier niveau administratif, un indicateur, une vague (FR) → resources/screenshots/hfa_v2_fr/63_explore_by_area_map.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Vérifier les éléments de variante et les taux de réponse</span></h2>

**Indicateurs par élément de variante** ne montre que les indicateurs qui ont un groupe de variantes : un indicateur ventilé par élément, chaque élément ayant son propre code. Par exemple, « vaccinations de l'enfant : prestation » ventilé en stratégie fixe, stratégie mobile, et les deux. Les éléments ne s'additionnent pas forcément pour donner la valeur globale de l'indicateur : un établissement peut compter dans plusieurs éléments, ou dans aucun.

<div class="screenshot-placeholder">
Capture d'écran : Indicateurs par élément de variante, un indicateur en ligne et ses éléments de variante en colonnes (FR) → resources/screenshots/hfa_v2_fr/64_explore_variant_items.png
</div>

**Taux de « ne sait pas » et de valeurs manquantes** a un choix **Taux** à la place de **Valeurs** :

- **Ne sait pas** : la part des établissements qui ont répondu « ne sait pas » à une question utilisée par l'indicateur.
- **Manquant** : la part des établissements sans réponse enregistrée, parce que la question a été sautée ou pas remplie.

Les deux ne comptent que les établissements concernés par l'indicateur. Un taux élevé signifie que l'indicateur repose sur moins de vraies réponses qu'il n'y paraît. *Lire les résultats FOSA avec prudence* explique quoi faire de ces taux.

<div class="screenshot-placeholder">
Capture d'écran : Taux de « ne sait pas » et de valeurs manquantes avec Taux sur Ne sait pas, indicateurs en lignes et vagues en colonnes (FR) → resources/screenshots/hfa_v2_fr/65_explore_dont_know_missing.png
</div>

**Notez :** l'indicateur de votre catégorie qui a le taux de valeurs manquantes le plus élevé, à la dernière vague.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Limiter ce que vous voyez avec une portée</span></h2>

Pour n'afficher que certaines vagues, catégories ou zones, utilisez une portée. Cliquez sur **Portées** dans la navigation latérale, puis sur **Nouvelle portée**. Saisissez un **Libellé**, ouvrez l'onglet **FOSA** et réglez :

- **Géographie** : **Toutes les zones**, ou une seule zone ;
- **Limiter les points temporels** : seulement certaines vagues ;
- **Limiter les catégories** : seulement certaines catégories d'indicateurs ;
- **Limiter les catégories de service** : seulement les indicateurs liés à certains services de santé ;
- **Limiter les indicateurs**, si vous avez besoin d'une liste courte.

Chaque case « Limiter », une fois cochée, demande au moins une valeur. Cliquez sur **Enregistrer**, revenez à **Explorer** et choisissez votre portée dans la liste des portées. Les utilisateurs dont l'accès est limité à certaines portées ne peuvent pas en créer : demandez à un administrateur.

<div class="screenshot-placeholder">
Capture d'écran : la fenêtre Nouvelle portée sur l'onglet FOSA, avec Limiter les points temporels et Limiter les catégories cochés et des valeurs choisies (FR) → resources/screenshots/hfa_v2_fr/66_scope_hfa_limits.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Partager vos chiffres</span></h2>

Comparez vos trois chiffres avec ceux de votre voisin. Même paquet, même portée, même choix de **Valeurs**, mêmes chiffres ? Sinon, trouvez le réglage qui diffère.

## Point de contrôle

Vous savez :

- Ouvrir l'onglet FOSA dans Explorer et choisir le paquet, la portée, le module et la vue
- Dire ce qu'apporte **Avec valeurs reportées** et pourquoi ces valeurs ne sont pas de nouvelles données
- Afficher les indicateurs par zone, au niveau national et à un niveau administratif, en tableau et en carte
- Trouver les taux de « ne sait pas » et de valeurs manquantes d'un indicateur
- Créer une portée qui limite les vagues ou les catégories

## Ce qui peut mal se passer

- **Il n'y a pas d'onglet FOSA.** Le paquet ne contient pas de résultats FOSA. Choisissez un autre paquet, ou demandez à un administrateur d'en générer un avec les données FOSA.
- **Une vague manque.** Elle a été ajoutée après la création du paquet. Choisissez un paquet plus récent.
- **Le tableau est vide.** Les filtres ou la portée ne laissent rien. Élargissez-les, ou revenez à **Toutes les données**.
- **« Cette sélection contient trop de valeurs pour être affichée. »** Choisissez moins d'indicateurs ou moins de vagues.
- **Une vue n'est pas dans la liste.** **Indicateurs par élément de variante** n'apparaît que si certains indicateurs ont un groupe de variantes.

## Explorer ou une visualisation ?

Explorer sert à regarder : rien n'est enregistré, et aucun bouton ne permet de mettre un tableau dans une présentation ou un rapport. Pour garder ou partager un tableau FOSA, construisez-le comme une visualisation. C'est la fiche suivante, *Créer un graphique ou un tableau FOSA*.
