// PAGE LOADER

window.addEventListener("load", () => {
    setTimeout(() => {
        document.getElementById("loader").classList.add("hide");
    }, 1200);
});


// MOBILE MENU

function toggleMenu() {
    document.querySelector(".nav-links").classList.toggle("active");
}


// SEARCH

function toggleSearch() {
    document.getElementById("searchBox").classList.toggle("active");

    if (document.getElementById("searchBox").classList.contains("active")) {
        document.getElementById("searchInput").focus();
    }
}

// SEARCH PRODUCTS

function searchProducts() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const adminProducts = JSON.parse(
        localStorage.getItem("mobiworld_products")
    ) || [];

    document.querySelectorAll("#productGrid .product-card").forEach(card => {

        const name = card.querySelector("h3").textContent.trim();

        const adminProduct = adminProducts.find(
            product => product.name.trim() === name
        );

        const isHidden = adminProduct?.visible === false;
        const matchesSearch = name.toLowerCase().includes(search);

        card.style.display =
            !isHidden && matchesSearch ? "block" : "none";

    });

}


// PRODUCT FILTER

// PRODUCT FILTER

function filterProducts(brand, button) {

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    const adminProducts = JSON.parse(
        localStorage.getItem("mobiworld_products")
    ) || [];

    document.querySelectorAll("#productGrid .product-card").forEach(card => {

        const name = card.querySelector("h3").textContent.trim();

        const adminProduct = adminProducts.find(
            product => product.name.trim() === name
        );

        const isHidden = adminProduct?.visible === false;

        const matchesBrand =
            brand === "all" || card.dataset.brand === brand;

        card.style.display =
            !isHidden && matchesBrand ? "block" : "none";

    });

}


// CART

let cart = [];

function addToCart(name, price) {

    const card = [...document.querySelectorAll("#productGrid .product-card")]
        .find(card => card.querySelector("h3").textContent.trim() === name);

    if (card) {
        const stockLabel = card.querySelector(".stock-status");

        if (stockLabel && stockLabel.classList.contains("out-of-stock")) {
            showToast("Sorry! " + name + " is currently out of stock.");
            return;
        }
    }

    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name,
            price,
            quantity: 1
        });
    }

    updateCart();

    showToast(name + " added to cart!");
}
function updateCart() {

    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    document.getElementById("cart-count").textContent = count;

    const container = document.getElementById("cartItems");

    container.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach((item, index) => {

        total += item.price * item.quantity;

        container.innerHTML += `

            <div class="cart-item">

                <div>
                    <h4>${item.name}</h4>
                    <p>₹${item.price.toLocaleString("en-IN")} × ${item.quantity}</p>
                </div>

                <button onclick="removeItem(${index})">
                    Remove
                </button>

            </div>

        `;

    });

    document.getElementById("cartTotal").textContent =
        "₹" + total.toLocaleString("en-IN");

}

function removeItem(index) {

    cart.splice(index, 1);

    updateCart();

}

function showCart() {

    document.getElementById("cartOverlay")
        .classList.add("active");

}

function closeCart() {

    document.getElementById("cartOverlay")
        .classList.remove("active");

}

// OPEN CHECKOUT

function checkout() {

    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    document.getElementById("checkoutTotal").textContent =
        "₹" + total.toLocaleString("en-IN");

    closeCart();

    document.getElementById("checkoutOverlay")
        .classList.add("active");

}


// CLOSE CHECKOUT

function closeCheckout() {

    document.getElementById("checkoutOverlay")
        .classList.remove("active");

}
// PLACE CUSTOMER ORDER

// PLACE CUSTOMER ORDER
async function placeOrder(event) {

    event.preventDefault();

    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    const customerPhone =
        document.getElementById("customerPhone").value.trim();

    const customerAddress =
        document.getElementById("customerAddress").value.trim();

    const customerCity =
        document.getElementById("customerCity").value.trim();

    const customerPincode =
        document.getElementById("customerPincode").value.trim();

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    const newOrder = {

        id: "MW" + Date.now(),
        customer: customerName,
        email: customerEmail,
        phone: customerPhone,
        address: customerAddress,
        city: customerCity,
        pincode: customerPincode,
        product: cart.map(item =>
            `${item.name} × ${item.quantity}`
        ).join(", "),
        products: [...cart],
        amount: total,
        payment: "Cash on Delivery",
        status: "Pending",
        date: new Date().toLocaleString("en-IN")

    };

    try {

        const response = await fetch(
            "https://mobiworld-api.abilakshaya-it25.workers.dev/api/orders",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newOrder)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Order email failed");
        }

        const orders = JSON.parse(
            localStorage.getItem("mobiworld_orders")
        ) || [];

        orders.push(newOrder);

        localStorage.setItem(
            "mobiworld_orders",
            JSON.stringify(orders)
        );

        cart = [];

        updateCart();
        closeCheckout();

        document.getElementById("checkoutForm").reset();

        showToast("Order placed successfully! Order ID: " + newOrder.id);

    } catch (error) {

        console.error("Order submission failed:", error);

        showToast("Order failed! Please try again.");

    }
}


document.getElementById("cartOverlay").addEventListener("click", function(e) {

    if (e.target === this) {
        closeCart();
    }

});


// TOAST NOTIFICATION

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}


// NEWSLETTER

function subscribe(event) {

    event.preventDefault();

    showToast("Thanks for subscribing!");

    event.target.reset();

}


// SCROLL REVEAL

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(element => {

    observer.observe(element);

});
// WISHLIST FUNCTIONALITY

let wishlist = JSON.parse(localStorage.getItem("mobiworldWishlist")) || [];

function updateWishlistCount() {
    document.getElementById("wishlist-count").textContent = wishlist.length;
}
// OPEN WISHLIST

function showWishlist() {
    renderWishlist();
    document.getElementById("wishlistOverlay").classList.add("active");
}

function closeWishlist() {
    document.getElementById("wishlistOverlay").classList.remove("active");
}


// DISPLAY WISHLIST PRODUCTS

function renderWishlist() {
    const container = document.getElementById("wishlistItems");

    if (wishlist.length === 0) {
        container.innerHTML = "<p>Your wishlist is empty. Add your favourite phones!</p>";
        return;
    }

    container.innerHTML = wishlist.map((name, index) => `
        <div class="cart-item">
            <div>
                <h4>${name}</h4>
                <p>Saved in your wishlist</p>
            </div>

            <button onclick="addWishlistToCart(${index})">
                Add to Cart
            </button>

            <button onclick="removeWishlistItem(${index})">
                Remove
            </button>
        </div>
    `).join("");
}


// ADD WISHLIST PRODUCT TO CART

function addWishlistToCart(index) {
    const name = wishlist[index];

    const card = [...document.querySelectorAll(".product-card")]
        .find(card => card.querySelector("h3").textContent === name);

    if (!card) return;

    card.querySelector(".quick-view").click();
}


// REMOVE WISHLIST PRODUCT

function removeWishlistItem(index) {
    const name = wishlist[index];

    wishlist.splice(index, 1);

    localStorage.setItem("mobiworldWishlist", JSON.stringify(wishlist));

    document.querySelectorAll(".product-card").forEach(card => {
        if (card.querySelector("h3").textContent === name) {
            const button = card.querySelector(".wishlist-btn");
            button.classList.remove("active");
            button.innerHTML = "♡";
        }
    });

    updateWishlistCount();
    renderWishlist();

    showToast("Removed from wishlist!");
}

function toggleWishlist(button) {

    const card = button.closest(".product-card");
    const productName = card.querySelector("h3").textContent;

    if (wishlist.includes(productName)) {

        wishlist = wishlist.filter(item => item !== productName);

        button.classList.remove("active");
        button.innerHTML = "♡";

        showToast(productName + " removed from wishlist!");

    } else {

        wishlist.push(productName);

        button.classList.add("active");
        button.innerHTML = "♥";

        showToast(productName + " added to wishlist!");

    }

    localStorage.setItem("mobiworldWishlist", JSON.stringify(wishlist));

    updateWishlistCount();
}


// RESTORE WISHLIST AFTER REFRESH

document.querySelectorAll(".product-card").forEach(card => {

    const productName = card.querySelector("h3").textContent;
    const button = card.querySelector(".wishlist-btn");

    if (wishlist.includes(productName)) {
        button.classList.add("active");
        button.innerHTML = "♥";
    }

});

updateWishlistCount();


// RESTORE WISHLIST AFTER REFRESH

document.querySelectorAll(".product-card").forEach(card => {

    const productName = card.querySelector("h3").textContent;
    const button = card.querySelector(".wishlist-btn");

    if (wishlist.includes(productName)) {

        button.classList.add("active");
        button.innerHTML = "♥";

    }

});
// PRODUCT QUICK VIEW

function openQuickView(card) {

    const name = card.querySelector("h3").textContent;
    // SAVE RECENTLY VIEWED PRODUCT

let recentlyViewed = JSON.parse(
    localStorage.getItem("mobiworldRecentlyViewed")
) || [];

recentlyViewed = recentlyViewed.filter(item => item !== name);

recentlyViewed.unshift(name);

recentlyViewed = recentlyViewed.slice(0, 4);

localStorage.setItem(
    "mobiworldRecentlyViewed",
    JSON.stringify(recentlyViewed)
);
renderRecentlyViewed();
    const image = card.querySelector(".product-image img").src;
    const price = card.querySelector(".price").childNodes[0].textContent.trim();
    const addButton = card.querySelector(".quick-view");

    document.getElementById("quickViewName").textContent = name;
    document.getElementById("quickViewImage").src = image;
    document.getElementById("quickViewPrice").textContent = price;

    document.getElementById("quickViewAdd").onclick = function() {
        addButton.click();
        closeQuickView();
    };

    document.getElementById("quickViewOverlay").classList.add("active");
}

function closeQuickView() {
    document.getElementById("quickViewOverlay").classList.remove("active");
}


// CLICK PRODUCT IMAGE OR NAME

document.querySelectorAll(".product-card").forEach(card => {

    card.querySelector(".product-image img").style.cursor = "pointer";
    card.querySelector("h3").style.cursor = "pointer";

    card.querySelector(".product-image img").addEventListener("click", () => {
        openQuickView(card);
    });

    card.querySelector("h3").addEventListener("click", () => {
        openQuickView(card);
    });

});


// CLOSE QUICK VIEW WHEN CLICKING OUTSIDE

document.getElementById("quickViewOverlay").addEventListener("click", function(event) {
    if (event.target === this) {
        closeQuickView();
    }
});
// BACK TO TOP BUTTON

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
});

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}
// PHONE COMPARISON FUNCTIONALITY

let compareProducts = [];

function toggleCompare(button) {

    const card = button.closest(".product-card");

    const name = card.querySelector("h3").textContent;
    const image = card.querySelector(".product-image img").src;
    const price = card.querySelector(".price").childNodes[0].textContent.trim();
    const brand = card.querySelector(".category").textContent;

    const specifications = {
        "iPhone 16 Pro Max": {
            display: "6.9-inch OLED, 120Hz",
            processor: "Apple A18 Pro",
            camera: "48MP + 48MP + 12MP",
            battery: "Up to 33 hours video playback",
            storage: "256GB base"
        },
        "Galaxy S25 Ultra": {
            display: "6.9-inch AMOLED, 120Hz",
            processor: "Snapdragon 8 Elite",
            camera: "200MP + 50MP + 50MP + 10MP",
            battery: "5000mAh",
            storage: "256GB base"
        },
        "OnePlus 13": {
            display: "6.82-inch AMOLED, 120Hz",
            processor: "Snapdragon 8 Elite",
            camera: "50MP + 50MP + 50MP",
            battery: "6000mAh",
            storage: "256GB base"
        },
        "Google Pixel 9 Pro": {
            display: "6.3-inch LTPO OLED, 120Hz",
            processor: "Google Tensor G4",
            camera: "50MP + 48MP + 48MP",
            battery: "4700mAh",
            storage: "128GB base"
        }
    };

    const existingIndex = compareProducts.findIndex(
        product => product.name === name
    );

    if (existingIndex !== -1) {

        compareProducts.splice(existingIndex, 1);
        button.classList.remove("selected");
        button.textContent = "+ Compare";

        showToast(name + " removed from comparison!");

    } else {

        if (compareProducts.length >= 3) {
            showToast("You can compare up to 3 phones!");
            return;
        }

        compareProducts.push({
            name,
            image,
            price,
            brand,
            specs: specifications[name]
        });

        button.classList.add("selected");
        button.textContent = "✓ Selected";

        showToast(name + " added to comparison!");
    }

    updateComparisonStatus();

if (compareProducts.length >= 2) {
    renderComparison();
    document.getElementById("compareOverlay").classList.add("active");
} else {
    closeCompare();
}
}


// DISPLAY COMPARISON

// DISPLAY COMPARISON

function renderComparison() {

    const container = document.getElementById("compareContent");

    if (compareProducts.length < 2) {
        container.innerHTML = "<p>Select at least two smartphones to compare.</p>";
        return;
    }

    const specLabels = [
        ["display", "DISPLAY"],
        ["processor", "PROCESSOR"],
        ["camera", "CAMERA"],
        ["battery", "BATTERY"],
        ["storage", "STORAGE"]
    ];

    container.innerHTML = `
        <div class="comparison-grid">

            ${compareProducts.map(product => `

                <div class="comparison-product">

                    <img src="${product.image}" alt="${product.name}">

                    <h3>${product.name}</h3>

                    <p>${product.brand}</p>

                    <h4>${product.price}</h4>

                    <div class="comparison-specs">

                        ${specLabels.map(([key, label]) => `
                            <div class="spec-row">
                                <span>${label}</span>
                                <strong>${product.specs?.[key] || "Not available"}</strong>
                            </div>
                        `).join("")}

                    </div>

                </div>

            `).join("")}

        </div>
    `;
}


// CLOSE COMPARISON

function closeCompare() {
    document.getElementById("compareOverlay").classList.remove("active");
}


// CLEAR COMPARISON

function clearCompare() {

    compareProducts = [];
    updateComparisonStatus();

    document.querySelectorAll(".compare-btn").forEach(button => {
        button.classList.remove("selected");
        button.textContent = "+ Compare";
    });

    document.getElementById("compareContent").innerHTML = "";

    closeCompare();

    showToast("Comparison cleared!");
}
// CLOSE COMPARISON WHEN CLICKING OUTSIDE

document.getElementById("compareOverlay").addEventListener("click", function(event) {
    if (event.target === this) {
        closeCompare();
    }
});
// UPDATE COMPARISON COUNTER

function updateComparisonStatus() {
    document.getElementById("compareCount").textContent =
        compareProducts.length;
}
// CLOSE COMPARISON WITH ESCAPE KEY

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeCompare();
    }
});
// OPEN COMPARISON PANEL

function openComparePanel() {

    if (compareProducts.length < 2) {
        showToast("Select at least 2 phones to compare!");
        return;
    }

    renderComparison();

    document.getElementById("compareOverlay").classList.add("active");
}
// PRODUCT SORTING

function sortProducts() {

    const grid = document.getElementById("productGrid");
    const sortValue = document.getElementById("sortProducts").value;

    const cards = [...grid.querySelectorAll(".product-card")];

    // Preserve original product order
    cards.forEach((card, index) => {
        if (!card.hasAttribute("data-original-index")) {
            card.setAttribute("data-original-index", index);
        }
    });

    cards.sort((a, b) => {

        const priceA = parseInt(
            a.querySelector(".price").childNodes[0].textContent.replace(/[^\d]/g, "")
        );

        const priceB = parseInt(
            b.querySelector(".price").childNodes[0].textContent.replace(/[^\d]/g, "")
        );

        const ratingA = parseFloat(
            a.querySelector(".rating").textContent.match(/\d+(\.\d+)?/)[0]
        );

        const ratingB = parseFloat(
            b.querySelector(".rating").textContent.match(/\d+(\.\d+)?/)[0]
        );

        if (sortValue === "low-high") return priceA - priceB;

        if (sortValue === "high-low") return priceB - priceA;

        if (sortValue === "rating") return ratingB - ratingA;

        return Number(a.dataset.originalIndex) -
               Number(b.dataset.originalIndex);
    });

    cards.forEach(card => grid.appendChild(card));
}
// SCROLL PROGRESS INDICATOR

window.addEventListener("scroll", () => {

    const scrollProgress = document.getElementById("scrollProgress");

    const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress =
        (window.scrollY / scrollableHeight) * 100;

    scrollProgress.style.width = progress + "%";

});
// DISPLAY RECENTLY VIEWED PRODUCTS

function renderRecentlyViewed() {

    const grid = document.getElementById("recentlyViewedGrid");
    const section = document.getElementById("recentlyViewedSection");

    const recentlyViewed = JSON.parse(
        localStorage.getItem("mobiworldRecentlyViewed")
    ) || [];

    grid.innerHTML = "";

    if (recentlyViewed.length === 0) {
        section.style.display = "none";
        return;
    }

    section.style.display = "block";

    recentlyViewed.forEach(name => {

        const originalCard = [...document.querySelectorAll(
            "#productGrid .product-card"
        )].find(card => card.querySelector("h3").textContent === name);

        if (!originalCard) return;

        const clone = originalCard.cloneNode(true);

        clone.classList.remove("reveal");

        clone.querySelector(".product-image img").addEventListener(
            "click", () => openQuickView(clone)
        );

        clone.querySelector("h3").addEventListener(
            "click", () => openQuickView(clone)
        );

        grid.appendChild(clone);
    });
}

renderRecentlyViewed();
// CLEAR RECENTLY VIEWED HISTORY

function clearRecentlyViewed() {
    localStorage.removeItem("mobiworldRecentlyViewed");

    const grid = document.getElementById("recentlyViewedGrid");
    const section = document.getElementById("recentlyViewedSection");

    grid.innerHTML = "";
    section.style.display = "none";

    showToast("Viewing history cleared!");
}
// ==========================================
// SYNC CUSTOMER STOCK WITH ADMIN DASHBOARD
// ==========================================

// SYNC CUSTOMER PRODUCTS WITH ADMIN DASHBOARD

function syncCustomerStock() {

    const adminProducts = JSON.parse(
        localStorage.getItem("mobiworld_products")
    ) || [];

    // Match customer and admin product names
    function normalizeName(name) {
        return name.toLowerCase()
            .trim()
            .replace(/^samsung\s+/, "");
    }

    document.querySelectorAll("#productGrid .product-card").forEach(card => {

        const productName = card.querySelector("h3").textContent.trim();

        const adminProduct = adminProducts.find(
            product =>
                normalizeName(product.name) === normalizeName(productName)
        );

        if (!adminProduct) return;

        // PRODUCT VISIBILITY

        if (adminProduct.visible === false) {
            card.style.display = "none";
            return;
        }

        card.style.display = "";

        // DYNAMIC PRICING

        const price = Number(adminProduct.price) || 0;
        const oldPrice = Number(adminProduct.oldPrice) || 0;

        const priceElement = card.querySelector(".price");

        if (priceElement) {

            priceElement.innerHTML =
                `₹${price.toLocaleString("en-IN")}` +
                (oldPrice > price
                    ? ` <del>₹${oldPrice.toLocaleString("en-IN")}</del>`
                    : "");
        }

        // STOCK MANAGEMENT

        const stock = Math.max(0, Number(adminProduct.stock || 0));

        const isOutOfStock =
            adminProduct.available === false || stock === 0;

        const statusElement = card.querySelector(".stock-status");

        if (statusElement) {

            statusElement.className = "stock-status";

            if (isOutOfStock) {

                statusElement.textContent = "● Out of Stock";
                statusElement.classList.add("out-of-stock");

            } else if (stock <= 5) {

                statusElement.textContent = `● Low Stock (${stock} left)`;
                statusElement.classList.add("low-stock");

            } else {

                statusElement.textContent = `● In Stock (${stock} available)`;
                statusElement.classList.add("in-stock");

            }
        }

        // ADD TO CART BUTTON

        const addButton = card.querySelector(".quick-view");

        if (addButton) {

            addButton.disabled = isOutOfStock;

            addButton.textContent = isOutOfStock
                ? "Out of Stock"
                : "+ Add to Cart";

            addButton.onclick = () => {
                if (!isOutOfStock) {
                    addToCart(productName, price);
                }
            };
        }

    });

}


// INITIAL STOCK SYNC

syncCustomerStock();


// REFRESH WHEN ADMIN DATA CHANGES

window.addEventListener("storage", function(event) {

    if (event.key === "mobiworld_products") {
        syncCustomerStock();
    }

});
// ==========================================
// CUSTOMER ORDER TRACKING
// ==========================================

// OPEN TRACK ORDER

function showTrackOrder() {

    document.getElementById("trackOverlay")
        .classList.add("active");

}


// CLOSE TRACK ORDER

function closeTrackOrder() {

    document.getElementById("trackOverlay")
        .classList.remove("active");

}


// TRACK CUSTOMER ORDER

function trackOrder(event) {

    event.preventDefault();

    const orderId = document.getElementById("trackOrderId")
        .value.trim();

    const orders = JSON.parse(
        localStorage.getItem("mobiworld_orders")
    ) || [];

    const order = orders.find(
        item => String(item.id).toLowerCase() === orderId.toLowerCase()
    );

    const result = document.getElementById("trackResult");

    if (!order) {

        result.innerHTML = `
            <p class="track-error">
                Order not found. Please check your Order ID.
            </p>
        `;

        return;

    }

    result.innerHTML = `

        <div class="track-order-details">

            <h3>Order Found ✓</h3>

            <p><strong>Order ID:</strong> ${order.id}</p>

            <p><strong>Product:</strong> ${order.product}</p>

            <p><strong>Total:</strong> ₹${Number(order.amount).toLocaleString("en-IN")}</p>

            <p><strong>Payment:</strong> ${order.payment}</p>

            <div class="track-status">
                <span>ORDER STATUS</span>
                <h2 class="customer-status status-${String(order.status).toLowerCase().replaceAll(" ", "-")}">
    ${order.status}
</h2>
            </div>

        </div>

    `;

}
