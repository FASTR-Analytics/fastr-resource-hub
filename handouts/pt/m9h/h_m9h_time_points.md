---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step current">Rondas</span> <span class="arrow">→</span> <span class="step">Importação</span> <span class="arrow">→</span> <span class="step">Ponderações</span> <span class="arrow">→</span> <span class="step">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Adicionar uma ronda do inquérito

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~5 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ A sua conta tem a permissão **Configurar os dados**
- ☐ A sua equipa combinou um nome para cada ronda, por exemplo "Ronda 1" ou "Linha de base dez. 2024"
- ☐ Sabe que mês deve ter cada ronda

<p class="sb-label">Porque é importante</p>

Na plataforma, uma ronda do inquérito chama-se **ponto temporal**. Cada valor importado, cada ponderação de amostragem e cada código de indicador pertence a um ponto temporal. O seu nome é o que as pessoas vão ler em todos os gráficos e tabelas.

</aside>
<div class="p1-main">

## O que vai fazer

Criar o ponto temporal da ronda que vai importar e aprender a mudar-lhe o nome, a mudar a ordem ou a eliminá-lo.

<h2 class="step-h"><span class="step-n">1</span><span>Abrir os pontos temporais</span></h2>

Clique em **Dados** na navegação lateral e depois em **Pontos temporais**, em **HFA**. Na página **Dados** do HFA, **Gerir os pontos temporais** abre a mesma lista.

Da primeira vez, a lista está vazia e convida-o a adicionar um.

<div class="screenshot-placeholder">
Captura de ecrã: a página Pontos temporais do HFA com duas rondas, cada uma com um lápis, um caixote do lixo e uma pega para arrastar, e o botão Adicionar ponto temporal (PT) → resources/screenshots/hfa_v2_pt/08_time_points_list.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Adicionar um ponto temporal</span></h2>

Clique em **Adicionar ponto temporal** e preencha:

- **Etiqueta**: o nome da ronda tal como as pessoas o devem ler, por exemplo "Ronda 2" ou "Avaliação final jun. 2026"
- **Ano** e **Mês**: o período do calendário da ronda

Clique em **Guardar**.

Também o pode fazer sem sair da importação: no passo **Correspondências** da importação, **Adicionar ponto temporal** abre o mesmo pequeno formulário, e o novo ponto temporal fica selecionado.

<div class="screenshot-placeholder">
Captura de ecrã: o formulário Adicionar ponto temporal com Etiqueta, Ano e Mês preenchidos e o botão Guardar (PT) → resources/screenshots/hfa_v2_pt/09_add_time_point.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Escolher o mês de uma ronda que dura vários meses</span></h2>

Um ponto temporal tem um só mês. A recolha de dados dura muitas vezes dois ou três meses. A plataforma ainda não consegue guardar um mês de início e um mês de fim, por isso escolha um mês por ronda e use a mesma regra para todas as rondas. Usar o primeiro mês, o último ou o mês do meio da recolha é uma escolha da equipa; registe-a por escrito para que a ronda seguinte a siga.

<!-- TO CONFIRM: month convention for multi-month rounds -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Mudar o nome, a ordem ou eliminar</span></h2>

- **Mudar o nome ou o mês**: clique no lápis da linha, faça a alteração e clique em **Guardar**.
- **Mudar a ordem**: arraste as linhas para a ordem em que as rondas decorreram.
- **Eliminar**: clique no caixote do lixo da linha. Isto elimina também os dados e as ponderações de amostragem da ronda. Faça-o apenas para uma ronda criada por engano.

<!-- TO CONFIRM: does the drag order (rather than Year/Month) decide which round counts as "previous" when values are carried forward, and the order on charts? -->

<div class="screenshot-placeholder">
Captura de ecrã: uma linha de ponto temporal a ser arrastada para uma nova posição na lista (PT) → resources/screenshots/hfa_v2_pt/10_reorder_time_points.png
</div>

## Ponto de verificação

- O ponto temporal da sua ronda está na lista, com a etiqueta e o mês combinados
- As rondas aparecem pela ordem em que decorreram

## O que pode correr mal

- **Precisa de voltar a importar uma ronda.** Não elimine o seu ponto temporal. Uma nova importação para o mesmo ponto temporal substitui os dados dessa ronda e mantém as ponderações e o código dos indicadores. <!-- TO CONFIRM: sampling weights are kept when a round's data is re-imported (sources say so only for Delete data) -->
- **Uma etiqueta tem um erro depois de os resultados terem sido publicados.** Corrija-a com o lápis. O pacote de resultados seguinte mostra a nova etiqueta.

<!-- TO CONFIRM: does a label change reach existing results packages, or only packages generated after the change? -->

## A seguir

**Importar uma ronda do inquérito**: carregar o ficheiro de dados e o questionário neste ponto temporal.
