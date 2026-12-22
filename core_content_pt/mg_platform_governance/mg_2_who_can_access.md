---
marp: true
theme: fastr
paginate: true
---

## Quem pode aceder aos dados?

- Todos entram através de um **serviço de autenticação especializado** (Clerk): a plataforma nunca guarda palavras-passe
- Uma conta nova não vê nada até um **administrador do ministério a aprovar**
- Quatro permissões definem o que cada pessoa pode fazer: ver dados, gerir dados, ver utilizadores, gerir utilizadores
- Os **âmbitos** limitam um utilizador a uma parte dos dados, por exemplo uma região; cada pasta e cada produto tem os seus leitores e editores

<!--
NOTAS DO APRESENTADOR:
- A identidade é verificada em cada pedido, antes de qualquer outra ação.
- Um pequeno grupo identificado de administradores FASTR trata da implementação e do apoio.
- O acesso a um produto ou pasta pode ser dado a uma pessoa ou a uma equipa; quem decide é o proprietário.
-->
