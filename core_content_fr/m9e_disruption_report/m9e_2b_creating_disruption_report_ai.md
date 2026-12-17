---
marp: true
theme: fastr
paginate: true
---

## Comprendre le prompt : que fait-il ?

Le prompt indique à l'assistant IA comment construire un rapport sur les perturbations, étape par étape. Il lui demande de :

1. **Vous poser des questions de base** — votre pays, la période d'analyse et un sous-titre pour le rapport
2. **Rechercher les indicateurs disponibles** — l'IA identifie quels indicateurs de santé sont disponibles dans la plateforme pour votre pays
3. **Regrouper les indicateurs par catégories** — par ex. vaccination, soins prénataux, accouchements, paludisme — et vous demander de confirmer
4. **Construire le rapport diapositive par diapositive** — page de couverture, méthodologie, puis une diapositive d'analyse par groupe d'indicateurs, chacune avec un graphique et une interprétation écrite

**Ce que le prompt gère en coulisses :** La structure du rapport, la mise en page et le format ; un contenu standard (méthodologie, guide d'interprétation) identique entre pays ; des règles de qualité pour la rédaction et l'exactitude des données. Les éléments spécifiques au pays — indicateurs, périodes et conclusions — sont renseignés à partir de la plateforme.
