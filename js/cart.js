document.addEventListener('DOMContentLoaded', () => {
  const cartPage = document.body.dataset.page === 'cart';
  if (!cartPage) return;

  renderCartPage();
});

function renderCartPage() {
  const cartItems = getCart();
  const cartContainer = document.getElementById('cart-items');
  const cartSummary = document.getElementById('cart-summary');

  if (!cartContainer || !cartSummary) return;

  if (!cartItems.length) {
    cartContainer.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty.</h3>
        <p>Browse our collection and add some beautiful pieces for your home.</p>
        <a href="products.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;

    cartSummary.innerHTML = `
      <div class="summary-card">
        <h3>Order Summary</h3>
        <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(0)}</strong></div>
        <div class="summary-row"><span>Discount</span><strong>${formatPrice(0)}</strong></div>
        <div class="summary-row"><span>Shipping</span><strong>${formatPrice(0)}</strong></div>
        <div class="summary-row"><span>Tax</span><strong>${formatPrice(0)}</strong></div>
        <div class="summary-row total"><span>Total</span><strong>${formatPrice(0)}</strong></div>
      </div>
    `;
    return;
  }

  const products = cartItems.map((item) => ({ ...getProductById(item.id), quantity: item.quantity })).filter(Boolean);

  const subtotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = products.reduce((sum, item) => sum + ((item.oldPrice || item.price) - item.price) * item.quantity, 0);
  const shipping = subtotal > 1500 ? 0 : 120;
  const tax = subtotal * 0.08;
  const total = subtotal - discount + shipping + tax;

  cartContainer.innerHTML = products.map((item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>${item.category} • ${item.subcategory}</p>
        <div class="cart-item-meta">
          <strong>${formatPrice(item.price)}</strong>
          <div class="quantity-box small">
            <button type="button" data-cart-quantity="-1" data-cart-id="${item.id}" class="qty-btn">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-quantity="1" data-cart-id="${item.id}" class="qty-btn">+</button>
          </div>
          <button type="button" class="text-link" data-remove-cart="${item.id}">Remove</button>
          <button type="button" class="text-link" data-wishlist-id="${item.id}">Wishlist</button>
        </div>
      </div>
    </div>
  `).join('');

  cartSummary.innerHTML = `
    <div class="summary-card">
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
      <div class="summary-row"><span>Discount</span><strong>- ${formatPrice(discount)}</strong></div>
      <div class="summary-row"><span>Shipping</span><strong>${formatPrice(shipping)}</strong></div>
      <div class="summary-row"><span>Tax</span><strong>${formatPrice(tax)}</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${formatPrice(total)}</strong></div>
      <a href="products.html" class="btn btn-secondary cart-btn">Continue Shopping</a>
      <a href="checkout.html" class="btn btn-primary cart-btn">Proceed to Checkout</a>
    </div>
  `;

  document.querySelectorAll('[data-cart-quantity]').forEach((button) => {
    button.addEventListener('click', () => {
      const { cartQuantity, cartId } = button.dataset;
      updateCartQuantity(Number(cartId), Number(cartQuantity));
    });
  });

  document.querySelectorAll('[data-remove-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      removeFromCart(Number(button.dataset.removeCart));
    });
  });
}

window.renderCartPage = renderCartPage;
