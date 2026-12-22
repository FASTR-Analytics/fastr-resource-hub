---
marp: true
theme: fastr
paginate: true
---

## Quatro cadeias paralelas, vence a que melhor se ajusta

A CPN1 não é o único ponto de entrada. O FASTR faz o mesmo cálculo retroativo a partir de **quatro serviços diferentes**:

- **CPN1** → estima as gravidezes
- **Parto institucional** → estima os nados-vivos
- **BCG** → estima os nados-vivos *(apenas nacional)*
- **Penta1** → estima os lactentes elegíveis para a DPT

Cada ponto de entrada produz uma cascata completa. O FASTR compara depois as cadeias CPN1, parto e Penta1 com as Perspectivas da População Mundial das Nações Unidas e **mantém a cadeia cujo rácio mediano está mais próximo de 1,0**. A BCG fica fora desta escolha automática e só pode ser escolhida manualmente. A cadeia selecionada é depois aplicada de forma uniforme a todos os indicadores, para que as estimativas de cobertura em todo o país sejam internamente coerentes.
