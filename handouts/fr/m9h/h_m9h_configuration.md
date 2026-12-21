---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step current">Configuration</span> <span class="arrow">→</span> <span class="step">Vagues</span> <span class="arrow">→</span> <span class="step">Importation</span> <span class="arrow">→</span> <span class="step">Pondérations</span> <span class="arrow">→</span> <span class="step">Indicateurs</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Paramétrer la configuration FOSA

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Votre compte a la permission **Configurer les données**
- ☐ Vous savez combien de niveaux d'unités administratives contient votre fichier d'enquête (par exemple pays, région, district)
- ☐ Vous savez quelles colonnes d'établissement contient le fichier : type, propriété, autres

<p class="sb-label">Pourquoi c'est important</p>

La configuration détermine la façon dont les établissements sont regroupés dans tous les résultats FOSA. Le nombre de niveaux d'unités administratives ne peut être modifié que tant que la liste des établissements FOSA est vide : fixez-le donc avant la première importation.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Fixer le nombre de niveaux d'unités administratives et les colonnes d'établissement pour les enquêtes FOSA, puis repérer où se trouve la liste des établissements FOSA.

<h2 class="step-h"><span class="step-n">1</span><span>Ouvrir la configuration FOSA</span></h2>

Cliquez sur **Données** dans la navigation latérale. La page Données regroupe ses lignes en sections : **SNIS**, **Enquêtes FOSA**, **ICEH** et **Paramètres de l'instance**. Sous **Enquêtes FOSA**, cliquez sur **Configuration**.

Les enquêtes FOSA ont leur propre configuration et leur propre liste d'établissements, distinctes de celles du SNIS. Paramétrer les enquêtes FOSA ne change rien au SNIS, et l'équipe SNIS n'a pas besoin de charger les établissements FOSA.

<div class="screenshot-placeholder">
Capture d'écran : la page Données avec la section Enquêtes FOSA (Configuration, Établissements, Points temporels, Pondérations d'échantillonnage, Indicateurs, Données, Cartes GeoJSON) et leur statut (FR) → resources/screenshots/hfa_v2_fr/04_data_page_hfa_section.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Fixer les niveaux d'unités administratives</span></h2>

Le niveau 1 est le pays. Sous **Niveau maximal d'unité administrative**, choisissez le niveau le plus fin de votre fichier d'enquête : **2** pour la région seulement, **3** pour la région et le district, **4** pour un niveau de plus. Cliquez sur **Mettre à jour le niveau d'unité administrative**.

Les noms des niveaux (Région, District) sont fixés une seule fois pour toute la plateforme, sous **Paramètres de l'instance** › **Libellés des unités administratives**. Le SNIS et les enquêtes FOSA les partagent.

<h2 class="step-h"><span class="step-n">3</span><span>Choisir les colonnes d'établissement</span></h2>

Sous **Colonnes des établissements**, cochez les colonnes que contient votre fichier d'enquête :

- **Types d'établissements** : nécessaire si vous voulez des résultats ventilés par type d'établissement (hôpital, centre de santé, etc.).
- **Propriété des établissements** : public, privé, confessionnel.
- **Champ personnalisé 1** à **Champ personnalisé 5** : tout autre attribut, comme urbain ou rural. Saisissez un libellé à côté de chaque champ pour que tout le monde sache ce qu'il contient.

Cliquez sur **Mettre à jour les colonnes des établissements**.

Inutile que tout soit parfait dès maintenant. Si vous associez une colonne personnalisée pendant l'importation des données, l'importation l'active pour vous. Les types d'établissements doivent être activés ici (ou associés pendant l'importation) pour que les figures proposent une ventilation par type d'établissement ; le paquet de résultats suivant la prend alors en compte.

<div class="screenshot-placeholder">
Capture d'écran : la page Configuration des enquêtes FOSA avec Niveau maximal d'unité administrative à 3, et Types d'établissements et Propriété des établissements cochés sous Colonnes des établissements (FR) → resources/screenshots/hfa_v2_fr/05_hfa_configuration.png
</div>

<!-- TO CONFIRM: is the Facility Names checkbox also offered for HFA, and does the HFA import use it? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Savoir d'où viennent les établissements FOSA</span></h2>

Il n'y a pas de téléversement séparé des établissements pour les enquêtes FOSA. L'importation des données de chaque vague crée et met à jour les établissements FOSA à partir du fichier de données lui-même. Vous n'avez besoin ni d'un fichier d'échantillon ni d'une liste appariée à celle du SNIS.

Sous **Enquêtes FOSA**, cliquez sur **Établissements** pour voir la liste une fois une vague importée : une ligne par établissement, avec ses unités administratives et ses colonnes. **Télécharger** l'enregistre au format CSV.

<div class="screenshot-placeholder">
Capture d'écran : la page Établissements des enquêtes FOSA avec le tableau des établissements et le panneau de droite indiquant le nombre d'unités administratives et les Établissements inutilisés (FR) → resources/screenshots/hfa_v2_fr/06_hfa_facilities.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Corriger ou nettoyer les établissements</span></h2>

- **Corriger un établissement.** Cliquez sur sa ligne. Dans **Modifier l'établissement**, changez ses unités administratives ou ses colonnes et cliquez sur **Sauvegarder**. Une valeur saisie à la main n'est pas écrasée par les importations suivantes, sauf si vous en décidez autrement.
- **Retirer les établissements sans données.** Sous **Établissements inutilisés**, cliquez sur **Supprimer**. La plateforme compte les établissements qui n'ont ni données ni pondérations d'échantillonnage, puis vous demande de confirmer. Les unités administratives qui se retrouvent sans établissement sont supprimées aussi.

<div class="screenshot-placeholder">
Capture d'écran : la fenêtre Modifier l'établissement pour un établissement FOSA, avec les champs unité administrative et type d'établissement et le bouton Sauvegarder (FR) → resources/screenshots/hfa_v2_fr/07_edit_facility.png
</div>

## Point de contrôle

- La ligne **Configuration** des enquêtes FOSA affiche votre niveau d'unité administrative et vos colonnes d'établissement
- Vous savez que la liste des établissements se remplira d'elle-même à la première importation

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ce qui peut mal se passer

- **Vous devez changer le nombre de niveaux d'unités administratives après une importation.** Il est verrouillé tant qu'il existe des établissements FOSA. Supprimez les données FOSA, puis les établissements (**Supprimer les établissements** sur la page Établissements), changez le niveau et importez de nouveau. <!-- TO CONFIRM: must HFA data (and weights) be deleted before Delete facilities works on the HFA Facilities page? -->
- **Pas de ventilation par type d'établissement sur la page Explorer.** La plateforme ne sait pas encore le faire. Construisez plutôt une figure avec une ventilation par type d'établissement.

## Étape suivante

**Ajouter une vague d'enquête** : créer le point temporel auquel appartiennent vos données.
