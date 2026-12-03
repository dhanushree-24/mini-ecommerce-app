"use strict";

/* ==========================================================================
   1. PRODUCT DATA ARRAY (Prices stored strictly as numbers)
   ========================================================================== */
const products = [
  {
    id: 101,
    name: "Dotted Hardcover Notebook",
    price: 149,
    category: "Stationery",
    image: "images/notebook.svg",
    imageText: "Illustration of a navy blue dotted hardcover notebook with bookmark ribbon",
    description: "160-page 100gsm dotted grid notebook with lay-flat binding."
  },
  {
    id: 102,
    name: "Precision Gel Pen Set (5 Pack)",
    price: 120,
    category: "Stationery",
    image: "images/pens.svg",
    imageText: "Illustration of five colorful 0.5mm precision gel pens",
    description: "Quick-dry 0.5mm fine-tip gel pens in 5 vibrant ink colors."
  },
  {
    id: 103,
    name: "Minimalist LED Desk Lamp",
    price: 699,
    category: "Desk Setup",
    image: "images/lamp.svg",
    imageText: "Illustration of an articulated matte desk lamp casting warm light",
    description: "Eye-care dimmable LED lamp with 3 color temperature modes."
  },
  {
    id: 104,
    name: "Aluminum Ergonomic Laptop Stand",
    price: 849,
    category: "Desk Setup",
    image: "images/stand.svg",
    imageText: "Illustration of a silver aluminum laptop riser stand holding a laptop",
    description: "Foldable ventilated aluminum stand for improved posture."
  },
  {
    id: 105,
    name: "Wireless Silent Mouse",
    price: 599,
    category: "Tech Gear",
    image: "images/mouse.svg",
    imageText: "Illustration of a sleek matte dark wireless optical mouse",
    description: "Dual-mode silent click mouse with 1600 DPI optical tracking."
  },
  {
    id: 106,
    name: "Braided USB-C Fast Cable (1.5m)",
    price: 249,
    category: "Tech Gear",
    image: "images/cable.svg",
    imageText: "Illustration of a coiled braided nylon USB-C charging cable",
    description: "60W Power Delivery durable nylon-braided data & charge cable."
  },
  {
    id: 107,
    name: "Wool Felt Desk Mat",
    price: 450,
    category: "Desk Setup",
    image: "images/deskmat.svg",
    imageText: "Illustration of a wide charcoal wool felt desk pad with keyboard outline",
    description: "Large 80x40cm anti-slip felt mat to anchor your keyboard and mouse."
  },
  {
    id: 108,
    name: "Insulated Matte Coffee Tumbler",
    price: 399,
    category: "Lifestyle",
    image: "images/tumbler.svg",
    imageText: "Illustration of a matte charcoal stainless steel insulated coffee tumbler",
    description: "Double-wall vacuum stainless tumbler keeping drinks hot for 6 hours."
  },
  {
    id: 109,
    name: "6-Port USB-C Hub Adapter",
    price: 1199,
    category: "Tech Gear",
    image: "images/usbhub.svg",
    imageText: "Illustration of a compact 6-port USB-C multi-adapter hub",
    description: "4K HDMI, 3x USB 3.0, SD card reader, and 100W PD pass-through."
  },
  {
    id: 110,
    name: "Sticky Note & Tab Organizer Kit",
    price: 95,
    category: "Stationery",
    image: "images/stickynotes.svg",
    imageText: "Illustration of pastel sticky notes and color-coded page tabs",
    description: "300-sheet color-coded sticky pads and index flags for study & sprints."
  }
];

/* ==========================================================================
   2. STATE & LOCALSTORAGE PERSISTENCE
   ========================================================================== */
const STORAGE_KEY = "cart";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 40;
const DISCOUNT_THRESHOLD = 1500;
const DISCOUNT_RATE = 0.10;

let cart = loadCart();
let activeCategory = "All";
let searchQuery = "";
let sortBy = "featured";
let toastTimeout = null;

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const validCart = {};
    Object.keys(parsed).forEach((id) => {
      const productExists = products.some((p) => p.id === Number(id));
      const qty = Number(parsed[id]);
      if (productExists && Number.isInteger(qty) && qty > 0) {
        validCart[id] = qty;
      }
    });
    return validCart;
  } catch {
    return {};
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  render();
}

/* ==========================================================================
   3. FORMATTING & CART BUSINESS LOGIC (Using Product ID & Array.reduce)
   ========================================================================== */
function formatINR(amount) {
  return Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

function findProductById(id) {
  return products.find((item) => item.id === Number(id));
}

function addToCart(id) {
  const product = findProductById(id);
  if (!product) return;

  const key = String(product.id);
  cart[key] = (cart[key] || 0) + 1;
  save();
  showToast(`Added "${product.name}" to cart`);
}

function changeQuantity(id, delta) {
  const product = findProductById(id);
  if (!product) return;

  const key = String(product.id);
  const nextQty = (cart[key] || 0) + delta;

  if (nextQty <= 0) {
    delete cart[key];
    showToast(`Removed "${product.name}" from cart`);
  } else {
    cart[key] = nextQty;
  }
  save();
}

function removeItem(id) {
  const product = findProductById(id);
  const key = String(Number(id));

  if (cart[key]) {
    delete cart[key];
    save();
    if (product) {
      showToast(`Removed "${product.name}" from cart`);
    }
  }
}

function clearCart(notify = true) {
  cart = {};
  save();
  if (notify) {
    showToast("Shopping cart cleared");
  }
}

function totals() {
  const cartIds = Object.keys(cart);

  const itemCount = cartIds.reduce((count, id) => {
    return count + cart[id];
  }, 0);

  const subtotal = cartIds.reduce((sum, id) => {
    const product = findProductById(id);
    if (!product) return sum;
    return sum + product.price * cart[id];
  }, 0);

  const discount = subtotal >= DISCOUNT_THRESHOLD
    ? Math.round(subtotal * DISCOUNT_RATE)
    : 0;

  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD
    ? DELIVERY_FEE
    : 0;

  const total = subtotal - discount + delivery;

  return {
    itemCount,
    subtotal,
    discount,
    delivery,
    total
  };
}

/* ==========================================================================
   4. DOM REFERENCES
   ========================================================================== */
const categoryFiltersEl = document.getElementById("category-filters");
const searchInputEl = document.getElementById("search-input");
const sortSelectEl = document.getElementById("sort-select");
const productGridEl = document.getElementById("product-grid");
const catalogCountEl = document.getElementById("catalog-count");
const noResultsEl = document.getElementById("no-results");
const resetFiltersBtn = document.getElementById("reset-filters-btn");

const headerCartCountEl = document.getElementById("header-cart-count");
const headerCartTotalEl = document.getElementById("header-cart-total");

const emptyCartEl = document.getElementById("empty-cart");
const cartContentEl = document.getElementById("cart-content");
const clearCartBtn = document.getElementById("clear-cart-btn");
const cartTbodyEl = document.getElementById("cart-tbody");

const deliveryHintEl = document.getElementById("delivery-hint");
const summaryItemCountEl = document.getElementById("summary-item-count");
const summarySubtotalEl = document.getElementById("summary-subtotal");
const discountRowEl = document.getElementById("discount-row");
const summaryDiscountEl = document.getElementById("summary-discount");
const summaryDeliveryEl = document.getElementById("summary-delivery");
const totalEl = document.getElementById("total");
const checkoutBtn = document.getElementById("checkout-btn");

const checkoutDialog = document.getElementById("checkout-dialog");
const closeDialogX = document.getElementById("close-dialog-x");
const dialogReviewView = document.getElementById("dialog-review-view");
const dialogSuccessView = document.getElementById("dialog-success-view");
const dialogItemsListEl = document.getElementById("dialog-items-list");
const dialogItemCountEl = document.getElementById("dialog-item-count");
const dialogSubtotalEl = document.getElementById("dialog-subtotal");
const dialogDiscountRowEl = document.getElementById("dialog-discount-row");
const dialogDiscountEl = document.getElementById("dialog-discount");
const dialogDeliveryEl = document.getElementById("dialog-delivery");
const dialogGrandTotalEl = document.getElementById("dialog-grand-total");
const cancelCheckoutBtn = document.getElementById("cancel-checkout-btn");
const confirmDemoOrderBtn = document.getElementById("confirm-demo-order-btn");
const doneCheckoutBtn = document.getElementById("done-checkout-btn");
const demoOrderIdEl = document.getElementById("demo-order-id");

const toastEl = document.getElementById("toast");

/* ==========================================================================
   5. RENDERING FUNCTIONS
   ========================================================================== */
function renderCategoryFilters() {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  categoryFiltersEl.innerHTML = categories
    .map((category) => {
      const isActive = category === activeCategory ? "active" : "";
      return `
        <button
          type="button"
          class="filter-btn ${isActive}"
          data-category="${escapeHtml(category)}"
          aria-pressed="${category === activeCategory}"
        >
          ${escapeHtml(category)}
        </button>
      `;
    })
    .join("");
}

function getFilteredProducts() {
  const query = searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sortBy === "price-asc") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (sortBy === "price-desc") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  if (sortBy === "name-asc") {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }
  return filtered;
}

function renderCatalog() {
  const visibleProducts = getFilteredProducts();
  catalogCountEl.textContent = `Showing ${visibleProducts.length} of ${products.length} products`;

  if (visibleProducts.length === 0) {
    productGridEl.innerHTML = "";
    noResultsEl.classList.remove("hidden");
    return;
  }

  noResultsEl.classList.add("hidden");

  productGridEl.innerHTML = visibleProducts
    .map((product) => {
      const qtyInCart = cart[String(product.id)] || 0;
      const inCartBadge = qtyInCart > 0
        ? `<span class="in-cart-tag">In Cart: ${qtyInCart}</span>`
        : "";

      return `
        <article class="product-card">
          <div class="product-media">
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.imageText)}"
              loading="lazy"
            >
            <span class="category-chip">${escapeHtml(product.category)}</span>
          </div>
          <div class="product-body">
            ${inCartBadge}
            <h3 class="product-title">${escapeHtml(product.name)}</h3>
            <p class="product-desc">${escapeHtml(product.description)}</p>
            <div class="product-footer">
              <span class="product-price">${formatINR(product.price)}</span>
              <button
                type="button"
                class="btn btn-primary add-to-cart-btn"
                data-id="${product.id}"
                aria-label="Add ${escapeHtml(product.name)} to cart"
              >
                + Add to Cart
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderCart() {
  const t = totals();
  const cartIds = Object.keys(cart);

  // Update header badge & live total
  headerCartCountEl.textContent = String(t.itemCount);
  headerCartTotalEl.textContent = formatINR(t.total);

  if (cartIds.length === 0) {
    emptyCartEl.classList.remove("hidden");
    cartContentEl.classList.add("hidden");
    clearCartBtn.classList.add("hidden");
    totalEl.textContent = formatINR(0);
    return;
  }

  emptyCartEl.classList.add("hidden");
  cartContentEl.classList.remove("hidden");
  clearCartBtn.classList.remove("hidden");

  cartTbodyEl.innerHTML = cartIds
    .map((id) => {
      const product = findProductById(id);
      if (!product) return "";
      const qty = cart[id];
      const lineTotal = product.price * qty;

      return `
        <tr>
          <td data-label="Product">
            <div class="cart-product-cell">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageText)}" class="cart-thumb">
              <div>
                <div class="cart-product-name">${escapeHtml(product.name)}</div>
                <div class="cart-product-cat">${escapeHtml(product.category)}</div>
              </div>
            </div>
          </td>
          <td data-label="Price">${formatINR(product.price)}</td>
          <td data-label="Quantity">
            <div class="qty-control" role="group" aria-label="Quantity for ${escapeHtml(product.name)}">
              <button
                type="button"
                class="qty-btn"
                data-action="decrease"
                data-id="${product.id}"
                aria-label="Decrease quantity of ${escapeHtml(product.name)}"
              >&minus;</button>
              <span class="qty-value" aria-live="polite">${qty}</span>
              <button
                type="button"
                class="qty-btn"
                data-action="increase"
                data-id="${product.id}"
                aria-label="Increase quantity of ${escapeHtml(product.name)}"
              >+</button>
            </div>
          </td>
          <td data-label="Line Total" class="line-total">${formatINR(lineTotal)}</td>
          <td data-label="Remove">
            <button
              type="button"
              class="remove-btn"
              data-action="remove"
              data-id="${product.id}"
              aria-label="Remove ${escapeHtml(product.name)} from cart"
            >
              Remove
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  // Update delivery threshold hint
  if (t.subtotal < FREE_DELIVERY_THRESHOLD) {
    const remaining = FREE_DELIVERY_THRESHOLD - t.subtotal;
    deliveryHintEl.classList.remove("unlocked");
    deliveryHintEl.innerHTML = `Add <strong>${formatINR(remaining)}</strong> more to unlock <strong>FREE Delivery</strong>!`;
  } else {
    deliveryHintEl.classList.add("unlocked");
    deliveryHintEl.innerHTML = `You've unlocked <strong>FREE Delivery</strong> on this order!`;
  }

  // Update order summary values
  summaryItemCountEl.textContent = String(t.itemCount);
  summarySubtotalEl.textContent = formatINR(t.subtotal);

  if (t.discount > 0) {
    discountRowEl.classList.remove("hidden");
    summaryDiscountEl.textContent = `-${formatINR(t.discount)}`;
  } else {
    discountRowEl.classList.add("hidden");
  }

  summaryDeliveryEl.textContent = t.delivery === 0 ? "FREE" : formatINR(t.delivery);
  totalEl.textContent = formatINR(t.total);
}

function render() {
  renderCategoryFilters();
  renderCatalog();
  renderCart();
}

/* ==========================================================================
   6. MODAL CHECKOUT PREVIEW (<dialog>)
   ========================================================================== */
function openCheckoutPreview() {
  const cartIds = Object.keys(cart);
  if (cartIds.length === 0) return;

  const t = totals();

  dialogItemsListEl.innerHTML = cartIds
    .map((id) => {
      const product = findProductById(id);
      if (!product) return "";
      const qty = cart[id];
      return `
        <li>
          <span><strong>${qty}&times;</strong> ${escapeHtml(product.name)}</span>
          <strong>${formatINR(product.price * qty)}</strong>
        </li>
      `;
    })
    .join("");

  dialogItemCountEl.textContent = String(t.itemCount);
  dialogSubtotalEl.textContent = formatINR(t.subtotal);

  if (t.discount > 0) {
    dialogDiscountRowEl.classList.remove("hidden");
    dialogDiscountEl.textContent = `-${formatINR(t.discount)}`;
  } else {
    dialogDiscountRowEl.classList.add("hidden");
  }

  dialogDeliveryEl.textContent = t.delivery === 0 ? "FREE" : formatINR(t.delivery);
  dialogGrandTotalEl.textContent = formatINR(t.total);

  dialogReviewView.classList.remove("hidden");
  dialogSuccessView.classList.add("hidden");

  if (typeof checkoutDialog.showModal === "function") {
    checkoutDialog.showModal();
  } else {
    checkoutDialog.setAttribute("open", "");
  }
}

function closeCheckoutPreview() {
  if (typeof checkoutDialog.close === "function") {
    checkoutDialog.close();
  } else {
    checkoutDialog.removeAttribute("open");
  }
}

function confirmDemoOrder() {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  demoOrderIdEl.textContent = `#DC-${randomCode}`;
  clearCart(false);
  dialogReviewView.classList.add("hidden");
  dialogSuccessView.classList.remove("hidden");
}

/* ==========================================================================
   7. UTILITIES & EVENT LISTENERS
   ========================================================================== */
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

// Category filter clicks
categoryFiltersEl.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;
  activeCategory = btn.dataset.category;
  render();
});

// Search & Sort events
searchInputEl.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderCatalog();
});

sortSelectEl.addEventListener("change", (event) => {
  sortBy = event.target.value;
  renderCatalog();
});

resetFiltersBtn.addEventListener("click", () => {
  activeCategory = "All";
  searchQuery = "";
  sortBy = "featured";
  searchInputEl.value = "";
  sortSelectEl.value = "featured";
  render();
});

// Event delegation for Add to Cart buttons
productGridEl.addEventListener("click", (event) => {
  const btn = event.target.closest(".add-to-cart-btn");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

// Event delegation for Cart Table controls (+, -, Remove)
cartTbodyEl.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "increase") {
    changeQuantity(id, 1);
  } else if (action === "decrease") {
    changeQuantity(id, -1);
  } else if (action === "remove") {
    removeItem(id);
  }
});

// Cart actions
clearCartBtn.addEventListener("click", () => clearCart(true));
checkoutBtn.addEventListener("click", openCheckoutPreview);

// Dialog actions
closeDialogX.addEventListener("click", closeCheckoutPreview);
cancelCheckoutBtn.addEventListener("click", closeCheckoutPreview);
doneCheckoutBtn.addEventListener("click", closeCheckoutPreview);
confirmDemoOrderBtn.addEventListener("click", confirmDemoOrder);

// Close dialog when clicking outside on the backdrop
checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) {
    closeCheckoutPreview();
  }
});

// Initial Render on page load
render();
