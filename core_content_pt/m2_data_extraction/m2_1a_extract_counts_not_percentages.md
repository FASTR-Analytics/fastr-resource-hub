---
marp: true
theme: fastr
paginate: true
---

## Extrair contagens, não percentagens

<div class="columns">
<div>

| Extrair | **Não** extrair |
|------------|--------------------|
| Visitas ANC1 por unidade sanitária por mês | Taxa de cobertura ANC1 (%) |
| Doses de Penta1 administradas | Proporção de cobertura de vacinação |
| Partos nas unidades sanitárias | Indicadores de cobertura pré-calculados |

</div>
<div>

**Porquê contagens?**

- Não é possível detetar valores atípicos numa percentagem: limita-se a 100 e esconde o volume.
- As percentagens não se somam entre unidades sanitárias de dimensões diferentes para um total regional.
- A plataforma calcula a cobertura a partir das contagens e dos denominadores populacionais (módulos **Denominadores de cobertura** e **Estimativas de cobertura**).
- Os ajustes de valores atípicos e de completude (módulos **Avaliação** e **Ajustes da qualidade dos dados**) precisam de contagens em bruto.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- O FASTR analisa contagens de serviços em bruto, não percentagens, proporções ou valores de cobertura pré-calculados.
- Esta é a regra mais importante para a extração de dados.
- Erro comum: extrair "elementos de dados" do DHIS2 que já armazenam a % de cobertura.
- Extrair sempre o numerador (número de serviços); a plataforma trata do resto.
- Se o indicador do DHIS2 disser "taxa", "%" ou "proporção", é o campo errado.
- Exemplo concreto para ancorar a regra: Visitas ANC1 (contagem) vs taxa de cobertura ANC1 (%).
-->
