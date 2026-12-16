---
marp: true
theme: fastr
paginate: true
---

## Módulo de cobertura: parâmetros de configuração

<div style="font-size: 0.8em;">

| Parâmetro | Descrição |
|-----------|-------------|
| **Valor de contagem a utilizar** | Que contagem ajustada usar no cálculo da cobertura |
| **Nível para o qual calcular a cobertura** | Níveis geográficos da estimativa da cobertura: nacional, provincial (área administrativa 2) ou distrital (área administrativa 3) |
| **Taxa de perda de gravidez** | Proporção de gravidezes que terminam em perda antes do parto |
| **Taxa de gémeos** | Proporção de partos que resultam em gémeos |
| **Taxa de nados-mortos** | Proporção de nascimentos que são nados-mortos |
| **Taxa de mortalidade neonatal** | Mortes nos primeiros 28 dias por nado-vivo |
| **Taxa de mortalidade pós-neonatal** | Mortes entre os 28 dias e 1 ano por nado-vivo |
| **Taxa de mortalidade infantil** | Mortes antes de 1 ano de idade por nado-vivo |
| **Taxa de mortalidade de menores de 5 anos** | Mortes antes dos 5 anos por nado-vivo |

</div>

As taxas de mortalidade específicas do país podem ser obtidas nos relatórios DHS, no UN IGME ou nas estatísticas vitais nacionais.

<!--
NOTAS DO APRESENTADOR:
- Os parâmetros de configuração controlam o cálculo dos denominadores
- Variável de contagem: que dados ajustados usar (predefinição: ajustada para valores atípicos)
- Níveis de análise: nacional, provincial, distrital - escolher com base na qualidade dos dados
- Taxas demográficas: são fornecidos valores predefinidos (por ex. neonatal 0.03, pós-neonatal 0.02, infantil 0.05, menores de 5 anos 0.07), mas devem ser usados valores específicos do país
- Fontes das taxas: relatórios DHS, estimativas do UN IGME, estatísticas vitais nacionais
- As taxas de mortalidade afetam significativamente o cálculo dos denominadores
- Maior mortalidade = denominadores de população sobrevivente mais pequenos
-->
