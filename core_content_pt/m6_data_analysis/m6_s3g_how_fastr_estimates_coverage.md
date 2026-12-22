---
marp: true
theme: fastr
paginate: true
---

## Como o FASTR estima a cobertura

1. **Construir os denominadores de várias formas.** Calcular retroativamente as populações-alvo a partir de cada ponto de entrada HMIS (CPN1, parto institucional, BCG, Penta1) com a cobertura dos inquéritos. *Exemplo: 10.000 consultas CPN1 com 80% de cobertura no inquérito implicam ~12.500 gravidezes.* Em paralelo, derivar denominadores das projeções demográficas da ONU.

2. **Selecionar a melhor cadeia.** Comparar, ano a ano, as cadeias CPN1, parto e Penta1 com os denominadores projetados pela ONU. A cadeia cujo rácio mediano está mais próximo de 1,0 é mantida para todos os indicadores.

3. **Projetar a cobertura.** A partir do último valor de inquérito, aplicar as tendências anuais do HMIS aos anos posteriores ao inquérito.

> Os inquéritos ancoram o cálculo retroativo; o WPP da ONU arbitra entre as cadeias; as tendências do HMIS prolongam a estimativa.
