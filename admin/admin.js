// ==========================================
// MOBIWORLD ADMIN DASHBOARD
// ==========================================

const STORAGE = {
    products: "mobiworld_products",
    orders: "mobiworld_orders",
    customers: "mobiworld_customers",
    customization: "mobiworld_customization",
    store: "mobiworld_store",
    offers: "mobiworld_offers",
    appearance: "mobiworld_appearance",
    profile: "mobiworld_profile"
};

function getData(key, fallback = []) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// ==========================================
// DEFAULT PRODUCTS
// ==========================================

const defaultProducts = [
    {
        id: 1,
        name: "iPhone 16 Pro Max",
        brand: "apple",
        price: 134900,
        oldPrice: 149900,
        stock: 15,
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600",
        badge: "BESTSELLER",
        available: true,
        description: "Premium Apple smartphone."
    },
    {
        id: 2,
        name: "Samsung Galaxy S25 Ultra",
        brand: "samsung",
        price: 129999,
        oldPrice: 139999,
        stock: 12,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600",
        badge: "NEW ARRIVAL",
        available: true,
        description: "Flagship Samsung smartphone."
    },
    {
        id: 3,
        name: "OnePlus 13",
        brand: "oneplus",
        price: 69999,
        oldPrice: 79999,
        stock: 20,
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600",
        badge: "POPULAR",
        available: true,
        description: "Powerful OnePlus smartphone."
    },
    {
        id: 4,
        name: "Google Pixel 9 Pro",
        brand: "google",
        price: 109999,
        oldPrice: 119999,
        stock: 8,
        image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600",
        badge: "",
        available: true,
        description: "Google Pixel flagship."
    }
];

if (!localStorage.getItem(STORAGE.products)) {
    saveData(STORAGE.products, defaultProducts);
}


// ==========================================
// NAVIGATION
// ==========================================

function showSection(section, element) {

    document.querySelectorAll(".admin-section").forEach(item => {
        item.classList.remove("active");
    });

    const selected = document.getElementById(section);

    if (!selected) return;

    selected.classList.add("active");

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.remove("active");
    });

    if (element) {
        element.classList.add("active");
    } else {
        document.querySelectorAll(".sidebar a").forEach(link => {
            if (link.getAttribute("onclick")?.includes(`'${section}'`)) {
                link.classList.add("active");
            }
        });
    }

    const titles = {
    dashboard: "Dashboard Overview",
    analytics: "Advanced Analytics",
    inventory: "Inventory Management",
    products: "Product Management",
    orders: "Order Management",
    customers: "Customer Management",
    customize: "Website Customization",
    store: "Store Settings",
    offers: "Offers & Discounts",
    appearance: "Appearance & Theme",
    profile: "Admin Profile"
    };

    document.getElementById("pageTitle").textContent =
        titles[section] || "Dashboard";

    document.getElementById("sidebar").classList.remove("open");

    if (section === "dashboard") renderDashboard();
    if (section === "analytics") renderAnalytics();
    if (section === "inventory") renderInventory();
    if (section === "products") renderProducts();
    if (section === "orders") renderOrders();
    if (section === "customers") renderCustomers();
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}


// ==========================================
// NOTIFICATIONS
// ==========================================

function notify(message) {

    const toast = document.getElementById("adminToast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function renderDashboard() {

    const products = getData(STORAGE.products);
    const orders = getData(STORAGE.orders);
    const customers = getData(STORAGE.customers);

    const revenue = orders
        .filter(order => order.status !== "Cancelled")
        .reduce((sum, order) => sum + Number(order.amount || 0), 0);

    document.getElementById("totalRevenue").textContent =
        "₹" + revenue.toLocaleString("en-IN");

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("totalProducts").textContent =
        products.length;

    document.getElementById("totalCustomers").textContent =
        customers.length;

    const recent = document.getElementById("recentOrders");

    if (!orders.length) {
        recent.innerHTML = `
            <tr><td colspan="5">No orders available yet.</td></tr>
        `;
    } else {
        recent.innerHTML = orders.slice(-5).reverse().map(order => `
            <tr>
                <td>#${escapeHTML(order.id)}</td>
                <td>${escapeHTML(order.customer)}</td>
                <td>${escapeHTML(order.product)}</td>
                <td>₹${Number(order.amount).toLocaleString("en-IN")}</td>
                <td>
    <span class="status status-${({
    "Pending": "pending",
    "Order Received": "pending",
    "Preparing": "preparing",
    "Out for Delivery": "out-for-delivery",
    "Delivered": "delivered",
    "Cancelled": "cancelled"
}[order.status] || "pending")}">
        ${escapeHTML(order.status)}
    </span>
</td>
            </tr>
        `).join("");
    }

    document.getElementById("storeActivity").innerHTML = `
        <p style="color:#999;line-height:2">
            📱 ${products.length} products currently listed.<br>
            📦 ${orders.length} orders recorded.<br>
            👥 ${customers.length} customers registered.
        </p>
    `;
}


// ==========================================
// PRODUCT MANAGEMENT
// ==========================================


// RENDER PRODUCTS WITH VISIBILITY CONTROL

function renderProducts() {

    const products = getData(STORAGE.products);

    const search = document.getElementById("productSearch")
        .value.toLowerCase();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.brand.toLowerCase().includes(search)
    );

    const table = document.getElementById("productTable");

    if (!filtered.length) {
        table.innerHTML = `
            <tr><td colspan="8">No products found.</td></tr>
        `;
        return;
    }

    table.innerHTML = filtered.map(product => `

        <tr>

            <td>
                <img src="${escapeHTML(product.image)}"
                class="product-thumb"
                alt="Product"
                onerror="this.style.display='none'">
            </td>

            <td>${escapeHTML(product.name)}</td>

            <td>${escapeHTML(product.brand.toUpperCase())}</td>

            <td>₹${Number(product.price).toLocaleString("en-IN")}</td>

            <td>${product.stock}</td>

            <td>
                <span class="status ${product.available ? 'completed' : 'cancelled'}">
                    ${product.available ? 'Available' : 'Out of Stock'}
                </span>
            </td>

            <td>
                <button class="btn"
                    onclick="toggleProductVisibility(${product.id})">
                    ${product.visible === false ? 'Show Product' : 'Hide Product'}
                </button>
            </td>

            <td>
                <button class="btn"
                    onclick="editProduct(${product.id})">Edit</button>

                <button class="btn btn-danger"
                    onclick="deleteProduct(${product.id})">Delete</button>
            </td>

        </tr>

    `).join("");
}

// TOGGLE PRODUCT VISIBILITY

function toggleProductVisibility(id) {

    const products = getData(STORAGE.products);

    const product = products.find(p => p.id === Number(id));

    if (!product) {
        notify("Product not found.");
        return;
    }

    product.visible = product.visible === false;

    saveData(STORAGE.products, products);

    renderProducts();

    notify(
        product.visible
            ? "Product is now visible."
            : "Product is now hidden."
    );
}
// OPEN PRODUCT MODAL

function openProductModal() {

    document.getElementById("productForm").reset();

    document.getElementById("editProductId").value = "";

    document.getElementById("productModalTitle").textContent =
        "Add New Product";

    document.getElementById("productAvailability").value = "true";

    document.getElementById("productModal").classList.add("active");
}

function closeProductModal() {
    document.getElementById("productModal").classList.remove("active");
}


// SAVE PRODUCT

// SAVE PRODUCT WITH AUTOMATIC STOCK AVAILABILITY

function saveProduct(event) {

    event.preventDefault();
    console.log("SAVE PRODUCT TRIGGERED");
    console.log("PRICE VALUE:", document.getElementById("productPrice").value);
    console.log("PRODUCT ID:", document.getElementById("editProductId").value);

    const products = getData(STORAGE.products);
    const id = document.getElementById("editProductId").value;

    const stock = Number(document.getElementById("productStock").value);
    const manuallyAvailable =
        document.getElementById("productAvailability").value === "true";

    if (!Number.isInteger(stock) || stock < 0) {
        notify("Enter a valid stock quantity.");
        return;
    }

    const product = {
        id: id ? Number(id) : Date.now(),
        name: document.getElementById("productName").value.trim(),
        brand: document.getElementById("productBrand").value,
        price: Number(document.getElementById("productPrice").value),
        oldPrice: Number(document.getElementById("productOldPrice").value) || 0,
        stock: stock,
        image: document.getElementById("productImage").value.trim(),
        badge: document.getElementById("productBadge").value,

        available: manuallyAvailable && stock > 0,
        visible: id
    ? products.find(p => p.id === Number(id))?.visible !== false
    : true,

        description: document.getElementById("productDescription").value.trim()
    };

    if (!product.name || !product.brand || !product.image) {
        notify("Please complete all required fields.");
        return;
    }

    if (id) {
        const index = products.findIndex(p => p.id === Number(id));

        if (index !== -1) {
            products[index] = product;
        }
    } else {
        products.push(product);
    }

    saveData(STORAGE.products, products);

    closeProductModal();

    renderProducts();
    renderDashboard();
    renderInventory();
    renderAnalytics();

    notify(
        stock === 0
            ? "Product saved as Out of Stock!"
            : "Product saved successfully!"
    );
}


// EDIT PRODUCT

function editProduct(id) {

    const products = getData(STORAGE.products);

    const product = products.find(p => p.id === id);

    if (!product) return;

    document.getElementById("editProductId").value = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productBrand").value = product.brand;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productPrice").addEventListener("input", function () {
    console.log("PRICE EDITED:", this.value);
});
    document.getElementById("productOldPrice").value = product.oldPrice;
    document.getElementById("productStock").value = product.stock;
    document.getElementById("productImage").value = product.image;
    document.getElementById("productBadge").value = product.badge;
    document.getElementById("productAvailability").value =
        String(product.available);

    document.getElementById("productDescription").value =
        product.description || "";

    document.getElementById("productModalTitle").textContent =
        "Edit Product";

    document.getElementById("productModal").classList.add("active");
}


// DELETE PRODUCT

// DELETE PRODUCT

function deleteProduct(id) {

    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    const products = getData(STORAGE.products);

    const updatedProducts = products.filter(
        product => Number(product.id) !== Number(id)
    );

    if (updatedProducts.length === products.length) {
        notify("Product not found!");
        return;
    }

    saveData(STORAGE.products, updatedProducts);

    renderProducts();
    renderDashboard();
    renderInventory();
    renderAnalytics();

    notify("Product deleted successfully!");
}


// ==========================================
// ORDER MANAGEMENT
// ==========================================

function renderOrders() {
    const orders = getData(STORAGE.orders);
    const table = document.getElementById("orderTable");

    if (!orders.length) {
        table.innerHTML = `
            <tr><td colspan="8">No orders found.</td></tr>
        `;
        return;
    }

    table.innerHTML = orders.map(order => `
        <tr>
            <td>#${escapeHTML(order.id)}</td>
            <td>${escapeHTML(order.customer)}</td>
            <td>${escapeHTML(order.product)}</td>
            <td>₹${Number(order.amount).toLocaleString("en-IN")}</td>
            <td>${escapeHTML(order.payment || "Pending")}</td>

            <td>
                <span class="status">${escapeHTML(order.status)}</span>
            </td>

            <td>
                <select onchange="updateOrderStatus('${escapeHTML(order.id)}',this.value)"
                    style="background:#222;color:white;padding:8px;border-radius:5px">
                    ${["Pending","Processing","Shipped","Delivered","Cancelled"]
                        .map(status => `
                            <option value="${status}"
                                ${order.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                </select>
            </td>

            <td>
                <button class="btn"
                    onclick="downloadInvoice('${escapeHTML(order.id)}')">
                    Download PDF
                </button>
            </td>
        </tr>
    `).join("");
}


function updateOrderStatus(id, status) {

    const orders = getData(STORAGE.orders);

    const order = orders.find(item => String(item.id) === String(id));

    if (!order) return;

    order.status = status;

    saveData(STORAGE.orders, orders);

    renderOrders();
    renderDashboard();

    notify("Order status updated!");
}


// ==========================================
// CUSTOMER MANAGEMENT
// ==========================================

function renderCustomers() {

    const customers = getData(STORAGE.customers);

    const table = document.getElementById("customerTable");

    if (!customers.length) {

        table.innerHTML = `
            <tr><td colspan="5">No customers available.</td></tr>
        `;

        return;
    }

    table.innerHTML = customers.map(customer => `

        <tr>
            <td>${escapeHTML(customer.name)}</td>
            <td>${escapeHTML(customer.email)}</td>
            <td>${escapeHTML(customer.phone || "-")}</td>
            <td>${customer.orders || 0}</td>
            <td>${escapeHTML(customer.joined || "-")}</td>
        </tr>

    `).join("");
}


// ==========================================
// WEBSITE CUSTOMIZATION
// ==========================================

function saveCustomization() {

    const settings = {

        siteName: document.getElementById("siteName").value,
        siteTagline: document.getElementById("siteTagline").value,

        heroHeading: document.getElementById("heroHeading").value,
        heroDescription: document.getElementById("heroDescription").value,
        heroImage: document.getElementById("heroImage").value,
        heroButton: document.getElementById("heroButton").value,

        promoHeading: document.getElementById("promoHeading").value,
        promoDiscount: document.getElementById("promoDiscount").value,

        footerDescription:
            document.getElementById("footerDescription").value,

        sections: {

            hero: document.getElementById("showHero").checked,
            brands: document.getElementById("showBrands").checked,
            products: document.getElementById("showProducts").checked,
            promo: document.getElementById("showPromo").checked,
            features: document.getElementById("showFeatures").checked,
            newsletter: document.getElementById("showNewsletter").checked,
            footer: document.getElementById("showFooter").checked

        }

    };

    saveData(STORAGE.customization, settings);

    notify("Website customization saved!");
}


// LOAD CUSTOMIZATION

function loadCustomization() {

    const s = getData(STORAGE.customization, null);

    if (!s) return;

    const fields = {
        siteName: s.siteName,
        siteTagline: s.siteTagline,
        heroHeading: s.heroHeading,
        heroDescription: s.heroDescription,
        heroImage: s.heroImage,
        heroButton: s.heroButton,
        promoHeading: s.promoHeading,
        promoDiscount: s.promoDiscount,
        footerDescription: s.footerDescription
    };

    Object.entries(fields).forEach(([id, value]) => {

        if (value !== undefined) {
            document.getElementById(id).value = value;
        }

    });

    if (s.sections) {

        const sectionFields = {
            hero: "showHero",
            brands: "showBrands",
            products: "showProducts",
            promo: "showPromo",
            features: "showFeatures",
            newsletter: "showNewsletter",
            footer: "showFooter"
        };

        Object.entries(sectionFields).forEach(([key, id]) => {

            if (s.sections[key] !== undefined) {
                document.getElementById(id).checked = s.sections[key];
            }

        });

    }

}


// ==========================================
// STORE SETTINGS
// ==========================================

function saveStoreSettings() {

    const settings = {

        name: document.getElementById("storeName").value,
        email: document.getElementById("storeEmail").value,
        phone: document.getElementById("storePhone").value,
        currency: document.getElementById("storeCurrency").value,
        delivery: document.getElementById("deliveryCharge").value,
        tax: document.getElementById("taxPercentage").value,
        address: document.getElementById("storeAddress").value

    };

    saveData(STORAGE.store, settings);

    notify("Store settings saved!");
}


function loadStoreSettings() {

    const s = getData(STORAGE.store, null);

    if (!s) return;

    const fields = {
        storeName: s.name,
        storeEmail: s.email,
        storePhone: s.phone,
        storeCurrency: s.currency,
        deliveryCharge: s.delivery,
        taxPercentage: s.tax,
        storeAddress: s.address
    };

    Object.entries(fields).forEach(([id, value]) => {

        if (value !== undefined) {
            document.getElementById(id).value = value;
        }

    });

}


// ==========================================
// OFFERS & DISCOUNTS
// ==========================================

function saveOffers() {

    const offers = {

        title: document.getElementById("offerTitle").value,

        percentage: document.getElementById("offerPercentage").value,

        coupon: document.getElementById("couponCode").value,

        couponDiscount:
            document.getElementById("couponDiscount").value,

        start: document.getElementById("offerStart").value,

        end: document.getElementById("offerEnd").value,

        enabled: document.getElementById("offerEnabled").checked

    };

    saveData(STORAGE.offers, offers);

    notify("Offers saved successfully!");
}


function loadOffers() {

    const s = getData(STORAGE.offers, null);

    if (!s) return;

    document.getElementById("offerTitle").value = s.title;
    document.getElementById("offerPercentage").value = s.percentage;
    document.getElementById("couponCode").value = s.coupon;
    document.getElementById("couponDiscount").value = s.couponDiscount;
    document.getElementById("offerStart").value = s.start;
    document.getElementById("offerEnd").value = s.end;
    document.getElementById("offerEnabled").checked = s.enabled;

}


// ==========================================
// APPEARANCE & THEME
// ==========================================

function saveAppearance() {

    const appearance = {

        primary: document.getElementById("primaryColor").value,

        secondary: document.getElementById("secondaryColor").value,

        background: document.getElementById("backgroundColor").value,

        card: document.getElementById("cardColor").value,

        text: document.getElementById("textColor").value,

        font: document.getElementById("fontFamily").value,

        animations: document.getElementById("enableAnimations").checked,

        hover: document.getElementById("enableHover").checked

    };

    saveData(STORAGE.appearance, appearance);

    notify("Appearance settings saved!");
}


function loadAppearance() {

    const s = getData(STORAGE.appearance, null);

    if (!s) return;

    document.getElementById("primaryColor").value = s.primary;
    document.getElementById("secondaryColor").value = s.secondary;
    document.getElementById("backgroundColor").value = s.background;
    document.getElementById("cardColor").value = s.card;
    document.getElementById("textColor").value = s.text;
    document.getElementById("fontFamily").value = s.font;
    document.getElementById("enableAnimations").checked = s.animations;
    document.getElementById("enableHover").checked = s.hover;

}


function resetAppearance() {

    if (!confirm("Reset appearance settings to default?")) return;

    localStorage.removeItem(STORAGE.appearance);

    loadAppearance();

    notify("Default appearance restored. Save to apply your settings.");
}


// ==========================================
// ADMIN PROFILE
// ==========================================

function loadAdminProfile() {

    const profile = getData(STORAGE.profile, {
        name: "Administrator",
        email: ""
    });

    document.getElementById("adminName").value = profile.name;
    document.getElementById("adminEmail").value = profile.email;

    document.getElementById("adminAvatar").textContent =
        profile.name.charAt(0).toUpperCase();

}


function saveAdminProfile() {

    const name = document.getElementById("adminName").value.trim();

    const email = document.getElementById("adminEmail").value.trim();

    const password = document.getElementById("adminPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (!name || !email) {
        notify("Please enter your name and email.");
        return;
    }

    if (password || confirmPassword) {

        notify("Password changes require secure backend authentication.");
        return;

    }

    saveData(STORAGE.profile, { name, email });

    loadAdminProfile();

    notify("Admin profile updated!");
}


// ==========================================
// LOGOUT
// ==========================================

async function logoutAdmin() {
    if (!confirm("Are you sure you want to logout?")) return;

    const { error } = await window.supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed. Please try again.");
        return;
    }

    window.location.href = "login.html";
}


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    loadCustomization();

    loadStoreSettings();

    loadOffers();

    loadAppearance();

    loadAdminProfile();

    renderDashboard();

    renderProducts();

    renderOrders();

    renderCustomers();

    console.log("MOBIWORLD Admin Dashboard Initialized!");

});
// ==========================================
// MOBIWORLD PREMIUM FEATURES
// ==========================================


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getCompletedOrders() {
    return getData(STORAGE.orders).filter(order =>
        String(order.status).toLowerCase() !== "cancelled"
    );
}

function formatRupees(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function getProductStock(product) {
    return Math.max(0, Number(product.stock || 0));
}

function getStockStatus(product) {

    const stock = getProductStock(product);

    if (!product.available || stock === 0) {
        return "Out of Stock";
    }

    if (stock <= 5) {
        return "Low Stock";
    }

    return "In Stock";
}


// ==========================================
// ADVANCED ANALYTICS
// ==========================================

let salesChartInstance = null;

function renderAnalytics() {

    const products = getData(STORAGE.products);
    const orders = getCompletedOrders();

    const revenue = orders.reduce((sum, order) =>
        sum + Number(order.amount || 0), 0
    );

    const averageOrder = orders.length
        ? revenue / orders.length
        : 0;

    const lowStock = products.filter(product =>
        product.available && getProductStock(product) > 0 &&
        getProductStock(product) <= 5
    ).length;

    const outOfStock = products.filter(product =>
        !product.available || getProductStock(product) === 0
    ).length;

    document.getElementById("analyticsRevenue").textContent =
        formatRupees(revenue);

    document.getElementById("analyticsAOV").textContent =
        formatRupees(averageOrder);

    document.getElementById("analyticsLowStock").textContent =
        lowStock;

    document.getElementById("analyticsOutStock").textContent =
        outOfStock;

    renderSalesChart();
}


// ==========================================
// SALES CHART
// ==========================================

function renderSalesChart() {

    const canvas = document.getElementById("salesChart");

    if (!canvas || typeof Chart === "undefined") return;

    const orders = getCompletedOrders();

    const monthlySales = {};

    for (let i = 5; i >= 0; i--) {

        const date = new Date();

        date.setMonth(date.getMonth() - i);

        const key = date.toLocaleString("en-IN", {
            month: "short",
            year: "numeric"
        });

        monthlySales[key] = 0;
    }

    orders.forEach(order => {

        const rawDate = order.date || order.createdAt ||
            order.created_at || order.timestamp;

        const orderDate = rawDate
            ? new Date(rawDate)
            : null;

        if (!orderDate || isNaN(orderDate.getTime())) return;

        const key = orderDate.toLocaleString("en-IN", {
            month: "short",
            year: "numeric"
        });

        if (Object.prototype.hasOwnProperty.call(monthlySales, key)) {
            monthlySales[key] += Number(order.amount || 0);
        }

    });

    if (salesChartInstance) {
        salesChartInstance.destroy();
    }

    salesChartInstance = new Chart(canvas, {

        type: "line",

        data: {

            labels: Object.keys(monthlySales),

            datasets: [{

                label: "Revenue",

                data: Object.values(monthlySales),

                borderColor: "#a855f7",

                backgroundColor: "rgba(168,85,247,0.15)",

                fill: true,

                tension: 0.4,

                borderWidth: 3,

                pointRadius: 5

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }

            },

            scales: {

                x: {
                    ticks: {
                        color: "#aaaaaa"
                    },
                    grid: {
                        display: false
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#aaaaaa",
                        callback: value => "₹" +
                            Number(value).toLocaleString("en-IN")
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                }

            }

        }

    });

}


// ==========================================
// INVENTORY MANAGEMENT
// ==========================================

function renderInventory() {

    const products = getData(STORAGE.products);

    const totalUnits = products.reduce((sum, product) =>
        sum + getProductStock(product), 0
    );

    const lowStock = products.filter(product =>
        product.available &&
        getProductStock(product) > 0 &&
        getProductStock(product) <= 5
    );

    const outOfStock = products.filter(product =>
        !product.available || getProductStock(product) === 0
    );

    document.getElementById("inventoryUnits").textContent =
        totalUnits;

    document.getElementById("inventoryRestock").textContent =
        lowStock.length;

    const table = document.getElementById("inventoryTable");

    if (!table) return;

    if (!products.length) {

        table.innerHTML = `
            <tr>
                <td colspan="5">No products available.</td>
            </tr>
        `;

        return;
    }

    table.innerHTML = products.map(product => {

        const stock = getProductStock(product);
        const status = getStockStatus(product);

        let statusClass = "completed";

        if (status === "Low Stock") {
            statusClass = "warning";
        }

        if (status === "Out of Stock") {
            statusClass = "cancelled";
        }

        return `

            <tr>

                <td>${escapeHTML(product.name)}</td>

                <td>${escapeHTML(
                    String(product.brand || "").toUpperCase()
                )}</td>

                <td>${stock} units</td>

                <td>
                    <span class="status ${statusClass}">
                        ${status}
                    </span>
                </td>

                <td>
                    <button class="btn"
                        onclick="editProduct(${Number(product.id)})">
                        Update Stock
                    </button>
                </td>

            </tr>

        `;

    }).join("");

    if (outOfStock.length) {
        console.warn(
            "MOBIWORLD inventory alert:",
            outOfStock.length,
            "products are out of stock."
        );
    }

}


// ==========================================
// CSV EXPORT SYSTEM
// ==========================================

function downloadCSV(filename, rows) {

    if (!rows.length) {
        notify("No data available to export.");
        return;
    }

    const csv = rows.map(row =>
        row.map(value => {

            const text = String(value ?? "");

            return `"${text.replace(/"/g, '""')}"`;

        }).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    notify("CSV exported successfully!");
}


// ==========================================
// EXPORT PRODUCTS
// ==========================================

function exportProducts() {

    const products = getData(STORAGE.products);

    const rows = [

        [
            "ID",
            "Product Name",
            "Brand",
            "Price",
            "Original Price",
            "Stock",
            "Availability",
            "Badge"
        ],

        ...products.map(product => [

            product.id,
            product.name,
            product.brand,
            product.price,
            product.oldPrice,
            product.stock,
            product.available ? "Available" : "Unavailable",
            product.badge

        ])

    ];

    downloadCSV("mobiworld-products.csv", rows);

}


// ==========================================
// EXPORT ORDERS
// ==========================================

function exportOrders() {

    const orders = getData(STORAGE.orders);

    const rows = [

        [
            "Order ID",
            "Customer",
            "Product",
            "Amount",
            "Payment",
            "Status",
            "Date"
        ],

        ...orders.map(order => [

            order.id,
            order.customer,
            order.product,
            order.amount,
            order.payment,
            order.status,
            order.date || order.createdAt || order.created_at || ""

        ])

    ];

    downloadCSV("mobiworld-orders.csv", rows);

}


// ==========================================
// EXPORT CUSTOMERS
// ==========================================

function exportCustomers() {

    const customers = getData(STORAGE.customers);

    const rows = [

        [
            "Name",
            "Email",
            "Phone",
            "Orders",
            "Joined"
        ],

        ...customers.map(customer => [

            customer.name,
            customer.email,
            customer.phone,
            customer.orders,
            customer.joined

        ])

    ];

    downloadCSV("mobiworld-customers.csv", rows);

}


// ==========================================
// GENERAL EXPORT BUTTON
// ==========================================

function exportData(type) {

    if (type === "products") {
        exportProducts();
    }

    if (type === "orders") {
        exportOrders();
    }

    if (type === "customers") {
        exportCustomers();
    }

}


// ==========================================
// SALES SUMMARY REPORT
// ==========================================

function exportSalesSummary() {

    const orders = getCompletedOrders();
    const products = getData(STORAGE.products);

    const revenue = orders.reduce((sum, order) =>
        sum + Number(order.amount || 0), 0
    );

    const averageOrder = orders.length
        ? revenue / orders.length
        : 0;

    const totalUnits = products.reduce((sum, product) =>
        sum + getProductStock(product), 0
    );

    const lowStock = products.filter(product =>
        product.available &&
        getProductStock(product) > 0 &&
        getProductStock(product) <= 5
    ).length;

    const outOfStock = products.filter(product =>
        !product.available || getProductStock(product) === 0
    ).length;

    const report = [

        ["MOBIWORLD SALES REPORT"],
        ["Generated", new Date().toLocaleString("en-IN")],
        [],
        ["Total Orders", orders.length],
        ["Completed/Active Revenue", revenue],
        ["Average Order Value", averageOrder],
        ["Total Products", products.length],
        ["Total Units in Stock", totalUnits],
        ["Low Stock Products", lowStock],
        ["Out of Stock Products", outOfStock]

    ];

    downloadCSV("mobiworld-sales-report.csv", report);

}


// ==========================================
// REFRESH ALL PREMIUM DATA
// ==========================================

function refreshPremiumDashboard() {

    renderAnalytics();

    renderInventory();

    renderDashboard();

    notify("Reports and inventory refreshed!");

}
function downloadInvoice(orderId) {
    const orders = getData(STORAGE.orders);

    const order = orders.find(
        item => String(item.id) === String(orderId)
    );

    if (!order) {
        alert("Order not found!");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library not loaded. Please refresh the page.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const store = getData(STORAGE.store) || {};

    const storeName = store.name || "MOBIWORLD";
    const storeEmail = store.email || "";
    const storePhone = store.phone || "";
    const storeAddress = store.address || "";

    const invoiceDate = order.date || order.createdAt ||
        order.created_at || new Date().toLocaleDateString("en-IN");

    const amount = Number(order.amount) || 0;

    // Header
    doc.setFillColor(25, 20, 45);
    doc.rect(0, 0, 210, 45, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text(storeName, 20, 22);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("SMARTPHONE STORE", 20, 32);

    // Invoice details
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 20, 65);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    doc.text(`Invoice Number: INV-${order.id}`, 20, 78);
    doc.text(`Invoice Date: ${invoiceDate}`, 20, 86);

    // Store information
    doc.setFont("helvetica", "bold");
    doc.text("STORE DETAILS", 120, 65);

    doc.setFont("helvetica", "normal");
    doc.text(storeName, 120, 75);

    if (storeAddress) doc.text(String(storeAddress), 120, 83);
    if (storeEmail) doc.text(String(storeEmail), 120, 91);
    if (storePhone) doc.text(String(storePhone), 120, 99);

    // Customer details
    doc.setFont("helvetica", "bold");
    doc.text("BILL TO", 20, 115);

    doc.setFont("helvetica", "normal");
    doc.text(String(order.customer || "Customer"), 20, 125);

    // Product table
    doc.setFillColor(245, 242, 250);
    doc.rect(20, 140, 170, 12, "F");

    doc.setFont("helvetica", "bold");
    doc.text("PRODUCT", 25, 148);
    doc.text("AMOUNT", 165, 148);

    doc.setFont("helvetica", "normal");
    doc.text(String(order.product || "Product"), 25, 165);
    doc.text(`INR ${amount.toLocaleString("en-IN")}`, 165, 165);

    // Total
    doc.setDrawColor(180, 180, 180);
    doc.line(20, 180, 190, 180);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("TOTAL", 120, 195);
    doc.text(`INR ${amount.toLocaleString("en-IN")}`, 165, 195);

    // Payment and order status
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    doc.text(`Payment Method: ${order.payment || "Pending"}`, 20, 215);
    doc.text(`Order Status: ${order.status || "Pending"}`, 20, 225);

    // Footer
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Thank you for shopping with MOBIWORLD!", 105, 260, {
        align: "center"
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Generated electronically by MOBIWORLD.", 105, 270, {
        align: "center"
    });

    doc.save(`MOBIWORLD-Invoice-${order.id}.pdf`);
}
