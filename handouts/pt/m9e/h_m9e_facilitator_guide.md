---
marp: true
theme: fastr-handout
paginate: true
class: facilitator
footer: "FASTR · Relatório de perturbações · Facilitador"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Guia do facilitador — Relatório de perturbações

<p class="meta-line"><strong>Guia do facilitador</strong> · <strong>Relatório de perturbações</strong> · <strong>4 atividades · ~180–240 min</strong></p>

## Objetivo

É a síntese das atividades de análise. As equipas produzem um relatório de perturbações completo com o Assistente de IA, depois verificam-no, refinam-no e fazem revisão por pares. Reúne tudo o que precede na formação — construir um relatório à mão, fazer prompts, e verificar — e aplica-o a um verdadeiro produto. O módulo pressupõe que os participantes já fizeram a construção manual do relatório e a atividade de prompting; se não fizeram, abrande no passo do prompt.

No final, cada equipa deve ter um relatório de perturbações verificado e refinado que poderia apresentar a um decisor, e uma noção clara do que a IA redigiu por oposição àquilo de que a equipa é responsável.

## A sessão num relance

| # | Atividade | Duração | Formato |
|---|-----------|---------|---------|
| 1 | Criar o relatório com a IA | ~60 min | Equipa (um condutor) |
| 2 | Verificar o resultado | ~20 min | Equipa |
| 3 | Refinar | ~40 min | Equipa |
| 4 | Revisão por pares e apresentação | ~40 min | Equipa ↔ equipa |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Conduzir a sessão

**Preparação.** Confirme que cada equipa tem uma instância carregada e concluiu as atividades de prompting e de relatório manual. Tenha a Biblioteca de prompts aberta na conta de demonstração para mostrar a primeira execução ao vivo. Esta é a atividade mais longa da formação — planeie 3 a 4 horas e proteja-a de qualquer compressão.

**Como demonstrar.** Demonstre a primeira execução do prompt antes de as equipas começarem: abra a Biblioteca de prompts, corra o Prompt 1, e responda às perguntas da IA no ecrã. Depois deixe as equipas trabalhar. A geração demora 5–10 minutos por construção, por isso integre a discussão da lista de verificação nesse tempo de espera em vez de deixar a sala parada.

**Agrupamento.** As equipas trabalham em pequenos grupos com um **condutor** no teclado e os restantes em revisão. Rode o condutor entre secções, se o tempo permitir, para mais de uma pessoa praticar os prompts.

**Ritmo.** A atividade 1 (geração) monta tudo o resto; não apresse o passo dos agrupamentos dentro dela. Se a sessão se alongar, comprima a atividade 3 (refinar) em vez da atividade 2 (verificar) — um relatório não verificado é pior do que um menos polido.

**A mensagem a transmitir.** A IA redige; a equipa é responsável. Reforce a verificação em cada passo, não só na atividade 2.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## As atividades

### 1. Criar o relatório com a IA · ~60 min · equipa

**O que acontece.** As equipas geram o relatório base a partir de um prompt pronto (Prompt 1 nacional, ou Prompt 4 subnacional): criar a apresentação → abrir o AI Assistant → escolher o prompt → responder às perguntas (período, subtítulo, agrupamentos, mortalidade) → rever agrupamentos → confirmar → deixar construir.

**Demonstrar.** Corra o Prompt 1 no ecrã e responda às perguntas da IA, parando no passo dos **agrupamentos** — mostre como é um agrupamento ponderado, porque é ele que determina se o relatório se lê com clareza.

**Diga algo como.** *«Depois de começar a construir, não cliquem num diapositivo — interrompe a construção. Levem tempo nos agrupamentos; um agrupamento apressado dá um relatório confuso.»*

**Como é um bom resultado.** Um relatório completo construído a partir de agrupamentos ponderados, com o condutor a escrever as respostas acordadas em vez de todo o grupo de uma vez.

**Atenção a.**
- Equipas a clicar num diapositivo a meio da geração — diga-lhes para aguardar.
- Agrupamentos apressados — dediquem-lhes tempo real.
- Todo o grupo a falar por cima do condutor — uma pessoa escreve as respostas acordadas.
- Equipas a abrir a biblioteca de prompts sem preparação. Peça a cada equipa que acorde em voz alta país, período, agrupamentos de indicadores e público *antes* de abrir o prompt. Cinco minutos de acordo aqui poupam trinta minutos de regeneração mais tarde.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 2. Verificar o resultado · ~20 min · equipa

**O que acontece.** Uma verificação em duas passagens antes de o relatório ser usado. **Passagem 1**: corra o **Prompt 5: Review slide deck** — a IA verifica a sua própria apresentação contra os dados (números, nomes de indicadores, hedging, consistência). **Passagem 2**: a equipa percorre a lista manual para o que só ela pode saber — se os agrupamentos fazem sentido, se uma perturbação é real ou explicada por um acontecimento local, se falta contexto local.

**Demonstrar.** Corra o Prompt 5 uma vez no ecrã para as equipas verem como é a auto-revisão da IA. Depois mostre uma interpretação lida em voz alta contra o seu gráfico — modele a verificação das palavras contra a linha, não o tom da escrita.

**Diga algo como.** *«O Prompt 5 apanha erros mecânicos. Não pode saber se uma "perturbação" é real ou apenas um centro que fechou para obras — esse é o vosso trabalho, na segunda passagem. As duas passagens importam.»*

**Como é um bom resultado.** O Prompt 5 foi corrido e os problemas sinalizados corrigidos; depois cada diapositivo foi lido pela equipa com as discrepâncias entre texto e gráfico apanhadas e anotadas para o passo de refinamento.

**Atenção a.**
- Equipas a parar depois do Prompt 5 — a passagem da IA só verifica a apresentação contra si própria. A passagem manual é que apanha o contexto local.
- Equipas a confiar na IA por soar confiante — façam-nas ler as interpretações em voz alta e confrontar com o gráfico.

### 3. Refinar · ~40 min · equipa

**O que acontece.** Formatação mais secções opcionais via Prompt 2 (regional) e Prompt 3 (qualidade dos dados): polir para o público, acrescentar as secções regional e/ou AQD, e verificar cada nova secção à medida que é acrescentada.

**Demonstrar.** Mostre a adição de uma secção com o Prompt 2 ou 3, depois a sua verificação imediata — reforçando que cada nova secção recebe a mesma verificação que o relatório base.

**Diga algo como.** *«Acrescentem só o que um decisor precisa. Mais secções não fazem um relatório melhor — só um mais longo.»*

**Como é um bom resultado.** Um relatório polido para o seu público, só com as secções extra úteis à decisão, cada uma verificada.

**Atenção a.**
- Equipas a acrescentar todas as secções «por segurança» — oriente-as para o que o público realmente precisa.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 4. Revisão por pares e apresentação · ~40 min · equipa ↔ equipa

**O que acontece.** As equipas trocam relatórios, revêm-nos como um leitor novo, e apresentam feedback: ler a frio (a mensagem é clara? um decisor agiria?), anotar dois pontos fortes e duas sugestões, apresentar, depois discussão em grupo.

**Demonstrar.** Modele um feedback útil por oposição a um vago, para as equipas visarem sugestões específicas ancoradas num diapositivo.

**Diga algo como.** *«Liguem cada sugestão a um diapositivo específico. "O título do diapositivo 3 não é uma conclusão" ajuda; "tornem-no mais claro" não.»*

**Como é um bom resultado.** Cada equipa dá a outra dois pontos fortes concretos e duas sugestões acionáveis ancoradas num diapositivo.

**Atenção a.**
- Feedback vago — insista em sugestões específicas ligadas a um diapositivo.

## Para encerrar

Este relatório é o principal produto da formação. Encerre reforçando a divisão de tarefas que o produziu: a IA redigiu depressa, e são a verificação e o conhecimento local da equipa que o tornam fiável o suficiente para apresentar.
