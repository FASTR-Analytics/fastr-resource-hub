---
marp: true
theme: fastr
paginate: true
---

## Deteção de perturbações: parâmetros

Definem-se em Resultados → Predefinições dos módulos, para os pacotes gerados depois.

| Parâmetro | Descrição |
|-----------|-----------|
| **Variável de contagem** | Ajustada para valores atípicos (predefinição) ou bruta |
| **Termos de sazonalidade de Fourier (K)** | Predefinição 2; 3–4 para campanhas |
| **Amostras da posteriori** | Predefinição não; sim é muito mais lento |
| **Tratamento dos zeros** | Predefinição all; também none, auto / strict, detect |
| **Excluir meses antes do primeiro relatório** | Predefinição sim |
| **Tolerância de encerramento (meses)** | Predefinição 0 (desativado) |

<!--
NOTAS DO APRESENTADOR:
- A maioria dos países corre com as predefinições. Os dois ajustes que merecem conversa: a política de zeros (o DHIS2 do país preenche zeros automaticamente?) e o K de Fourier para indicadores de campanha.
- Variável de contagem: bruta ou ajustada para valores atípicos (predefinição). As contagens imputadas por completude são recusadas porque o módulo modela ele próprio as lacunas de reporte.
- K de Fourier: pares seno/cosseno. Predefinição 2 (anual + semestral); 3–4 para campanhas (vitamina A).
- Amostras da posteriori: sim = bandas de credibilidade calibradas por distrito. Tornam o cálculo cerca de dez vezes mais lento e só importam se as bandas ao nível do distrito servirem para decidir; para a monitorização nacional e provincial de rotina, a predefinição chega.
- Tratamento dos zeros: all = cada zero é um relatório real (predefinição); none = zeros em falta; auto / strict = zero real só se outro indicador foi reportado nesse mês; detect = a partir dos dados.
- Excluir os meses antes do primeiro relatório de uma unidade evita contar unidades sanitárias novas como silenciosas antes de abrirem.
- Tolerância de encerramento: exclui os meses além de N após o último relatório (encerramento presumido). Serve para sistemas em que muitas unidades deixam de reportar definitivamente; caso contrário, fica desativada.
-->
