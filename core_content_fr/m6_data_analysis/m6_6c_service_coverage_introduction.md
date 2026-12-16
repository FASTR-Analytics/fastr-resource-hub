---
marp: true
theme: fastr
paginate: true
---

## Processus analytique en deux parties

Le module d'estimation de la couverture fonctionne en deux parties séquentielles :

| Partie | Composants |
|------|------------|
| **Partie 1 : Dénominateurs de couverture** | Construire les chaînes de dénominateurs candidates en combinant les volumes SNIS et la couverture d'enquête à chaque point d'entrée, puis les étendre avec les taux démographiques. Comparer les chaînes CPN1, accouchements et Penta1 à UN WPP au niveau national et retenir celle dont le ratio médian à UN WPP est le plus proche de 1,0 (la chaîne BCG ne peut être choisie que manuellement). |
| **Partie 2 : Estimations de couverture** | Appliquer la chaîne retenue à tous les indicateurs. Projeter les valeurs d'enquête dans les années post-enquête à l'aide des écarts SNIS d'une année sur l'autre. Générer les estimations finales de couverture aux niveaux national et infranational. |

<!--
PRESENTER NOTES:
- Couverture = services / population cible - le défi est de connaître la population cible
- Le SNIS utilise généralement les populations de zones de desserte qui sont souvent inexactes
- Notre approche : dériver les dénominateurs des volumes SNIS et de la couverture d'enquête, puis choisir une chaîne en la comparant à UN WPP
- La partie 1 calcule les dénominateurs et choisit la chaîne, la partie 2 génère les estimations
- Cela permet de suivre les tendances et les disparités infranationales de la couverture
-->
