---
marp: true
theme: fastr
paginate: true
---

## Um indicador HFA é uma pequena fórmula

| Elemento | O que faz | Exemplo |
|---|---|---|
| **Código do indicador** | Dá o valor de cada unidade, sim/não ou um número | `inf_07d == 1` (veículo em funcionamento, com combustível e motorista) |
| **Código de filtro** | Decide que unidades são contadas | `inf_07 == 1` (a unidade tem um veículo) |
| **Tipo** | Booleano (sim/não) ou numérico | Booleano |
| **Agregação** | Média ou total para o conjunto das unidades | Média: % de unidades |

O código é escrito para cada ronda, porque uma pergunta pode mudar de uma ronda para outra. O ponto de partida é um conjunto padrão de indicadores.

<!--
PRESENTER NOTES:
- "== 1" significa "o código da resposta é 1", geralmente o código do sim. Dois códigos de sim: "x IN (1, 2)".
- "Entre as unidades que..." vai sempre no filtro: o filtro é o denominador.
- Um indicador de índice (todos os itens presentes, ou uma pontuação) refere outros indicadores pelo seu identificador.
- Folhetos: 06 Construir o conjunto de indicadores, 07 Escrever e verificar o código dos indicadores.
-->
