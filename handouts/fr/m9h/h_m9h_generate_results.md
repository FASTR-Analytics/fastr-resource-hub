---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step done">Importation</span> <span class="arrow">→</span> <span class="step done">Pondérations</span> <span class="arrow">→</span> <span class="step done">Indicateurs</span> <span class="arrow">→</span> <span class="step done">Code</span> <span class="arrow">→</span> <span class="step done">Revue IA</span> <span class="arrow">→</span> <span class="step current">Résultats</span></div>

# Générer les résultats FOSA

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Le jeu d'indicateurs n'a aucune erreur dans la colonne **Statut**
- ☐ Ses indicateurs sont vérifiés, ou vous savez lesquels ne le sont pas
- ☐ Votre compte peut configurer les données

<p class="sb-label">Pourquoi c'est important</p>

Les indicateurs ne sont que des définitions. La plateforme calcule les résultats quand quelqu'un génère un **paquet de résultats** : un ensemble daté et enregistré de résultats, calculés à partir de toutes les données présentes à ce moment-là. Les graphiques, les présentations et Explorer lisent tous un paquet. Les paramètres choisis avant la génération déterminent si les résultats sont pondérés et comment les réponses « ne sait pas » sont comptées.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Vérifier les paramètres du module FOSA, générer un paquet avec les données FOSA, l'ouvrir, et comprendre pourquoi une vague peut manquer dans un graphique.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">1</span><span>Vérifier les paramètres du module</span></h2>

Allez dans **Résultats** et cliquez sur **Paramètres par défaut des modules**. Choisissez **Évaluation des établissements de santé** à gauche. Il y a trois paramètres :

| Paramètre | Par défaut | Ce qu'il fait |
| --- | --- | --- |
| **Utiliser les pondérations de l'échantillon pour les calculs** | Désactivé | Désactivé : chaque établissement compte autant, même si vous avez importé des pondérations. Activé : chaque établissement compte selon sa pondération. Un établissement sans pondération compte pour 1. |
| **Comment traiter les réponses « Ne sait pas » (-99) dans les indicateurs binaires** | Traiter comme manquant | Manquant : un établissement qui répond « ne sait pas » est exclu de cet indicateur oui/non. « Non » : il est compté comme un « non ». |
| **Arrêter le script si un indicateur échoue** | Désactivé | Désactivé : un indicateur dont le code échoue, par exemple parce qu'il fait appel à une variable inconnue, est ignoré et les autres sont calculés. Activé : tout le paquet échoue. |


<div class="screenshot-placeholder">
Capture d'écran : page Paramètres par défaut des modules avec Évaluation des établissements de santé sélectionné et ses trois paramètres (FR) → resources/screenshots/hfa_v2_fr/45_module_defaults_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

Si vous avez importé des pondérations d'échantillonnage, activez **Utiliser les pondérations de l'échantillon pour les calculs**. S'il reste désactivé, les résultats ne sont pas pondérés. <!-- TO CONFIRM: the setting may be removed, with weights then used whenever a round has them; update this step if so -->

Modifiez une valeur, puis cliquez sur **Appliquer** en haut à gauche. Les nouvelles valeurs s'appliquent aux paquets générés ensuite. Un paquet déjà créé garde les paramètres avec lesquels il a été calculé : ouvrez-le et regardez sous **Paramètres**.

<h2 class="step-h"><span class="step-n">2</span><span>Générer un paquet de résultats</span></h2>

1. Sur **Résultats**, cliquez sur **Générer un nouveau paquet de résultats**.
2. **Données** : cochez **Données FOSA**. Cochez aussi **Données HMIS** si le paquet doit contenir les analyses des données de routine. Cliquez sur **Suivant**.
3. **Modules** : vérifiez que **Évaluation des établissements de santé** est coché. Cliquez sur **Suivant**.
4. **Confirmer et lancer** : modifiez le **Libellé** si vous le souhaitez, par exemple « FOSA vagues 1–3, déc. 2026 ». Cliquez sur **Lancer la génération**.

La page du paquet s'ouvre avec une barre de progression. Le calcul se fait en arrière-plan : vous pouvez quitter la page. <!-- TO CONFIRM: whether an HFA-only package is the usual choice in a workshop, or a package with HMIS and HFA together -->

<div class="screenshot-placeholder">
Capture d'écran : fenêtre Générer le paquet de résultats, étape Données avec Données FOSA coché (FR) → resources/screenshots/hfa_v2_fr/46_generate_data_step.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>L'ouvrir et l'épingler</span></h2>

Quand le statut indique **Prêt**, ouvrez l'onglet **FOSA** du paquet. Les graphiques tout prêts montrent les indicateurs par vague. Cliquez sur une vignette pour la regarder de plus près.

**Épingler** fait de ce paquet le paquet principal de l'instance : les nouvelles présentations et les nouveaux rapports sont créés à partir de ce paquet, et Explorer s'ouvre dessus. N'épinglez qu'un paquet que vous avez vérifié. Demandez à votre facilitateur avant d'épingler pendant l'atelier.

Si le paquet a échoué, l'erreur s'affiche en haut. Cliquez sur **Journaux** à côté du module pour voir ce qui s'est passé, corrigez la cause et générez un nouveau paquet. Il n'y a pas de bouton pour relancer le même paquet.

<div class="screenshot-placeholder">
Capture d'écran : un paquet de résultats Prêt, onglet FOSA avec le module Évaluation des établissements de santé et ses cartes de graphiques, bouton Épingler en haut à droite (FR) → resources/screenshots/hfa_v2_fr/47_package_ready_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Comprendre pourquoi une vague manque</span></h2>

Un graphique montre les vagues 1 et 2 mais pas la vague 3. Il y a deux causes habituelles.

- **L'indicateur n'a pas de code pour cette vague.** Il n'a donc pas de valeur pour cette vague. Ouvrez l'indicateur et vérifiez la case de la vague.
- **L'indicateur a échoué et a été ignoré.** Quand **Arrêter le script si un indicateur échoue** est désactivé, un indicateur qui a une erreur dans une vague, par exemple une variable inconnue, est entièrement retiré du paquet. Vérifiez les erreurs dans la colonne **Statut** avant de générer. <!-- TO CONFIRM: whether the module log lists the indicators it skipped -->

<h2 class="step-h"><span class="step-n">5</span><span>Valeurs observées et valeurs reportées</span></h2>

Dans **Explorer**, sur l'onglet **FOSA**, certaines vues proposent un choix **Valeurs** : **Observées** ou **Avec valeurs reportées**.

- **Observées** montre seulement ce que l'enquête a mesuré. Une vague où la question n'a pas été posée reste vide.
- **Avec valeurs reportées** comble ce manque avec la valeur de la vague précédente qui a mesuré l'indicateur. Si le manque se situe avant la première vague mesurée, elle utilise la suivante. La valeur reportée est une copie, pas une nouvelle mesure.

Pensez à un registre de centre de santé où il manque la page d'un mois : vous pourriez recopier le chiffre du mois précédent pour que le tableau reste lisible, mais vous ne le présenteriez pas comme un nouveau chiffre.

Les graphiques et les tableaux ne signalent pas encore les valeurs reportées. Quand vous utilisez des valeurs reportées dans une présentation ou un rapport, indiquez-le dans la légende ou dans les notes.

<div class="screenshot-placeholder">
Capture d'écran : Explorer, onglet FOSA, Indicateurs par vague d'enquête, Valeurs sur Observées à côté de la même vue Avec valeurs reportées (FR) → resources/screenshots/hfa_v2_fr/48_explore_observed_carried.png
</div>

## Point de contrôle

Vous savez :

- Dire ce que fait chacun des trois paramètres du module FOSA, et sa valeur par défaut
- Générer un paquet avec les données FOSA et ouvrir son onglet FOSA
- Expliquer pourquoi une vague peut manquer dans un graphique
- Expliquer **Observées** et **Avec valeurs reportées** à un collègue

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ce qui peut mal se passer

- **Données FOSA est grisé.** Aucune donnée FOSA n'a encore été importée.
- **Un message rouge parle de valeurs par défaut non valides.** Corrigez d'abord ce module dans **Paramètres par défaut des modules**.
- **Les résultats ne sont pas pondérés alors que vous avez importé des pondérations.** **Utiliser les pondérations de l'échantillon pour les calculs** était désactivé. Activez-le et générez un nouveau paquet.
- **Un indicateur manque dans toutes les vagues.** Il a été ignoré à cause d'une erreur. Corrigez-le sur la page des indicateurs et générez de nouveau.

## Étape suivante

**Explorer les résultats FOSA** : lire les résultats sous forme de tableaux, de graphiques et de cartes.
