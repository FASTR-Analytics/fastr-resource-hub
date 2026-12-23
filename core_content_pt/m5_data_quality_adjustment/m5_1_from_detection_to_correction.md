---
marp: true
theme: fastr
paginate: true
---

## Da deteção à correção

<div class="columns">
<div>

O módulo Avaliação da qualidade dos dados assinalou os problemas: valores extremos, relatórios em falta, inconsistências internas. O módulo Ajustes da qualidade dos dados continua a partir daí.

Em vez de descartar os valores assinalados, o FASTR substitui-os por estimativas a partir do histórico de cada unidade sanitária, como substituir uma leitura de contador ilegível pela média dos meses vizinhos. As análises de utilização de serviços e de cobertura partem assim de dados mais limpos.

</div>
<div>

Para apoiar a transparência, o FASTR produz **quatro conjuntos de dados paralelos**:

- **Não ajustados:** valores originais comunicados
- **Outliers ajustados:** valores extremos substituídos
- **Completude ajustada:** valores em falta imputados
- **Ajustados:** todas as correções aplicadas

Os próximos slides apresentam cada ajuste e o seu resultado.

</div>
</div>
