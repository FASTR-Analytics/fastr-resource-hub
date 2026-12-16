---
marp: true
theme: fastr
paginate: true
---

## Quatre points d'entrée et un étalon

FASTR construit le dénominateur à partir des données disponibles. Quatre chaînes s'ancrent sur un service SNIS de routine dont la couverture est connue par enquête ; les projections démographiques de l'ONU servent d'étalon.

- **CPN1** → recalcule rétrospectivement les grossesses
- **Accouchement en établissement** → recalcule rétrospectivement les naissances vivantes
- **Vaccination BCG** → recalcule rétrospectivement les naissances vivantes *(national uniquement, choix manuel uniquement)*
- **Vaccination Penta1** → recalcule rétrospectivement les nourrissons éligibles au DTC
- **World Population Prospects (ONU)** → projections nationales des naissances et des nourrissons, utilisées pour comparer les chaînes *(jamais retenues comme dénominateur)*

Chaque chaîne produit une cascade complète de dénominateurs pour tous les autres indicateurs. FASTR compare les chaînes CPN1, accouchements et Penta1 à UN WPP et garde la plus proche — voir les diapositives suivantes.
