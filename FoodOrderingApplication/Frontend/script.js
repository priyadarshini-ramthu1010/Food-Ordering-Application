// Food Ordering Client Script
const API_BASE = 'http://127.0.0.1:8000';

// Authentication Helpers
function getLoggedInUser() {
  const user = localStorage.getItem('loggedInUser');
  return user ? JSON.parse(user) : null;
}

function getLoggedInUserType() {
  return localStorage.getItem('loggedInUserType'); // 'customer', 'restaurant', 'admin'
}

function setLoggedInUser(user, type) {
  localStorage.setItem('loggedInUser', JSON.stringify(user));
  localStorage.setItem('loggedInUserType', type);
}

function logout() {
  localStorage.removeItem('loggedInUser');
  localStorage.removeItem('loggedInUserType');
  window.location.href = 'index.html';
}

// Navigation Bar State Syncer
function syncNavbar() {
  const container = document.getElementById('nav-auth-container');
  if (!container) return;

  const type = getLoggedInUserType();
  const user = getLoggedInUser();

  if (type && user) {
    let dashboardLink = 'customer_dashboard.html';
    let welcomeName = user.full_name || user.owner_name || 'User';

    if (type === 'restaurant') {
      dashboardLink = 'restaurant_dashboard.html';
      welcomeName = user.restaurant_name || user.owner_name;
    } else if (type === 'admin') {
      dashboardLink = 'admin_dashboard.html';
      welcomeName = 'Platform Admin';
    }

    container.innerHTML = `
      <span style="font-size: 0.9rem; color: #9ca3af; font-weight: 500; margin-right: 15px;">
        Hi, <strong>${welcomeName}</strong>
      </span>
      <a href="${dashboardLink}" class="nav-link" style="margin-right: 15px;">Dashboard</a>
      <a href="cart.html" class="nav-link" style="margin-right: 15px; position: relative;">
        🛒 Cart <span id="nav-cart-badge" style="background: var(--accent-rose); border-radius: 50%; padding: 2px 6px; font-size: 0.75rem; color: white; display: none;">0</span>
      </a>
      <button onclick="logout()" class="nav-auth-btn" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);">
        Logout
      </button>
    `;
    updateCartBadge(user.full_name || user.owner_name);
  } else {
    container.innerHTML = `
      <a href="login.html" class="nav-link" style="margin-right: 15px;">Sign In</a>
      <a href="register.html" class="nav-auth-btn">Register</a>
    `;
  }
}

// Update Cart Badge count dynamically
async function updateCartBadge(customerName) {
  const badge = document.getElementById('nav-cart-badge');
  if (!badge || !customerName) return;

  try {
    const res = await fetch(`${API_BASE}/cart/`);
    const cart = await res.json();
    const myCart = cart.filter(c => c.customer_name === customerName);
    
    if (myCart.length > 0) {
      const totalQty = myCart.reduce((sum, item) => sum + item.quantity, 0);
      badge.innerText = totalQty;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  } catch (err) {
    console.error("Cart badge load fail:", err);
  }
}

// Global alert popup utility
function showAlert(message, type = 'success') {
  const alertBar = document.createElement('div');
  alertBar.className = `alert-bar ${type} animate-fade-in`;
  alertBar.style.position = 'fixed';
  alertBar.style.top = '80px';
  alertBar.style.right = '20px';
  alertBar.style.zIndex = '9999';
  alertBar.style.minWidth = '300px';
  alertBar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
  
  alertBar.innerHTML = `
    <span>${type === 'success' ? '✅' : '❌'}</span>
    <div>${message}</div>
  `;
  document.body.appendChild(alertBar);
  
  setTimeout(() => {
    alertBar.remove();
  }, 4000);
}

// Global DOM initializations routing
document.addEventListener('DOMContentLoaded', () => {
  syncNavbar();

  if (document.getElementById('home-page-trigger')) {
    initHomePage();
  } else if (document.getElementById('login-page-trigger')) {
    initLoginPage();
  } else if (document.getElementById('register-page-trigger')) {
    initRegisterPage();
  } else if (document.getElementById('restaurants-page-trigger')) {
    initRestaurantsPage();
  } else if (document.getElementById('menu-page-trigger')) {
    initMenuPage();
  } else if (document.getElementById('cart-page-trigger')) {
    initCartPage();
  } else if (document.getElementById('checkout-page-trigger')) {
    initCheckoutPage();
  } else if (document.getElementById('orders-page-trigger')) {
    initOrdersPage();
  } else if (document.getElementById('customer-dashboard-trigger')) {
    initCustomerDashboard();
  } else if (document.getElementById('restaurant-dashboard-trigger')) {
    initRestaurantDashboard();
  } else if (document.getElementById('admin-dashboard-trigger')) {
    initAdminDashboard();
  }
});

// ================= PAGE IMPLEMENTATIONS =================

// 1. Home Page Initialization
async function initHomePage() {
  const restGrid = document.getElementById('featured-restaurants-grid');
  const foodGrid = document.getElementById('popular-foods-grid');

  try {
    // Restaurants list
    const rRes = await fetch(`${API_BASE}/restaurants/`);
    const restaurants = await rRes.json();
    if (restGrid) {
      const topRests = restaurants.slice(0, 3);
      restGrid.innerHTML = topRests.map(r => `
        <div class="card restaurant-card animate-fade-in">
          <div class="card-header-flex">
            <div>
              <h3>${r.restaurant_name}</h3>
              <p class="text-secondary" style="font-size: 0.85rem;">🍳 ${r.cuisine}</p>
            </div>
            <div class="rating-stars">
              <span class="star-icon">★</span>
              <span>${r.rating}</span>
            </div>
          </div>
          <p class="text-secondary" style="font-size:0.85rem; margin-bottom:15px;">📍 ${r.location}</p>
          <div class="card-footer-flex">
            <span class="text-secondary" style="font-size: 0.8rem;">Call: ${r.contact}</span>
            <a href="menu.html?restaurant=${encodeURIComponent(r.restaurant_name)}" class="btn btn-sm">View Menu</a>
          </div>
        </div>
      `).join('');
    }

    // Popular foods list
    const fRes = await fetch(`${API_BASE}/foods/`);
    const foods = await fRes.json();
    if (foodGrid) {
      const featuredFoods = foods.slice(0, 3);
      foodGrid.innerHTML = featuredFoods.map(f => `
        <div class="card restaurant-card animate-fade-in">
          <div class="food-visual">🍲</div>
          <div class="card-header-flex">
            <div>
              <h3>${f.food_name}</h3>
              <p class="text-secondary" style="font-size: 0.85rem; font-weight:600; color:var(--accent-rose);">${f.restaurant_name}</p>
            </div>
            <span class="badge badge-rose">${f.category}</span>
          </div>
          <div class="card-footer-flex">
            <span class="price-text">₹${f.price}</span>
            <button onclick="addToCart('${f.food_name}', ${f.price})" class="btn btn-sm">Add to Cart</button>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error("Home page populate fail:", err);
  }
}

// 2. Login Logic
function initLoginPage() {
  const loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const role = document.getElementById('login-role').value;

    if (role === 'admin') {
      if (email === 'admin@foodordering.com' && password === 'admin123') {
        setLoggedInUser({ email: 'admin@foodordering.com', full_name: 'Platform Admin' }, 'admin');
        showAlert('Logged in successfully as Admin!');
        setTimeout(() => window.location.href = 'admin_dashboard.html', 1000);
      } else {
        showAlert('Invalid Administrator credentials!', 'error');
      }
      return;
    }

    try {
      if (role === 'customer') {
        const res = await fetch(`${API_BASE}/customers/`);
        const customers = await res.json();
        const found = customers.find(c => c.email === email && c.password === password);
        
        if (found) {
          setLoggedInUser(found, 'customer');
          showAlert('Logged in successfully!');
          setTimeout(() => window.location.href = 'customer_dashboard.html', 1000);
        } else {
          showAlert('Invalid Customer credentials!', 'error');
        }
      } else if (role === 'restaurant') {
        const res = await fetch(`${API_BASE}/restaurants/`);
        const restaurants = await res.json();
        // Recruiter style email logic for restaurants verification
        const found = restaurants.find(r => r.contact === email || r.owner_name.toLowerCase().replace(' ', '') === email.split('@')[0]);
        
        if (found) {
          setLoggedInUser(found, 'restaurant');
          showAlert('Logged in successfully as Restaurant Owner!');
          setTimeout(() => window.location.href = 'restaurant_dashboard.html', 1000);
        } else {
          showAlert('No Restaurant record matches email/contact information.', 'error');
        }
      }
    } catch (err) {
      showAlert('API server connection lost. Verify backend is running.', 'error');
    }
  });
}

// 3. Register Form Switches
function initRegisterPage() {
  const form = document.getElementById('register-form');
  const roleSelect = document.getElementById('register-role');
  const customerFields = document.getElementById('customer-only-fields');
  const restaurantFields = document.getElementById('restaurant-only-fields');

  if (!form) return;

  roleSelect.addEventListener('change', () => {
    if (roleSelect.value === 'customer') {
      customerFields.style.display = 'block';
      restaurantFields.style.display = 'none';
      document.querySelectorAll('#customer-only-fields input').forEach(i => i.required = true);
      document.querySelectorAll('#restaurant-only-fields input').forEach(i => i.required = false);
    } else {
      customerFields.style.display = 'none';
      restaurantFields.style.display = 'block';
      document.querySelectorAll('#customer-only-fields input').forEach(i => i.required = false);
      document.querySelectorAll('#restaurant-only-fields input').forEach(i => i.required = true);
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = roleSelect.value;
    const phone = document.getElementById('reg-phone').value;

    try {
      if (role === 'customer') {
        const fullName = document.getElementById('reg-fullname').value;
        const email = document.getElementById('reg-email').value;
        const address = document.getElementById('reg-address').value;
        const password = document.getElementById('reg-password').value;

        const body = { full_name: fullName, email, phone, address, password };
        const res = await fetch(`${API_BASE}/customers/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Registration successful! Please login.');
          setTimeout(() => window.location.href = 'login.html', 1500);
        } else {
          const errData = await res.json();
          showAlert(errData.error || 'Customer registration failed.', 'error');
        }
      } else {
        const restName = document.getElementById('reg-restaurant-name').value;
        const ownerName = document.getElementById('reg-owner-name').value;
        const cuisine = document.getElementById('reg-cuisine').value;
        const location = document.getElementById('reg-location').value;

        const body = { restaurant_name: restName, owner_name: ownerName, cuisine, location, contact: phone, rating: 4.0 };
        const res = await fetch(`${API_BASE}/restaurants/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Restaurant registered! Log in using owner name/contact.');
          setTimeout(() => window.location.href = 'login.html', 1500);
        } else {
          const errData = await res.json();
          showAlert(errData.error || 'Restaurant registration failed.', 'error');
        }
      }
    } catch (err) {
      showAlert('API connection failed.', 'error');
    }
  });
}

// 4. Restaurant Cards List
let allRestaurants = [];
async function initRestaurantsPage() {
  const grid = document.getElementById('restaurants-grid');
  const searchInput = document.getElementById('restaurant-search');
  const cuisineFilter = document.getElementById('cuisine-filter');

  if (!grid) return;

  async function load() {
    try {
      const res = await fetch(`${API_BASE}/restaurants/`);
      allRestaurants = await res.json();
      render(allRestaurants);
    } catch (err) {
      grid.innerHTML = '<p class="no-data">Failed to load restaurants.</p>';
    }
  }

  function render(list) {
    if (list.length === 0) {
      grid.innerHTML = '<p class="no-data">No restaurants match search query.</p>';
      return;
    }
    grid.innerHTML = list.map(r => `
      <div class="card restaurant-card animate-fade-in">
        <div class="card-header-flex">
          <div>
            <h3>${r.restaurant_name}</h3>
            <p class="text-secondary" style="font-size: 0.85rem;">🍳 ${r.cuisine}</p>
          </div>
          <div class="rating-stars">
            <span class="star-icon">★</span>
            <span>${r.rating}</span>
          </div>
        </div>
        <p class="text-secondary" style="font-size:0.85rem; margin-bottom:15px;">📍 ${r.location}</p>
        <div class="card-footer-flex">
          <span class="text-secondary" style="font-size: 0.8rem;">Contact: ${r.contact}</span>
          <a href="menu.html?restaurant=${encodeURIComponent(r.restaurant_name)}" class="btn btn-sm">View Menu</a>
        </div>
      </div>
    `).join('');
  }

  const applyFilters = () => {
    const query = searchInput.value.toLowerCase();
    const type = cuisineFilter.value;

    const filtered = allRestaurants.filter(r => {
      const matchesSearch = r.restaurant_name.toLowerCase().includes(query) || r.location.toLowerCase().includes(query);
      const matchesCuisine = type === 'All' || r.cuisine.toLowerCase().includes(type.toLowerCase());
      return matchesSearch && matchesCuisine;
    });
    render(filtered);
  };

  searchInput.addEventListener('input', applyFilters);
  cuisineFilter.addEventListener('change', applyFilters);

  load();
}

// 5. Food Menu Page
let allFoods = [];
async function initMenuPage() {
  const grid = document.getElementById('foods-grid');
  const categoryFilter = document.getElementById('category-filter');
  const params = new URLSearchParams(window.location.search);
  const targetRestaurant = params.get('restaurant');

  if (!grid || !targetRestaurant) {
    if (grid) grid.innerHTML = '<p class="no-data">Invalid Restaurant selected.</p>';
    return;
  }

  document.getElementById('target-restaurant-name').innerText = targetRestaurant;

  async function load() {
    try {
      const res = await fetch(`${API_BASE}/foods/`);
      const list = await res.json();
      allFoods = list.filter(f => f.restaurant_name === targetRestaurant);
      render(allFoods);
    } catch (err) {
      grid.innerHTML = '<p class="no-data">Failed to load food menu list.</p>';
    }
  }

  function render(list) {
    if (list.length === 0) {
      grid.innerHTML = '<p class="no-data">No food items listed for this restaurant category.</p>';
      return;
    }
    grid.innerHTML = list.map(f => {
      const isAvailable = f.availability === 'Available';
      return `
        <div class="card restaurant-card animate-fade-in">
          <div class="food-visual">🍲</div>
          <div class="card-header-flex">
            <div>
              <h3>${f.food_name}</h3>
              <p class="text-secondary" style="font-size:0.85rem; font-weight:600; color:var(--accent-rose);">${f.category}</p>
            </div>
            <span class="badge ${isAvailable ? 'badge-green' : 'badge-red'}">${f.availability}</span>
          </div>
          <div class="card-footer-flex">
            <span class="price-text">₹${f.price}</span>
            ${isAvailable 
              ? `<button onclick="addToCart('${f.food_name}', ${f.price})" class="btn btn-sm">Add to Cart</button>`
              : `<button class="btn btn-sm btn-secondary" style="cursor:not-allowed;" disabled>Out of Stock</button>`
            }
          </div>
        </div>
      `;
    }).join('');
  }

  categoryFilter.addEventListener('change', () => {
    const cat = categoryFilter.value;
    const filtered = cat === 'All' ? allFoods : allFoods.filter(f => f.category === cat);
    render(filtered);
  });

  load();
}

// Add Item to Shopping Cart via Fetch
async function addToCart(foodName, price) {
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'customer' || !user) {
    showAlert('Please log in as Customer to add items to your cart!', 'error');
    setTimeout(() => window.location.href = 'login.html', 1500);
    return;
  }

  const customerName = user.full_name;

  try {
    const res = await fetch(`${API_BASE}/cart/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: customerName,
        food_name: foodName,
        quantity: 1,
        price: Number(price)
      })
    });

    if (res.ok) {
      showAlert(`Added ${foodName} to cart!`);
      updateCartBadge(customerName);
    } else {
      showAlert('Failed to add item to cart.', 'error');
    }
  } catch (err) {
    showAlert('Network error.', 'error');
  }
}

// 6. Shopping Cart Page
async function initCartPage() {
  const tableBody = document.getElementById('cart-table-body');
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'customer' || !user) {
    window.location.href = 'login.html';
    return;
  }

  async function load() {
    try {
      const res = await fetch(`${API_BASE}/cart/`);
      const cart = await res.json();
      const myCart = cart.filter(c => c.customer_name === user.full_name);
      render(myCart);
    } catch (err) {
      tableBody.innerHTML = '<tr><td colspan="5" class="no-data">Failed to load cart items.</td></tr>';
    }
  }

  function render(list) {
    if (list.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="no-data">Your cart is empty. Add food items from Restaurant menus!</td></tr>';
      document.getElementById('cart-total-amount').innerText = '0';
      document.getElementById('checkout-nav-btn').style.display = 'none';
      return;
    }

    let total = 0;
    tableBody.innerHTML = list.map(item => {
      total += item.total_price;
      return `
        <tr>
          <td><strong>${item.food_name}</strong></td>
          <td>₹${item.price}</td>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <button onclick="updateQty(${item.cart_id}, ${item.quantity - 1}, ${item.price})" class="btn btn-sm btn-secondary" style="padding: 2px 8px;">-</button>
              <span>${item.quantity}</span>
              <button onclick="updateQty(${item.cart_id}, ${item.quantity + 1}, ${item.price})" class="btn btn-sm btn-secondary" style="padding: 2px 8px;">+</button>
            </div>
          </td>
          <td>₹${item.total_price}</td>
          <td>
            <span onclick="removeCartItem(${item.cart_id})" class="action-link delete">Remove</span>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('cart-total-amount').innerText = total.toLocaleString();
    document.getElementById('checkout-nav-btn').style.display = 'inline-block';
  }

  window.updateQty = async (id, newQty, price) => {
    if (newQty <= 0) {
      removeCartItem(id);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/cart/update/${id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty, price })
      });
      if (res.ok) {
        load();
        updateCartBadge(user.full_name);
      }
    } catch (err) {
      showAlert('Failed to update quantity.', 'error');
    }
  };

  window.removeCartItem = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/cart/delete/${id}/`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('Item removed from cart!');
        load();
        updateCartBadge(user.full_name);
      }
    } catch (err) {
      showAlert('Failed to remove item.', 'error');
    }
  };

  load();
}

// 7. Checkout Page
async function initCheckoutPage() {
  const summaryList = document.getElementById('checkout-summary-list');
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'customer' || !user) {
    window.location.href = 'login.html';
    return;
  }

  // Pre-fill delivery details
  document.getElementById('checkout-fullname').value = user.full_name;
  document.getElementById('checkout-address').value = user.address;

  let grandTotal = 0;
  let targetRestaurant = 'Spicy Kitchen'; // default fallback restaurant

  async function loadSummary() {
    try {
      const res = await fetch(`${API_BASE}/cart/`);
      const cart = await res.json();
      const myCart = cart.filter(c => c.customer_name === user.full_name);

      if (myCart.length === 0) {
        summaryList.innerHTML = '<p class="no-data">No items in cart.</p>';
        return;
      }

      // Check which restaurant the food belongs to
      const fRes = await fetch(`${API_BASE}/foods/`);
      const foods = await fRes.json();
      const firstCartFood = myCart[0].food_name;
      const matchedFood = foods.find(f => f.food_name === firstCartFood);
      if (matchedFood) {
        targetRestaurant = matchedFood.restaurant_name;
      }

      grandTotal = myCart.reduce((sum, item) => sum + item.total_price, 0);

      summaryList.innerHTML = myCart.map(item => `
        <div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.9rem;">
          <span>${item.food_name} x ${item.quantity}</span>
          <span>₹${item.total_price}</span>
        </div>
      `).join('') + `
        <div style="border-top:1px dashed var(--border-color); margin-top:15px; padding-top:15px; display:flex; justify-content:space-between; font-weight:800;">
          <span>Grand Total:</span>
          <span style="color:var(--accent-success)">₹${grandTotal}</span>
        </div>
      `;
    } catch (err) {
      summaryList.innerHTML = '<p class="no-data">Failed to load order summary.</p>';
    }
  }

  const checkoutForm = document.getElementById('checkout-form');
  checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const address = document.getElementById('checkout-address').value;
    const payMethod = document.getElementById('checkout-paymethod').value;

    const body = {
      customer_name: user.full_name,
      restaurant_name: targetRestaurant,
      total_amount: grandTotal,
      payment_method: payMethod,
      payment_status: payMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      order_status: 'Order Placed'
    };

    try {
      // Create Order
      const res = await fetch(`${API_BASE}/orders/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        showAlert('Order placed successfully! Clearing cart...');
        
        // Clear cart
        await fetch(`${API_BASE}/cart/delete/0/`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customer_name: user.full_name })
        });
        
        setTimeout(() => {
          window.location.href = 'orders.html';
        }, 1500);
      } else {
        showAlert('Checkout failed.', 'error');
      }
    } catch (err) {
      showAlert('API checkout error.', 'error');
    }
  });

  loadSummary();
}

// 8. Customer Orders status tracking page
async function initOrdersPage() {
  const listContainer = document.getElementById('customer-orders-list');
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'customer' || !user) {
    window.location.href = 'login.html';
    return;
  }

  async function load() {
    try {
      const res = await fetch(`${API_BASE}/orders/`);
      const orders = await res.json();
      const myOrders = orders.filter(o => o.customer_name === user.full_name).reverse();
      render(myOrders);
    } catch (err) {
      listContainer.innerHTML = '<p class="no-data">Failed to load orders.</p>';
    }
  }

  function render(list) {
    if (list.length === 0) {
      listContainer.innerHTML = '<p class="no-data">No orders recorded yet. Place your first order!</p>';
      return;
    }

    listContainer.innerHTML = list.map(o => {
      // Timeline Active steps depending on order_status
      let stepIndex = 0;
      if (o.order_status === 'Preparing') stepIndex = 1;
      else if (o.order_status === 'Out for Delivery') stepIndex = 2;
      else if (o.order_status === 'Delivered') stepIndex = 3;

      let paymentBadge = o.payment_status === 'Paid' ? 'badge-green' : 'badge-orange';

      return `
        <div class="card" style="margin-bottom:24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:15px; margin-bottom:15px;">
            <div>
              <h3>Order #${o.order_id}</h3>
              <p class="text-secondary" style="font-size:0.85rem;">From: <strong>${o.restaurant_name}</strong> • Date: ${o.order_date}</p>
            </div>
            <div>
              <span class="badge ${paymentBadge}">${o.payment_status} (${o.payment_method})</span>
              <span class="badge badge-rose" style="margin-left: 8px;">₹${o.total_amount}</span>
            </div>
          </div>

          <!-- Order Status Timeline (Bonus Feature) -->
          <div class="timeline-tracker">
            <div class="timeline-step ${stepIndex >= 0 ? 'active' : ''}">
              <div class="timeline-dot">🛒</div>
              <span>Placed</span>
            </div>
            <div class="timeline-step ${stepIndex >= 1 ? 'active' : ''}">
              <div class="timeline-dot">🍳</div>
              <span>Preparing</span>
            </div>
            <div class="timeline-step ${stepIndex >= 2 ? 'active' : ''}">
              <div class="timeline-dot">🛵</div>
              <span>On The Way</span>
            </div>
            <div class="timeline-step ${stepIndex >= 3 ? 'active' : ''}">
              <div class="timeline-dot">🎁</div>
              <span>Delivered</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  load();
}

// 9. Customer Dashboard
async function initCustomerDashboard() {
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'customer' || !user) {
    window.location.href = 'login.html';
    return;
  }

  // Set Profile details
  document.getElementById('dash-cust-name').innerText = user.full_name;
  document.getElementById('dash-cust-email').innerText = user.email;
  document.getElementById('dash-cust-phone').innerText = user.phone;
  document.getElementById('dash-cust-address').innerText = user.address;

  setupDashboardSidebar();

  try {
    const res = await fetch(`${API_BASE}/orders/`);
    const list = await res.json();
    const myOrders = list.filter(o => o.customer_name === user.full_name);

    const activeOrders = myOrders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled');
    const completedOrders = myOrders.filter(o => o.order_status === 'Delivered');

    document.getElementById('stat-cust-total').innerText = myOrders.length;
    document.getElementById('stat-cust-active').innerText = activeOrders.length;
    document.getElementById('stat-cust-delivered').innerText = completedOrders.length;

    // Load list in dashboard Panel 2
    const logList = document.getElementById('cust-orders-log-list');
    if (myOrders.length === 0) {
      logList.innerHTML = '<p class="no-data">No orders logged.</p>';
    } else {
      logList.innerHTML = myOrders.map(o => `
        <div class="card" style="margin-bottom:12px; padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <h4 style="margin:0;">Order #${o.order_id} - ${o.restaurant_name}</h4>
              <p style="margin:4px 0 0 0; font-size:0.85rem; color:#9ca3af;">₹${o.total_amount} • Status: <strong>${o.order_status}</strong></p>
            </div>
            <span class="badge ${o.payment_status === 'Paid' ? 'badge-green' : 'badge-orange'}">${o.payment_status}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error("Fail customer dashboard metrics:", err);
  }
}

// 10. Restaurant Dashboard
async function initRestaurantDashboard() {
  const user = getLoggedInUser();
  const type = getLoggedInUserType();

  if (type !== 'restaurant' || !user) {
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('dash-rest-name').innerText = user.restaurant_name;
  document.getElementById('dash-rest-owner').innerText = user.owner_name;
  document.getElementById('dash-rest-cuisine').innerText = user.cuisine;
  document.getElementById('dash-rest-location').innerText = user.location;
  document.getElementById('dash-rest-contact').innerText = user.contact;

  setupDashboardSidebar();
  loadRestaurantWorkspace(user.restaurant_name);

  // Form handling: Post a Food Item to the Restaurant menu
  const foodForm = document.getElementById('post-food-form');
  foodForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const foodName = document.getElementById('post-food-name').value;
    const category = document.getElementById('post-food-category').value;
    const price = document.getElementById('post-food-price').value;
    const avail = document.getElementById('post-food-avail').value;

    const body = {
      food_name: foodName,
      restaurant_name: user.restaurant_name,
      category,
      price: Number(price),
      availability: avail,
      image_url: 'food.jpg'
    };

    try {
      const res = await fetch(`${API_BASE}/foods/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        showAlert('Menu item published successfully!');
        foodForm.reset();
        loadRestaurantWorkspace(user.restaurant_name);
      } else {
        showAlert('Failed to add food item.', 'error');
      }
    } catch (err) {
      showAlert('API post error.', 'error');
    }
  });
}

async function loadRestaurantWorkspace(restName) {
  try {
    // 1. Menu Items list
    const fRes = await fetch(`${API_BASE}/foods/`);
    const foods = await fRes.json();
    const myFoods = foods.filter(f => f.restaurant_name === restName);
    
    document.getElementById('stat-rest-foods').innerText = myFoods.length;
    const menuDiv = document.getElementById('rest-menu-list');
    menuDiv.innerHTML = myFoods.map(f => `
      <div class="card" style="margin-bottom:12px; padding:16px; border-left:4px solid var(--accent-rose);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <h4 style="margin:0;">${f.food_name}</h4>
            <p style="margin:4px 0 0 0; font-size:0.85rem; color:#9ca3af;">Category: ${f.category} • Price: ₹${f.price}</p>
          </div>
          <select onchange="updateFoodAvailability(${f.food_id}, this.value)" class="form-input" style="width:140px; padding:6px;">
            <option value="Available" ${f.availability === 'Available' ? 'selected' : ''}>Available</option>
            <option value="Out of Stock" ${f.availability === 'Out of Stock' ? 'selected' : ''}>Out of Stock</option>
          </select>
        </div>
      </div>
    `).join('');

    // 2. Orders list
    const oRes = await fetch(`${API_BASE}/orders/`);
    const orders = await oRes.json();
    const myOrders = orders.filter(o => o.restaurant_name === restName);

    const pending = myOrders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled');
    const completed = myOrders.filter(o => o.order_status === 'Delivered');

    document.getElementById('stat-rest-pending').innerText = pending.length;
    document.getElementById('stat-rest-completed').innerText = completed.length;

    const ordersTable = document.getElementById('rest-orders-table');
    if (myOrders.length === 0) {
      ordersTable.innerHTML = '<tr><td colspan="5" class="no-data">No orders received.</td></tr>';
    } else {
      ordersTable.innerHTML = myOrders.map(o => `
        <tr>
          <td><strong>#${o.order_id}</strong></td>
          <td>${o.customer_name}</td>
          <td>₹${o.total_amount}</td>
          <td>
            <select onchange="updateOrderStatus(${o.order_id}, this.value)" class="form-input" style="width:180px; padding:6px;">
              <option value="Order Placed" ${o.order_status === 'Order Placed' ? 'selected' : ''}>Order Placed</option>
              <option value="Preparing" ${o.order_status === 'Preparing' ? 'selected' : ''}>Preparing</option>
              <option value="Out for Delivery" ${o.order_status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
              <option value="Delivered" ${o.order_status === 'Delivered' ? 'selected' : ''}>Delivered</option>
              <option value="Cancelled" ${o.order_status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </td>
          <td>
            <select onchange="updatePaymentStatus(${o.order_id}, this.value)" class="form-input" style="width:120px; padding:6px;">
              <option value="Pending" ${o.payment_status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Paid" ${o.payment_status === 'Paid' ? 'selected' : ''}>Paid</option>
              <option value="Failed" ${o.payment_status === 'Failed' ? 'selected' : ''}>Failed</option>
            </select>
          </td>
        </tr>
      `).join('');
    }

  } catch (err) {
    console.error("Load restaurant metrics error:", err);
  }
}

// REST Action triggers
async function updateFoodAvailability(id, val) {
  try {
    const res = await fetch(`${API_BASE}/foods/update/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availability: val })
    });
    if (res.ok) showAlert('Availability updated successfully!');
  } catch (err) { showAlert('Failed to update availability.', 'error'); }
}

async function updateOrderStatus(id, val) {
  try {
    const res = await fetch(`${API_BASE}/orders/update/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_status: val })
    });
    if (res.ok) showAlert('Order state updated!');
  } catch (err) { showAlert('Failed to update state.', 'error'); }
}

async function updatePaymentStatus(id, val) {
  try {
    const res = await fetch(`${API_BASE}/orders/update/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: val })
    });
    if (res.ok) showAlert('Payment status updated!');
  } catch (err) { showAlert('Failed to update status.', 'error'); }
}


// 11. Admin Dashboard
async function initAdminDashboard() {
  const type = getLoggedInUserType();
  if (type !== 'admin') {
    window.location.href = 'login.html';
    return;
  }

  setupDashboardSidebar();
  loadAdminWorkspace();
}

async function loadAdminWorkspace() {
  try {
    // 1. Customers CRUD list
    const cRes = await fetch(`${API_BASE}/customers/`);
    const customers = await cRes.json();
    document.getElementById('stat-admin-customers').innerText = customers.length;
    document.getElementById('admin-customers-table').innerHTML = customers.map(c => `
      <tr>
        <td><strong>${c.customer_id}</strong></td>
        <td>${c.full_name}</td>
        <td>${c.email}</td>
        <td>${c.phone}</td>
        <td>${c.address}</td>
        <td>
          <span onclick="deleteCustomer(${c.customer_id})" class="action-link delete">Delete</span>
        </td>
      </tr>
    `).join('');

    // 2. Restaurants CRUD list
    const rRes = await fetch(`${API_BASE}/restaurants/`);
    const restaurants = await rRes.json();
    document.getElementById('stat-admin-restaurants').innerText = restaurants.length;
    document.getElementById('admin-restaurants-table').innerHTML = restaurants.map(r => `
      <tr>
        <td><strong>${r.restaurant_id}</strong></td>
        <td>${r.restaurant_name}</td>
        <td>${r.owner_name}</td>
        <td>${r.cuisine}</td>
        <td>${r.location}</td>
        <td>${r.contact}</td>
        <td>
          <span onclick="deleteRestaurant(${r.restaurant_id})" class="action-link delete">Delete</span>
        </td>
      </tr>
    `).join('');

    // 3. Foods CRUD list
    const fRes = await fetch(`${API_BASE}/foods/`);
    const foods = await fRes.json();
    document.getElementById('stat-admin-foods').innerText = foods.length;
    document.getElementById('admin-foods-table').innerHTML = foods.map(f => `
      <tr>
        <td><strong>${f.food_id}</strong></td>
        <td>${f.food_name}</td>
        <td>${f.restaurant_name}</td>
        <td>${f.category}</td>
        <td>₹${f.price}</td>
        <td><span class="badge ${f.availability === 'Available' ? 'badge-green' : 'badge-red'}">${f.availability}</span></td>
        <td>
          <span onclick="deleteFood(${f.food_id})" class="action-link delete">Delete</span>
        </td>
      </tr>
    `).join('');

    // 4. Cart CRUD list
    const cartRes = await fetch(`${API_BASE}/cart/`);
    const carts = await cartRes.json();
    document.getElementById('stat-admin-cart').innerText = carts.length;
    document.getElementById('admin-cart-table').innerHTML = carts.map(c => `
      <tr>
        <td><strong>${c.cart_id}</strong></td>
        <td>${c.customer_name}</td>
        <td>${c.food_name}</td>
        <td>${c.quantity}</td>
        <td>₹${c.total_price}</td>
        <td>
          <span onclick="deleteCartItemAdmin(${c.cart_id})" class="action-link delete">Delete</span>
        </td>
      </tr>
    `).join('');

    // 5. Orders CRUD list
    const oRes = await fetch(`${API_BASE}/orders/`);
    const orders = await oRes.json();
    document.getElementById('stat-admin-orders').innerText = orders.length;
    document.getElementById('admin-orders-table').innerHTML = orders.map(o => `
      <tr>
        <td><strong>${o.order_id}</strong></td>
        <td>${o.customer_name}</td>
        <td>${o.restaurant_name}</td>
        <td>₹${o.total_amount}</td>
        <td><span class="badge badge-rose">${o.order_status}</span></td>
        <td>
          <span onclick="deleteOrderAdmin(${o.order_id})" class="action-link delete">Delete</span>
        </td>
      </tr>
    `).join('');

  } catch (err) {
    console.error("Admin workspace load error:", err);
  }
}

// Delete functions for Admin CRUD
async function deleteCustomer(id) {
  if (!confirm(`Are you sure you want to delete Customer #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/customers/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Customer profile deleted.'); loadAdminWorkspace(); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteRestaurant(id) {
  if (!confirm(`Are you sure you want to delete Restaurant #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/restaurants/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Restaurant profile deleted.'); loadAdminWorkspace(); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteFood(id) {
  if (!confirm(`Are you sure you want to delete Food Menu Item #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/foods/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Menu item deleted.'); loadAdminWorkspace(); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteCartItemAdmin(id) {
  if (!confirm(`Are you sure you want to remove Cart Entry #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/cart/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Cart entry deleted.'); loadAdminWorkspace(); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteOrderAdmin(id) {
  if (!confirm(`Are you sure you want to delete Order #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/orders/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Order record deleted.'); loadAdminWorkspace(); }
  } catch (err) { showAlert('Network error.', 'error'); }
}


// Tab switcher logic
function setupDashboardSidebar() {
  const menuButtons = document.querySelectorAll('.sidebar-btn');
  const panels = document.querySelectorAll('.console-panel');

  menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      
      menuButtons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(targetId).classList.add('active');
    });
  });
}
