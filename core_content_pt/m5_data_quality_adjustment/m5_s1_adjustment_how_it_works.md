---
marp: true
theme: fastr
paginate: true
---

## Como funciona o ajuste

Os valores atípicos e os valores em falta são substituídos a partir do histórico de cada unidade sanitária, por esta ordem:

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | Dados suficientes antes e depois do valor |
| 2 | Média de 7 meses para a frente | Valor no início da série |
| 3 | Média de 7 meses para trás | Valor no fim da série |
| 4 | Mesmo mês, ano anterior | Médias móveis impossíveis |
| 5 | Média histórica da unidade sanitária | Último recurso |
