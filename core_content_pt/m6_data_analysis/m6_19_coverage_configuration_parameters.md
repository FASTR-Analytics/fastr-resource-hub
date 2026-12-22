---
marp: true
theme: fastr
paginate: true
---

## Cobertura: parâmetros de configuração

| Parâmetro | Descrição |
|-----------|-----------|
| **Valor de contagem a utilizar** | Contagem ajustada a usar |
| **Nível para o qual calcular a cobertura** | Nacional, provincial ou distrital |
| **Taxa de perda de gravidez** | Gravidezes perdidas antes do parto |
| **Taxa de gémeos** | Partos que resultam em gémeos |
| **Taxa de nados-mortos** | Nascimentos que são nados-mortos |
| **Taxa de mortalidade neonatal** | Mortes nos primeiros 28 dias |
| **Taxa de mortalidade pós-neonatal** | Mortes entre 28 dias e 1 ano |
| **Taxa de mortalidade infantil** | Mortes antes de 1 ano |
| **Taxa de mortalidade de menores de 5 anos** | Mortes antes dos 5 anos |

<!--
NOTAS DO APRESENTADOR:
- Os parâmetros de configuração controlam o cálculo dos denominadores
- Variável de contagem: que dados ajustados usar no cálculo da cobertura (predefinição: ajustada para valores atípicos)
- Níveis de análise: nacional, provincial (área admin. 2), distrital (área admin. 3) - escolher com base na qualidade dos dados
- As taxas são partes: das gravidezes (perda), dos partos (gémeos), dos nascimentos (nados-mortos); as taxas de mortalidade são por nado-vivo
- Taxas demográficas: são fornecidos valores predefinidos (por ex. neonatal 0.03, pós-neonatal 0.02, infantil 0.05, menores de 5 anos 0.07), mas devem ser usados valores específicos do país
- Fontes das taxas do país: relatórios DHS, estimativas do UN IGME, estatísticas vitais nacionais
- As taxas de mortalidade afetam significativamente o cálculo dos denominadores
- Maior mortalidade = denominadores de população sobrevivente mais pequenos
-->
