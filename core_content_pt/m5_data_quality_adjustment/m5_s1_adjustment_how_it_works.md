---
marp: true
theme: fastr
paginate: true
---

## Como funciona o ajuste

Os valores anómalos e os valores em falta são substituídos utilizando **médias móveis de 7 meses** a partir dos dados históricos de cada unidade sanitária. A mesma abordagem hierárquica aplica-se a ambos os ajustamentos:

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | Dados suficientes antes e depois do valor |
| 2 | Média de 7 meses para frente | O valor está no início da série |
| 3 | Média de 7 meses para trás | O valor está no final da série |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis |
| 5 | Média histórica da unidade sanitária | Recurso final |

A substituição é baseada no próprio padrão da unidade sanitária, de modo que cada ajuste permanece ancorado ao que a unidade sanitária normalmente reporta.
