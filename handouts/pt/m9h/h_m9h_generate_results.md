---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step done">Configuração</span> <span class="arrow">→</span> <span class="step done">Rondas</span> <span class="arrow">→</span> <span class="step done">Importação</span> <span class="arrow">→</span> <span class="step done">Ponderações</span> <span class="arrow">→</span> <span class="step done">Indicadores</span> <span class="arrow">→</span> <span class="step done">Código</span> <span class="arrow">→</span> <span class="step done">Revisão IA</span> <span class="arrow">→</span> <span class="step current">Resultados</span></div>

# Gerar os resultados HFA

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ O conjunto de indicadores não tem erros na coluna **Estado**
- ☐ Os indicadores estão verificados, ou sabe quais não estão
- ☐ A sua conta pode configurar os dados

<p class="sb-label">Porque é importante</p>

Os indicadores são apenas definições. A plataforma calcula os resultados quando alguém gera um **pacote de resultados**: um conjunto de resultados guardado e datado, feito com todos os dados existentes nesse momento. Os gráficos, as apresentações e a página Explorar leem todos a partir de um pacote. As opções escolhidas antes de gerar decidem se os resultados são ponderados e como contam as respostas "não sabe".

</aside>
<div class="p1-main">

## O que vai fazer

Verificar as opções do módulo HFA, gerar um pacote com os dados HFA, abri-lo e perceber porque pode faltar uma ronda num gráfico.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">1</span><span>Verificar as opções do módulo</span></h2>

Vá a **Resultados** e clique em **Predefinições dos módulos**. Escolha **Avaliação de unidades sanitárias** à esquerda. Há três opções:

| Opção | Predefinição | O que faz |
| --- | --- | --- |
| **Utilizar ponderações da amostra para os cálculos** | Desativada | Desativada: todas as unidades contam da mesma forma, mesmo que tenha importado ponderações. Ativada: cada unidade conta segundo a sua ponderação. Uma unidade sem ponderação conta como 1. |
| **Como tratar as respostas "Não sabe" (-99) nos indicadores binários** | Tratar como valor em falta | Em falta: uma unidade que responde "não sabe" fica fora desse indicador sim/não. "Não": conta como não cumprindo o indicador. |
| **Parar o script se algum indicador falhar** | Desativada | Desativada: um indicador cujo código falha, por exemplo porque refere uma variável desconhecida, é ignorado e os restantes são calculados. Ativada: todo o pacote falha. |


<div class="screenshot-placeholder">
Captura de ecrã: página Predefinições dos módulos com Avaliação de unidades sanitárias selecionada e as suas três opções (PT) → resources/screenshots/hfa_v2_pt/45_module_defaults_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

Se importou ponderações de amostragem, ative **Utilizar ponderações da amostra para os cálculos**. Se ficar desativada, os resultados não são ponderados. <!-- TO CONFIRM: the setting may be removed, with weights then used whenever a round has them; update this step if so -->

Altere um valor e clique em **Aplicar**, em cima à esquerda. Os novos valores são usados nos pacotes gerados a partir desse momento. Um pacote já gerado mantém as opções com que foi feito: abra-o e veja em **Definições**.

<h2 class="step-h"><span class="step-n">2</span><span>Gerar um pacote de resultados</span></h2>

1. Em **Resultados**, clique em **Gerar novo pacote de resultados**.
2. **Dados**: marque **Dados HFA**. Marque também **Dados HMIS** se o pacote deve incluir as análises dos dados de rotina. Clique em **Seguinte**.
3. **Módulos**: confirme que **Avaliação de unidades sanitárias** está marcado. Clique em **Seguinte**.
4. **Confirmar e iniciar**: se quiser, mude o **Rótulo**, por exemplo "HFA rondas 1–3, dez. 2026". Clique em **Iniciar a geração**.

Abre-se a página do pacote com uma barra de progresso. A geração corre em segundo plano, por isso pode sair da página. <!-- TO CONFIRM: whether an HFA-only package is the usual choice in a workshop, or a package with HMIS and HFA together -->

<div class="screenshot-placeholder">
Captura de ecrã: janela Gerar pacote de resultados, passo Dados com Dados HFA marcado (PT) → resources/screenshots/hfa_v2_pt/46_generate_data_step.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Abrir e fixar o pacote</span></h2>

Quando o estado indicar **Pronto**, abra o separador **HFA** do pacote. Os gráficos já prontos mostram os indicadores por ronda. Clique num cartão para ver com mais detalhe.

**Fixar** torna este pacote o principal da instância: as novas apresentações e relatórios começam com ele, e a página Explorar abre nele. Só fixe um pacote que já verificou. Durante a formação, pergunte ao facilitador antes de fixar.

Se o pacote falhou, o erro aparece no topo. Clique em **Registos** ao lado do módulo para ver o que aconteceu, corrija a causa e gere um novo pacote. Não há botão para voltar a executar o mesmo pacote.

<div class="screenshot-placeholder">
Captura de ecrã: um pacote de resultados Pronto, separador HFA com o módulo Avaliação de unidades sanitárias e os seus cartões de gráficos, botão Fixar em cima à direita (PT) → resources/screenshots/hfa_v2_pt/47_package_ready_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Perceber porque falta uma ronda</span></h2>

Um gráfico mostra as rondas 1 e 2, mas não a ronda 3. Há duas causas habituais.

- **O indicador não tem código para essa ronda.** Então não tem valor nessa ronda. Abra o indicador e veja a caixa dessa ronda.
- **O indicador falhou e foi ignorado.** Com **Parar o script se algum indicador falhar** desativada, um indicador com um erro em qualquer ronda, como uma variável desconhecida, fica completamente fora do pacote. Procure erros na coluna **Estado** antes de gerar. <!-- TO CONFIRM: whether the module log lists the indicators it skipped -->

<h2 class="step-h"><span class="step-n">5</span><span>Valores observados e valores transportados</span></h2>

Em **Explorar**, no separador **HFA**, algumas vistas têm uma opção **Valores**: **Observados** ou **Com valores transportados**.

- **Observados** mostra só o que o inquérito mediu. Uma ronda em que a pergunta não foi feita fica vazia.
- **Com valores transportados** preenche essa lacuna com o valor da última ronda que mediu o indicador. Se a lacuna estiver antes da primeira ronda medida, usa a ronda seguinte. O valor preenchido é uma cópia, não uma nova medição.

Pense num livro de registo de uma unidade sanitária em que falta a página de um mês: pode escrever o número do mês anterior para a tabela ficar legível, mas não o apresentaria como um dado novo.

Os gráficos e as tabelas ainda não assinalam os valores transportados. Quando os usar numa apresentação ou num relatório, diga-o na legenda ou nas notas.

<div class="screenshot-placeholder">
Captura de ecrã: Explorar, separador HFA, Indicadores por ronda de inquérito, Valores em Observados ao lado da mesma vista Com valores transportados (PT) → resources/screenshots/hfa_v2_pt/48_explore_observed_carried.png
</div>

## Ponto de verificação

É capaz de:

- Dizer o que faz cada uma das três opções do módulo HFA e qual é a sua predefinição
- Gerar um pacote com dados HFA e abrir o separador HFA
- Explicar porque pode faltar uma ronda num gráfico
- Explicar **Observados** e **Com valores transportados** a um colega

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## O que pode correr mal

- **Dados HFA está a cinzento.** Ainda não foram importados dados HFA.
- **Uma mensagem a vermelho sobre valores predefinidos inválidos.** Corrija primeiro esse módulo em **Predefinições dos módulos**.
- **Os resultados não estão ponderados, embora tenha importado ponderações.** **Utilizar ponderações da amostra para os cálculos** estava desativada. Ative-a e gere um novo pacote.
- **Um indicador falta em todas as rondas.** Foi ignorado por causa de um erro. Corrija-o na página dos indicadores e gere de novo.

## A seguir

**Explorar os resultados HFA**: ler os resultados em tabelas, gráficos e mapas.
