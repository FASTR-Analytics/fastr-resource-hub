---
marp: true
theme: fastr
paginate: true
---

<style scoped>
table { font-size: 0.7em; }
td, th { padding: 4px 8px !important; }
</style>

## Consistência entre indicadores relacionados

O FASTR verifica se os indicadores com uma relação previsível a mostram nos dados reportados.

<div class="columns">
<div>

| Par de indicadores | Relação esperada |
|----------------|----------------------|
| CPN1 / CPN4 | Rácio deve ser ≥ 0,95 |
| Penta1 / Penta3 | Rácio deve ser ≥ 0,95 |
| BCG / Partos na unidade sanitária | Dentro de 30% (≥0,7 e ≤1,3) |
| Malária confirmada / Tratada com ACT (opcional) | Dentro de 10% (≥0,9 e ≤1,1) |

</div>
<div>

![Ilustração de consistência h:280](../../resources/diagrams_pt/consistency_illustration.svg)

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- Mais mulheres grávidas devem ter uma primeira consulta CPN do que uma quarta.
- A BCG é uma vacina dada à nascença, pelo que BCG e partos nas unidades sanitárias devem ser aproximadamente iguais; o intervalo de 30% permite mais variabilidade.
- A coerência verifica as relações lógicas: CPN1 deve ser sempre ≥ CPN4 (não se pode ter a 4ª consulta sem a 1ª)
- Avaliamos ao nível do DISTRITO porque os pacientes deslocam-se entre unidades sanitárias dentro de um distrito
- Exemplo: a mulher tem CPN1 no posto de saúde, CPN4 no hospital distrital - continua a ser consistente a nível distrital
- BCG vs. partos permite uma tolerância de 30% porque nem todos os partos ocorrem em estabelecimentos de saúde
- O par BCG/partos é apresentado nas saídas de consistência, mas não é contado na pontuação de AQD
- O par da malária só é utilizado quando é escolhido nas definições e os indicadores da malária estão nos dados
- Perguntar: No vosso contexto, é comum os pacientes procurarem serviços diferentes em estabelecimentos diferentes?
-->
