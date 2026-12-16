---
marp: true
theme: fastr
paginate: true
---

## Metodologia de seleção do denominador

O FASTR constrói **quatro cadeias de denominadores candidatas**, cada uma ancorada num serviço HMIS de ponto de entrada diferente (ANC1, partos, BCG, Penta1). Para cada cadeia, a plataforma:

1. **Calcula retroativamente a população do ponto de entrada**, combinando o volume do serviço HMIS com a cobertura do inquérito mais recente para esse serviço. (Exemplo: volume de ANC1 ÷ cobertura de ANC1 no inquérito → gravidezes estimadas.)
2. **Prolonga-a através da cascata demográfica**, usando parâmetros específicos do país — perda de gravidez, nados-mortos, mortalidade neonatal e pós-neonatal — para derivar as outras populações-alvo de que a cadeia precisa (nados-vivos, lactentes sobreviventes, etc.).

Para escolher entre as cadeias ANC1, parto e Penta1, a plataforma compara cada uma com as **Perspectivas da População Mundial das Nações Unidas (WPP da ONU)** a nível nacional, em todos os anos em que ambos existem, e seleciona a cadeia cujo rácio mediano face ao WPP da ONU está mais próximo de 1,0. A cadeia BCG é apenas nacional, pelo que fica fora da escolha automática e só pode ser escolhida manualmente.

**Uma cadeia, aplicada de forma uniforme.** A cadeia escolhida é depois usada para todos os indicadores e todos os níveis geográficos.

**Substituição pelo utilizador.** No módulo Estimativas de cobertura, um analista pode substituir a seleção automática com o parâmetro **Denominador a utilizar em todos os cálculos de cobertura** (`anc1`, `delivery`, `bcg` ou `penta1`) se considerações programáticas justificarem uma escolha diferente.

<!--
NOTAS DO APRESENTADOR:
- A lógica de seleção está na função select_best_chain() do m005.
- O WPP da ONU é a *âncora* usada para comparar as cadeias; os inquéritos NÃO são o critério de seleção.
- Rácio mediano mais próximo de 1,0 = cadeia cuja população calculada corresponde, em média, mais de perto ao WPP da ONU.
- Os rácios agrupam todos os anos em que existem tanto o valor da cadeia como o do WPP da ONU, para as gravidezes, os nados-vivos e os lactentes elegíveis para a DPT. A BCG não faz parte da escolha automática.
- Uma cadeia aplica-se a TODOS os indicadores da análise - não há cadeias diferentes por indicador.
- A mesma cadeia aplica-se a TODOS os níveis geográficos (nacional, admin2, admin3).
- Os utilizadores podem substituí-la manualmente através do parâmetro DENOMINATOR_CHAIN no m006.
-->
