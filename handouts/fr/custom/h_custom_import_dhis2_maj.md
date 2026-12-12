---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Mise à jour des données"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Mettre à jour vos données avec les derniers mois

<p class="meta-line"><strong>Guide pas à pas</strong> · <strong>~15 min + le temps des traitements</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Vous pouvez vous connecter à votre instance FASTR
- ☐ Vous avez l'autorisation **Configurer les données**
- ☐ Vous savez jusqu'à quel mois DHIS2 est rempli

</aside>
<div class="p1-main">

## À quoi sert ce guide

Chaque mois, les structures saisissent de nouveaux rapports dans DHIS2. Ils n'arrivent dans vos graphiques FASTR que lorsque quelqu'un fait la mise à jour. Elle se fait en trois étapes :

1. **Importer** les nouveaux mois depuis DHIS2
2. **Générer un paquet de résultats**, qui recalcule les analyses
3. **Mettre à jour vos produits** : les présentations, rapports et visualisations que vous avez déjà

**L'exemple de ce guide :** les données dans FASTR s'arrêtent à **avril 2025**. DHIS2 contient maintenant les rapports jusqu'à **juin 2025**. Nous voulons ajouter mai et juin.

</div>
</div>

| Étape | Où | À quoi elle sert |
|---|---|---|
| 1. Importer | **Données** → SNIS → **Données** → **Importations** | Fait entrer les nouveaux mois dans FASTR |
| 2. Générer un paquet | **Résultats** → **Générer un nouveau paquet de résultats** | Recalcule les analyses avec les nouveaux mois |
| 3. Mettre à jour vos produits | Étiquette du paquet, en haut de chaque présentation ou rapport | Affiche les nouveaux chiffres dans vos graphiques |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">1</span><span>Importer les nouveaux mois</span></h2>

1. Cliquez sur **Données** dans le menu de gauche. Sous **SNIS**, cliquez sur la ligne **Données**.

   ![h:215](../../../resources/screenshots/update_data_v2_fr/01_data.png)

2. Repérez votre dernier mois. Chaque colonne est un mois, et un carré vert signifie qu'il y a des données. Ici, la dernière colonne est avril 2025. Cliquez ensuite sur **Importations**.

   ![h:180](../../../resources/screenshots/update_data_v2_fr/02_hmis.png)

3. Cliquez sur **Nouvelle importation DHIS2**. Une fenêtre s'ouvre avec quatre écrans : **Indicateurs**, **Heure**, **Configuration**, **Vérifier et lancer**.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

4. **Indicateurs.** Cochez la case en haut de la liste pour sélectionner tous les indicateurs. Cliquez sur **Suivant**.

   ![h:270](../../../resources/screenshots/update_data_v2_fr/05_ind_all.png)

5. **Heure.** Gardez **Maintenant**. Cliquez sur **Suivant**.

   ![h:130](../../../resources/screenshots/update_data_v2_fr/06_time.png)

6. **Configuration.** Déplacez les deux curseurs pour choisir le premier et le dernier mois. Ici : **février 2025 à juin 2025**. Cliquez sur **Suivant**.

   ![h:130](../../../resources/screenshots/update_data_v2_fr/08_config_set.png)

> **Pourquoi partir de février alors qu'il ne manque que mai et juin ?** Certaines structures saisissent leurs rapports en retard : les derniers mois changent encore dans DHIS2. Réimporter les quelques mois précédents remplace les anciens chiffres par les chiffres actuels.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

7. **Vérifier et lancer.** Contrôlez le nombre d'indicateurs et les mois (ici `202502–202506`, février à juin 2025). Cliquez sur **Démarrer l'importation**.

   ![h:290](../../../resources/screenshots/update_data_v2_fr/09_review.png)

> **Un texte rouge en haut** signifie que des indicateurs sont introuvables dans DHIS2. Ces indicateurs ne seront pas mis à jour. Le site de démonstration utilisé pour ces images affiche ce message. Si vous le voyez sur votre instance, contactez l'équipe FASTR.

8. Suivez l'importation sous **En cours**. Elle peut durer quelques minutes, ou bien plus s'il y a beaucoup de mois et d'indicateurs. À la fin, ouvrez **Historique** et vérifiez que son statut est **Terminée**.

   ![h:80](../../../resources/screenshots/update_data_v2_fr/10_imports_tabs.png)

Vous ne pouvez pas générer de paquet avec des données HMIS pendant qu'une importation est en cours.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Générer un paquet de résultats</span></h2>

Les nouveaux mois sont dans FASTR, mais les analyses n'ont pas encore été recalculées.

1. Cliquez sur **Résultats** dans le menu de gauche, puis sur **Générer un nouveau paquet de résultats**.

   ![h:210](../../../resources/screenshots/update_data_v2_fr/11_results.png)

2. **Données.** Gardez **Données HMIS** coché. Cliquez sur **Suivant**.

3. **Modules.** Tous les modules sont cochés. Gardez ceux que votre équipe utilise. Si un module a besoin d'un autre, FASTR l'ajoute. Cliquez sur **Suivant**.

   ![h:270](../../../resources/screenshots/update_data_v2_fr/13_gen_modules.png)

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

4. **Confirmer et lancer.** Donnez un nom clair au paquet, par exemple « Données juin 2025 » (20 caractères au maximum). Cliquez sur **Lancer la génération**. Vous pouvez quitter la page pendant le calcul.

   ![h:270](../../../resources/screenshots/update_data_v2_fr/14_gen_confirm.png)

5. Quand le statut est **Prêt**, ouvrez le paquet et regardez les résultats. S'ils sont corrects, cliquez sur **Épingler**, en haut à droite.

   ![h:195](../../../resources/screenshots/update_data_v2_fr/15_package.png)

> **À quoi sert Épingler.** Les nouvelles présentations et les nouveaux rapports utiliseront le paquet épinglé. Ceux qui existent déjà gardent leur ancien paquet jusqu'à l'étape 3.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Mettre à jour vos produits</span></h2>

Faites-le pour chaque présentation, rapport ou visualisation qui doit montrer les nouveaux mois.

1. Ouvrez-le. L'étiquette en haut indique le paquet utilisé. Cliquez sur cette étiquette.

2. Choisissez le nouveau paquet dans la liste **Paquet de résultats**. FASTR indique combien de visualisations sont à mettre à jour. Cliquez sur **Sauvegarder**.

   ![h:255](../../../resources/screenshots/update_data_v2_fr/19_pkg_chosen.png)

3. Dans une présentation ou un rapport, cliquez sur **Mettre à jour toutes les visualisations**.

   ![h:255](../../../resources/screenshots/update_data_v2_fr/20_deck_stale.png)

4. **Relisez le texte.** FASTR met à jour les graphiques, mais pas les phrases que vous avez tapées. Si une phrase donne un chiffre, comparez-le au nouveau graphique.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Vérifier le résultat

Ouvrez un graphique qui montre des mois. Il doit maintenant aller jusqu'à **juin 2025**.

## Si quelque chose ne va pas

| Ce que vous voyez | Pourquoi | Que faire |
|---|---|---|
| Le nouveau mois manque partout | L'importation ne le couvrait pas, ou le paquet est plus ancien que l'importation | Vérifiez **Historique** dans Importations, puis générez un nouveau paquet |
| Le nouveau mois manque dans une présentation | Elle utilise encore l'ancien paquet | Faites l'étape 3 pour cette présentation |
| Un indicateur n'a pas de nouveaux mois | Il est introuvable dans DHIS2, ou son importation a échoué | Ouvrez l'importation dans **Historique** pour voir l'erreur, puis contactez l'équipe FASTR |
| Un chiffre récent diffère de DHIS2 | Des rapports ont été saisis après votre importation | Réimportez ce mois, puis générez un nouveau paquet |

## Chaque mois

- Importer les nouveaux mois, plus les quelques mois d'avant
- Vérifier dans **Historique** que l'importation est **Terminée**
- Générer un paquet de résultats, le regarder, l'épingler
- Passer vos produits au nouveau paquet
- Relire le texte de vos présentations et rapports

**Pour gagner du temps :** sur l'écran **Heure**, **Récurrente** répète l'importation selon un calendrier, par exemple chaque mois. Les étapes 2 et 3 restent à faire à la main.
