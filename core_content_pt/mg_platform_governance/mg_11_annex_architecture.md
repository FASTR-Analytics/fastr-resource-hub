---
marp: true
theme: fastr
paginate: true
---

## Anexo técnico: arquitetura

- **Aplicação web** em TypeScript (SolidJS); nada a instalar
- **Servidor** em TypeScript sobre Deno (Hono), com uma base **PostgreSQL** e uma cache Valkey, cada uma no seu contentor, por país
- **Análises** em R, executadas em contentores Docker de curta duração lançados pelo servidor
- Alojamento na DigitalOcean; tráfego através do nginx, com um certificado por país

<!--
NOTAS DO APRESENTADOR:
- Cada instância de país: um contentor da aplicação, um contentor da base de dados e um contentor de cache, com a sua própria pasta no volume de armazenamento (base, área isolada das análises, ficheiros carregados).
- Código-fonte: github.com/FASTR-Analytics/platform (aplicação) e github.com/FASTR-Analytics/modules (análises), com a licença livre MIT.
-->
