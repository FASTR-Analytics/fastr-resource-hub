---
marp: true
theme: fastr
paginate: true
---

## Usar as relações demográficas para estimar os denominadores

A partir de um ponto de entrada (por exemplo, as gravidezes obtidas da CPN1), encadeiam-se rácios demográficos para obter a população-alvo de cada outro serviço. Cada seta da cascata é uma taxa do módulo; o valor predefinido pode ser substituído por números nacionais (DHS, UN IGME, estatísticas vitais):

- Gravidezes → nados-vivos: perda de gravidez, gémeos, nados-mortos
- Nados-vivos → lactentes elegíveis para a DPT: mortalidade neonatal
- Elegíveis para a DPT → elegíveis para o sarampo: mortalidade pós-neonatal

Com a cadeia, o FASTR deduz o denominador de qualquer serviço a partir de um único dado de entrada.
