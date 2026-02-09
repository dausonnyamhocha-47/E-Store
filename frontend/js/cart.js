// Shopping Cart Page Script
document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }

    // Setup payment method listeners
    setupPaymentMethodListeners();

    displayCart();
});

function setupPaymentMethodListeners() {
    const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', togglePaymentDetails);
    });
}

function togglePaymentDetails() {
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    // Hide all payment details
    document.getElementById('cardDetails').style.display = 'none';
    document.getElementById('bankDetails').style.display = 'none';
    document.getElementById('walletDetails').style.display = 'none';
    document.getElementById('tanzaniaMoneyDetails').style.display = 'none';

    // Show selected payment details
    switch(selectedMethod) {
        case 'credit_card':
        case 'debit_card':
            document.getElementById('cardDetails').style.display = 'block';
            break;
        case 'bank_transfer':
            document.getElementById('bankDetails').style.display = 'block';
            break;
        case 'mobile_wallet':
            document.getElementById('walletDetails').style.display = 'block';
            break;
        case 'tanzania_mobile_money':
            document.getElementById('tanzaniaMoneyDetails').style.display = 'block';
            break;
        default:
            // No additional details needed for PayPal and Cash on Delivery
            break;
    }
}

function displayCart() {
    const cart = getCart();
    const cartContent = document.getElementById('cartContent');
    const emptyMessage = document.getElementById('emptyCartMessage');
    const cartItems = document.getElementById('cartItems');

    if (cart.length === 0) {
        cartContent.style.display = 'none';
        emptyMessage.style.display = 'block';
        return;
    }

    cartContent.style.display = 'grid';
    emptyMessage.style.display = 'none';

    let subtotal = 0;
    cartItems.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        return `
            <tr>
                <td>${item.product_name}</td>
                <td>$${parseFloat(item.price).toFixed(2)}</td>
                <td>
                    <input type="number" value="${item.quantity}" min="1" 
                           onchange="updateQuantity(${item.product_id}, this.value)">
                </td>
                <td>$${parseFloat(itemTotal).toFixed(2)}</td>
                <td>
                    <button onclick="removeFromCartUI(${item.product_id})" class="btn btn-danger">Remove</button>
                </td>
            </tr>
        `;
    }).join('');

    // Calculate totals
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `$${parseFloat(subtotal).toFixed(2)}`;
    document.getElementById('tax').textContent = `$${parseFloat(tax).toFixed(2)}`;
    document.getElementById('total').textContent = `$${parseFloat(total).toFixed(2)}`;
}

function updateQuantity(productId, newQuantity) {
    updateCartItemQuantity(productId, newQuantity);
    displayCart();
}

function removeFromCartUI(productId) {
    removeFromCart(productId);
    displayCart();
}

async function handleCheckout(e) {
    e.preventDefault();

    const cart = getCart();
    if (cart.length === 0) {
        showMessage('checkoutMessage', 'Cart is empty', 'error');
        return;
    }

    const selectedPaymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    // Validate payment details based on selected method
    if (!validatePaymentDetails(selectedPaymentMethod)) {
        showMessage('checkoutMessage', 'Please fill in all required payment details', 'error');
        return;
    }

    const orderData = {
        items: cart,
        delivery_address: document.getElementById('deliveryAddress').value,
        delivery_city: document.getElementById('deliveryCity').value,
        delivery_postal_code: document.getElementById('postalCode').value,
        shipping_method: document.getElementById('shippingMethod').value,
        payment_method: selectedPaymentMethod,
        payment_details: getPaymentDetails(selectedPaymentMethod),
        notes: ''
    };

    try {
        showMessage('checkoutMessage', 'Processing payment...', 'info');
        const response = await createOrder(orderData);

        if (response.success) {
            showMessage('checkoutMessage', 'Order placed successfully!', 'success');
            clearCart();
            setTimeout(() => {
                window.location.href = `orders.html`;
            }, 2000);
        }
    } catch (error) {
        showMessage('checkoutMessage', error.message || 'Failed to place order', 'error');
    }
}

function validatePaymentDetails(paymentMethod) {
    switch(paymentMethod) {
        case 'credit_card':
        case 'debit_card':
            const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
            const cvv = document.getElementById('cvv').value;
            const expiryDate = document.getElementById('expiryDate').value;
            const cardholderName = document.getElementById('cardholderName').value;
            
            if (!cardNumber || !cvv || !expiryDate || !cardholderName) return false;
            if (cardNumber.length < 13 || cardNumber.length > 19) return false;
            if (cvv.length < 3 || cvv.length > 4) return false;
            if (!expiryDate.match(/^\d{2}\/\d{2}$/)) return false;
            return true;
            
        case 'mobile_wallet':
            const walletProvider = document.getElementById('walletProvider').value;
            return walletProvider !== '';
            
        case 'tanzania_mobile_money':
            const tanzaniaProvider = document.getElementById('tanzaniaMoneyProvider').value;
            const phoneNumber = document.getElementById('phoneNumber').value;
            if (!tanzaniaProvider || !phoneNumber) return false;
            if (phoneNumber.length < 10) return false;
            return true;
            
        default:
            return true; // PayPal, Bank Transfer, and Cash on Delivery don't need validation
    }
}

function getPaymentDetails(paymentMethod) {
    switch(paymentMethod) {
        case 'credit_card':
        case 'debit_card':
            return {
                cardholder_name: document.getElementById('cardholderName').value,
                card_number: document.getElementById('cardNumber').value.replace(/\s/g, '').slice(-4), // Only last 4 digits
                expiry_date: document.getElementById('expiryDate').value,
                cvv: document.getElementById('cvv').value
            };
        case 'mobile_wallet':
            return {
                wallet_provider: document.getElementById('walletProvider').value
            };
        case 'tanzania_mobile_money':
            return {
                provider: document.getElementById('tanzaniaMoneyProvider').value,
                phone_number: document.getElementById('phoneNumber').value,
                account_name: document.getElementById('accountName').value || 'Not provided'
            };
        case 'paypal':
            return {
                email: getUser().email
            };
        default:
            return {};
    }
}
