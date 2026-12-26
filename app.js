document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_TX_KEY = 'df_prj_002_transactions';
    const STORAGE_STOCK_KEY = 'df_prj_002_products';

    const DEFAULT_PRODUCTS = [
        { id: 1, name: 'Kopi Susu Gula Aren', category: 'Minuman', price: 22000, stock: 30 },
        { id: 2, name: 'Americano Dingin', category: 'Minuman', price: 18000, stock: 25 },
        { id: 3, name: 'Matcha Latte', category: 'Minuman', price: 28000, stock: 18 },
        { id: 4, name: 'Croissant Butter', category: 'Roti', price: 20000, stock: 14 },
        { id: 5, name: 'Roti Bakar Cokelat', category: 'Roti', price: 16000, stock: 20 },
        { id: 6, name: 'Nasi Goreng Kampung', category: 'Makanan', price: 32000, stock: 15 },
        { id: 7, name: 'Mie Tek-Tek', category: 'Makanan', price: 25000, stock: 16 },
        { id: 8, name: 'French Fries', category: 'Snack', price: 18000, stock: 22 },
    ];

    function readJson(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function writeJson(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Safe fallback when browser restricts storage
        }
    }

    const fmt = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');

    let products = readJson(STORAGE_STOCK_KEY, DEFAULT_PRODUCTS);
    let transactions = readJson(STORAGE_TX_KEY, []);
    let cart = [];
    let activeCategory = 'Semua';
    let lastReceipt = null;

    const searchEl = document.getElementById('search');
    const catFiltersEl = document.getElementById('category-filters');
    const productListEl = document.getElementById('product-list');
    const productCountEl = document.getElementById('product-count');
    const cartListEl = document.getElementById('cart-list');
    const cartEmptyEl = document.getElementById('cart-empty');
    const discountEl = document.getElementById('discount');
    const taxEl = document.getElementById('tax');
    const subtotalEl = document.getElementById('subtotal-val');
    const discountValEl = document.getElementById('discount-val');
    const taxValEl = document.getElementById('tax-val');
    const totalEl = document.getElementById('total-val');
    const amountEl = document.getElementById('amount');
    const changeEl = document.getElementById('change');
    const statusEl = document.getElementById('status-msg');
    const receiptEl = document.getElementById('receipt-container');
    const historyEl = document.getElementById('history-list');
    const kpiCountEl = document.getElementById('kpi-count');
    const kpiRevEl = document.getElementById('kpi-revenue');

    function showStatus(text, isError = false) {
        statusEl.textContent = text;
        statusEl.classList.remove('hidden', 'error');
        if (isError) statusEl.classList.add('error');
    }

    function calcTotals() {
        const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
        const discPct = Math.max(0, Math.min(100, Number(discountEl.value) || 0));
        const taxPct = Math.max(0, Math.min(50, Number(taxEl.value) || 0));
        const discount = Math.round(subtotal * (discPct / 100));
        const afterDisc = subtotal - discount;
        const tax = Math.round(afterDisc * (taxPct / 100));
        const total = afterDisc + tax;
        const paid = Number(amountEl.value) || 0;
        const change = paid - total;
        return { subtotal, discPct, discount, taxPct, tax, total, paid, change };
    }

    function renderCategories() {
        const cats = ['Semua', ...new Set(products.map((p) => p.category))];
        catFiltersEl.innerHTML = '';
        cats.forEach((cat) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip-btn' + (activeCategory === cat ? ' active' : '');
            btn.textContent = cat;
            btn.addEventListener('click', () => {
                activeCategory = cat;
                renderCategories();
                renderProducts();
            });
            catFiltersEl.appendChild(btn);
        });
    }

    function renderProducts() {
        const q = (searchEl.value || '').trim().toLowerCase();
        const filtered = products.filter((p) => {
            const catOk = activeCategory === 'Semua' || p.category === activeCategory;
            const searchOk = q === '' || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
            return catOk && searchOk;
        });

        productCountEl.textContent = `${filtered.length} item`;
        productListEl.innerHTML = '';

        filtered.forEach((product) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'product-card';
            btn.disabled = product.stock <= 0;
            btn.innerHTML = `
                <span class="product-cat">${product.category}</span>
                <span class="product-name">${product.name}</span>
                <span class="product-price">${fmt(product.price)}</span>
                <span class="product-stock">Stok: ${product.stock}</span>
            `;
            btn.addEventListener('click', () => addToCart(product.id));
            productListEl.appendChild(btn);
        });
    }

    function addToCart(productId) {
        const prod = products.find((p) => p.id === productId);
        if (!prod || prod.stock <= 0) return;

        const existing = cart.find((c) => c.id === productId);
        if (existing) {
            if (existing.qty >= prod.stock) {
                showStatus(`Stok ${prod.name} tersisa ${prod.stock}.`, true);
                return;
            }
            existing.qty += 1;
        } else {
            cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
        }
        statusEl.classList.add('hidden');
        renderCart();
    }

    function changeQty(productId, delta) {
        const item = cart.find((c) => c.id === productId);
        const prod = products.find((p) => p.id === productId);
        if (!item) return;

        const next = item.qty + delta;
        if (next <= 0) {
            cart = cart.filter((c) => c.id !== productId);
        } else if (prod && next > prod.stock) {
            showStatus(`Stok maksimal ${prod.stock}.`, true);
            return;
        } else {
            item.qty = next;
        }
        renderCart();
    }

    function renderCart() {
        cartListEl.innerHTML = '';
        cartEmptyEl.classList.toggle('hidden', cart.length > 0);

        cart.forEach((item) => {
            const li = document.createElement('li');
            li.className = 'cart-item';
            li.innerHTML = `
                <div class="cart-item-info">
                    <strong>${item.name}</strong>
                    <span>${fmt(item.price)} x ${item.qty} = ${fmt(item.price * item.qty)}</span>
                </div>
                <div class="qty-ctrl">
                    <button type="button" class="qty-btn" data-act="dec" aria-label="Kurangi">-</button>
                    <span>${item.qty}</span>
                    <button type="button" class="qty-btn" data-act="inc" aria-label="Tambah">+</button>
                    <button type="button" class="qty-btn del" data-act="del" aria-label="Hapus">x</button>
                </div>
            `;
            li.querySelector('[data-act="dec"]').addEventListener('click', () => changeQty(item.id, -1));
            li.querySelector('[data-act="inc"]').addEventListener('click', () => changeQty(item.id, 1));
            li.querySelector('[data-act="del"]').addEventListener('click', () => changeQty(item.id, -item.qty));
            cartListEl.appendChild(li);
        });

        updateSummary();
    }

    function updateSummary() {
        const t = calcTotals();
        subtotalEl.textContent = fmt(t.subtotal);
        discountValEl.textContent = '-' + fmt(t.discount);
        taxValEl.textContent = fmt(t.tax);
        totalEl.textContent = fmt(t.total);

        if (t.total > 0 && t.paid > 0 && t.change < 0) {
            changeEl.textContent = `Kurang: ${fmt(Math.abs(t.change))}`;
            changeEl.classList.add('short');
        } else {
            changeEl.textContent = `Kembalian: ${fmt(Math.max(0, t.change))}`;
            changeEl.classList.remove('short');
        }
    }

    function renderReceipt(tx) {
        if (!tx) {
            receiptEl.classList.add('hidden');
            return;
        }
        receiptEl.innerHTML = `
            <h3>STRUK PEMBAYARAN</h3>
            <div style="text-align:center;color:#A1A1AA;font-size:11px;">${tx.id} · ${tx.time}</div>
            <ul>
                ${tx.items.map((i) => `<li><span>${i.name} x${i.qty}</span><span>${fmt(i.price * i.qty)}</span></li>`).join('')}
            </ul>
            <div>Subtotal: ${fmt(tx.subtotal)}</div>
            <div>Diskon (${tx.discPct}%): -${fmt(tx.discount)}</div>
            <div>PPN (${tx.taxPct}%): ${fmt(tx.tax)}</div>
            <div style="font-weight:700;margin-top:4px;">TOTAL: ${fmt(tx.total)}</div>
            <div>Bayar: ${fmt(tx.paid)} | Kembali: ${fmt(tx.change)}</div>
        `;
        receiptEl.classList.remove('hidden');
    }

    function renderHistory() {
        kpiCountEl.textContent = String(transactions.length);
        const sum = transactions.reduce((s, tx) => s + tx.total, 0);
        kpiRevEl.textContent = fmt(sum);

        if (transactions.length === 0) {
            historyEl.innerHTML = '<p class="empty-msg">Belum ada transaksi tersimpan.</p>';
            return;
        }

        historyEl.innerHTML = transactions.slice().reverse().map((tx) => `
            <div class="history-card">
                <div class="history-head">
                    <span>${tx.id}</span>
                    <span style="color:#4ADE80;">${fmt(tx.total)}</span>
                </div>
                <div class="history-meta">${tx.time} · ${tx.items.reduce((s, i) => s + i.qty, 0)} item · Bayar ${fmt(tx.paid)} · Kembali ${fmt(tx.change)}</div>
            </div>
        `).join('');
    }

    // Wire ALL controls!
    searchEl.addEventListener('input', renderProducts);
    discountEl.addEventListener('input', updateSummary);
    taxEl.addEventListener('input', updateSummary);
    amountEl.addEventListener('input', updateSummary);

    document.querySelectorAll('[data-cash]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const t = calcTotals();
            amountEl.value = btn.dataset.cash === 'exact' ? t.total : Number(btn.dataset.cash);
            updateSummary();
        });
    });

    document.getElementById('clear-cart').addEventListener('click', () => {
        cart = [];
        amountEl.value = '';
        renderCart();
        showStatus('Keranjang dikosongkan.');
    });

    document.getElementById('pay').addEventListener('click', () => {
        if (cart.length === 0) {
            showStatus('Keranjang masih kosong. Klik produk terlebih dahulu.', true);
            return;
        }
        const t = calcTotals();
        if (t.paid < t.total) {
            showStatus(`Uang kurang ${fmt(t.total - t.paid)}.`, true);
            return;
        }

        const tx = {
            id: 'TRX-' + String(transactions.length + 1).padStart(3, '0'),
            time: new Date().toLocaleTimeString('id-ID'),
            items: cart.map((c) => ({ ...c })),
            ...t,
        };

        cart.forEach((c) => {
            const p = products.find((x) => x.id === c.id);
            if (p) p.stock = Math.max(0, p.stock - c.qty);
        });

        transactions.push(tx);
        lastReceipt = tx;
        writeJson(STORAGE_TX_KEY, transactions);
        writeJson(STORAGE_STOCK_KEY, products);

        cart = [];
        amountEl.value = '';
        renderProducts();
        renderCart();
        renderReceipt(tx);
        renderHistory();
        showStatus(`Pembayaran berhasil (${tx.id}). Kembalian: ${fmt(tx.change)}.`);
    });

    document.getElementById('print-receipt').addEventListener('click', () => {
        if (lastReceipt) {
            renderReceipt(lastReceipt);
            showStatus(`Struk ${lastReceipt.id} siap dicetak.`);
            try { window.print(); } catch { /* ignore in strict sandboxes */ }
        } else if (cart.length > 0) {
            const t = calcTotals();
            renderReceipt({ id: 'DRAFT', time: new Date().toLocaleTimeString('id-ID'), items: cart.map((c) => ({ ...c })), ...t });
            showStatus('Menampilkan pratinjau struk sementara.');
        } else {
            showStatus('Belum ada transaksi atau item untuk dicetak.', true);
        }
    });

    document.getElementById('clear-history').addEventListener('click', () => {
        transactions = [];
        products = DEFAULT_PRODUCTS.map((p) => ({ ...p }));
        writeJson(STORAGE_TX_KEY, transactions);
        writeJson(STORAGE_STOCK_KEY, products);
        renderProducts();
        renderHistory();
        receiptEl.classList.add('hidden');
        showStatus('Riwayat dan stok di-reset ke kondisi awal.');
    });

    document.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            document.querySelectorAll('[data-tab]').forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            document.getElementById('tab-pos').classList.toggle('hidden', tab !== 'pos');
            document.getElementById('tab-history').classList.toggle('hidden', tab !== 'history');
        });
    });

    renderCategories();
    renderProducts();
    renderCart();
    renderHistory();
});
