const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const productCards = document.querySelectorAll(".product-card");
const noResults = document.getElementById("noResults");
const addToCartButtons = document.querySelectorAll(".btn-add");

const cartBtn = document.getElementById("cartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartCountSpan = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalSpan = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");


let cart = JSON.parse(localStorage.getItem("freshcart_cart")) || [];

// ---------- 1. SEARCH FUNCTION ----------
function searchProducts() {
    const query = searchInput.value.trim().toLowerCase();
    let matchCount = 0;

    productCards.forEach((card) => {
        const productName = card.querySelector("h3").textContent.toLowerCase();
        if (query === "" || productName.includes(query)) {
            card.style.display = "block";
            matchCount++;
        } else {
            card.style.display = "none";
        }
    });

    noResults.style.display = (matchCount === 0) ? "block" : "none";
}

searchBtn.addEventListener("click", searchProducts);

searchInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        searchProducts();
    }
});

// ---------- 2. CART FUNCTIONS ----------
function saveCart() {
    localStorage.setItem("freshcart_cart", JSON.stringify(cart));
}

function getTotalCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getTotalPrice() {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function renderCart() {
    // Navbar badge count
    cartCountSpan.textContent = getTotalCount();

    // Drawer items
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">
                        Rs. ${item.price} x ${item.qty} = Rs. ${item.price * item.qty}
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-action="decrease" data-index="${index}" type="button">-</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" data-action="increase" data-index="${index}" type="button">+</button>
                    <button class="remove-btn" data-action="remove" data-index="${index}" type="button">Remove</button>
                </div>
            </div>
        `).join("");
    }

    // Total price
    cartTotalSpan.textContent = `Rs. ${getTotalPrice()}`;
    saveCart();
}

function addToCart(name, price) {
    const existing = cart.find((item) => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: name, price: price, qty: 1 });
    }
    renderCart();
}

// Product "Add to Cart" buttons
addToCartButtons.forEach((button) => {
    button.addEventListener("click", function () {
        const card = button.closest(".product-card");
        const name = card.dataset.name || card.querySelector("h3").textContent;
        const price = Number(card.dataset.price) ||
            Number(card.querySelector(".price").textContent.replace(/[^0-9]/g, ""));

        addToCart(name, price);

        const originalText = button.textContent;
        button.textContent = "Added";
        button.disabled = true;

        setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
        }, 900);
    });
});

// ---------- 3. CART DRAWER OPEN / CLOSE ----------
function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
}

cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// ---------- 4. QUANTITY + / - / REMOVE ----------
cartItemsContainer.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const index = Number(button.dataset.index);

    if (action === "increase") {
        cart[index].qty += 1;
    } else if (action === "decrease") {
        cart[index].qty -= 1;
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
    } else if (action === "remove") {
        cart.splice(index, 1);
    }

    renderCart();
});

// ---------- 5. CHECKOUT (Placeholder) ----------
checkoutBtn.addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add products first.");
        return;
    }

    const total = getTotalPrice();
    alert(`Order placed successfully! Total: Rs. ${total}`);

    cart = [];
    renderCart();
    closeCart();
});

renderCart();