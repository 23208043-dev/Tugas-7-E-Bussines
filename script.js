
/* =====================================
   NÉVORA - E-COMMERCE JAVASCRIPT
   Front-end simulation
===================================== */

/* DATA PRODUK */
const PRODUCTS = [
    {
        id: 1,
        name: "Serene Morning",
        category: "Reed Diffuser",
        price: 89000,
        description: "Aroma lembut untuk suasana pagi yang tenang.",
        image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80"
    },
    {
        id: 2,
        name: "Warm Amber",
        category: "Reed Diffuser",
        price: 95000,
        description: "Nuansa hangat dan elegan untuk ruang keluarga.",
        image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80"
    },
    {
        id: 3,
        name: "Fresh Linen",
        category: "Room Spray",
        price: 65000,
        description: "Kesegaran bersih untuk menyegarkan ruangan.",
        image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80"
    },
    {
        id: 4,
        name: "Citrus Bloom",
        category: "Room Spray",
        price: 69000,
        description: "Aroma citrus cerah yang terasa menyegarkan.",
        image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80"
    },
    {
        id: 5,
        name: "Vanilla Cloud",
        category: "Wax Melt",
        price: 45000,
        description: "Aroma vanilla manis untuk suasana nyaman.",
        image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80"
    },
    {
        id: 6,
        name: "Sandalwood Calm",
        category: "Wax Melt",
        price: 49000,
        description: "Aroma kayu yang lembut dan menenangkan.",
        image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80"
    }
];

/* LOCAL STORAGE */
const CART_KEY = "nevora_cart";
const ORDER_KEY = "nevora_last_order";

/* FORMAT RUPIAH */
function rupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

/* MENGAMBIL DATA KERANJANG */
function getCart() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(CART_KEY) || "[]"
        );

        if (!Array.isArray(saved)) return [];

        return saved
            .map(item => ({
                productId: Number(item.productId),
                quantity: Math.floor(Number(item.quantity))
            }))
            .filter(item =>
                Number.isInteger(item.productId) &&
                item.quantity > 0 &&
                PRODUCTS.some(product => product.id === item.productId)
            );

    } catch (error) {
        return [];
    }
}

/* MENYIMPAN DATA KERANJANG */
function saveCart(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
        return true;
    } catch (error) {
        alert("Keranjang tidak dapat disimpan. Periksa pengaturan browser.");
        return false;
    }
}

/* MEMPERBARUI JUMLAH KERANJANG */
function updateCartCount() {
    const count = getCart().reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    document.querySelectorAll("#cart-count").forEach(element => {
        element.textContent = count;
    });
}

/* MEMBUAT KARTU PRODUK */
function productCard(product) {
    return `
        <article class="product-card">
            <div class="product-image">
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.onerror=null; this.style.display='none'; this.parentElement.textContent='NÉVORA';"
                >
            </div>

            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3>${product.name}</h3>
                <p>${product.description}</p>

                <div class="product-price">
                    ${rupiah(product.price)}
                </div>

                <button
                    class="btn add-to-cart"
                    type="button"
                    data-product-id="${product.id}"
                >
                    Tambahkan ke Keranjang
                </button>
            </div>
        </article>
    `;
}

/* MENAMPILKAN PRODUK */
function renderProducts(targetId, products) {
    const target = document.getElementById(targetId);

    if (!target) return;

    if (products.length === 0) {
        target.innerHTML = `
            <p class="empty-state">Produk tidak ditemukan.</p>
        `;
        return;
    }

    target.innerHTML = products.map(productCard).join("");
}

/* MENAMBAHKAN PRODUK KE KERANJANG */
function addToCart(productId) {
    const product = PRODUCTS.find(
        item => item.id === Number(productId)
    );

    if (!product) return;

    const cart = getCart();

    const existing = cart.find(
        item => item.productId === product.id
    );

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            productId: product.id,
            quantity: 1
        });
    }

    if (saveCart(cart)) {
        alert(product.name + " berhasil ditambahkan ke keranjang.");
    }
}

/* DETAIL PRODUK DALAM KERANJANG */
function cartDetails() {
    return getCart()
        .map(item => {
            const product = PRODUCTS.find(
                product => product.id === item.productId
            );

            if (!product) return null;

            return {
                ...product,
                quantity: item.quantity,
                subtotal: product.price * item.quantity
            };
        })
        .filter(Boolean);
}

/* MENGUBAH JUMLAH PRODUK */
function changeQuantity(productId, change) {
    const cart = getCart();

    const item = cart.find(
        row => row.productId === Number(productId)
    );

    if (!item) return;

    item.quantity += change;

    const updatedCart = cart.filter(
        row => row.quantity > 0
    );

    if (saveCart(updatedCart)) {
        renderCart();
        renderCheckoutSummary();
    }
}

/* MENGHAPUS PRODUK */
function removeFromCart(productId) {
    const updatedCart = getCart().filter(
        item => item.productId !== Number(productId)
    );

    if (saveCart(updatedCart)) {
        renderCart();
        renderCheckoutSummary();
    }
}

/* MENAMPILKAN KERANJANG */
function renderCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const items = cartDetails();

    const total = items.reduce(
        (sum, item) => sum + item.subtotal,
        0
    );

    if (items.length === 0) {
        container.innerHTML = `
            <p class="empty-state">
                Keranjang Anda masih kosong.
                Silakan pilih produk terlebih dahulu.
            </p>
        `;
    } else {
        container.innerHTML = items.map(item => `
            <article class="cart-row">
                <div>
                    <h3>${item.name}</h3>
                    <p>${item.category} · ${rupiah(item.price)}</p>
                    <strong>${rupiah(item.subtotal)}</strong>
                </div>

                <div class="quantity-controls">
                    <button
                        type="button"
                        data-action="decrease"
                        data-id="${item.id}"
                        aria-label="Kurangi jumlah ${item.name}"
                    >−</button>

                    <span>${item.quantity}</span>

                    <button
                        type="button"
                        data-action="increase"
                        data-id="${item.id}"
                        aria-label="Tambah jumlah ${item.name}"
                    >+</button>
                </div>

                <button
                    class="remove-button"
                    type="button"
                    data-action="remove"
                    data-id="${item.id}"
                >
                    Hapus
                </button>
            </article>
        `).join("");
    }

    const subtotal = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");

    if (subtotal) subtotal.textContent = rupiah(total);
    if (totalElement) totalElement.textContent = rupiah(total);

    const checkoutButton = document.getElementById("checkout-button");

    if (checkoutButton) {
        const empty = items.length === 0;

        checkoutButton.setAttribute(
            "aria-disabled",
            empty ? "true" : "false"
        );

        checkoutButton.style.opacity = empty ? ".45" : "1";
        checkoutButton.style.pointerEvents = empty ? "none" : "auto";
    }
}

/* RINGKASAN CHECKOUT */
function renderCheckoutSummary() {
    const container = document.getElementById("checkout-items");

    if (!container) return;

    const items = cartDetails();

    const total = items.reduce(
        (sum, item) => sum + item.subtotal,
        0
    );

    if (items.length === 0) {
        container.innerHTML = `
            <p class="empty-state">
                Belum ada produk di keranjang.
            </p>
        `;
    } else {
        container.innerHTML = items.map(item => `
            <p class="summary-line">
                <span>${item.name} × ${item.quantity}</span>
                <strong>${rupiah(item.subtotal)}</strong>
            </p>
        `).join("");
    }

    const totalElement = document.getElementById("checkout-total");

    if (totalElement) {
        totalElement.textContent = rupiah(total);
    }
}

/* PROSES CHECKOUT */
function handleCheckout(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const message = document.getElementById("checkout-message");

    const showMessage = (text, color) => {
        if (!message) return;
        message.textContent = text;
        message.style.color = color;
    };

    const items = cartDetails();

    if (items.length === 0) {
        showMessage(
            "Keranjang masih kosong. Silakan pilih produk terlebih dahulu.",
            "#a33"
        );
        return;
    }

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const email = document.getElementById("customer-email").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage("Format email belum benar.", "#a33");
        return;
    }

    if (!/^[0-9+()\-\s]{8,20}$/.test(phone)) {
        showMessage("Masukkan nomor telepon yang valid.", "#a33");
        return;
    }

    const order = {
        orderId: "NV" + Date.now(),

        customer: {
            name: document.getElementById("customer-name").value.trim(),
            email: email,
            phone: phone,
            address: document.getElementById("customer-address").value.trim()
        },

        paymentMethod: document.getElementById("payment-method").value,

        items: items,

        total: items.reduce(
            (sum, item) => sum + item.subtotal,
            0
        ),

        orderStatus: "PENDING",
        paymentStatus: "PENDING",
        createdAt: new Date().toISOString()
    };

    try {
        localStorage.setItem(ORDER_KEY, JSON.stringify(order));
        localStorage.removeItem(CART_KEY);
    } catch (error) {
        showMessage(
            "Pesanan tidak dapat disimpan. Periksa pengaturan browser.",
            "#a33"
        );
        return;
    }

    updateCartCount();

    showMessage(
        `Pesanan ${order.orderId} berhasil dibuat sebagai simulasi. Status pembayaran: PENDING.`,
        "#386641"
    );

    form.reset();
    renderCheckoutSummary();

    alert(
        "Pesanan berhasil dibuat!\n" +
        "Nomor pesanan: " + order.orderId + "\n" +
        "Total: " + rupiah(order.total) + "\n\n" +
        "Ini hanya simulasi front-end. Belum ada pembayaran nyata."
    );
}

/* =====================================
   MENJALANKAN FUNGSI SAAT HALAMAN DIBUKA
===================================== */

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();

    /* PRODUK UNGGULAN */
    renderProducts("featured-products", PRODUCTS.slice(0, 3));

    /* KATALOG PRODUK */
    renderProducts("product-list", PRODUCTS);

    /* FILTER KATEGORI */
    const filter = document.getElementById("category-filter");

    if (filter) {
        filter.addEventListener("change", () => {
            const selected = filter.value;

            const filteredProducts = selected === "all"
                ? PRODUCTS
                : PRODUCTS.filter(
                    product => product.category === selected
                );

            renderProducts("product-list", filteredProducts);
        });
    }

    /* EVENT TOMBOL */
    document.addEventListener("click", event => {
        const addButton = event.target.closest(".add-to-cart");

        if (addButton) {
            addToCart(addButton.dataset.productId);
            return;
        }

        const actionButton = event.target.closest("[data-action]");

        if (!actionButton) return;

        const id = actionButton.dataset.id;
        const action = actionButton.dataset.action;

        if (action === "increase") {
            changeQuantity(id, 1);
        } else if (action === "decrease") {
            changeQuantity(id, -1);
        } else if (action === "remove") {
            removeFromCart(id);
        }
    });

    /* TAMPILKAN KERANJANG DAN CHECKOUT */
    renderCart();
    renderCheckoutSummary();

    /* FORM CHECKOUT */
    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", handleCheckout);
    }
});
