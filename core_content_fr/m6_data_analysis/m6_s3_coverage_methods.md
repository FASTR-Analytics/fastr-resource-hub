---
marp: true
theme: fastr
paginate: true
---

## Qu'est-ce que la couverture ?

En termes simples, la **couverture** vous dit quelle part des personnes qui avaient besoin d'un service l'ont effectivement reçu. C'est un pourcentage : services délivrés divisé par la population cible, multiplié par 100.

Une couverture élevée signifie que le système atteint la plupart de ceux qu'il devrait. Une couverture faible signifie que des gens qui avaient besoin du service ne l'ont pas eu — soit qu'il n'était pas disponible, pas accessible, ou pas utilisé.

---

## Couverture : le problème du dénominateur

Le numérateur est facile — c'est ce que les formations sanitaires rapportent dans le SNIS. Mais le **dénominateur** (combien de personnes avaient besoin du service) n'est pas dans le SNIS. Sans lui, vous pouvez compter les services délivrés mais vous ne pouvez pas dire quelle part de la population cela représente.

![Équation de couverture](../../resources/diagrams_fr/coverage_equation.svg)

---

## Dénominateurs par type de service

Le dénominateur n'est pas un seul nombre : c'est un groupe différent pour chaque service.

| Service | Population cible (dénominateur) |
|---|---|
| **CPN1, CPN4** | Femmes enceintes sur la période |
| **Accouchement assisté, BCG (à la naissance), CPoN1 (première visite postnatale), CPoN1 mère, CPoN1 nouveau-né** | Naissances vivantes |
| **PENTA1, PENTA3** | Nourrissons survivants dans la cohorte d'âge éligible |
| **Rougeole 1 (9 mois)** | Nourrissons survivants âgés de 9 à 12 mois |

Les soins postnatals suivent la définition EDS et MICS : un contrôle dans les deux jours suivant la naissance. La CPoN1 mère et la CPoN1 nouveau-né sont comparées à la proportion de mères et de nouveau-nés vus dans ce délai. La CPoN1 est utilisée là où mères et nouveau-nés ne sont pas enregistrés séparément, et elle est comparée à la valeur d'enquête des mères.

---

## Comment FASTR déduit le dénominateur

**Exemple.** Une enquête dit que 80% des femmes enceintes reçoivent la CPN1, et le SNIS rapporte 10 000 visites CPN1 : il y a donc environ **10 000 ÷ 0,80 = 12 500 grossesses** sur la période. La cascade démographique donne ensuite les accouchements, naissances vivantes et nourrissons survivants, avec les taux du pays (pertes de grossesse, mort-nés, jumeaux, mortalité infantile).

![La chaîne de calcul des dénominateurs](../../resources/diagrams_fr/denominator_cascade_example.svg)

<!--
NOTES POUR LE PRÉSENTATEUR :
- FASTR remonte la chaîne pour estimer la population cible à partir de ce que les formations sanitaires rapportent déjà.
-->
