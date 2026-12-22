---
marp: true
theme: fastr
paginate: true
---

## Perturbations : paramètres

Réglés dans Résultats → Paramètres par défaut des modules, pour les paquets générés ensuite.

| Paramètre | Description |
|-----------|-------------|
| **Variable de comptage** | Ajusté pour les valeurs aberrantes (défaut) ou non ajusté |
| **Termes de saisonnalité de Fourier (K)** | Défaut 2 ; 3–4 pour les campagnes |
| **Tirages a posteriori** | Défaut non ; oui est bien plus lent |
| **Traitement des zéros** | Défaut all ; aussi none, auto / strict, detect |
| **Exclure les mois avant le premier rapport** | Défaut oui |
| **Grâce de fermeture (mois)** | Défaut 0 (désactivé) |

<!--
NOTES POUR LE PRÉSENTATEUR :
- La plupart des pays tournent avec les valeurs par défaut. Les deux réglages qui méritent une discussion : la politique des zéros (votre DHIS2 remplit-il des zéros automatiquement ?) et le K de Fourier pour les indicateurs de campagne.
- Variable de comptage : non ajusté ou ajusté pour les valeurs aberrantes (défaut). Les comptages imputés pour la complétude sont refusés car le module modélise lui-même les lacunes de rapportage.
- K de Fourier : paires sinus/cosinus. Défaut 2 (annuel + semestriel) ; 3–4 pour les campagnes (vitamine A).
- Tirages a posteriori : oui = bandes de crédibilité calibrées au niveau district. Ils rendent le calcul environ dix fois plus lent et ne comptent que si les bandes au niveau district servent à décider ; pour le suivi national et provincial de routine, le défaut suffit.
- Traitement des zéros : all = tout zéro est un vrai rapport (défaut) ; none = zéros manquants ; auto / strict = zéro réel si un autre indicateur est rapporté ce mois-là ; detect = d'après les données.
- Exclure les mois avant le premier rapport d'une formation sanitaire évite de compter les nouvelles formations sanitaires comme silencieuses avant leur ouverture.
- Grâce de fermeture : les mois à plus de N mois du dernier rapport sont exclus (fermeture présumée). Sert aux systèmes où beaucoup de formations sanitaires cessent définitivement de rapporter ; sinon, laissez-la désactivée.
-->
