---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Fichiers</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Vagues</span> <span class="arrow">→</span> <span class="step done">Importation</span> <span class="arrow">→</span> <span class="step done">Pondérations</span> <span class="arrow">→</span> <span class="step done">Indicateurs</span> <span class="arrow">→</span> <span class="step done">Code</span> <span class="arrow">→</span> <span class="step current">Revue IA</span> <span class="arrow">→</span> <span class="step">Résultats</span></div>

# Vérifier les indicateurs avec l'assistant IA

<p class="meta-line"><strong>Activité</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Le jeu d'indicateurs est chargé et vous savez lire le code (*Écrire et vérifier le code des indicateurs*)
- ☐ Le questionnaire est à portée de main
- ☐ Une personne par table pilote l'IA ; les autres vérifient

<p class="sb-label">Pourquoi c'est important</p>

Un jeu complet compte des centaines d'indicateurs. L'assistant IA peut tous les comparer à l'enquête en une seule fois et corriger la plupart des problèmes. Il ne connaît pas votre pays. Chaque indicateur doit encore être relu par une personne, qui regarde ce que l'IA a fait et le marque comme vérifié.

</aside>
<div class="p1-main">

## Ce que vous allez faire

Lire la colonne **Vérification**, demander à l'IA de vérifier le jeu, puis passer ses modifications en revue une par une et marquer chaque indicateur comme vérifié.

<h2 class="step-h"><span class="step-n">1</span><span>Lire la colonne Vérification</span></h2>

Chaque indicateur passe par trois états :

1. **Vérification par l'IA requise** : personne ne l'a encore vérifié, ou il a changé depuis.
2. **Vérification humaine requise** : l'IA l'a vérifié. Elle indique aussi le niveau d'attention nécessaire : **à examiner de près** ou **vérification rapide**.
3. **Vérifié** : une personne l'a vérifié.

Un indicateur revient à **Vérification par l'IA requise** quand quelqu'un y enregistre une modification avec **Sauvegarder** ou **Sauvegarder et quitter**, quand une nouvelle importation remplace une vague pour laquelle il a du code, ou quand une catégorie, une catégorie de service ou un élément de variante qu'il utilise est supprimé.

**Fonctionnement de la vérification**, dans la barre du haut, ouvre une courte explication de ces états.

<div class="screenshot-placeholder">
Capture d'écran : onglet Indicateurs avec l'encadré au-dessus du tableau (nombre d'indicateurs à vérifier par l'IA et par une personne, Demander à l'IA de vérifier, Vérifier les modifications de l'IA) et la colonne Vérification (FR) → resources/screenshots/hfa_v2_fr/40_verification_box_column.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Demander à l'IA de vérifier</span></h2>

Tant qu'un indicateur n'est pas vérifié, un encadré au-dessus du tableau indique combien attendent la vérification par l'IA et combien attendent une vérification humaine. Cliquez sur **Demander à l'IA de vérifier**. L'assistant IA s'ouvre dans une nouvelle conversation et parcourt seul tout le jeu :

- il compare à l'enquête chaque indicateur qui attend la vérification par l'IA, puis le corrige ou le marque comme correct ;
- il ajoute des indicateurs pour les questions de l'enquête qu'aucun indicateur n'utilise encore ;
- il met le jeu en ordre, catégorie par catégorie ;
- après chaque étape de travail, il dit en une ou deux lignes ce qu'il a modifié.

Il ne vous pose que les questions auxquelles l'enquête ne répond pas, et il demande toujours avant de supprimer quoi que ce soit. Lisez la question et répondez d'après ce que vous savez de l'enquête de votre pays. Si vous ne savez pas, dites-le : l'indicateur reste en attente pour qu'une personne décide.

Un grand jeu prend du temps. Si l'IA s'arrête avant d'avoir fini, tapez « continue » dans la conversation, ou cliquez de nouveau sur **Demander à l'IA de vérifier**. Elle reprend là où elle s'était arrêtée.

Vous pouvez aussi lui demander directement dans la conversation, par exemple de renommer une catégorie ou de changer l'ordre du jeu.

<div class="screenshot-placeholder">
Capture d'écran : panneau de l'assistant IA pendant la vérification, avec un court résumé de ce qu'il a modifié et une question à l'utilisateur (FR) → resources/screenshots/hfa_v2_fr/41_ai_verifying.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Passer en revue les modifications de l'IA</span></h2>

Cliquez sur **Vérifier les modifications de l'IA**. L'éditeur s'ouvre sur le premier indicateur qui attend une vérification humaine, dans l'ordre du jeu. La barre du haut indique où vous en êtes, par exemple « 3 sur 48 », avec **Précédent** et **Suivant**.

L'encadré en haut de la colonne de gauche affiche l'état et la note de l'IA : ce qu'elle a modifié et ce qu'il faut regarder, ou pourquoi elle a laissé l'indicateur tel quel. Quand l'IA a modifié l'indicateur, **Afficher les modifications** montre l'indicateur avant ses modifications à gauche et après à droite, avec les différences surlignées. Pour un indicateur créé par l'IA, la partie gauche est vide. **Fermer** ramène à l'éditeur.

Pour chaque indicateur :

1. Lisez la note, puis **Afficher les modifications** s'il y en a.
2. Relisez les libellés et le code en regard du questionnaire.
3. S'il est juste, cliquez sur **Marquer comme vérifié**. L'indicateur suivant s'ouvre.
4. S'il est faux, corrigez-le et cliquez sur **Marquer comme vérifié**. Votre modification est enregistrée et l'indicateur compte comme vérifié.
5. S'il ne devrait pas exister, cliquez sur **Supprimer**. L'indicateur suivant s'ouvre.

**Précédent** et **Suivant** sont grisés tant que vous avez des modifications non enregistrées. Enregistrez, annulez ou marquez d'abord l'indicateur comme vérifié.

<div class="screenshot-placeholder">
Capture d'écran : éditeur en mode revue, barre du haut avec « 3 sur 48 », Précédent, Suivant et Marquer comme vérifié ; encadré de vérification avec la note de l'IA et Afficher les modifications (FR) → resources/screenshots/hfa_v2_fr/42_verify_ai_edits.png
</div>

<div class="screenshot-placeholder">
Capture d'écran : fenêtre Afficher les modifications, avant à gauche et après à droite, modifications surlignées (FR) → resources/screenshots/hfa_v2_fr/43_show_changes.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Savoir ce qu'il faut examiner de près</span></h2>

C'est votre nom qui figure sur les résultats, pas celui de l'IA. Une **vérification rapide** suffit pour un nouvel élément d'une famille, construit exactement comme les autres, par exemple un médicament de plus dans « médicament disponible ». Lisez lentement, questionnaire en main, quand :

- le libellé contient « parmi », une période ou une unité, et que le code ou le filtre doit y correspondre ;
- le code utilise `!=`, un code spécial comme « ne sait pas », ou une échelle d'accord ;
- l'indicateur diffère des autres de sa famille, ou n'a pas de famille ;
- le code diffère d'une vague à l'autre ;
- l'indicateur est un indicateur composite, ou fait appel à d'autres indicateurs ;
- le type et l'agrégation ne sont pas oui/non avec moyenne ;
- l'IA l'a créé.

Voyez **à examiner de près** comme une invitation à regarder, pas comme un verdict. L'IA peut aussi manquer un problème et indiquer **vérification rapide**.

<h2 class="step-h"><span class="step-n">5</span><span>Quand Marquer comme vérifié ne fonctionne pas</span></h2>

Si l'indicateur a changé après que vous l'avez ouvert, par exemple parce que l'IA y a enregistré une autre modification, **Marquer comme vérifié** affiche un message et ne le marque pas. Fermez-le et rouvrez-le pour voir la dernière version.

## Point de contrôle

Vous savez :

- Nommer les trois états de vérification et ce qui renvoie un indicateur au premier
- Lancer la revue par l'IA et la relancer quand elle s'arrête
- Passer en revue les modifications de l'IA avec **Afficher les modifications**, **Marquer comme vérifié** et **Suivant**
- Dire quels indicateurs méritent un examen attentif

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Ce qui peut mal se passer

- **Demander à l'IA de vérifier n'apparaît pas.** Aucun indicateur n'attend la vérification par l'IA, ou il n'existe aucun point temporel.
- **Les compteurs remontent après une importation.** Une nouvelle importation renvoie à l'état **Vérification par l'IA requise** les indicateurs qui ont du code pour cette vague. Relancez la revue par l'IA.
- **Deux personnes modifient le même indicateur en même temps.** **Marquer comme vérifié** refuse la seconde. Laissez une seule personne par table passer en revue les modifications pendant que les autres suivent avec le questionnaire.

## Étape suivante

**Générer les résultats FOSA** : régler les paramètres du module FOSA et générer un paquet de résultats.
