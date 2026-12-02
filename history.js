
const orderHistory = document.getElementById("orderHistory");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function money(amount) {
  return Number(amount).toLocaleString("en-US") + " RWF";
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

function displayHistory() {
  const orders = getSavedOrders();

  if (orders.length === 0) {
    orderHistory.innerHTML =
      "<p>No orders saved yet.</p>";
    return;
  }

  orderHistory.innerHTML = orders.map(order => `
    <div class="history-order">

      <h3>${escapeHTML(order.customer)}</h3>

      <p><strong>Phone:</strong>
        ${escapeHTML(order.phone)}</p>

      <p><strong>Reference:</strong>
        ${escapeHTML(order.reference)}</p>

      <p><strong>Date:</strong>
        ${escapeHTML(order.date)}</p>

      <hr>

      ${order.items.map(item => `
        <p>
          ${escapeHTML(item.name)} —
          ${escapeHTML(item.quantity)} 
          ${escapeHTML(item.unit)} ×
          ${money(item.price)}
          = ${money(item.subtotal)}
        </p>
      `).join("")}

      <p class="history-total">
        Total: ${money(order.total)}
      </p>

    </div>
  `).join("");
}

clearHistoryBtn.addEventListener("click", () => {
  const orders = getSavedOrders();

  if (orders.length === 0) {
    alert("There is no history to delete.");
    return;
  }

  const confirmed = confirm(
    "Are you sure you want to delete all order history?"
  );

  if (confirmed) {
    localStorage.removeItem("boscoOrderHistory");
    displayHistory();
    alert("Order history deleted.");
  }
});

displayHistory();
