---
marp: true
theme: fastr
paginate: true
---

## Como funciona o ajuste de completude

Uma unidade sanitária que falha um mês de relatório parece, nos dados brutos, ter uma queda súbita para zero - uma queda nos serviços que não aconteceu de facto. O FASTR preenche estas lacunas com estimativas extraídas de um quadro de média móvel de sete meses ancorado no historial de relatórios da própria unidade sanitária.

| Prioridade | Método | Quando aplicado |
|---|---|---|
| 1 | Média centrada de 7 meses | Existem dados suficientes antes e depois da lacuna |
| 2 | Média de 7 meses para frente | O intervalo está no início da série temporal |
| 3 | Média de 7 meses para trás | O intervalo está no final da série temporal |
| 4 | Mesmo mês, ano anterior | Quando as médias móveis não são possíveis |
| 5 | Média histórica da unidade sanitária | Recurso final |

Só são preenchidos os meses dentro do período de comunicação ativo da unidade sanitária; os meses em que a unidade sanitária estava inativa não são preenchidos.

O resultado: as lacunas temporárias na comunicação de dados já não se traduzem em declínios artificiais no volume de serviços medido.
