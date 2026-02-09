// API Functions
async function apiCall(endpoint, method = 'GET', data = null) {
    const url = `${CONFIG.API_BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(url, options);
        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                // Token expired or invalid
                localStorage.removeItem(CONFIG.TOKEN_KEY);
                localStorage.removeItem(CONFIG.USER_KEY);
                window.location.href = 'login.html';
            }
            throw new Error(result.message || 'API Error');
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth API Calls
async function registerUser(userData) {
    return apiCall('/auth/register', 'POST', userData);
}

async function loginUser(email, password) {
    return apiCall('/auth/login', 'POST', { email, password });
}

async function getUserProfile() {
    return apiCall('/auth/profile');
}

async function updateUserProfile(profileData) {
    return apiCall('/auth/profile', 'PUT', profileData);
}

// Product API Calls
async function getAllProducts(query = '') {
    return apiCall(`/products${query}`);
}

async function getProductById(id) {
    return apiCall(`/products/${id}`);
}

async function createProduct(productData) {
    return apiCall('/products', 'POST', productData);
}

async function updateProduct(id, productData) {
    return apiCall(`/products/${id}`, 'PUT', productData);
}

async function deleteProduct(id) {
    return apiCall(`/products/${id}`, 'DELETE');
}

// Category API Calls
async function getAllCategories() {
    return apiCall('/categories');
}

// Order API Calls
async function createOrder(orderData) {
    return apiCall('/orders', 'POST', orderData);
}

async function getUserOrders(query = '') {
    return apiCall(`/orders/my-orders${query}`);
}

async function getOrderById(id) {
    return apiCall(`/orders/${id}`);
}

async function updateOrderStatus(id, statusData) {
    return apiCall(`/orders/${id}/status`, 'PUT', statusData);
}

// Review API Calls
async function createReview(reviewData) {
    return apiCall('/reviews', 'POST', reviewData);
}

async function getProductReviews(productId, query = '') {
    return apiCall(`/reviews/product/${productId}${query}`);
}

async function getUserReviews(query = '') {
    return apiCall(`/reviews/user/my-reviews${query}`);
}

async function updateReview(id, reviewData) {
    return apiCall(`/reviews/${id}`, 'PUT', reviewData);
}

async function deleteReview(id) {
    return apiCall(`/reviews/${id}`, 'DELETE');
}

// Payment API Calls
async function processPayment(paymentData) {
    return apiCall('/payments/process', 'POST', paymentData);
}

async function getPaymentDetails(paymentId) {
    return apiCall(`/payments/details/${paymentId}`);
}

async function getUserPayments(query = '?page=1&limit=10') {
    return apiCall(`/payments/user-payments${query}`);
}

async function refundPayment(paymentId, reason = '') {
    return apiCall(`/payments/refund/${paymentId}`, 'POST', { reason });
}

async function getPaymentStatistics() {
    return apiCall('/payments/admin/statistics');
}
