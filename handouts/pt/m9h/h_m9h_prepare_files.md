---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Ficheiros</span> <span class="arrow">→</span> <span class="step">Configuração</span> <span class="arrow">→</span> <span class="step">Rondas</span> <span class="arrow">→</span> <span class="step">Importação</span> <span class="arrow">→</span> <span class="step">Ponderações</span> <span class="arrow">→</span> <span class="step">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Antes de começar: preparar os ficheiros do inquérito

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ O ficheiro de dados de uma ronda do inquérito, exportado do ODK ou da sua ferramenta de inquérito
- ☐ O questionário dessa ronda em formato XLSForm (um ficheiro Excel)
- ☐ O Excel ou um programa semelhante para abrir os dois ficheiros

<p class="sb-label">Porque é importante</p>

A plataforma lê o seu inquérito através destes dois ficheiros. A maior parte dos problemas de importação vem de um nome de coluna que não corresponde ao questionário, de um ID de unidade sanitária em falta ou de um código de resposta que o questionário não inclui. Dez minutos de verificação agora evitam uma importação falhada mais tarde.

</aside>
<div class="p1-main">

## O que vai fazer

Verificar que o ficheiro de dados e o questionário de uma ronda do inquérito são compatíveis e cumprem as poucas regras de que a plataforma precisa. Ainda não se carrega nada.

<h2 class="step-h"><span class="step-n">1</span><span>Conhecer os dois ficheiros</span></h2>

Cada ronda do inquérito é importada com dois ficheiros:

- **O ficheiro de dados**, um CSV (uma tabela simples guardada como texto, com vírgulas entre as colunas). Uma linha por unidade sanitária, uma coluna por pergunta do inquérito e uma coluna com o **ID da unidade sanitária**, o código que identifica cada unidade.
- **O questionário**, um XLSForm. É o formulário Excel usado pelo ODK e por ferramentas semelhantes, com uma folha **survey** (as perguntas) e uma folha **choices** (as opções de resposta e as suas etiquetas). A plataforma retira daqui os nomes das perguntas, o texto das perguntas e as etiquetas das respostas.

Use a versão do questionário que corresponde à ronda. Se a ronda 2 acrescentou ou alterou perguntas, importe a ronda 2 com o formulário da ronda 2.

<div class="screenshot-placeholder">
Captura de ecrã: um XLSForm aberto no Excel, folha survey com as colunas type, name e label, separador da folha choices visível (PT) → resources/screenshots/hfa_v2_pt/01_xlsform_survey_sheet.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Verificar os nomes das colunas</span></h2>

A plataforma associa cada coluna do ficheiro de dados a uma pergunta do formulário pelo nome.

- **Maiúsculas e minúsculas não fazem diferença.** `SERV_08B` no ficheiro corresponde à pergunta `serv_08b`. Na plataforma, todas as variáveis do inquérito ficam guardadas em minúsculas.
- **Os caminhos de grupo do ODK são aceites.** Uma coluna chamada `section_a/SERV_08B` é associada pela parte que vem depois da última barra, por isso corresponde a `serv_08b`.
- **Duas colunas não podem corresponder à mesma pergunta.** Se o ficheiro tiver `serv_08b` e `SERV_08B`, a importação é interrompida e indica as duas.
- **Duas perguntas não podem diferir apenas em maiúsculas e minúsculas**, como `Q1` e `q1`. A importação é interrompida.

Alguns nomes estão reservados porque a própria plataforma os usa. Uma pergunta não se pode chamar `and`, `or`, `not`, `in`, `abs`, `coalesce` ou `nullif`, nem ter o nome de uma palavra da linguagem R, como `if`, `else`, `for`, `while` ou `function`, nem `weight`, `time_point` ou `facility_id`. Se o seu formulário tiver um destes nomes, mude o nome da pergunta no formulário e da coluna no ficheiro de dados antes de importar.

<!-- TO CONFIRM: are question names starting with admin_area_ or facility_ also refused at import, or only unusable in indicator code? -->

<h2 class="step-h"><span class="step-n">3</span><span>Verificar as respostas</span></h2>

- **As perguntas de texto não são usadas.** As respostas de texto livre, como uma caixa "outro, especifique", não se tornam variáveis. As perguntas de sim/não, de escolha única, de escolha múltipla e numéricas tornam-se variáveis.
- **Uma pergunta de escolha múltipla dá uma variável por opção.** Cada variável vale 1 se a opção foi assinalada e 0 se não foi. Para a pergunta `sh_03` com as opções `c` e `x`, obtém `sh_03_c` e `sh_03_x`.
- **Todos os códigos de resposta têm de estar na folha choices.** Numa pergunta de escolha múltipla, um código que falte na lista de opções do formulário é ignorado sem qualquer mensagem. Isto acontece muitas vezes com opções que um país acrescentou ao questionário, mas não ao formulário.
- **Mantenha as etiquetas das respostas em palavras**, como "Não sabe" ou "Não se aplica". A plataforma usa estas etiquetas para reconhecer as respostas que não são um verdadeiro sim ou não.

<!-- TO CONFIRM: are date, calculate and other XLSForm question types also left out, like text? -->

<div class="screenshot-placeholder">
Captura de ecrã: a folha choices de um XLSForm, com as colunas list_name, name e label e uma opção "Não sabe" (PT) → resources/screenshots/hfa_v2_pt/02_xlsform_choices_sheet.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Verificar as unidades sanitárias</span></h2>

- Todas as linhas têm um ID de unidade sanitária. As linhas sem ID ficam fora da importação.
- Cada unidade sanitária aparece uma só vez. Se uma unidade foi entrevistada duas vezes, a importação pergunta qual das linhas manter. Pode deixar como está, mas é mais rápido saber isto com antecedência.
- O ficheiro tem uma coluna para cada nível de zona administrativa abaixo do país (por exemplo, região e distrito), escrita da mesma forma em todas as linhas.
- O tipo e a propriedade da unidade sanitária, se quiser resultados desagregados por eles, são colunas do ficheiro.

<div class="screenshot-placeholder">
Captura de ecrã: o ficheiro de dados aberto no Excel, com as colunas de ID da unidade sanitária, região, distrito e tipo de unidade, seguidas das colunas das perguntas (PT) → resources/screenshots/hfa_v2_pt/03_csv_columns.png
</div>

## Ponto de verificação

Antes de carregar os ficheiros, pode responder sim a cada um destes pontos:

- O ficheiro de dados é um CSV com uma linha por unidade sanitária e uma coluna de ID da unidade
- O questionário é um XLSForm com uma folha **survey** e uma folha **choices**, na versão usada nesta ronda
- Nenhuma pergunta usa um nome reservado
- Não há duas colunas nem duas perguntas que difiram apenas em maiúsculas e minúsculas
- Todos os códigos de escolha múltipla presentes nos dados estão na folha choices
- As entrevistas de teste e as entrevistas incompletas foram retiradas ou são fáceis de identificar através de uma coluna (pode filtrá-las durante a importação)

## O que pode correr mal

- **O questionário é um ficheiro Word ou uma tabela Excel que não é um XLSForm.** A plataforma ainda não aceita este formato. Converta-o primeiro num XLSForm com uma folha **survey** e uma folha **choices**. <!-- TO CONFIRM: who helps countries convert a Word or Excel questionnaire (FASTR team contact)? -->
- **Nenhuma coluna corresponde ao formulário.** A importação é interrompida de imediato. Provavelmente escolheu o formulário de outro inquérito ou de outra ronda.

## A seguir

**Configurar o HFA**: indicar à plataforma quantos níveis de zona administrativa o seu inquérito usa e que colunas de unidade sanitária contém.
