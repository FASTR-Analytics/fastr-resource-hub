---
marp: true
theme: fastr
paginate: true
---

## Outliers

A presença de outliers examina se um ponto de dados numa série de valores é extremo (ou anormalmente alto ou baixo) em relação a outros na série.

Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade de dados.

Para a análise FASTR, identificamos valores muito afastados do volume habitual de serviços comunicado pela unidade sanitária. A maioria dos valores sinalizados é suspeitosamente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100.

<!--
NOTAS DO APRESENTADOR:
- A presença de outliers examina se um ponto de dados numa série de valores é extremo (seja anormalmente alto ou baixo) em relação a outros na série
- Os outliers podem ser o resultado de mudanças nas actividades programáticas (como uma campanha intensificada) ou podem ser problemas de qualidade dos dados
- Para a análise FASTR, os valores atípicos são valores muito afastados do volume habitual de serviços comunicado pela unidade sanitária. A maioria dos valores sinalizados é invulgarmente elevada; um valor invulgarmente baixo também pode ser sinalizado, mas apenas se a contagem continuar acima de 100
- Os valores anómalos são identificados através da avaliação da variação dentro da unidade sanitária nos relatórios mensais para cada indicador
- Um outlier é definido como: um valor a mais de 10 vezes o desvio absoluto mediano (MAD) da mediana da unidade sanitária para o indicador, OU um valor que representa mais de 80% do volume da unidade sanitária para esse indicador nos últimos 12 meses
- E para o qual: o volume não está em falta e o volume é maior que 100
-->
