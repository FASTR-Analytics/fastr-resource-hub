---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step done">Importação</span> <span class="arrow">→</span> <span class="step done">Ponderações</span> <span class="arrow">→</span> <span class="step done">Indicadores</span> <span class="arrow">→</span> <span class="step done">Código</span> <span class="arrow">→</span> <span class="step current">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Rever os indicadores com o assistente de IA

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ O conjunto de indicadores está carregado e sabe ler o código (*Escrever e verificar o código dos indicadores*)
- ☐ Tem o questionário à mão
- ☐ Em cada mesa, uma pessoa trabalha com a IA e as outras verificam

<p class="sb-label">Porque é importante</p>

Um conjunto completo tem centenas de indicadores. O assistente de IA consegue compará-los todos com o inquérito de uma só vez e corrigir a maior parte dos problemas. Mas não conhece o seu país. Cada indicador continua a precisar de uma pessoa que leia o que a IA fez e o marque como verificado.

</aside>
<div class="p1-main">

## O que vai fazer

Ler a coluna **Verificação**, pedir à IA que verifique o conjunto e depois percorrer as alterações dela uma a uma, marcando cada indicador como verificado.

<h2 class="step-h"><span class="step-n">1</span><span>Ler a coluna Verificação</span></h2>

Cada indicador passa por três estados:

1. **Requer verificação pela IA**: ninguém o verificou ainda, ou foi alterado desde então.
2. **Requer verificação humana**: a IA já o verificou. A IA indica também quanta atenção precisa: **verificar com atenção** ou **verificação rápida**.
3. **Verificado**: uma pessoa verificou-o.

Um indicador volta a **Requer verificação pela IA** quando alguém guarda uma alteração com **Guardar** ou **Guardar e fechar**, quando uma nova importação de dados substitui uma ronda para a qual o indicador tem código, ou quando se elimina uma categoria, uma categoria de serviço ou um item de variante que ele utiliza.

**Como funciona a verificação**, na barra superior, abre uma breve explicação destes estados.

<div class="screenshot-placeholder">
Captura de ecrã: separador Indicadores com a caixa acima da tabela (número de indicadores que requerem verificação pela IA e verificação humana, Pedir à IA para verificar, Verificar as alterações da IA) e a coluna Verificação (PT) → resources/screenshots/hfa_v2_pt/40_verification_box_column.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Pedir à IA que verifique</span></h2>

Enquanto houver indicadores por verificar, uma caixa acima da tabela indica quantos requerem verificação pela IA e quantos requerem verificação humana. Clique em **Pedir à IA para verificar**. O assistente de IA abre numa nova conversa e trabalha sozinho em todo o conjunto:

- verifica cada indicador que requer verificação pela IA, comparando-o com o inquérito, e corrige-o ou regista que está certo;
- acrescenta indicadores para as perguntas do inquérito que nenhum indicador usa ainda;
- organiza o conjunto, categoria a categoria;
- depois de cada parte do trabalho, diz numa ou duas linhas o que alterou.

Só lhe pergunta o que o inquérito não permite responder, e pergunta sempre antes de eliminar alguma coisa. Leia a pergunta e responda com base no que sabe do inquérito do seu país. Se não souber, diga-o: o indicador fica para uma pessoa decidir.

Um conjunto grande demora algum tempo. Se a IA parar antes de terminar, escreva "continua" no chat ou clique de novo em **Pedir à IA para verificar**. Ela retoma o que falta.

Também pode pedir-lhe diretamente no chat, por exemplo, que mude o nome de uma categoria ou a ordem do conjunto.

<div class="screenshot-placeholder">
Captura de ecrã: painel do assistente de IA durante a verificação, com um breve resumo do que alterou e uma pergunta ao utilizador (PT) → resources/screenshots/hfa_v2_pt/41_ai_verifying.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Percorrer as alterações da IA</span></h2>

Clique em **Verificar as alterações da IA**. O editor abre no primeiro indicador que requer verificação humana, pela ordem do conjunto. A barra superior mostra onde está, por exemplo "3 de 48", com **Anterior** e **Seguinte**.

A caixa no topo da coluna da esquerda mostra o estado e a nota da IA: o que alterou e o que deve ver, ou porque deixou o indicador como estava. Quando a IA alterou o indicador, **Mostrar alterações** abre o indicador antes das alterações da IA, à esquerda, e depois delas, à direita, com as diferenças realçadas. Num indicador criado pela IA, o lado esquerdo fica vazio. **Fechar** volta ao editor.

Para cada indicador:

1. Leia a nota e, se existir, clique em **Mostrar alterações**.
2. Leia as etiquetas e o código ao lado do questionário.
3. Se estiver certo, clique em **Marcar como verificado**. Abre-se o indicador seguinte.
4. Se estiver errado, corrija-o e clique em **Marcar como verificado**. A sua alteração fica guardada e conta como verificada.
5. Se não devia existir, clique em **Eliminar**. Abre-se o indicador seguinte.

**Anterior** e **Seguinte** ficam a cinzento enquanto houver alterações por guardar. Primeiro guarde, cancele ou marque como verificado.

<div class="screenshot-placeholder">
Captura de ecrã: editor em modo de revisão, barra superior com "3 de 48", Anterior, Seguinte e Marcar como verificado; caixa de verificação com a nota da IA e Mostrar alterações (PT) → resources/screenshots/hfa_v2_pt/42_verify_ai_edits.png
</div>

<div class="screenshot-placeholder">
Captura de ecrã: janela Mostrar alterações, antes à esquerda e depois à direita, com as alterações realçadas (PT) → resources/screenshots/hfa_v2_pt/43_show_changes.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Saber o que verificar com atenção</span></h2>

É o seu nome que fica nos resultados, não o da IA. Uma **verificação rápida** basta para um novo item de uma família, igual aos outros itens dessa família, como mais um medicamento em "medicamento disponível". Leia devagar, com o questionário, quando:

- a etiqueta tem "entre", um período de tempo ou uma unidade, e o código ou o filtro têm de corresponder;
- o código usa `!=`, um código especial como "não sabe", ou uma escala de concordância;
- o indicador é diferente dos outros da sua família, ou não tem família;
- o código muda de uma ronda para outra;
- o indicador é um índice, ou refere outros indicadores;
- o tipo e a agregação não são sim/não com média;
- foi a IA que o criou.

Encare **verificar com atenção** como um pedido, não como um veredicto. A IA também pode deixar passar um problema e indicar **verificação rápida**.

<h2 class="step-h"><span class="step-n">5</span><span>Quando Marcar como verificado não funciona</span></h2>

Se o indicador foi alterado depois de o abrir, por exemplo porque a IA guardou outra alteração, **Marcar como verificado** mostra uma mensagem e não o marca. Feche-o e abra-o de novo para ver a versão mais recente.

## Ponto de verificação

É capaz de:

- Nomear os três estados de verificação e dizer o que faz um indicador voltar ao primeiro
- Lançar a revisão pela IA e retomá-la quando se interrompe
- Percorrer as alterações da IA com **Mostrar alterações**, **Marcar como verificado** e **Seguinte**
- Dizer que indicadores merecem uma verificação atenta

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## O que pode correr mal

- **Não aparece Pedir à IA para verificar.** Nenhum indicador requer verificação pela IA, ou ainda não existe nenhum ponto temporal.
- **As contagens voltam a subir depois de uma importação.** Uma nova importação repõe o estado dos indicadores que têm código para essa ronda. Lance de novo a revisão pela IA.
- **Duas pessoas editam o mesmo indicador ao mesmo tempo.** **Marcar como verificado** recusa a segunda. Em cada mesa, uma pessoa percorre as alterações e as outras acompanham com o questionário.

## A seguir

**Gerar os resultados HFA**: definir as opções do módulo HFA e gerar um pacote de resultados.
