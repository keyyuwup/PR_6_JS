const CART_KEY = 'clothing_shop_cart';

function getCart() {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartIcon();
}

function updateCartIcon() {
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        const cart = getCart();
        cartCountEl.textContent = cart.length;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartIcon();

    if (document.body.classList.contains('page-home')) {
        initHomePage();
    }

    if (document.body.classList.contains('page-cart')) {
        initCartPage();
    }
});

let currentProductToAdd = null;

function initHomePage() {
    const cartIcon = document.getElementById('cartIconContainer');
    const modalQty = document.getElementById('modalQuantity');
    const modalSuccess = document.getElementById('modalSuccess');
    const qtyInput = document.getElementById('qtyInput');

    cartIcon.addEventListener('click', () => {
        const cart = getCart();
        if (cart.length === 0) {
            alert('Корзина пуста');
        } else {
            window.location.href = 'cart.html';
        }
    });

    const addButtons = document.querySelectorAll('.btn-add');
    addButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            currentProductToAdd = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: parseInt(card.dataset.price)
            };
            qtyInput.value = 1; 
            modalQty.style.display = 'block';
        });
    });

    document.getElementById('confirmAddBtn').addEventListener('click', () => {
        const qty = parseInt(qtyInput.value);
        if (qty > 0 && currentProductToAdd) {
            addToCart(currentProductToAdd, qty);
            modalQty.style.display = 'none';
            modalSuccess.style.display = 'block';
        } else {
            alert("Введіть коректну кількість");
        }
    });

    document.getElementById('goToCartBtn').addEventListener('click', () => {
        window.location.href = 'cart.html';
    });

    document.getElementById('continueShoppingBtn').addEventListener('click', () => {
        modalSuccess.style.display = 'none';
        currentProductToAdd = null;
    });
}

function addToCart(product, quantity) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ ...product, quantity: quantity });
    }
    
    saveCart(cart);
}

function initCartPage() {
    renderCartTable();
}

function renderCartTable() {
    const cartBody = document.getElementById('cartBody');
    const totalPriceEl = document.getElementById('totalPrice');
    const cart = getCart();
    
    cartBody.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Корзина пуста</td></tr>';
        totalPriceEl.textContent = '0';
        return;
    }

    cart.forEach((item, index) => {
        const itemSum = item.price * item.quantity;
        total += itemSum;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td>${item.price.toFixed(2)}</td>
            <td>
                <input type="number" class="qty-input-table" 
                       value="${item.quantity}" min="1" 
                       onchange="updateItemQuantity('${item.id}', this.value)">
                <br><small>(змінити к-сть)</small>
            </td>
            <td>${itemSum.toFixed(2)}</td>
            <td>
                <span class="action-delete" onclick="deleteItem('${item.id}')">(видалити)</span>
            </td>
        `;
        cartBody.appendChild(row);
    });

    totalPriceEl.textContent = total.toFixed(2);
}

window.updateItemQuantity = function(id, newQty) {
    let cart = getCart();
    const item = cart.find(i => i.id === id);
    if (item) {
        const qty = parseInt(newQty);
        if (qty > 0) {
            item.quantity = qty;
        } else {
            alert("Кількість має бути не менше 1");
        }
        saveCart(cart);
        renderCartTable();
    }
};

window.deleteItem = function(id) {
    if(confirm('Ви точно хочете видалити цей товар?')) {
        let cart = getCart();
        cart = cart.filter(i => i.id !== id);
        saveCart(cart);
        renderCartTable();
    }
};