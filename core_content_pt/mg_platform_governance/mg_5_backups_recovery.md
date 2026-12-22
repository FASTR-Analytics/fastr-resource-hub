---
marp: true
theme: fastr
paginate: true
---

## Cópias de segurança e recuperação

- É feita uma cópia da base de cada país **a cada 30 minutos**, guardada durante 3 dias
- São guardadas **cópias completas do armazenamento** diárias, semanais e mensais
- Uma instância de país inteira pode ser **reconstruída a partir de uma cópia**, mesmo no pior cenário
- As cópias são feitas e guardadas **fora da aplicação**: um problema na aplicação não as pode atingir

<!--
NOTAS DO APRESENTADOR:
- Dois níveis independentes: cópias da base a cada 30 minutos para recuperar de uma eliminação acidental ou de uma importação errada, e cópias do volume de armazenamento que cobrem bases, ficheiros e registos.
- A reposição de uma cópia é uma tarefa de operação, feita pela equipa de engenharia FASTR.
-->
