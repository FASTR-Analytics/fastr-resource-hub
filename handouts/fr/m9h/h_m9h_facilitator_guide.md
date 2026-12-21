---
marp: true
theme: fastr-handout
paginate: true
class: facilitator
footer: "FASTR · Les enquêtes FOSA dans la plateforme · Facilitateur"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Guide du facilitateur — Les enquêtes FOSA dans la plateforme

<p class="meta-line"><strong>Guide du facilitateur</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong> · <strong>12 activités + FAQ · environ 1,5 jour</strong></p>

## Objectif

Ce module accompagne les analystes FOSA d'un fichier d'enquête jusqu'à des résultats fiables dans la plateforme FASTR. FOSA désigne ici l'évaluation des formations sanitaires : une enquête menée auprès des établissements de santé, par vagues. La plateforme appelle une vague un **point temporel**.

Le module a deux parties. Le **paramétrage** (activités 1 à 9) importe l'enquête, constitue le jeu d'indicateurs, le fait vérifier par l'assistant IA et génère les résultats. Les **résultats** (activités 10 à 12) servent à les lire et à les présenter. La partie la plus difficile n'est pas dans les clics : c'est la lecture du code des indicateurs en regard du questionnaire. Donnez le plus de temps aux activités 7 et 8.

À la fin, chaque table doit avoir une vague importée, un jeu d'indicateurs sans erreur, un ensemble d'indicateurs vérifiés par une personne, et un paquet de résultats qu'elle sait expliquer, y compris pourquoi une vague peut manquer dans un graphique.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## La session en bref

| # | Activité | Durée | Format |
|----------|----------|------|--------|
| 1 | Avant de commencer : préparer les fichiers d'enquête | ~20 min | Tables |
| 2 | Paramétrer la configuration FOSA | ~10 min | Démo, puis tables |
| 3 | Ajouter une vague d'enquête | ~5 min | Démo, puis tables |
| 4 | Importer une vague d'enquête | ~25 min + temps serveur | Démo, puis tables |
| 5 | Ajouter les pondérations d'échantillonnage | ~10 min | Tables |
| 6 | Constituer le jeu d'indicateurs | ~30 min | Démo, puis tables |
| 7 | Écrire et vérifier le code des indicateurs | ~40 min | Tables, en binômes |
| 8 | Vérifier les indicateurs avec l'assistant IA | ~40 min | Tables, un pilote |
| 9 | Générer les résultats FOSA | ~25 min | Démo, puis tables |
| 10 | Explorer les résultats FOSA | ~20 min | Binômes |
| 11 | Créer un graphique ou un tableau FOSA | ~25 min | Binômes |
| 12 | Lire les résultats FOSA avec prudence | ~20 min | Tables, discussion |
| — | FAQ | selon les besoins | Référence |

Les durées des fiches ne comptent que la pratique. Ajoutez environ 10 minutes par démo et le temps nécessaire pour que toute la salle suive : prévoyez environ une journée et demie.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Animer la session

**Décidez comment les tables se partagent la plateforme.** La plus grande partie de ce module modifie toute l'instance : la configuration, les points temporels, les données importées, le jeu d'indicateurs et les paramètres du module sont partagés par tous ceux qui l'utilisent. Quarante personnes sur une seule instance vont écraser le travail les unes des autres. Choisissez l'une de ces deux organisations avant l'atelier :

- **Une instance de formation par table.** Chaque table fait toutes les étapes réellement. C'est la meilleure option quand elle est possible.
- **Une instance partagée.** Vous faites à l'écran les étapes qui touchent toute l'instance (configuration, points temporels, importation, pondérations, chargement du jeu d'indicateurs, paramètres du module, génération du paquet). Les tables suivent dans les fiches, puis travaillent en parallèle sur le jeu d'indicateurs, chaque table sur ses propres catégories. Une seule personne dans la salle clique sur **Demander à l'IA de vérifier**.

<!-- TO CONFIRM: how many training instances can be made for a workshop, and who sets them up -->

**Comptes.** Chaque participant qui va modifier le paramétrage a besoin de la permission **Configurer les données**. Vérifiez-le la veille sur la page **Utilisateurs**. Un participant qui ne l'a pas voit les pages mais pas les boutons.

**Organisation de la salle.** Des tables de cinq ou six, au moins un ordinateur pour deux, un écran par table si possible. Désignez un **pilote** par table : la personne qui a les mains sur le clavier pendant la revue par l'IA et la génération du paquet. Les autres lisent le questionnaire et vérifient. Posez sur chaque table un questionnaire imprimé avec les codes de réponse : les activités 7 et 8 en dépendent.

**Fichiers à préparer.** Mettez-les dans un dossier partagé, et chargez-les une fois sur chaque instance comme fichiers existants si vous le pouvez, pour gagner du temps de téléversement :

- **Données d'enquête (CSV)** : une vague, une ligne par établissement. Anonymisez-les : retirez les noms des répondants, les numéros de téléphone, la position GPS et les réponses en texte libre. Gardez l'identifiant de l'établissement et les colonnes des unités administratives.
- **Questionnaire (XLSForm)** : le formulaire Excel avec ses feuilles `survey` et `choices`, correspondant au CSV. Un questionnaire au format Word ou dans un autre format ne peut pas être importé ; convertissez-le d'abord.
- **Pondérations d'échantillonnage (CSV)** : identifiant de l'établissement et pondération pour la même vague, éventuellement une colonne de strate.
- **Facultatif** : un fichier d'indicateurs du pays au format Excel, si l'équipe d'analyse en a un.

Testez une fois toute la chaîne sur l'instance de formation avant le jour J : importation, pondérations, indicateurs par défaut, revue par l'IA sur quelques indicateurs, génération du paquet. Notez le temps que prend le paquet.

**Rythme.** Les activités 1 à 5 sont un passage obligé : une table sans données importées ne peut rien faire ensuite. Vérifiez que chaque table a ses données avant de passer au jeu d'indicateurs. L'activité 8 prend du temps sur un jeu complet ; laissez l'IA travailler pendant que les tables continuent à lire du code avec l'activité 7.

**Le message à faire passer.** L'IA peut vérifier des centaines d'indicateurs rapidement. Elle ne connaît pas le questionnaire de votre pays. C'est une personne qui lit le code en regard des questions et qui marque chaque indicateur comme vérifié.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Les activités

### 1–5. Paramétrage : fichiers, configuration, vagues, importation, pondérations · ~70 min + démos

**Le déroulé.** Les tables vérifient leurs fichiers, règlent la configuration FOSA, ajoutent la vague comme point temporel, importent les données d'enquête avec leur questionnaire, puis importent les pondérations.

**Démontrer.** Une importation complète à l'écran, étape par étape, avant que les tables essaient. Arrêtez-vous sur l'étape **Correspondances** (colonne d'identifiant de l'établissement, point temporel) et sur **Vérifier et lancer**.

**Formulez-le ainsi.** *« Une importation remplace toutes les données de cette vague. Si vous importez le mauvais fichier, importez à nouveau le bon pour la même vague. »*

**À surveiller.**
- Pondérations ignorées : les pondérations ont été importées avant les données. Importez d'abord les données, puis de nouveau les pondérations.
- Supprimer un point temporel supprime aussi ses données et ses pondérations.
- Une vague qui s'étale sur plusieurs mois n'a quand même qu'un seul mois. <!-- TO CONFIRM: which month to choose (start or end of fieldwork) until rounds can be date ranges -->

### 6. Constituer le jeu d'indicateurs · ~30 min · démo, puis tables

**Le déroulé.** Les participants ouvrent **Données → Indicateurs** sous FOSA, chargent le jeu par défaut ou un fichier du pays, lisent les colonnes **Statut** et **Cohérent**, et repèrent les indicateurs qui échouent dans toutes les vagues.

**Démontrer.** **Importer les indicateurs par défaut**, puis filtrez **Statut** sur les erreurs. Ouvrez un indicateur qui échoue partout et montrez pourquoi : la variable n'existe pas dans cette enquête.

**Formulez-le ainsi.** *« Environ 475 indicateurs arrivent d'un coup. Certains vont échouer parce que votre pays a posé une question autrement. C'est normal. Notre travail est de les trouver et de décider : corriger ou supprimer. »*

**À quoi ressemble un bon résultat.** Chaque table sait nommer trois indicateurs qui échouent partout et dire pourquoi.

**À surveiller.**
- Boutons grisés : aucun point temporel n'existe.
- Une table qui clique sur **Remplacer tous les existants** sur une instance partagée. Convenez à l'avance de qui peut charger le jeu.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 7. Écrire et vérifier le code des indicateurs · ~40 min · tables, en binômes

**Le déroulé.** Les binômes lisent des indicateurs existants en regard du questionnaire, puis écrivent un nouvel indicateur avec un filtre et le copient sur les autres vagues.

**Démontrer.** Ouvrez « véhicule en état de marche » et lisez à voix haute son code (`inf_07d == 1`) et son filtre (`inf_07 == 1`), avec le questionnaire à l'écran.

**Formulez-le ainsi.** *« `== 1` veut dire que le code de la réponse est 1, ce qui correspond à oui dans ce questionnaire. Testez toujours le oui. N'écrivez jamais “n'est pas non”, parce qu'un “ne sait pas” n'est pas un non : il serait compté comme un oui. »*

**À quoi ressemble un bon résultat.** Chaque binôme sait expliquer un code et un filtre avec des mots simples, et a écrit un indicateur sans erreur.

**À surveiller.**
- `!=` dans le code écrit par les participants.
- Des comparaisons avec les libellés des réponses (`== "yes"`) au lieu des codes des réponses.
- Des conditions « parmi » mises dans le code au lieu du filtre.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 8. Vérifier les indicateurs avec l'assistant IA · ~40 min · un pilote par table

**Le déroulé.** Le pilote clique sur **Demander à l'IA de vérifier**. Pendant que l'IA travaille, la table lit ses courts comptes rendus. Ensuite, la table passe ensemble en revue **Vérifier les modifications de l'IA**, avec **Afficher les modifications**, et marque chaque indicateur comme vérifié ou le corrige.

**Démontrer.** Trois indicateurs dans **Vérifier les modifications de l'IA** : une vérification rapide, un à examiner de près, un créé par l'IA. Pour chacun, lisez la note de l'IA, ouvrez **Afficher les modifications**, et décidez à voix haute.

**Formulez-le ainsi.** *« L'IA vous dit ce qu'elle a modifié et ce qu'il faut regarder. C'est le brouillon d'un collègue, pas une signature. Quand vous cliquez sur Marquer comme vérifié, c'est vous qui dites que c'est juste. »*

**À quoi ressemble un bon résultat.** Chaque table a vérifié au moins 20 indicateurs et sait citer un indicateur sur lequel l'IA s'est trompée, ou un qu'elle n'a pas su trancher.

**À surveiller.**
- Des participants qui cliquent sur **Marquer comme vérifié** sans lire. Demandez-leur d'expliquer le dernier qu'ils ont marqué.
- L'IA qui s'arrête à mi-chemin sur un grand jeu : tapez « continue » dans la conversation.
- Quelqu'un qui enregistre une modification avec **Sauvegarder** : l'indicateur revient à **Vérification par l'IA requise**. C'est normal.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 9. Générer les résultats FOSA · ~25 min · démo, puis tables

**Le déroulé.** Les participants vérifient **Paramètres par défaut des modules** pour **Évaluation des établissements de santé**, génèrent un paquet avec les données FOSA, l'ouvrent, et comprennent pourquoi une vague peut manquer.

**Démontrer.** Les trois paramètres, puis **Générer un nouveau paquet de résultats** avec **Données FOSA** coché. Pendant le calcul, expliquez le report des valeurs avec l'exemple de la page manquante du registre.

**Formulez-le ainsi.** *« Les pondérations sont désactivées par défaut. Si vous avez importé des pondérations et laissez ce paramètre désactivé, vos résultats ne sont pas pondérés. »*

**À quoi ressemble un bon résultat.** Un paquet **Prêt** avec un onglet FOSA, et des participants capables d'expliquer **Observées** et **Avec valeurs reportées**.

**À surveiller.**
- Des résultats non pondérés : le paramètre des pondérations était désactivé.
- Un indicateur absent de toutes les vagues : il avait une erreur et a été ignoré.
- L'épinglage : décidez qui peut épingler. Épingler change le paquet de départ de toutes les nouvelles présentations.

### 10–12. Résultats : explorer, graphiques et tableaux, lire avec prudence · ~65 min

**Le déroulé.** Les binômes lisent le paquet dans Explorer, construisent des graphiques et des tableaux, puis discutent en table de ce que les résultats permettent ou non d'affirmer.

**À surveiller.**
- Des valeurs reportées présentées comme mesurées. Les graphiques ne les signalent pas encore ; demandez une légende.
- Des résultats comparés d'une vague à l'autre alors que la question ou le code a changé entre les deux. Vérifiez la colonne **Cohérent**.
- Des pourcentages calculés sur quelques établissements seulement, et présentés comme des résultats solides.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Erreurs fréquentes et solutions

| Ce que voient les participants | Cause | Solution |
|---|---|---|
| Boutons d'importation et de téléchargement grisés sur la page des indicateurs | Aucun point temporel n'existe | Ajouter un point temporel |
| Pondérations « ignorées » | Les établissements ne sont pas encore dans la liste des établissements FOSA | Importer d'abord les données de la vague, puis les pondérations |
| Le questionnaire est refusé | Ce n'est pas un XLSForm, ou il manque une feuille | Utiliser un XLSForm avec les feuilles `survey` et `choices` |
| Une option d'une question à choix multiples manque dans les variables | L'option est dans les données mais pas dans la liste de choix du questionnaire | Ajouter l'option au XLSForm et importer à nouveau |
| Des indicateurs par défaut échouent dans toutes les vagues | Le pays a posé la question autrement, par exemple en texte | Corriger le code ou supprimer l'indicateur |
| Le statut montre une erreur alors que la variable a l'air juste | L'orthographe ou les majuscules/minuscules diffèrent de l'enquête | Insérer la variable depuis le volet **Variables** au lieu de la taper |
| Des indicateurs reviennent à **Vérification par l'IA requise** | Un enregistrement, une nouvelle importation pour cette vague, ou une catégorie supprimée | Relancer la revue par l'IA, puis vérifier |
| Résultats non pondérés | **Utiliser les pondérations de l'échantillon pour les calculs** désactivé | L'activer, générer un nouveau paquet |
| Une vague manque dans un graphique | Pas de code pour cette vague, ou l'indicateur a été ignoré | Vérifier le code de la vague et la colonne **Statut** |
| Les graphiques basés sur l'ancien jeu sont cassés après une nouvelle importation d'indicateurs | Les identifiants des indicateurs ont changé avec **Remplacer tous les existants** | Utiliser **Ajouter aux existants**, ou refaire les graphiques |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Pour conclure

Chaque table doit repartir avec une courte liste : les indicateurs qu'elle a supprimés et pourquoi, les indicateurs qu'elle n'a pas pu trancher, et les questions pour l'équipe d'analyse. Cette liste est le point de départ du jeu d'indicateurs propre au pays.

## Questions fréquentes

> **Q : L'ordre des étapes du paramétrage compte-t-il ?**
> R : Oui. Les vagues avant les données, les données avant les pondérations, au moins une vague avant les indicateurs, les indicateurs avant les résultats.

> **Q : Un indicateur peut-il être absent de certaines vagues ?**
> R : Oui. Le code se règle vague par vague, et une vague peut ne pas en avoir.

> **Q : L'importation d'un fichier d'indicateurs applique-t-elle le code à toutes les vagues ?**
> R : Quand le fichier a une seule colonne de code et que vous avez plusieurs vagues, choisissez **Appliquer aux N points temporels** à l'étape des points temporels.

> **Q : Comment obtenir des résultats par type d'établissement ?**
> R : Activez **Types d'établissements** dans la **Configuration** FOSA, ou associez la colonne du type lors de l'importation, puis générez un nouveau paquet.

## Plan de secours

> Si la plateforme n'est pas disponible, faites les activités 7 et 12 sur papier : imprimez dix indicateurs avec leur code et leur filtre à côté des pages du questionnaire qu'ils utilisent, et demandez aux tables de trouver les erreurs.
