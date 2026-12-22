---
marp: true
theme: fastr
paginate: true
---

## Anexo técnico: autenticação e controlo de acesso

- Autenticação pelo **Clerk**; identidade verificada em cada pedido, antes de qualquer ação
- **Aprovação da conta**, depois quatro permissões da instância: ver dados, gerir dados, ver utilizadores, gerir utilizadores
- Os **âmbitos** limitam um utilizador a um conjunto de áreas, anos ou módulos, em toda a plataforma
- **Produtos e pastas**: um proprietário, depois acessos de leitura ou edição para pessoas ou equipas; um **registo** guarda as alterações a definições, dados e utilizadores

<!--
NOTAS DO APRESENTADOR:
- Cada rota declara a sua proteção (autenticado, aprovado, permissão, nível de produto ou pasta); uma rota sem proteção só é acessível a um utilizador autenticado.
- Os tokens de acesso pessoais das ferramentas externas são verificados na base em cada chamada: retirar um tem efeito imediato.
-->
