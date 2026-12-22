---
marp: true
theme: fastr
paginate: true
---

## Como se constrói o volume esperado

Para cada área e mês, o modelo compara o volume esperado e o reportado **apenas das unidades que reportaram nesse mês**.

<div style="font-size: 0.9em;">

| | Abordagem anterior | Abordagem bayesiana |
|---|---|---|
| **Unidade modelada** | Total do distrito ou da província | Cada unidade sanitária |
| **Relatórios em falta** | Preenchidos e depois modelados | Modelados à parte |
| **Volume esperado** | Tendência + época sobre o total | Tendência + época + nível da unidade |
| **Incerteza** | Limiares fixos | Banda de credibilidade de 95% |
| **Unidade deixa de reportar** | Parece uma quebra | Retirada dos dois lados |

</div>

<!--
NOTAS DO APRESENTADOR:
- Para cada área e mês, o modelo soma o volume esperado apenas das unidades que reportaram nesse mês e compara-o com o que essas mesmas unidades reportaram de facto.
- Os relatórios em falta são modelados como pergunta separada; o volume esperado inclui o nível próprio de cada unidade.
- A linha-chave é a última. Quando uma unidade deixa de reportar, o modelo antigo via uma quebra no total. O novo retira essa unidade do observado e do esperado nesse mês, e a comparação mantém-se equivalente.
- «Banda de credibilidade»: o intervalo que contém o volume esperado com 95% de probabilidade, tendo em conta os dados. Diz quão seguro o modelo está do volume esperado, não onde cada contagem reportada tem de cair. Um observado fora da banda é um sinal a examinar; dentro, não é sinalizado.
- A banda é mais larga em áreas pequenas e indicadores de baixo volume, e isso é correto: menos dados, menos certeza.
-->
