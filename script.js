// ================== JAVASCRIPT BÁSICO Y ESTRUCTURAS ==================

// Clase base Product (uso de clases, objetos, métodos)
class Product {
  constructor(id, name, price, category, hasDiscount = false) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.category = category;
    this.hasDiscount = hasDiscount;
  }

  getPrice() {
    return this.price;
  }
}

// Subclase con polimorfismo: sobrescribe getPrice()
class DiscountedProduct extends Product {
  constructor(id, name, price, category, discount) {
    super(id, name, price, category, true);
    this.discount = discount; // 0.10 = 10%
  }

  getPrice() {
    // Polimorfismo: mismo método, comportamiento diferente
    return this.price * (1 - this.discount);
  }
}

// Array de productos (estructura de datos)
const inventory = [
  new Product(1, "Mouse inalámbrico", 59.9, "Accesorios"),
  new Product(2, "Teclado mecánico", 179.9, "Accesorios"),
  new DiscountedProduct(3, "Audífonos Bluetooth", 199.9, "Audio", 0.1),
  new Product(4, "Monitor 24\" Full HD", 599.9, "Monitores"),
  new DiscountedProduct(5, "Laptop básica 14\"", 1899.9, "Computadoras", 0.15),
  new Product(6, "Webcam HD", 129.9, "Accesorios"),
];

// Carrito usando Map (clave: id, valor: objeto con producto y cantidad)
const cart = new Map();

// ================== FUNCIONES PRINCIPALES ==================

// Función normal para renderizar productos (DOM + estructuras de control)
function renderProducts(products) {
  const container = document.getElementById("products-container");
  container.innerHTML = "";

  if (products.length === 0) {
    container.textContent = "No se encontraron productos.";
    return;
  }

  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = "Categoría: " + product.category;

    const price = document.createElement("p");
    price.className = "price";

    // Uso de operador ternario y método polimórfico getPrice()
    const basePrice = product.price.toFixed(2);
    const finalPrice = product.getPrice().toFixed(2);

    if (product.hasDiscount) {
      price.innerHTML = `Precio: <del>S/ ${basePrice}</del> S/ ${finalPrice}`;
    } else {
      price.textContent = `Precio: S/ ${finalPrice}`;
    }

    const btn = document.createElement("button");
    btn.className = "btn";
    btn.textContent = "Agregar al carrito";
    btn.dataset.id = product.id; // atributo de datos

    card.appendChild(title);
    card.appendChild(category);
    card.appendChild(price);
    card.appendChild(btn);

    container.appendChild(card);
  }
}

// Función flecha para buscar un producto por ID (arrow function)
const findProductById = (id) => inventory.find((p) => p.id === id);

// Sumar el total del carrito con RECURSIÓN (función recursiva)
function recursiveTotal(items, index = 0) {
  if (index >= items.length) return 0; // caso base

  const { product, quantity } = items[index];
  const current = product.getPrice() * quantity;
  return current + recursiveTotal(items, index + 1); // llamada recursiva
}

// Calcula envío según tipo usando switch (estructura de control)
function calculateShipping(type) {
  let cost;
  switch (type) {
    case "express":
      cost = 25;
      break;
    case "pickup":
      cost = 0;
      break;
    case "standard":
    default:
      cost = 10;
      break;
  }
  return cost;
}

// Actualizar la vista del carrito
function renderCart() {
  const cartList = document.getElementById("cart-items");
  cartList.innerHTML = "";

  // Convertir Map a array para usar en recursiveTotal
  const cartArray = Array.from(cart.values());

  for (const { product, quantity } of cartArray) {
    const li = document.createElement("li");
    li.className = "cart-item";

    const text = document.createElement("span");
    text.textContent = `${product.name} x${quantity} - S/ ${(
      product.getPrice() * quantity
    ).toFixed(2)}`;

    const btnAdd = document.createElement("button");
    btnAdd.textContent = "+";
    btnAdd.className = "btn";
    btnAdd.dataset.action = "add";
    btnAdd.dataset.id = product.id;

    const btnRemove = document.createElement("button");
    btnRemove.textContent = "-";
    btnRemove.className = "btn btn-secondary";
    btnRemove.dataset.action = "remove";
    btnRemove.dataset.id = product.id;

    li.appendChild(text);
    li.appendChild(btnAdd);
    li.appendChild(btnRemove);
    cartList.appendChild(li);
  }

  const subtotal = recursiveTotal(cartArray); // uso de función recursiva

  const shippingType = document.getElementById("shipping").value;
  const shipping = cart.size === 0 ? 0 : calculateShipping(shippingType);

  const total = subtotal + shipping;

  document.getElementById("cart-subtotal").textContent = subtotal.toFixed(2);
  document.getElementById("cart-shipping").textContent = shipping.toFixed(2);
  document.getElementById("cart-total").textContent = total.toFixed(2);
}

// Agregar producto al carrito
function addToCart(productId) {
  const product = findProductById(productId);
  if (!product) return;

  // Si ya existe, aumenta la cantidad
  if (cart.has(productId)) {
    const item = cart.get(productId);
    item.quantity++;
    cart.set(productId, item);
  } else {
    cart.set(productId, { product, quantity: 1 });
  }

  renderCart();
}

// Quitar producto del carrito
function removeFromCart(productId) {
  if (!cart.has(productId)) return;

  const item = cart.get(productId);
  if (item.quantity > 1) {
    item.quantity--;
    cart.set(productId, item);
  } else {
    cart.delete(productId);
  }

  renderCart();
}

// ================== MANEJO DE EVENTOS ==================

document.addEventListener("DOMContentLoaded", () => {
  // Evento de carga (load/DOMContentLoaded)
  renderProducts(inventory);
  renderCart();
  initPromoTimer();
});

// Evento para botones "Agregar al carrito" (delegación de eventos)
document.getElementById("products-container").addEventListener("click", (e) => {
  if (e.target.matches("button")) {
    const id = Number(e.target.dataset.id);
    addToCart(id);
  }
});

// Evento para incrementar/disminuir desde el carrito
document.getElementById("cart-items").addEventListener("click", (e) => {
  const id = Number(e.target.dataset.id);
  if (e.target.dataset.action === "add") {
    addToCart(id);
  } else if (e.target.dataset.action === "remove") {
    removeFromCart(id);
  }
});

// Botón vaciar carrito
document.getElementById("clear-cart-btn").addEventListener("click", () => {
  cart.clear();
  renderCart();
});

// Evento de teclado en el buscador (keyup)
document.getElementById("search-input").addEventListener("keyup", (e) => {
  const text = e.target.value.toLowerCase();
  const filtered = inventory.filter((p) =>
    p.name.toLowerCase().includes(text)
  );
  renderProducts(filtered);
});

// Eventos de foco (focus/blur) en el formulario
const focusableInputs = ["name", "email", "shipping"];
focusableInputs.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("focus", () => {
    el.classList.add("input-focus");
  });
  el.addEventListener("blur", () => {
    el.classList.remove("input-focus");
  });
});

// Evento de envío de formulario
document
  .getElementById("checkout-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("order-message");

    if (cart.size === 0) {
      message.textContent = "El carrito está vacío. Agrega productos antes de comprar.";
      message.style.color = "red";
      return;
    }

    if (!name || !email) {
      message.textContent = "Completa tus datos para continuar con la compra.";
      message.style.color = "red";
      return;
    }

    message.textContent =
      "Gracias " +
      name +
      ", hemos recibido tu pedido. Te enviaremos un correo a " +
      email +
      ".";
    message.style.color = "green";
  });

// Evento de desplazamiento (scroll) para mostrar botón "ir arriba"
window.addEventListener("scroll", () => {
  const header = document.querySelector(".header");
  const btnTop = document.getElementById("back-to-top");

  if (window.scrollY > 50) {
    header.classList.add("scrolled");
    btnTop.classList.add("show");
  } else {
    header.classList.remove("scrolled");
    btnTop.classList.remove("show");
  }
});

// Evento click del botón "ir arriba"
document.getElementById("back-to-top").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ================== TEMPORIZADORES (setInterval / setTimeout) ==================

// Contador simple de oferta usando setInterval (función creciente)
function initPromoTimer() {
  let seconds = 60; // oferta de 60 segundos
  const timerElement = document.getElementById("promo-timer");

  const intervalId = setInterval(() => {
    // función anónima + operador de decremento
    timerElement.textContent = ` | Termina en ${seconds}s`;
    seconds--;

    if (seconds < 0) {
      clearInterval(intervalId);
      timerElement.textContent = " | Oferta finalizada";
    }
  }, 1000);

  // Mensaje que desaparece después de un tiempo (setTimeout)
  setTimeout(() => {
    const promo = document.getElementById("promo");
    promo.style.opacity = "0";
    promo.style.transition = "opacity 0.5s";
  }, 65000);
}
