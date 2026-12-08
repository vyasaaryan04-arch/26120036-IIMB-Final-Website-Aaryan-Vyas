
const productCards = document.querySelectorAll(".product-card");

const products = Array.from(productCards).map(card => {
  const image = card.querySelector(".product-image");
  const name = card.querySelector(".product-name");
  const price = Number(card.dataset.price);

  const priceElement = card.querySelector(".product-price");
  priceElement.textContent = formatPrice(price);

  image.addEventListener("error", () => {
    image.hidden = true;
    const message = card.querySelector(".image-error");
    message.hidden = false;
  });

  return {
    id: card.dataset.id,
    category: card.dataset.category,
    image: image.getAttribute("src"),
    name: name.textContent.trim(),
    price: price
  };
});

const cart = loadCart();

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const checkoutButton = document.getElementById("checkoutButton");
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("uniqueCreationsCart")) || {};
    const validCart = {};

    Object.keys(savedCart).forEach(id => {
      const productExists = Array.from(productCards).some(card => card.dataset.id === id);
      const quantity = Number(savedCart[id]);

      if (productExists && Number.isInteger(quantity) && quantity > 0) {
        validCart[id] = quantity;
      }
    });

    return validCart;
  } catch (error) {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem("uniqueCreationsCart", JSON.stringify(cart));
  } catch (error) {
    return;
  }
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();

  const button = document.querySelector(`[data-add="${id}"]`);
  button.classList.add("added");
  button.textContent = "Added to bag";

  setTimeout(() => {
    button.classList.remove("added");
    button.textContent = "Add to bag";
  }, 900);
}

function changeQuantity(id, amount) {
  if (!cart[id]) return;

  cart[id] += amount;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const selectedProducts = products.filter(product => cart[product.id]);

  const itemCount = selectedProducts.reduce(
    (total, product) => total + cart[product.id], 0
  );

  const total = selectedProducts.reduce(
    (sum, product) => sum + product.price * cart[product.id], 0
  );

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = itemCount === 0;

  if (selectedProducts.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
    return;
  }

  cartItems.innerHTML = selectedProducts.map(product => `
    <div class="cart-item">
      <img class="cart-item-image" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
      <div class="cart-item-details">
        <div class="cart-item-top">
          <div>
            <h3 class="cart-item-name">${escapeHTML(product.name)}</h3>
            <p class="cart-item-category">${escapeHTML(product.category)}</p>
          </div>
          <span class="cart-item-price">${formatPrice(product.price * cart[product.id])}</span>
        </div>
        <div class="cart-item-controls">
          <button class="quantity-button" type="button" data-minus="${escapeHTML(product.id)}" aria-label="Decrease quantity">−</button>
          <span class="quantity-value">${cart[product.id]}</span>
          <button class="quantity-button" type="button" data-plus="${escapeHTML(product.id)}" aria-label="Increase quantity">+</button>
          <button class="remove-item" type="button" data-remove="${escapeHTML(product.id)}">Remove</button>
        </div>
      </div>
    </div>
  `).join("");
}

function openCart() {
  closeNavigation();
  cartOverlay.classList.add("is-open");
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartOverlay.classList.remove("is-open");
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
}

function closeNavigation() {
  navMenu.classList.remove("active");
  hamburger.classList.remove("active");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Open navigation");
}

function orderOnWhatsApp() {
  const selectedProducts = products.filter(product => cart[product.id]);
  if (selectedProducts.length === 0) return;

  let total = 0;

  const orderLines = selectedProducts.map(product => {
    const quantity = cart[product.id];
    const lineTotal = product.price * quantity;
    total += lineTotal;
    return `${product.name} x ${quantity} - ${formatPrice(lineTotal)}`;
  });

  const message = `Hello Unique Creations! I would like to place an order:\n\n${orderLines.join("\n")}\n\nTotal: ${formatPrice(total)}\n\nPlease confirm availability and delivery details.`;
  const whatsappURL = `https://wa.me/9324296882?text=${encodeURIComponent(message)}`;

  window.open(whatsappURL, "_blank", "noopener,noreferrer");
}

document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const minusButton = event.target.closest("[data-minus]");
  const plusButton = event.target.closest("[data-plus]");
  const removeButton = event.target.closest("[data-remove]");

  if (addButton) addToCart(addButton.dataset.add);
  if (minusButton) changeQuantity(minusButton.dataset.minus, -1);
  if (plusButton) changeQuantity(plusButton.dataset.plus, 1);
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("continueShopping").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", orderOnWhatsApp);

document.getElementById("clearCart").addEventListener("click", () => {
  Object.keys(cart).forEach(id => delete cart[id]);
  saveCart();
  renderCart();
});

cartOverlay.addEventListener("click", closeCart);

hamburger.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("active");
  hamburger.classList.toggle("active", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
  hamburger.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", closeNavigation);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeNavigation();
  }
});

renderCart();
