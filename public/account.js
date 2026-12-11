import { apiUrl, authHeaders, loadUser, money, orderHtml, removeToken, saveToken } from "./shared.js";
const authBox = document.getElementById("auth-box");
const accountBox = document.getElementById("account-box");
const authForm = document.forms.namedItem("auth-form");
const authError = document.getElementById("auth-error");
// "login" or "register"
let mode = "login";
function showError(message) {
    if (authError)
        authError.textContent = message;
}
// Switches the form between "Log in" and "Create account"
function setMode(newMode) {
    mode = newMode;
    const nameField = document.getElementById("name-field");
    const title = document.getElementById("auth-title");
    const submit = document.getElementById("auth-submit");
    document.querySelectorAll(".tab").forEach((tab) => {
        tab.classList.toggle("active", tab.getAttribute("data-mode") === mode);
    });
    if (mode === "register") {
        if (nameField)
            nameField.classList.remove("hidden");
        if (title)
            title.textContent = "Create your account";
        if (submit)
            submit.textContent = "Create account";
    }
    else {
        if (nameField)
            nameField.classList.add("hidden");
        if (title)
            title.textContent = "Welcome back";
        if (submit)
            submit.textContent = "Log in";
    }
    showError("");
}
document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.getAttribute("data-mode") || "login"));
});
// Logs in with email and password and saves the token
async function logIn(email, password) {
    const response = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
    });
    const data = await response.json();
    if (!response.ok) {
        showError(data.error || "Could not log in");
        return false;
    }
    saveToken(data.token);
    return true;
}
if (authForm) {
    authForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        showError("");
        const formData = new FormData(authForm);
        const name = String(formData.get("name") || "");
        const email = String(formData.get("email") || "");
        const password = String(formData.get("password") || "");
        try {
            // A new account is created first, then we log in with it
            if (mode === "register") {
                const response = await fetch(apiUrl("/auth/register"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: name, email: email, password: password }),
                });
                const data = await response.json();
                if (!response.ok) {
                    showError(data.error || "Could not create your account");
                    return;
                }
            }
            const loggedIn = await logIn(email, password);
            if (loggedIn) {
                authForm.reset();
                await showPage();
            }
        }
        catch {
            showError("Could not connect to the server. Please try again in a minute.");
        }
    });
}
const signOut = document.getElementById("sign-out");
if (signOut) {
    signOut.addEventListener("click", () => {
        removeToken();
        showPage();
    });
}
// Shows the orders of the logged in user
async function showOrders() {
    const ordersBox = document.getElementById("orders");
    if (!ordersBox)
        return;
    ordersBox.innerHTML = '<p class="muted">Loading your orders…</p>';
    try {
        const response = await fetch(apiUrl("/api/my-orders"), { headers: authHeaders() });
        const data = await response.json();
        if (!response.ok) {
            ordersBox.innerHTML = '<p class="muted">' + "Could not load your orders." + "</p>";
            return;
        }
        const orders = data;
        let items = 0;
        let spent = 0;
        for (const order of orders) {
            spent = spent + order.total;
            for (const item of order.items) {
                items = items + item.quantity;
            }
        }
        const statOrders = document.getElementById("stat-orders");
        const statItems = document.getElementById("stat-items");
        const statSpent = document.getElementById("stat-spent");
        if (statOrders)
            statOrders.textContent = String(orders.length);
        if (statItems)
            statItems.textContent = String(items);
        if (statSpent)
            statSpent.textContent = money(spent);
        if (orders.length === 0) {
            ordersBox.innerHTML =
                '<div class="empty">No orders yet. <a href="./index.html#products">Find something you love →</a></div>';
            return;
        }
        let html = "";
        for (const order of orders) {
            html += orderHtml(order, "");
        }
        ordersBox.innerHTML = html;
    }
    catch {
        ordersBox.innerHTML = '<p class="muted">Could not connect to the server.</p>';
    }
}
// Shows the login form or the account, depending on the token
async function showPage() {
    const user = await loadUser();
    const adminLink = document.getElementById("admin-link");
    if (!user) {
        if (authBox)
            authBox.classList.remove("hidden");
        if (accountBox)
            accountBox.classList.add("hidden");
        if (adminLink)
            adminLink.classList.add("hidden");
        return;
    }
    if (authBox)
        authBox.classList.add("hidden");
    if (accountBox)
        accountBox.classList.remove("hidden");
    const accountName = document.getElementById("account-name");
    const accountEmail = document.getElementById("account-email");
    if (accountName)
        accountName.textContent = "Hello, " + user.name;
    if (accountEmail)
        accountEmail.textContent = user.email;
    if (adminLink)
        adminLink.classList.toggle("hidden", user.role !== "admin");
    await showOrders();
}
// Open the "Create account" tab when the link says #register
if (window.location.hash === "#register") {
    setMode("register");
}
showPage();
