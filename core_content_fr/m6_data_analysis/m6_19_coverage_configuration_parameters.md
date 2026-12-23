---
marp: true
theme: fastr
paginate: true
---

## Couverture : paramètres

| Paramètre | Description |
|-----------|-------------|
| **Valeur de comptage à utiliser** | Comptage ajusté à utiliser |
| **Niveau pour calculer la couverture** | National, provincial ou district |
| **Taux de perte de grossesse** | Grossesses perdues avant l'accouchement |
| **Taux de jumeaux** | Accouchements donnant des jumeaux |
| **Taux de mortinatalité** | Naissances mort-nées |
| **Taux de mortalité néonatale** | Décès dans les 28 premiers jours |
| **Taux de mortalité postnéonatale** | Décès entre 28 jours et 1 an |
| **Taux de mortalité infantile** | Décès avant 1 an |
| **Taux de mortalité des moins de 5 ans** | Décès avant 5 ans |

<!--
NOTES POUR LE PRÉSENTATEUR :
- Les paramètres de configuration contrôlent les calculs des dénominateurs
- Variable de comptage : quelles données ajustées utiliser pour le calcul de la couverture (par défaut : ajustées pour les valeurs aberrantes)
- Niveaux d'analyse : national, provincial (zone administrative 2), district (zone administrative 3) - choisir en fonction de la qualité des données
- Les taux sont des parts : des grossesses (perte), des accouchements (jumeaux), des naissances (mortinatalité) ; les taux de mortalité sont par naissance vivante
- Taux démographiques : valeurs par défaut fournies (p. ex. néonatale 0,03, post-néonatale 0,02, infantile 0,05, moins de 5 ans 0,07) mais utiliser les valeurs spécifiques au pays
- Sources pour les taux propres au pays : rapports EDS, estimations IGME de l'ONU, statistiques nationales de l'état civil
- Les taux de mortalité affectent significativement les calculs des dénominateurs
- Mortalité plus élevée = dénominateurs de population survivante plus petits
-->
