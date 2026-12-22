---
marp: true
theme: fastr
paginate: true
---

## Usar as relações demográficas para estimar os denominadores

Quando se tem um ponto de entrada — por exemplo, o número de gravidezes a partir da CPN1 — é possível encadear rácios demográficos para calcular a população-alvo de todos os outros serviços. Cada seta da cascata é uma taxa definida no módulo, com um valor predefinido que pode ser substituído por números nacionais (DHS, UN IGME, estatísticas vitais):

- Gravidezes → nados-vivos usa as taxas de perda de gravidez, de gémeos e de nados-mortos
- Nados-vivos → lactentes elegíveis para a DPT usa a mortalidade neonatal
- Lactentes elegíveis para a DPT → crianças elegíveis para o sarampo usa a mortalidade pós-neonatal

Combinando a cadeia, o FASTR consegue deduzir o denominador de qualquer serviço a partir de qualquer dado de entrada.
