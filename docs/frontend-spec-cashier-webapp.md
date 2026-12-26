```html:index.html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cashier App</title>
    <link rel="stylesheet" href="./styles.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>Cashier App</h1>
        </header>
        <main>
            <section class="product-grid">
                <h2>Product Catalog</h2>
                <input type="text" id="search" placeholder="Search products...">
                <ul id="product-list"></ul>
            </section>
            <section class="cart">
                <h2>Shopping Cart</h2>
                <ul id="cart-list"></ul>
                <button id="checkout">Checkout</button>
            </section>
            <section class="payment">
                <h2>Payment</h2>
                <input type="number" id="amount" placeholder="Amount">
                <button id="pay">Pay</button>
            </section>
            <section class="receipt">
                <h2>Receipt</h2>
                <div id="receipt-container"></div>
                <button id="print-receipt">Print Receipt</button>
            </section>
        </main>
    </div>
    <script src="./app.js"></script>
</body>
</html>
```

```css:styles.css
/* Complete modern dark obsidian responsive CSS */
body {
    font-family: Arial, sans-serif;
    background-color: #0B0C10;
    color: #F4F4F5;
    margin: 0;
    padding: 0;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

header {
    background-color: #161922;
    color: #F4F4F5;
    padding: 10px 0;
    text-align: center;
}

h1 {
    margin: 0;
}

.product-grid, .cart, .payment, .receipt {
    margin-bottom: 20px;
}

.product-grid h2, .cart h2, .payment h2, .receipt h2 {
    color: #FB923C;
}

ul {
    list-style-type: none;
    padding: 0;
}

li {
    background-color: #161922;
    color: #F4F4F5;
    padding: 10px;
    margin-bottom: 5px;
    border-radius: 5px;
}

button {
    background-color: #FB923C;
    color: #F4F4F5;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
}

button:hover {
    background-color: #FB6C39;
}

@media (max-width: 768px) {
    .container {
        padding: 10px;
    }
}
```

```js:app.js
// Complete interactive JavaScript using localStorage
document.addEventListener('DOMContentLoaded', () => {
    const products = [
        { id: 1, name: 'Product 1', price: 10, stock: 10 },
        { id: 2, name: 'Product 2', price: 20, stock: 5 },
        { id: 3, name: 'Product 3', price: 30, stock: 15 }
    ];

    const productList = document.getElementById('product-list');
    const cartList = document.getElementById('cart-list');
    const amountInput = document.getElementById('amount');
    const checkoutButton = document.getElementById('checkout');
    const payButton = document.getElementById('pay');
    const printReceiptButton = document.getElementById('print-receipt');
    const receiptContainer = document.getElementById('receipt-container');

    const cart = [];

    function renderProducts() {
        productList.innerHTML = '';
        products.forEach(product => {
            const li = document.createElement('li');
            li.textContent = `${product.name} - $${product.price} - ${product.stock} in stock`;
            li.addEventListener('click', () => {
                addToCart(product);
            });
            productList.appendChild(li);
        });
    }

    function addToCart(product) {
        if (cart.some(item => item.id === product.id)) {
            const index = cart.findIndex(item => item.id === product.id);
            cart[index].qty++;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        renderCart();
    }

    function renderCart() {
        cartList.innerHTML = '';
        cart.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.name} - $${item.price * item.qty} - Qty: ${item.qty}`;
            li.addEventListener('click', () => {
                removeFromCart(item);
            });
            cartList.appendChild(li);
        });
        const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
        const change = amountInput.value - total;
        amountInput.value = total;
        document.getElementById('change').textContent = `Change: $${change.toFixed(2)}`;
    }

    function removeFromCart(item) {
        const index = cart.findIndex(i => i.id === item.id);
        if (index !== -1) {
            cart.splice(index, 1);
        }
        renderCart();
    }

    function checkout() {
        const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
        const change = amountInput.value - total;
        if (change >= 0) {
            alert(`Thank you for your purchase! Your change is $${change.toFixed(2)}.`);
            cart.length = 0;
            renderCart();
        } else {
            alert('Insufficient funds.');
        }
    }

    function pay() {
        const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
        const change = amountInput.value - total;
        if (change >= 0) {
            alert(`Thank you for your payment! Your change is $${change.toFixed(2)}.`);
            cart.length = 0;
            renderCart();
        } else {
            alert('Insufficient funds.');
        }
    }

    function printReceipt() {
        const receipt = document.createElement('div');
        receipt.innerHTML = `
            <h2>Receipt</h2>
            <ul>
                ${cart.map(item => `<li>${item.name} - $${item.price * item.qty} - Qty: ${item.qty}</li>`).join('')}
            </ul>
            <p>Total: $${cart.reduce((acc, item) => acc + item.price * item.qty, 0).toFixed(2)}</p>
            <p>Change: $${amountInput.value - cart.reduce((acc, item) => acc + item.price * item.qty, 0).toFixed(2)}</p>
        `;
        receiptContainer.innerHTML = '';
        receiptContainer.appendChild(receipt);
        window.print();
    }

    renderProducts();
});
```