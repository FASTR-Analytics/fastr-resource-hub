---
marp: true
theme: fastr
paginate: true
---

## Ajuste de valores atípicos

Cada valor assinalado é substituído por uma **média móvel** dos meses vizinhos, do histórico da própria unidade sanitária. Sem janela centrada possível, o FASTR recorre por ordem a:

| Método | Quando aplicado |
|---|---|
| 1. Média centrada de 7 meses | 3 meses antes + 3 depois, pelo menos 3 válidos |
| 2. Média de 7 meses para a frente | Valor no início da série |
| 3. Média de 7 meses para trás | Valor no fim da série |
| 4. Mesmo mês, ano anterior | Médias móveis impossíveis |
| 5. Média histórica da unidade sanitária | Último recurso |

<!--
NOTAS DO APRESENTADOR:
- A janela de sete meses capta o nível habitual de reporte da unidade sanitária sem ser distorcida pelo próprio valor atípico
- Janela centrada: 3 meses antes + o mês + 3 meses depois, com pelo menos 3 meses válidos
- Mesmo mês, ano anterior: útil para indicadores fortemente sazonais
- Média histórica: último recurso quando não existem dados comparáveis recentes
- A substituição é sempre ancorada no histórico da própria unidade sanitária, nunca importada de outra unidade sanitária ou de uma média nacional
-->
