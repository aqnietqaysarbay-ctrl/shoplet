// The address of the live server on Render
const liveServer = "https://shoplet.onrender.com";
// Where the API is:
// - on GitHub Pages there is no server, so requests go to Render
// - a page opened as a file, or on another local port (like Live Server 5500),
//   talks to the local server on port 3000
// - everywhere else (localhost:3000, Render) the server is on the same address
export function apiUrl(path) {
    const host = window.location.hostname;
    if (host.endsWith("github.io")) {
        return liveServer + path;
    }
    if (window.location.protocol === "file:") {
        return "http://localhost:3000" + path;
    }
    if ((host === "localhost" || host === "127.0.0.1") && window.location.port !== "3000") {
        return "http://localhost:3000" + path;
    }
    return path;
}
// The login token is kept in the browser
export function getToken() {
    return localStorage.getItem("shop-token") || "";
}
export function saveToken(token) {
    localStorage.setItem("shop-token", token);
}
export function removeToken() {
    localStorage.removeItem("shop-token");
}
// Headers for requests that need the logged in user
export function authHeaders() {
    return {
        "Content-Type": "application/json",
        Authorization: "Bearer " + getToken(),
    };
}
export function money(price) {
    return "$" + Number(price).toFixed(2);
}
// Makes text safe to put inside innerHTML
export function safe(text) {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}
// Loads the logged in user, or null when nobody is logged in
export async function loadUser() {
    if (!getToken())
        return null;
    try {
        const response = await fetch(apiUrl("/auth/me"), { headers: authHeaders() });
        if (!response.ok) {
            removeToken();
            return null;
        }
        const data = await response.json();
        return data.user;
    }
    catch {
        return null;
    }
}
export function orderDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}
// One order as HTML: number, date, status, items and total
export function orderHtml(order, extra) {
    let items = "";
    for (const item of order.items) {
        let image = "";
        if (item.imageUrl) {
            image = '<img src="' + safe(item.imageUrl) + '" alt="">';
        }
        items +=
            '<li>' + image + "<span>" + safe(item.name) + " × " + item.quantity + "</span><strong>" +
                money(item.price * item.quantity) + "</strong></li>";
    }
    return ('<article class="order-card">' +
        '<div class="order-head"><div><h3>Order #' + order.id + "</h3><small>" + orderDate(order.createdAt) +
        '</small></div><span class="status status-' + safe(order.status) + '">' + safe(order.status) + "</span></div>" +
        extra +
        '<ul class="order-items">' + items + "</ul>" +
        '<div class="order-total"><span>Total</span><strong>' + money(order.total) + "</strong></div>" +
        "</article>");
}
