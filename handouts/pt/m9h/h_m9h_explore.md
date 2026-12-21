---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Explorar</span> <span class="arrow">→</span> <span class="step">Gráficos e tabelas</span> <span class="arrow">→</span> <span class="step">Ler com cuidado</span></div>

# Explorar os resultados HFA

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ Tem sessão iniciada na plataforma
- ☐ Há um pacote de resultados com resultados HFA pronto (ver *Gerar os resultados HFA*)
- ☐ Sabe que categoria de indicadores lhe interessa, por exemplo infraestruturas ou insumos médicos

<p class="sb-label">Porque é importante</p>

A página Explorar mostra todos os indicadores HFA que a plataforma já calculou, ronda a ronda e zona a zona, sem ter de construir nada. Comece por aqui para ver o que o inquérito diz e depois construa os gráficos que quer guardar.

</aside>
<div class="p1-main">

## O que vai fazer

Abrir os resultados HFA em Explorar, ler uma categoria de indicadores ao longo das rondas do inquérito, ver o que os valores transportados acrescentam, ver os resultados por zona e num mapa, verificar as taxas de "não sabe" e de valores em falta, e limitar o que vê com um âmbito.

<h2 class="step-h"><span class="step-n">1</span><span>Abrir o separador HFA</span></h2>

Clique em **Explorar** na navegação lateral e depois no separador **HFA**, em cima. À direita dessa linha há duas listas:

- O **pacote de resultados**. O pacote fixado, marcado "(fixado)", fica escolhido quando abre Explorar. Cada pacote é uma execução completa das análises; uma nova ronda do inquérito só aparece depois de alguém gerar um novo pacote.
- O **âmbito**. **Todos os dados** mostra tudo. Um âmbito é um conjunto de limites guardado, por exemplo uma só região ou apenas algumas rondas (passo 7).

<div class="screenshot-placeholder">
Captura de ecrã: Explorar com o separador HFA selecionado, a lista do pacote de resultados a mostrar o pacote fixado e a lista do âmbito em Todos os dados (PT) → resources/screenshots/hfa_v2_pt/60_explore_hfa_tab.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Escolher o módulo e a vista</span></h2>

Na linha de baixo, abra a lista do **módulo** e escolha **Avaliação de unidades sanitárias**. <!-- TO CONFIRM: module label as shown in the Explore dropdown, and whether it sits under Primary results --> Depois abra a lista da **vista**. O módulo HFA tem quatro vistas:

| Vista | O que mostra |
|---|---|
| **Indicadores por ronda de inquérito** | Uma linha por indicador, uma coluna por ronda |
| **Indicadores por área** | Uma linha por zona, uma coluna por indicador, em tabela ou em mapa |
| **Indicadores por item de variante** | Indicadores divididos por item, por exemplo por estratégia de prestação |
| **Taxas de « não sabe » e de valores em falta** | Com que frequência as respostas por detrás de cada indicador foram "não sabe" ou ficaram em branco |

<h2 class="step-h"><span class="step-n">3</span><span>Ler os indicadores por ronda de inquérito</span></h2>

Escolha **Indicadores por ronda de inquérito**. A linha de filtros por cima da tabela tem:

- uma lista para escolher a **categoria** de indicadores mostrada, uma categoria de cada vez (escreva para pesquisar); <!-- TO CONFIRM: the table is faceted by indicator category (not service category); check the dropdown's label on screen -->
- a caixa dos indicadores, que mostra **Todos os indicadores (N)** enquanto não marcar nenhum;
- as rondas do inquérito a mostrar.

Cada célula é um indicador numa ronda. Passe o rato por cima de uma célula para ver a linha, a coluna e o valor na linha por baixo da tabela. **Procurar coluna** leva a uma ronda, e **Transferir** guarda a tabela num ficheiro CSV que abre no Excel.

<div class="screenshot-placeholder">
Captura de ecrã: a tabela Indicadores por ronda de inquérito para uma categoria, Valores em Observados, indicadores em linhas e rondas em colunas (PT) → resources/screenshots/hfa_v2_pt/61_explore_by_round_observed.png
</div>

**Anote:** um indicador da sua categoria, o seu valor na primeira ronda e na ronda mais recente.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Comparar Observados e Com valores transportados</span></h2>

O controlo **Valores** tem duas opções:

- **Observados**: só o que o inquérito mediu. Se uma pergunta não foi feita numa ronda, ou se o indicador não tem código para essa ronda, a célula fica vazia.
- **Com valores transportados**: as rondas vazias são preenchidas. Uma ronda sem valor para um indicador recebe o valor da ronda anterior que o mediu. Se a lacuna estiver no início (as primeiras rondas), recebe o valor da ronda seguinte que o mediu.

Passe de **Observados** para **Com valores transportados** e procure células que estavam vazias e agora têm um número. Esses números são cópias, não dados novos: um valor transportado é sempre exatamente igual ao da ronda de onde foi copiado.

<div class="screenshot-placeholder">
Captura de ecrã: a mesma tabela com Valores em Com valores transportados, uma ronda que estava vazia em Observados agora preenchida (PT) → resources/screenshots/hfa_v2_pt/62_explore_by_round_carried.png
</div>

Os valores transportados só preenchem uma ronda em que o indicador não tem valor nenhum, em todo o país. Não preenchem uma região que, por acaso, não tem unidades sanitárias numa ronda. A ordem das rondas usada para decidir o que é "anterior" e "seguinte" é a ordem da página **Pontos temporais**. <!-- TO CONFIRM: carry-forward follows the drag order on the Time points page rather than Year and Month -->

**Anote:** um indicador que muda entre **Observados** e **Com valores transportados**, e a ronda de onde o valor foi copiado.

<h2 class="step-h"><span class="step-n">5</span><span>Ver por zona e depois num mapa</span></h2>

Escolha a vista **Indicadores por área**. Agora cada linha é uma zona e cada coluna um indicador.

- A lista do nível define as linhas: **Nacional**, ou um dos níveis de zona do seu país (os nomes são os do seu país, como Província ou Distrito).
- O filtro da ronda escolhe a ronda mostrada. <!-- TO CONFIRM: in Indicators by area, is the round chosen in the period/round filter, one round at a time? -->
- **Valores** funciona como no passo 4.

Clique em **Mapa** para colorir as zonas segundo um indicador. Se a página disser que não há mapa, é porque não foi carregado nenhum ficheiro de limites para esse nível nos dados HFA; use antes a tabela.

<div class="screenshot-placeholder">
Captura de ecrã: Indicadores por área em mapa, no primeiro nível de zona, um indicador, uma ronda (PT) → resources/screenshots/hfa_v2_pt/63_explore_by_area_map.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Ver os itens de variante e as taxas de resposta</span></h2>

**Indicadores por item de variante** lista só os indicadores que têm um grupo de variantes: um indicador dividido por item, cada item com o seu próprio código. Por exemplo, "vacinação infantil: prestação" dividida em estratégia fixa, estratégia móvel e ambas. Os itens não têm de somar o valor global do indicador: uma unidade pode contar em vários itens, ou em nenhum.

<div class="screenshot-placeholder">
Captura de ecrã: Indicadores por item de variante, um indicador em linha e os seus itens de variante em colunas (PT) → resources/screenshots/hfa_v2_pt/64_explore_variant_items.png
</div>

**Taxas de « não sabe » e de valores em falta** tem um controlo **Taxa** em vez de **Valores**:

- **Não sabe**: a proporção de unidades que responderam "não sabe" a uma pergunta usada pelo indicador.
- **Em falta**: a proporção de unidades sem resposta registada, porque a pergunta foi saltada ou não foi preenchida.

As duas contam só as unidades a que o indicador se aplica. Uma taxa elevada significa que o indicador assenta em menos respostas reais do que parece. *Ler os resultados HFA com cuidado* explica o que fazer com estas taxas.

<div class="screenshot-placeholder">
Captura de ecrã: Taxas de « não sabe » e de valores em falta com Taxa em Não sabe, indicadores em linhas e rondas em colunas (PT) → resources/screenshots/hfa_v2_pt/65_explore_dont_know_missing.png
</div>

**Anote:** o indicador com a taxa de valores em falta mais alta na sua categoria, na ronda mais recente.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Limitar o que vê com um âmbito</span></h2>

Para mostrar só algumas rondas, categorias ou zonas, use um âmbito. Clique em **Âmbitos** na navegação lateral e depois em **Novo âmbito**. Escreva uma **Etiqueta**, abra o separador **HFA** e defina:

- **Geografia**: **Todas as zonas**, ou uma zona;
- **Limitar os pontos temporais**: só algumas rondas;
- **Limitar as categorias**: só algumas categorias de indicadores;
- **Limitar as categorias de serviço**: só os indicadores ligados a alguns serviços de saúde;
- **Limitar os indicadores**, se precisar de uma lista curta.

Cada caixa "Limitar", depois de marcada, precisa de pelo menos um valor. Clique em **Guardar**, volte a **Explorar** e escolha o seu âmbito na lista do âmbito. Os utilizadores cujo acesso está limitado a certos âmbitos não podem criar um: peça a um administrador.

<div class="screenshot-placeholder">
Captura de ecrã: a janela Novo âmbito no separador HFA, com Limitar os pontos temporais e Limitar as categorias marcados e valores escolhidos (PT) → resources/screenshots/hfa_v2_pt/66_scope_hfa_limits.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Partilhar os seus números</span></h2>

Compare os seus três números com os do seu vizinho. O mesmo pacote, o mesmo âmbito, a mesma opção em **Valores**: os mesmos números? Se não, encontre a opção que difere.

## Ponto de verificação

É capaz de:

- Abrir o separador HFA em Explorar e escolher o pacote, o âmbito, o módulo e a vista
- Dizer o que **Com valores transportados** acrescenta e porque esses valores não são dados novos
- Mostrar os indicadores por zona, a nível nacional e num nível de zona, em tabela e em mapa
- Encontrar as taxas de "não sabe" e de valores em falta de um indicador
- Criar um âmbito que limita as rondas ou as categorias

## O que pode correr mal

- **Não há separador HFA.** O pacote não tem resultados HFA. Escolha outro pacote, ou peça a um administrador que gere um com dados HFA.
- **Falta uma ronda.** Foi acrescentada depois de o pacote ter sido gerado. Escolha um pacote mais recente.
- **A tabela está vazia.** Os filtros ou o âmbito não deixam nada. Alargue-os, ou volte a **Todos os dados**.
- **"Esta seleção tem demasiados valores para mostrar."** Escolha menos indicadores ou menos rondas.
- **Uma vista não aparece na lista.** **Indicadores por item de variante** só aparece quando alguns indicadores têm um grupo de variantes.

## Explorar ou uma visualização?

A página Explorar serve para olhar: nada fica guardado, e não há botão para pôr uma tabela numa apresentação ou num relatório. Para guardar ou partilhar uma tabela HFA, construa-a como visualização. É a próxima ficha, *Criar um gráfico ou uma tabela HFA*.
