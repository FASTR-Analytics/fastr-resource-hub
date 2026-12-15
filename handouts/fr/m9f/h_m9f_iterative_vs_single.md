---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Techniques de prompting"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Construire un prompt clair</span> <span class="arrow">→</span> <span class="step done">Explorer</span> <span class="arrow">→</span> <span class="step current">Itératif vs unique</span> <span class="arrow">→</span> <span class="step">Affiner</span> <span class="arrow">→</span> <span class="step">Modèle PDF</span> <span class="arrow">→</span> <span class="step">Vérifier la sortie</span></div>

# Itératif vs prompt unique

<p class="meta-line"><strong>Activité</strong> · <strong>Techniques de prompting</strong> · <strong>~30 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Avant de commencer</p>

- ☐ Vous avez complété **Construire un prompt clair** et **Explorer avec l'Assistant IA**
- ☐ Une présentation d'essai est ouverte, avec le panneau de l'Assistant IA à côté

<p class="sb-label">Pourquoi c'est important</p>

Il y a deux façons valables d'obtenir de l'IA une sortie structurée : la construire progressivement à travers plusieurs messages (itératif), ou tout mettre d'un coup dans un prompt unique. Le compromis est **contrôle vs rapidité**.

</aside>
<div class="p1-main">

## Exercice A — Conversation itérative

Construisez un court rapport de qualité des données en envoyant ces quatre prompts **dans l'ordre**. Attendez la réponse de l'IA après chacun avant d'envoyer le suivant :

1. *Peux-tu m'aider à comprendre la qualité de nos données 2024 ? J'aimerais un résumé en 3 diapositives que je puisse partager avec mon équipe.*
2. *Concentrons-nous sur la qualité globale, les différences régionales et les priorités d'amélioration.*
3. *Quelle région a la qualité de données la plus faible ? Mets-la en évidence.*
4. *Que devrions-nous faire à ce sujet ? Rends la dernière diapositive plus actionnable.*

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Exercice B — Prompt unique bien structuré

Générez maintenant le **même** rapport de 3 diapositives avec un seul prompt. Ouvrez une nouvelle conversation IA et collez :

> Construis un rapport de qualité des données en 3 diapositives pour 2024 couvrant (1) l'état global, (2) la comparaison régionale et (3) les recommandations.

## Réflexion

Après avoir fait les deux exercices, répondez à :

- En quoi les sorties diffèrent-elles entre l'approche itérative et le prompt unique ?
- Quelle approche vous a semblé plus facile ou plus naturelle pour *cette* tâche ?
- Où l'IA a-t-elle fait des hypothèses qui nécessitaient une clarification ?

## Quand utiliser chaque approche

| Utilisez l'itératif quand… | Utilisez un prompt unique quand… |
|----------------------------|----------------------------------|
| Vous n'êtes pas sûr de ce que vous voulez exactement | Vous savez exactement ce que vous voulez |
| Vous voulez réagir à ce que l'IA produit en chemin | Vous voulez que l'IA s'engage dans une structure d'emblée |
| Vous explorez ou expérimentez | Vous produisez quelque chose de répétable (p. ex. un rapport récurrent) |

Les deux approches utilisent les mêmes données et méthodes — aucune n'est « meilleure » en général. Adaptez l'approche à la tâche.

> **Règle pratique :** privilégiez l'approche **itérative** quand vous explorez une nouvelle analyse ou une question ponctuelle ; passez par la **bibliothèque de prompts** (un prompt unique structuré) quand vous produisez un rapport de routine, récurrent — un rapport trimestriel de perturbation, une analyse régionale, une annexe qualité des données.

## Étape suivante

Passez à **Affiner votre prompt** pour un exercice en autonomie sur le resserrement d'un prompt unique en trois rondes.
