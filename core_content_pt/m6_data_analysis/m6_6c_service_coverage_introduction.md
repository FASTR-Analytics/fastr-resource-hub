---
marp: true
theme: fastr
paginate: true
---

## Processo analítico em duas partes

O módulo de estimativa da cobertura funciona em duas partes sequenciais:

| Parte | Componentes |
|------|------------|
| **Parte 1: Denominadores de cobertura** | Construir cadeias de denominadores candidatas, combinando os volumes do HMIS com a cobertura dos inquéritos em cada ponto de entrada e alargando-as depois com taxas demográficas. Comparar as cadeias ANC1, parto e Penta1 com o WPP da ONU a nível nacional e selecionar a cadeia cujo rácio mediano face ao WPP da ONU está mais próximo de 1,0 (a BCG só pode ser escolhida manualmente). |
| **Parte 2: Estimativas de cobertura** | Aplicar a cadeia selecionada a todos os indicadores. Projetar os valores dos inquéritos para os anos pós-inquérito usando as variações anuais do HMIS. Gerar as estimativas finais de cobertura a nível nacional e subnacional. |

<!--
NOTAS DO APRESENTADOR:
- Cobertura = serviços / população-alvo - o desafio é conhecer a população-alvo
- O HMIS usa normalmente populações de área de influência, que são frequentemente inexatas
- A nossa abordagem: derivar denominadores dos volumes do HMIS e da cobertura dos inquéritos e depois escolher uma cadeia comparando-a com o WPP da ONU
- A Parte 1 calcula os denominadores e escolhe a cadeia, a Parte 2 gera as estimativas
- Isto permite acompanhar as tendências e as disparidades subnacionais na cobertura
-->
