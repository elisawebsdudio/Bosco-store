
const orderHistory = document.getElementById("orderHistory");

function getSavedOrders() {
  return JSON.parse(
    localStorage.getItem("boscoOrderHistory") || "[]"
  );
}

function displayHistory() {
  const orders = getSavedOrders();

  if (orders.length === 0) {
    orderHistory.innerHTML = "<p>No orders saved yet.</p>";
    return;
  }

  orderHistory.innerHTML = orders.map(order => `
    <div class="history-order">
      <h4>${escapeHTML(order.customer || "Customer")}</h4>
      <p>Phone: ${escapeHTML(order.phone || "")}</p>
      <p>Reference: ${escapeHTML(order.reference || "")}</p>
      <p>Date: ${escapeHTML(order.date || "")}</p>

      ${order.items.map(item => `
        <p>
          ${escapeHTML(item.name || item.productName || item.product || "Item")}
          — ${escapeHTML(String(item.quantity || 0))}
          ${escapeHTML(item.unit || "")}
          — ${Number(item.subtotal || 0).toLocaleString()} RWF
        </p>
      `).join("")}

      <p class="history-total">
        Total: ${Number(order.total || 0).toLocaleString()} RWF
      </p>
    </div>
  `).join("");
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

function clearHistory() {
  const orders = getSavedOrders();

  if (orders.length === 0) {
    alert("There is no history to delete.");
    return;
  }

  if (confirm("Are you sure you want to delete all order history?")) {
    localStorage.removeItem("boscoOrderHistory");
    displayHistory();
    alert("Order history deleted.");
  }
}

displayHistory();
