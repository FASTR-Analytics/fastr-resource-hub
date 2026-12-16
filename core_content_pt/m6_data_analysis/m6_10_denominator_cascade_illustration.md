---
marp: true
theme: fastr
paginate: true
---

## Estimar os denominadores a partir da ANC-1

Exemplo prático. O inquérito indica que 80% das mulheres grávidas recebem ANC1. O HMIS reporta 10.000 consultas ANC1 no período, portanto 10.000 ÷ 0,80 ≈ 12.500 gravidezes. A partir das gravidezes, o FASTR percorre a cascata: gravidezes → partos (aplicar a taxa de perda de gravidez) → nascimentos (somar os gémeos) → nados-vivos (aplicar a taxa de nados-mortos) → lactentes elegíveis para a DPT e o sarampo (aplicar a mortalidade neonatal e pós-neonatal). Cada taxa é um parâmetro do módulo com um valor predefinido que pode ser substituído pelos números do próprio país. A cadeia termina com a população elegível para cada serviço a jusante (DPT, sarampo, vitamina A, vacinação completa), sem ser necessário pedir ao inquérito o valor de cada um.

![Exemplo da cascata de denominadores h:340](../../resources/diagrams_pt/denominator_cascade_example.svg)

<!--
NOTAS DO APRESENTADOR:
- Percorrer o exemplo devagar: consultas ANC1 → taxa de cobertura → gravidezes → etapas da cascata
- Os 80% vêm do inquérito, os 10.000 vêm do HMIS - é a união das duas fontes de dados
- A taxa de cada etapa é específica do país; os números acima das setas no diagrama são ilustrativos
- Ponto final com as taxas predefinidas: ~11.613 crianças elegíveis para a vacinação DPT (a partir de 12.500 gravidezes)
- Os números são ilustrativos - as taxas reais variam de país para país
-->
