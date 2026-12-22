---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Saída de deteção de outlier

<div class="output-layout">
<div class="output-viz">

![Outliers output](../../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**O que você vê:** Mapa de calor mostrando a proporção de valores sinalizados como discrepantes por indicador e região.

**Fórmula:** % de valores atípicos = (valores sinalizados / valores totais) × 100

**Interpretação:** Taxas elevadas podem indicar erros de introdução de dados ou eventos legítimos, como campanhas. Rever os registos das unidades sanitárias para distinguir entre os dois.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A presença de outliers examina se um ponto de dados numa série de valores é extremo (seja anormalmente alto ou baixo) em relação a outros na série
- Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade dos dados
- Para a análise FASTR, os valores atípicos são valores muito afastados do volume habitual de serviços comunicado pela unidade sanitária. A maioria dos valores sinalizados é invulgarmente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100
- Os valores anómalos são identificados através da avaliação da variação dentro da unidade sanitária nos relatórios mensais para cada indicador
- Um outlier é definido como: um valor a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana da unidade sanitária para o indicador, OU um valor que representa mais de 80% do volume da unidade sanitária para esse indicador nos últimos 12 meses
- E para o qual: o volume não está em falta e o volume é maior que 100
- Para a análise FASTR, o período de tempo considerado para identificar os valores atípicos utilizando a abordagem MAD abrange todo o conjunto de dados. Isto significa que, se o conjunto de dados incluir cinco anos de dados, o valor mediano para cada indicador será calculado ao longo de todo o período de cinco anos
- Para a análise FASTR, a abordagem proporcional utiliza uma janela móvel dos últimos 12 meses: a contagem de cada mês é comparada com o total desse mês e dos 11 meses anteriores. No início dos dados, quando existem menos meses, o total abrange apenas os meses disponíveis
- A regra do MAD mede a distância à mediana nos dois sentidos, pelo que um mês muito abaixo do nível habitual da unidade sanitária também pode ser sinalizado. O limiar de contagem de 100 exclui a maioria dos meses baixos: um mês baixo só é sinalizado em unidades sanitárias cujo volume habitual é elevado
- Os dados em falta num sistema DHIS2 podem dever-se à não comunicação ou à comunicação de zero serviços prestados (os zeros não são frequentemente armazenados no DHIS2). Não podemos distinguir entre dados em falta devido à não comunicação e dados em falta devido à comunicação de zero serviços. Como tal, os valores em falta são excluídos da análise
- Restringimos a deteção de valores atípicos a volumes de serviços superiores a 100, uma vez que tal ajuda a concentrarmo-nos em dados significativos, estáveis e operacionalmente importantes. Reduz o ruído devido à volatilidade dos pequenos volumes e concentra-se nos valores anómalos com maior impacto (por exemplo, os grandes volumes são susceptíveis de ter implicações mais significativas na análise)
-->
