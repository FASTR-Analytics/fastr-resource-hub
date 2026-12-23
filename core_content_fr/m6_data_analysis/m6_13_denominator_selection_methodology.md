---
marp: true
theme: fastr
paginate: true
---

## Sélection du dénominateur

FASTR construit **quatre chaînes de dénominateurs candidates**, une par point d'entrée SNIS (CPN1, accouchements, BCG, Penta1). Pour chaque chaîne, la plateforme :

1. **Rétro-calcule la population du point d'entrée** : volume SNIS ÷ dernière couverture d'enquête (ex. volume CPN1 ÷ couverture CPN1 → grossesses)
2. **Étend la chaîne via la cascade démographique** avec les paramètres du pays pour obtenir les autres populations cibles

Les chaînes CPN1, accouchements et Penta1 sont comparées à **UN World Population Prospects (UN WPP)** au niveau national. Celle dont le ratio médian à UN WPP est le plus proche de 1,0 s'applique à tous les indicateurs et niveaux. BCG ne se choisit que manuellement.

**Surcharge utilisateur :** le paramètre **Dénominateur à utiliser pour tous les calculs de couverture** des Estimations de couverture remplace le choix automatique.

<!--
NOTES POUR LE PRÉSENTATEUR :
- La logique de sélection se trouve dans la fonction select_best_chain() de m005.
- Paramètres de la cascade : perte de grossesse, mortinatalité, mortalité néonatale et post-néonatale.
- UN WPP est l'*ancre* utilisée pour comparer les chaînes ; les enquêtes ne sont PAS le critère de sélection.
- Ratio médian le plus proche de 1,0 = chaîne dont la population calculée correspond le mieux, en moyenne, à UN WPP.
- Les ratios regroupent toutes les années où les valeurs de la chaîne et de UN WPP existent, pour les grossesses, les naissances vivantes et les nourrissons éligibles au DTC. La chaîne BCG est nationale uniquement et ne fait pas partie du choix automatique.
- La cascade donne les autres populations dont la chaîne a besoin : naissances vivantes, nourrissons survivants, etc.
- Une seule chaîne s'applique à TOUS les indicateurs de l'analyse, et non une chaîne différente par indicateur.
- La même chaîne s'applique à TOUS les niveaux géographiques (national, admin2, admin3).
- Valeurs de la surcharge : `anc1`, `delivery`, `bcg` ou `penta1`. Un analyste remplace le choix automatique quand des considérations programmatiques justifient une autre chaîne (paramètre DENOMINATOR_CHAIN dans m006).
-->
