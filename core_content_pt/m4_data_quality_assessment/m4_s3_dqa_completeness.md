---
marp: true
theme: fastr
paginate: true
---

## Completude do indicador

A completude do indicador verifica se as unidades sanitárias que deveriam notificar um indicador o fazem de facto. Incide sobre elementos de dados específicos, não apenas sobre o envio do formulário mensal.

**Definição:** Percentagem de unidades sanitárias que notificam em cada mês, entre as que deveriam notificar.
- Uma unidade sanitária "notifica" se houver um valor não em falta para o indicador nesse mês
- Uma unidade sanitária "deveria notificar" se tiver notificado algum volume para esse indicador pelo menos uma vez no período analisado

Uma completude mais elevada e estável aumenta a fiabilidade dos dados.

<div style="background: #E8F4F3; border-left: 4px solid #1A8A8A; padding: 0.5em 1em; font-size: 0.75em; margin-top: 0.5em;">

**Notas sobre a completude:**

- Uma completude elevada não significa que o HMIS cubra toda a prestação de serviços no país: alguns serviços são prestados fora das unidades sanitárias e algumas unidades podem não notificar.
- Onde o DHIS2 não guarda os zeros, a completude do indicador pode ser subestimada se muitas unidades sanitárias tiverem volumes baixos para esse indicador.

</div>
