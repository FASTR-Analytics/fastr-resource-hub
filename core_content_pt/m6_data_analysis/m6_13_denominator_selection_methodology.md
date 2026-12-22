---
marp: true
theme: fastr
paginate: true
---

## Seleção do denominador

O FASTR constrói **quatro cadeias de denominadores candidatas**, uma por ponto de entrada HMIS (ANC1, partos, BCG, Penta1). Para cada cadeia, a plataforma:

1. **Calcula retroativamente a população do ponto de entrada**: volume HMIS ÷ cobertura do inquérito mais recente (ex.: volume de ANC1 ÷ cobertura de ANC1 → gravidezes)
2. **Prolonga-a pela cascata demográfica** com os parâmetros do país para obter as outras populações-alvo

As cadeias ANC1, parto e Penta1 são comparadas com o **WPP da ONU** a nível nacional. A cadeia cujo rácio mediano face ao WPP da ONU está mais próximo de 1,0 aplica-se a todos os indicadores e níveis. A BCG só se escolhe manualmente.

**Substituição pelo utilizador:** o parâmetro **Denominador a utilizar em todos os cálculos de cobertura** das Estimativas de cobertura substitui a escolha automática.

<!--
NOTAS DO APRESENTADOR:
- A lógica de seleção está na função select_best_chain() do m005.
- WPP da ONU = Perspetivas da População Mundial das Nações Unidas (UN World Population Prospects).
- Parâmetros da cascata: perda de gravidez, nados-mortos, mortalidade neonatal e pós-neonatal.
- O WPP da ONU é a *âncora* usada para comparar as cadeias; os inquéritos NÃO são o critério de seleção.
- Rácio mediano mais próximo de 1,0 = cadeia cuja população calculada corresponde, em média, mais de perto ao WPP da ONU.
- Os rácios agrupam todos os anos em que existem tanto o valor da cadeia como o do WPP da ONU, para as gravidezes, os nados-vivos e os lactentes elegíveis para a DPT. A cadeia BCG é apenas nacional e não faz parte da escolha automática.
- A cascata dá as outras populações de que a cadeia precisa: nados-vivos, lactentes sobreviventes, etc.
- Uma cadeia aplica-se a TODOS os indicadores da análise - não há cadeias diferentes por indicador.
- A mesma cadeia aplica-se a TODOS os níveis geográficos (nacional, admin2, admin3).
- Valores da substituição: `anc1`, `delivery`, `bcg` ou `penta1`. Um analista substitui a escolha automática quando considerações programáticas justificam outra cadeia (parâmetro DENOMINATOR_CHAIN no m006).
-->
