---
marp: true
theme: fastr
paginate: true
---

## Relações esperadas que ajudam a estimar os denominadores

![Fluxograma da cascata de denominadores](../../resources/diagrams_pt/denominator_cascade.svg)

<!--
NOTAS DO APRESENTADOR:
A cascata demográfica mostra como as populações se transformam ao longo das fases da vida
- Começar pelas gravidezes → aplicar a perda de gravidez → partos
- Partos → ajustar para gémeos → nascimentos
- Nascimentos → subtrair os nados-mortos → nados-vivos
- Nados-vivos → subtrair as mortes neonatais → elegíveis para a DPT
- Elegíveis para a DPT → subtrair as mortes pós-neonatais → elegíveis para o sarampo
- Cada etapa usa uma taxa demográfica definida no módulo Denominadores de cobertura (os valores predefinidos podem ser substituídos pelos valores do país)
- Esta lógica funciona nos dois sentidos (para a frente e para trás)

Fórmulas-chave:
- Preg = Del/(1-PLR)
- Del = Preg*(1-PLR)
- TB = Del/(1-0.5*TWR)
- Del = TB*(1-0.5*TWR)
- TB = LB/(1-SBR)
- LB = TB*(1-SBR)
- Preg = (LB*(1-0.5*TWR))/((1-SBR)*(1-PLR))

A nível provincial, usamos todos os valores predefinidos!
-->
