---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step done">Importação</span> <span class="arrow">→</span> <span class="step done">Ponderações</span> <span class="arrow">→</span> <span class="step done">Indicadores</span> <span class="arrow">→</span> <span class="step current">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Escrever e verificar o código dos indicadores

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ O conjunto de indicadores está carregado (*Construir o conjunto de indicadores*)
- ☐ Tem o questionário à mão, em papel ou no ecrã, com os seus códigos de resposta

<p class="sb-label">Porque é importante</p>

O código de um indicador é uma fórmula curta que a plataforma aplica às respostas de cada unidade sanitária. Se a fórmula não corresponder à etiqueta, todos os gráficos que a usam estão errados, e nada no ecrã o vai mostrar. Ler código é uma competência de que todos os analistas de HFA precisam, mesmo quando é a IA que escreve a maior parte.

</aside>
<div class="p1-main">

## O que vai fazer

Abrir um indicador, ler o seu código ao lado do questionário, escrever um novo indicador com um filtro e copiar o código de uma ronda para as outras.

<h2 class="step-h"><span class="step-n">1</span><span>Abrir o editor</span></h2>

Clique numa linha qualquer do separador **Indicadores**. O editor tem três partes.

**Coluna da esquerda**: o que é o indicador.

- **Etiqueta curta** (opcional, para gráficos com pouco espaço) e **Etiqueta longa** (a definição completa). Não escreva "% de unidades sanitárias" nem "número médio de": a plataforma acrescenta essas palavras.
- **Categoria**, **Subcategoria**, **Categorias de serviço** e **Grupo de variantes**: onde o indicador aparece nas listas.
- **Tipo**: **Booleano** (sim/não) ou **Numérico** (um número).
- **Agregação**: como as unidades sanitárias são combinadas. Um indicador de sim/não com uma média dá a percentagem de unidades sanitárias. Um número com uma média dá a média por unidade sanitária; com um total, a soma de todas as unidades.

**Ao meio**: uma caixa por ronda (ponto temporal), cada uma com **Código do indicador** e **Código de filtro**. Uma ronda sem código não tem resultado para este indicador.

**À direita**: o painel **Variáveis**, para o campo de código em que clicou por último.

</div>
</div>

<div class="screenshot-placeholder">
Captura de ecrã: editor de indicadores HFA, campos da coluna da esquerda, uma caixa por ponto temporal com Código do indicador e Código de filtro, painel Variáveis à direita (PT) → resources/screenshots/hfa_v2_pt/35_editor_overview.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Usar o painel Variáveis</span></h2>

O título mostra a que ronda o painel se refere. **Neste código** lista as variáveis e os indicadores que o campo já usa: compare-os com o questionário. A seguir vêm todas as variáveis dessa ronda e depois **Outros indicadores**. Uma só caixa de pesquisa filtra as duas listas. Clique numa variável, num indicador ou num operador para o inserir onde está o cursor. Passe o rato por cima de um operador para ver o que significa.

<div class="screenshot-placeholder">
Captura de ecrã: painel Variáveis com Neste código, a lista de variáveis com o texto das perguntas, Outros indicadores e a caixa de pesquisa (PT) → resources/screenshots/hfa_v2_pt/36_variables_pane.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Ler o código: as regras</span></h2>

Uma variável é uma pergunta, ou uma opção de uma pergunta de escolha múltipla, com um nome como `inf_19`. O inquérito guarda cada resposta como um número, o código de resposta: por exemplo, 1 para sim e 2 para não.

| Regra | Escrever | Porquê |
| --- | --- | --- |
| Testar o sim diretamente | `inf_19 == 1` | `==` quer dizer "é igual a". A unidade sanitária conta como sim quando o seu código de resposta é 1. |
| Dois códigos querem dizer sim | `fin_ch_01a IN (1, 2)` | Sim quando a resposta é 1 ou 2, como "concordo totalmente" ou "concordo". |
| Nunca testar "não é não" | não `inf_19 != 2` | `!=` quer dizer "não é". Uma resposta "não sabe" não é 2, por isso contaria como sim. |
| Comparar com códigos | `inf_19 == 1` | E não `inf_19 == "yes"`: a plataforma lê os códigos de resposta, não as etiquetas das respostas. |
| Uma opção de escolha múltipla | `fin_01a_b == 1` | Cada opção é uma variável própria: 1 se assinalada, 0 se não. |

**Códigos especiais** como "não sabe", "recusou", "não se aplica" ou "outro" nunca são um sim. Procure os seus códigos no questionário; muitas vezes são números negativos, como -99. Testar o sim diretamente deixa-os de fora.

**Respostas em branco.** Uma unidade sanitária sem resposta a uma pergunta usada no código fica fora desse indicador, a não ser que o resultado seja claro sem ela. `a == 1 OR b == 1` dá sim quando `a` é 1, mesmo que `b` esteja em branco.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Pôr as condições "entre" no filtro</span></h2>

O filtro decide que unidades sanitárias são contadas. Use-o quando a etiqueta diz "entre as unidades sanitárias que…".

**Exemplo.** "Veículo em condições de funcionamento, com combustível e motorista", entre as unidades sanitárias que têm um veículo:

- **Código do indicador**: `inf_07d == 1`
- **Código de filtro**: `inf_07 == 1` (a unidade sanitária tem um veículo)

Sem o filtro, as unidades sanitárias sem veículo contam como não, e o resultado responde a outra pergunta. Indique também a condição na etiqueta.

O filtro também elimina respostas impossíveis. "Número de médicas": código `hr_02a`, filtro `hr_02a <= hr_02` (as médicas não podem ser mais do que o total de médicos).

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Números e índices</span></h2>

Num indicador **Numérico**, o código pode fazer contas com `+`, `-`, `*` e `/`. Uma duração perguntada em anos e meses passa a meses: `sh_04a_y * 12 + sh_04a_m`.

Um **índice** combina outros indicadores. Indique-os pelo seu identificador, que aparece em **Outros indicadores**, como `ind118`. Um sim conta como 1 e um não como 0.

- Todos os itens presentes (sim/não): `ind118 == 1 AND ind124 == 1 AND ind130 == 1`
- Proporção de itens presentes (número, média): `(ind118 + ind124 + ind130) / 3`

Construir a partir de indicadores, e não de variáveis brutas, faz com que uma correção num item passe para o índice. Um indicador nunca se pode referir a si próprio, nem diretamente nem através de outro indicador.

<h2 class="step-h"><span class="step-n">6</span><span>Escrever, guardar e copiar um indicador</span></h2>

1. Clique em **Adicionar** no separador **Indicadores**, preencha as etiquetas, a categoria, o tipo e a agregação, e guarde. Clique na sua linha para abrir o editor.
2. Clique em **Código do indicador** da primeira ronda. Insira a variável a partir do painel e escreva `== 1`. Acrescente um filtro se a etiqueta disser "entre".
3. Leia a mensagem que aparecer por baixo do campo. Ela indica o problema, como uma variável que não existe nessa ronda.
4. Se houver várias rondas, clique em **Copiar para os outros pontos temporais** na caixa que escreveu. Depois verifique cada ronda: se a pergunta mudou, ajuste o código dessa ronda; se não foi feita, deixe essa ronda vazia.
5. Clique em **Guardar** ou **Guardar e fechar**. **Cancelar** descarta as suas alterações.

Qualquer gravação devolve o indicador ao estado **Requer verificação pela IA** (ficha seguinte). **Marcar como verificado** guarda e marca o indicador como verificado por si. **Eliminar** retira-o.

<div class="screenshot-placeholder">
Captura de ecrã: editor com código e filtro preenchidos para a ronda 1, Copiar para os outros pontos temporais na caixa, Guardar e Guardar e fechar na barra de cima (PT) → resources/screenshots/hfa_v2_pt/37_code_filter_copy.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Perguntas frequentes

**Porque é que alguns indicadores predefinidos referem duas variáveis para uma só pergunta?** Por exemplo, `chal_02_a == 1 & chal_01_a == 1`. Normalmente, a segunda pergunta só é feita quando a primeira tem resposta sim, por isso o código só conta uma unidade sanitária quando as duas são sim. Quando a primeira pergunta é uma condição ("entre as unidades sanitárias afetadas"), deve ir para o filtro. <!-- TO CONFIRM (analysis team): the intent of chal_01/chal_02 pairs in the default set, and whether they should move to code + filter -->

**Como faço indicadores a partir do tipo de unidade ou da região?** Faça um indicador de sim/não por valor, por exemplo "tipo de unidade sanitária: centro de saúde" com `id_fac_type == 2`. Use o código do questionário. Para resultados *desagregados* por tipo de unidade ou por região, não precisa de indicadores: ative **Tipos de estabelecimentos de saúde** na **Configuração** do HFA e gere um novo pacote de resultados. <!-- TO CONFIRM: whether one indicator per value is the standard, and whether these belong in an "ID" category -->

**E as funções sinalizadoras dos cuidados obstétricos e neonatais de emergência (EmONC)?** Um indicador de sim/não por função, numa mesma família com o mesmo início de etiqueta, por exemplo "Função sinalizadora EmONC realizada nos últimos 3 meses: parto vaginal assistido". Um índice pode depois contar as unidades sanitárias que realizaram todas as funções. <!-- TO CONFIRM: one indicator per signal function is the standard; label wording and the 3-month period -->

**Um indicador pode não ter código em algumas rondas?** Sim. Essa ronda fica sem valor observado; a ficha sobre os resultados explica como ele pode, ainda assim, aparecer.

## O que pode correr mal

- **"Variável não encontrada".** A variável não existe nessa ronda, ou o seu nome é diferente. Procure-a no painel.
- **Um tipo incoerente.** Um indicador de sim/não dá um número: esqueceu-se do `== 1`.
- **O resultado parece demasiado alto.** Procure um `!=` e verifique se falta um filtro.

## A seguir

**Rever os indicadores com o assistente de IA**: deixar a IA verificar todo o conjunto e depois verificar o trabalho dela.
