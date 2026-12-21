---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step current">Importação</span> <span class="arrow">→</span> <span class="step">Ponderações</span> <span class="arrow">→</span> <span class="step">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Importar uma ronda do inquérito

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~25 min + tempo do servidor</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ O ficheiro de dados e o questionário foram verificados (ver **Preparar os ficheiros do inquérito**)
- ☐ A configuração HFA está definida
- ☐ O ponto temporal da ronda existe, ou vai adicioná-lo no passo 2
- ☐ A sua conta tem a permissão **Configurar os dados**

<p class="sb-label">Porque é importante</p>

Esta importação carrega as respostas e, a partir do mesmo ficheiro, constrói também a lista de unidades sanitárias HFA. As escolhas que fizer aqui, como a linha a manter para um duplicado ou a região a que pertence uma unidade sanitária, passam para todos os resultados.

</aside>
<div class="p1-main">

## O que vai fazer

Percorrer os seis passos da janela de importação, lançar a importação e verificar que terminou. Nada fica guardado antes de clicar em **Iniciar a importação** no fim, por isso pode fechar a janela em qualquer passo sem consequências.

<h2 class="step-h"><span class="step-n">1</span><span>Carregamento</span></h2>

Clique em **Dados**, depois em **Dados** em **HFA**, depois em **Importações** e **Nova importação**. Abre-se a janela **Nova importação HFA**.

Escolha o **Ficheiro de dados CSV** (**Carregar um ficheiro CSV**, ou escolha-o em **Ou selecione um ficheiro existente**) e o **Ficheiro de questionário XLSForm**. A plataforma lê os dois ao mesmo tempo; se não forem compatíveis, aparece aqui um erro. Clique em **Seguinte**.

<div class="screenshot-placeholder">
Captura de ecrã: Nova importação HFA, passo Carregamento, com um ficheiro de dados CSV e um XLSForm selecionados (PT) → resources/screenshots/hfa_v2_pt/11_import_upload.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Correspondências</span></h2>

- **Coluna do ID do estabelecimento**: a coluna com o ID da unidade sanitária. Muitas vezes já vem preenchida; verifique-a.
- **Ponto temporal**: a ronda a que pertence este ficheiro, ou **Adicionar ponto temporal**.
- **Filtro de linhas (opcional)**: use-o para deixar de fora as linhas que não quer, como entrevistas de teste ou entrevistas marcadas como incompletas. Clique em **Adicionar uma condição**, escolha uma coluna, **igual a** ou **diferente de**, e um valor, por exemplo "consent diferente de 0". Uma linha que não cumpra qualquer uma das condições fica de fora. Num ficheiro limpo, sem linhas de teste nem incompletas, não precisa de filtro.

<div class="screenshot-placeholder">
Captura de ecrã: passo Correspondências com a coluna do ID da unidade sanitária, um ponto temporal selecionado e uma condição de filtro de linhas (PT) → resources/screenshots/hfa_v2_pt/12_import_mappings.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Estabelecimentos</span></h2>

Escreva o nome do país para o primeiro nível de zona administrativa e depois escolha a coluna do ficheiro para cada nível abaixo dele. Associe todos os níveis ou nenhum; na primeira importação, são necessários todos os níveis. Depois escolha as colunas de tipo de unidade, de propriedade e de qualquer coluna personalizada. Uma coluna personalizada que ainda não esteja ativada pede uma etiqueta.

Uma **Coluna de correção** é opcional: quando uma das suas células está preenchida, o valor substitui o da coluna principal nessa linha. Use-a quando os supervisores registaram regiões ou tipos corrigidos numa coluna à parte.

Por baixo de cada coluna, uma pré-visualização mostra quantos valores diferentes tem, quantos estão em branco e os mais frequentes. Procure grafias diferentes do mesmo distrito. Clique em **Seguinte**.

<div class="screenshot-placeholder">
Captura de ecrã: passo Estabelecimentos com as colunas de zona administrativa associadas, uma coluna de tipo de unidade com a pré-visualização dos valores e o seletor da coluna de correção (PT) → resources/screenshots/hfa_v2_pt/13_import_facilities.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Duplicados</span></h2>

As unidades sanitárias com mais de uma linha aparecem numa lista. Escolha a linha a manter para cada uma, ou clique em **Primeira linha** ou **Última linha** para decidir para todas. Se não houver duplicados, o passo indica-o. Clique em **Seguinte**.

<div class="screenshot-placeholder">
Captura de ecrã: passo Duplicados com duas unidades sanitárias de duas linhas cada e os botões Primeira linha / Última linha (PT) → resources/screenshots/hfa_v2_pt/14_import_duplicates.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Alterações</span></h2>

Este passo mostra o que a importação mudaria na lista de unidades sanitárias HFA: unidades novas e unidades já conhecidas cuja região, tipo ou outra coluna difere do ficheiro. Para cada grupo, clique em **Manter tudo** para manter os valores atuais ou em **Aceitar tudo** para aceitar os do ficheiro. Clique num grupo para decidir unidade a unidade. Um valor definido à mão, ou vindo de uma ronda mais recente, é mantido, a não ser que o altere.

- **Primeira importação:** ainda não se conhece nenhum ID de unidade sanitária, por isso assinale **Estes estabelecimentos são novos: adicioná-los**.
- **Zonas afetadas:** o passo mostra também as zonas administrativas que desapareceriam, com os âmbitos e os mapas que as referem, e as novas zonas que o ficheiro acrescenta.
- **Reatribuir valores:** assinale valores como "Outro" e escolha o valor certo para cada unidade sanitária. Se o ficheiro tiver uma coluna "outro, especifique", como uma coluna com o tipo escrito por extenso, mostre-a ao lado da tabela para ver o que cada unidade escreveu.

<div class="screenshot-placeholder">
Captura de ecrã: passo Alterações com um grupo de alterações do tipo de unidade, Manter tudo / Aceitar tudo, e a tabela Reatribuir valores com uma coluna "outro, especifique" ao lado (PT) → resources/screenshots/hfa_v2_pt/15_import_changes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Rever e iniciar</span></h2>

Leia o resumo: ficheiros, coluna do ID da unidade sanitária, ponto temporal, filtros, associações de colunas, novas unidades sanitárias e alterações aceites. A importação **substitui todos os dados existentes desse ponto temporal**. Clique em **Iniciar a importação**.

<div class="screenshot-placeholder">
Captura de ecrã: passo Rever e iniciar com o resumo e o botão Iniciar a importação (PT) → resources/screenshots/hfa_v2_pt/16_import_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Acompanhar a importação</span></h2>

A página Importações mostra **Importação em curso**: **A preparar...** enquanto o ficheiro é lido e verificado, e depois **A integrar...** enquanto é guardado. **Cancelar a importação** interrompe-a. Pode fechar a página; a importação continua a correr no servidor.

Um ficheiro limpo é guardado automaticamente. Se algumas linhas não tinham ID de unidade sanitária, ou se novas unidades tinham zonas administrativas incompletas, uma caixa **Importação a rever** mostra o que foi encontrado. Clique em **Integrar mesmo assim** para guardar o resto, ou em **Descartar** para abandonar a importação e corrigir o ficheiro.

<div class="screenshot-placeholder">
Captura de ecrã: a página Importações com uma caixa Importação a rever, os resultados da preparação e os botões Integrar mesmo assim / Descartar (PT) → resources/screenshots/hfa_v2_pt/17_import_needs_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Verificar o resultado</span></h2>

As importações terminadas aparecem em **Histórico**. Clique numa para ver os detalhes: linhas deixadas de fora e porquê, unidades sanitárias novas ou já conhecidas, perguntas do formulário sem coluna no ficheiro e colunas do ficheiro sem pergunta.

<div class="screenshot-placeholder">
Captura de ecrã: separador Histórico com uma importação HFA terminada aberta, mostrando os detalhes da preparação (PT) → resources/screenshots/hfa_v2_pt/18_import_history.png
</div>

Na página **Dados** do HFA, cada linha do separador **Dados** é uma variável do inquérito numa ronda. Verifique que a ronda está lá e que as variáveis esperadas aparecem.

<div class="screenshot-placeholder">
Captura de ecrã: a página Dados do HFA, separador Dados, com linhas de variáveis para um ponto temporal (PT) → resources/screenshots/hfa_v2_pt/19_hfa_data_tab.png
</div>

## Ponto de verificação

- A importação aparece em **Histórico** como terminada
- A página **Estabelecimentos** do HFA mostra as unidades sanitárias do ficheiro
- O separador **Dados** mostra as variáveis da ronda

## O que pode correr mal

- **Muitas perguntas não têm coluna no ficheiro.** O formulário e o ficheiro são de rondas ou versões diferentes. Descarte a importação e importe com o formulário correspondente.
- **Os indicadores voltam a mostrar "Requer verificação pela IA".** Uma nova importação para uma ronda que já tem código de indicador envia esses indicadores de volta para verificação. Isto é normal.
- **Importou o ficheiro errado.** Importe o ficheiro certo para o mesmo ponto temporal; ele substitui os dados da ronda. Para retirar os dados da ronda sem os substituir, use **Eliminar os dados** na página **Dados** do HFA.

## A seguir

**Adicionar ponderações de amostragem** para esta ronda, se o seu inquérito as tiver.
