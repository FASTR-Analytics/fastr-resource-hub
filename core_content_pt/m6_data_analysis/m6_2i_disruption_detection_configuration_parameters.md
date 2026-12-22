---
marp: true
theme: fastr
paginate: true
---

## Detecção de perturbações: parâmetros

**Nota:** definem-se em Resultados → Predefinições dos módulos, para os pacotes gerados depois.

<div style="font-size: 0.75em;">

| Parâmetro | Descrição |
|-----------|-----------|
| **Variável de contagem** | Bruta ou ajustada para valores atípicos (predefinição). Imputada por completude: recusada |
| **Termos de sazonalidade de Fourier (K)** | Pares seno/cosseno. Predefinição 2 (anual + semestral); 3–4 para campanhas (vitamina A) |
| **Amostras da posteriori** | Sim = bandas de credibilidade calibradas por distrito, mais lento. Predefinição não |
| **Tratamento dos zeros** | all = cada zero é um relatório real (predefinição); none = zeros em falta; auto / strict = zero real só se outro indicador foi reportado nesse mês; detect = a partir dos dados |
| **Excluir meses antes do primeiro relatório** | Predefinição sim |
| **Tolerância de encerramento (meses)** | Exclui os meses além de N após o último relatório (encerramento presumido). Predefinição 0 (desativado) |

</div>

<!--
NOTAS PARA O APRESENTADOR:
- A maioria dos países corre com as predefinições. Os dois ajustes que merecem conversa: a política de zeros (o vosso DHIS2 preenche zeros automaticamente?) e o K de Fourier para indicadores de campanha.
- As amostras da posteriori tornam o cálculo cerca de dez vezes mais lento. Só importam se as bandas ao nível do distrito servirem para decidir; para a monitorização nacional e provincial de rotina, a predefinição chega.
- As contagens imputadas por completude são recusadas porque o módulo modela ele próprio as lacunas de reporte.
- Excluir os meses antes do primeiro relatório de uma unidade evita contar unidades sanitárias novas como silenciosas antes de abrirem.
- A tolerância de encerramento serve para sistemas em que muitas unidades deixam de reportar definitivamente; caso contrário, deixe desativada.
-->
