---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step done">Importação</span> <span class="arrow">→</span> <span class="step current">Ponderações</span> <span class="arrow">→</span> <span class="step">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Adicionar ponderações de amostragem

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ Os dados da ronda estão importados
- ☐ Um CSV com uma linha por unidade sanitária: o ID da unidade e a sua ponderação, e o estrato, se o tiver
- ☐ A sua conta tem a permissão **Configurar os dados**

<p class="sb-label">Porque é importante</p>

Uma ponderação de amostragem indica quantas unidades sanitárias do país cada unidade inquirida representa. Sem ponderações, um inquérito que incluiu proporcionalmente mais hospitais dá números nacionais que parecem melhores do que são. Com elas, cada unidade sanitária conta na proporção das unidades que representa.

</aside>
<div class="p1-main">

## O que vai fazer

Carregar as ponderações de uma ronda e depois ativar a definição que faz os resultados HFA usá-las.

<h2 class="step-h"><span class="step-n">1</span><span>Preparar o ficheiro das ponderações</span></h2>

Um CSV com uma linha por unidade sanitária e pelo menos duas colunas: o **ID da unidade sanitária**, escrito exatamente como no ficheiro de dados da ronda, e a **ponderação**. Uma coluna de **estrato** (o grupo de amostragem, como região por tipo de unidade) é opcional.

Se as ponderações já forem uma coluna do ficheiro de dados do inquérito, precisam na mesma deste carregamento à parte: a importação dos dados não as lê. Pode selecionar aqui o mesmo ficheiro de dados e associar as suas colunas de ID da unidade sanitária e de ponderação.

<!-- TO CONFIRM: does the weights import accept the full survey data file (many extra columns) as the weights CSV, and what happens if it has duplicate facility rows? -->

<div class="screenshot-placeholder">
Captura de ecrã: um CSV de ponderações aberto no Excel com as colunas de ID da unidade sanitária, ponderação e estrato (PT) → resources/screenshots/hfa_v2_pt/20_weights_csv.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Importar as ponderações</span></h2>

Clique em **Dados** e depois em **Pesos de amostragem**, em **HFA**.

1. Clique em **Importar ponderações**.
2. Clique em **Carregar um CSV** ou escolha o ficheiro em **Ficheiro CSV existente**. Clique em **Seguinte**.
3. Em **Associar as colunas**, escolha a **Coluna do ID do estabelecimento** e a **Coluna de ponderação**. Se tiver estratos, assinale **Coluna de estrato** e escolha-a. Escolha o **Ponto temporal**: uma importação cobre uma ronda. Clique em **Importar**.

<div class="screenshot-placeholder">
Captura de ecrã: Importar ponderações, passo Associar as colunas, com Coluna do ID do estabelecimento, Coluna de ponderação, Coluna de estrato assinalada e Ponto temporal selecionado (PT) → resources/screenshots/hfa_v2_pt/21_weights_map_columns.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Ler o resultado</span></h2>

**Importação concluída** mostra quantas ponderações foram importadas e quantas foram ignoradas. Uma ponderação é ignorada quando a sua unidade sanitária não está na lista de unidades HFA, normalmente porque os dados da ronda ainda não foram importados ou porque o ID da unidade está escrito de outra forma. Com uma coluna de estrato, mostra também o número de estratos e quantas ponderações não tinham estrato.

Clique em **Importar outra ronda** para carregar as ponderações da ronda seguinte, ou em **Concluído**.

<div class="screenshot-placeholder">
Captura de ecrã: Importação concluída com o número de ponderações importadas e ignoradas e os botões Importar outra ronda / Concluído (PT) → resources/screenshots/hfa_v2_pt/22_weights_import_complete.png
</div>

<!-- TO CONFIRM: does importing weights again for the same time point replace that round's weights? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Ativar as ponderações</span></h2>

Carregar as ponderações não chega. O módulo **Avaliação de unidades sanitárias** tem uma definição **Utilizar ponderações da amostra para os cálculos**, que está desativada por predefinição. Enquanto estiver desativada, os resultados continuam sem ponderação, mesmo com as ponderações carregadas.

1. Clique em **Resultados** e depois em **Predefinições dos módulos**.
2. Escolha **Avaliação de unidades sanitárias** à esquerda.
3. Ponha **Utilizar ponderações da amostra para os cálculos** em Sim. Clique em **Aplicar**.
4. Gere um novo pacote de resultados. Os pacotes gerados antes da alteração mantêm a definição com que foram produzidos.

Quando a definição está ativada, uma unidade sanitária sem ponderação numa ronda conta com uma ponderação de 1.

<!-- TO CONFIRM: a change to remove this setting (weights used automatically whenever a round has them) is planned; update this step when it ships -->

<div class="screenshot-placeholder">
Captura de ecrã: Resultados › Predefinições dos módulos com Avaliação de unidades sanitárias selecionada e Utilizar ponderações da amostra para os cálculos em Sim, com Aplicar em cima à esquerda (PT) → resources/screenshots/hfa_v2_pt/23_module_defaults_weights.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Gerir as ponderações</span></h2>

Na página **Pesos de amostragem**, **Transferir** guarda todas as ponderações num CSV. **Eliminar todas as ponderações** retira as ponderações de todas as rondas.

## Ponto de verificação

- A página **Pesos de amostragem** mostra as ponderações de cada ronda que importou
- **Utilizar ponderações da amostra para os cálculos** está ativada e foi gerado um novo pacote de resultados

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## O que pode correr mal

- **Os resultados continuam sem ponderação.** A definição está desativada, ou o pacote foi gerado antes de a ativar. Verifique **Predefinições dos módulos** e gere um novo pacote.
- **Muitas ponderações ignoradas.** Importe primeiro os dados da ronda e depois verifique se os IDs das unidades sanitárias correspondem aos do ficheiro de dados.
- **Precisa de intervalos de confiança ou margens de erro.** O estrato fica guardado, mas ainda não é usado nos cálculos. A plataforma ainda não consegue fazer isto: só dá estimativas ponderadas. Se precisar da precisão, calcule-a fora da plataforma.

## A seguir

**Indicadores**: carregar os indicadores HFA que transformam as variáveis do inquérito em resultados.
