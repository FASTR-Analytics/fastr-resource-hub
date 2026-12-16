---
marp: true
theme: fastr
paginate: true
---

## Como funciona o ajuste de outlier

Para cada valor assinalado, o FASTR calcula uma **média móvel** dos meses circundantes - uma janela de sete meses que capta o nível típico de comunicação da unidade sanitária sem ser distorcido pelo próprio valor atípico. O valor anómalo é então substituído por essa média.

Quando uma janela centrada de sete meses não é possível (por exemplo, o outlier situa-se perto do início ou do fim da série temporal), o FASTR recorre a uma hierarquia de alternativas:

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | 3 meses antes + o mês + 3 meses depois, com pelo menos 3 meses válidos |
| 2 | Média de 7 meses para frente | Dados anteriores insuficientes (outlier próximo ao início da série) |
| 3 | Média de 7 meses para trás | Dados seguintes insuficientes (outlier perto do fim da série) |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis; útil para indicadores fortemente sazonais |
| 5 | Média histórica da unidade sanitária | Recurso final quando não existem dados comparáveis recentes |

A substituição é sempre ancorada no histórico de relatórios da própria unidade sanitária - nunca importada de outra unidade sanitária ou de uma média nacional.
