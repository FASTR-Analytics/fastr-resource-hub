---
marp: true
theme: fastr
paginate: true
---

## Détection des perturbations : paramètres

**Note :** réglés dans Résultats → Paramètres par défaut des modules, pour les paquets générés ensuite.

<div style="font-size: 0.75em;">

| Paramètre | Description |
|-----------|-------------|
| **Variable de comptage** | Non ajusté ou ajusté pour les valeurs aberrantes (défaut). Comptages imputés pour la complétude refusés |
| **Termes de saisonnalité de Fourier (K)** | Paires sinus/cosinus. Défaut 2 (annuel + semestriel) ; 3–4 pour les campagnes (vitamine A) |
| **Tirages a posteriori** | Oui = bandes de crédibilité calibrées au niveau district, bien plus lent. Défaut non |
| **Traitement des zéros** | all = tout zéro est un vrai rapport (défaut) ; none = zéros manquants ; auto / strict = zéro réel si un autre indicateur est rapporté ce mois-là ; detect = d'après les données |
| **Exclure les mois avant le premier rapport** | Défaut oui |
| **Grâce de fermeture (mois)** | Mois à plus de N mois du dernier rapport exclus (fermeture présumée). Défaut 0 (désactivé) |

</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- La plupart des pays tournent avec les valeurs par défaut. Les deux réglages qui méritent une discussion : la politique des zéros (votre DHIS2 remplit-il des zéros automatiquement ?) et le K de Fourier pour les indicateurs de campagne.
- Les tirages a posteriori rendent le calcul environ dix fois plus lent. Ils ne comptent que si les bandes au niveau district servent à décider ; pour le suivi national et provincial de routine, le défaut suffit.
- Les comptages imputés pour la complétude sont refusés car le module modélise lui-même les lacunes de rapportage.
- Exclure les mois avant le premier rapport d'une formation sanitaire évite de compter les nouvelles formations sanitaires comme silencieuses avant leur ouverture.
- La grâce de fermeture sert aux systèmes où beaucoup de formations sanitaires cessent définitivement de rapporter ; sinon, laissez-la désactivée.
-->
