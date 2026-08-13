document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');
  const accountMessage = document.getElementById('account-message');

  function getUserByEmail(email) {
    return getUsers().find((user) => user.email.toLowerCase() === email.toLowerCase());
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const fullName = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const phone = document.getElementById('register-phone').value.trim();
      const password = document.getElementById('register-password').value;
      const confirmPassword = document.getElementById('register-confirm').value;
      const terms = document.getElementById('register-terms').checked;

      if (!fullName || !email || !phone || !password || !confirmPassword) {
        showToast('Please complete all fields.', 'error');
        return;
      }

      if (password.length < 6) {
        showToast('Password must be at least 6 characters long.', 'error');
        return;
      }

      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }

      if (!terms) {
        showToast('Please accept the terms and conditions.', 'error');
        return;
      }

      const users = getUsers();
      if (getUserByEmail(email)) {
        showToast('An account with this email already exists.', 'error');
        return;
      }

      const newUser = {
        id: Date.now(),
        fullName,
        email,
        phone,
        password,
        savedAddresses: [],
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);
      saveCurrentUser(newUser);
      showToast('Registration successful!');
      window.location.href = 'account.html';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      const existingUser = getUserByEmail(email);
      if (!existingUser) {
        showToast('User not found. Please register first.', 'error');
        return;
      }

      if (existingUser.password !== password) {
        showToast('Incorrect password.', 'error');
        return;
      }

      saveCurrentUser(existingUser);
      showToast('Login successful.');
      window.location.href = 'account.html';
    });
  }

  if (accountMessage) {
    const user = getCurrentUser();
    if (!user) {
      accountMessage.innerHTML = `
        <div class="empty-state narrow">
          <h3>Please log in to view your account.</h3>
          <a href="login.html" class="btn btn-primary">Go to Login</a>
        </div>
      `;
      return;
    }

    const orders = getOrders();
    const wishlist = getWishlist();
    accountMessage.innerHTML = `
      <div class="account-summary">
        <div>
          <span>Welcome back</span>
          <h3>${user.fullName}</h3>
        </div>
        <div class="account-stat-grid">
          <div><strong>${orders.length}</strong><span>Orders</span></div>
          <div><strong>${wishlist.length}</strong><span>Wishlist</span></div>
          <div><strong>${user.savedAddresses.length || 0}</strong><span>Saved Addresses</span></div>
        </div>
      </div>
    `;
  }

  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      saveCurrentUser(null);
      showToast('Logged out successfully.');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 700);
    });
  }

  const accountOrders = document.getElementById('account-orders');
  if (accountOrders) {
    const orders = getOrders();
    if (!orders.length) {
      accountOrders.innerHTML = '<p class="muted">No orders yet. Start shopping and place your first order.</p>';
      return;
    }

    accountOrders.innerHTML = orders.map((order) => `
      <div class="order-item">
        <div class="order-header">
          <strong>${order.id}</strong>
          <span>${new Date(order.date).toLocaleDateString()}</span>
        </div>
        <p>${order.items.length} items • Total ${formatPrice(order.total)}</p>
      </div>
    `).join('');
  }

  const wishlistPreview = document.getElementById('wishlist-preview');
  if (wishlistPreview) {
    const wishlist = getWishlist();
    if (!wishlist.length) {
      wishlistPreview.innerHTML = '<p class="muted">No saved items yet.</p>';
      return;
    }

    const products = wishlist.map((id) => getProductById(id)).filter(Boolean);
    wishlistPreview.innerHTML = products.slice(0, 4).map((product) => `
      <div class="mini-card">
        <img src="${product.image}" alt="${product.name}" />
        <span>${product.name}</span>
      </div>
    `).join('');
  }
});
