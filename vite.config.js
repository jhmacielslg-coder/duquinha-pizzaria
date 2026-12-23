import fs from 'fs';
import { resolve } from 'path';
import { defineConfig } from 'vite';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeScriptJson(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function formatBRL(value) {
  const num = Number(value) || 0;
  return `R$ ${num.toFixed(2).replace('.', ',')}`;
}

function getIconMime(logoPath) {
  const lower = String(logoPath || '').toLowerCase();
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/svg+xml';
}

function cardapioConfigPlugin() {
  const productsPath = resolve(import.meta.dirname, 'public/data/products.json');

  const readMenuData = () => {
    try {
      return JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    } catch {
      return null;
    }
  };

  return {
    name: 'cardapio-config-plugin',
    configureServer(server) {
      server.watcher.add(productsPath);
      server.watcher.on('change', (file) => {
        if (resolve(file) === productsPath) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
    transformIndexHtml(html, ctx) {
      const data = readMenuData();
      if (!data || !data.config) return html;

      const cfg = data.config;
      const storeName = escapeHtml(cfg.storeName || 'Cardápio Digital');
      const tagline = escapeHtml(cfg.storeTagline || 'Delivery');
      const description = escapeHtml(cfg.description || '');
      const primaryColor = escapeHtml(cfg.primaryColor || '#ea580c');
      const logo = escapeHtml(cfg.logo || './images/logo.svg');
      const address = escapeHtml(cfg.address || '');
      const pickupAddress = escapeHtml(cfg.pickupAddress || cfg.address || '');
      const deliveryTime = escapeHtml(cfg.deliveryTime || '35–50 min');
      const deliveryFee = escapeHtml(formatBRL(cfg.deliveryFee));
      const pixKey = escapeHtml(cfg.pixKey || '');
      const whatsapp = escapeHtml(cfg.whatsapp || '');
      const whatsappDisplay = escapeHtml(cfg.whatsappDisplay || '');
      const instagram = escapeHtml(cfg.instagram || '#');
      const hoursDisplay = escapeHtml(cfg.openingHoursDisplay || '');
      const year = new Date().getFullYear();

      const seedScript = `<script>window.__MENU_SEED__ = ${escapeScriptJson(data)};</script>`;

      if (ctx.filename && ctx.filename.endsWith('admin.html')) {
        return html
          .replace(/<title>.*?<\/title>/, `<title>Painel Admin - ${storeName}</title>\n    <link rel="icon" type="${getIconMime(logo)}" href="${logo}" />`)
          .replace(/(id="auth-logo-img"\s+src=")[^"]*(")/, `$1${logo}$2`)
          .replace(/(id="auth-title"[^>]*>)[^<]*(<\/h2>)/, `$1${storeName}$2`)
          .replace('<script id="admin-main-script">', `${seedScript}\n    <script id="admin-main-script">`);
      }

      let out = html
        .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`)
        .replace(/<meta name="theme-color" content="[^"]*"\s*\/?>/, `<meta name="theme-color" content="${primaryColor}" />`)
        .replace(/<title>.*?<\/title>/, `<title>${storeName} | ${tagline}</title>`)
        .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="${getIconMime(logo)}" href="${logo}" />`)
        .replace(/(id="headerLogoImg"\s+src=")[^"]*(")/, `$1${logo}$2`)
        .replace(/(id="footerLogoImg"\s+src=")[^"]*(")/, `$1${logo}$2`)
        .replace(/(<h1 class="header__title">)[^<]*(<\/h1>)/, `$1${storeName}$2`)
        .replace(/(<span class="header__tagline">)[^<]*(<\/span>)/, `$1${tagline}$2`)
        .replace(/(<span class="footer__logo-text">)[^<]*(<\/span>)/, `$1${storeName}$2`)
        .replace(/(id="footerBrandDesc">)[^<]*(<\/p>)/, `$1${description}$2`)
        .replace(/(id="storeAddress">)[^<]*(<\/span>)/, `$1${address}$2`)
        .replace(/(id="footerAddress">)[^<]*(<\/span>)/, `$1${address}$2`)
        .replace(/(id="pickupAddressText">)[^<]*(<\/span>)/, `$1${pickupAddress}$2`)
        .replace(/(id="deliveryTime">)[^<]*(<\/span>)/, `$1${deliveryTime}$2`)
        .replace(/(id="deliveryFeeDisplay">)[^<]*(<\/strong>)/, `$1${deliveryFee}$2`)
        .replace(/(id="pixKeyDisplay">)[^<]*(<\/code>)/, `$1${pixKey}$2`)
        .replace(/(id="footerWhatsappLink"\s+href=")[^"]*(")/, `$1https://wa.me/${whatsapp}$2`)
        .replace(/(id="footerWhatsappText">)[^<]*(<\/span>)/, `$1${whatsappDisplay}$2`)
        .replace(/(id="footerHours">)[^<]*(<\/span>)/, hoursDisplay ? `$1${hoursDisplay}$2` : '$&')
        .replace(/(<a\s+href=")https:\/\/wa\.me\/[^"]*("[^>]*id="whatsappFloat")/, `$1https://wa.me/${whatsapp}$2`)
        .replace(/(id="footerInstagramLink"\s+href=")[^"]*(")/, `$1${instagram}$2`)
        .replace(/(id="footerCopyright">)[^<]*(<\/p>)/, `$1© ${year} ${storeName}. Todos os direitos reservados.$2`)
        .replace(/(id="orderSuccessBrand">)[^<]*(<\/span>)/, `$1${storeName}$2`);

      out = out.replace('<script type="module" src="/src/main.js"></script>', `${seedScript}\n  <script type="module" src="/src/main.js"></script>`);
      return out;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [cardapioConfigPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  preview: {
    port: 4173,
    open: true,
  },
});
