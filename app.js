"use strict";
let products = [];
let cart = [];
let usingSampleProducts = true;
const sampleProducts = [
    {
        id: 1,
        name: "Good Morning Mug",
        description: "A handmade ceramic mug for slow mornings.",
        price: 28,
        emoji: "☕",
        stock: 18,
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 2,
        name: "Sunday Candle",
        description: "A soft, warm scent for a quiet evening.",
        price: 34,
        emoji: "🕯️",
        stock: 24,
        image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 3,
        name: "Little Notebook",
        description: "A small place for your big ideas.",
        price: 16,
        emoji: "📓",
        stock: 30,
        image: "https://images.unsplash.com/photo-1620275765334-4ed948bb4502?auto=format&fit=crop&w=1000&q=80",
    },
];
try {
    cart = JSON.parse(localStorage.getItem("shop-cart") || "[]");
}
catch {
    cart = [];
}
function money(price) {
    return "$" + Number(price).toFixed(2);
}
function showToast(message) {
    const toast = document.getElementById("toast");
    if (toast) {
        toast.textContent = message;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2400);
    }
}
async function getProducts() {
    try {
        const response = await fetch("/api/products");
        const data = await response.json();
        if (response.ok && data.length > 0) {
            products = data;
            usingSampleProducts = false;
        }
        else {
            products = sampleProducts;
        }
    }
    catch {
        products = sampleProducts;
    }
    showProducts();
    showCart();
}
function showProducts() {
    const productGrid = document.getElementById("product-grid");
    if (!productGrid)
        return;
    productGrid.innerHTML = "";
    for (let i = 0; i < products.length; i++) {
        const product = products[i];
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML =
            '<div class="product-image tone-' +
                ((i % 3) + 1) +
                '"><img class="product-photo" alt=""></div><div class="product-info"><div><h3></h3><p></p></div><span class="product-price"></span></div><button class="add-button">Add to cart</button>';
        const productImage = card.querySelector(".product-photo");
        const title = card.querySelector("h3");
        const description = card.querySelector(".product-info p");
        const price = card.querySelector(".product-price");
        const addButton = card.querySelector(".add-button");
        if (productImage) {
            productImage.setAttribute("src", getProductImage(product, i));
            productImage.setAttribute("alt", product.name);
        }
        if (title)
            title.textContent = product.name;
        if (description)
            description.textContent = product.description;
        if (price)
            price.textContent = money(product.price);
        if (addButton) {
            addButton.addEventListener("click", () => {
                addToCart(product.id);
                addButton.textContent = "Added";
                setTimeout(() => (addButton.textContent = "Add to cart"), 1300);
            });
        }
        productGrid.append(card);
    }
}
function getProductImage(product, index) {
    if (product.image)
        return product.image;
    let productIndex = products.findIndex((item) => item.id === product.id);
    if (index !== undefined)
        productIndex = index;
    return sampleProducts[productIndex % sampleProducts.length].image || "";
}
function saveCart() {
    localStorage.setItem("shop-cart", JSON.stringify(cart));
    showCart();
}
function addToCart(productId) {
    const cartItem = cart.find((item) => item.productId === productId);
    if (cartItem) {
        cartItem.quantity = cartItem.quantity + 1;
    }
    else {
        cart.push({ productId: productId, quantity: 1 });
    }
    saveCart();
    showToast("Added to cart");
}
function changeQuantity(productId, change) {
    const cartItem = cart.find((item) => item.productId === productId);
    if (!cartItem)
        return;
    cartItem.quantity = cartItem.quantity + change;
    if (cartItem.quantity === 0) {
        cart = cart.filter((item) => item.productId !== productId);
    }
    saveCart();
}
function showCart() {
    const cartItems = document.getElementById("cart-items");
    if (!cartItems)
        return;
    const fullCart = [];
    for (const cartItem of cart) {
        const product = products.find((item) => item.id === cartItem.productId);
        if (product) {
            fullCart.push({
                productId: cartItem.productId,
                quantity: cartItem.quantity,
                product: product,
            });
        }
    }
    let count = 0;
    let subtotal = 0;
    for (const item of fullCart) {
        count = count + item.quantity;
        subtotal = subtotal + Number(item.product.price) * item.quantity;
    }
    const cartCount = document.getElementById("cart-count");
    const bagCount = document.getElementById("bag-count");
    const subtotalElement = document.getElementById("subtotal");
    if (cartCount)
        cartCount.textContent = String(count);
    if (bagCount)
        bagCount.textContent = "(" + count + ")";
    if (subtotalElement)
        subtotalElement.textContent = money(subtotal);
    cartItems.innerHTML = "";
    if (fullCart.length === 0) {
        cartItems.innerHTML =
            '<div class="cart-empty">Your bag is taking a little break.<br />Find something you love and add it here.</div>';
        return;
    }
    for (let i = 0; i < fullCart.length; i++) {
        const cartItem = fullCart[i];
        const item = document.createElement("div");
        item.className = "cart-item";
        item.innerHTML =
            '<div class="cart-thumb tone-' +
                ((i % 3) + 1) +
                '"><img alt=""></div><div><strong></strong><small></small><div class="quantity"><button data-change="-1" aria-label="Remove one">−</button><span>' +
                cartItem.quantity +
                '</span><button data-change="1" aria-label="Add one">+</button></div></div><span class="cart-item-price"></span>';
        const productPhoto = item.querySelector(".cart-thumb img");
        const title = item.querySelector("strong");
        const price = item.querySelector("small");
        const totalPrice = item.querySelector(".cart-item-price");
        if (productPhoto) {
            productPhoto.setAttribute("src", getProductImage(cartItem.product));
            productPhoto.setAttribute("alt", cartItem.product.name);
        }
        if (title)
            title.textContent = cartItem.product.name;
        if (price)
            price.textContent = money(cartItem.product.price);
        if (totalPrice) {
            totalPrice.textContent = money(Number(cartItem.product.price) * cartItem.quantity);
        }
        item.querySelectorAll("button").forEach((button) => {
            button.addEventListener("click", () => {
                const change = Number(button.getAttribute("data-change"));
                changeQuantity(cartItem.productId, change);
            });
        });
        cartItems.append(item);
    }
}
function openCart(open) {
    document.body.classList.toggle("cart-open", open);
    const panel = document.getElementById("cart-panel");
    if (panel) {
        panel.setAttribute("aria-hidden", String(!open));
    }
}
const cartButton = document.getElementById("cart-button");
if (cartButton)
    cartButton.addEventListener("click", () => openCart(true));
const closeCart = document.getElementById("close-cart");
if (closeCart)
    closeCart.addEventListener("click", () => openCart(false));
const shade = document.getElementById("shade");
if (shade)
    shade.addEventListener("click", () => openCart(false));
const menuButton = document.getElementById("menu-button");
if (menuButton) {
    menuButton.addEventListener("click", () => {
        const header = document.querySelector(".site-header");
        if (header)
            header.classList.toggle("menu-open");
    });
}
const loginLink = document.getElementById("login-link");
if (loginLink) {
    loginLink.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("Account sign-in is coming soon");
    });
}
const checkoutButton = document.getElementById("checkout");
if (checkoutButton) {
    checkoutButton.addEventListener("click", async () => {
        if (cart.length === 0) {
            showToast("Your bag is empty");
            return;
        }
        if (usingSampleProducts) {
            showToast("Connect PostgreSQL to place an order");
            return;
        }
        const email = prompt("What email should we use for your order?");
        if (!email || !email.includes("@"))
            return;
        try {
            const response = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    items: cart,
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                showToast(result.error || "Could not place your order");
                return;
            }
            cart = [];
            saveCart();
            openCart(false);
            showToast("Order " + result.id + " placed — thanks!");
        }
        catch {
            showToast("Could not place your order");
        }
    });
}
const emailForm = document.forms.namedItem("email-form");
if (emailForm) {
    emailForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(emailForm);
        const email = formData.get("email");
        const startCard = document.getElementById("start-card");
        const setupPanel = document.getElementById("setup-panel");
        const setupEmail = document.getElementById("setup-email");
        if (email && startCard && setupPanel && setupEmail) {
            setupEmail.textContent = email.toString();
            startCard.classList.add("hidden");
            setupPanel.classList.remove("hidden");
            document.body.classList.remove("welcome-mode");
            document.body.classList.add("setup-mode");
        }
    });
}
const viewStore = document.getElementById("view-store");
if (viewStore) {
    viewStore.addEventListener("click", () => {
        document.body.classList.remove("setup-mode");
        window.scrollTo(0, 0);
    });
}
const exploreStore = document.getElementById("explore-store");
if (exploreStore) {
    exploreStore.addEventListener("click", () => {
        document.body.classList.remove("welcome-mode");
        window.scrollTo(0, 0);
    });
}
const saveIdea = document.getElementById("save-idea");
if (saveIdea) {
    saveIdea.addEventListener("click", () => {
        showToast("Great! Now pick a design for your store.");
    });
}
const chooseTheme = document.getElementById("choose-theme");
if (chooseTheme) {
    chooseTheme.addEventListener("click", () => {
        chooseTheme.classList.toggle("selected");
        chooseTheme.textContent = "Theme selected";
    });
}
const paymentInfo = document.getElementById("payment-info");
if (paymentInfo) {
    paymentInfo.addEventListener("click", () => {
        showToast("You can set up payments when your store is ready.");
    });
}
getProducts();
