const products = [
  {
    id: 'p1',
    name: 'Samsung TV',
    description: 'A crisp smart TV for movies, games, and streaming.',
    price: 220000,
    image: 'images/product1.png',
  },
  {
    id: 'p2',
    name: 'Pixel 4a',
    description: 'Compact phone with a clean camera and smooth performance.',
    price: 145000,
    image: 'images/product2.png',
  },
  {
    id: 'p3',
    name: 'PS 5',
    description: 'Next-generation console for immersive entertainment.',
    price: 310000,
    image: 'images/product3.png',
  },
  {
    id: 'p4',
    name: 'MacBook Air',
    description: 'Lightweight laptop built for creative work and productivity.',
    price: 450000,
    image: 'images/product4.png',
  },
  {
    id: 'p5',
    name: 'Apple Watch',
    description: 'Smartwatch with fitness tracking and always-on display.',
    price: 120000,
    image: 'images/product5.png',
  },
  {
    id: 'p6',
    name: 'AirPods',
    description: 'Wireless earbuds for calls, music, and comfortable wear.',
    price: 65000,
    image: 'images/product6.png',
  },
];

const cart = [];
const cartCountElement = document.getElementById('cartCount');
const productGrid = document.getElementById('productGrid');
const cartToggle = document.getElementById('cartToggle');
const cartModal = document.getElementById('cartModal');
const cartClose = document.getElementById('cartClose');
const continueShopping = document.getElementById('continueShopping');
const checkoutButton = document.getElementById('checkoutButton');
const cartItemsContainer = document.getElementById('cartItems');
const emptyNotice = document.getElementById('emptyNotice');
const cartTotal = document.getElementById('cartTotal');
const customerForm = document.getElementById('customerForm');
const nameInput = document.getElementById('customerName');
const emailInput = document.getElementById('customerEmail');
const phoneInput = document.getElementById('customerPhone');
const summaryModal = document.getElementById('summaryModal');
const summaryOk = document.getElementById('summaryOk');
const summaryMessage = document.getElementById('summaryMessage');
const orderSummary = document.getElementById('orderSummary');

const PAYSTACK_PUBLIC_KEY = 'pk_test_ec6b2fcce78be3de62026aa7c9d211285562cf94';
const PAYSTACK_CURRENCY = 'GHS';
const currencySymbol = 'GH₵';

// Wire up the cart total symbol element so the UI reflects the selected currency
const cartSymbolEl = document.getElementById('cartSymbol');
if (cartSymbolEl) cartSymbolEl.textContent = currencySymbol;

function renderProducts() {
  productGrid.innerHTML = products
    .map((product) => {
      const inCart = cart.some((item) => item.id === product.id);
      return `
        <article class="product-card">
          <img class="product-image" src="${product.image}" alt="${product.name}" />
          <div class="product-content">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
          </div>
          <div class="product-footer">
            <span class="price">${currencySymbol}${product.price.toLocaleString()}</span>
            <button type="button" data-product-id="${product.id}" class="product-action">${inCart ? 'Remove from Cart' : 'Add to Cart'}</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function updateCartCount() {
  cartCountElement.textContent = cart.length;
}

function findCartItem(productId) {
  return cart.find((item) => item.id === productId);
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) return;
  const existing = findCartItem(productId);
  if (existing) return;
  cart.push({ ...product, quantity: 1 });
  refreshCart();
}

function removeFromCart(productId) {
  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) return;
  cart.splice(index, 1);
  refreshCart();
}

function changeQuantity(productId, delta) {
  const item = findCartItem(productId);
  if (!item) return;
  item.quantity = Math.max(1, item.quantity + delta);
  refreshCart();
}

function computeTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderCartItems() {
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '';
    emptyNotice.classList.remove('hidden');
    return;
  }

  emptyNotice.classList.add('hidden');
  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div class="item-top">
            <div>
              <div class="item-title">${item.name}</div>
              <div>${currencySymbol}${item.price.toLocaleString()} each</div>
            </div>
            <button type="button" class="item-remove" data-remove-id="${item.id}">Remove</button>
          </div>
          <div class="item-controls">
            <button type="button" class="quantity-btn" data-quantity-id="${item.id}" data-delta="-1">-</button>
            <span>Qty: ${item.quantity}</span>
            <button type="button" class="quantity-btn" data-quantity-id="${item.id}" data-delta="1">+</button>
          </div>
          <div class="item-footer">
            <div>${currencySymbol}${(item.price * item.quantity).toLocaleString()}</div>
          </div>
        </div>
      `
    )
    .join('');
}

function refreshCart() {
  updateCartCount();
  renderProducts();
  renderCartItems();
  cartTotal.textContent = computeTotal().toLocaleString();
}

function validateField(input) {
  const errorElement = document.querySelector(`[data-error-for="${input.id}"]`);
  let message = '';

  if (!input.value.trim()) {
    message = 'This field is required.';
  } else if (input.type === 'email' && !/^\S+@\S+\.\S+$/.test(input.value.trim())) {
    message = 'Enter a valid email address.';
  } else if (input.type === 'tel' && !/^\d{8,15}$/.test(input.value.trim())) {
    message = 'Enter a valid phone number (8-15 digits).';
  }

  errorElement.textContent = message;
  return message === '';
}

function validateForm() {
  const validName = validateField(nameInput);
  const validEmail = validateField(emailInput);
  const validPhone = validateField(phoneInput);
  return validName && validEmail && validPhone && cart.length > 0;
}

function collectCustomerData() {
  return {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
  };
}

function openModal(modal) {
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal(modal) {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

function showCart() {
  openModal(cartModal);
}

function hideCart() {
  closeModal(cartModal);
}

function showSummary(orderData) {
  summaryMessage.textContent = `Thank you, ${orderData.customer.name}! Your purchase was successful.`;
  orderSummary.innerHTML = orderData.items
    .map(
      (item) => `
        <div class="order-row">
          <span>${item.name} × ${item.quantity}</span>
          <span>${currencySymbol}${(item.price * item.quantity).toLocaleString()}</span>
        </div>
      `
    )
    .join('');
  openModal(summaryModal);
}

function resetApp() {
  cart.length = 0;
  customerForm.reset();
  document.querySelectorAll('.error-message').forEach((el) => (el.textContent = ''));
  refreshCart();
}

function checkout() {
  const hasItems = cart.length > 0;
  if (!hasItems) {
    alert('Add at least one product to the cart before checkout.');
    return;
  }

  if (!validateForm()) {
    alert('Please fix the form errors before checkout.');
    return;
  }

  hideCart();
  const customer = collectCustomerData();
  const amount = computeTotal() * 100;

  if (!window.PaystackPop) {
    const orderData = { customer, items: [...cart] };
    showSummary(orderData);
    resetApp();
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: customer.email,
    amount,
    currency: PAYSTACK_CURRENCY,
    metadata: {
      custom_fields: [
        { display_name: 'Customer Name', variable_name: 'name', value: customer.name },
        { display_name: 'Phone Number', variable_name: 'phone', value: customer.phone },
      ],
    },
    callback(response) {
      const orderData = { customer, items: [...cart], reference: response.reference };
      showSummary(orderData);
      resetApp();
    },
    onClose() {
      // restore cart if checkout is closed without payment
    },
  });

  handler.openIframe();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-product-id]');
  if (!button) return;
  const id = button.dataset.productId;
  const exists = cart.some((item) => item.id === id);
  if (exists) {
    removeFromCart(id);
  } else {
    addToCart(id);
  }
});

cartToggle.addEventListener('click', showCart);
cartClose.addEventListener('click', hideCart);
continueShopping.addEventListener('click', hideCart);
checkoutButton.addEventListener('click', checkout);

cartModal.addEventListener('click', (event) => {
  if (event.target === cartModal) {
    hideCart();
  }
});

summaryModal.addEventListener('click', (event) => {
  if (event.target === summaryModal) {
    closeModal(summaryModal);
  }
});

cartItemsContainer.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove-id]');
  if (removeButton) {
    removeFromCart(removeButton.dataset.removeId);
    return;
  }
  const quantityButton = event.target.closest('[data-quantity-id]');
  if (quantityButton) {
    const id = quantityButton.dataset.quantityId;
    const delta = Number(quantityButton.dataset.delta);
    changeQuantity(id, delta);
  }
});

[nameInput, emailInput, phoneInput].forEach((input) => {
  input.addEventListener('blur', () => validateField(input));
});

summaryOk.addEventListener('click', () => {
  closeModal(summaryModal);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!cartModal.classList.contains('hidden')) hideCart();
    if (!summaryModal.classList.contains('hidden')) closeModal(summaryModal);
  }
});

renderProducts();
refreshCart();
