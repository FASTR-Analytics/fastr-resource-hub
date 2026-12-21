---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Les enquêtes FOSA dans la plateforme"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# FAQ FOSA

<p class="meta-line"><strong>Référence</strong> · <strong>Les enquêtes FOSA dans la plateforme</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">À quoi sert ce document</p>

Des réponses courtes aux questions que les analystes FOSA posent le plus souvent quand ils paramètrent une enquête dans la plateforme et lisent ses résultats. Chaque réponse renvoie à la fiche qui donne les étapes.

<p class="sb-label">Les fiches</p>

01 Avant de commencer : préparer les fichiers d'enquête
02 Paramétrer la configuration FOSA
03 Ajouter une vague d'enquête
04 Importer une vague d'enquête
05 Ajouter les pondérations d'échantillonnage
06 Constituer le jeu d'indicateurs
07 Écrire et vérifier le code des indicateurs
08 Vérifier les indicateurs avec l'assistant IA
09 Générer les résultats FOSA
10 Explorer les résultats FOSA
11 Créer un graphique ou un tableau FOSA
12 Lire les résultats FOSA avec prudence

</aside>
<div class="p1-main">

## Paramétrage et cartes

**L'ordre de la configuration compte-t-il ?**
Oui, en partie. Réglez d'abord la **Configuration**, car le nombre de niveaux administratifs ne peut plus être modifié une fois que des établissements FOSA existent. Ajoutez ensuite la vague d'enquête, importez ses données, et seulement après importez ses pondérations (une pondération pour un établissement qui n'est pas encore dans la liste est ignorée) et constituez les indicateurs (les outils des indicateurs restent grisés tant qu'aucune vague n'existe, et le code est vérifié par rapport aux variables de cette vague). Téléversez les cartes après la première importation, puisque les zones viennent des établissements, et générez un paquet de résultats en dernier.
Voir : *02 Paramétrer la configuration FOSA*

**Le niveau administratif 0 est-il obligatoire pour les cartes ? D'où viennent les fichiers de cartes quand il n'y a pas de DHIS2 ?**
Non. Dans la plateforme, le premier niveau administratif est le pays lui-même, et vous ne téléversez un fichier de limites que pour chaque niveau que vous voulez cartographier, comme la région ou le district. Sans DHIS2, demandez au service de cartographie ou de SIG du ministère ses fichiers de limites officiels, ou utilisez des limites publiques comme celles de Humanitarian Data Exchange ou de geoBoundaries, enregistrées au format GeoJSON. Les noms des zones du fichier sont ensuite associés aux zones de vos établissements.
<!-- TO CONFIRM: recommended source for boundary files when there is no DHIS2, and whether the FASTR team can supply them -->
Voir : *02 Paramétrer la configuration FOSA*

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Fichiers et importation

**Faut-il retravailler le jeu de données ODK entre la collecte et le téléversement ?**
Très peu. Exportez une ligne par établissement pour la vague, avec une colonne d'identifiant d'établissement, et gardez comme noms de colonnes les noms des questions du questionnaire (les préfixes de groupe ODK ne posent pas de problème). Renommez toute question dont le nom est réservé par la plateforme, et vérifiez que deux colonnes ne renvoient pas à la même question. Les lignes en double, les entretiens de test et les corrections de type d'établissement peuvent tous être traités dans l'importation elle-même.
<!-- TO CONFIRM: whether the analysis team wants any other cleaning before upload, for example recoding "Other" answers -->
Voir : *01 Avant de commencer : préparer les fichiers d'enquête*

**Le XLSForm est-il nécessaire à l'étape des établissements ?**
Non. Là où l'étape des établissements le demande, il est facultatif et indiqué comme tel. Le questionnaire XLSForm est obligatoire pour les données elles-mêmes, à la première étape de chaque importation, car il donne à la plateforme les questions et les libellés des réponses.
<!-- TO CONFIRM: which screen "the facility step" refers to -->
Voir : *04 Importer une vague d'enquête*

**Les identifiants d'établissement du jeu de données doivent-ils correspondre à un fichier d'échantillon ? Peut-on téléverser le jeu de données comme fichier d'échantillon ?**
Il n'y a pas de fichier d'établissements ou d'échantillon séparé à téléverser. Chaque importation de données crée et met à jour la liste des établissements FOSA à partir du fichier d'enquête lui-même : les identifiants de votre jeu de données sont donc la liste. Utilisez les mêmes identifiants d'établissement à chaque vague, pour que la plateforme reconnaisse un établissement qu'elle connaît déjà.
Voir : *04 Importer une vague d'enquête*

**Le téléversement des établissements FOSA revient-il à l'équipe SNIS ?**
Non. La liste des établissements FOSA est distincte de celle du SNIS, et les deux ne sont pas liées. L'équipe FOSA construit et tient à jour sa propre liste au fil de ses importations de données.
Voir : *04 Importer une vague d'enquête*

**Dans l'onglet Données, chaque ligne est-elle une variable dans une vague ?**
Oui. Chaque ligne est une variable de l'enquête dans une vague. Une question posée lors de trois vagues a donc trois lignes.
Voir : *04 Importer une vague d'enquête*

**Quand faut-il un filtre de lignes sur un jeu de données propre ?**
Sur un fichier vraiment propre, jamais. Utilisez-en un quand le fichier contient des lignes qui ne doivent pas compter pour cette vague, comme des entretiens de test, des entretiens refusés ou incomplets, ou des établissements d'une autre vague ou hors échantillon. Une ligne qui ne remplit pas une des conditions est écartée avant la recherche des doublons.
<!-- TO CONFIRM: the analysis team's standard rule for incomplete or refused interviews -->
Voir : *04 Importer une vague d'enquête*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

**Comment traiter un type d'établissement « Autre » quand le fichier a une colonne « autre, préciser » ?**
À l'étape **Modifications** de l'importation, sous **Réassigner des valeurs**, ajoutez la colonne « autre, préciser » comme colonne d'affichage à côté du tableau. Vous voyez alors ce que chaque établissement a écrit et pouvez lui attribuer le bon type, ou un nouveau.
Voir : *04 Importer une vague d'enquête*

**Comment ajouter d'autres attributs d'établissement, comme des étiquettes de type ?**
Associez la colonne à une colonne personnalisée à l'étape **Établissements** de l'importation et donnez-lui un libellé. L'importation active la colonne pour vous dans la configuration FOSA.
Voir : *04 Importer une vague d'enquête*

**Au fil des vagues, « Ajouter les nouveaux établissements et mettre à jour les existants » est-il le mode d'importation habituel ?**
Ce choix concerne l'importation des établissements du SNIS. L'importation FOSA n'a pas de mode à choisir : elle ajoute les établissements nouveaux dans la vague, et à l'étape **Modifications** vous décidez d'accepter ou de refuser chaque changement concernant un établissement existant. Les établissements absents du fichier de la nouvelle vague restent dans la liste, et l'importation ne remplace que les données de cette vague.
<!-- TO CONFIRM: that facilities absent from a later round's file are kept, not removed -->
Voir : *04 Importer une vague d'enquête*

## Vagues et pondérations

**Quel mois et quelle année donner à un point temporel quand une vague s'étale sur plusieurs mois ?**
Pour l'instant, une vague a un seul mois et une seule année. Utilisez le mois de fin du travail de terrain, et indiquez la période complète dans le libellé, par exemple « Vague 2 (mars–mai 2025) ». Il n'est pas encore possible de donner à une vague un mois de début et un mois de fin.
<!-- TO CONFIRM: end month as the team's convention -->
Voir : *03 Ajouter une vague d'enquête*

**Les pondérations demandent-elles un téléversement séparé quand elles sont une colonne du jeu de données ?**
Oui. L'importation des données ne lit pas les pondérations. Sur **Pondérations d'échantillonnage**, choisissez le même fichier de données et associez ses colonnes d'identifiant d'établissement et de pondération, une vague à la fois. Activez ensuite **Utiliser les pondérations de l'échantillon pour les calculs** avant de générer les résultats.
Voir : *05 Ajouter les pondérations d'échantillonnage*

**Vaut-il mieux un seul questionnaire pour les vagues 1 à 4, ou un par vague ? Un indicateur peut-il être absent de certaines vagues ?**
Téléversez, avec chaque vague, le questionnaire utilisé pour cette vague ; si le même formulaire a servi pour plusieurs vagues, utilisez le même fichier à chaque fois. Le code des indicateurs se règle vague par vague : un indicateur peut donc ne pas avoir de code pour une vague où la question n'a pas été posée.
Voir : *04 Importer une vague d'enquête* et *07 Écrire et vérifier le code des indicateurs*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Indicateurs

**Comment transformer en indicateurs des variables catégorielles comme le type d'établissement ou la région ? Un indicateur par fonction SONU est-il la bonne approche ?**
Le type d'établissement et la région ne sont pas des indicateurs : ce sont des colonnes d'établissement, qui servent à ventiler les résultats (le type d'établissement demande que **Types d'établissements** soit activé dans la configuration). Pour une question à choix unique, créez un indicateur oui/non pour chaque réponse que vous voulez présenter, comme `q == 2` ; chaque option d'une question à choix multiples est déjà une variable à part. Créer un indicateur oui/non par fonction SONU et les regrouper en une famille est la bonne approche, avec si besoin un indicateur composite « toutes les fonctions SONU » construit à partir d'eux.
<!-- TO CONFIRM: the analysis team's standard for EmONC signal functions and the index -->
Voir : *06 Constituer le jeu d'indicateurs* et *07 Écrire et vérifier le code des indicateurs*

**L'importation d'indicateurs applique-t-elle le code à tous les points temporels ?**
Oui, si vous le demandez. Quand le fichier Excel a une seule colonne de code et que vous avez plusieurs vagues, choisissez **Appliquer aux N points temporels** à l'étape des points temporels.
Voir : *06 Constituer le jeu d'indicateurs*

**Que signifie `== 1` dans le code, et est-ce nécessaire ?**
`== 1` signifie « le code de la réponse est 1 », ce qui correspond en général à « oui ». C'est nécessaire : un indicateur oui/non doit donner oui ou non, et sans la comparaison il donne le nombre brut. Testez toujours le code du « oui » ; n'écrivez jamais `!= 2` (« n'est pas 2, le code du non »), qui fait compter « ne sait pas » comme un oui.
Voir : *07 Écrire et vérifier le code des indicateurs*

**Pourquoi certains indicateurs par défaut utilisent-ils deux variables pour une seule question, par exemple `chal_02_a==1 & chal_01_a==1` ?**
La première variable est en général une question de suivi, posée seulement quand la seconde, la question filtre, a reçu la réponse « oui ». Avec cette combinaison, un établissement compte comme « oui » seulement quand les deux conditions sont remplies, et comme « non » quand la réponse à la question filtre était « non ». Si l'indicateur ne doit compter que parmi les établissements qui ont répondu « oui » à la question filtre, la condition de la question filtre doit aller dans le filtre.
<!-- TO CONFIRM: analysis team's intent for these default indicators (all facilities, or only among those reporting the challenge) -->
Voir : *07 Écrire et vérifier le code des indicateurs*

**Quels cas sont un « type incohérent » et lesquels une erreur dans la colonne Statut ?**
Une erreur, c'est un code illisible (l'éditeur montre où), ou un nom qui n'est ni une variable de cette vague ni un autre indicateur, y compris une variable écrite avec la mauvaise casse. Un **type incohérent**, c'est un code dont le résultat ne correspond pas au type de l'indicateur, comme un nombre pour un indicateur oui/non. Un code qui diffère d'une vague à l'autre est signalé dans une colonne à part, **Cohérent**.
Voir : *06 Constituer le jeu d'indicateurs* et *07 Écrire et vérifier le code des indicateurs*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Résultats

**Pourquoi les résultats des vagues 3 et 4 manquent-ils dans une figure ?**
Un indicateur sans code pour une vague n'a pas de valeur observée pour cette vague ; il n'est complété que dans les résultats avec valeurs reportées. Et quand **Arrêter le script si un indicateur échoue** est désactivé (par défaut), un indicateur dont le code fait appel à une variable inconnue est entièrement ignoré. Vérifiez le code et le **Statut** de l'indicateur pour ces vagues, puis générez un nouveau paquet. L'état de vérification n'a pas d'effet sur les résultats.
Voir : *09 Générer les résultats FOSA* et *12 Lire les résultats FOSA avec prudence*

**Où se trouve la ventilation par type d'établissement pour les figures ?**
Activez **Types d'établissements** dans la configuration FOSA, ou associez la colonne du type lors de l'importation, puis générez un nouveau paquet de résultats. La ventilation par type d'établissement apparaît alors dans l'éditeur de visualisation.
Voir : *11 Créer un graphique ou un tableau FOSA*
