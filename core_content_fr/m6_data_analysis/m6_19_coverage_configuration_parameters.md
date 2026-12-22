---
marp: true
theme: fastr
paginate: true
---

<!-- _class: compact -->
## Module de couverture : Paramètres de configuration

| Paramètre | Description |
|-----------|-------------|
| **Valeur de comptage à utiliser** | Valeur de comptage ajustée à utiliser |
| **Niveau pour calculer la couverture** | National, provincial (zone administrative 2) ou district (zone administrative 3) |
| **Taux de perte de grossesse** | Part des grossesses perdues avant l'accouchement |
| **Taux de jumeaux** | Part des accouchements donnant des jumeaux |
| **Taux de mortinatalité** | Part des naissances mort-nées |
| **Taux de mortalité néonatale** | Décès au cours des 28 premiers jours par naissance vivante |
| **Taux de mortalité postnéonatale** | Décès entre 28 jours et 1 an par naissance vivante |
| **Taux de mortalité infantile** | Décès avant l'âge de 1 an par naissance vivante |
| **Taux de mortalité des moins de 5 ans** | Décès avant l'âge de 5 ans par naissance vivante |

<!--
PRESENTER NOTES:
- Les paramètres de configuration contrôlent les calculs des dénominateurs
- Variable de comptage : quelles données ajustées utiliser pour le calcul de la couverture (par défaut : ajustées pour les valeurs aberrantes)
- Niveaux d'analyse : national, provincial, district - choisir en fonction de la qualité des données
- Taux démographiques : valeurs par défaut fournies (p. ex. néonatale 0,03, post-néonatale 0,02, infantile 0,05, moins de 5 ans 0,07) mais utiliser les valeurs spécifiques au pays
- Sources pour les taux propres au pays : rapports EDS, estimations IGME de l'ONU, statistiques nationales de l'état civil
- Les taux de mortalité affectent significativement les calculs des dénominateurs
- Mortalité plus élevée = dénominateurs de population survivante plus petits
-->
