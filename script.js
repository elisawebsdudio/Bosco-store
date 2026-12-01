
const products = [
  {id: 1, name: "Rice 1kg", price: 1800,
   image: "https://placehold.co/300x200?text=Rice"},

  {id: 2, name: "Sugar 1kg", price: 1500,
   image: "https://placehold.co/300x200?text=Sugar"},

  {id: 3, name: "Cooking Oil 1L", price: 3000,
   image: "https://placehold.co/300x200?text=Oil"},

  {id: 4, name: "Wheat Flour 1kg", price: 1200,
   image: "https://placehold.co/300x200?text=Flour"}
];

let cart = [];

function displayProducts(list = products) {
  const container = document.getElementById("products");

  container.innerHTML = list.map(product => `
    <div class="product">
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p class="price">${product.price.toLocaleString()} RWF</p>
      <button onclick="addToCart(${product.id})">
        Add to Cart
      </button>
    </div>
  `).join("");
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(p => p.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({...product, quantity: 1});
  }

  updateCart();
}

function updateCart() {
  const container = document.getElementById("cart-items");

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      ${item.name} × ${item.quantity}
      = ${(item.price * item.quantity).toLocaleString()} RWF
      <button onclick="removeItem(${item.id})">Remove</button>
    </div>
  `).join("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("total").textContent =
    total.toLocaleString();

  document.getElementById("cart-count").textContent =
    cart.reduce((sum, item) => sum + item.quantity, 0);
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function searchProducts() {
  const query = document.getElementById("search")
    .value.toLowerCase();

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query)
  );

  displayProducts(filtered);
}

function showCart() {
  document.getElementById("cart-section")
    .scrollIntoView({behavior: "smooth"});
}

function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  document.getElementById("checkout-section").style.display = "block";

  document.getElementById("checkout-total").textContent =
    cart.reduce((sum, item) =>
      sum + item.price * item.quantity, 0
    ).toLocaleString();

  document.getElementById("checkout-section")
    .scrollIntoView({behavior: "smooth"});
}

document.getElementById("order-form")
  .addEventListener("submit", function(e) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const order = {
      reference: "BS-" + Date.now(),
      customer: document.getElementById("customer-name").value,
      phone: document.getElementById("customer-phone").value,
      address: document.getElementById("customer-address").value,
      note: document.getElementById("customer-note").value,
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      total: cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
      ),
      status: "Pending"
    };

    const orders = JSON.parse(
      localStorage.getItem("boscoOrders") || "[]"
    );

    orders.push(order);

    localStorage.setItem("boscoOrders", JSON.stringify(orders));

    document.getElementById("order-reference").textContent =
      order.reference;

    document.getElementById("checkout-section").style.display = "none";
    document.getElementById("cart-section").style.display = "none";
    document.getElementById("success-section").style.display = "block";

    cart = [];
    updateCart();
    document.getElementById("order-form").reset();
  });

displayProducts();
updateCart();
