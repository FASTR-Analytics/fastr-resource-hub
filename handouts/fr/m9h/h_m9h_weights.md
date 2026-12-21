---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step done">Importation</span> <span class="arrow">→</span> <span class="step current">Pondérations</span> <span class="arrow">→</span> <span class="step">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Ajouter les pondérations d'échantillonnage

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Les données de la vague sont importées
- ☐ Un CSV avec une ligne par établissement : l'identifiant de l'établissement et sa pondération, et la strate si vous l'avez
- ☐ Votre compte a la permission **Configurer les données**

<p class="sb-label">Pourquoi c'est important</p>

Une pondération d'échantillonnage indique combien d'établissements du pays chaque établissement enquêté représente. Sans pondérations, une enquête qui a sur-échantillonné les hôpitaux donne des chiffres nationaux trop flatteurs. Avec elles, chaque établissement compte en proportion des établissements qu'il représente.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Téléverser les pondérations d'une vague, puis activer le paramètre qui permet aux résultats FOSA d'utiliser ces pondérations.

<h2 class="step-h"><span class="step-n">1</span><span>Préparer le fichier des pondérations</span></h2>

Un CSV avec une ligne par établissement et au moins deux colonnes : l'**identifiant de l'établissement**, écrit exactement comme dans le fichier de données de la vague, et la **pondération**. Une colonne **strate** (le groupe d'échantillonnage, par exemple région croisée avec type d'établissement) est facultative.

Si les pondérations sont déjà une colonne de votre fichier de données d'enquête, vous devez quand même les téléverser séparément : l'importation des données ne les lit pas. Vous pouvez sélectionner ici le même fichier de données et associer ses colonnes d'identifiant d'établissement et de pondération.

<!-- TO CONFIRM: does the weights import accept the full survey data file (many extra columns) as the weights CSV, and what happens if it has duplicate facility rows? -->

<div class="screenshot-placeholder">
Capture d'écran : un CSV de pondérations ouvert dans Excel avec les colonnes identifiant de l'établissement, pondération et strate (FR) → resources/screenshots/hfa_v2_fr/20_weights_csv.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Importer les pondérations</span></h2>

Cliquez sur **Données**, puis sur **Pondérations d'échantillonnage** sous **Enquêtes FOSA**.

1. Cliquez sur **Importer des pondérations**.
2. **Téléverser un CSV**, ou choisissez le fichier sous **Fichier CSV existant**. Cliquez sur **Suivant**.
3. Sous **Mapper les colonnes**, choisissez la **Colonne ID établissement** et la **Colonne de pondération**. Si vous avez des strates, cochez **Colonne de strate** et choisissez-la. Choisissez le **Point temporel** : une importation couvre une vague. Cliquez sur **Importer**.

<div class="screenshot-placeholder">
Capture d'écran : Importer des pondérations, étape Mapper les colonnes avec Colonne ID établissement, Colonne de pondération, Colonne de strate cochée et Point temporel sélectionné (FR) → resources/screenshots/hfa_v2_fr/21_weights_map_columns.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Lire le résultat</span></h2>

**Importation terminée** indique combien de pondérations ont été importées et combien ont été ignorées. Une pondération est ignorée quand son établissement ne figure pas dans la liste des établissements FOSA, généralement parce que les données de la vague n'ont pas encore été importées ou que l'identifiant de l'établissement est écrit autrement. Avec une colonne de strate, l'écran indique aussi le nombre de strates et combien de pondérations n'avaient pas de strate.

Cliquez sur **Importer un autre tour** pour charger les pondérations de la vague suivante, ou sur **Terminé**.

<div class="screenshot-placeholder">
Capture d'écran : Importation terminée avec le nombre de pondérations importées et ignorées, et les boutons Importer un autre tour / Terminé (FR) → resources/screenshots/hfa_v2_fr/22_weights_import_complete.png
</div>

<!-- TO CONFIRM: does importing weights again for the same time point replace that round's weights? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Activer les pondérations</span></h2>

Téléverser les pondérations ne suffit pas. Le module **Évaluation des établissements de santé** a un paramètre **Utiliser les pondérations de l'échantillon pour les calculs**, désactivé par défaut. Tant qu'il est désactivé, les résultats restent non pondérés, même avec des pondérations téléversées.

1. Cliquez sur **Résultats**, puis sur **Paramètres par défaut des modules**.
2. Choisissez **Évaluation des établissements de santé** à gauche.
3. Mettez **Utiliser les pondérations de l'échantillon pour les calculs** sur Oui. Cliquez sur **Appliquer**.
4. Générez un nouveau paquet de résultats. Les paquets générés avant le changement gardent le paramètre avec lequel ils ont été calculés.

Quand le paramètre est activé, un établissement sans pondération pour une vague compte avec une pondération de 1.

<!-- TO CONFIRM: a change to remove this setting (weights used automatically whenever a round has them) is planned; update this step when it ships -->

<div class="screenshot-placeholder">
Capture d'écran : Résultats › Paramètres par défaut des modules avec Évaluation des établissements de santé sélectionné et Utiliser les pondérations de l'échantillon pour les calculs sur Oui, Appliquer en haut à gauche (FR) → resources/screenshots/hfa_v2_fr/23_module_defaults_weights.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Gérer les pondérations</span></h2>

Sur la page **Pondérations d'échantillonnage**, **Télécharger** enregistre toutes les pondérations au format CSV. **Supprimer toutes les pondérations** retire les pondérations de toutes les vagues.

## Point de contrôle

- La page **Pondérations d'échantillonnage** liste les pondérations de chaque vague importée
- **Utiliser les pondérations de l'échantillon pour les calculs** est activé, et un nouveau paquet de résultats a été généré

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ce qui peut mal se passer

- **Les résultats sont toujours non pondérés.** Le paramètre est désactivé, ou le paquet a été généré avant que vous l'activiez. Vérifiez **Paramètres par défaut des modules** et générez un nouveau paquet.
- **Beaucoup de pondérations ignorées.** Importez d'abord les données de la vague, puis vérifiez que les identifiants d'établissement correspondent à ceux du fichier de données.
- **Vous avez besoin d'intervalles de confiance ou de marges d'erreur.** La strate est enregistrée mais n'est pas encore utilisée dans les calculs. La plateforme ne sait pas encore le faire : elle ne donne que des estimations ponctuelles pondérées. Calculez la précision en dehors de la plateforme si vous en avez besoin.

## Étape suivante

**Indicateurs** : charger les indicateurs FOSA qui transforment les variables d'enquête en résultats.
