
const restaurantData = {
  restaurant: {
    name: "Zoey's Hideout",
    subtitle: "Restaurant & Bar",
    location: "Dhole Patil Road, Pune",
    phone: "+91-20-XXXXXXXX",
    hours: "5:00 PM - Late Night"
  },
  menuItems: [
    {
      id: 1, name: "Butter Chicken", category: "Indian", price: 320,
      description: "Creamy tomato-based curry with tender chicken pieces", image: "🍛"
    },
    {
      id: 2, name: "Dal Tadka", category: "Indian", price: 180,
      description: "Yellow lentils tempered with cumin and garlic", image: "🍲"
    },
    {
      id: 3, name: "Chicken Biryani", category: "Indian", price: 280,
      description: "Aromatic basmati rice with spiced chicken", image: "🍚"
    },
    {
      id: 4, name: "Paneer Tikka", category: "Indian", price: 240,
      description: "Marinated cottage cheese with bell peppers", image: "🧀"
    },
    {
      id: 5, name: "Grilled Salmon", category: "Continental", price: 450,
      description: "Fresh salmon with herbs and lemon butter", image: "🐟"
    },
    {
      id: 6, name: "Chicken Stroganoff", category: "Continental", price: 380,
      description: "Creamy chicken with mushrooms and pasta", image: "🍝"
    },
    {
      id: 7, name: "Caesar Salad", category: "Continental", price: 220,
      description: "Crisp lettuce with parmesan and croutons", image: "🥗"
    },
    {
      id: 8, name: "Kung Pao Chicken", category: "Chinese", price: 290,
      description: "Spicy chicken with peanuts and vegetables", image: "🥘"
    },
    {
      id: 9, name: "Sweet & Sour Pork", category: "Chinese", price: 310,
      description: "Crispy pork in tangy sauce", image: "🍖"
    },
    {
      id: 10, name: "Vegetable Fried Rice", category: "Chinese", price: 190,
      description: "Wok-tossed rice with fresh vegetables", image: "🍚"
    },
    {
      id: 11, name: "Tandoori Chicken", category: "Tandoor", price: 350,
      description: "Marinated chicken roasted in tandoor", image: "🍗"
    },
    {
      id: 12, name: "Seekh Kebab", category: "Tandoor", price: 280,
      description: "Spiced minced meat skewers", image: "🍢"
    },
    {
      id: 13, name: "Naan Bread", category: "Tandoor", price: 80,
      description: "Fresh baked bread from tandoor", image: "🫓"
    },
    {
      id: 14, name: "Mojito", category: "Bar", price: 180,
      description: "Fresh mint and lime cocktail", image: "🍹"
    },
    {
      id: 15, name: "Old Fashioned", category: "Bar", price: 250,
      description: "Classic whiskey cocktail", image: "🥃"
    },
    {
      id: 16, name: "Virgin Pina Colada", category: "Bar", price: 120,
      description: "Non-alcoholic tropical drink", image: "🥥"
    }
  ]
};

// Backend API configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Cart functionality
class Cart {
  constructor() {
    this.items = this.loadCart();
    this.updateCartCount();
  }

  loadCart() {
    const saved = localStorage.getItem('zoeys-cart');
    return saved ? JSON.parse(saved) : [];
  }

  saveCart() {
    localStorage.setItem('zoeys-cart', JSON.stringify(this.items));
  }

  addItem(item) {
    const existingItem = this.items.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({ ...item, quantity: 1 });
    }
    
    this.saveCart();
    this.updateCartCount();
    this.updateCartDisplay();
    this.showAddedToCartFeedback(item.name);
  }

  removeItem(itemId) {
    this.items = this.items.filter(item => item.id !== itemId);
    this.saveCart();
    this.updateCartCount();
    this.updateCartDisplay();
  }

  updateQuantity(itemId, quantity) {
    const item = this.items.find(cartItem => cartItem.id === itemId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(itemId);
      } else {
        item.quantity = quantity;
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
      }
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getItemCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
      cartCount.textContent = this.getItemCount();
    }
  }

  updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartFooter = document.getElementById('cartFooter');
    const cartTotal = document.getElementById('cartTotal');

    if (this.items.length === 0) {
      cartItems.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p><p>Add some items to get started!</p></div>';
      cartFooter.style.display = 'none';
      return;
    }

    cartFooter.style.display = 'block';

    cartItems.innerHTML = this.items.map(item => `
      <div class="cart-item">
        <div class="cart-item-image">${item.image}</div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price}</div>
        </div>
        <div class="cart-item-controls">
          <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
          <span class="quantity">${item.quantity}</span>
          <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
          <button class="remove-item" onclick="cart.removeItem(${item.id})">Remove</button>
        </div>
      </div>
    `).join('');

    cartTotal.textContent = this.getTotal();
  }

  showAddedToCartFeedback(itemName) {
    const cartToggle = document.getElementById('cartToggle');
    cartToggle.style.transform = 'scale(1.2)';
    setTimeout(() => {
      cartToggle.style.transform = 'scale(1)';
    }, 200);
  }

  clear() {
    this.items = [];
    this.saveCart();
    this.updateCartCount();
    this.updateCartDisplay();
  }
}

// Order management with backend API
class OrderManager {
  constructor() {
    this.orders = [];
  }

  async createOrder(customerInfo, cartItems) {
    try {
      const orderData = {
        customer: customerInfo,
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };

      console.log('Sending order to backend:', orderData);

      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log('Order created successfully:', result);
        return {
          id: result.order_id,
          customer: customerInfo,
          items: cartItems,
          total: orderData.total,
          date: new Date().toISOString(),
          status: 'confirmed'
        };
      } else {
        throw new Error(result.error || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      
      // Fallback to localStorage if backend is unavailable
      const fallbackOrder = {
        id: 'ZH' + Date.now().toString().slice(-6),
        customer: customerInfo,
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        date: new Date().toISOString(),
        status: 'confirmed'
      };
      
      // Save to localStorage as backup
      const localOrders = JSON.parse(localStorage.getItem('zoeys-orders') || '[]');
      localOrders.push(fallbackOrder);
      localStorage.setItem('zoeys-orders', JSON.stringify(localOrders));
      
      return fallbackOrder; // Return fallback order instead of throwing error
    }
  }

  async getOrders() {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        return result.orders;
      } else {
        throw new Error(result.error || 'Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      
      // Fallback to localStorage
      const localOrders = JSON.parse(localStorage.getItem('zoeys-orders') || '[]');
      return localOrders.reverse();
    }
  }
}

// Menu functionality
class Menu {
  constructor() {
    this.items = restaurantData.menuItems;
    this.currentFilter = 'all';
    this.currentSearch = '';
  }

  render() {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;

    const filteredItems = this.getFilteredItems();

    if (filteredItems.length === 0) {
      menuGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #666;"><h3>No items found</h3><p>Try different search terms or category</p></div>';
      return;
    }

    menuGrid.innerHTML = filteredItems.map(item => `
      <div class="menu-item" data-category="${item.category}">
        <div class="menu-item-image">${item.image}</div>
        <div class="menu-item-name">${item.name}</div>
        <div class="menu-item-description">${item.description}</div>
        <div class="menu-item-footer">
          <div class="menu-item-price">₹${item.price}</div>
          <button class="add-to-cart" onclick="cart.addItem(${JSON.stringify(item).replace(/"/g, '&quot;')})">
            Add to Cart
          </button>
        </div>
      </div>
    `).join('');
  }

  getFilteredItems() {
    let filtered = this.items;

    if (this.currentFilter !== 'all') {
      filtered = filtered.filter(item => item.category === this.currentFilter);
    }

    if (this.currentSearch) {
      const search = this.currentSearch.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search)
      );
    }

    return filtered;
  }

  setFilter(category) {
    this.currentFilter = category;
    this.updateCategoryButtons();
    this.render();
  }

  setSearch(query) {
    this.currentSearch = query;
    this.render();
  }

  updateCategoryButtons() {
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.category === this.currentFilter) {
        btn.classList.add('active');
      }
    });
  }
}

// App initialization
let cart, orderManager, menu;

document.addEventListener('DOMContentLoaded', function() {
  cart = new Cart();
  orderManager = new OrderManager();
  menu = new Menu();
  
  menu.render();
  cart.updateCartDisplay();
  
  setupNavigation();
  setupCart();
  setupCheckout();
  setupCategoryFilters();
  setupSearch();
  loadOrders();
});

function setupNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const section = this.dataset.section;
      
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
      document.getElementById(section).style.display = 'block';
      
      if (section === 'orders') {
        loadOrders();
      }
    });
  });
}

function setupCart() {
  const cartToggle = document.getElementById('cartToggle');
  const cartSidebar = document.getElementById('cartSidebar');
  const closeCart = document.getElementById('closeCart');

  cartToggle.addEventListener('click', function() {
    cartSidebar.classList.add('open');
    cart.updateCartDisplay();
  });

  closeCart.addEventListener('click', function() {
    cartSidebar.classList.remove('open');
  });

  document.addEventListener('click', function(e) {
    if (!cartSidebar.contains(e.target) && !cartToggle.contains(e.target) && cartSidebar.classList.contains('open')) {
      cartSidebar.classList.remove('open');
    }
  });
}

function setupCheckout() {
  const proceedCheckout = document.getElementById('proceedCheckout');
  const checkoutModal = document.getElementById('checkoutModal');
  const closeModal = document.getElementById('closeModal');
  const cancelCheckout = document.getElementById('cancelCheckout');
  const checkoutForm = document.getElementById('checkoutForm');
  const successModal = document.getElementById('successModal');
  const closeSuccess = document.getElementById('closeSuccess');

  proceedCheckout.addEventListener('click', function() {
    if (cart.items.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    
    updateCheckoutSummary();
    checkoutModal.classList.add('show');
    document.getElementById('cartSidebar').classList.remove('open');
  });

  closeModal.addEventListener('click', () => checkoutModal.classList.remove('show'));
  cancelCheckout.addEventListener('click', () => checkoutModal.classList.remove('show'));

  checkoutForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Placing Order...';
    submitBtn.disabled = true;
    
    try {
      const customerInfo = {
        name: document.getElementById('customerName').value,
        phone: document.getElementById('customerPhone').value,
        email: document.getElementById('customerEmail').value,
        address: document.getElementById('customerAddress').value,
        orderType: document.getElementById('orderType').value
      };
      
      const order = await orderManager.createOrder(customerInfo, [...cart.items]);
      
      document.getElementById('orderIdDisplay').textContent = order.id;
      checkoutModal.classList.remove('show');
      successModal.classList.add('show');
      
      cart.clear();
      checkoutForm.reset();
      
    } catch (error) {
      alert('Order placement failed, but saved locally: ' + error.message);
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  closeSuccess.addEventListener('click', () => successModal.classList.remove('show'));
}

function updateCheckoutSummary() {
  const checkoutItems = document.getElementById('checkoutItems');
  const checkoutTotal = document.getElementById('checkoutTotal');
  
  checkoutItems.innerHTML = cart.items.map(item => `
    <div class="checkout-item">
      <span>${item.name} x ${item.quantity}</span>
      <span>₹${item.price * item.quantity}</span>
    </div>
  `).join('');
  
  checkoutTotal.textContent = cart.getTotal();
}

function setupCategoryFilters() {
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      menu.setFilter(this.dataset.category);
    });
  });
}

function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', function() {
    menu.setSearch(this.value);
  });
}

async function loadOrders() {
  const ordersList = document.getElementById('ordersList');
  
  try {
    ordersList.innerHTML = '<p>Loading orders...</p>';
    
    const orders = await orderManager.getOrders();
    
    if (orders.length === 0) {
      ordersList.innerHTML = '<p>No orders yet.</p>';
      return;
    }
    
    ordersList.innerHTML = orders.map(order => `
      <div class="order-item">
        <div class="order-header">
          <div class="order-id">Order #${order.id}</div>
          <div class="order-date">${new Date(order.date).toLocaleDateString()}</div>
          <div class="order-total">₹${order.total}</div>
        </div>
        <div class="order-info">
          <strong>Customer:</strong> ${order.customer_name || order.customer?.name || 'N/A'} | 
          <strong>Phone:</strong> ${order.customer_phone || order.customer?.phone || 'N/A'} | 
          <strong>Type:</strong> ${order.order_type || order.customer?.orderType || 'N/A'}
        </div>
        <div class="order-items">
          <strong>Items:</strong>
          ${order.items.map(item => `<p>${item.name} x ${item.quantity} - ₹${item.price * item.quantity}</p>`).join('')}
        </div>
      </div>
    `).join('');
    
  } catch (error) {
    ordersList.innerHTML = '<p>Error loading orders. Orders saved locally.</p>';
    console.error('Failed to load orders:', error);
  }
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});

print("✅ JavaScript file created successfully!")
print("File 3: script.js")