---
marp: true
theme: fastr
paginate: true
---

## Verificar as ponderações e as definições antes de gerar os resultados

O módulo HFA é executado quando se gera um pacote de resultados com dados HFA. Três definições em **Predefinições dos módulos** determinam os resultados:

| Definição | Predefinição | Efeito |
|---|---|---|
| **Utilizar ponderações da amostra para os cálculos** | Desativada | Quando desativada, todas as unidades contam da mesma forma, mesmo que tenham sido carregadas ponderações |
| **Como tratar as respostas "Não sabe" (-99) nos indicadores binários** | Tratadas como valores em falta | A unidade fica excluída desse indicador |
| **Parar o script se algum indicador falhar** | Desativada | Os indicadores cujo código não pode ser executado são ignorados; os restantes são calculados |

> Se a amostra foi concebida com ponderações, ative as ponderações antes de gerar o pacote.

<!--
PRESENTER NOTES:
- Com as ponderações ativadas, uma unidade sem ponderação conta com uma ponderação de 1.
- O estrato de amostragem é guardado mas ainda não é utilizado: não há intervalos de confiança.
- As definições não podem ser alteradas na janela de geração; altere primeiro as Predefinições dos módulos e depois gere um novo pacote.
- Folheto: 09 Gerar os resultados HFA.
-->
