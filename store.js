/**
 * AURELIA STUDIO — Persistent State Store (localStorage)
 */
window.AureliaStore = (() => {
  const STORAGE_KEY = 'aurelia_store_v1';

  const defaultState = {
    cart: [],
    wishlist: [],
    promoCode: null,
    theme: 'light',
    orders: []
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
        promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : null,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        orders: Array.isArray(parsed.orders) ? parsed.orders : []
      };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  function getProduct(productId) {
    return window.AureliaData.PRODUCTS.find((p) => p.id === Number(productId));
  }

  function addToCart(productId, colorName = null, quantity = 1) {
    const product = getProduct(productId);
    if (!product) return false;

    const chosenColor = colorName || product.colors[0].name;
    const qty = Math.max(1, Number(quantity) || 1);

    const existing = state.cart.find(
      (item) => item.productId === product.id && item.colorName === chosenColor
    );

    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty);
    } else {
      state.cart.push({
        productId: product.id,
        colorName: chosenColor,
        quantity: Math.min(product.stock, qty)
      });
    }

    saveState();
    return true;
  }

  function updateCartQty(productId, colorName, delta) {
    const idx = state.cart.findIndex(
      (item) => item.productId === Number(productId) && item.colorName === colorName
    );
    if (idx === -1) return;

    const product = getProduct(productId);
    const maxStock = product ? product.stock : 99;
    const nextQty = state.cart[idx].quantity + delta;

    if (nextQty <= 0) {
      state.cart.splice(idx, 1);
    } else {
      state.cart[idx].quantity = Math.min(maxStock, nextQty);
    }
    saveState();
  }

  function removeFromCart(productId, colorName) {
    state.cart = state.cart.filter(
      (item) => !(item.productId === Number(productId) && item.colorName === colorName)
    );
    saveState();
  }

  function clearCart() {
    state.cart = [];
    state.promoCode = null;
    saveState();
  }

  function toggleWishlist(productId) {
    const id = Number(productId);
    const exists = state.wishlist.includes(id);
    if (exists) {
      state.wishlist = state.wishlist.filter((w) => w !== id);
    } else {
      state.wishlist.push(id);
    }
    saveState();
    return !exists;
  }

  function isWishlisted(productId) {
    return state.wishlist.includes(Number(productId));
  }

  function applyPromoCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    const promo = window.AureliaData.PROMO_CODES[code];
    if (!promo) {
      return { valid: false, message: 'Invalid promo code. Try WELCOME15 or AURELIA20.' };
    }
    state.promoCode = code;
    saveState();
    return { valid: true, code, promo };
  }

  function removePromoCode() {
    state.promoCode = null;
    saveState();
  }

  function calculateTotals() {
    const { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE, TAX_RATE, PROMO_CODES } = window.AureliaData;

    let subtotal = 0;
    let totalItems = 0;

    state.cart.forEach((item) => {
      const product = getProduct(item.productId);
      if (product) {
        subtotal += product.price * item.quantity;
        totalItems += item.quantity;
      }
    });

    let discount = 0;
    let freeShippingFromPromo = false;

    if (state.promoCode && PROMO_CODES[state.promoCode]) {
      const promo = PROMO_CODES[state.promoCode];
      if (promo.type === 'percent') {
        discount = +(subtotal * (promo.value / 100)).toFixed(2);
      } else if (promo.type === 'shipping') {
        freeShippingFromPromo = true;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const qualifiesFreeShipping = subtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD || freeShippingFromPromo;
    const shipping = subtotal === 0 ? 0 : qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const tax = +(discountedSubtotal * TAX_RATE).toFixed(2);
    const total = +(discountedSubtotal + shipping).toFixed(2);
    const totalWithTax = +(discountedSubtotal + shipping + tax).toFixed(2);

    return {
      totalItems,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      totalWithTax,
      freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal),
      freeShippingProgress: Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
    };
  }

  function placeOrder(customerInfo) {
    const totals = calculateTotals();
    const items = state.cart.map((item) => {
      const product = getProduct(item.productId);
      return {
        productId: item.productId,
        name: product ? product.name : 'Studio Item',
        price: product ? product.price : 0,
        colorName: item.colorName,
        quantity: item.quantity
      };
    });

    const order = {
      id: 'AUR-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      customerName: `${customerInfo.firstName} ${customerInfo.lastName}`.trim(),
      email: customerInfo.email,
      address: `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.state} ${customerInfo.zip}`,
      items,
      total: totals.totalWithTax
    };

    state.orders.unshift(order);
    state.cart = [];
    state.promoCode = null;
    saveState();
    return order;
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    saveState();
  }

  function getState() {
    return state;
  }

  return {
    getState,
    getProduct,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    applyPromoCode,
    removePromoCode,
    calculateTotals,
    placeOrder,
    setTheme
  };
})();
