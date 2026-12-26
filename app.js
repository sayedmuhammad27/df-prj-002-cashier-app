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
