---
marp: true
theme: fastr
paginate: true
---

## Ajuste de completude

Um mês sem relatório parece uma queda para zero nos dados brutos. O FASTR preenche a lacuna a partir do histórico da própria unidade sanitária, por esta ordem:

| Método | Quando aplicado |
|---|---|
| 1. Média centrada de 7 meses | Dados suficientes antes e depois da lacuna |
| 2. Média de 7 meses para a frente | Lacuna no início da série |
| 3. Média de 7 meses para trás | Lacuna no fim da série |
| 4. Mesmo mês, ano anterior | Médias móveis impossíveis |
| 5. Média histórica da unidade sanitária | Último recurso |

Os meses em que a unidade sanitária estava inativa não são preenchidos.

<!--
NOTAS DO APRESENTADOR:
- Uma unidade sanitária que falha um mês de relatório parece, nos dados brutos, ter uma queda súbita para zero: uma queda nos serviços que não aconteceu
- Só são preenchidos os meses dentro do período de reporte ativo da unidade sanitária
- O resultado: as lacunas temporárias de reporte já não se traduzem em quedas artificiais no volume de serviços medido
-->
