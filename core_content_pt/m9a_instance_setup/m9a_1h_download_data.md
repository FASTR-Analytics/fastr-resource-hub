---
marp: true
theme: fastr
paginate: true
---

## Depois do lançamento: Atual, Histórico, Registo

<div class="columns-text-left">
<div>

A importação corre **no servidor**: pode fechar o separador ou terminar sessão.

- Separador **Atual**: progresso da importação
- Separador **Histórico**: fim, pares com sucesso ou falhados
- Separador **Registo** (página de dados HMIS): por indicador, meses com dados, última importação, meses falhados a repetir

O que teve sucesso é mantido. Poucas falhas: muitas vezes, sem dados DHIS2 nesse mês.

</div>
<div>

![w:100%](../../resources/screenshots/m9a_setup/24_ledger.png)

</div>
</div>

**Depois:** um administrador gera e fixa um pacote de resultados para os produtos usarem os novos dados.

<!--
NOTAS DO APRESENTADOR:
- Pode trabalhar noutra coisa durante a importação.
- Histórico: quando a importação terminou e quantos pares tiveram sucesso ou falharam.
- Uma importação mantém tudo o que teve sucesso; nada é revertido. Muitas falhas apontam para o mapeamento dos indicadores.
- O Registo permite repetir só os meses falhados.
- As importações mudam a instância; os produtos leem pacotes.
-->
