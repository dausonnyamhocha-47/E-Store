// Authentication Functions
function isLoggedIn() {
    return localStorage.getItem(CONFIG.TOKEN_KEY) !== null;
}

function getToken() {
    return localStorage.getItem(CONFIG.TOKEN_KEY);
}

function getUser() {
    const userData = localStorage.getItem(CONFIG.USER_KEY);
    return userData ? JSON.parse(userData) : null;
}

function setUser(user) {
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}

function setToken(token) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
}

function logout() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
    localStorage.removeItem(CONFIG.CART_KEY);
    window.location.href = 'index.html';
}

function updateAuthUI() {
    const navAuth = document.getElementById('navAuth');
    const navUser = document.getElementById('navUser');
    const cartCount = document.getElementById('cartCount');

    if (isLoggedIn()) {
        if (navAuth) navAuth.style.display = 'none';
        if (navUser) navUser.style.display = 'flex';
        updateCartCount();
    } else {
        if (navAuth) navAuth.style.display = 'flex';
        if (navUser) navUser.style.display = 'none';
        if (cartCount) cartCount.textContent = '0';
    }
}

function showMessage(elementId, message, type = 'error') {
    const messageElement = document.getElementById(elementId);
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `message message-${type}`;
        messageElement.style.display = 'block';
        
        if (type === 'success') {
            setTimeout(() => {
                messageElement.style.display = 'none';
            }, 3000);
        }
    }
}

// Cart Management
function getCart() {
    const cart = localStorage.getItem(CONFIG.CART_KEY);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(CONFIG.CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function addToCart(product, quantity = 1) {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const cart = getCart();
    const existingItem = cart.find(item => item.product_id === product.product_id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            product_id: product.product_id,
            product_name: product.product_name,
            price: product.price,
            quantity: quantity,
            image_url: product.image_url || 'default.jpg'
        });
    }

    saveCart(cart);
    showMessage('productMessage', 'Product added to cart!', 'success');
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.product_id !== productId);
    saveCart(cart);
}

function updateCartItemQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.product_id === productId);
    if (item) {
        item.quantity = parseInt(quantity);
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart(cart);
        }
    }
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function clearCart() {
    localStorage.removeItem(CONFIG.CART_KEY);
    updateCartCount();
}

// Initialize auth UI on page load
document.addEventListener('DOMContentLoaded', updateAuthUI);
