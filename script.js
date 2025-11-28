// Basic product data (you can edit/extend)
const products = [
  {
    id: 1,
    title: "Pastel Gradient Mug",
    category: "Home",
    icon: "☕",
    price: 499,
    oldPrice: 799,
    tag: "New",
  },
  {
    id: 2,
    title: "Soft LED Desk Lamp",
    category: "Workspace",
    icon: "💡",
    price: 1299,
    oldPrice: 1699,
    tag: "Trending",
  },
  {
    id: 3,
    title: "Mechanical Keyboard (Lavender)",
    category: "Workspace",
    icon: "⌨️",
    price: 3499,
    oldPrice: 3999,
    tag: "Bestseller",
  },
  {
    id: 4,
    title: "Minimal Wall Clock",
    category: "Home",
    icon: "🕒",
    price: 1599,
    oldPrice: 2199,
    tag: "Limited",
  },
  {
    id: 5,
    title: "Aesthetic Notebook Set",
    category: "Stationery",
    icon: "📓",
    price: 699,
    oldPrice: 999,
    tag: "New",
  },
  {
    id: 6,
    title: "Neon Accent Light",
    category: "Decor",
    icon: "✨",
    price: 1899,
    oldPrice: 2299,
    tag: "Hot",
  },
];

let filteredCategory = "All";
let cart = [];

// DOM elements
const productsGrid = document.getElementById("productsGrid");
const categoryChips = document.getElementById("categoryChips");
const cartDrawer = document.getElementById("cartDrawer");
const cartToggle = document.getElementById("cartToggle");
const closeCart = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckout = document.getElementById("closeCheckout");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutSuccess = document.getElementById("checkoutSuccess");
const placedOrderIdEl = document.getElementById("placedOrderId");
const closeSuccess = document.getElementById("closeSuccess");
const trackForm = document.getElementById("trackForm");
const trackerResult = document.getElementById("trackerResult");
const searchInput = document.getElementById("searchInput");
const heroCarousel = document.getElementById("heroCarousel");
const heroDots = document.getElementById("heroDots");
const yearEl = document.getElementById("year");

// Footer year
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

/* ---------------- HERO CAROUSEL ---------------- */

let currentSlide = 0;
const slides = heroCarousel.querySelectorAll(".hero-slide");
const dots = heroDots.querySelectorAll(".dot");

function setSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.toggle("active", i === index);
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
  currentSlide = index;
}

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const i = Number(dot.dataset.index);
    setSlide(i);
  });
});

// auto-rotate
setInterval(() => {
  const next = (currentSlide + 1) % slides.length;
  setSlide(next);
}, 4500);

/* ---------------- CATEGORIES ---------------- */

function buildCategoryChips() {
  const cats = Array.from(new Set(products.map((p) => p.category)));
  const all = ["All", ...cats];

  all.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "category-chip";
    if (cat === "All") btn.classList.add("active");
    btn.textContent = cat;

    const count = products.filter((p) => cat === "All" || p.category === cat).length;
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = count;
    btn.appendChild(badge);

    btn.addEventListener("click", () => {
      filteredCategory = cat;
      document
        .querySelectorAll(".category-chip")
        .forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      renderProducts();
    });

    categoryChips.appendChild(btn);
  });
}

/* ---------------- PRODUCTS ---------------- */

function matchesFilters(product) {
  const term = searchInput.value.trim().toLowerCase();
  let okCategory =
    filteredCategory === "All" || product.category === filteredCategory;

  let okSearch =
    term === "" ||
    product.title.toLowerCase().includes(term) ||
    product.category.toLowerCase().includes(term);

  return okCategory && okSearch;
}

function renderProducts() {
  productsGrid.innerHTML = "";

  const visibleProducts = products.filter(matchesFilters);

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <span class="product-tag">${product.tag}</span>
      <div class="product-image">
        <span>${product.icon}</span>
      </div>
      <div class="product-info">
        <h3 class="product-title">${product.title}</h3>
        <span class="product-category">${product.category}</span>
      </div>
      <div class="product-bottom">
        <div class="product-price">
          <span>₹${product.price}</span>
          <span class="old">₹${product.oldPrice}</span>
        </div>
        <button class="add-to-cart-btn" data-id="${product.id}">
          Add to cart
        </button>
      </div>
    `;

    productsGrid.appendChild(card);

    // reveal animation
    setTimeout(() => card.classList.add("visible"), 10);
  });

  // attach events
  document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      addToCart(id);
    });
  });
}

/* ---------------- CART LOGIC ---------------- */

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
  } else {
    renderCart();
  }
}

function renderCart() {
  cartItemsEl.innerHTML = "";

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="muted small">Your cart is empty.</p>`;
    cartTotalEl.textContent = "₹0";
    cartCountEl.textContent = "0";
    return;
  }

  let total = 0;
  let count = 0;

  cart.forEach((item) => {
    const li = document.createElement("div");
    li.className = "cart-item";

    const subtotal = item.price * item.qty;
    total += subtotal;
    count += item.qty;

    li.innerHTML = `
      <div>
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-meta">₹${item.price} × ${item.qty}</div>
      </div>
      <div class="cart-item-controls">
        <div>₹${subtotal}</div>
        <div class="qty-controls">
          <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
        </div>
        <button class="remove-btn" data-id="${item.id}">Remove</button>
      </div>
    `;

    cartItemsEl.appendChild(li);
  });

  cartTotalEl.textContent = `₹${total}`;
  cartCountEl.textContent = String(count);

  // attach qty & remove handlers
  cartItemsEl.querySelectorAll(".qty-btn").forEach((btn) => {
    const id = Number(btn.dataset.id);
    const delta = Number(btn.dataset.delta);
    btn.addEventListener("click", () => changeQty(id, delta));
  });
  cartItemsEl.querySelectorAll(".remove-btn").forEach((btn) => {
    const id = Number(btn.dataset.id);
    btn.addEventListener("click", () => removeFromCart(id));
  });
}

/* ---------------- CART VISIBILITY ---------------- */

function openCart() {
  cartDrawer.classList.add("open");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
}

cartToggle.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);

/* ---------------- CHECKOUT ---------------- */

function openCheckout() {
  if (cart.length === 0) {
    alert("Cart is empty.");
    return;
  }
  checkoutModal.classList.add("open");
  checkoutForm.classList.remove("hidden");
  checkoutSuccess.classList.add("hidden");
}

function closeCheckoutModal() {
  checkoutModal.classList.remove("open");
}

checkoutBtn.addEventListener("click", openCheckout);
closeCheckout.addEventListener("click", closeCheckoutModal);
closeSuccess.addEventListener("click", closeCheckoutModal);

// fake order creation
checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const city = document.getElementById("city").value.trim();
  const zip = document.getElementById("zip").value.trim();
  const payment = document.getElementById("payment").value;

  if (!name || !email || !address || !city || !zip || !payment) return;

  // generate fake order
  const id = `ORD-${Date.now()}`;
  const now = new Date();

  const order = {
    id,
    name,
    email,
    address,
    city,
    zip,
    payment,
    items: cart.map((c) => ({ id: c.id, title: c.title, qty: c.qty, price: c.price })),
    subtotal: cart.reduce((sum, c) => sum + c.price * c.qty, 0),
    createdAt: now.toISOString(),
    status: "Confirmed",
  };

  // save last order to localStorage
  localStorage.setItem("lastOrder", JSON.stringify(order));

  // show success
  placedOrderIdEl.textContent = id;
  checkoutForm.classList.add("hidden");
  checkoutSuccess.classList.remove("hidden");

  // clear cart
  cart = [];
  renderCart();
});

/* ---------------- ORDER TRACKER ---------------- */

const statusSteps = ["Confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

function buildStatusSteps(currentStatus) {
  const idx = statusSteps.indexOf(currentStatus);
  const today = new Date();
  return `
    <div class="status-steps">
      ${statusSteps
        .map((step, i) => {
          const active = i <= idx;
          const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
          const meta = `${date.getDate()}/${date.getMonth() + 1}`;
          return `
          <div class="status-step ${active ? "active" : ""}">
            <span class="label">${step}</span>
            <span class="meta">${meta}</span>
          </div>
        `;
        })
        .join("")}
    </div>
  `;
}

trackForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const enteredId = document.getElementById("trackId").value.trim();
  const lastOrderRaw = localStorage.getItem("lastOrder");
  if (!lastOrderRaw) {
    trackerResult.innerHTML =
      `<p>No order found in this browser. Place an order first (demo).</p>`;
    return;
  }

  const order = JSON.parse(lastOrderRaw);

  if (order.id !== enteredId) {
    trackerResult.innerHTML = `<p>No order found for ID <strong>${enteredId}</strong>.</p>`;
    return;
  }

  // simulate progress based on time since created
  const created = new Date(order.createdAt);
  const diffHrs = (Date.now() - created.getTime()) / (1000 * 60 * 60);
  let statusIndex = 0;
  if (diffHrs > 2) statusIndex = 1;
  if (diffHrs > 8) statusIndex = 2;
  if (diffHrs > 24) statusIndex = 3;
  if (diffHrs > 48) statusIndex = 4;

  const status = statusSteps[statusIndex];

  trackerResult.innerHTML = `
    <p><strong>Order ID:</strong> ${order.id}</p>
    <p><strong>Name:</strong> ${order.name}</p>
    <p><strong>Status:</strong> ${status}</p>
    <p><strong>Total:</strong> ₹${order.subtotal}</p>
    ${buildStatusSteps(status)}
  `;
});

/* ---------------- SEARCH ---------------- */

searchInput.addEventListener("input", renderProducts);

/* ---------------- THEME TOGGLE (LIGHT / DARK-ish) ---------------- */

const themeToggle = document.getElementById("themeToggle");
let lightMode = false;

themeToggle.addEventListener("click", () => {
  lightMode = !lightMode;
  document.body.classList.toggle("light-mode", lightMode);
});

/* Optional: tweak for light mode via CSS variables */
const lightStyles = `
  body.light-mode {
    background: radial-gradient(circle at top left, #e0f2fe, #f9fafb 40%, #e5e7eb 80%);
    color: #020617;
  }
  body.light-mode .glass-blur,
  body.light-mode .product-card,
  body.light-mode .tracker-result {
    background: rgba(255, 255, 255, 0.9);
    color: #020617;
    border-color: rgba(148, 163, 184, 0.3);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
  }
  body.light-mode .product-category,
  body.light-mode .tracker-hint,
  body.light-mode .muted {
    color: #6b7280;
  }
`;
const styleTag = document.createElement("style");
styleTag.innerHTML = lightStyles;
document.head.appendChild(styleTag);

/* ---------------- INITIALIZE ---------------- */

buildCategoryChips();
renderProducts();
renderCart();
setSlide(0);
