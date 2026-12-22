---
marp: true
theme: fastr
paginate: true
---

## Anexo técnico: dados que entram e que saem

- **DHIS2**: os dados são importados pela API web do DHIS2, que só precisa de acesso de leitura; nada é escrito de volta no DHIS2
- **Ficheiros**: dados de inquéritos e outros conjuntos de dados podem ser carregados em CSV
- **Exportações**: gráficos, apresentações e relatórios descarregam-se em PowerPoint, PDF ou Word; as tabelas em CSV
- **Ferramentas de IA externas**: uma ligação só de leitura (MCP) ao pacote de resultados fixado, com a conta do utilizador

<!--
NOTAS DO APRESENTADOR:
- A ligação ao DHIS2 precisa apenas de acesso de leitura ao DHIS2 do país.
- A ligação só de leitura admite apenas as rotas expressamente previstas para ela; a gestão de contas e tokens nunca é acessível por ela.
-->
