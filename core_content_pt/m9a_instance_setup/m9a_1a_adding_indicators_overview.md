---
marp: true
theme: fastr
paginate: true
---

## Adicionar indicadores: uma tabela, quatro tipos

Todos os indicadores estão numa **única tabela**: **Dados → HMIS → Indicadores**.

<div class="columns-text-left">
<div>

| Tipo | Origem dos números |
|---|---|
| **Elemento DHIS2** | Uma importação DHIS2 |
| **Carregado** | Um ficheiro CSV |
| **Soma** | Os seus membros |
| **Calculado** | Uma fórmula (`anc4 / anc1`) |

Linhas **Especial** (`anc1`, `delivery`, `bcg`…): preencher, não recriar.

</div>
<div>

![w:100%](../../resources/screenshots/indicators_v2_en/02_indicator_list.png)

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- A sua instância já contém os indicadores SRMNIA-N prioritários. Pode não ter todos aqueles de que os seus relatórios precisam.
- Elemento DHIS2: um elemento de dados ou indicador do DHIS2, preenchido por uma importação DHIS2. Carregado: valores de um ficheiro CSV, carregados na página Importações. Soma: outros indicadores somados, calculada a partir dos membros. Calculado: uma fórmula, calculada pelo módulo Utilização dos serviços na geração do pacote.
- As linhas Especial são lidas pelos módulos pelo ID: preencha-as, não as recrie.
-->
