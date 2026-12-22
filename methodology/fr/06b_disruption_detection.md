<!-- AUTO-TRANSLATED from 06b_disruption_detection.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Détection des perturbations

## Contexte et objectif

En termes simples, le module pose deux questions sur chaque formation sanitaire, chaque mois. D'abord, la formation sanitaire a-t-elle envoyé son rapport ? Ensuite, quand elle a rapporté, combien de services a-t-elle délivrés par rapport à ce qu'elle délivre habituellement à cette période de l'année ? Un total national ou de district peut baisser parce que certaines formations sanitaires n'ont pas rapporté, ou parce que celles qui ont rapporté ont délivré moins de services, et seul le second cas est une perturbation des services. Pour séparer les deux, le module compare chaque mois les chiffres rapportés aux chiffres attendus pour les mêmes formations sanitaires seulement : une formation sanitaire qui n'a pas rapporté est retirée des deux côtés. Un mois est signalé quand le chiffre rapporté est nettement en dessous ou au-dessus de l'attendu, et ce signalement invite à chercher ce qui s'est passé ce mois-là.

### Objectif du module

Le module Détection des perturbations identifie les mois où le volume d'un service de santé a été anormalement bas ou anormalement haut par rapport à ce que les formations sanitaires ayant rapporté ce mois-là délivrent habituellement. Il remplace la méthode par cartes de contrôle et régression par panel que FASTR utilisait jusqu'en 2026, décrite brièvement à la fin de cette page.

Le module ajuste un modèle bayésien en deux parties sur des données mensuelles au niveau des formations sanitaires. Une partie modélise si chaque formation sanitaire rapporte un mois donné. L'autre modélise la quantité de service qu'une formation sanitaire délivre quand elle rapporte. Séparer ces deux questions est l'idée centrale : une baisse du total national peut venir de formations sanitaires devenues silencieuses, de formations qui délivrent moins, ou des deux, et seule la seconde est une perturbation de service.

Pour chaque indicateur, mois et zone géographique, le module produit un volume observé, un volume attendu, un intervalle de crédibilité à 95 % autour de cette attente, et un signalement quand le volume observé sort de l'intervalle.

### Raison d'être de l'analyse

Les volumes de services agrégés bougent pour de nombreuses raisons : saisonnalité, tendance de long terme, ouvertures et fermetures de formations sanitaires, formations qui cessent de soumettre leurs rapports pendant quelques mois, et vrais changements dans la prestation de services. Les approches antérieures modélisaient directement la série agrégée, si bien qu'un mois où un dixième des formations sanitaires n'a pas rapporté ressemblait à un mois où chaque formation a délivré un dixième de moins.

Modéliser au niveau des formations sanitaires résout ce problème. Le volume attendu d'un mois est construit uniquement à partir des formations sanitaires qui ont effectivement rapporté ce mois-là, de sorte qu'observé et attendu sont comparés sur le même ensemble de formations sanitaires. Une lacune de rapportage ne crée pas de fausse perturbation, et une vraie baisse parmi les formations sanitaires qui rapportent n'est pas masquée par l'arrivée d'un nouveau rapporteur.

La modélisation au niveau des formations sanitaires prend aussi en charge l'hétérogénéité. Un effet aléatoire par formation sanitaire donne à chacune son propre niveau de base, si bien qu'un grand hôpital et un petit poste de santé sont chacun comparés à leur propre historique plutôt qu'à une moyenne nationale.

### Points clés

| Composante | Détails |
|-----------|---------|
| **Entrées** | Volumes ajustés au niveau des formations sanitaires, issus du module Ajustements de la qualité des données (`M2_adjusted_data.csv`)<br>SNIS brut (`hmis_ISO3.csv`), uniquement pour rattacher les niveaux administratifs aux formations sanitaires |
| **Sorties** | `M11_disruptions_analysis_admin_area_1.csv` à `_4.csv` : observé, attendu, bornes de crédibilité à 95 %, écarts de rapportage et de service, et signalements de déficit/excédent par indicateur, mois et zone<br>`M11_disruptions_analysis.csv` : observé, attendu et les deux écarts au niveau administratif le plus fin, sans bornes de crédibilité, pour que la plateforme puisse les additionner à n'importe quel niveau |
| **Objectif** | Détecter les vrais changements de prestation de services parmi les formations sanitaires qui rapportent, séparément des changements de complétude du rapportage |
| **Prérequis** | Module Ajustements de la qualité des données |
| **Méthode** | Modèle bayésien d'intensité latente en deux parties (modèle de rapportage de Bernoulli et modèle de service binomial négatif) ajusté avec INLA |

Le modèle a été développé par Mustapha Wasseja et intégré à la plateforme comme module `m011`.

---

## Flux de travail analytique

### Aperçu des étapes analytiques

Le module tourne une fois par indicateur au niveau des formations sanitaires, puis agrège les résultats à chaque niveau administratif. Aucun modèle séparé n'est ajusté par province ou district.

1. **Charger les données ajustées.** Les comptages mensuels par formation sanitaire viennent du module Ajustements de la qualité des données. Le comptage utilisé est soit le comptage non ajusté, soit le comptage ajusté pour les valeurs aberrantes. Les comptages imputés pour la complétude sont volontairement refusés : ce module modélise lui-même les lacunes de rapportage et doit donc les voir dans les données.

2. **Construire la grille formation sanitaire × mois.** Pour chaque indicateur, chaque formation sanitaire est appariée à chaque mois de la période. Une cellule est marquée comme rapportée quand une valeur est présente, et comme non rapportée sinon. Les mois antérieurs au tout premier rapport d'une formation sanitaire sont exclus par défaut, pour qu'une formation ouverte en cours de période ne soit pas comptée comme silencieuse avant d'exister.

3. **Appliquer la politique des zéros.** Certaines instances SNIS enregistrent un zéro explicite quand une formation sanitaire a rapporté une activité nulle ; d'autres remplissent automatiquement un zéro quand rien n'a été soumis. Une règle configurable décide quels zéros sont de vrais rapports et lesquels sont reclassés comme manquants.

4. **Ajuster le modèle de rapportage (partie 1).** Un modèle de Bernoulli sur la grille complète estime, pour chaque formation sanitaire et chaque mois, la probabilité qu'elle rapporte. Le modèle comprend une tendance linéaire, des termes de saisonnalité de Fourier et un effet aléatoire par formation sanitaire.

5. **Ajuster le modèle de service (partie 2).** Un modèle binomial négatif sur les seules cellules rapportées estime l'intensité latente de service pour chaque formation sanitaire et chaque mois, avec la même tendance, la même saisonnalité et le même effet formation sanitaire.

6. **Agréger aux niveaux administratifs.** Pour chaque zone et chaque mois, le volume attendu est la somme des intensités modélisées sur les formations sanitaires qui ont rapporté ce mois-là. Le volume observé est la somme de leurs valeurs rapportées. L'intervalle de crédibilité à 95 % est construit à partir des mêmes formations sanitaires.

7. **Signaler les écarts.** Un mois est signalé en déficit quand le volume observé est sous la borne inférieure de l'intervalle, et en excédent quand il est au-dessus de la borne supérieure.

8. **Décomposer l'écart.** Deux attentes supplémentaires sont calculées sur toutes les formations sanitaires, qu'elles aient rapporté ou non, pour séparer le manque par rapport à un scénario de rapportage complet en une part de rapportage et une part de service.

9. **Écrire les sorties.** Un fichier par niveau administratif, plus un fichier au niveau le plus fin avec les colonnes qui peuvent s'additionner. Tous sont réécrits après chaque indicateur, pour qu'un échec tard dans une longue exécution ne perde rien de ce qui est déjà calculé.

### Points de décision clés

**Variable de comptage**

Le défaut est le comptage ajusté pour les valeurs aberrantes. Le comptage non ajusté est disponible pour les instances où l'ajustement des valeurs aberrantes n'est pas jugé fiable. Les comptages imputés pour la complétude ne sont pas proposés parce qu'ils comblent les lacunes que le module existe pour modéliser.

**Termes de saisonnalité**

La saisonnalité est représentée par des paires de termes sinus et cosinus. Le défaut de deux paires capte un cycle annuel et un cycle semestriel. Les indicateurs à pics de campagne marqués, comme la supplémentation en vitamine A, peuvent nécessiter trois ou quatre paires.

**Politique des zéros**

Cinq réglages sont disponibles. `all` traite chaque zéro comme un vrai rapport d'activité nulle ; c'est le défaut. `none` traite chaque zéro comme manquant. `auto` garde un zéro comme réel seulement si la formation sanitaire a soumis au moins un autre indicateur ce mois-là, et `strict` exige en plus que cet autre indicateur soit supérieur à zéro, pour les systèmes qui remplissent des zéros sur tous les indicateurs à la fois. `detect` choisit entre `all`, `auto` et `strict` d'après la part et la structure des zéros dans les données.

**Formations sanitaires nouvelles et fermées**

Les mois antérieurs au premier rapport sont exclus par défaut. Une fenêtre de grâce pour fermeture présumée peut aussi être fixée : les mois de grille au-delà de N mois après le dernier rapport d'une formation sanitaire sont exclus, tandis que les N premiers mois de silence comptent toujours comme non-rapportage, pour qu'un vrai effondrement du rapportage reste visible. Désactivée par défaut, parce qu'un silence en fin de série est ambigu.

**Intervalles de crédibilité aux niveaux fins**

Par défaut, l'intervalle d'une zone est la somme des bornes d'intervalle au niveau des formations sanitaires. C'est rapide et légèrement conservateur, et cela devient approximatif au niveau district et en dessous. Les tirages a posteriori conjoints donnent des intervalles correctement calibrés à tous les niveaux, pour un temps d'exécution environ dix fois plus long et une empreinte mémoire bien plus grande.

### Résultats de l'analyse et visualisation

La plateforme propose une mesure à graphique en bande par niveau administratif, et deux mesures utilisables à tout niveau. Les libellés ci-dessous sont ceux de la plateforme.

| Mesure | Fichier de sortie | Visualisations prédéfinies |
|--------|-------------------|----------------------------|
| Détection bayésienne — observé vs attendu avec IC à 95%, National | `M11_disruptions_analysis_admin_area_1.csv` | Graphique des perturbations par indicateur |
| Même mesure, Zone administrative 2 | `M11_disruptions_analysis_admin_area_2.csv` | Graphique des perturbations par indicateur et Zone administrative 2 ; pour une Zone administrative 2 ; pour un indicateur par Zone administrative 2 |
| Même mesure, Zone administrative 3 | `M11_disruptions_analysis_admin_area_3.csv` | Graphique des perturbations par indicateur et Zone administrative 3 pour une Zone administrative 2 ; pour une Zone administrative 3 |
| Même mesure, Zone administrative 4 | `M11_disruptions_analysis_admin_area_4.csv` | Graphique des perturbations par indicateur et Zone administrative 4 pour une Zone administrative 3 ; pour une Zone administrative 4 |
| Différence entre les services observés et attendus (%) | `M11_disruptions_analysis.csv` | Tableaux « Perturbation des services » par Zone administrative 2, 3 et 4 ; cartes des perturbations par Zone administrative 2 et 3 |
| Services observés et attendus | `M11_disruptions_analysis.csv` | Aucune ; pour des tableaux et graphiques personnalisés |

Le graphique des perturbations montre le volume observé en ligne noire pleine et le volume attendu en ligne noire pointillée, sur une bande grise pour l'intervalle de crédibilité à 95 %. Là où la ligne observée dépasse la bande, la zone entre les deux est ombrée en vert ; là où elle tombe sous la bande, elle est ombrée en rouge. Pour les indicateurs où une hausse est défavorable, comme les décès, les couleurs peuvent être inversées avec l'option du graphique **Inverser rouge/vert pour excédent/déficit**, désactivée par défaut.

La différence en pourcentage est (observé − attendu) / attendu, additionnés sur les zones et les mois affichés. Ses tableaux et cartes prédéfinis portent par défaut sur le dernier trimestre et sont colorés à 5 %, 10 % et 20 % en dessous ou au-dessus de l'attendu. Ces paliers de couleur sont des seuils fixes : seul le graphique des perturbations montre si un écart sort de l'intervalle de crédibilité.

---

## Référence détaillée

### Paramètres de configuration

Les paramètres se règlent dans **Résultats → Paramètres par défaut des modules** et s'appliquent à chaque paquet de résultats généré ensuite.

| Paramètre | Options | Défaut | Rôle |
|-----------|---------|--------|------|
| `SELECTEDCOUNT` | `count_final_none`, `count_final_outliers` | `count_final_outliers` | Variable de comptage à modéliser. Les comptages imputés pour la complétude sont refusés. |
| `FOURIER_K` | entier | `2` | Nombre de paires sinus/cosinus pour la saisonnalité. Monter à 3 ou 4 pour les indicateurs de type campagne. |
| `USE_POSTERIOR_DRAWS` | oui / non | non | Tirages a posteriori conjoints (500 échantillons) pour des intervalles sous-nationaux calibrés. Plus lent et gourmand en mémoire pour les grands pays. |
| `ZEROS_REAL` | `all`, `detect`, `auto`, `strict`, `none` | `all` | Traitement des zéros explicites. |
| `EXCLUDE_PRELAUNCH` | oui / non | oui | Exclure les mois de grille antérieurs au tout premier rapport d'une formation sanitaire. |
| `POSTCLOSURE_GRACE` | entier (mois) | `0` (désactivé) | Exclure les mois de grille au-delà de N mois après le dernier rapport d'une formation sanitaire. |

### Spécifications des entrées

**`M2_adjusted_data.csv`** (du module Ajustements de la qualité des données) : une ligne par formation sanitaire, indicateur et mois, avec les colonnes de comptage ajusté. Seules les colonnes clés et la colonne de comptage choisie sont lues, car le fichier peut dépasser 80 millions de lignes.

**`hmis_ISO3.csv`** : utilisé uniquement pour retrouver les niveaux administratifs de chaque formation sanitaire. Le module détecte la colonne `admin_area_N` la plus profonde présente et produit des agrégations jusqu'à ce niveau.

### Spécifications des sorties

Les quatre fichiers par niveau partagent les mêmes colonnes, avec une ou plusieurs colonnes de zone en tête :

| Colonne | Signification |
|---------|---------------|
| `admin_area_1` … `admin_area_4` | Identifiants de zone pour le niveau du fichier |
| `indicator_common_id` | Indicateur |
| `period_id` | Mois, au format AAAAMM |
| `observed` | Somme des valeurs rapportées sur les formations sanitaires ayant rapporté ce mois-là |
| `expected` | Somme de l'intensité de service modélisée sur les mêmes formations sanitaires |
| `ppi_lwr`, `ppi_upr` | Bornes inférieure et supérieure de l'intervalle de crédibilité à 95 % de `expected` |
| `expected_full` | Somme de l'intensité modélisée sur toutes les formations sanitaires de la zone, qu'elles aient rapporté ou non |
| `expected_as` | Somme de l'intensité pondérée par la probabilité de rapporter, sur toutes les formations sanitaires |
| `gap_reporting` | `expected_full − expected_as` : manque attribuable au non-rapportage |
| `gap_service` | `expected_as − observed` : manque attribuable au changement de service |
| `flag_deficit` | 1 quand `observed < ppi_lwr` |
| `flag_surplus` | 1 quand `observed > ppi_upr` |
| `mean_p` | Probabilité moyenne modélisée de rapporter, sur les formations sanitaires de la zone |
| `n_facilities` | Nombre de formations sanitaires ayant rapporté ce mois-là |

Les niveaux qui n'existent pas dans les données du pays reçoivent un fichier vide avec les mêmes colonnes.

Un cinquième fichier, `M11_disruptions_analysis.csv`, est au niveau le plus fin des données du pays (zone administrative 4, ou zone administrative 3 en l'absence de zone administrative 4). Il ne contient que les colonnes qui peuvent s'additionner : `observed`, `expected`, `expected_full`, `expected_as`, `gap_reporting`, `gap_service` et `n_facilities`. La plateforme l'additionne à n'importe quel niveau pour les deux mesures qui ne sont pas liées à un niveau. Les bornes de crédibilité, les signalements et `mean_p` restent dans les fichiers par niveau, parce qu'ils sont calculés pour chaque niveau et ne peuvent pas être additionnés à partir d'un niveau plus fin.

### Modèle statistique

Soit $f$ l'indice des formations sanitaires et $t$ celui des mois.

**Partie 1, rapportage.** Le fait que la formation sanitaire $f$ rapporte au mois $t$ est modélisé par

$$
\text{rapporté}_{f,t} \sim \text{Bernoulli}(p_{f,t}), \qquad
\text{logit}(p_{f,t}) = \alpha + \beta\, z_t + \sum_{k=1}^{K}\left(a_k \sin\tfrac{2\pi k m_t}{12} + b_k \cos\tfrac{2\pi k m_t}{12}\right) + u_f
$$

où $z_t$ est l'indice temporel standardisé, $m_t$ le mois calendaire, $K$ le nombre de paires de Fourier, et $u_f$ un effet aléatoire indépendant par formation sanitaire.

**Partie 2, service.** Pour les cellules où un rapport existe, le comptage est modélisé par

$$
y_{f,t} \sim \text{NegBin}(\mu_{f,t}, \phi), \qquad
\log(\mu_{f,t}) = \alpha' + \beta' z_t + \sum_{k=1}^{K}\left(a'_k \sin\tfrac{2\pi k m_t}{12} + b'_k \cos\tfrac{2\pi k m_t}{12}\right) + v_f
$$

avec son propre effet aléatoire par formation sanitaire $v_f$ et un paramètre de surdispersion $\phi$. La famille binomiale négative accommode la variation supérieure à celle de Poisson, typique des comptages des formations sanitaires.

**A priori et ajustement.** Les deux effets aléatoires par formation sanitaire utilisent un a priori de complexité pénalisée sur leur précision, avec $P(\sigma > 1) = 0{,}01$. Les deux modèles sont ajustés par approximation de Laplace emboîtée intégrée (INLA), qui fournit les marginales a posteriori sans échantillonnage par chaînes de Markov et rend un modèle par formation sanitaire faisable sur des dizaines de milliers de formations sanitaires.

**Base de référence attendue et intervalle.** Pour une zone $A$ et un mois $t$, avec $R_{A,t}$ l'ensemble des formations sanitaires de $A$ ayant rapporté en $t$ :

$$
\text{attendu}_{A,t} = \sum_{f \in R_{A,t}} \tilde\mu_{f,t}
$$

où $\tilde\mu_{f,t}$ est la médiane a posteriori de $\mu_{f,t}$. L'intervalle par défaut somme les quantiles à 2,5 % et 97,5 % au niveau des formations sanitaires sur le même ensemble. Avec les tirages a posteriori conjoints, 500 échantillons de $\mu$ sont sommés dans chaque zone et chaque mois, et les quantiles à 2,5 % et 97,5 % de ces sommes sont pris à la place.

**Décomposition de l'écart.** Pour chaque cellule de la grille, y compris les mois non rapportés, une intensité prédite $\hat\mu_{f,t}$ est reconstruite à partir des effets fixes et de l'effet formation sanitaire. Alors

$$
\text{expected\_full}_{A,t} = \sum_{f \in A} \hat\mu_{f,t}, \qquad
\text{expected\_as}_{A,t} = \sum_{f \in A} \tilde p_{f,t}\,\hat\mu_{f,t}
$$

et les deux écarts en découlent comme défini dans le tableau des sorties. Les signalements sont toujours calculés par rapport à `expected`, jamais par rapport à ces scénarios contrefactuels.

### Interprétation

- Un mois avec `flag_deficit = 1` signifie que les formations sanitaires qui ont rapporté ont délivré moins que la borne inférieure du volume attendu, une fois pris en compte la tendance, la saisonnalité et les différences entre formations sanitaires. Comme l'observé et l'attendu portent sur les mêmes formations sanitaires, le signalement n'est pas dû à des formations sanitaires devenues silencieuses. C'est un signal à examiner, pas la preuve d'une baisse : l'intervalle décrit l'incertitude sur le volume attendu, pas la fourchette dans laquelle les comptages rapportés tombent normalement, si bien qu'une variation ordinaire d'un mois à l'autre peut aussi produire un signalement.
- Un mois avec `flag_surplus = 1` est le cas inverse, par exemple une campagne ou un rattrapage.
- Un mois dans la bande n'est pas signalé et ne doit pas être lu comme un signal, même si le total brut a bougé.
- Un grand `gap_reporting` à côté d'un petit `gap_service` signifie que le manque dans le total brut tient surtout à des rapports manquants : un problème de qualité des données plutôt que de service.
- `mean_p` suit la complétude du rapportage telle que le modèle la voit.

Les derniers mois de la série méritent de la prudence pour une autre raison : les rapports tardifs arrivent après l'analyse, si bien que les valeurs observées les plus récentes peuvent être révisées à la hausse dans un paquet ultérieur.

### Notes d'utilisation

- **Temps d'exécution et mémoire.** Chaque indicateur ajuste deux modèles au niveau des formations sanitaires. Sur un grand réseau, une exécution prend plusieurs heures. L'intervalle par somme marginale, par défaut, est le choix pratique pour les paquets de routine ; les tirages conjoints sont à réserver à une analyse ciblée de quelques indicateurs.
- **Robustesse.** Un indicateur qui ne converge pas ou dont les données sont dégénérées est ignoré avec un message dans le journal de génération, et l'exécution continue. Les sorties sont écrites après chaque indicateur.
- **Choisir la politique des zéros.** Regardez la part de zéros dans les données ajustées et si les mois de formation sanitaire entièrement à zéro couvrent beaucoup d'indicateurs à la fois. Si les zéros sont rares, `all` convient. Si le système remplit des zéros en bloc, utilisez `strict` ou laissez `detect` choisir.
- **Lien avec les modules de qualité des données.** Parce que le module modélise lui-même le rapportage, il doit recevoir des comptages qui contiennent encore les lacunes de rapportage. Le faire tourner sur des comptages imputés pour la complétude ferait paraître chaque mois entièrement rapporté et supprimerait l'information dont la partie 1 a besoin.

### Pour aller plus loin

- Rue, H., Martino, S. et Chopin, N. (2009). Approximate Bayesian inference for latent Gaussian models by using integrated nested Laplace approximations. *Journal of the Royal Statistical Society: Series B*, 71(2), 319–392.
- Simpson, D., Rue, H., Riebler, A., Martins, T. G. et Sørbye, S. H. (2017). Penalising model component complexity: a principled, practical approach to constructing priors. *Statistical Science*, 32(1), 1–28.

---

## Méthode antérieure (cartes de contrôle, utilisée jusqu'en 2026)

Jusqu'en 2026, FASTR détectait les perturbations par des cartes de contrôle et une régression par panel appliquées aux volumes de services additionnés par province ou par district. Cette méthode a été remplacée par le modèle bayésien décrit ci-dessus parce qu'elle modélisait le total de la zone et non chaque formation sanitaire. Les rapports manquants étaient comblés puis modélisés avec le reste, si bien qu'un mois où certaines formations sanitaires n'avaient pas rapporté pouvait ressembler à une baisse des services, et les écarts étaient jugés par rapport à des seuils fixes plutôt que par rapport à l'incertitude du modèle. Les résultats des deux méthodes ne sont pas directement comparables : les chiffres de perturbation des rapports produits avec la méthode antérieure ne doivent pas être mis côte à côte avec ceux du module Détection des perturbations. Le code de la méthode antérieure reste dans l'historique du dépôt [FASTR-Analytics/modules](https://github.com/FASTR-Analytics/modules), comme module `m003`.

| | Méthode antérieure | Méthode bayésienne |
|---|---|---|
| **Unité modélisée** | Total du district ou de la province | Chaque formation sanitaire |
| **Rapports manquants** | Comblés, puis modélisés | Modélisés comme une question à part |
| **Volume attendu** | Tendance + saison sur le total | Tendance + saison + niveau propre à chaque formation sanitaire |
| **Incertitude** | Seuils fixes | Intervalle de crédibilité à 95 % |
| **Une formation sanitaire cesse de rapporter** | Ressemble à une baisse | Retirée des deux côtés de la comparaison |

---

<!--
////////////////////////////////////////////////////////////////////
//                                                                //
//   _____ _     _____ ____  _____    ____ ___  _   _ _____ _   _ //
//  / ____| |   |_   _|  _ \| ____|  / ___/ _ \| \ | |_   _| \ | |//
//  | (___ | |     | | | | | | |__   | |  | | | |  \| | | | |  \| |//
//   \___ \| |     | | | | | |  __|  | |  | | | | . ` | | | | . ` |//
//   ____) | |___ _| |_| |_| | |____ | |__| |_| | |\  | | | | |\  |//
//  |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
//                                                                //
//            Modifier les diapositives ci-dessous                   //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m6_2e -->
<!-- _class: output -->
## Version bayésienne : deux questions par formation sanitaire

<div class="output-layout">
<div class="output-viz">

![Deux questions par formation sanitaire w:640](../resources/diagrams_fr/disruption_bayes_two_questions.svg)

</div>
<div class="output-text">

**Question 1 :** cette formation sanitaire a-t-elle rapporté ce mois-ci ? Posée pour chaque formation sanitaire et chaque mois.

**Question 2 :** quand elle rapporte, combien délivre-t-elle ? Posée seulement pour les mois avec un rapport.

**Pourquoi les séparer :** un total bas peut venir de formations sanitaires silencieuses ou de formations qui délivrent moins. Seul le second cas est une perturbation de service.

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- C'est le module Détection des perturbations de la plateforme. Il a remplacé en 2026 la méthode antérieure à cartes de contrôle.
- Le modèle travaille par formation sanitaire, mois par mois, puis additionne par province et district. Pas de modèle séparé par zone.
- La question 1 est un modèle oui/non du rapportage. La question 2 est un modèle de comptage du volume de services, ajusté seulement là où un rapport existe.
- Chaque formation sanitaire a son propre niveau de base : un hôpital et un poste de santé sont comparés chacun à leur propre historique.
- La tendance et la saison sont dans les deux questions : une baisse de saison sèche ou une hausse nationale lente n'est pas appelée perturbation.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2f -->
## Construction du volume attendu

Pour chaque zone et chaque mois, le modèle compare volume attendu et volume rapporté **des seules formations sanitaires qui ont rapporté ce mois-là**.

<div style="font-size: 0.9em;">

| | Approche antérieure | Approche bayésienne |
|---|---|---|
| **Unité modélisée** | Total du district ou de la province | Chaque formation sanitaire |
| **Rapports manquants** | Comblés, puis modélisés | Modélisés à part |
| **Volume attendu** | Tendance + saison sur le total | Tendance + saison + niveau de la formation sanitaire |
| **Incertitude** | Seuils fixes | Bande de crédibilité à 95 % |
| **Arrêt du rapportage** | Ressemble à une baisse | Retirée des deux côtés |

</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Pour chaque zone et chaque mois, le modèle additionne le volume attendu des seules formations sanitaires qui ont rapporté ce mois-là, et le compare à ce que ces mêmes formations ont réellement rapporté.
- Les rapports manquants sont modélisés comme une question à part ; le volume attendu inclut le niveau propre à chaque formation sanitaire.
- La ligne clé est la dernière. Quand une formation sanitaire cesse de rapporter, l'ancien modèle voyait une baisse du total. Le nouveau retire cette formation de l'observé et de l'attendu pour ce mois, et la comparaison reste à périmètre égal.
- « Bande de crédibilité » : la fourchette qui contient le volume attendu avec une probabilité de 95 %, compte tenu des données. Elle dit à quel point le modèle est sûr du volume attendu, pas où chaque comptage rapporté doit tomber. Un observé hors de la bande est un signal à regarder ; dedans, il n'est pas signalé.
- La bande est plus large pour les petites zones et les indicateurs à faible volume, et c'est normal : moins de données, moins de certitude.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2g -->
<!-- _class: output -->
## Lire le graphique bayésien des perturbations

<div class="output-layout">
<div class="output-viz">

![Graphique bayésien des perturbations h:300](../resources/diagrams_fr/disruption_bayes_chart.svg)

</div>
<div class="output-text">

**Ce que vous voyez :** le volume observé (ligne pleine), le volume attendu (ligne pointillée) et la bande de crédibilité à 95 % (grise).

**Ce que cela montre :** rouge là où l'observé passe sous la bande, un déficit ; vert là où il passe au-dessus, un excédent. Dans la bande, c'est la variation normale.

**Interprétation :** une plage rouge signifie que les formations sanitaires qui ont rapporté ont délivré moins que prévu. Demandez ce qui s'est passé ces mois-là : ruptures de stock, grèves, insécurité, campagne ailleurs.

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Graphique illustratif, dessiné avec les couleurs de la plateforme. Dans la plateforme : paquets de résultats → graphique des perturbations avec bande de crédibilité à 95 %, au niveau national ou par zone administrative 2, 3 ou 4.
- Un seul mois rouge mérite un regard ; plusieurs mois rouges d'affilée sont le motif sur lequel agir.
- Pour les indicateurs où une hausse est défavorable (mort-nés, décès), les couleurs ne s'inversent pas automatiquement : cochez **Inverser rouge/vert pour excédent/déficit** dans les réglages du graphique. L'option est désactivée par défaut.
- Les derniers mois peuvent changer : des rapports tardifs arrivent après la génération du paquet.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2h -->
<!-- _class: output -->
## Écart de rapportage ou écart de service ?

<div class="output-layout">
<div class="output-viz">

![Écart de rapportage vs écart de service h:300](../resources/diagrams_fr/disruption_bayes_gaps.svg)

</div>
<div class="output-text">

**Ce que vous voyez :** trois barres pour une zone et un mois : l'attendu si toutes les formations sanitaires avaient rapporté, l'attendu vu qui rapporte d'habitude, et l'observé.

**Ce que cela montre :** la première marche est **l'écart de rapportage**, des rapports manquants. La seconde est **l'écart de service**, un vrai changement de prestation.

**Interprétation :** un grand écart de rapportage est un problème de données à régler avec les formations sanitaires. Un grand écart de service est une question pour le programme.

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Ces deux écarts sont dans la sortie du module (gap_reporting, gap_service) pour chaque zone et chaque mois, à côté des valeurs observées et attendues.
- Aussi dans la sortie : mean_p, la chance moyenne de rapporter dans la zone ce mois-là. Elle suit la complétude telle que le modèle la voit.
- Ordre pratique : regardez d'abord l'écart de rapportage. S'il explique l'essentiel du manque, revenez à la qualité des données avant de demander au programme pourquoi les services ont baissé.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2i -->
## Perturbations : paramètres

Réglés dans Résultats → Paramètres par défaut des modules, pour les paquets générés ensuite.

| Paramètre | Description |
|-----------|-------------|
| **Variable de comptage** | Ajusté pour les valeurs aberrantes (défaut) ou non ajusté |
| **Termes de saisonnalité de Fourier (K)** | Défaut 2 ; 3–4 pour les campagnes |
| **Tirages a posteriori** | Défaut non ; oui est bien plus lent |
| **Traitement des zéros** | Défaut all ; aussi none, auto / strict, detect |
| **Exclure les mois avant le premier rapport** | Défaut oui |
| **Grâce de fermeture (mois)** | Défaut 0 (désactivé) |

<!--
NOTES POUR LE PRÉSENTATEUR :
- La plupart des pays tournent avec les valeurs par défaut. Les deux réglages qui méritent une discussion : la politique des zéros (votre DHIS2 remplit-il des zéros automatiquement ?) et le K de Fourier pour les indicateurs de campagne.
- Variable de comptage : non ajusté ou ajusté pour les valeurs aberrantes (défaut). Les comptages imputés pour la complétude sont refusés car le module modélise lui-même les lacunes de rapportage.
- K de Fourier : paires sinus/cosinus. Défaut 2 (annuel + semestriel) ; 3–4 pour les campagnes (vitamine A).
- Tirages a posteriori : oui = bandes de crédibilité calibrées au niveau district. Ils rendent le calcul environ dix fois plus lent et ne comptent que si les bandes au niveau district servent à décider ; pour le suivi national et provincial de routine, le défaut suffit.
- Traitement des zéros : all = tout zéro est un vrai rapport (défaut) ; none = zéros manquants ; auto / strict = zéro réel si un autre indicateur est rapporté ce mois-là ; detect = d'après les données.
- Exclure les mois avant le premier rapport d'une formation sanitaire évite de compter les nouvelles formations sanitaires comme silencieuses avant leur ouverture.
- Grâce de fermeture : les mois à plus de N mois du dernier rapport sont exclus (fermeture présumée). Sert aux systèmes où beaucoup de formations sanitaires cessent définitivement de rapporter ; sinon, laissez-la désactivée.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s2c -->
<!-- _class: output -->
## Détection des perturbations (bayésienne) : quoi regarder

<div class="output-layout">
<div class="output-viz">

![Graphique bayésien des perturbations h:300](../resources/diagrams_fr/disruption_bayes_chart.svg)

</div>
<div class="output-text">

**Ce que vous voyez :** observé (plein) vs attendu (pointillé) avec une bande grise à 95 %, pour les formations sanitaires qui ont rapporté chaque mois.

**Ce que cela montre :** rouge sous la bande, c'est un déficit parmi les formations sanitaires qui rapportent, pas des rapports manquants. Vert au-dessus, c'est un excédent.

**Interprétation :** plusieurs mois rouges d'affilée sont le motif sur lequel agir. Regardez d'abord l'écart de rapportage, puis demandez au programme ce qui s'est passé.

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Version condensée de m6_2e à m6_2h. Le modèle pose deux questions par formation sanitaire : a-t-elle rapporté, et combien a-t-elle délivré quand elle a rapporté.
- Comme l'attendu et l'observé utilisent les mêmes formations sanitaires chaque mois, une formation devenue silencieuse n'apparaît pas comme une perturbation.
- Dans la plateforme : Détection des perturbations.
-->
<!-- /SLIDE -->
