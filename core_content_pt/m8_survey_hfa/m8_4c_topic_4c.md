---
marp: true
theme: fastr
paginate: true
---

## Respostas que não são respostas reais

Alguns códigos de resposta não significam sim nem não: **não sabe**, **recusou**, **não se aplica**, **outro**. A plataforma reconhece-os a partir das etiquetas das respostas no questionário.

- Teste diretamente a resposta "sim": `x == 1`. Nunca `x != 2` ("diferente de não"), que faz contar "não sabe" como sim.
- Por predefinição, um **não sabe** num indicador sim/não fica excluído: a unidade sai desse indicador. Uma definição do módulo permite, em vez disso, contá-lo como "não".
- Um **não se aplica** é atualmente contado como uma resposta, pelo que `x == 1` o conta como "não". Utilize um filtro para excluir essas unidades.

> A **taxa de "não sabe"** e a **taxa de dados em falta** mostram em quantas unidades cada indicador assenta realmente.

<!--
PRESENTER NOTES:
- Contar "não sabe" como sim ou como não altera o resultado; é o erro mais frequente no código dos indicadores.
- O tratamento de "não se aplica" está em discussão com a equipa HFA; confirme antes de apresentar.
- Folheto: 07 Escrever e verificar o código dos indicadores.
-->
