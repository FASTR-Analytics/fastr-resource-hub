---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explorer</span> <span class="arrow">→</span> <span class="step done">Graphiques et tableaux</span> <span class="arrow">→</span> <span class="step current">Lire avec prudence</span></div>

# Lire les résultats FOSA avec prudence

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Vous avez un tableau FOSA ouvert, dans Explorer ou en visualisation (fiches précédentes)
- ☐ Un stylo et du papier pour la liste de contrôle à la fin

<p class="sb-label">Pourquoi c'est important</p>

Un chiffre FOSA a l'air simple : « 62 % des établissements ont une source d'eau améliorée ». Derrière, il y a des choix : quels établissements comptent, comment ils sont pondérés, et de quelle vague vient vraiment la valeur. Vérifiez-les avant de présenter un chiffre, pour que le public ne lui fasse pas dire plus que ce que l'enquête permet.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Faire sept vérifications sur un tableau FOSA, puis remplir la liste de contrôle à la fin pour le chiffre que vous comptez présenter.

<h2 class="step-h"><span class="step-n">1</span><span>Savoir ce que représente le chiffre</span></h2>

Chaque indicateur FOSA a un **type** et une **agrégation**, qui déterminent ensemble ce que signifie sa valeur :

| Type | Agrégation | La valeur est |
|---|---|---|
| Oui/non | Moyenne | % des établissements où la condition est remplie (le cas le plus courant) |
| Oui/non | Somme | Nombre d'établissements où elle est remplie |
| Nombre | Moyenne | Moyenne par établissement, par exemple le nombre moyen d'infirmiers |
| Nombre | Somme | Total sur l'ensemble des établissements |

Un indicateur oui/non ne compte que les établissements que son filtre retient. « Véhicule avec carburant et chauffeur » peut être calculé parmi les établissements qui ont un véhicule, et non parmi tous les établissements. Lisez le libellé long de l'indicateur : il doit le dire.

Pour voir le type, l'agrégation et le filtre d'un indicateur, ouvrez **Données** › **Indicateurs** sous FOSA (il faut la permission **Voir les données**), ou demandez à l'assistant IA.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Vérifier si les résultats sont pondérés</span></h2>

Les **pondérations d'échantillonnage** corrigent le fait que des établissements ont été tirés avec des chances inégales, par exemple quand les hôpitaux ont été surreprésentés dans l'échantillon. Les résultats pondérés représentent tous les établissements du pays ; les résultats non pondérés représentent les établissements enquêtés.

Les pondérations ne sont utilisées que si le paramètre du module FOSA **Utiliser les pondérations de l'échantillon pour les calculs** est activé. **Il est désactivé par défaut.** Pour vérifier un paquet, ouvrez **Résultats**, cliquez sur le paquet, choisissez l'onglet **FOSA** et le module FOSA, et lisez **Paramètres**. Le paramètre se modifie dans **Paramètres par défaut des modules** et s'applique au prochain paquet généré. <!-- TO CONFIRM: the setting may be removed soon, with weights used automatically whenever a round has them; update this step if so -->

<div class="screenshot-placeholder">
Capture d'écran : l'onglet FOSA d'un paquet de résultats avec le module FOSA choisi et Paramètres ouvert, montrant Utiliser les pondérations de l'échantillon pour les calculs (FR) → resources/screenshots/hfa_v2_fr/80_package_hfa_settings.png
</div>

Trois choses à savoir en plus :

- Quand le paramètre est activé, un établissement sans pondération compte avec une pondération de 1. Une vague sans pondérations importées n'est donc pas pondérée.
- Les totaux pondérés sont des estimations pour l'ensemble des établissements : ce ne sont donc pas des nombres entiers.
- Des pondérations conçues pour des estimations nationales ou régionales peuvent donner des résultats peu fiables pour de petites zones comme les districts.

<h2 class="step-h"><span class="step-n">3</span><span>Regarder la taille de l'échantillon</span></h2>

Activez **Afficher les tailles d'échantillon dans les en-têtes de colonnes** (sur l'onglet **Présentation**). Une colonne avec peu d'établissements, comme un seul district ou un seul type d'établissement, donne une valeur peu fiable : un ou deux établissements de plus ou de moins peuvent beaucoup la changer. Dites-le, ou montrez un niveau administratif plus élevé. <!-- TO CONFIRM: a minimum number of facilities below which the analysis team advises not to show a value (many survey programs use 25) -->

Chaque indicateur a aussi son propre nombre d'établissements : son filtre, les réponses vides et les réponses « ne sait pas » le réduisent tous. L'en-tête montre le nombre de la colonne, pas celui de chaque indicateur. <!-- TO CONFIRM: what the header n counts -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Distinguer les valeurs mesurées des valeurs reportées</span></h2>

Avec le report des valeurs, une vague où un indicateur n'a pas été mesuré affiche une copie de la vague mesurée la plus proche (la précédente, ou la suivante si le manque est au début). Ces valeurs ne sont **pas de nouvelles données** :

- Une ligne plate entre deux vagues peut simplement vouloir dire que la question n'a pas été posée entre les deux.
- L'écart entre une vague reportée et la vague d'où elle est copiée est nul par construction. Ne le présentez pas comme « stable ».
- Les tableaux et les graphiques ne signalent pas encore les valeurs reportées. Ajoutez vous-même une note de bas de page (voir *Créer un graphique ou un tableau FOSA*, étape 8).

Pour trouver les valeurs reportées, comparez dans Explorer le même tableau avec **Valeurs** sur **Observées** et sur **Avec valeurs reportées**. Toute cellule vide sous **Observées** est une valeur reportée.

<div class="screenshot-placeholder">
Capture d'écran : le même tableau d'Explorer sous Observées et sous Avec valeurs reportées, côte à côte, avec les cellules reportées entourées (FR) → resources/screenshots/hfa_v2_fr/81_observed_vs_carried.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Utiliser les taux de « ne sait pas » et de valeurs manquantes pour contrôler la qualité</span></h2>

Ouvrez **Taux de « ne sait pas » et de valeurs manquantes** dans Explorer pour les indicateurs que vous comptez montrer.

- **Ne sait pas** : généralement bien en dessous de 10 %. Un taux plus élevé signale une question à laquelle les répondants n'ont pas pu répondre de façon fiable. Par défaut, le module FOSA traite une réponse « ne sait pas » comme manquante : ces établissements sortent donc de l'indicateur.
- **Manquant** : un taux supérieur à 20 % suggère un problème dans les sauts du formulaire ou dans le travail de terrain. Si les établissements sans réponse diffèrent des autres, par exemple si les petits établissements ont plus souvent sauté la question, l'indicateur est biaisé.

Un taux appartient à l'indicateur, pas à la question : une seule question sans réponse fait monter le taux de tous les indicateurs qui l'utilisent. Une réponse « sans objet » compte actuellement comme « non », sauf si le filtre de l'indicateur exclut ces établissements. <!-- TO CONFIRM: analysis team's decision on whether "not applicable" should count as "no" or leave the facility out of the denominator -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Comparer les vagues avec précaution</span></h2>

Chaque vague est une photographie prise à un moment différent, souvent avec un échantillon d'établissements différent et parfois un questionnaire différent. Avant de dire qu'un indicateur « a augmenté » :

- Vérifiez que la question était la même dans les deux vagues : même formulation, mêmes modalités de réponse. La plateforme ne détecte pas encore les changements de questionnaire. Sur **Données** › **Indicateurs**, la colonne **Cohérent** indique quand le code d'un indicateur diffère d'une vague à l'autre, ce qui signifie souvent que la question a changé.
- Vérifiez que les établissements ont été tirés de la même façon, et que les deux vagues sont pondérées (ou toutes les deux non pondérées).
- Vérifiez qu'aucune des deux valeurs n'est reportée (étape 4).

Préférez « était de 54 % à la vague 1 et de 61 % à la vague 3 » à « a augmenté de 7 points de pourcentage », et montrez les vagues en barres séparées plutôt qu'en ligne continue.

<h2 class="step-h"><span class="step-n">7</span><span>Savoir ce que la plateforme ne peut pas encore vous dire</span></h2>

- **Pas d'intervalles de confiance ni de tests de significativité.** La plateforme ne donne qu'une estimation ponctuelle, sans marge d'erreur : elle ne peut donc pas dire si un écart entre vagues ou entre zones dépasse ce que le hasard expliquerait. La colonne de strate du fichier de pondérations est enregistrée mais pas encore utilisée. Pour tester un écart, téléchargez les données (**Télécharger** › **Données du fichier de résultats**) et demandez à votre statisticien d'enquête. D'ici là, écrivez « écart observé », pas « significatif ».
- **Pas de lien entre les établissements FOSA et ceux du SNIS.** La liste des établissements FOSA est distincte de celle du SNIS : vous ne pouvez donc pas mettre les résultats FOSA d'un établissement à côté de ses données de routine. Comparez seulement au niveau des zones, et précisez que les établissements ne sont peut-être pas les mêmes.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Avant de présenter un chiffre FOSA

Remplissez cette liste pour le chiffre que vous comptez montrer :

| Vérification | Votre réponse |
|---|---|
| Que représente la valeur : % des établissements, nombre, moyenne ou total ? | |
| Parmi quels établissements (le filtre de l'indicateur) ? | |
| Pondéré ou non pondéré ? | |
| Plus petit nombre d'établissements dans une colonne | |
| Des valeurs reportées ? Note de bas de page ajoutée ? | |
| Taux de « ne sait pas » le plus élevé / taux de valeurs manquantes le plus élevé | |
| Même question dans toutes les vagues comparées ? | |

## Point de contrôle

Vous savez :

- Dire si une valeur est un % des établissements, un nombre, une moyenne ou un total
- Vérifier si un paquet a utilisé les pondérations d'échantillonnage
- Repérer les valeurs reportées et ajouter une note de bas de page à leur sujet
- Lire les taux de « ne sait pas » et de valeurs manquantes comme un contrôle des données
- Expliquer pourquoi un écart entre vagues est dit « observé », et non « significatif »

## Étape suivante

Utilisez la liste de contrôle avec votre équipe sur les tableaux que vous comptez mettre dans un rapport. La *FAQ FOSA* répond aux questions que les analystes posent le plus souvent sur les fichiers, les vagues, les indicateurs et les résultats.
