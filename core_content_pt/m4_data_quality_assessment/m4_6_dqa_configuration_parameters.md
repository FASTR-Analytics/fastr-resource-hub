---
marp: true
theme: fastr
paginate: true
---

## Módulo AQD: parâmetros de configuração

| Parâmetro | Descrição |
|-----------|-------------|
| **Limiar de proporção para a deteção de valores atípicos** | Ajusta o limiar de contribuição proporcional para sinalizar um estabelecimento-mês como outlier |
| **Limiar mínimo de contagem para consideração** | Define a contagem mínima necessária para que um estabelecimento-mês seja considerado um outlier |
| **Número de MADs** | Os outliers são definidos como observações a mais de X vezes o desvio absoluto mediano (MAD) da mediana do estabelecimento para o indicador |
| **Indicadores submetidos à AQD** | Define quais os indicadores incluídos na avaliação dos outliers e da completude para inclusão na pontuação AQD |
| **Pares de coerência utilizados** | Define quais os pares de indicadores utilizados para a análise de consistência (os intervalos de rácios esperados estão fixados no módulo) |
| **Nível administrativo utilizado para associar as unidades sanitárias à coerência geográfica correspondente** | Define o nível administrativo em que a consistência é avaliada (predefinição admin_area_3) |

<!--
NOTAS DO APRESENTADOR:
- Um administrador define estes parâmetros em **Predefinições dos módulos** (em **Resultados**); aplicam-se a todos os pacotes de resultados gerados a partir desse momento
- Os valores padrão funcionam bem para a maioria dos contextos, mas podem ser personalizados
- O multiplicador MAD de 10 é conservador - apenas assinala os valores extremos
- A contagem mínima de 100 evita que as unidades sanitárias de baixo volume sejam demasiado assinaladas
- Os pares de consistência podem ser modificados com base nos indicadores que está a analisar
-->
