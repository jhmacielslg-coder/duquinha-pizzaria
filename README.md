# 🍔 Template Base — Cardápio Digital & Delivery

Pasta-molde limpa e pronta para ser clonada para novos clientes (hamburguerias, pizzarias, lanchonetes, açaí, bares etc.).

---

## ⚡ Forma rápida: criar novo cliente com o script

Na pasta pai (`Antigravity`), execute no PowerShell:

```powershell
.\novo-cliente.ps1
```

O script pergunta os dados do cliente, copia esta pasta (ignorando `.git`, `node_modules` e `dist`), preenche `public/data/products.json` e `package.json`, inicializa o Git e roda `npm install`.

---

## 📋 Forma manual (caso prefira copiar na mão)

1. Duplique esta pasta `CARDAPIO` e renomeie a cópia para o nome do cliente (se houver `.git` oculta, remova a pasta `.git` da cópia antes de iniciar um novo repositório).
2. Abra o terminal dentro da **nova pasta** clonada e rode:
   ```powershell
   git init
   npm install
   npm run dev
   ```
3. Personalize o cardápio editando **apenas um único arquivo**:
   - **`public/data/products.json`**:
     - `config.storeSlug`: identificador único sem espaços (ex.: `"burger_house"`). Isola cache do admin e dados salvos do cliente no `localStorage`.
     - `config.storeName`, `storeTagline`, `description`, `address`, `pickupAddress`, `whatsapp`, `whatsappDisplay`, `deliveryFee`, `deliveryTime`, `pixKey`, `pixName`, `primaryColor`, `instagram`.
     - `config.openingHours`: controle automático de horário de funcionamento (`enabled: true/false`, `timezone`, `allowOrdersWhenClosed`, `closedMessage` e `schedule` de `0` = Domingo a `6` = Sábado).
     - `heroSlides`: banners `21:9` do carrossel no topo (`ctaOnly: true` quando o texto já estiver na arte; `heroSlides: []` oculta o carrossel).
     - `categories`: categorias do cardápio com `id`, `name` e `icon`.
     - `products`: itens, preços, fotos (`/images/...`), `badge` (`""` para ocultar tag) e `addons` (adicionais).
   - O `vite.config.js` injeta automaticamente todas essas configurações no `index.html`, no `admin.html` e no fallback offline da aplicação durante o `dev` e o `build`.
4. Coloque a **logo** e as **fotos dos produtos** dentro de `public/images/` (veja modelos de prompts e tamanhos em `docs/GUIA-IMAGENS.md`).
5. *(Opcional — Painel Online com Supabase)*: crie um **novo projeto** no Supabase e execute `supabase_schema.sql` no SQL Editor dele.

---

## 🛠️ Comandos disponíveis

```bash
# Instalar dependências
npm install

# Rodar servidor local de desenvolvimento
npm run dev

# Gerar build de produção (pasta dist/)
npm run build

# Pré-visualizar build de produção
npm run preview
```
