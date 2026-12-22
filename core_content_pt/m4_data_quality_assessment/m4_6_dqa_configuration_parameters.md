---
marp: true
theme: fastr
paginate: true
---

## Módulo AQD: parâmetros de configuração

- **Limiar de proporção para a deteção de valores atípicos**: limiar de contribuição proporcional para sinalizar uma unidade-mês como valor atípico
- **Limiar mínimo de contagem para consideração**: contagem mínima para uma unidade-mês ser considerada valor atípico
- **Número de MADs**: um valor é atípico se estiver a mais de X desvios absolutos medianos (MAD) da mediana da unidade sanitária para o indicador
- **Indicadores submetidos à AQD**: indicadores avaliados quanto a valores atípicos e completude, incluídos na pontuação AQD
- **Pares de coerência utilizados**: pares de indicadores usados na consistência (intervalos de rácios fixados no módulo)
- **Nível administrativo utilizado para associar as unidades sanitárias à coerência geográfica correspondente**: nível administrativo em que a consistência é avaliada (predefinição admin_area_3)

<!--
NOTAS DO APRESENTADOR:
- Um administrador define estes parâmetros em **Predefinições dos módulos** (em **Resultados**); aplicam-se a todos os pacotes de resultados gerados a partir desse momento
- Os valores padrão funcionam bem para a maioria dos contextos, mas podem ser personalizados
- O multiplicador MAD de 10 é conservador - apenas assinala os valores extremos
- A contagem mínima de 100 evita que as unidades sanitárias de baixo volume sejam demasiado assinaladas
- Os pares de consistência podem ser modificados com base nos indicadores que está a analisar
-->
