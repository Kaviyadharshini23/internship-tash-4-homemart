document.addEventListener('DOMContentLoaded', () => {
  const checkoutPage = document.body.dataset.page === 'checkout';
  if (!checkoutPage) return;

  renderCheckoutSummary();

  const checkoutForm = document.getElementById('checkout-form');
  if (!checkoutForm) return;

  checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const fullName = document.getElementById('shipping-name').value.trim();
    const email = document.getElementById('shipping-email').value.trim();
    const phone = document.getElementById('shipping-phone').value.trim();
    const address = document.getElementById('shipping-address').value.trim();
    const city = document.getElementById('shipping-city').value.trim();
    const state = document.getElementById('shipping-state').value.trim();
    const pincode = document.getElementById('shipping-pincode').value.trim();
    const deliveryType = document.querySelector('input[name="delivery-option"]:checked')?.value || 'standard';
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'UPI';

    if (!fullName || !email || !phone || !address || !city || !state || !pincode) {
      showToast('Please fill in all shipping details.', 'error');
      return;
    }

    const cartItems = getCart();
    if (!cartItems.length) {
      showToast('Your cart is empty. Add products before checkout.', 'error');
      return;
    }

    const products = cartItems.map((item) => ({ ...getProductById(item.id), quantity: item.quantity })).filter(Boolean);
    const subtotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = products.reduce((sum, item) => sum + ((item.oldPrice || item.price) - item.price) * item.quantity, 0);
    const shipping = deliveryType === 'express' ? 250 : 120;
    const tax = subtotal * 0.08;
    const total = subtotal - discount + shipping + tax;

    const orderId = `HM-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 9000 + 1000)}`;

    const order = {
      id: orderId,
      date: new Date().toISOString(),
      customer: { fullName, email, phone },
      shipping: { address, city, state, pincode },
      deliveryType,
      paymentMethod,
      items: products.map((item) => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
      subtotal,
      discount,
      shipping,
      tax,
      total,
      status: 'Confirmed'
    };

    const existingOrders = getOrders();
    existingOrders.unshift(order);
    saveOrders(existingOrders);

    const currentUser = getCurrentUser();
    if (currentUser) {
      currentUser.savedAddresses = currentUser.savedAddresses || [];
      const addressEntry = { address, city, state, pincode };
      if (!currentUser.savedAddresses.some((item) => JSON.stringify(item) === JSON.stringify(addressEntry))) {
        currentUser.savedAddresses.push(addressEntry);
      }
      saveCurrentUser(currentUser);
    }

    saveCart([]);
    updateNavCounts();

    const successBox = document.getElementById('checkout-success');
    if (successBox) {
      successBox.innerHTML = `
        <div class="success-message">
          <h2>🎉 Order Placed Successfully!</h2>
          <p>Your order ID is <strong>${orderId}</strong>.</p>
          <p>We have sent a confirmation to ${email}.</p>
          <a href="account.html" class="btn btn-primary">View My Orders</a>
        </div>
      `;
      successBox.style.display = 'block';
    }

    checkoutForm.reset();
    document.getElementById('checkout-form-wrapper')?.classList.add('hidden');
    showToast('Order placed successfully!');
  });
});

function renderCheckoutSummary() {
  const cartItems = getCart();
  const summaryList = document.getElementById('checkout-items');
  const orderTotals = document.getElementById('checkout-totals');

  if (!summaryList || !orderTotals) return;

  if (!cartItems.length) {
    summaryList.innerHTML = '<p class="muted">No items in cart.</p>';
    orderTotals.innerHTML = `
      <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(0)}</strong></div>
      <div class="summary-row"><span>Discount</span><strong>${formatPrice(0)}</strong></div>
      <div class="summary-row"><span>Delivery</span><strong>${formatPrice(0)}</strong></div>
      <div class="summary-row"><span>Tax</span><strong>${formatPrice(0)}</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${formatPrice(0)}</strong></div>
    `;
    return;
  }

  const products = cartItems.map((item) => ({ ...getProductById(item.id), quantity: item.quantity })).filter(Boolean);
  const subtotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = products.reduce((sum, item) => sum + ((item.oldPrice || item.price) - item.price) * item.quantity, 0);
  const delivery = subtotal > 1500 ? 0 : 120;
  const tax = subtotal * 0.08;
  const total = subtotal - discount + delivery + tax;

  summaryList.innerHTML = products.map((product) => `
    <div class="checkout-item">
      <div>
        <h4>${product.name}</h4>
        <span>Qty: ${product.quantity}</span>
      </div>
      <strong>${formatPrice(product.price * product.quantity)}</strong>
    </div>
  `).join('');

  orderTotals.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
    <div class="summary-row"><span>Discount</span><strong>- ${formatPrice(discount)}</strong></div>
    <div class="summary-row"><span>Delivery</span><strong>${formatPrice(delivery)}</strong></div>
    <div class="summary-row"><span>Tax</span><strong>${formatPrice(tax)}</strong></div>
    <div class="summary-row total"><span>Total</span><strong>${formatPrice(total)}</strong></div>
  `;
}

window.renderCheckoutSummary = renderCheckoutSummary;
