/**
 * AURELIA STUDIO — UI Controller & Event Orchestration
 */
document.addEventListener('DOMContentLoaded', () => {
  const { PRODUCTS, PROMO_CODES, FREE_SHIPPING_THRESHOLD } = window.AureliaData;
  const Store = window.AureliaStore;

  // Filter state
  const filterState = {
    category: 'all',
    maxPrice: 500,
    minRating: 0,
    sortBy: 'featured',
    searchQuery: ''
  };

  let activeQuickViewProductId = null;
  let activeQuickViewColor = null;

  // DOM References
  const productGrid = document.getElementById('productGrid');
  const emptyCatalogState = document.getElementById('emptyCatalogState');
  const catalogResultCount = document.getElementById('catalogResultCount');
  const categoryFilterPills = document.getElementById('categoryFilterPills');
  const priceRangeInput = document.getElementById('priceRangeInput');
  const priceRangeValue = document.getElementById('priceRangeValue');
  const ratingFilterSelect = document.getElementById('ratingFilterSelect');
  const sortSelect = document.getElementById('sortSelect');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');

  // Search DOM
  const navSearchInput = document.getElementById('navSearchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const searchDropdown = document.getElementById('searchDropdown');

  // Cart & Wishlist DOM
  const cartBadge = document.getElementById('cartBadge');
  const cartDrawerCount = document.getElementById('cartDrawerCount');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const emptyCartView = document.getElementById('emptyCartView');
  const cartFooter = document.getElementById('cartFooter');
  const freeShippingText = document.getElementById('freeShippingText');
  const freeShippingBar = document.getElementById('freeShippingBar');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const cartDiscountRow = document.getElementById('cartDiscountRow');
  const cartDiscount = document.getElementById('cartDiscount');
  const cartShipping = document.getElementById('cartShipping');
  const cartTotal = document.getElementById('cartTotal');
  const promoForm = document.getElementById('promoForm');
  const promoCodeInput = document.getElementById('promoCodeInput');
  const activePromoRow = document.getElementById('activePromoRow');
  const activePromoLabel = document.getElementById('activePromoLabel');
  const removePromoBtn = document.getElementById('removePromoBtn');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');

  const wishlistBadge = document.getElementById('wishlistBadge');
  const wishlistItemsContainer = document.getElementById('wishlistItemsContainer');
  const emptyWishlistView = document.getElementById('emptyWishlistView');

  // Modals
  const quickViewModalEl = document.getElementById('quickViewModal');
  const quickViewModal = new bootstrap.Modal(quickViewModalEl);
  const checkoutModalEl = document.getElementById('checkoutModal');
  const checkoutModal = new bootstrap.Modal(checkoutModalEl);
  const ordersModalEl = document.getElementById('ordersModal');
  const cartOffcanvasEl = document.getElementById('cartOffcanvas');
  const cartOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(cartOffcanvasEl);

  // Format currency
  const formatPrice = (val) => `$${Number(val).toFixed(2)}`;

  // Generate star HTML
  function renderStars(rating) {
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.5;
    let html = '';
    for (let i = 0; i < full; i++) html += '<i class="bi bi-star-fill"></i>';
    if (hasHalf) html += '<i class="bi bi-star-half"></i>';
    const empty = 5 - full - (hasHalf ? 1 : 0);
    for (let i = 0; i < empty; i++) html += '<i class="bi bi-star"></i>';
    return html;
  }

  // Toast helper
  function showToast(message, iconClass = 'bi-check-circle-fill text-success') {
    const container = document.getElementById('toastContainer');
    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center border-0 shadow-lg rounded-4';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML = `
      <div class="d-flex align-items-center px-3 py-2">
        <i class="bi ${iconClass} me-2 fs-5"></i>
        <div class="toast-body small fw-medium ps-0">${message}</div>
        <button type="button" class="btn-close ms-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 2600 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }

  // ==================== THEME HANDLING ====================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.className = theme === 'dark' ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars';
    }
  }

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const current = Store.getState().theme;
    const next = current === 'dark' ? 'light' : 'dark';
    Store.setTheme(next);
    applyTheme(next);
  });

  // ==================== CATALOG FILTERING & RENDERING ====================
  function getFilteredProducts() {
    const q = filterState.searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      const matchesCat = filterState.category === 'all' || product.category === filterState.category;
      const matchesPrice = product.price <= filterState.maxPrice;
      const matchesRating = product.rating >= filterState.minRating;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCat && matchesPrice && matchesRating && matchesQuery;
    });

    switch (filterState.sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        filtered.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case 'newest':
        filtered.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
        break;
      default:
        filtered.sort((a, b) => a.id - b.id);
    }

    return filtered;
  }

  function renderCatalog() {
    const list = getFilteredProducts();
    catalogResultCount.textContent = `Showing ${list.length} of ${PRODUCTS.length} products`;

    if (list.length === 0) {
      productGrid.innerHTML = '';
      emptyCatalogState.classList.remove('d-none');
      return;
    }

    emptyCatalogState.classList.add('d-none');

    productGrid.innerHTML = list
      .map((product) => {
        const wishlisted = Store.isWishlisted(product.id);
        const swatches = product.colors
          .map(
            (c) =>
              `<span class="swatch-dot" style="background-color: ${c.hex};" title="${c.name}"></span>`
          )
          .join('');

        return `
        <div class="col">
          <article class="product-card">
            <div class="product-media">
              ${
                product.badge
                  ? `<span class="product-badge ${product.badgeTone}">${product.badge}</span>`
                  : ''
              }
              <button type="button" class="product-wishlist-btn ${wishlisted ? 'active' : ''}" data-wishlist-id="${product.id}" aria-label="Toggle wishlist for ${product.name}">
                <i class="bi ${wishlisted ? 'bi-heart-fill' : 'bi-heart'}"></i>
              </button>
              <img src="${product.image}" alt="${product.name}" class="quick-view-trigger" data-product-id="${product.id}" loading="lazy">
              <div class="product-quick-actions">
                <button type="button" class="btn btn-light btn-sm rounded-pill shadow-sm fw-semibold px-3 quick-view-trigger" data-product-id="${product.id}">
                  <i class="bi bi-eye me-1"></i> Quick View
                </button>
              </div>
            </div>
            <div class="p-3 d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="x-small text-accent fw-bold text-uppercase">${product.category}</span>
                <div class="d-flex align-items-center gap-1 x-small">
                  <i class="bi bi-star-fill text-warning"></i>
                  <span class="fw-semibold">${product.rating}</span>
                  <span class="text-secondary">(${product.reviews})</span>
                </div>
              </div>
              <h3 class="h6 fw-bold mb-2">
                <a href="#catalog" class="text-decoration-none text-reset quick-view-trigger" data-product-id="${product.id}">${product.name}</a>
              </h3>
              <div class="d-flex align-items-center gap-1 mb-3" aria-label="Available finishes">
                ${swatches}
              </div>
              <div class="mt-auto d-flex align-items-center justify-content-between gap-2 pt-2 border-top" style="border-color: var(--aur-border) !important;">
                <div>
                  <span class="fw-bold fs-6">${formatPrice(product.price)}</span>
                  ${
                    product.compareAtPrice
                      ? `<span class="x-small text-secondary text-decoration-line-through ms-1">${formatPrice(product.compareAtPrice)}</span>`
                      : ''
                  }
                </div>
                <button type="button" class="btn btn-primary-custom btn-sm rounded-pill px-3 fw-semibold add-cart-btn" data-product-id="${product.id}">
                  <i class="bi bi-bag-plus me-1"></i> Add
                </button>
              </div>
            </div>
          </article>
        </div>`;
      })
      .join('');
  }

  function setActiveCategory(category) {
    filterState.category = category;
    categoryFilterPills.querySelectorAll('.btn-filter').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });
    renderCatalog();
  }

  function resetAllFilters() {
    filterState.category = 'all';
    filterState.maxPrice = 500;
    filterState.minRating = 0;
    filterState.sortBy = 'featured';
    filterState.searchQuery = '';

    priceRangeInput.value = 500;
    priceRangeValue.textContent = '$500';
    ratingFilterSelect.value = '0';
    sortSelect.value = 'featured';
    navSearchInput.value = '';
    clearSearchBtn.classList.add('d-none');
    searchDropdown.classList.add('d-none');

    setActiveCategory('all');
  }

  // Filter Event Listeners
  categoryFilterPills.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    setActiveCategory(btn.dataset.category);
  });

  document.querySelectorAll('[data-category-jump]').forEach((card) => {
    card.addEventListener('click', () => {
      setActiveCategory(card.dataset.categoryJump);
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-footer-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      setActiveCategory(link.dataset.footerCat);
    });
  });

  priceRangeInput.addEventListener('input', (e) => {
    filterState.maxPrice = Number(e.target.value);
    priceRangeValue.textContent = `$${filterState.maxPrice}`;
    renderCatalog();
  });

  ratingFilterSelect.addEventListener('change', (e) => {
    filterState.minRating = Number(e.target.value);
    renderCatalog();
  });

  sortSelect.addEventListener('change', (e) => {
    filterState.sortBy = e.target.value;
    renderCatalog();
  });

  resetFiltersBtn.addEventListener('click', resetAllFilters);
  emptyResetBtn.addEventListener('click', resetAllFilters);

  // ==================== LIVE SEARCH ====================
  function updateSearchDropdown(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      searchDropdown.classList.add('d-none');
      searchDropdown.innerHTML = '';
      return;
    }

    const matches = PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 5);

    if (matches.length === 0) {
      searchDropdown.innerHTML = `<div class="p-3 small text-secondary text-center">No products matching "${query}"</div>`;
    } else {
      searchDropdown.innerHTML = matches
        .map(
          (p) => `
          <div class="search-result-item" data-search-id="${p.id}" role="option">
            <img src="${p.image}" alt="${p.name}" width="42" height="42" class="rounded-3 object-fit-cover">
            <div class="flex-grow-1 min-w-0">
              <div class="small fw-bold text-truncate">${p.name}</div>
              <div class="x-small text-secondary">${p.category}</div>
            </div>
            <div class="small fw-bold text-accent">${formatPrice(p.price)}</div>
          </div>`
        )
        .join('');
    }
    searchDropdown.classList.remove('d-none');
  }

  navSearchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    filterState.searchQuery = val;
    clearSearchBtn.classList.toggle('d-none', !val);
    updateSearchDropdown(val);
    renderCatalog();
  });

  clearSearchBtn.addEventListener('click', () => {
    navSearchInput.value = '';
    filterState.searchQuery = '';
    clearSearchBtn.classList.add('d-none');
    searchDropdown.classList.add('d-none');
    renderCatalog();
  });

  searchDropdown.addEventListener('click', (e) => {
    const item = e.target.closest('[data-search-id]');
    if (!item) return;
    searchDropdown.classList.add('d-none');
    openQuickView(Number(item.dataset.searchId));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      searchDropdown.classList.add('d-none');
    }
  });

  // ==================== QUICK VIEW MODAL ====================
  function openQuickView(productId) {
    const product = Store.getProduct(productId);
    if (!product) return;

    activeQuickViewProductId = product.id;
    activeQuickViewColor = product.colors[0].name;

    document.getElementById('qvImage').src = product.image;
    document.getElementById('qvImage').alt = product.name;
    document.getElementById('qvCategory').textContent = product.category;
    document.getElementById('qvStock').textContent = `${product.stock} in stock`;
    document.getElementById('qvTitle').textContent = product.name;
    document.getElementById('qvStars').innerHTML = renderStars(product.rating);
    document.getElementById('qvRating').textContent = product.rating;
    document.getElementById('qvReviews').textContent = `(${product.reviews} reviews)`;
    document.getElementById('qvPrice').textContent = formatPrice(product.price);

    const compareEl = document.getElementById('qvComparePrice');
    if (product.compareAtPrice) {
      compareEl.textContent = formatPrice(product.compareAtPrice);
      compareEl.classList.remove('d-none');
    } else {
      compareEl.classList.add('d-none');
    }

    document.getElementById('qvDescription').textContent = product.description;
    document.getElementById('qvSelectedColor').textContent = activeQuickViewColor;
    document.getElementById('qvQtyInput').value = 1;

    // Color buttons
    const colorsContainer = document.getElementById('qvColors');
    colorsContainer.innerHTML = product.colors
      .map(
        (c, index) => `
        <button type="button" class="qv-color-btn ${index === 0 ? 'active' : ''}" data-color-name="${c.name}" aria-label="Select color ${c.name}" title="${c.name}">
          <span style="background-color: ${c.hex};"></span>
        </button>`
      )
      .join('');

    // Specs
    document.getElementById('qvSpecs').innerHTML = product.specs
      .map((s) => `<li><i class="bi bi-check2 text-accent me-2"></i>${s}</li>`)
      .join('');

    updateQuickViewWishlistBtn();
    quickViewModal.show();
  }

  function updateQuickViewWishlistBtn() {
    const btn = document.getElementById('qvWishlistBtn');
    const wishlisted = Store.isWishlisted(activeQuickViewProductId);
    btn.innerHTML = `<i class="bi ${wishlisted ? 'bi-heart-fill text-danger' : 'bi-heart'}"></i>`;
  }

  document.getElementById('qvColors').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color-name]');
    if (!btn) return;
    activeQuickViewColor = btn.dataset.colorName;
    document.getElementById('qvSelectedColor').textContent = activeQuickViewColor;
    document.querySelectorAll('#qvColors .qv-color-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });

  document.getElementById('qvQtyMinus').addEventListener('click', () => {
    const input = document.getElementById('qvQtyInput');
    const val = Math.max(1, Number(input.value) - 1);
    input.value = val;
  });

  document.getElementById('qvQtyPlus').addEventListener('click', () => {
    const input = document.getElementById('qvQtyInput');
    const product = Store.getProduct(activeQuickViewProductId);
    const max = product ? product.stock : 10;
    input.value = Math.min(max, Number(input.value) + 1);
  });

  document.getElementById('qvAddToCartBtn').addEventListener('click', () => {
    const qty = Number(document.getElementById('qvQtyInput').value) || 1;
    const product = Store.getProduct(activeQuickViewProductId);
    if (!product) return;
    Store.addToCart(product.id, activeQuickViewColor, qty);
    renderCart();
    quickViewModal.hide();
    showToast(`Added <strong>${qty} &times; ${product.name}</strong> to your bag.`);
  });

  document.getElementById('qvWishlistBtn').addEventListener('click', () => {
    const added = Store.toggleWishlist(activeQuickViewProductId);
    updateQuickViewWishlistBtn();
    renderCatalog();
    renderWishlist();
    showToast(
      added ? 'Saved to your wishlist.' : 'Removed from your wishlist.',
      added ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary'
    );
  });

  // Global click delegation for product cards & hero quick-view
  document.addEventListener('click', (e) => {
    const qvTrigger = e.target.closest('.quick-view-trigger');
    if (qvTrigger) {
      e.preventDefault();
      openQuickView(Number(qvTrigger.dataset.productId));
      return;
    }

    const addBtn = e.target.closest('.add-cart-btn');
    if (addBtn) {
      const id = Number(addBtn.dataset.productId);
      const product = Store.getProduct(id);
      if (!product) return;
      Store.addToCart(id, product.colors[0].name, 1);
      renderCart();
      showToast(`Added <strong>${product.name}</strong> to your bag.`);
      return;
    }

    const wishBtn = e.target.closest('[data-wishlist-id]');
    if (wishBtn) {
      const id = Number(wishBtn.dataset.wishlistId);
      const added = Store.toggleWishlist(id);
      renderCatalog();
      renderWishlist();
      showToast(
        added ? 'Saved to your wishlist.' : 'Removed from your wishlist.',
        added ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary'
      );
    }
  });

  // ==================== CART RENDERING & ACTIONS ====================
  function renderCart() {
    const state = Store.getState();
    const totals = Store.calculateTotals();

    cartBadge.textContent = totals.totalItems;
    cartDrawerCount.textContent = totals.totalItems;

    // Free shipping bar
    freeShippingBar.style.width = `${totals.freeShippingProgress}%`;
    freeShippingBar.setAttribute('aria-valuenow', Math.round(totals.freeShippingProgress));

    if (totals.totalItems === 0) {
      freeShippingText.innerHTML = `<span>Add <strong>${formatPrice(FREE_SHIPPING_THRESHOLD)}</strong> for free express shipping</span>`;
    } else if (totals.shipping === 0) {
      freeShippingText.innerHTML = `<span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>You unlocked <strong>Free Express Shipping!</strong></span>`;
    } else {
      freeShippingText.innerHTML = `<span>Add <strong>${formatPrice(totals.freeShippingRemaining)}</strong> more for free express shipping</span>`;
    }

    if (state.cart.length === 0) {
      emptyCartView.classList.remove('d-none');
      cartItemsContainer.innerHTML = '';
      cartFooter.classList.add('d-none');
      return;
    }

    emptyCartView.classList.add('d-none');
    cartFooter.classList.remove('d-none');

    cartItemsContainer.innerHTML = state.cart
      .map((item) => {
        const product = Store.getProduct(item.productId);
        if (!product) return '';
        return `
        <div class="cart-item-card d-flex gap-3 align-items-center">
          <img src="${product.image}" alt="${product.name}" width="68" height="68" class="rounded-3 object-fit-cover flex-shrink-0">
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <h6 class="small fw-bold mb-0 text-truncate">${product.name}</h6>
              <button type="button" class="btn btn-link text-secondary p-0 remove-cart-item" data-id="${product.id}" data-color="${item.colorName}" aria-label="Remove item">
                <i class="bi bi-trash3 small"></i>
              </button>
            </div>
            <div class="x-small text-secondary mb-2">${item.colorName} &bull; ${formatPrice(product.price)}</div>
            <div class="d-flex justify-content-between align-items-center">
              <div class="d-inline-flex align-items-center gap-2">
                <button type="button" class="btn btn-outline-secondary btn-sm qty-mini-btn cart-qty-btn" data-id="${product.id}" data-color="${item.colorName}" data-delta="-1" aria-label="Decrease quantity">-</button>
                <span class="small fw-bold px-1">${item.quantity}</span>
                <button type="button" class="btn btn-outline-secondary btn-sm qty-mini-btn cart-qty-btn" data-id="${product.id}" data-color="${item.colorName}" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <span class="small fw-bold">${formatPrice(product.price * item.quantity)}</span>
            </div>
          </div>
        </div>`;
      })
      .join('');

    // Promo row
    if (state.promoCode && PROMO_CODES[state.promoCode]) {
      activePromoRow.classList.remove('d-none');
      activePromoLabel.textContent = `${state.promoCode} (${PROMO_CODES[state.promoCode].label})`;
    } else {
      activePromoRow.classList.add('d-none');
    }

    cartSubtotal.textContent = formatPrice(totals.subtotal);
    if (totals.discount > 0) {
      cartDiscountRow.classList.remove('d-none');
      cartDiscount.textContent = `-${formatPrice(totals.discount)}`;
    } else {
      cartDiscountRow.classList.add('d-none');
    }
    cartShipping.textContent = totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping);
    cartTotal.textContent = formatPrice(totals.total);
  }

  cartItemsContainer.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('.cart-qty-btn');
    if (qtyBtn) {
      Store.updateCartQty(qtyBtn.dataset.id, qtyBtn.dataset.color, Number(qtyBtn.dataset.delta));
      renderCart();
      return;
    }
    const removeBtn = e.target.closest('.remove-cart-item');
    if (removeBtn) {
      Store.removeFromCart(removeBtn.dataset.id, removeBtn.dataset.color);
      renderCart();
    }
  });

  promoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = Store.applyPromoCode(promoCodeInput.value);
    if (res.valid) {
      promoCodeInput.value = '';
      renderCart();
      showToast(`Promo <strong>${res.code}</strong> applied!`);
    } else {
      showToast(res.message, 'bi-exclamation-circle-fill text-warning');
    }
  });

  removePromoBtn.addEventListener('click', () => {
    Store.removePromoCode();
    renderCart();
  });

  clearCartBtn.addEventListener('click', () => {
    Store.clearCart();
    renderCart();
    showToast('Shopping bag cleared.', 'bi-bag-x text-secondary');
  });

  // ==================== WISHLIST RENDERING ====================
  function renderWishlist() {
    const ids = Store.getState().wishlist;
    if (ids.length > 0) {
      wishlistBadge.textContent = ids.length;
      wishlistBadge.classList.remove('d-none');
    } else {
      wishlistBadge.classList.add('d-none');
    }

    if (ids.length === 0) {
      emptyWishlistView.classList.remove('d-none');
      wishlistItemsContainer.innerHTML = '';
      return;
    }

    emptyWishlistView.classList.add('d-none');
    wishlistItemsContainer.innerHTML = ids
      .map((id) => {
        const product = Store.getProduct(id);
        if (!product) return '';
        return `
        <div class="cart-item-card d-flex gap-3 align-items-center">
          <img src="${product.image}" alt="${product.name}" width="64" height="64" class="rounded-3 object-fit-cover">
          <div class="flex-grow-1 min-w-0">
            <h6 class="small fw-bold mb-1 text-truncate">${product.name}</h6>
            <div class="small text-accent fw-bold mb-2">${formatPrice(product.price)}</div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-primary-custom btn-sm rounded-pill px-3 move-to-cart-btn" data-id="${product.id}">Move to Bag</button>
              <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill px-2 remove-wish-btn" data-id="${product.id}" aria-label="Remove from wishlist">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>`;
      })
      .join('');
  }

  wishlistItemsContainer.addEventListener('click', (e) => {
    const moveBtn = e.target.closest('.move-to-cart-btn');
    if (moveBtn) {
      const id = Number(moveBtn.dataset.id);
      const product = Store.getProduct(id);
      if (product) {
        Store.addToCart(id, product.colors[0].name, 1);
        Store.toggleWishlist(id);
        renderCatalog();
        renderWishlist();
        renderCart();
        showToast(`Moved <strong>${product.name}</strong> to your bag.`);
      }
      return;
    }

    const remBtn = e.target.closest('.remove-wish-btn');
    if (remBtn) {
      Store.toggleWishlist(Number(remBtn.dataset.id));
      renderCatalog();
      renderWishlist();
    }
  });

  // ==================== BUNDLE & COPY CODE ====================
  document.getElementById('addBundleBtn').addEventListener('click', () => {
    // Desk Trio: Tactile Keyboard (3), Sculpted Mouse (9), Architectural Lamp (4)
    [3, 9, 4].forEach((id) => {
      const p = Store.getProduct(id);
      if (p) Store.addToCart(p.id, p.colors[0].name, 1);
    });
    renderCart();
    cartOffcanvas.show();
    showToast('Minimalist Desk Trio added to your bag!');
  });

  document.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.code;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(`Code <strong>${code}</strong> copied to clipboard!`);
    });
  });

  // ==================== MULTI-STEP CHECKOUT ====================
  const checkoutForm = document.getElementById('checkoutForm');
  const step1El = document.getElementById('checkoutStep1');
  const step2El = document.getElementById('checkoutStep2');
  const step3El = document.getElementById('checkoutStep3');

  function setCheckoutStep(stepNumber) {
    step1El.classList.toggle('d-none', stepNumber !== 1);
    step2El.classList.toggle('d-none', stepNumber !== 2);
    step3El.classList.toggle('d-none', stepNumber !== 3);

    document.querySelectorAll('[data-step-indicator]').forEach((el) => {
      const n = Number(el.dataset.stepIndicator);
      el.classList.toggle('active', n === stepNumber);
      el.classList.toggle('completed', n < stepNumber);
    });
  }

  function populateCheckoutReview() {
    const state = Store.getState();
    const totals = Store.calculateTotals();

    document.getElementById('checkoutReviewItems').innerHTML = state.cart
      .map((item) => {
        const p = Store.getProduct(item.productId);
        if (!p) return '';
        return `
        <div class="d-flex justify-content-between">
          <span class="text-truncate pe-2">${item.quantity} &times; ${p.name}</span>
          <span class="fw-semibold">${formatPrice(p.price * item.quantity)}</span>
        </div>`;
      })
      .join('');

    document.getElementById('chkSubtotal').textContent = formatPrice(totals.subtotal);
    const chkDiscRow = document.getElementById('chkDiscountRow');
    if (totals.discount > 0) {
      chkDiscRow.classList.remove('d-none');
      document.getElementById('chkDiscount').textContent = `-${formatPrice(totals.discount)}`;
    } else {
      chkDiscRow.classList.add('d-none');
    }
    document.getElementById('chkShipping').textContent = totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping);
    document.getElementById('chkTax').textContent = formatPrice(totals.tax);
    document.getElementById('chkTotal').textContent = formatPrice(totals.totalWithTax);
  }

  proceedCheckoutBtn.addEventListener('click', () => {
    if (Store.getState().cart.length === 0) return;
    cartOffcanvas.hide();
    checkoutForm.classList.remove('was-validated');
    setCheckoutStep(1);
    populateCheckoutReview();
    checkoutModal.show();
  });

  document.getElementById('toStep2Btn').addEventListener('click', () => {
    const step1Inputs = step1El.querySelectorAll('input');
    let allValid = true;
    step1Inputs.forEach((input) => {
      if (!input.checkValidity()) {
        allValid = false;
      }
    });
    checkoutForm.classList.add('was-validated');
    if (allValid) {
      checkoutForm.classList.remove('was-validated');
      populateCheckoutReview();
      setCheckoutStep(2);
    }
  });

  document.getElementById('backToStep1Btn').addEventListener('click', () => {
    setCheckoutStep(1);
  });

  // Format card number & expiry cleanly
  document.getElementById('chkCardNumber').addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });

  document.getElementById('chkExpiry').addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const step2Inputs = step2El.querySelectorAll('input');
    let valid = true;
    step2Inputs.forEach((input) => {
      if (!input.checkValidity()) valid = false;
    });
    const cardDigits = document.getElementById('chkCardNumber').value.replace(/\D/g, '');
    if (cardDigits.length < 13) valid = false;

    checkoutForm.classList.add('was-validated');
    if (!valid) return;

    const order = Store.placeOrder({
      firstName: document.getElementById('chkFirstName').value,
      lastName: document.getElementById('chkLastName').value,
      email: document.getElementById('chkEmail').value,
      address: document.getElementById('chkAddress').value,
      city: document.getElementById('chkCity').value,
      state: document.getElementById('chkState').value,
      zip: document.getElementById('chkZip').value
    });

    document.getElementById('confirmedOrderId').textContent = `#${order.id}`;
    document.getElementById('confirmedCustomer').textContent = order.customerName;
    document.getElementById('confirmedTotal').textContent = formatPrice(order.total);

    checkoutForm.reset();
    checkoutForm.classList.remove('was-validated');
    renderCart();
    setCheckoutStep(3);
  });

  // ==================== ORDER HISTORY MODAL ====================
  ordersModalEl.addEventListener('show.bs.modal', () => {
    const orders = Store.getState().orders;
    const body = document.getElementById('ordersModalBody');

    if (orders.length === 0) {
      body.innerHTML = `
        <div class="text-center py-4">
          <div class="empty-state-icon mx-auto mb-3"><i class="bi bi-receipt"></i></div>
          <h6 class="fw-bold">No orders placed yet</h6>
          <p class="small text-secondary mb-0">Once you complete a checkout, your order receipts will appear here.</p>
        </div>`;
      return;
    }

    body.innerHTML = `<div class="d-grid gap-3">${orders
      .map(
        (ord) => `
        <div class="p-3 rounded-4 border">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">
            <div>
              <span class="fw-bold">#${ord.id}</span>
              <span class="small text-secondary ms-2">${ord.date}</span>
            </div>
            <span class="badge bg-success-subtle text-success rounded-pill px-3 py-1">Confirmed</span>
          </div>
          <div class="small text-secondary mb-2">${ord.customerName} &bull; ${ord.address}</div>
          <ul class="list-unstyled small mb-2">
            ${ord.items.map((it) => `<li>${it.quantity} &times; ${it.name} (${it.colorName})</li>`).join('')}
          </ul>
          <div class="fw-bold text-accent small">Total Paid: ${formatPrice(ord.total)}</div>
        </div>`
      )
      .join('')}</div>`;
  });

  // ==================== NEWSLETTER, COUNTDOWN & MISC ====================
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!newsletterForm.checkValidity()) {
      newsletterForm.classList.add('was-validated');
      return;
    }
    newsletterForm.classList.remove('was-validated');
    document.getElementById('newsletterEmail').value = '';
    document.getElementById('newsletterSuccess').classList.remove('d-none');
    showToast('Subscribed! Code <strong>WELCOME15</strong> unlocked.');
  });

  // Announcement dismiss
  const dismissAnnouncement = document.getElementById('dismissAnnouncement');
  if (dismissAnnouncement) {
    dismissAnnouncement.addEventListener('click', () => {
      document.getElementById('announcementBar').classList.add('d-none');
    });
  }

  // Deal Countdown Timer (counts down 2 days + 14 hours from page load)
  const targetTime = Date.now() + ((2 * 24 + 14) * 3600 + 36 * 60) * 1000;
  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('cdDays').textContent = String(days).padStart(2, '0');
    document.getElementById('cdHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cdMins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cdSecs').textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Scroll behavior: Sticky header shadow & Back-to-top
  const siteHeader = document.getElementById('siteHeader');
  const backToTopBtn = document.getElementById('backToTopBtn');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    siteHeader.classList.toggle('scrolled', y > 16);
    backToTopBtn.classList.toggle('d-none', y < 400);
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Initial Render
  applyTheme(Store.getState().theme);
  renderCatalog();
  renderCart();
  renderWishlist();
});
