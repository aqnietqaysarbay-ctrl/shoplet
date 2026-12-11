import { apiUrl, authHeaders, loadUser } from "./shared.js";
let products = [];
let cart = [];
let usingSampleProducts = true;
let currentUser = null;
const sampleProducts = [
    {
        id: 1,
        name: "Good Morning Mug",
        description: "A handmade ceramic mug for slow mornings.",
        price: 28,
        emoji: "☕",
        stock: 18,
        imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 2,
        name: "Sunday Candle",
        description: "A soft, warm scent for a quiet evening.",
        price: 34,
        emoji: "🕯️",
        stock: 24,
        imageUrl: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 3,
        name: "Little Notebook",
        description: "A small place for your big ideas.",
        price: 16,
        emoji: "📓",
        stock: 30,
        imageUrl: "https://images.unsplash.com/photo-1620275765334-4ed948bb4502?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 4,
        name: "Evergreen Bottle",
        description: "A sturdy bottle for everyday adventures.",
        price: 24,
        emoji: "💧",
        stock: 20,
        imageUrl: "https://images.unsplash.com/photo-1725730929864-31959a4f1e50?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 5,
        name: "City Sunglasses",
        description: "Classic frames for bright days outside.",
        price: 32,
        emoji: "🕶️",
        stock: 16,
        imageUrl: "https://images.unsplash.com/photo-1587310311582-aa7610e90826?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 6,
        name: "Studio Vase",
        description: "A warm, handmade touch for your table.",
        price: 42,
        emoji: "🏺",
        stock: 12,
        imageUrl: "https://images.unsplash.com/photo-1572982758354-c097406beae5?auto=format&fit=crop&w=1000&q=80",
    },
    {
        id: 7,
        name: "Everyday Sneakers",
        description: "An easy pair for wherever the day goes.",
        price: 68,
        emoji: "👟",
        stock: 10,
        imageUrl: "https://images.unsplash.com/photo-1687444334081-8ca04ed2a1a3?auto=format&fit=crop&w=1000&q=80",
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
        const response = await fetch(apiUrl("/api/products"));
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
    if (product.imageUrl)
        return product.imageUrl;
    let productIndex = products.findIndex((item) => item.id === product.id);
    if (index !== undefined)
        productIndex = index;
    return sampleProducts[productIndex % sampleProducts.length].imageUrl || "";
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
function openCheckout(open) {
    const checkout = document.getElementById("checkout-screen");
    if (!checkout)
        return;
    checkout.classList.toggle("open", open);
    checkout.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("checkout-open", open);
    if (open)
        showCheckoutItems();
}
function showCheckoutItems() {
    const checkoutItems = document.getElementById("checkout-items");
    const checkoutTotal = document.getElementById("checkout-total");
    if (!checkoutItems || !checkoutTotal)
        return;
    checkoutItems.innerHTML = "";
    let total = 0;
    for (const cartItem of cart) {
        const product = products.find((item) => item.id === cartItem.productId);
        if (!product)
            continue;
        const line = document.createElement("div");
        line.className = "checkout-line";
        const name = document.createElement("span");
        const price = document.createElement("strong");
        name.textContent = product.name + " × " + cartItem.quantity;
        price.textContent = money(Number(product.price) * cartItem.quantity);
        line.append(name, price);
        checkoutItems.append(line);
        total = total + Number(product.price) * cartItem.quantity;
    }
    checkoutTotal.textContent = money(total);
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
// "Log in" goes to the account page. When logged in it shows the name instead.
async function showAccountLink() {
    const loginLink = document.getElementById("login-link");
    if (!loginLink)
        return;
    loginLink.setAttribute("href", "./account.html");
    currentUser = await loadUser();
    if (!currentUser)
        return;
    loginLink.textContent = "Hi, " + currentUser.name;
    // Fill the checkout form with the account details
    const checkoutForm = document.forms.namedItem("checkout-form");
    if (checkoutForm) {
        const emailInput = checkoutForm.elements.namedItem("email");
        const nameInput = checkoutForm.elements.namedItem("name");
        if (emailInput instanceof HTMLInputElement && emailInput.value === "")
            emailInput.value = currentUser.email;
        if (nameInput instanceof HTMLInputElement && nameInput.value === "")
            nameInput.value = currentUser.name;
    }
}
const checkoutButton = document.getElementById("checkout");
if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
        if (cart.length === 0) {
            showToast("Your bag is empty");
            return;
        }
        openCart(false);
        openCheckout(true);
    });
}
const backToBag = document.getElementById("back-to-bag");
if (backToBag) {
    backToBag.addEventListener("click", () => {
        openCheckout(false);
        openCart(true);
    });
}
const checkoutForm = document.forms.namedItem("checkout-form");
if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (usingSampleProducts) {
            showToast("Could not reach the store server. Please try again in a minute.");
            return;
        }
        try {
            const formData = new FormData(checkoutForm);
            const response = await fetch(apiUrl("/api/orders"), {
                method: "POST",
                // the token is sent too, so a logged in customer gets the order in their account
                headers: authHeaders(),
                body: JSON.stringify({
                    email: String(formData.get("email")),
                    name: String(formData.get("name")),
                    address: String(formData.get("address")),
                    city: String(formData.get("city")),
                    postalCode: String(formData.get("postalCode")),
                    country: String(formData.get("country")),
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
            checkoutForm.reset();
            openCheckout(false);
            if (currentUser) {
                showToast("Order #" + result.id + " placed! See it in your account.");
            }
            else {
                showToast("Order #" + result.id + " placed — thanks!");
            }
        }
        catch {
            showToast("Could not connect to the server");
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
// 3D store ring: the store cards stand in a circle and the circle turns.
// It turns slowly by itself, faster when the page is scrolled,
// and it can be spun by dragging or with the arrow buttons.
function setupStoreRing() {
    const stage = document.getElementById("store-stage");
    const ring = document.getElementById("store-ring");
    if (!stage || !ring)
        return;
    const cards = [];
    ring.querySelectorAll(".example-card").forEach((card) => {
        if (card instanceof HTMLElement)
            cards.push(card);
    });
    if (cards.length === 0)
        return;
    // how many degrees between two cards (6 cards = 60 degrees)
    const step = 360 / cards.length;
    let angle = 0; // how far the ring is turned now
    let spin = 0; // extra speed from scrolling, dragging or the arrows
    let radius = 0; // distance from the middle of the ring to each card
    let hovering = false;
    let dragging = false;
    let lastX = 0;
    let dragDistance = 0;
    let lastScroll = window.scrollY;
    // People who turned on "reduce motion" in their system do not get the slow turning
    let autoSpeed = 0.05;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        autoSpeed = 0;
    }
    // Puts every card on its place in the circle
    const placeCards = () => {
        const cardWidth = cards[0].offsetWidth;
        radius = Math.round(cardWidth / 2 / Math.tan(Math.PI / cards.length)) + 60;
        for (let i = 0; i < cards.length; i++) {
            cards[i].style.transform = "rotateY(" + i * step + "deg) translateZ(" + radius + "px)";
        }
    };
    // Runs about 60 times a second
    const frame = () => {
        if (!hovering && !dragging) {
            angle = angle - autoSpeed;
        }
        // the extra speed slowly fades away, like a wheel after a push
        angle = angle - spin;
        spin = spin * 0.94;
        ring.style.transform = "translateZ(-" + radius + "px) rotateX(-8deg) rotateY(" + angle + "deg)";
        // Cards in front are bright and clickable, cards at the back are dark
        for (let i = 0; i < cards.length; i++) {
            const cardAngle = ((i * step + angle) * Math.PI) / 180;
            const facing = Math.cos(cardAngle); // 1 = facing us, -1 = at the back
            const light = (facing + 1) / 2; // 1 = facing us, 0 = at the back
            cards[i].style.opacity = String(0.25 + 0.75 * light);
            cards[i].style.filter = "brightness(" + (0.45 + 0.55 * light) + ")";
            if (facing > 0.6) {
                cards[i].style.pointerEvents = "auto";
            }
            else {
                cards[i].style.pointerEvents = "none";
            }
        }
        requestAnimationFrame(frame);
    };
    // Scrolling the page gives the ring a push
    window.addEventListener("scroll", () => {
        const change = window.scrollY - lastScroll;
        lastScroll = window.scrollY;
        spin = spin + change * 0.015;
    });
    // Dragging with the mouse or a finger turns the ring
    stage.addEventListener("pointerdown", (event) => {
        dragging = true;
        lastX = event.clientX;
        dragDistance = 0;
        stage.classList.add("dragging");
    });
    window.addEventListener("pointermove", (event) => {
        if (!dragging)
            return;
        const change = event.clientX - lastX;
        lastX = event.clientX;
        dragDistance = dragDistance + Math.abs(change);
        angle = angle + change * 0.25;
        spin = -change * 0.05; // keeps turning a little after you let go
    });
    window.addEventListener("pointerup", () => {
        dragging = false;
        stage.classList.remove("dragging");
    });
    // After a drag, the click must not open the store website
    ring.addEventListener("click", (event) => {
        if (dragDistance > 6)
            event.preventDefault();
    }, true);
    stage.addEventListener("mouseenter", () => (hovering = true));
    stage.addEventListener("mouseleave", () => (hovering = false));
    // One click on an arrow turns the ring by about one card
    // (0.06 because the push fades by 6% every frame)
    const prevButton = document.getElementById("ring-prev");
    const nextButton = document.getElementById("ring-next");
    if (prevButton)
        prevButton.addEventListener("click", () => (spin = spin - step * 0.06));
    if (nextButton)
        nextButton.addEventListener("click", () => (spin = spin + step * 0.06));
    window.addEventListener("resize", placeCards);
    placeCards();
    requestAnimationFrame(frame);
}
getProducts();
showAccountLink();
setupStoreRing();
