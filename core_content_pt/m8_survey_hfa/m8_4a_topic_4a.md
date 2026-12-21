---
marp: true
theme: fastr
paginate: true
---

## Uma ronda do inquérito é um ponto temporal

Cada ronda do inquérito telefónico é guardada como um **ponto temporal**: uma etiqueta, como "Ronda 3", e um mês.

- Uma ronda é importada a partir de dois ficheiros: o **ficheiro de dados**, com uma linha por unidade sanitária, e o **questionário XLSForm** que o produziu.
- A importação constrói e atualiza a lista de unidades sanitárias HFA: zonas administrativas, tipo de unidade, propriedade.
- Importar de novo uma ronda substitui os dados dessa ronda. As outras rondas não são alteradas.
- As **ponderações de amostragem** são carregadas por ronda, depois dos dados.

> A ordem das rondas na página **Pontos temporais** é a ordem utilizada nos resultados.

<!--
PRESENTER NOTES:
- As perguntas de escolha múltipla dão origem a uma variável sim/não por opção. As perguntas de texto não são guardadas.
- O assistente de importação tem seis etapas; é na etapa Alterações que se mantêm ou atualizam os atributos das unidades.
- Folhetos: 03 Adicionar uma ronda do inquérito, 04 Importar uma ronda do inquérito, 05 Adicionar as ponderações de amostragem.
-->
