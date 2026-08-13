const STORAGE_KEYS = {
  cart: 'homemart_cart',
  wishlist: 'homemart_wishlist',
  users: 'homemart_users',
  currentUser: 'homemart_current_user',
  orders: 'homemart_orders',
  contacts: 'homemart_contact_messages'
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

function safeParse(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    return fallback;
  }
}

function safeStringify(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCart() {
  return safeParse(STORAGE_KEYS.cart, []);
}

function saveCart(cart) {
  safeStringify(STORAGE_KEYS.cart, cart);
}

function getWishlist() {
  return safeParse(STORAGE_KEYS.wishlist, []);
}

function saveWishlist(wishlist) {
  safeStringify(STORAGE_KEYS.wishlist, wishlist);
}

function getUsers() {
  return safeParse(STORAGE_KEYS.users, []);
}

function saveUsers(users) {
  safeStringify(STORAGE_KEYS.users, users);
}

function getCurrentUser() {
  return safeParse(STORAGE_KEYS.currentUser, null);
}

function saveCurrentUser(user) {
  safeStringify(STORAGE_KEYS.currentUser, user);
}

function getOrders() {
  return safeParse(STORAGE_KEYS.orders, []);
}

function saveOrders(orders) {
  safeStringify(STORAGE_KEYS.orders, orders);
}

function showToast(message, type = 'success') {
  let toast = document.querySelector('.toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.className = `toast show ${type}`;
  toast.textContent = message;

  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => {
    toast.className = 'toast';
  }, 2400);
}

function updateNavCounts() {
  const cart = getCart();
  const wishlist = getWishlist();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  document.querySelectorAll('.cart-count').forEach((node) => {
    node.textContent = cartCount;
  });

  document.querySelectorAll('.wishlist-count').forEach((node) => {
    node.textContent = wishlistCount;
  });
}

function updateUserNavState() {
  const currentUser = getCurrentUser();
  const userProfileLink = document.querySelector('[data-user-link]');
  if (!userProfileLink) return;

  if (currentUser) {
    userProfileLink.href = 'account.html';
    userProfileLink.title = 'My Account';
    const name = currentUser.fullName ? currentUser.fullName.split(' ')[0] : 'Account';
    userProfileLink.innerHTML = `<i class="fas fa-user"></i><span>${name}</span>`;
  } else {
    userProfileLink.href = 'login.html';
    userProfileLink.title = 'Login';
    userProfileLink.innerHTML = '<i class="fas fa-user"></i><span>Login</span>';
  }
}

function getProductById(id) {
  return homeMartProducts.find((product) => product.id === Number(id));
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === Number(productId));

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ id: Number(productId), quantity: Number(quantity) });
  }

  saveCart(cart);
  updateNavCounts();
  showToast('Added to cart successfully.');

  if (document.body.dataset.page === 'cart') {
    if (typeof renderCartPage === 'function') {
      renderCartPage();
    }
  }
}

function removeFromCart(productId) {
  const updated = getCart().filter((item) => item.id !== Number(productId));
  saveCart(updated);
  updateNavCounts();
  showToast('Item removed from cart.');

  if (typeof renderCartPage === 'function') {
    renderCartPage();
  }
}

function updateCartQuantity(productId, change) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === Number(productId));

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart(cart);
  updateNavCounts();
  if (typeof renderCartPage === 'function') {
    renderCartPage();
  }
}

function isWishlisted(productId) {
  return getWishlist().includes(Number(productId));
}

function toggleWishlist(productId) {
  const wishlist = getWishlist();
  const id = Number(productId);

  if (wishlist.includes(id)) {
    const updated = wishlist.filter((item) => item !== id);
    saveWishlist(updated);
    showToast('Removed from wishlist.');
  } else {
    wishlist.push(id);
    saveWishlist(wishlist);
    showToast('Added to wishlist.');
  }

  updateNavCounts();

  if (typeof renderWishlistPage === 'function') {
    renderWishlistPage();
  }

  document.querySelectorAll('[data-wishlist-id]').forEach((button) => {
    const buttonId = Number(button.dataset.wishlistId);
    if (buttonId === id) {
      button.classList.toggle('active', isWishlisted(id));
      const icon = button.querySelector('i');
      if (icon) {
        icon.classList.toggle('fas', isWishlisted(id));
        icon.classList.toggle('far', !isWishlisted(id));
      }
    }
  });
}

function renderStars(rating) {
  const fullStars = Math.round(rating);
  let stars = '';

  for (let i = 0; i < 5; i += 1) {
    stars += `<i class="${i < fullStars ? 'fas' : 'far'} fa-star"></i>`;
  }

  return stars;
}

function formatPrice(value) {
  return currencyFormatter.format(value || 0);
}

function renderProductCard(product) {
  const wishlisted = isWishlisted(product.id);
  return `
    <article class="product-card">
      <div class="product-image-wrap">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <button class="wishlist-btn ${wishlisted ? 'active' : ''}" data-wishlist-id="${product.id}" aria-label="Add to wishlist">
          <i class="${wishlisted ? 'fas' : 'far'} fa-heart"></i>
        </button>
      </div>
      <div class="product-card-body">
        <div class="product-card-top">
          <span class="product-category">${product.category}</span>
          <span class="product-discount">-${product.discount}%</span>
        </div>
        <h3>${product.name}</h3>
        <div class="rating-row">
          <div class="stars">${renderStars(product.rating)}</div>
          <span>(${product.reviews})</span>
        </div>
        <div class="price-row">
          <strong>${formatPrice(product.price)}</strong>
          <span>${formatPrice(product.oldPrice)}</span>
        </div>
        <div class="product-card-actions">
          <button class="btn btn-primary" data-add-to-cart="${product.id}">Add to Cart</button>
          <a href="product-details.html?id=${product.id}" class="btn btn-secondary">View Details</a>
        </div>
      </div>
    </article>
  `;
}

function setupMobileNav() {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (!navToggle || !navMenu) return;

  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      navToggle.classList.remove('active');
    });
  });
}

function setupCategoryCards() {
  document.querySelectorAll('.category-card').forEach((card) => {
    card.addEventListener('click', () => {
      const category = card.dataset.category;
      window.location.href = `products.html?category=${encodeURIComponent(category)}`;
    });
  });
}

function populateProductFilterOptions() {
  const categorySelect = document.getElementById('filter-category');
  const subcategorySelect = document.getElementById('filter-subcategory');
  const materialSelect = document.getElementById('filter-material');
  const colorSelect = document.getElementById('filter-color');
  const brandSelect = document.getElementById('filter-brand');

  if (categorySelect) {
    const categories = ['All', ...new Set(homeMartProducts.map((product) => product.category))];
    categorySelect.innerHTML = categories.map((category) => `<option value="${category}">${category}</option>`).join('');
  }

  if (subcategorySelect) {
    const subcategories = ['All', ...new Set(homeMartProducts.map((product) => product.subcategory))];
    subcategorySelect.innerHTML = subcategories.map((subcategory) => `<option value="${subcategory}">${subcategory}</option>`).join('');
  }

  if (materialSelect) {
    const materials = ['All', ...new Set(homeMartProducts.map((product) => product.material))];
    materialSelect.innerHTML = materials.map((material) => `<option value="${material}">${material}</option>`).join('');
  }

  if (colorSelect) {
    const colors = ['All', ...new Set(homeMartProducts.map((product) => product.color))];
    colorSelect.innerHTML = colors.map((color) => `<option value="${color}">${color}</option>`).join('');
  }

  if (brandSelect) {
    const brands = ['All', ...new Set(homeMartProducts.map((product) => product.brand))];
    brandSelect.innerHTML = brands.map((brand) => `<option value="${brand}">${brand}</option>`).join('');
  }
}

function getSelectedProductFilters() {
  return {
    category: document.getElementById('filter-category')?.value || 'All',
    subcategory: document.getElementById('filter-subcategory')?.value || 'All',
    material: document.getElementById('filter-material')?.value || 'All',
    color: document.getElementById('filter-color')?.value || 'All',
    brand: document.getElementById('filter-brand')?.value || 'All',
    price: document.getElementById('filter-price')?.value || 'all',
    rating: document.getElementById('filter-rating')?.value || '0',
    sort: document.getElementById('sort-products')?.value || 'featured',
    search: document.getElementById('search-input')?.value || ''
  };
}

function applyProductFilters() {
  const filters = getSelectedProductFilters();
  const searchTerm = filters.search.trim().toLowerCase();
  const filteredProducts = homeMartProducts.filter((product) => {
    const matchesCategory = filters.category === 'All' || product.category === filters.category;
    const matchesSubcategory = filters.subcategory === 'All' || product.subcategory === filters.subcategory;
    const matchesMaterial = filters.material === 'All' || product.material === filters.material;
    const matchesColor = filters.color === 'All' || product.color === filters.color;
    const matchesBrand = filters.brand === 'All' || product.brand === filters.brand;
    const matchesText = !searchTerm || product.name.toLowerCase().includes(searchTerm) || product.category.toLowerCase().includes(searchTerm) || product.subcategory.toLowerCase().includes(searchTerm);

    let matchesPrice = true;
    if (filters.price !== 'all') {
      const [min, max] = filters.price.split('-').map(Number);
      if (Number.isFinite(min) && Number.isFinite(max)) {
        matchesPrice = product.price >= min && product.price <= max;
      }
    }

    const matchesRating = Number(product.rating) >= Number(filters.rating);

    return matchesCategory && matchesSubcategory && matchesMaterial && matchesColor && matchesBrand && matchesPrice && matchesRating && matchesText;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (filters.sort) {
      case 'low-high':
        return a.price - b.price;
      case 'high-low':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return b.id - a.id;
      default:
        return 0;
    }
  });

  const productsGrid = document.getElementById('products-grid');
  const countNode = document.getElementById('product-count');

  if (!productsGrid) return;

  if (!sortedProducts.length) {
    productsGrid.innerHTML = `
      <div class="empty-state">
        <h3>No products match your search.</h3>
        <p>Try another keyword or clear some filters.</p>
      </div>
    `;
  } else {
    productsGrid.innerHTML = sortedProducts.map((product) => renderProductCard(product)).join('');
  }

  if (countNode) {
    countNode.textContent = `${sortedProducts.length} products`;
  }
}

function initProductListingPage() {
  populateProductFilterOptions();

  const urlParams = new URLSearchParams(window.location.search);
  const categoryFromUrl = urlParams.get('category');

  if (categoryFromUrl) {
    const categorySelect = document.getElementById('filter-category');
    if (categorySelect) {
      categorySelect.value = categoryFromUrl;
    }
  }

  document.getElementById('search-input')?.addEventListener('input', applyProductFilters);
  document.getElementById('filter-category')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-subcategory')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-material')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-color')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-brand')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-price')?.addEventListener('change', applyProductFilters);
  document.getElementById('filter-rating')?.addEventListener('change', applyProductFilters);
  document.getElementById('sort-products')?.addEventListener('change', applyProductFilters);

  const filterToggle = document.getElementById('filter-toggle');
  const filterPanel = document.getElementById('filter-panel');
  const closeFilters = document.getElementById('close-filters');

  filterToggle?.addEventListener('click', () => {
    filterPanel?.classList.toggle('show');
  });

  closeFilters?.addEventListener('click', () => {
    filterPanel?.classList.remove('show');
  });

  applyProductFilters();
}

function renderFeaturedProducts() {
  const featuredGrid = document.getElementById('featured-products');
  if (!featuredGrid) return;

  featuredGrid.innerHTML = homeMartProducts.slice(0, 8).map((product) => renderProductCard(product)).join('');
}

function renderHomeCategories() {
  const categoryCards = document.querySelectorAll('.category-card');
  categoryCards.forEach((card) => {
    const category = card.dataset.category;
    const count = homeMartProducts.filter((product) => product.category === category).length;
    const countNode = card.querySelector('.category-count');
    if (countNode) {
      countNode.textContent = `${count} items`;
    }
  });
}

function renderProductDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get('id')) || 1;
  const product = getProductById(productId) || homeMartProducts[0];
  const detailContainer = document.getElementById('product-detail-content');
  const relatedContainer = document.getElementById('related-products');

  if (!detailContainer) return;

  const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image, product.image, product.image];

  detailContainer.innerHTML = `
    <div class="product-gallery">
      <div class="main-image-wrap">
        <img src="${product.image}" alt="${product.name}" id="main-product-image" />
      </div>
      <div class="thumbnail-row">
        ${gallery.map((image, index) => `<img src="${image}" alt="${product.name} thumbnail ${index + 1}" class="product-thumbnail ${index === 0 ? 'active' : ''}" data-image="${image}" />`).join('')}
      </div>
    </div>
    <div class="product-info">
      <span class="product-badge">${product.category}</span>
      <h1>${product.name}</h1>
      <div class="rating-row">
        <div class="stars">${renderStars(product.rating)}</div>
        <span>${product.rating} (${product.reviews} reviews)</span>
      </div>
      <div class="price-row large-price">
        <strong>${formatPrice(product.price)}</strong>
        <span>${formatPrice(product.oldPrice)}</span>
        <em>Save ${product.discount}%</em>
      </div>
      <p class="description">${product.description}</p>
      <div class="detail-meta">
        <div><span>Material</span><strong>${product.material}</strong></div>
        <div><span>Color</span><strong>${product.color}</strong></div>
        <div><span>Dimensions</span><strong>${product.dimensions}</strong></div>
        <div><span>Availability</span><strong>${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</strong></div>
      </div>
      <div class="detail-actions">
        <div class="quantity-box">
          <button type="button" class="qty-btn" data-qty-action="decrease">-</button>
          <span id="quantity-value">1</span>
          <button type="button" class="qty-btn" data-qty-action="increase">+</button>
        </div>
        <button class="btn btn-primary" data-add-to-cart="${product.id}">Add to Cart</button>
        <button class="btn btn-secondary" data-buy-now="${product.id}">Buy Now</button>
        <button class="wishlist-btn detail-wishlist ${isWishlisted(product.id) ? 'active' : ''}" data-wishlist-id="${product.id}" aria-label="Add to wishlist">
          <i class="${isWishlisted(product.id) ? 'fas' : 'far'} fa-heart"></i>
        </button>
      </div>
    </div>
  `;

  document.querySelectorAll('.product-thumbnail').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const img = thumb.dataset.image;
      const mainImage = document.getElementById('main-product-image');
      if (mainImage) {
        mainImage.src = img;
      }
      document.querySelectorAll('.product-thumbnail').forEach((item) => item.classList.remove('active'));
      thumb.classList.add('active');
    });
  });

  document.querySelectorAll('[data-qty-action]').forEach((control) => {
    control.addEventListener('click', () => {
      const valueNode = document.getElementById('quantity-value');
      let quantity = Number(valueNode?.textContent || 1);
      quantity += control.dataset.qtyAction === 'increase' ? 1 : -1;
      quantity = Math.max(1, quantity);
      if (valueNode) valueNode.textContent = quantity;
    });
  });

  document.querySelector('[data-buy-now]')?.addEventListener('click', () => {
    const quantityNode = document.getElementById('quantity-value');
    const quantity = Number(quantityNode?.textContent || 1);
    const cart = getCart();
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity = quantity;
    } else {
      cart.push({ id: product.id, quantity });
    }
    saveCart(cart);
    updateNavCounts();
    window.location.href = 'checkout.html';
  });

  const related = homeMartProducts.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  relatedContainer.innerHTML = related.map((relatedProduct) => renderProductCard(relatedProduct)).join('');
}

function renderWishlistPage() {
  const wishlist = getWishlist();
  const container = document.getElementById('wishlist-grid');

  if (!container) return;

  if (!wishlist.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your wishlist is empty.</h3>
        <p>Save your favorite pieces and come back anytime.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    return;
  }

  const products = wishlist.map((id) => getProductById(id)).filter(Boolean);
  container.innerHTML = products.map((item) => `
    <article class="wishlist-item">
      <img src="${item.image}" alt="${item.name}" />
      <div class="wishlist-item-info">
        <h3>${item.name}</h3>
        <p>${item.category}</p>
        <strong>${formatPrice(item.price)}</strong>
      </div>
      <div class="wishlist-item-actions">
        <button class="btn btn-primary" data-add-to-cart="${item.id}">Move to Cart</button>
        <button class="btn btn-secondary" data-wishlist-remove="${item.id}">Remove</button>
      </div>
    </article>
  `).join('');
}

function loadFeaturedHomeContent() {
  renderFeaturedProducts();
  renderHomeCategories();
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.querySelector('#contact-name').value.trim();
    const email = form.querySelector('#contact-email').value.trim();
    const phone = form.querySelector('#contact-phone').value.trim();
    const subject = form.querySelector('#contact-subject').value.trim();
    const message = form.querySelector('#contact-message').value.trim();

    if (!name || !email || !phone || !subject || !message) {
      showToast('Please fill in all contact fields.', 'error');
      return;
    }

    const submissions = safeParse(STORAGE_KEYS.contacts, []);
    submissions.push({ name, email, phone, subject, message, date: new Date().toISOString() });
    safeStringify(STORAGE_KEYS.contacts, submissions);
    form.reset();
    showToast('Your message has been sent successfully.');
  });
}

function initSearchFromNav() {
  const searchButton = document.getElementById('global-search-button');
  if (!searchButton) return;

  searchButton.addEventListener('click', () => {
    window.location.href = 'products.html';
  });
}

function initThemeActions() {
  updateNavCounts();
  updateUserNavState();
  setupMobileNav();
  setupCategoryCards();
  initSearchFromNav();

  const page = document.body.dataset.page;

  if (page === 'home') {
    loadFeaturedHomeContent();
  }

  if (page === 'products') {
    initProductListingPage();
  }

  if (page === 'details') {
    renderProductDetailsPage();
  }

  if (page === 'wishlist') {
    renderWishlistPage();
  }

  if (page === 'contact') {
    initContactForm();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeActions();

  document.body.addEventListener('click', (event) => {
    const addToCartButton = event.target.closest('[data-add-to-cart]');
    if (addToCartButton) {
      const productId = addToCartButton.dataset.addToCart;
      const quantityNode = document.getElementById('quantity-value');
      const quantity = Number(quantityNode?.textContent || 1);
      addToCart(productId, quantity);
      return;
    }

    const wishlistButton = event.target.closest('[data-wishlist-id]');
    if (wishlistButton) {
      toggleWishlist(wishlistButton.dataset.wishlistId);
      return;
    }

    const removeWishButton = event.target.closest('[data-wishlist-remove]');
    if (removeWishButton) {
      toggleWishlist(removeWishButton.dataset.wishlistRemove);
      return;
    }

    const quantityButton = event.target.closest('[data-qty-action]');
    if (quantityButton && document.body.dataset.page === 'details') {
      const valueNode = document.getElementById('quantity-value');
      let quantity = Number(valueNode?.textContent || 1);
      quantity += quantityButton.dataset.qtyAction === 'increase' ? 1 : -1;
      quantity = Math.max(1, quantity);
      valueNode.textContent = quantity;
    }

    const cartItemQuantityButton = event.target.closest('[data-cart-quantity]');
    if (cartItemQuantityButton) {
      const { cartQuantity, cartId } = cartItemQuantityButton.dataset;
      updateCartQuantity(cartId, Number(cartQuantity));
    }

    const removeCartButton = event.target.closest('[data-remove-cart]');
    if (removeCartButton) {
      removeFromCart(removeCartButton.dataset.removeCart);
    }
  });
});

window.homeMartProducts = homeMartProducts;
