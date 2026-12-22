---
marp: true
theme: fastr
paginate: true
---

## Derivar denominadores a partir dos pontos de entrada

Cada indicador HMIS (CPN1, partos, BCG, Penta1) serve de **ponto de entrada** para calcular denominadores. A partir de qualquer ponto de entrada, a cascata deriva outras populações nos dois sentidos:

- **Para a frente:** aplicar taxas de mortalidade/perda para descer na cascata
  - *Exemplo:* elegíveis para a DPT → elegíveis para Sarampo1 → elegíveis para Sarampo2
- **Para trás:** inverter as taxas de mortalidade (voltar a somar as mortes) para subir na cascata
  - *Exemplo:* Penta1 → nados-vivos → nascimentos → gravidezes

Isto dá-nos **várias estimativas independentes do denominador** para cada população-alvo. A plataforma mantém depois uma cadeia, comparando as cadeias CPN1, parto e Penta1 com o WPP da ONU.

<!--
NOTAS DO APRESENTADOR:
- Cada indicador HMIS pode servir de ponto de entrada para o cálculo do denominador
- A cascata funciona nos dois sentidos - para a frente e para trás
- Para a frente: aplicar taxas de mortalidade para obter as populações a jusante
- Para trás: inverter a lógica (voltar a somar as mortes) para obter as populações a montante
- Exemplo: a partir da Penta1, pode estimar-se os nados-vivos, depois os nascimentos e depois as gravidezes
- Vários pontos de entrada dão-nos várias estimativas independentes do denominador
- Ter várias estimativas permite compará-las; é mantida uma cadeia, a mais próxima do WPP da ONU
-->
