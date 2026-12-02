
const itemsContainer = document.getElementById("itemsContainer");
const addItemBtn = document.getElementById("addItemBtn");
const grandTotal = document.getElementById("grandTotal");
const approveBtn = document.getElementById("approveBtn");
const receiptSection = document.getElementById("receiptSection");
const receiptContent = document.getElementById("receiptContent");
const sendSmsBtn = document.getElementById("sendSmsBtn");

let orderItems = [];
let approvedOrder = null;
let smsMessage = "";

function money(amount) {
  return Number(amount).toLocaleString("en-US") + " RWF";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function addItem() {
  const id = Date.now() + Math.random();

  orderItems.push({
    id,
    name: "",
    quantity: 1,
    unit: "Sack",
    price: 0
  });

  displayItems();
}

function displayItems() {
  itemsContainer.innerHTML = "";

  orderItems.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "item-card";

    card.innerHTML = `
      <h3>Item ${index + 1}</h3>

      <label>Product Name</label>
      <input type="text" class="product-name"
        placeholder="e.g. Rice">

      <label>Quantity</label>
      <input type="number" class="product-quantity"
        min="1" step="1" value="${item.quantity}">

      <label>Selling Unit</label>
      <select class="product-unit">
        <option>Sack</option>
        <option>Bag</option>
        <option>Carton</option>
        <option>Box</option>
        <option>Bottle</option>
        <option>Piece</option>
        <option>Packet</option>
        <option>Container</option>
        <option>Other</option>
      </select>

      <label>Price per Unit (RWF)</label>
      <input type="number" class="product-price"
        min="0" step="1" value="${item.price}">

      <p class="item-subtotal">Subtotal: 0 RWF</p>

      <button class="delete-item-btn" type="button">
        Remove Item
      </button>
    `;

    const nameInput = card.querySelector(".product-name");
    const quantityInput = card.querySelector(".product-quantity");
    const unitInput = card.querySelector(".product-unit");
    const priceInput = card.querySelector(".product-price");
    const subtotalText = card.querySelector(".item-subtotal");

    nameInput.value = item.name;
    unitInput.value = item.unit;

    function updateItem() {
      item.name = nameInput.value;
      item.quantity = Number(quantityInput.value);
      item.unit = unitInput.value;
      item.price = Number(priceInput.value);

      const subtotal =
        item.quantity * item.price;

      subtotalText.textContent =
        "Subtotal: " + money(subtotal);

      calculateTotal();
    }

    nameInput.addEventListener("input", updateItem);
    quantityInput.addEventListener("input", updateItem);
    unitInput.addEventListener("change", updateItem);
    priceInput.addEventListener("input", updateItem);

    card.querySelector(".delete-item-btn")
      .addEventListener("click", () => {
        orderItems = orderItems.filter(
          current => current.id !== item.id
        );
        displayItems();
        calculateTotal();
      });

    itemsContainer.appendChild(card);
    updateItem();
  });
}

function calculateTotal() {
  const total = orderItems.reduce((sum, item) => {
    return sum + (item.quantity * item.price);
  }, 0);

  grandTotal.textContent = money(total);
  return total;
}

function getSavedOrders() {
  try {
    return JSON.parse(
      localStorage.getItem("boscoOrderHistory") || "[]"
    );
  } catch {
    return [];
  }
}

function saveOrder(order) {
  const orders = getSavedOrders();
  orders.unshift(order);

  localStorage.setItem(
    "boscoOrderHistory",
    JSON.stringify(orders)
  );
}

approveBtn.addEventListener("click", () => {
  const customer = document.getElementById("customerName")
    .value.trim();

  const phone = document.getElementById("customerPhone")
    .value.trim();

  if (!customer || !phone) {
    alert("Please enter the customer's name and phone number.");
    return;
  }

  if (orderItems.length === 0) {
    alert("Please add at least one item.");
    return;
  }

  for (const item of orderItems) {
    if (!item.name.trim() || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || !Number.isFinite(item.price) ||
        item.price < 0) {
      alert("Please check all product names, quantities and prices.");
      return;
    }
  }

  const total = calculateTotal();

  approvedOrder = {
    reference: "BS-" + Date.now(),
    customer,
    phone,
    date: new Date().toLocaleString(),
    items: orderItems.map(item => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
      subtotal: item.quantity * item.price
    })),
    total
  };

  smsMessage =
    "BOSCO STORE RECEIPT\n" +
    "Customer: " + customer + "\n" +
    "Reference: " + approvedOrder.reference + "\n\n";

  approvedOrder.items.forEach(item => {
    smsMessage +=
      item.name + ": " +
      item.quantity + " " + item.unit +
      " x " + money(item.price) +
      " = " + money(item.subtotal) + "\n";
  });

  smsMessage += "\nTOTAL: " + money(total);

  saveOrder(approvedOrder);

  receiptContent.innerHTML = `
    <h3>Order approved!</h3>
    <p>Customer: ${escapeHTML(customer)}</p>
    <p>Phone: ${escapeHTML(phone)}</p>
    <p>Reference: ${escapeHTML(approvedOrder.reference)}</p>
    <p>Total: <strong>${money(total)}</strong></p>
  `;

  receiptSection.classList.remove("hidden");
  receiptSection.scrollIntoView({ behavior: "smooth" });

  alert("Order approved and saved!");
});

sendSmsBtn.addEventListener("click", () => {
  if (!approvedOrder) {
    alert("Please approve an order first.");
    return;
  }

  const url =
    "sms:" + encodeURIComponent(approvedOrder.phone) +
    "?body=" + encodeURIComponent(smsMessage);

  window.location.href = url;
});

addItemBtn.addEventListener("click", addItem);

addItem();
    
