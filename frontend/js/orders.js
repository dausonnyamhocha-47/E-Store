// Orders Page Script
document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    loadUserOrders();
});

async function loadUserOrders() {
    try {
        const response = await getUserOrders('?page=1&limit=10');

        if (response.orders && response.orders.length > 0) {
            displayOrders(response.orders);
            document.getElementById('noOrdersMessage').style.display = 'none';
        } else {
            document.getElementById('noOrdersMessage').style.display = 'block';
            document.getElementById('ordersContainer').innerHTML = '';
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersContainer').innerHTML = '<p>Error loading orders</p>';
    }
}

function displayOrders(orders) {
    const container = document.getElementById('ordersContainer');

    container.innerHTML = '<div class="orders-list">' + orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <h4>Order #${order.order_number}</h4>
                <span class="order-status ${order.order_status}">${order.order_status.toUpperCase()}</span>
            </div>
            <div class="order-details">
                <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleDateString()}</p>
                <p><strong>Total:</strong> $${parseFloat(order.total_amount).toFixed(2)}</p>
                <p><strong>Items:</strong> ${order.item_count}</p>
                <p><strong>Payment Status:</strong> <span class="payment-status ${order.payment_status}">${order.payment_status}</span></p>
                ${order.tracking_number ? `<p><strong>Tracking:</strong> ${order.tracking_number}</p>` : ''}
            </div>
            <button onclick="viewOrderDetails(${order.order_id})" class="btn btn-secondary">View Details</button>
        </div>
    `).join('') + '</div>';
}

async function viewOrderDetails(orderId) {
    try {
        const response = await getOrderById(orderId);
        const order = response.order;
        const items = response.items;

        const modal = document.getElementById('orderModal');
        const details = document.getElementById('orderDetails');

        let itemsHTML = items.map(item => `
            <tr>
                <td>${item.product_name}</td>
                <td>${item.quantity}</td>
                <td>$${parseFloat(item.unit_price).toFixed(2)}</td>
                <td>$${parseFloat(item.line_total).toFixed(2)}</td>
            </tr>
        `).join('');

        details.innerHTML = `
            <p><strong>Order Number:</strong> ${order.order_number}</p>
            <p><strong>Order Date:</strong> ${new Date(order.order_date).toLocaleDateString()}</p>
            <p><strong>Status:</strong> ${order.order_status}</p>
            <p><strong>Payment Status:</strong> ${order.payment_status}</p>
            <p><strong>Shipping Method:</strong> ${order.shipping_method}</p>
            <p><strong>Delivery Address:</strong> ${order.delivery_address}, ${order.delivery_city}</p>
            ${order.tracking_number ? `<p><strong>Tracking Number:</strong> ${order.tracking_number}</p>` : ''}
            <h4>Order Items</h4>
            <table class="details-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>
            <p><strong>Total Amount:</strong> $${parseFloat(order.total_amount).toFixed(2)}</p>
        `;

        modal.style.display = 'block';
    } catch (error) {
        console.error('Error loading order details:', error);
        alert('Failed to load order details');
    }
}

function closeOrderModal() {
    document.getElementById('orderModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modal = document.getElementById('orderModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};
