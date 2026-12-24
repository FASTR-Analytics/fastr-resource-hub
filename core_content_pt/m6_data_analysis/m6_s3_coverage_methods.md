---
marp: true
theme: fastr
paginate: true
---

## O que é a cobertura?

Em linguagem simples, a **cobertura** diz-lhe que proporção das pessoas que precisavam de um serviço o recebeu efetivamente. É uma percentagem: serviços prestados divididos pela população-alvo, vezes 100.

Uma cobertura elevada significa que o sistema está a chegar à maioria das pessoas a quem deve chegar. Uma cobertura baixa significa que pessoas que precisavam do serviço não o obtiveram — ou não estava disponível, ou não era acessível, ou não foi utilizado.

---

## Cobertura: o problema do denominador

O numerador é fácil — é o que as unidades sanitárias reportam no DHIS2. Mas o **denominador** (quantas pessoas precisavam do serviço) não está no DHIS2. Sem ele, é possível contar os serviços prestados, mas não dizer que proporção da população isso representa.

![Equação da cobertura](../../resources/diagrams_pt/coverage_equation.svg)

---

## Denominadores por tipo de serviço

O denominador não é um número único: é um grupo diferente para cada serviço.

| Serviço | População-alvo (denominador) |
|---|---|
| **CPN1, CPN4** | Mulheres grávidas no período |
| **Parto assistido por pessoal qualificado, BCG (ao nascer), PNC1 (primeira consulta pós-natal), PNC1 mãe, PNC1 recém-nascido** | Nados-vivos |
| **PENTA1, PENTA3** | Lactentes sobreviventes elegíveis pela idade |
| **Sarampo 1 (9 meses)** | Lactentes sobreviventes com 9–12 meses de idade |

Os cuidados pós-natais seguem a definição DHS e MICS: uma consulta nos dois dias seguintes ao nascimento. PNC1 mãe e PNC1 recém-nascido são comparados com a proporção de mães e de recém-nascidos observados nesse prazo. PNC1 é usado onde mães e recém-nascidos não são registados separadamente, e é comparado com o valor de inquérito das mães.

---

## Como o FASTR deduz o denominador

**Exemplo.** Um inquérito indica que 80% das mulheres grávidas recebem CPN1, e o HMIS reporta 10.000 consultas CPN1: há, portanto, cerca de **10.000 ÷ 0,80 = 12.500 gravidezes** nesse período. A cascata demográfica dá depois os partos, os nados-vivos e os lactentes sobreviventes, com as taxas do país (perdas de gravidez, nados-mortos, gémeos, mortalidade infantil).

![A cadeia de cálculo do denominador](../../resources/diagrams_pt/denominator_cascade_example.svg)

<!--
NOTAS DO APRESENTADOR:
- O FASTR percorre a cadeia em sentido inverso para estimar a população-alvo a partir do que as unidades sanitárias já reportam.
-->
