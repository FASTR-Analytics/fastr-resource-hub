---
marp: true
theme: fastr
paginate: true
---

## Cada país está totalmente separado

- Cada país tem a **sua própria aplicação e a sua própria base de dados**
- **Nada é partilhado** entre países: nem base de dados, nem ficheiros
- A aplicação de cada país liga-se apenas à sua própria base: **uma fuga de um país para outro é estruturalmente impossível**
- Dentro de um país, os âmbitos e os acessos às pastas e produtos decidem quem vê o quê

<!--
NOTAS DO APRESENTADOR:
- O isolamento está na arquitetura, não é apenas uma regra: contentores separados, uma base PostgreSQL separada e uma pasta de armazenamento separada para cada país.
- É a resposta mais forte à pergunta «os nossos dados poderiam chegar a outro país?».
-->
