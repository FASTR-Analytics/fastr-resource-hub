---
marp: true
theme: fastr
paginate: true
---

## Méthodologie de sélection du dénominateur

FASTR construit **quatre chaînes de dénominateurs candidates**, chacune ancrée sur un service d'entrée SNIS différent (CPN1, accouchements, BCG, Penta1). Pour chaque chaîne, la plateforme :

1. **Rétro-calcule la population du point d'entrée** en combinant le volume de service SNIS avec la couverture d'enquête la plus récente pour ce service. (Exemple : volume CPN1 ÷ couverture CPN1 d'enquête → estimation des grossesses.)
2. **Étend la chaîne via la cascade démographique** en appliquant des paramètres propres au pays — perte de grossesse, mortinatalité, mortalité néonatale et post-néonatale — pour dériver les autres populations cibles dont la chaîne a besoin (naissances vivantes, nourrissons survivants, etc.).

Pour choisir entre les chaînes CPN1, accouchements et Penta1, la plateforme compare chacune aux estimations de **UN World Population Prospects (UN WPP)** au niveau national, sur toutes les années où les deux existent, et retient celle dont le ratio médian à UN WPP est le plus proche de 1,0. La chaîne BCG est nationale uniquement : elle est exclue du choix automatique et ne peut être choisie que manuellement.

**Une seule chaîne, appliquée uniformément.** La chaîne retenue est ensuite utilisée pour tous les indicateurs et tous les niveaux géographiques de l'analyse.

**Surcharge utilisateur.** Dans le module Estimations de couverture, un analyste peut surcharger la sélection automatique avec le paramètre **Dénominateur à utiliser pour tous les calculs de couverture** (`anc1`, `delivery`, `bcg` ou `penta1`) si des considérations programmatiques justifient un autre choix.

<!--
PRESENTER NOTES:
- La logique de sélection se trouve dans la fonction select_best_chain() de m005.
- UN WPP est l'*ancre* utilisée pour comparer les chaînes ; les enquêtes ne sont PAS le critère de sélection.
- Ratio médian le plus proche de 1,0 = chaîne dont la population calculée correspond le mieux, en moyenne, à UN WPP.
- Les ratios regroupent toutes les années où les valeurs de la chaîne et de UN WPP existent, pour les grossesses, les naissances vivantes et les nourrissons éligibles au DTC. Le BCG ne fait pas partie du choix automatique.
- Une seule chaîne s'applique à TOUS les indicateurs de l'analyse, et non une chaîne différente par indicateur.
- La même chaîne s'applique à TOUS les niveaux géographiques (national, admin2, admin3).
- Les utilisateurs peuvent la remplacer manuellement via le paramètre DENOMINATOR_CHAIN dans m006.
-->
