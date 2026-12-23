# 📸 Guia de Imagens e Prompts — Cardápio Digital

Referência pronta para gerar ou preparar as imagens de cada novo cliente antes de subir para `public/images/`.

---

## 1. Padrão de Arquivos e Pastas

Salve todas as imagens em `public/images/` usando **nomes em minúsculo sem acentos** (slug):

| Tipo | Nome sugerido | Proporção | Observações |
| :--- | :--- | :--- | :--- |
| Logo | `logo.webp` | `1:1` (quadrada) | Fundo escuro ou transparente; exibida em círculo |
| Slides do Hero | `hero-1.webp`, `hero-2.webp`, `hero-3.webp` | **`21:9`** | Usar `ctaOnly: true` quando o texto já estiver na arte |
| Produtos | `nome-do-produto.webp` | **`4:5`** (ex.: `418×500px` ou `836×1000px`) | Sem textos/badges na imagem; fundo escuro valoriza comida |

> 💡 **Dica:** Prefira sempre `.webp` (carregamento muito mais rápido no 4G/5G do cliente).

---

## 2. Prompt Base — Fotos de Produtos (`4:5`)

Copie e adapte os ingredientes entre `[colchetes]`:

```text
Professional commercial food photography of [NOME E DESCRIÇÃO DO PRATO, ex: an artisanal double cheeseburger with brioche bun, 2 juicy smashed beef patties 130g, melted cheddar cheese, crispy bacon strips and special house sauce], centered hero composition, slight 15-degree front angle, dark matte slate background with subtle warm rim lighting, ultra appetizing textures, glistening melted cheese, condensation droplets if cold drink, crisp focus, shallow depth of field, 8k editorial menu photo, no text, no watermark, no logos, aspect ratio 4:5.
```

### Adaptações rápidas:
- **Batata Frita / Porções:** `"in a clean ceramic bowl or matte black basket, golden crispy fries topped with melted cheddar and crispy bacon bits..."`
- **Bebida Gelada (Lata / Garrafa):** `"ice-cold bottle/can covered in realistic fresh water condensation droplets, dark moody studio backdrop, dramatic rim light, aspect ratio 4:5"`
- **Açaí / Sobremesas:** `"creamy deep purple açaí bowl topped with fresh sliced strawberries, banana, granola and condensed milk drizzle, overhead-angled 45-degree studio shot..."`

---

## 3. Prompt Base — Banner Hero (`21:9` com texto na arte)

Quando usar `"ctaOnly": true` no `products.json`, o site coloca **apenas o botão de ação no canto inferior esquerdo** sobre a imagem. Por isso, deixe espaço escuro/limpo na área inferior esquerda do banner:

```text
Ultra-wide 21:9 commercial burger delivery hero banner for social/web, dark charcoal brick and smoky ember atmosphere, rich dramatic studio lighting, explosive appetizing [DESCRIÇÃO DO LANÇAMENTO/PRODUTO EM DESTAQUE] positioned prominently on the right side. On the left side, clean bold modern typography in Portuguese: "[FRASE CURTA DE IMPACTO, ex: O VERDADEIRO ARTESANAL NA BRASA]" with smaller crisp subtitle "[SUBTÍTULO CURTO]". Leave clean dark negative space in the bottom-left corner for a website button overlay. High contrast, appetizing colors, no watermarks, aspect ratio 21:9.
```

---

## 4. Checklist Antes do Deploy

- [ ] Todas as imagens referenciadas em `public/data/products.json` existem dentro de `public/images/` com exatamente o mesmo nome (atenção a maiúsculas/minúsculas no Linux/GitHub Pages).
- [ ] Nenhum texto ou selo promocional desenhado nas fotos dos produtos (deixe `badge: ""` no JSON se preferir visual limpo).
- [ ] Banners do Hero testados no desktop e celular mantendo a proporção `21:9`.
