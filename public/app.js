const productGrid = document.getElementById("productGrid");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const checkoutModal = document.getElementById("checkoutModal");
let products = [];
let cart = JSON.parse(localStorage.getItem("freshmart-cart") || "[]");
let activeCategory = "All";
let toastTimer;

const money = value => `৳${Number(value).toFixed(2)}`;
function notify(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function saveCart() {
  localStorage.setItem("freshmart-cart", JSON.stringify(cart));
  renderCart();
}
async function loadCategories() {
  try {
    const response = await fetch("/api/categories");
    const categories = await response.json();
    categoryList.innerHTML = `<button class="category active" data-category="All">All items</button>` +
      categories.map(c => `<button class="category" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  } catch { notify("Could not load categories."); }
}
async function loadProducts() {
  productGrid.innerHTML = '<div class="loading">Loading fresh products...</div>';
  const params = new URLSearchParams();
  if (activeCategory !== "All") params.set("category", activeCategory);
  if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
  try {
    const response = await fetch(`/api/products?${params}`);
    if (!response.ok) throw new Error("Product request failed");
    products = await response.json();
    renderProducts();
  } catch {
    productGrid.innerHTML = '<div class="empty-state">Could not connect to the store. Check that the server and database are running.</div>';
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}
function renderProducts() {
  if (!products.length) {
    productGrid.innerHTML = '<div class="empty-state">No products found. Try another search.</div>';
    return;
  }
  productGrid.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-image"><img src="${escapeHtml(p.image_url || "")}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='https://placehold.co/600x400?text=FreshMart'"><span class="product-category">${escapeHtml(p.category)}</span></div>
      <div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description || "Fresh quality, selected for you.")}</p>
        <div class="product-meta"><span class="price">${money(p.price)} <small>/ ${escapeHtml(p.unit)}</small></span><button class="add-button" data-add="${p.id}">+ Add</button></div>
      </div>
    </article>`).join("");
}
function addToCart(id) {
  const product = products.find(p => Number(p.id) === Number(id));
  if (!product) return;
  const found = cart.find(item => Number(item.productId) === Number(id));
  if (found) found.quantity += 1;
  else cart.push({ productId: Number(id), quantity: 1, name: product.name, price: Number(product.price), image_url: product.image_url, unit: product.unit });
  saveCart();
  notify(`${product.name} added to basket.`);
}
function cartTotal() { return cart.reduce((sum, item) => sum + item.price * item.quantity, 0); }
function renderCart() {
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  const target = document.getElementById("cartItems");
  if (!cart.length) {
    target.innerHTML = '<p class="empty-cart">Your basket is empty.</p>';
    document.getElementById("checkoutButton").disabled = true;
    return;
  }
  document.getElementById("checkoutButton").disabled = false;
  target.innerHTML = cart.map(item => `
    <div class="cart-row"><img src="${escapeHtml(item.image_url || "")}" alt="${escapeHtml(item.name)}" onerror="this.src='https://placehold.co/100x100?text=Item'">
      <div><b>${escapeHtml(item.name)}</b><small>${money(item.price)} / ${escapeHtml(item.unit || "unit")}</small>
        <div class="quantity"><button data-change="${item.productId}" data-delta="-1">−</button><span>${item.quantity}</span><button data-change="${item.productId}" data-delta="1">+</button></div>
      </div><button class="remove" data-remove="${item.productId}">Remove</button>
    </div>`).join("");
}
function openCart() { cartDrawer.classList.add("open"); overlay.classList.add("show"); }
function closeCart() { cartDrawer.classList.remove("open"); overlay.classList.remove("show"); }
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
categoryList.addEventListener("click", e => {
  const button = e.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  categoryList.querySelectorAll(".category").forEach(el => el.classList.toggle("active", el === button));
  loadProducts();
});
let searchTimer;
searchInput.addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadProducts, 250); });
productGrid.addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
document.getElementById("cartItems").addEventListener("click", e => {
  const change = e.target.closest("[data-change]");
  const remove = e.target.closest("[data-remove]");
  if (change) {
    const item = cart.find(i => i.productId === Number(change.dataset.change));
    if (item) item.quantity += Number(change.dataset.delta);
    cart = cart.filter(i => i.quantity > 0);
    saveCart();
  }
  if (remove) {
    cart = cart.filter(i => i.productId !== Number(remove.dataset.remove));
    saveCart();
  }
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) return;
  closeCart();
  checkoutModal.classList.add("show");
});
document.getElementById("closeCheckout").addEventListener("click", () => checkoutModal.classList.remove("show"));
checkoutModal.addEventListener("click", e => { if (e.target === checkoutModal) checkoutModal.classList.remove("show"); });
document.getElementById("checkoutForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Placing order...";
  const customer = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items: cart.map(item => ({ productId: item.productId, quantity: item.quantity })) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Order could not be placed.");
    cart = [];
    saveCart();
    form.reset();
    checkoutModal.classList.remove("show");
    notify(`Order #${result.orderId} placed successfully!`);
    await loadProducts();
  } catch (error) { notify(error.message); }
  finally { submit.disabled = false; submit.textContent = "Place order securely →"; }
});

loadCategories();
loadProducts();
renderCart();
