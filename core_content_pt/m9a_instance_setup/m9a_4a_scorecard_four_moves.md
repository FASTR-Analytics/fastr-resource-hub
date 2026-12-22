---
marp: true
theme: fastr
paginate: true
---

## Um scorecard em quatro passos

<div style="font-size: 0.9em;">

| Passo | Onde | O quê |
|---|---|---|
| **1. Definir** | Dados → HMIS → Indicadores | **Adicionar indicador** → tipo **Calculado** → fórmula (`anc4 / anc1`) |
| **2. Definir a regra** | Mesmo formulário, **Análise e apresentação** | **Formato**, **Direção**, **Meta**, **Regra de formatação condicional** (p. ex. limiares 70 e 80) |
| **3. Gerar** | Resultados → Gerar novo pacote de resultados | Assinalar **Utilização dos serviços**; fixar, mover os produtos (**⋮ → Pacote de resultados e âmbito…**) |
| **4. Construir a tabela** | Produtos → **Novo → Nova visualização** | Módulo **Utilização dos serviços** → métrica **Valor do indicador** → predefinição **Tabela scorecard** → **Apresentação → Formatação condicional: Indicador** |

</div>

<!--
NOTAS PARA O APRESENTADOR:
- Cada célula é colorida pela regra do seu próprio indicador, e a legenda mostra as faixas. A tabela guarda-se sozinha na sua pasta; insira uma cópia num relatório ou numa apresentação.
- O passo 2 é o que as pessoas saltam: sem regra a tabela tem números mas não tem cores.
- Alterações a fórmulas, limiares ou números de população fazem efeito no pacote SEGUINTE, não no atual. Regenerar depois de cada alteração.
- Os termos de população (population_pregnancies, population_infants…) vêm da página População da instância; se a página não tiver número para uma área e ano, a célula é omitida, não fica a zero.
-->
