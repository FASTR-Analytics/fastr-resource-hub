---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA na plataforma"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Ficheiros</span> <span class="arrow">→</span> <span class="step current">Configuração</span> <span class="arrow">→</span> <span class="step">Rondas</span> <span class="arrow">→</span> <span class="step">Importação</span> <span class="arrow">→</span> <span class="step">Ponderações</span> <span class="arrow">→</span> <span class="step">Indicadores</span> <span class="arrow">→</span> <span class="step">Código</span> <span class="arrow">→</span> <span class="step">Revisão IA</span> <span class="arrow">→</span> <span class="step">Resultados</span></div>

# Configurar o HFA

<p class="meta-line"><strong>Atividade</strong> · <strong>HFA na plataforma</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Antes de começar</p>

- ☐ A sua conta tem a permissão **Configurar os dados**
- ☐ Sabe quantos níveis de zona administrativa tem o ficheiro do inquérito (por exemplo, país, região, distrito)
- ☐ Sabe que colunas de unidade sanitária o ficheiro contém: tipo, propriedade, outras

<p class="sb-label">Porque é importante</p>

A configuração decide como as unidades sanitárias são agrupadas em todos os resultados HFA. O número de níveis de zona administrativa só pode ser alterado enquanto a lista de unidades sanitárias HFA estiver vazia, por isso defina-o antes da primeira importação.

</aside>
<div class="p1-main">

## O que vai fazer

Definir o número de níveis de zona administrativa e as colunas de unidade sanitária para o HFA e ver onde fica a lista de unidades sanitárias HFA.

<h2 class="step-h"><span class="step-n">1</span><span>Abrir a configuração HFA</span></h2>

Clique em **Dados** na navegação lateral. A página Dados mostra as suas linhas em secções: **HMIS**, **HFA**, **ICEH** e **Definições da instância**. Em **HFA**, clique em **Configuração**.

O HFA tem a sua própria configuração e a sua própria lista de unidades sanitárias, separadas do sistema de informação sanitária (HMIS). Configurar o HFA não altera nada no HMIS, e a equipa do HMIS não precisa de carregar as unidades sanitárias do HFA.

<div class="screenshot-placeholder">
Captura de ecrã: a página Dados com a secção HFA (Configuração, Estabelecimentos, Pontos temporais, Pesos de amostragem, Indicadores, Dados, Mapas GeoJSON) e o respetivo estado (PT) → resources/screenshots/hfa_v2_pt/04_data_page_hfa_section.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Definir os níveis de zona administrativa</span></h2>

A zona administrativa 1 é o país. Em **Nível máximo de zona administrativa**, escolha o nível mais detalhado do ficheiro do inquérito: **2** só para região, **3** para região e distrito, **4** para mais um nível. Clique em **Atualizar o nível de zona administrativa**.

Os nomes dos níveis (Região, Distrito) definem-se uma só vez para toda a plataforma, em **Definições da instância** › **Rótulos das zonas administrativas**. O HMIS e o HFA partilham-nos.

<h2 class="step-h"><span class="step-n">3</span><span>Escolher as colunas de unidade sanitária</span></h2>

Em **Colunas dos estabelecimentos de saúde**, assinale as colunas que o ficheiro do inquérito contém:

- **Tipos de estabelecimentos de saúde**: necessário se quiser resultados desagregados por tipo de unidade (hospital, centro de saúde, etc.).
- **Propriedade dos estabelecimentos de saúde**: público, privado, confessional.
- **Campo personalizado 1** a **Campo personalizado 5**: qualquer outro atributo, como urbano ou rural. Escreva uma etiqueta ao lado de cada um para que se saiba o que contém.

Clique em **Atualizar as colunas dos estabelecimentos de saúde**.

Não precisa de deixar isto perfeito agora. Se associar uma coluna personalizada durante a importação dos dados, a importação ativa-a por si. Os tipos de unidade têm de estar ativados aqui (ou associados na importação) para que as figuras ofereçam uma desagregação por tipo de unidade; o pacote de resultados seguinte passa a incluí-la.

<div class="screenshot-placeholder">
Captura de ecrã: a página Configuração do HFA com o Nível máximo de zona administrativa em 3 e, em Colunas dos estabelecimentos de saúde, Tipos e Propriedade assinalados (PT) → resources/screenshots/hfa_v2_pt/05_hfa_configuration.png
</div>

<!-- TO CONFIRM: is the Facility Names checkbox also offered for HFA, and does the HFA import use it? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Saber de onde vêm as unidades sanitárias HFA</span></h2>

Não há um carregamento separado de unidades sanitárias para o HFA. A importação dos dados de cada ronda cria e atualiza as unidades sanitárias HFA a partir do próprio ficheiro de dados. Não precisa de um ficheiro de amostra nem de uma lista associada ao HMIS.

Em **HFA**, clique em **Estabelecimentos** para ver a lista depois de importar uma ronda: uma linha por unidade sanitária, com as suas zonas administrativas e colunas. **Transferir** guarda-a como CSV.

<div class="screenshot-placeholder">
Captura de ecrã: a página Estabelecimentos do HFA com a tabela das unidades sanitárias e o painel direito com o número de zonas administrativas e Estabelecimentos não utilizados (PT) → resources/screenshots/hfa_v2_pt/06_hfa_facilities.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Corrigir ou limpar as unidades sanitárias</span></h2>

- **Corrigir uma unidade sanitária.** Clique na sua linha. Em **Editar o estabelecimento**, altere as zonas administrativas ou as colunas e clique em **Guardar**. Um valor definido à mão é mantido pelas importações seguintes, a não ser que escolha o contrário.
- **Retirar as unidades sanitárias sem dados.** Em **Estabelecimentos não utilizados**, clique em **Remover**. A plataforma conta as unidades que não têm dados nem ponderações de amostragem e pede-lhe que confirme. As zonas administrativas que fiquem sem nenhuma unidade sanitária também são retiradas.

<div class="screenshot-placeholder">
Captura de ecrã: a janela Editar o estabelecimento de uma unidade sanitária HFA, com os campos de zona administrativa e tipo de unidade e o botão Guardar (PT) → resources/screenshots/hfa_v2_pt/07_edit_facility.png
</div>

## Ponto de verificação

- A linha **Configuração** do HFA mostra o seu nível de zona administrativa e as colunas de unidade sanitária
- Sabe que a lista de unidades sanitárias se preenche sozinha na primeira importação

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## O que pode correr mal

- **Precisa de alterar o número de níveis de zona administrativa depois de uma importação.** Está bloqueado enquanto existirem unidades sanitárias HFA. Elimine os dados HFA e depois as unidades sanitárias (**Eliminar estabelecimentos** na página Estabelecimentos), altere o nível e volte a importar. <!-- TO CONFIRM: must HFA data (and weights) be deleted before Delete facilities works on the HFA Facilities page? -->
- **Não há desagregação por tipo de unidade na página Explorar.** A página Explorar ainda não oferece esta desagregação. Em vez disso, crie uma figura com uma desagregação por tipo de unidade.

## A seguir

**Adicionar uma ronda do inquérito**: criar o ponto temporal a que pertencem os seus dados.
