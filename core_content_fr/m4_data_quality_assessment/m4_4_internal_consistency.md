---
marp: true
theme: fastr
paginate: true
---

<!-- _class: dense-table -->

## Cohérence entre les indicateurs connexes

FASTR vérifie si les indicateurs liés par une relation prévisible la montrent dans les données rapportées.

<div class="columns-image-right">
<div>

| Paire d'indicateurs | Relation attendue |
|----------------|----------------------|
| CPN1 / CPN4 | Le rapport doit être ≥ 0,95 |
| Penta1 / Penta3 | Le rapport doit être ≥ 0,95 |
| BCG / Accouchement en établissement | Dans les 30 % (≥0,7 et ≤1,3) |
| Paludisme confirmé / Traité par CTA (facultatif) | Dans les 10 % (≥0,9 et ≤1,1) |

</div>
<div>

![Illustration de cohérence h:280](../../resources/diagrams_fr/consistency_illustration.svg)

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Plus de femmes enceintes devraient avoir une première visite CPN qu'une quatrième.
- Le BCG est un vaccin donné à la naissance : BCG et accouchements en formation sanitaire devraient être à peu près égaux ; la fourchette de 30 % tient compte d'une plus grande variabilité.
- Les vérifications de cohérence examinent les relations logiques : CPN1 doit toujours être ≥ CPN4 (on ne peut pas avoir une 4ème visite sans la 1ère)
- Nous évaluons au niveau du DISTRICT car les patients se déplacent entre les formations sanitaires au sein d'un district
- Exemple : une femme fait sa CPN1 au poste de santé, sa CPN4 à l'hôpital de district - toujours cohérent au niveau du district
- BCG vs accouchements permet une tolérance de 30 % car tous les accouchements n'ont pas lieu dans les formations sanitaires
- La paire BCG/accouchements figure dans les sorties de cohérence mais n'est pas comptée dans le score AQD
- La paire paludisme n'est utilisée que si elle est choisie dans les paramètres et si les indicateurs du paludisme sont dans les données
- Question : Dans votre contexte, les patients cherchent-ils couramment différents services dans différentes formations sanitaires ?
-->
