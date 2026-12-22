---
marp: true
theme: fastr
paginate: true
---

## Passo 3: importar os dados, quatro passos

**Dados → HMIS → Dados → Importações**, depois **Nova importação DHIS2**.

<div class="columns-text-left">
<div>

| Passo | Ação |
|---|---|
| **Indicadores** | Assinale os indicadores |
| **Hora** | **Agora**, **Uma vez, a uma hora definida**, ou **Recorrente** |
| **Configuração** | Mês de início, número de meses |
| **Rever e lançar** | Verifique, depois **Iniciar importação** |

</div>
<div>

![w:100%](../../resources/screenshots/m9a_setup/29_wizard_review_launch.png)

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- O assistente usa a ligação guardada; não há nada para escrever.
- Indicadores: a caixa de cima seleciona todos.
- Configuração define o intervalo de períodos: ano e mês de início, número de meses.
- Rever e lançar: verifique a ligação, os indicadores, a janela e o número de pares (elemento, mês).
- Desde a versão 1.76, o passo de revisão pergunta primeiro ao DHIS2 sobre a sua seleção. Avisa quando um ID aponta para uma fórmula do DHIS2 em vez de um elemento de dados, ou quando o DHIS2 já não conhece o ID.
-->
