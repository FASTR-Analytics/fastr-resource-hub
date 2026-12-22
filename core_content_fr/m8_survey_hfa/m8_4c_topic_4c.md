---
marp: true
theme: fastr
paginate: true
---

## Des réponses qui n'en sont pas vraiment

Certains codes de réponse ne veulent dire ni oui ni non : **ne sait pas**, **refus**, **sans objet**, **autre**. La plateforme les reconnaît à partir des libellés des réponses du questionnaire.

- Tester directement le oui : `x == 1`. Jamais `x != 2` (« pas non »), qui fait compter « ne sait pas » comme un oui
- Par défaut, un **ne sait pas** dans un indicateur oui/non est exclu : la formation sanitaire sort de cet indicateur. Un paramètre du module permet de le compter plutôt comme un « non »
- Un **sans objet** est pour l'instant compté comme une réponse : `x == 1` le compte donc comme un « non ». Utiliser un filtre pour exclure ces formations sanitaires

> Le **taux de « ne sait pas »** et le **taux de données manquantes** montrent sur combien de formations sanitaires chaque indicateur repose réellement.

<!--
PRESENTER NOTES:
- Compter « ne sait pas » comme un oui ou comme un non change le résultat ; c'est l'erreur la plus fréquente dans le code des indicateurs.
- Le traitement des réponses « sans objet » est en discussion avec l'équipe FOSA ; vérifier avant de présenter.
- Fiche : 07 Écrire et vérifier le code des indicateurs.
-->
