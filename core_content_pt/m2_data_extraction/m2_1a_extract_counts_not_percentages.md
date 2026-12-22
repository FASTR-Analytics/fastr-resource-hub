---
marp: true
theme: fastr
paginate: true
---

## Contagens, não percentagens

<div class="columns">
<div>

| Extrair | **Não** extrair |
|------------|--------------------|
| Visitas CPN1 por unidade sanitária por mês | Taxa de cobertura CPN1 (%) |
| Doses de Penta1 administradas | Proporção de cobertura de vacinação |
| Partos nas unidades sanitárias | Indicadores de cobertura pré-calculados |

</div>
<div>

**Porquê contagens?**

- Uma percentagem limita-se a 100 e esconde o volume e os valores atípicos.
- Percentagens de unidades sanitárias de tamanhos diferentes não se somam num total regional.
- A plataforma calcula a cobertura com as contagens e os denominadores (módulos **Denominadores de cobertura** e **Estimativas de cobertura**).
- Os módulos **Avaliação** e **Ajustes da qualidade dos dados** precisam de contagens em bruto.

</div>
</div>

<!--
NOTAS DO APRESENTADOR:
- O FASTR analisa contagens de serviços em bruto, não percentagens, proporções ou valores de cobertura pré-calculados.
- Esta é a regra mais importante para a extração de dados.
- Erro comum: extrair "elementos de dados" do DHIS2 que já armazenam a % de cobertura.
- Extrair sempre o numerador (número de serviços); a plataforma trata do resto.
- Se o indicador do DHIS2 disser "taxa", "%" ou "proporção", é o campo errado.
- Os ajustes de valores atípicos e de completude só funcionam com contagens em bruto.
- Exemplo concreto para ancorar a regra: visitas CPN1 (contagem) vs taxa de cobertura CPN1 (%).
-->
