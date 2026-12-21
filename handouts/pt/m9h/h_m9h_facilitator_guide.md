---
marp: true
theme: fastr-handout
paginate: true
class: facilitator
footer: "FASTR · HFA na plataforma · Facilitador"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Guia do facilitador — HFA na plataforma

<p class="meta-line"><strong>Guia do facilitador</strong> · <strong>HFA na plataforma</strong> · <strong>12 atividades + perguntas frequentes · cerca de 1,5 dias</strong></p>

## Objetivo

Este módulo leva os analistas HFA de um ficheiro de inquérito até resultados em que podem confiar na plataforma FASTR. HFA quer dizer avaliação das unidades sanitárias (*health facility assessment*): um inquérito às unidades sanitárias, feito em rondas. A plataforma chama a uma ronda um **ponto temporal**.

O módulo tem duas metades. A **configuração** (atividades 1 a 9) traz o inquérito para a plataforma, constrói o conjunto de indicadores, verifica-o com o assistente de IA e gera os resultados. Os **resultados** (atividades 10 a 12) leem-nos e apresentam-nos. O mais difícil não são os cliques: é ler o código dos indicadores ao lado do questionário. Dê mais tempo às atividades 7 e 8.

No fim, cada mesa deve ter uma ronda importada, um conjunto de indicadores sem erros, um conjunto de indicadores verificados por uma pessoa e um pacote de resultados que sabe explicar, incluindo porque pode faltar uma ronda num gráfico.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## A sessão num relance

| # | Atividade | Duração | Formato |
|---|----------|------|--------|
| 1 | Antes de começar: preparar os ficheiros do inquérito | ~20 min | Mesas |
| 2 | Configurar o HFA | ~10 min | Demonstração, depois mesas |
| 3 | Adicionar uma ronda do inquérito | ~5 min | Demonstração, depois mesas |
| 4 | Importar uma ronda do inquérito | ~25 min + tempo do servidor | Demonstração, depois mesas |
| 5 | Adicionar ponderações de amostragem | ~10 min | Mesas |
| 6 | Construir o conjunto de indicadores | ~30 min | Demonstração, depois mesas |
| 7 | Escrever e verificar o código dos indicadores | ~40 min | Mesas, pares |
| 8 | Rever os indicadores com o assistente de IA | ~40 min | Mesas, um operador |
| 9 | Gerar os resultados HFA | ~25 min | Demonstração, depois mesas |
| 10 | Explorar os resultados HFA | ~20 min | Pares |
| 11 | Criar um gráfico ou uma tabela HFA | ~25 min | Pares |
| 12 | Ler os resultados HFA com cuidado | ~20 min | Mesas, discussão |
| — | Perguntas frequentes | conforme necessário | Referência |

Os tempos das fichas são apenas de prática. Acrescente cerca de 10 minutos por demonstração e tempo para a sala acompanhar: conte com cerca de um dia e meio.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Conduzir a sessão

**Decida como as mesas partilham a plataforma.** Quase todo este módulo altera a instância inteira: a configuração, os pontos temporais, os dados importados, o conjunto de indicadores e as opções do módulo são partilhados por todos os que lá trabalham. Quarenta pessoas numa só instância vão sobrepor o trabalho umas das outras. Antes da formação, escolha uma destas duas formas de organização:

- **Uma instância de formação por mesa.** Cada mesa faz todos os passos a sério. É a melhor opção, quando é possível.
- **Uma instância partilhada.** Faça no ecrã os passos que afetam toda a instância (configuração, pontos temporais, importação, ponderações, carregamento do conjunto de indicadores, opções do módulo, geração do pacote). As mesas acompanham nas fichas e depois trabalham em paralelo no conjunto de indicadores, cada mesa nas suas categorias. Só uma pessoa na sala clica em **Pedir à IA para verificar**.

<!-- TO CONFIRM: how many training instances can be made for a workshop, and who sets them up -->

**Contas.** Todos os participantes que vão alterar a configuração precisam da permissão para configurar os dados. Verifique-o na véspera, na página **Utilizadores**. Um participante sem essa permissão vê as páginas, mas não os botões.

**Organização da sala.** Mesas de cinco ou seis pessoas, pelo menos um portátil por par, um ecrã por mesa se possível. Nomeie um **operador** por mesa: a pessoa que tem as mãos no teclado para a revisão pela IA e para a geração do pacote. Os outros leem o questionário e verificam. Ponha em cada mesa um questionário impresso com os códigos das respostas: as atividades 7 e 8 dependem dele.

**Ficheiros a preparar.** Ponha-os numa pasta partilhada e, se puder, carregue-os uma vez em cada instância como ficheiros existentes, para poupar tempo de carregamento:

- **Dados do inquérito (CSV)**: uma ronda, uma linha por unidade sanitária. Anonimize-os: retire os nomes dos inquiridos, os números de telefone, a posição GPS e as respostas de texto livre. Mantenha o identificador da unidade e as colunas das zonas administrativas.
- **Questionário (XLSForm)**: o formulário Excel com as folhas `survey` e `choices`, correspondente ao CSV. Um questionário em Word ou noutro formato não pode ser importado; converta-o primeiro.
- **Ponderações de amostragem (CSV)**: identificador da unidade e ponderação para a mesma ronda, e opcionalmente uma coluna de estrato.
- **Opcional**: um ficheiro de indicadores do país em Excel, se a equipa de análise tiver um.

Teste toda a cadeia uma vez na instância de formação antes do dia: importação, ponderações, indicadores predefinidos, revisão pela IA em alguns indicadores, geração do pacote. Anote quanto tempo demora o pacote.

**Ritmo.** As atividades 1 a 5 são um pré-requisito: uma mesa sem dados importados não pode fazer nada a seguir. Confirme que cada mesa tem dados antes de passar ao conjunto de indicadores. A atividade 8 demora bastante num conjunto completo; deixe a IA trabalhar enquanto as mesas continuam a ler código da atividade 7.

**A mensagem a transmitir.** A IA consegue verificar centenas de indicadores depressa. Não conhece o questionário do seu país. É uma pessoa que lê o código ao lado das perguntas e marca cada indicador como verificado.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## As atividades

### 1–5. Configuração: ficheiros, configuração, rondas, importação, ponderações · ~70 min + demonstrações

**O que acontece.** As mesas verificam os ficheiros, definem a configuração HFA, acrescentam a ronda como ponto temporal, importam os dados do inquérito com o questionário e importam as ponderações.

**Demonstrar.** Uma importação completa no ecrã, passo a passo, antes de as mesas experimentarem. Pare no passo **Correspondências** (coluna do identificador da unidade, ponto temporal) e em **Rever e iniciar**.

**Pode dizer, por exemplo:** *"Uma importação substitui todos os dados dessa ronda. Se importarem o ficheiro errado, importem de novo o ficheiro certo para a mesma ronda."*

**Pontos de atenção:**
- Ponderações ignoradas: as ponderações foram importadas antes dos dados. Importe primeiro os dados e depois de novo as ponderações.
- Eliminar um ponto temporal elimina também os seus dados e as suas ponderações.
- Uma ronda que se estende por vários meses continua a precisar de um só mês. <!-- TO CONFIRM: which month to choose (start or end of fieldwork) until rounds can be date ranges -->

### 6. Construir o conjunto de indicadores · ~30 min · demonstração, depois mesas

**O que acontece.** Os participantes abrem **Dados → Indicadores** em HFA, carregam o conjunto predefinido ou um ficheiro do país, leem as colunas **Estado** e **Consistente** e encontram os indicadores que falham em todas as rondas.

**Demonstrar.** **Importar indicadores predefinidos** e depois filtrar **Estado** pelos erros. Abra um indicador que falha em todas as rondas e mostre porquê: a variável não existe neste inquérito.

**Pode dizer, por exemplo:** *"Chegam cerca de 475 indicadores de uma vez. Alguns vão falhar porque o vosso país fez a pergunta de outra forma. É normal. O nosso trabalho é encontrá-los e decidir: corrigir ou eliminar."*

**Sinais de sucesso:** Cada mesa consegue nomear três indicadores que falham em todas as rondas e dizer porquê.

**Pontos de atenção:**
- Botões a cinzento: não existe nenhum ponto temporal.
- Uma mesa que clica em **Substituir todos os existentes** numa instância partilhada. Combine antes quem pode carregar o conjunto.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 7. Escrever e verificar o código dos indicadores · ~40 min · mesas, pares

**O que acontece.** Os pares leem indicadores existentes ao lado do questionário e depois escrevem um novo indicador com um filtro e copiam-no para as outras rondas.

**Demonstrar.** Abra "veículo em condições de funcionamento" e leia em voz alta o código (`inf_07d == 1`) e o filtro (`inf_07 == 1`), com o questionário no ecrã.

**Pode dizer, por exemplo:** *"`== 1` quer dizer que o código da resposta é 1, que neste questionário é sim. Testem sempre o sim. Nunca escrevam 'não é não', porque 'não sabe' também não é não."*

**Sinais de sucesso:** Cada par consegue explicar por palavras simples um código e um filtro, e escreveu um indicador sem erros.

**Pontos de atenção:**
- `!=` no código escrito pelos participantes.
- Comparações com as etiquetas das respostas (`== "yes"`) em vez dos códigos das respostas.
- Condições do tipo "entre" postas no código em vez do filtro.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 8. Rever os indicadores com o assistente de IA · ~40 min · um operador por mesa

**O que acontece.** O operador clica em **Pedir à IA para verificar**. Enquanto a IA trabalha, a mesa lê os seus breves relatórios. Depois a mesa percorre em conjunto **Verificar as alterações da IA**, usando **Mostrar alterações**, e marca cada indicador como verificado ou corrige-o.

**Demonstrar.** Três indicadores em **Verificar as alterações da IA**: um de verificação rápida, um a verificar com atenção e um criado pela IA. Para cada um, leia a nota da IA, abra **Mostrar alterações** e decida em voz alta.

**Pode dizer, por exemplo:** *"A IA diz-vos o que alterou e o que devem ver. É o rascunho de um colega, não uma assinatura. Quando clicam em Marcar como verificado, são vocês que dizem que está certo."*

**Sinais de sucesso:** Cada mesa verificou pelo menos 20 indicadores e consegue nomear um em que a IA errou ou um que não conseguiu decidir.

**Pontos de atenção:**
- Participantes que clicam em **Marcar como verificado** sem ler. Peça-lhes que expliquem o último que marcaram.
- A IA que se interrompe a meio num conjunto grande: escreva "continua" no chat.
- Alguém que guarda uma alteração com **Guardar**: esse indicador volta a **Requer verificação pela IA**. É o esperado.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 9. Gerar os resultados HFA · ~25 min · demonstração, depois mesas

**O que acontece.** Os participantes verificam **Predefinições dos módulos** para **Avaliação de unidades sanitárias**, geram um pacote com dados HFA, abrem-no e percebem porque pode faltar uma ronda.

**Demonstrar.** As três opções, e depois **Gerar novo pacote de resultados** com **Dados HFA** marcado. Enquanto corre, explique os valores transportados com o exemplo da página em falta no livro de registo.

**Pode dizer, por exemplo:** *"As ponderações estão desativadas por predefinição. Se importaram ponderações e deixarem isto desativado, os vossos resultados não são ponderados."*

**Sinais de sucesso:** Um pacote **Pronto** com um separador HFA, e participantes capazes de explicar **Observados** e **Com valores transportados**.

**Pontos de atenção:**
- Resultados não ponderados: a opção das ponderações estava desativada.
- Um indicador que falta em todas as rondas: tinha um erro e foi ignorado.
- Fixar: decida quem pode fixar. Fixar muda o pacote com que começam todas as novas apresentações.

### 10–12. Resultados: explorar, gráficos e tabelas, ler com cuidado · ~65 min

**O que acontece.** Os pares leem o pacote em Explorar, constroem gráficos e tabelas e depois discutem em mesa o que os resultados podem e não podem sustentar.

**Pontos de atenção:**
- Valores transportados apresentados como medidos. Os gráficos ainda não os assinalam; peça uma legenda.
- Resultados comparados entre rondas quando a pergunta ou o código mudou entre elas. Veja a coluna **Consistente**.
- Percentagens calculadas sobre poucas unidades numa zona, lidas como resultados sólidos.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Erros frequentes e soluções

| O que os participantes veem | Causa | Solução |
|---|---|---|
| Botões de importação e transferência a cinzento na página dos indicadores | Não existe nenhum ponto temporal | Adicionar um ponto temporal |
| Ponderações "ignoradas" | As unidades ainda não estão na lista de unidades HFA | Importar primeiro os dados da ronda e depois as ponderações |
| O questionário é recusado | Não é um XLSForm, ou falta uma folha | Usar um XLSForm com as folhas `survey` e `choices` |
| Uma opção de escolha múltipla falta nas variáveis | A opção está nos dados, mas não na lista de escolhas do questionário | Acrescentar a opção ao XLSForm e importar de novo |
| Os indicadores predefinidos falham em todas as rondas | O país fez a pergunta de outra forma, por exemplo como texto | Corrigir o código ou eliminar o indicador |
| O Estado mostra um erro com uma variável que parece certa | A ortografia ou as maiúsculas e minúsculas diferem das do inquérito | Inserir a variável a partir do painel **Variáveis** em vez de a escrever |
| Indicadores de volta a **Requer verificação pela IA** | Uma gravação, uma nova importação dessa ronda ou uma categoria eliminada | Lançar de novo a revisão pela IA e depois verificar |
| Resultados não ponderados | **Utilizar ponderações da amostra para os cálculos** desativada | Ativá-la e gerar um novo pacote |
| Falta uma ronda num gráfico | Não há código para essa ronda, ou o indicador foi ignorado | Verificar o código da ronda e a coluna **Estado** |
| Gráficos do conjunto antigo que deixam de funcionar depois de uma nova importação de indicadores | Os identificadores dos indicadores mudaram com **Substituir todos os existentes** | Usar **Adicionar aos existentes**, ou refazer os gráficos |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Para encerrar

Cada mesa deve sair com uma lista curta: os indicadores que eliminou e porquê, os indicadores sobre os quais não conseguiu decidir e as perguntas para a equipa de análise. Essa lista é o ponto de partida do conjunto de indicadores do próprio país.

## Perguntas frequentes

> **P: A ordem dos passos de configuração importa?**
> R: Sim. As rondas antes dos dados, os dados antes das ponderações, pelo menos uma ronda antes dos indicadores, os indicadores antes dos resultados.

> **P: Um indicador pode ficar de fora de algumas rondas?**
> R: Sim. O código define-se ronda a ronda, e uma ronda pode não ter nenhum.

> **P: Importar um ficheiro de indicadores aplica o código a todas as rondas?**
> R: Quando o ficheiro tem uma só coluna de código e tem várias rondas, escolha **Aplicar a todos os N pontos temporais** no passo dos pontos temporais.

> **P: Como obtenho resultados por tipo de unidade sanitária?**
> R: Ative **Tipos de estabelecimentos de saúde** na **Configuração** HFA, ou associe a coluna do tipo ao importar, e depois gere um novo pacote.

## Plano de recurso

> Se a plataforma não estiver disponível, faça as atividades 7 e 12 em papel: imprima dez indicadores com o código e o filtro ao lado das páginas do questionário que usam, e peça às mesas que encontrem os erros.
