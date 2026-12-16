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

![Equação da cobertura h:280](../../resources/diagrams_pt/coverage_equation.svg)

---

## Denominadores por tipo de serviço

O denominador não é um número único — é um grupo diferente para cada serviço. A ANC mede-se face às gravidezes, a BCG face aos nados-vivos, a Penta face aos lactentes sobreviventes.

<div style="font-size: 0.85em;">

| Serviço | População-alvo (denominador) |
|---|---|
| **ANC1, ANC4** | Mulheres grávidas no período |
| **Parto assistido por pessoal qualificado** | Nados-vivos |
| **Cuidados pós-natais — mãe** | Nados-vivos |
| **BCG (ao nascer)** | Nados-vivos |
| **PENTA1, PENTA3** | Lactentes sobreviventes da coorte elegível pela idade |
| **Sarampo 1 (9 meses)** | Lactentes sobreviventes com 9–12 meses de idade |
| **PNC1 — recém-nascido** | Nados-vivos |

</div>

---

## Como o FASTR deduz o denominador

O FASTR percorre a cadeia em sentido inverso para estimar a população-alvo a partir do que as unidades sanitárias já reportam.

**Exemplo.** Um inquérito indica que 80% das mulheres grávidas recebem ANC1. O HMIS reporta 10.000 consultas ANC1. Há, portanto, cerca de **10.000 ÷ 0,80 = 12.500 gravidezes** nesse período.

A partir do número de gravidezes, a cascata demográfica dá os partos, os nados-vivos e os lactentes sobreviventes — usando taxas específicas do país para as perdas de gravidez, os nados-mortos, os gémeos e a mortalidade infantil.

![A cadeia de cálculo do denominador h:220](../../resources/diagrams_pt/denominator_cascade_example.svg)
