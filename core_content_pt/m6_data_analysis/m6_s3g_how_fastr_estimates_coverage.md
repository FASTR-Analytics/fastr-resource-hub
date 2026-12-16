---
marp: true
theme: fastr
paginate: true
---

## Como o FASTR estima a cobertura

Juntando as peças, o FASTR estima a cobertura em três passos:

1. **Construir os denominadores de várias formas.** Calcular retroativamente as populações-alvo a partir de cada ponto de entrada HMIS de rotina (ANC1, parto institucional, BCG, Penta1), combinando os volumes de serviços com os valores de cobertura dos inquéritos. *Exemplo: 10.000 consultas ANC1 com uma cobertura de 80% no inquérito implicam ~12.500 gravidezes.* Em paralelo, derivar denominadores a partir das projeções demográficas da ONU.

2. **Selecionar a melhor cadeia.** Comparar, ano a ano, os denominadores das cadeias ANC1, parto e Penta1 com os projetados pela ONU. A cadeia cujo rácio mediano está mais próximo de 1,0 é mantida e aplicada de forma uniforme a todos os indicadores.

3. **Projetar a cobertura para a frente.** Ancorar no último valor de inquérito disponível e aplicar as tendências anuais do HMIS para prolongar as estimativas de cobertura pelos anos posteriores ao inquérito.

> Os inquéritos ancoram o cálculo retroativo; o WPP da ONU arbitra entre as cadeias; as tendências do HMIS levam a estimativa para a frente.
