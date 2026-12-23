// ============================================
// CARDÁPIO DIGITAL & DELIVERY — TEMPLATE BASE
// ============================================

// === FALLBACK DATA (injetado via Vite a partir de public/data/products.json) ===
const fallbackSeed = {
  config: {
    storeSlug: "duquinha_pizzaria",
    storeName: "Duquinha",
    storeTagline: "Pizzaria e Hamburgueria",
    description: "Pizzas artesanais, pizza meio a meio, hambúrgueres, batata frita e bebidas em Formosa/GO.",
    orderEmoji: "🍕",
    logo: "./images/logo.webp",
    address: "Av. Califórnia, 1155 - Jardim California, Formosa - GO, 73807-600",
    pickupAddress: "Av. Califórnia, 1155 - Jardim California, Formosa - GO, 73807-600",
    whatsapp: "5561995704531",
    whatsappDisplay: "(61) 99570-4531",
    deliveryFee: 5.00,
    deliveryTime: "40–55 min",
    pixKey: "(61) 99570-4531",
    pixName: "Duquinha Pizzaria e Hamburgueria",
    primaryColor: "#ea580c",
    instagram: "https://www.instagram.com/duquinhapizzaria/",
    facebook: "#",
    openingHours: { enabled: false }
  },
  heroSlides: [],
  sizes: {},
  borders: [],
  categories: [],
  products: []
};

const defaultData = (typeof window !== 'undefined' && window.__MENU_SEED__)
  ? window.__MENU_SEED__
  : fallbackSeed;

function getStorageKey(suffix) {
  const slug = (DATA && DATA.config && DATA.config.storeSlug) ? DATA.config.storeSlug : 'cardapio_base';
  return `${slug}_${suffix}`;
}

// === STATE ===
let DATA = defaultData;
let cart = [];
let activeCategory = 'all';
let currentProduct = null;
let modalQuantity = 1;
let selectedAddons = [];
let selectedSize = null; // 'pequena' | 'media' | 'grande'
let selectedSecondFlavor = null; // product object or null
let selectedBorder = null; // border object or null
let currentDeliveryType = 'entrega'; // 'entrega' | 'retirada'
let heroSlideIndex = 0;
let heroAutoplayTimer = null;

// === DOM REFS ===
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// === RESOLVE IMAGE URL ===
function getLogoUrl() {
  const logoPath = DATA && DATA.config && DATA.config.logo;
  if (!logoPath) return './images/logo.webp';
  return resolveImageUrl(logoPath);
}

function resolveImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path;
  if (path.startsWith('./')) return path;
  if (path.startsWith('/')) return '.' + path;
  return './' + path;
}

// === INIT ===
async function init() {
  DATA = defaultData;

  // 1. Tenta carregar do arquivo products.json
  try {
    const res = await fetch('./data/products.json').catch(() => fetch('/public/data/products.json'));
    if (res && res.ok) {
      const fetched = await res.json();
      if (fetched && fetched.products && fetched.products.length > 0) {
        DATA = fetched;
      }
    }
  } catch (err) {
    console.warn('Usando dados locais de produtos:', err);
  }

  // 2. Se houver dados salvos no Painel Admin (localStorage isolado por storeSlug), sincroniza
  try {
    const adminProducts = localStorage.getItem(getStorageKey('products'));
    const adminCategories = localStorage.getItem(getStorageKey('categories'));
    const adminLogo = localStorage.getItem(getStorageKey('store_logo'));

    if (adminProducts) {
      const parsedProds = JSON.parse(adminProducts);
      if (Array.isArray(parsedProds) && parsedProds.length > 0) {
        DATA.products = parsedProds;
      }
    }
    if (adminCategories) {
      const parsedCats = JSON.parse(adminCategories);
      if (Array.isArray(parsedCats) && parsedCats.length > 0) {
        DATA.categories = parsedCats;
      }
    }

    const activeLogo = adminLogo || (DATA.config && resolveImageUrl(DATA.config.logo));
    if (activeLogo) {
      const headerLogo = $('#headerLogoImg');
      const footerLogo = $('#footerLogoImg');
      if (headerLogo) headerLogo.src = activeLogo;
      if (footerLogo) footerLogo.src = activeLogo;
    }
  } catch (e) {
    console.warn('Erro ao carregar dados do admin:', e);
  }

  // Update dynamic store info in header/hero/footer
  if (DATA && DATA.config) {
    const cfg = DATA.config;
    if (cfg.storeName) {
      document.title = `${cfg.storeName} | ${cfg.storeTagline || 'Delivery'}`;
    }
    if (cfg.primaryColor) {
      document.documentElement.style.setProperty('--primary', cfg.primaryColor);
    }
    const addrEl = $('#storeAddress');
    if (addrEl && cfg.address) addrEl.textContent = cfg.address;

    const footerAddrEl = $('#footerAddress');
    if (footerAddrEl && cfg.address) footerAddrEl.textContent = cfg.address;

    const pickupAddrEl = $('#pickupAddressText');
    if (pickupAddrEl && (cfg.pickupAddress || cfg.address)) {
      pickupAddrEl.textContent = cfg.pickupAddress || cfg.address;
    }

    const timeEl = $('#deliveryTime');
    if (timeEl && cfg.deliveryTime) timeEl.textContent = cfg.deliveryTime;

    const feeEl = $('#deliveryFeeDisplay');
    if (feeEl && cfg.deliveryFee !== undefined) feeEl.textContent = formatPrice(cfg.deliveryFee);

    const checkoutFeeEl = $('#checkoutDeliveryFee');
    if (checkoutFeeEl && cfg.deliveryFee !== undefined) checkoutFeeEl.textContent = formatPrice(cfg.deliveryFee);

    const pixDisplay = $('#pixKeyDisplay');
    if (pixDisplay && cfg.pixKey) pixDisplay.textContent = cfg.pixKey;

    const pixHolderEl = $('#pixHolderDisplay');
    if (pixHolderEl) {
      if (cfg.pixName) {
        pixHolderEl.textContent = `Favorecido: ${cfg.pixName}`;
        pixHolderEl.style.display = 'block';
      } else {
        pixHolderEl.style.display = 'none';
      }
    }

    const brandTitles = $$('.header__title, .footer__logo-text');
    brandTitles.forEach(el => el.textContent = cfg.storeName);

    const brandTaglines = $$('.header__tagline');
    brandTaglines.forEach(el => el.textContent = cfg.storeTagline);

    const footerDescEl = $('#footerBrandDesc');
    if (footerDescEl && cfg.description) footerDescEl.textContent = cfg.description;

    const footerCopyEl = $('#footerCopyright');
    if (footerCopyEl && cfg.storeName) {
      footerCopyEl.textContent = `© ${new Date().getFullYear()} ${cfg.storeName}. Todos os direitos reservados.`;
    }

    if (cfg.whatsapp) {
      const waUrl = `https://wa.me/${cfg.whatsapp}`;
      const floatWa = $('#whatsappFloat');
      const footerWaLink = $('#footerWhatsappLink');
      if (floatWa) floatWa.href = waUrl;
      if (footerWaLink) footerWaLink.href = waUrl;
    }

    const footerWaText = $('#footerWhatsappText');
    if (footerWaText && cfg.whatsappDisplay) footerWaText.textContent = cfg.whatsappDisplay;

    const footerHoursEl = $('#footerHours');
    if (footerHoursEl && cfg.openingHoursDisplay) footerHoursEl.textContent = cfg.openingHoursDisplay;

    const footerInsta = $('#footerInstagramLink');
    if (footerInsta && cfg.instagram) footerInsta.href = cfg.instagram;

    const footerMenuLinks = $('#footerMenuLinks');
    if (footerMenuLinks && Array.isArray(DATA.categories)) {
      footerMenuLinks.innerHTML = DATA.categories
        .map(cat => `<li><a href="#${cat.id}">${cat.name}</a></li>`)
        .join('');
    }
  }

  renderHeroSlides();
  renderCategories();
  renderProducts();
  loadCustomerInfo();
  updateStoreHoursUI();
  setInterval(updateStoreHoursUI, 60000);
  setupEventListeners();
  setupHeroSlider();
  setupScrollReveal();
  setupHeaderScroll();
}

// === HORÁRIO DE FUNCIONAMENTO ===
const WEEKDAY_NAMES_PT = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const WEEKDAY_SHORT_EN = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function parseTimeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string') return null;
  const parts = hhmm.split(':');
  if (parts.length !== 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function getZonedDayAndMinutes(timeZone = 'America/Sao_Paulo', now = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value || 'Sun';
    const hourStr = parts.find((p) => p.type === 'hour')?.value || '00';
    const minStr = parts.find((p) => p.type === 'minute')?.value || '00';
    const dayIndex = WEEKDAY_SHORT_EN[weekdayStr] ?? now.getDay();
    const hour = Number(hourStr) === 24 ? 0 : Number(hourStr);
    return { dayIndex, minutes: hour * 60 + Number(minStr) };
  } catch {
    return { dayIndex: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
  }
}

function getStoreOpenStatus() {
  const cfg = DATA && DATA.config && DATA.config.openingHours;
  if (!cfg || !cfg.enabled || !cfg.schedule) {
    return { enabled: false, isOpen: true, allowOrders: true, statusText: '', closedMessage: '' };
  }

  const { dayIndex, minutes } = getZonedDayAndMinutes(cfg.timezone || 'America/Sao_Paulo');
  const todaySlot = cfg.schedule[String(dayIndex)];
  const prevDayIndex = (dayIndex + 6) % 7;
  const prevSlot = cfg.schedule[String(prevDayIndex)];

  let isOpen = false;
  let closesAt = '';

  if (todaySlot && todaySlot.open && todaySlot.close) {
    const openMin = parseTimeToMinutes(todaySlot.open);
    const closeMin = parseTimeToMinutes(todaySlot.close);
    if (openMin !== null && closeMin !== null) {
      if (closeMin >= openMin) {
        if (minutes >= openMin && minutes <= closeMin) {
          isOpen = true;
          closesAt = todaySlot.close;
        }
      } else if (minutes >= openMin) {
        isOpen = true;
        closesAt = todaySlot.close;
      }
    }
  }

  if (!isOpen && prevSlot && prevSlot.open && prevSlot.close) {
    const prevOpen = parseTimeToMinutes(prevSlot.open);
    const prevClose = parseTimeToMinutes(prevSlot.close);
    if (prevOpen !== null && prevClose !== null && prevClose < prevOpen && minutes <= prevClose) {
      isOpen = true;
      closesAt = prevSlot.close;
    }
  }

  let statusText = isOpen ? `Aberto agora${closesAt ? ` • até ${closesAt}` : ''}` : 'Fechado agora';

  if (!isOpen) {
    for (let offset = 0; offset < 7; offset++) {
      const checkDay = (dayIndex + offset) % 7;
      const slot = cfg.schedule[String(checkDay)];
      if (!slot || !slot.open) continue;
      const openMin = parseTimeToMinutes(slot.open);
      if (offset === 0 && openMin !== null && openMin > minutes) {
        statusText = `Fechado • Abre hoje às ${slot.open}`;
        break;
      }
      if (offset > 0) {
        const dayLabel = offset === 1 ? 'amanhã' : WEEKDAY_NAMES_PT[checkDay];
        statusText = `Fechado • Abre ${dayLabel} às ${slot.open}`;
        break;
      }
    }
  }

  return {
    enabled: true,
    isOpen,
    allowOrders: isOpen || Boolean(cfg.allowOrdersWhenClosed),
    statusText,
    closedMessage: cfg.closedMessage || 'Estamos fechados no momento.',
  };
}

function updateStoreHoursUI() {
  const status = getStoreOpenStatus();
  const statusItem = $('#storeStatusItem');
  const statusText = $('#storeStatusText');
  const closedBanner = $('#checkoutClosedBanner');
  const submitBtn = $('#checkoutSubmitBtn');

  if (statusItem && statusText) {
    if (!status.enabled) {
      statusItem.style.display = 'none';
    } else {
      statusItem.style.display = 'inline-flex';
      statusItem.classList.toggle('is-closed', !status.isOpen);
      statusText.textContent = status.statusText;
    }
  }

  if (closedBanner) {
    if (status.enabled && !status.isOpen) {
      closedBanner.textContent = `⏰ ${status.closedMessage}`;
      closedBanner.style.display = 'block';
    } else {
      closedBanner.style.display = 'none';
    }
  }

  if (submitBtn) {
    submitBtn.disabled = status.enabled && !status.allowOrders;
  }
}

// === HERO SLIDER ===
function renderHeroSlides() {
  const slider = $('#heroSlider');
  const track = $('#heroTrack');
  const dotsContainer = $('#heroDots');
  if (!track || !dotsContainer) return;

  const slides = (DATA && Array.isArray(DATA.heroSlides))
    ? DATA.heroSlides
    : (defaultData.heroSlides || []);

  if (slides.length === 0) {
    if (slider) slider.style.display = 'none';
    return;
  }
  if (slider) slider.style.display = '';

  track.innerHTML = '';
  dotsContainer.innerHTML = '';

  slides.forEach((slide, idx) => {
    const el = document.createElement('div');
    const isCtaOnly = Boolean(slide.ctaOnly);
    el.className = `hero-slide${idx === 0 ? ' is-active' : ''}${slide.hideOverlay ? ' hero-slide--no-overlay' : ''}${isCtaOnly ? ' hero-slide--cta-only' : ''}`;
    el.dataset.index = idx;

    const desktopSrc = resolveImageUrl(slide.desktopImage || slide.mobileImage);
    const mobileSrc = resolveImageUrl(slide.mobileImage || slide.desktopImage);

    let contentMarkup = '';
    if (!slide.hideOverlay) {
      if (isCtaOnly) {
        contentMarkup = slide.ctaText
          ? `<div class="hero-slide__content"><span class="hero-slide__cta">${slide.ctaText} →</span></div>`
          : '';
      } else {
        contentMarkup = `
          <div class="hero-slide__content">
            ${slide.badge ? `<span class="hero-slide__badge">${slide.badge}</span>` : ''}
            <h2 class="hero-slide__title">${slide.title || ''}</h2>
            ${slide.subtitle ? `<p class="hero-slide__subtitle">${slide.subtitle}</p>` : ''}
            ${slide.ctaText ? `<span class="hero-slide__cta">${slide.ctaText} →</span>` : ''}
          </div>`;
      }
    }

    el.innerHTML = `
      <picture class="hero-slide__media">
        <source media="(max-width: 640px)" srcset="${mobileSrc}" />
        <img class="hero-slide__img" src="${desktopSrc}" alt="${slide.title || 'Destaque'}" loading="${idx === 0 ? 'eager' : 'lazy'}" />
      </picture>
      <div class="hero-slide__overlay"></div>
      ${contentMarkup}
    `;

    el.addEventListener('click', () => handleHeroSlideAction(slide));
    track.appendChild(el);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `hero-slider__dot${idx === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Ir para slide ${idx + 1}`);
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      goToHeroSlide(idx);
      restartHeroAutoplay();
    });
    dotsContainer.appendChild(dot);
  });

  heroSlideIndex = 0;
  updateHeroSliderUI();
}

function handleHeroSlideAction(slide) {
  if (!slide) return;
  if (slide.actionType === 'product' && slide.actionTarget != null) {
    const prod = (DATA.products || []).find((p) => String(p.id) === String(slide.actionTarget));
    if (prod) {
      openProductModal(prod);
      return;
    }
  }
  if (slide.actionType === 'category' && slide.actionTarget) {
    activeCategory = slide.actionTarget;
    $$('.category-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.category === activeCategory);
    });
    renderProducts($('#searchInput') ? $('#searchInput').value : '');
    const productsSection = $('#productsSection');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function updateHeroSliderUI() {
  const track = $('#heroTrack');
  if (!track) return;
  const total = track.children.length;
  if (total === 0) return;

  heroSlideIndex = ((heroSlideIndex % total) + total) % total;
  track.style.transform = `translateX(-${heroSlideIndex * 100}%)`;

  Array.from(track.children).forEach((slide, i) => {
    slide.classList.toggle('is-active', i === heroSlideIndex);
  });
  $$('.hero-slider__dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === heroSlideIndex);
  });
}

function goToHeroSlide(index) {
  heroSlideIndex = index;
  updateHeroSliderUI();
}

function restartHeroAutoplay() {
  if (heroAutoplayTimer) clearInterval(heroAutoplayTimer);
  const track = $('#heroTrack');
  if (!track || track.children.length <= 1) return;
  heroAutoplayTimer = setInterval(() => {
    heroSlideIndex++;
    updateHeroSliderUI();
  }, 5000);
}

function setupHeroSlider() {
  const slider = $('#heroSlider');
  const prevBtn = $('#heroPrevBtn');
  const nextBtn = $('#heroNextBtn');
  if (!slider) return;

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      heroSlideIndex--;
      updateHeroSliderUI();
      restartHeroAutoplay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      heroSlideIndex++;
      updateHeroSliderUI();
      restartHeroAutoplay();
    });
  }

  slider.addEventListener('mouseenter', () => {
    if (heroAutoplayTimer) clearInterval(heroAutoplayTimer);
  });
  slider.addEventListener('mouseleave', restartHeroAutoplay);

  let touchStartX = 0;
  let touchEndX = 0;
  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    if (heroAutoplayTimer) clearInterval(heroAutoplayTimer);
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) heroSlideIndex++;
      else heroSlideIndex--;
      updateHeroSliderUI();
    }
    restartHeroAutoplay();
  }, { passive: true });

  restartHeroAutoplay();
}

// === FORMAT CURRENCY ===
function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// === RENDER CATEGORIES ===
function renderCategories() {
  const container = $('#categoriesList');
  if (!container || !DATA || !DATA.categories) return;
  container.innerHTML = '';

  const allChip = document.createElement('button');
  allChip.className = 'category-chip active';
  allChip.dataset.category = 'all';
  allChip.innerHTML = `<span class="category-chip__icon">📋</span> Todos`;
  container.appendChild(allChip);

  DATA.categories.forEach((cat) => {
    const chip = document.createElement('button');
    chip.className = 'category-chip';
    chip.dataset.category = cat.id;
    chip.innerHTML = `<span class="category-chip__icon">${cat.icon}</span> ${cat.name}`;
    container.appendChild(chip);
  });
}

// === RENDER PRODUCTS ===
function renderProducts(searchTerm = '') {
  const container = $('#productsContainer');
  container.innerHTML = '';

  const term = searchTerm.toLowerCase().trim();
  let filteredProducts = DATA.products;

  if (term) {
    filteredProducts = filteredProducts.filter((p) =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  }

  if (activeCategory !== 'all') {
    filteredProducts = filteredProducts.filter((p) => p.category === activeCategory);
  }

  if (filteredProducts.length === 0) {
    container.innerHTML = `
      <div class="no-results">
        <div class="no-results__icon">🔍</div>
        <p class="no-results__text">Nenhum produto encontrado</p>
      </div>
    `;
    return;
  }

  // Group by category
  const grouped = {};
  filteredProducts.forEach((p) => {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  });

  const categoryOrder = DATA.categories.map((c) => c.id);

  categoryOrder.forEach((catId) => {
    if (!grouped[catId]) return;
    const cat = DATA.categories.find((c) => c.id === catId);
    const group = document.createElement('section');
    group.className = 'category-group reveal';
    group.id = catId;
    group.innerHTML = `
      <h2 class="category-group__title">
        <span class="category-group__title-icon">${cat.icon}</span>
        ${cat.name}
      </h2>
      <div class="products-grid"></div>
    `;
    const grid = group.querySelector('.products-grid');

    grouped[catId].forEach((product) => {
      grid.appendChild(createProductCard(product));
    });

    container.appendChild(group);
  });

  // Re-apply scroll reveal
  setupScrollReveal();
}

// === HELPER: PIZZA CHECK & DISPLAY PRICE ===
function isPizzaProduct(product) {
  return Boolean(product && product.prices && DATA && DATA.sizes && Object.keys(DATA.sizes).length > 0);
}

function getProductPriceDisplay(product) {
  if (isPizzaProduct(product)) {
    const vals = Object.values(product.prices).filter((v) => typeof v === 'number' && v > 0);
    const minVal = vals.length > 0 ? Math.min(...vals) : product.price;
    return `A partir de ${formatPrice(minVal)}`;
  }
  if (product.price > 0) return formatPrice(product.price);
  if (product.badge === 'Consultar Valor') return 'A consultar';
  if (product.addons && product.addons.length > 0) {
    const prices = product.addons.map((a) => a.price).filter((p) => p > 0);
    if (prices.length > 0) {
      const minPrice = Math.min(...prices);
      return `A partir de ${formatPrice(minPrice)}`;
    }
  }
  return formatPrice(product.price);
}

// === CREATE PRODUCT CARD ===
function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.productId = product.id;
  const imgSrc = resolveImageUrl(product.image) || getLogoUrl();
  const fallbackLogo = getLogoUrl();
  card.innerHTML = `
    <div class="product-card__image-wrapper">
      <img class="product-card__image" src="${imgSrc}" alt="${product.name}" loading="lazy" onerror="this.onerror=null; this.src='${fallbackLogo}';" />
      ${product.badge ? `<span class="product-card__badge">${product.badge}</span>` : ''}
    </div>
    <div class="product-card__body">
      <h3 class="product-card__name">${product.name}</h3>
      <p class="product-card__desc">${product.description}</p>
      <div class="product-card__footer">
        <span class="product-card__price">${getProductPriceDisplay(product)}</span>
        <button class="product-card__add-btn" aria-label="Adicionar ${product.name}">+</button>
      </div>
    </div>
  `;

  card.addEventListener('click', (e) => {
    e.stopPropagation();
    openProductModal(product);
  });

  return card;
}

// === PRODUCT MODAL ===
function openProductModal(product) {
  currentProduct = product;
  modalQuantity = 1;
  selectedAddons = [];
  selectedSize = null;
  selectedSecondFlavor = null;
  selectedBorder = (DATA.borders && DATA.borders.length > 0) ? DATA.borders[0] : null;

  const modalImg = $('#modalImage');
  modalImg.onerror = function () {
    this.onerror = null;
    this.src = getLogoUrl();
  };
  modalImg.src = resolveImageUrl(product.image) || getLogoUrl();
  modalImg.alt = product.name;
  $('#modalTitle').textContent = product.name;
  $('#modalDescription').textContent = product.description;
  $('#modalQtyValue').textContent = '1';
  $('#modalObs').value = '';

  const isPizza = isPizzaProduct(product);

  if (isPizza) {
    $('#modalPrice').textContent = getProductPriceDisplay(product);
  } else if (product.price > 0) {
    $('#modalPrice').textContent = formatPrice(product.price);
  } else if (product.badge === 'Consultar Valor') {
    $('#modalPrice').textContent = 'A consultar';
  } else if (product.addons && product.addons.length > 0) {
    const prices = product.addons.map((a) => a.price).filter((p) => p > 0);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    $('#modalPrice').textContent = `A partir de ${formatPrice(minPrice)}`;
    selectedAddons = [0];
  } else {
    $('#modalPrice').textContent = formatPrice(product.price);
  }

  // Badge
  const badge = $('#modalBadge');
  if (product.badge) {
    badge.textContent = product.badge;
    badge.style.display = 'block';
  } else {
    badge.style.display = 'none';
  }

  const pizzaSizesSection = $('#pizzaSizesSection');
  const pizzaOptionsSection = $('#pizzaOptionsSection');
  const addonsSection = $('#addonsSection');
  const addonsList = $('#addonsList');
  addonsList.innerHTML = '';

  if (product.addons && product.addons.length > 0) {
    const titleEl = addonsSection.querySelector('.modal__section-title');
    if (titleEl) {
      titleEl.textContent = (!isPizza && product.price === 0) ? 'Escolha a Opção' : 'Adicionais';
    }
    product.addons.forEach((addon, i) => {
      const isSelected = selectedAddons.includes(i);
      const opt = createOptionElement(addon.name, addon.price > 0 ? `+ ${formatPrice(addon.price)}` : 'Grátis', 'addon', i);
      if (isSelected) opt.classList.add('selected');
      addonsList.appendChild(opt);
    });
  }

  if (isPizza) {
    if (pizzaSizesSection) pizzaSizesSection.style.display = 'block';
    if (pizzaOptionsSection) pizzaOptionsSection.style.display = 'none';
    addonsSection.style.display = 'none';
    renderPizzaSizes();
  } else {
    if (pizzaSizesSection) pizzaSizesSection.style.display = 'none';
    if (pizzaOptionsSection) pizzaOptionsSection.style.display = 'none';
    addonsSection.style.display = (product.addons && product.addons.length > 0) ? 'block' : 'none';
  }

  updateModalTotal();
  $('#productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function renderPizzaSizes() {
  const container = $('#listaTamanhos');
  if (!container || !currentProduct || !DATA.sizes) return;
  container.innerHTML = '';

  Object.entries(DATA.sizes).forEach(([chave, info]) => {
    const preco = currentProduct.prices[chave];
    if (preco === undefined) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-tamanho';
    btn.innerHTML = `
      <div class="sigla">${info.sigla}</div>
      <span class="nome">${info.nome}</span>
      <span class="preco">${formatPrice(preco)}</span>
    `;
    btn.addEventListener('click', () => selectPizzaSize(chave));
    container.appendChild(btn);
  });
}

function selectPizzaSize(tamanho) {
  selectedSize = tamanho;
  const pizzaSizesSection = $('#pizzaSizesSection');
  const pizzaOptionsSection = $('#pizzaOptionsSection');
  if (pizzaSizesSection) pizzaSizesSection.style.display = 'none';
  if (pizzaOptionsSection) pizzaOptionsSection.style.display = 'block';
  const labelEl = $('#textoTamanhoSelecionado');
  if (labelEl && DATA.sizes[tamanho]) {
    labelEl.textContent = DATA.sizes[tamanho].nome;
  }

  if (currentProduct.addons && currentProduct.addons.length > 0) {
    $('#addonsSection').style.display = 'block';
  }

  renderSecondFlavors();
  renderBorders();
  updateModalTotal();
}

function alterarTamanho() {
  selectedSize = null;
  selectedSecondFlavor = null;
  const pizzaSizesSection = $('#pizzaSizesSection');
  const pizzaOptionsSection = $('#pizzaOptionsSection');
  if (pizzaSizesSection) pizzaSizesSection.style.display = 'block';
  if (pizzaOptionsSection) pizzaOptionsSection.style.display = 'none';
  $('#addonsSection').style.display = 'none';
  updateModalTotal();
}

function renderSecondFlavors() {
  const select = $('#selectSegundoSabor');
  if (!select || !currentProduct || !selectedSize) return;
  select.innerHTML = `<option value="">Inteira (${currentProduct.name})</option>`;

  const pizzas = (DATA.products || []).filter((p) => isPizzaProduct(p) && p.id !== currentProduct.id);
  pizzas.forEach((sabor) => {
    const precoSabor = sabor.prices[selectedSize];
    if (precoSabor === undefined) return;
    const precoMetade = precoSabor / 2;
    const opt = document.createElement('option');
    opt.value = sabor.id;
    opt.textContent = `1/2 ${sabor.name} (metade: ${formatPrice(precoMetade)})`;
    select.appendChild(opt);
  });
}

function renderBorders() {
  const container = $('#listaBordas');
  const bordersSection = $('#bordersSection');
  if (!container || !DATA.borders || DATA.borders.length === 0) {
    if (bordersSection) bordersSection.style.display = 'none';
    return;
  }

  if (bordersSection) bordersSection.style.display = 'block';
  container.innerHTML = '';

  DATA.borders.forEach((borda) => {
    const isSelected = selectedBorder && selectedBorder.id === borda.id;
    const opt = document.createElement('div');
    opt.className = `modal__option modal__option--radio ${isSelected ? 'selected' : ''}`;
    opt.innerHTML = `
      <span class="modal__option-checkbox">✓</span>
      <span class="modal__option-name">${borda.name}</span>
      <span class="modal__option-price">${borda.price > 0 ? `+ ${formatPrice(borda.price)}` : 'Grátis'}</span>
    `;
    opt.addEventListener('click', () => {
      selectedBorder = borda;
      renderBorders();
      updateModalTotal();
    });
    container.appendChild(opt);
  });
}

function createOptionElement(name, priceText, type, index) {
  const opt = document.createElement('div');
  opt.className = 'modal__option';
  opt.dataset.type = type;
  opt.dataset.index = index;
  opt.innerHTML = `
    <span class="modal__option-checkbox">✓</span>
    <span class="modal__option-name">${name}</span>
    ${priceText ? `<span class="modal__option-price">${priceText}</span>` : ''}
  `;
  opt.addEventListener('click', () => toggleOption(opt, type, index));
  return opt;
}

function toggleOption(el, type, index) {
  if (type === 'addon') {
    if (currentProduct && !isPizzaProduct(currentProduct) && currentProduct.price === 0) {
      const allOptions = $$('.modal__option[data-type="addon"]');
      allOptions.forEach((opt) => opt.classList.remove('selected'));
      el.classList.add('selected');
      selectedAddons = [index];
      updateModalTotal();
      return;
    }
    el.classList.toggle('selected');
    if (el.classList.contains('selected')) {
      selectedAddons.push(index);
    } else {
      selectedAddons = selectedAddons.filter((i) => i !== index);
    }
  }
  updateModalTotal();
}

function calcularValorUnitario() {
  if (!currentProduct) return 0;

  if (isPizzaProduct(currentProduct)) {
    if (!selectedSize) return 0;
    const precoSabor1 = currentProduct.prices[selectedSize] || 0;
    let precoBase = precoSabor1;

    if (selectedSecondFlavor && selectedSecondFlavor.prices && selectedSecondFlavor.prices[selectedSize] !== undefined) {
      const precoSabor2 = selectedSecondFlavor.prices[selectedSize];
      precoBase = (precoSabor1 / 2) + (precoSabor2 / 2);
    }

    const valorBorda = selectedBorder ? (selectedBorder.price || 0) : 0;
    let valorAdicionais = 0;
    selectedAddons.forEach((i) => {
      if (currentProduct.addons && currentProduct.addons[i]) {
        valorAdicionais += currentProduct.addons[i].price;
      }
    });

    return precoBase + valorBorda + valorAdicionais;
  }

  let total = currentProduct.price;
  selectedAddons.forEach((i) => {
    if (currentProduct.addons && currentProduct.addons[i]) {
      total += currentProduct.addons[i].price;
    }
  });
  return total;
}

function updateModalTotal() {
  if (!currentProduct) return;
  const addBtn = $('#modalAddBtn');

  if (isPizzaProduct(currentProduct) && !selectedSize) {
    addBtn.disabled = true;
    addBtn.innerHTML = 'Selecione um tamanho para continuar';
    return;
  }

  const unitTotal = calcularValorUnitario();
  const total = unitTotal * modalQuantity;
  addBtn.disabled = false;
  if (total === 0 && currentProduct.badge === 'Consultar Valor') {
    addBtn.innerHTML = `Adicionar • <span id="modalTotalPrice">A consultar</span>`;
  } else {
    addBtn.innerHTML = `Adicionar • <span id="modalTotalPrice">${formatPrice(total)}</span>`;
  }
}

function closeProductModal() {
  $('#productModal').classList.remove('open');
  document.body.style.overflow = '';
  currentProduct = null;
}

// === CART LOGIC ===
function addToCart() {
  if (!currentProduct) return;

  const isPizza = isPizzaProduct(currentProduct);
  if (isPizza && !selectedSize) {
    showToast('Selecione um tamanho para continuar!');
    return;
  }

  if (!isPizza && currentProduct.price === 0 && currentProduct.addons && currentProduct.addons.length > 0 && selectedAddons.length === 0) {
    showToast('Por favor, selecione uma opção antes de adicionar!');
    return;
  }

  const addons = (currentProduct.addons && selectedAddons.length > 0)
    ? selectedAddons.map((i) => currentProduct.addons[i]).filter(Boolean)
    : [];
  const obs = $('#modalObs').value.trim();
  const itemPrice = calcularValorUnitario();

  const tamanhoNome = isPizza ? DATA.sizes[selectedSize].nome : null;
  const sabor1 = currentProduct.name;
  const sabor2 = (isPizza && selectedSecondFlavor) ? selectedSecondFlavor.name : null;
  const borderName = (isPizza && selectedBorder && selectedBorder.price > 0) ? selectedBorder.name : null;

  const displayName = isPizza
    ? `Pizza ${tamanhoNome}`
    : currentProduct.name;

  // Merge identical items
  const addonsKey = addons.map((a) => a.name).sort().join('|');
  const existingIndex = cart.findIndex(
    (item) => item.productId === currentProduct.id &&
              item.tamanho === selectedSize &&
              item.sabor2 === sabor2 &&
              item.borda === borderName &&
              item.obs === obs &&
              (item.addons || []).map((a) => a.name).sort().join('|') === addonsKey
  );

  if (existingIndex > -1) {
    cart[existingIndex].quantity += modalQuantity;
  } else {
    const cartItem = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      productId: currentProduct.id,
      name: displayName,
      isPizza: isPizza,
      tamanho: selectedSize,
      tamanhoNome: tamanhoNome,
      sabor1: sabor1,
      sabor2: sabor2,
      borda: borderName,
      image: currentProduct.image,
      basePrice: isPizza ? itemPrice : currentProduct.price,
      unitPrice: itemPrice,
      quantity: modalQuantity,
      addons: addons,
      obs: obs,
    };
    cart.push(cartItem);
  }

  updateCartUI();
  closeProductModal();
  showToast(`✓ ${modalQuantity > 1 ? modalQuantity + 'x ' : ''}${displayName} adicionado ao pedido!`);
}

function duplicateCartItem(cartItemId) {
  const item = cart.find((i) => i.id === cartItemId);
  if (!item) return;
  cart.push({
    ...item,
    id: Date.now() + Math.floor(Math.random() * 1000),
    quantity: 1,
    addons: [...(item.addons || [])],
  });
  updateCartUI();
  showToast('✓ Item duplicado no pedido!');
}

function removeFromCart(cartItemId) {
  cart = cart.filter((item) => item.id !== cartItemId);
  updateCartUI();
  if (cart.length === 0) {
    closeCart();
  }
}

function updateCartItemQty(cartItemId, delta) {
  const item = cart.find((i) => i.id === cartItemId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(cartItemId);
  } else {
    updateCartUI();
  }
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartUI() {
  // Badge
  const count = getCartCount();
  const badge = $('#cartBadge');
  badge.textContent = count;
  if (count > 0) {
    badge.classList.add('active');
  } else {
    badge.classList.remove('active');
  }

  // Floating Cart Bar (permite ver o pedido e abrir a qualquer momento sem prender na tela)
  const floatingBar = $('#floatingCartBar');
  const floatingBadge = $('#floatingCartBadge');
  const floatingTotal = $('#floatingCartTotal');
  const subtotal = getCartTotal();

  if (floatingBar) {
    if (count > 0 && !$('#cartSidebar').classList.contains('open')) {
      floatingBar.style.display = 'block';
      if (floatingBadge) floatingBadge.textContent = count;
      if (floatingTotal) floatingTotal.textContent = formatPrice(subtotal);
    } else {
      floatingBar.style.display = 'none';
    }
  }

  // Cart items
  const container = $('#cartItems');
  const emptyEl = $('#cartEmpty');
  const checkoutEl = $('#cartCheckout');

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyEl) {
      container.appendChild(emptyEl);
      emptyEl.style.display = 'block';
    }
    if (checkoutEl) checkoutEl.style.display = 'none';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (checkoutEl) checkoutEl.style.display = 'block';
  container.innerHTML = '';

  // Render cart items with reliable thumbnails
  cart.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'cart-item';

    let details = '';
    if (item.isPizza) {
      if (item.sabor2) {
        details += `<div><strong>1/2</strong> ${item.sabor1}</div><div><strong>1/2</strong> ${item.sabor2}</div>`;
      } else {
        details += `<div><strong>1x</strong> ${item.sabor1}</div>`;
      }
      if (item.borda) {
        details += `<div><strong>Borda:</strong> ${item.borda}</div>`;
      }
      if (item.addons && item.addons.length > 0) {
        details += item.addons.map((a) => `<div>+ ${a.name}</div>`).join('');
      }
      if (item.obs) {
        details += `<div>Obs: ${item.obs}</div>`;
      }
    } else {
      if (item.addons && item.addons.length > 0) {
        details += item.addons.map((a) => `+ ${a.name}`).join(', ');
      }
      if (item.obs) {
        if (details) details += ' | ';
        details += `Obs: ${item.obs}`;
      }
    }

    const itemImg = resolveImageUrl(item.image) || getLogoUrl();
    const fallbackLogo = getLogoUrl();

    el.innerHTML = `
      <img class="cart-item__image" src="${itemImg}" alt="${item.name}" loading="eager" onerror="this.onerror=null; this.src='${fallbackLogo}';" />
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        ${details ? `<div class="cart-item__details">${details}</div>` : ''}
        <div class="cart-item__bottom">
          <span class="cart-item__price">${formatPrice(item.unitPrice * item.quantity)}</span>
          <div class="cart-item__controls">
            <button class="cart-item__dup-btn" data-action="dup" data-id="${item.id}" title="Duplicar">Duplicar</button>
            <button class="cart-item__qty-btn ${item.quantity === 1 ? 'cart-item__qty-btn--remove' : ''}" data-action="minus" data-id="${item.id}" aria-label="Diminuir">${item.quantity === 1 ? '🗑' : '−'}</button>
            <span class="cart-item__qty">${item.quantity}</span>
            <button class="cart-item__qty-btn" data-action="plus" data-id="${item.id}" aria-label="Aumentar">+</button>
          </div>
        </div>
      </div>
    `;

    // Event delegation for quantity & duplicate buttons
    el.querySelectorAll('.cart-item__qty-btn, .cart-item__dup-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;
        if (action === 'plus') updateCartItemQty(id, 1);
        else if (action === 'minus') updateCartItemQty(id, -1);
        else if (action === 'dup') duplicateCartItem(id);
      });
    });

    container.appendChild(el);
  });

  // Update checkout totals
  const isDelivery = currentDeliveryType === 'entrega';
  const deliveryFee = isDelivery ? DATA.config.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  $('#checkoutSubtotal').textContent = formatPrice(subtotal);
  $('#checkoutDeliveryFee').textContent = isDelivery ? formatPrice(deliveryFee) : 'Grátis (Balcão)';
  $('#checkoutTotal').textContent = formatPrice(total);
  updateChangeCalculation();
}

// === DELIVERY TYPE ===
function setDeliveryType(type) {
  currentDeliveryType = type;
  const isDelivery = type === 'entrega';

  const btnEntrega = $('#btnTypeEntrega');
  const btnRetirada = $('#btnTypeRetirada');
  if (btnEntrega) btnEntrega.classList.toggle('active', isDelivery);
  if (btnRetirada) btnRetirada.classList.toggle('active', !isDelivery);

  const addressFields = $('#deliveryAddressFields');
  if (addressFields) addressFields.style.display = isDelivery ? 'block' : 'none';

  const pickupNotice = $('#pickupNotice');
  if (pickupNotice) pickupNotice.style.display = isDelivery ? 'none' : 'flex';

  const formTitle = $('#checkoutFormTitle');
  if (formTitle) formTitle.textContent = isDelivery ? 'Dados para entrega' : 'Dados do Cliente';

  const optDinheiro = $('#optDinheiro');
  if (optDinheiro) {
    optDinheiro.textContent = isDelivery ? 'Dinheiro na entrega' : 'Dinheiro na retirada';
  }

  updateCartUI();
}

// === CHANGE CALCULATION (TROCO) ===
function updateChangeCalculation() {
  const changeBox = $('#changeBox');
  if (!changeBox || changeBox.style.display === 'none') return;

  const changeInput = $('#checkoutChangeInput');
  const feedback = $('#changeFeedback');
  if (!changeInput || !feedback) return;

  const subtotal = getCartTotal();
  const isDelivery = currentDeliveryType === 'entrega';
  const deliveryFee = isDelivery ? DATA.config.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const raw = changeInput.value.replace(/[^\d.,]/g, '').replace(',', '.').trim();
  const val = parseFloat(raw);

  if (!raw || isNaN(val)) {
    feedback.innerHTML = `<span class="feedback--info">Se não precisar de troco, deixe em branco.</span>`;
    return;
  }

  const troco = val - total;
  if (troco > 0.001) {
    const actor = isDelivery ? 'O entregador levará' : 'Seu troco no balcão será de';
    feedback.innerHTML = `<span class="feedback--success">✅ ${actor} <strong>${formatPrice(troco)}</strong> de troco.</span>`;
  } else if (Math.abs(troco) <= 0.001) {
    feedback.innerHTML = `<span class="feedback--success">✅ Valor exato! Não precisa de troco.</span>`;
  } else {
    feedback.innerHTML = `<span class="feedback--warning">⚠️ Valor menor que o total do pedido (${formatPrice(total)}).</span>`;
  }
}

// === CART SIDEBAR ===
function openCart() {
  $('#cartSidebar').classList.add('open');
  $('#cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  const floatingBar = $('#floatingCartBar');
  if (floatingBar) floatingBar.style.display = 'none';
  updateCartUI();
}

function closeCart() {
  $('#cartSidebar').classList.remove('open');
  $('#cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
  const floatingBar = $('#floatingCartBar');
  if (floatingBar && cart.length > 0) {
    floatingBar.style.display = 'block';
  }
}

// === TOAST ===
function showToast(message) {
  const toast = $('#toast');
  $('#toastMessage').textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// === CHECKOUT / WHATSAPP ===
function submitOrder() {
  if (cart.length === 0) return;

  const hoursStatus = getStoreOpenStatus();
  if (hoursStatus.enabled && !hoursStatus.allowOrders) {
    showToast(hoursStatus.closedMessage || 'Estamos fechados no momento.');
    return;
  }

  const isDelivery = currentDeliveryType === 'entrega';
  const name = $('#checkoutName').value.trim();
  const address = $('#checkoutAddress').value.trim();
  const setor = $('#checkoutSetor').value.trim();
  const reference = $('#checkoutReference') ? $('#checkoutReference').value.trim() : '';
  const payment = $('#checkoutPayment').value;

  let hasError = false;

  // Remove previous errors
  $$('.checkout__field input, .checkout__field select').forEach((el) => el.classList.remove('error'));

  if (!name) { $('#checkoutName').classList.add('error'); hasError = true; }
  if (isDelivery) {
    if (!address) { $('#checkoutAddress').classList.add('error'); hasError = true; }
    if (!setor) { $('#checkoutSetor').classList.add('error'); hasError = true; }
  }
  if (!payment) { $('#checkoutPayment').classList.add('error'); hasError = true; }

  if (hasError) {
    showToast('Preencha todos os campos obrigatórios');
    return;
  }

  const subtotal = getCartTotal();
  const deliveryFee = isDelivery ? DATA.config.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  let changeInfo = '';
  if (payment === 'dinheiro') {
    const rawChange = $('#checkoutChangeInput').value.replace(/[^\d.,]/g, '').replace(',', '.').trim();
    const changeVal = parseFloat(rawChange);
    if (rawChange && !isNaN(changeVal)) {
      if (changeVal < total) {
        $('#checkoutChangeInput').focus();
        showToast(`O valor para troco deve ser maior ou igual a ${formatPrice(total)}`);
        return;
      }
      const troco = changeVal - total;
      if (troco > 0.001) {
        changeInfo = `\n💰 *Pagar com:* ${formatPrice(changeVal)}\n🪙 *Troco:* ${formatPrice(troco)}`;
      } else {
        changeInfo = `\n🪙 *Troco:* Não precisa de troco (valor exato)`;
      }
    } else {
      changeInfo = `\n🪙 *Troco:* Não precisa de troco (valor exato)`;
    }
  }

  // Build message
  const orderEmoji = (DATA.config && DATA.config.orderEmoji) ? DATA.config.orderEmoji : '🍕';
  const storeBrand = DATA.config.storeTagline
    ? `${DATA.config.storeName || 'LOJA'} | ${DATA.config.storeTagline}`
    : (DATA.config.storeName || 'LOJA');
  let msg = `${orderEmoji} *PEDIDO — ${storeBrand}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━\n\n`;

  cart.forEach((item, i) => {
    msg += `*${i + 1}. ${item.name}*\n`;
    if (item.isPizza) {
      if (item.sabor2) {
        msg += `   • 1/2 ${item.sabor1}\n`;
        msg += `   • 1/2 ${item.sabor2}\n`;
      } else {
        msg += `   • 1x ${item.sabor1}\n`;
      }
      if (item.borda) {
        msg += `   • Borda: ${item.borda}\n`;
      }
    }
    msg += `   Qtd: ${item.quantity} × ${formatPrice(item.unitPrice)}\n`;
    if (item.addons && item.addons.length > 0) {
      msg += `   Adicionais: ${item.addons.map((a) => `${a.name} (+${formatPrice(a.price)})`).join(', ')}\n`;
    }
    if (item.obs) {
      msg += `   Obs: ${item.obs}\n`;
    }
    msg += `   Subtotal: *${formatPrice(item.unitPrice * item.quantity)}*\n\n`;
  });

  msg += `━━━━━━━━━━━━━━━━━━\n`;
  msg += `📦 Subtotal: ${formatPrice(subtotal)}\n`;
  if (isDelivery) {
    msg += `🚚 Taxa de entrega: ${formatPrice(deliveryFee)}\n`;
  } else {
    msg += `🏪 Retirada no balcão: Grátis\n`;
  }
  msg += `💰 *TOTAL: ${formatPrice(total)}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━\n\n`;

  if (isDelivery) {
    msg += `🛵 *Tipo:* Entrega\n`;
    msg += `📍 *Dados de Entrega:*\n`;
    msg += `Nome: ${name}\n`;
    msg += `Endereço: ${address}\n`;
    msg += `Setor: ${setor}\n`;
    if (reference) {
      msg += `Ponto de Referência: ${reference}\n`;
    }
  } else {
    msg += `🏪 *Tipo:* Retirada no Balcão\n`;
    msg += `📍 *Local:* ${DATA.config.pickupAddress || DATA.config.address || 'Endereço da loja'}\n`;
    msg += `👤 *Cliente:* ${name}\n`;
  }
  msg += `\n`;

  let paymentLabel = '';
  if (payment === 'pix') paymentLabel = 'PIX';
  else if (payment === 'credito') paymentLabel = 'Cartão de Crédito';
  else if (payment === 'debito') paymentLabel = 'Cartão de Débito';
  else if (payment === 'dinheiro') paymentLabel = isDelivery ? 'Dinheiro na entrega' : 'Dinheiro na retirada';
  else paymentLabel = payment;

  msg += `💳 *Forma de Pagamento:* ${paymentLabel}${changeInfo}\n`;

  if (payment === 'pix') {
    msg += `🔑 Chave Pix: ${DATA.config.pixKey}\n`;
    if (DATA.config.pixName) {
      msg += `👤 Favorecido: ${DATA.config.pixName}\n`;
    }
  }

  msg += `\n⏰ Tempo estimado: ${isDelivery ? DATA.config.deliveryTime : '20–30 minutos'}\n`;
  msg += `\n_Pedido enviado pelo cardápio digital ${storeBrand}_`;

  const encoded = encodeURIComponent(msg);
  const url = `https://wa.me/${DATA.config.whatsapp}?text=${encoded}`;
  window.open(url, '_blank');

  saveCustomerInfo();
  resetOrderState();
  openOrderSuccessModal();
}

const CUSTOMER_FIELD_MAP = [
  { key: 'name', id: 'checkoutName' },
  { key: 'address', id: 'checkoutAddress' },
  { key: 'setor', id: 'checkoutSetor' },
  { key: 'reference', id: 'checkoutReference' },
];

function updateClearCustomerBtnVisibility() {
  const clearBtn = $('#clearCustomerInfoBtn');
  if (!clearBtn) return;
  const hasAnyValue = CUSTOMER_FIELD_MAP.some(({ id }) => {
    const el = $(`#${id}`);
    return Boolean(el && el.value.trim());
  });
  clearBtn.style.display = hasAnyValue ? 'inline-flex' : 'none';
}

function saveCustomerInfo() {
  const data = {};
  let hasAnyValue = false;

  CUSTOMER_FIELD_MAP.forEach(({ key, id }) => {
    const el = $(`#${id}`);
    const val = el ? el.value.trim() : '';
    data[key] = val;
    if (val) hasAnyValue = true;
  });

  updateClearCustomerBtnVisibility();

  try {
    const storageKey = getStorageKey('customer_info');
    if (hasAnyValue) {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } else {
      localStorage.removeItem(storageKey);
    }
  } catch (e) {
    console.warn('Não foi possível salvar os dados do cliente:', e);
  }
}

function loadCustomerInfo() {
  try {
    const raw = localStorage.getItem(getStorageKey('customer_info'));
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        CUSTOMER_FIELD_MAP.forEach(({ key, id }) => {
          const el = $(`#${id}`);
          if (el && typeof saved[key] === 'string') {
            el.value = saved[key];
          }
        });
      }
    }
  } catch (e) {
    console.warn('Erro ao carregar dados salvos do cliente:', e);
  }
  updateClearCustomerBtnVisibility();
}

function clearCustomerInfo() {
  CUSTOMER_FIELD_MAP.forEach(({ id }) => {
    const el = $(`#${id}`);
    if (el) {
      el.value = '';
      el.classList.remove('error');
    }
  });

  try {
    localStorage.removeItem(getStorageKey('customer_info'));
  } catch (e) {
    console.warn('Erro ao limpar dados salvos do cliente:', e);
  }

  updateClearCustomerBtnVisibility();
  showToast('Dados de entrega limpos!');
}

function resetOrderState() {
  cart = [];

  $$('.checkout__field input, .checkout__field select').forEach((el) => el.classList.remove('error'));

  const transientFieldIds = ['checkoutPayment', 'checkoutChangeInput'];
  transientFieldIds.forEach((id) => {
    const el = $(`#${id}`);
    if (el) el.value = '';
  });

  const pixBox = $('#pixBox');
  if (pixBox) pixBox.style.display = 'none';

  const changeBox = $('#changeBox');
  if (changeBox) changeBox.style.display = 'none';

  const changeFeedback = $('#changeFeedback');
  if (changeFeedback) {
    changeFeedback.innerHTML = `<span class="feedback--info">Se não precisar de troco, deixe em branco.</span>`;
  }

  const searchInput = $('#searchInput');
  const searchClear = $('#searchClear');
  const hadSearch = Boolean(searchInput && searchInput.value);
  if (hadSearch) {
    searchInput.value = '';
    if (searchClear) searchClear.style.display = 'none';
  }

  const hadFilter = activeCategory !== 'all';
  if (hadFilter) {
    activeCategory = 'all';
    $$('.category-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.category === 'all');
    });
  }

  if (hadSearch || hadFilter) {
    renderProducts('');
  }

  setDeliveryType('entrega');
  closeCart();
}

function openOrderSuccessModal() {
  const modal = $('#orderSuccessModal');
  if (!modal) return;
  const brand = $('#orderSuccessBrand');
  if (brand && DATA.config && DATA.config.storeName) {
    brand.textContent = DATA.config.storeName;
  }
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeOrderSuccessModal() {
  const modal = $('#orderSuccessModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// === EVENT LISTENERS ===
function setupEventListeners() {
  // Category chips
  $('#categoriesList').addEventListener('click', (e) => {
    const chip = e.target.closest('.category-chip');
    if (!chip) return;
    $$('.category-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    activeCategory = chip.dataset.category;
    renderProducts($('#searchInput').value);
  });

  // Search
  const searchInput = $('#searchInput');
  const searchClear = $('#searchClear');
  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchClear.style.display = searchInput.value ? 'flex' : 'none';
    searchTimeout = setTimeout(() => {
      renderProducts(searchInput.value);
    }, 250);
  });
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.style.display = 'none';
    renderProducts();
    searchInput.focus();
  });

  // Modal close
  $('#modalClose').addEventListener('click', closeProductModal);
  $('#productModal').addEventListener('click', (e) => {
    if (e.target === $('#productModal')) closeProductModal();
  });

  // Pizza configurator controls
  const btnAlterarTamanho = $('#btnAlterarTamanho');
  if (btnAlterarTamanho) {
    btnAlterarTamanho.addEventListener('click', alterarTamanho);
  }
  const selectSegundoSabor = $('#selectSegundoSabor');
  if (selectSegundoSabor) {
    selectSegundoSabor.addEventListener('change', (e) => {
      const id = Number(e.target.value);
      selectedSecondFlavor = (DATA.products || []).find((p) => p.id === id) || null;
      updateModalTotal();
    });
  }

  // Modal quantity
  $('#modalQtyMinus').addEventListener('click', () => {
    if (modalQuantity > 1) {
      modalQuantity--;
      $('#modalQtyValue').textContent = modalQuantity;
      updateModalTotal();
    }
  });
  $('#modalQtyPlus').addEventListener('click', () => {
    modalQuantity++;
    $('#modalQtyValue').textContent = modalQuantity;
    updateModalTotal();
  });

  // Modal add to cart
  $('#modalAddBtn').addEventListener('click', addToCart);

  // Cart toggle
  $('#cartToggleBtn').addEventListener('click', openCart);
  $('#cartCloseBtn').addEventListener('click', closeCart);
  $('#cartOverlay').addEventListener('click', closeCart);

  // Return to menu buttons
  const continueBtn = $('#cartContinueShoppingBtn');
  if (continueBtn) continueBtn.addEventListener('click', closeCart);

  const emptyBackBtn = $('#cartEmptyBackBtn');
  if (emptyBackBtn) emptyBackBtn.addEventListener('click', closeCart);

  const floatingBar = $('#floatingCartBar');
  if (floatingBar) floatingBar.addEventListener('click', openCart);

  // Delivery toggle
  const btnEntrega = $('#btnTypeEntrega');
  const btnRetirada = $('#btnTypeRetirada');
  if (btnEntrega) btnEntrega.addEventListener('click', () => setDeliveryType('entrega'));
  if (btnRetirada) btnRetirada.addEventListener('click', () => setDeliveryType('retirada'));

  // Payment select - show/hide pix and change box
  $('#checkoutPayment').addEventListener('change', (e) => {
    const pixBox = $('#pixBox');
    const changeBox = $('#changeBox');
    const method = e.target.value;

    if (pixBox) pixBox.style.display = method === 'pix' ? 'block' : 'none';
    if (changeBox) {
      changeBox.style.display = method === 'dinheiro' ? 'block' : 'none';
      if (method === 'dinheiro') {
        updateChangeCalculation();
        const input = $('#checkoutChangeInput');
        if (input) input.focus();
      }
    }
  });

  // Change input listener
  const changeInput = $('#checkoutChangeInput');
  if (changeInput) {
    changeInput.addEventListener('input', updateChangeCalculation);
  }

  // Persist customer info inputs
  CUSTOMER_FIELD_MAP.forEach(({ id }) => {
    const el = $(`#${id}`);
    if (el) {
      el.addEventListener('input', saveCustomerInfo);
    }
  });

  const clearCustomerBtn = $('#clearCustomerInfoBtn');
  if (clearCustomerBtn) {
    clearCustomerBtn.addEventListener('click', clearCustomerInfo);
  }

  // Pix copy
  $('#pixCopyBtn').addEventListener('click', () => {
    const pixKey = DATA.config.pixKey;
    navigator.clipboard.writeText(pixKey).then(() => {
      showToast('Chave Pix copiada!');
      $('#pixCopyBtn').textContent = '✓ Copiado!';
      setTimeout(() => {
        $('#pixCopyBtn').textContent = '📋 Copie para PAGAR AGORA';
      }, 2000);
    }).catch(() => {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = pixKey;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showToast('Chave Pix copiada!');
    });
  });

  // Checkout submit
  $('#checkoutSubmitBtn').addEventListener('click', submitOrder);

  // Order success modal
  const orderSuccessModal = $('#orderSuccessModal');
  const orderSuccessClose = $('#orderSuccessClose');
  const orderSuccessBackBtn = $('#orderSuccessBackBtn');
  if (orderSuccessClose) orderSuccessClose.addEventListener('click', closeOrderSuccessModal);
  if (orderSuccessBackBtn) orderSuccessBackBtn.addEventListener('click', closeOrderSuccessModal);
  if (orderSuccessModal) {
    orderSuccessModal.addEventListener('click', (e) => {
      if (e.target === orderSuccessModal) closeOrderSuccessModal();
    });
  }

  // Secret admin access (same pattern as Loja de Carro):
  // - 5 clicks on header or footer logo within 2s window
  // - Ctrl + Shift + L keyboard shortcut
  // - #admin / #lojista hash or ?admin=1 / ?lojista=1 query param
  let logoTapCount = 0;
  let logoTapTimer = null;
  const goToAdminPanel = () => {
    window.location.href = './admin.html';
  };

  const handleSecretLogoClick = () => {
    logoTapCount += 1;
    clearTimeout(logoTapTimer);

    if (logoTapCount >= 5) {
      logoTapCount = 0;
      goToAdminPanel();
      return;
    }

    logoTapTimer = setTimeout(() => {
      logoTapCount = 0;
    }, 2000);
  };

  $$('.header__brand, .footer__logo').forEach((brandEl) => {
    brandEl.addEventListener('click', handleSecretLogoClick);
  });

  const checkUrlForAdminAccess = () => {
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (hash === '#admin' || hash === '#lojista' || params.get('admin') === '1' || params.get('lojista') === '1') {
      goToAdminPanel();
    }
  };
  checkUrlForAdminAccess();
  window.addEventListener('hashchange', checkUrlForAdminAccess);

  // Keyboard: Escape + Ctrl+Shift+L (secret admin shortcut)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      goToAdminPanel();
      return;
    }
    if (e.key === 'Escape') {
      if ($('#orderSuccessModal') && $('#orderSuccessModal').classList.contains('open')) closeOrderSuccessModal();
      else if ($('#productModal').classList.contains('open')) closeProductModal();
      else if ($('#cartSidebar').classList.contains('open')) closeCart();
    }
  });
}

// === SCROLL REVEAL ===
function setupScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  $$('.reveal').forEach((el) => {
    if (!el.classList.contains('visible')) {
      observer.observe(el);
    }
  });
}

// === HEADER SCROLL EFFECT ===
function setupHeaderScroll() {
  const header = $('#header');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 10);
        ticking = false;
      });
      ticking = true;
    }
  });
}

// === START ===
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
