---
marp: true
theme: fastr
paginate: true
---

## Proteção nas comunicações e no servidor

- Todas as comunicações entre os utilizadores e a plataforma são **cifradas (HTTPS)**, com certificados renovados automaticamente
- Palavras-passe, chaves e outros segredos **ficam no servidor**; a plataforma recusa-se a arrancar se faltar algum
- O acesso direto ao servidor está limitado a **dois engenheiros autorizados**, com chaves criptográficas, não palavras-passe
- As análises correm em **contentores descartáveis** que só veem a sua própria pasta de trabalho e são apagados no fim

<!--
NOTAS DO APRESENTADOR:
- A cifragem TLS é feita pelo nginx, com certificados geridos pelo certbot; o acesso SSH é feito apenas por chave.
- Os segredos são passados aos contentores no arranque e nunca são enviados para o navegador.
-->
