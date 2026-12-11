import { apiUrl, authHeaders, loadUser, money, orderHtml, safe } from "./shared.js";
const statuses = ["new", "shipped", "delivered", "cancelled"];
let orders = [];
let filter = "all";
function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast)
        return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
}
function showMessage(html) {
    const message = document.getElementById("admin-message");
    if (!message)
        return;
    message.innerHTML = html;
    message.classList.remove("hidden");
}
function setText(id, text) {
    const element = document.getElementById(id);
    if (element)
        element.textContent = text;
}
// Counts the orders for the boxes at the top
function showStats() {
    let newCount = 0;
    let shipped = 0;
    let delivered = 0;
    let revenue = 0;
    for (const order of orders) {
        if (order.status === "new")
            newCount++;
        if (order.status === "shipped")
            shipped++;
        if (order.status === "delivered")
            delivered++;
        if (order.status !== "cancelled")
            revenue = revenue + order.total;
    }
    setText("stat-new", String(newCount));
    setText("stat-shipped", String(shipped));
    setText("stat-delivered", String(delivered));
    setText("stat-revenue", money(revenue));
}
function showOrders() {
    const ordersBox = document.getElementById("orders");
    if (!ordersBox)
        return;
    let html = "";
    for (const order of orders) {
        if (filter !== "all" && order.status !== filter)
            continue;
        // Customer details and buttons to change the status
        let buttons = "";
        for (const status of statuses) {
            let className = "status-button";
            if (status === order.status)
                className += " active";
            buttons +=
                '<button type="button" class="' + className + '" data-id="' + order.id + '" data-status="' + status + '">' +
                    status + "</button>";
        }
        const customer = '<div class="customer">' +
            "<strong>" + safe(order.name || "") + "</strong> · " + safe(order.email) + "<br>" +
            safe(order.address || "") + ", " + safe(order.city || "") + " " + safe(order.postalCode || "") + ", " +
            safe(order.country || "") +
            '</div><div class="status-buttons">' + buttons + "</div>";
        html += orderHtml(order, customer);
    }
    if (html === "") {
        html = '<div class="empty">No orders here yet.</div>';
    }
    ordersBox.innerHTML = html;
}
async function loadOrders() {
    try {
        const response = await fetch(apiUrl("/api/admin/orders"), { headers: authHeaders() });
        const data = await response.json();
        if (!response.ok) {
            showMessage(safe(data.error || "Could not load orders"));
            return;
        }
        orders = data;
        const adminBox = document.getElementById("admin-box");
        if (adminBox)
            adminBox.classList.remove("hidden");
        showStats();
        showOrders();
    }
    catch {
        showMessage("Could not connect to the server. Please try again in a minute.");
    }
}
async function changeStatus(orderID, status) {
    try {
        const response = await fetch(apiUrl("/api/admin/orders/" + orderID + "/status"), {
            method: "PUT",
            headers: authHeaders(),
            body: JSON.stringify({ status: status }),
        });
        const data = await response.json();
        if (!response.ok) {
            showToast(data.error || "Could not change the order");
            return;
        }
        for (const order of orders) {
            if (order.id === orderID)
                order.status = status;
        }
        showStats();
        showOrders();
        showToast("Order #" + orderID + " is now " + status);
    }
    catch {
        showToast("Could not connect to the server");
    }
}
// One click listener for all status buttons (they are created again after every change)
const ordersBox = document.getElementById("orders");
if (ordersBox) {
    ordersBox.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement) || !target.classList.contains("status-button"))
            return;
        const orderID = Number(target.getAttribute("data-id"));
        const status = target.getAttribute("data-status") || "";
        changeStatus(orderID, status);
    });
}
document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
        filter = button.getAttribute("data-status") || "all";
        document.querySelectorAll(".filter").forEach((other) => other.classList.toggle("active", other === button));
        showOrders();
    });
});
async function start() {
    const user = await loadUser();
    if (!user) {
        showMessage('Please <a href="./account.html">log in</a> with an admin account.');
        return;
    }
    if (user.role !== "admin") {
        showMessage("Only admins can see this page.");
        return;
    }
    await loadOrders();
}
start();
