// Product Detail Page Script
let currentProduct = null;
let quantity = 1;

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        // Allow viewing but disable adding to cart
    }

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (productId) {
        loadProductDetails(productId);
        loadReviews(productId);
    }

    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm && isLoggedIn()) {
        reviewForm.addEventListener('submit', submitReview);
        document.getElementById('addReviewForm').style.display = 'block';
    }
});

async function loadProductDetails(productId) {
    try {
        const response = await getProductById(productId);
        currentProduct = response.product;

        document.getElementById('productName').textContent = currentProduct.product_name;
        document.getElementById('productDescription').textContent = currentProduct.description || 'No description available';
        document.getElementById('productPrice').textContent = `$${parseFloat(currentProduct.price).toFixed(2)}`;
        document.getElementById('productBrand').textContent = currentProduct.brand || 'N/A';
        document.getElementById('productSku').textContent = currentProduct.sku || 'N/A';
        document.getElementById('productStock').textContent = currentProduct.quantity_in_stock;
        document.getElementById('productImage').src = currentProduct.image_url || 'images/default.jpg';

        // Display rating
        const avgRating = response.product.average_rating || 0;
        const reviewCount = response.product.review_count || 0;
        const stars = '★'.repeat(Math.round(avgRating)) + '☆'.repeat(5 - Math.round(avgRating));
        document.getElementById('productRating').textContent = stars;
        document.getElementById('reviewCount').textContent = `(${reviewCount} reviews) - ${avgRating.toFixed(1)}/5`;
    } catch (error) {
        console.error('Error loading product:', error);
        showMessage('productMessage', 'Failed to load product', 'error');
    }
}

async function loadReviews(productId) {
    try {
        const response = await getProductReviews(productId, '?limit=10');

        if (response.reviews && response.reviews.length > 0) {
            const reviewsList = document.getElementById('reviewsList');
            reviewsList.innerHTML = response.reviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <strong>${review.reviewer_name}</strong>
                        <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                    </div>
                    <h5>${review.review_title}</h5>
                    <p>${review.review_text}</p>
                    <small>Posted on ${new Date(review.created_at).toLocaleDateString()}</small>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

function increaseQuantity() {
    const maxStock = currentProduct?.quantity_in_stock || 1;
    if (quantity < maxStock) {
        quantity++;
        document.getElementById('quantity').value = quantity;
    }
}

function decreaseQuantity() {
    if (quantity > 1) {
        quantity--;
        document.getElementById('quantity').value = quantity;
    }
}

function addToCart() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    if (!currentProduct) {
        showMessage('productMessage', 'Product not found', 'error');
        return;
    }

    if (currentProduct.quantity_in_stock < quantity) {
        showMessage('productMessage', 'Insufficient stock', 'error');
        return;
    }

    const cartItem = {
        product_id: currentProduct.product_id,
        product_name: currentProduct.product_name,
        price: currentProduct.price,
        quantity: quantity,
        image_url: currentProduct.image_url
    };

    // Add to cart using auth.js function
    const cart = getCart();
    const existingItem = cart.find(item => item.product_id === currentProduct.product_id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push(cartItem);
    }

    saveCart(cart);
    showMessage('productMessage', `${quantity} item(s) added to cart!`, 'success');
    quantity = 1;
    document.getElementById('quantity').value = quantity;
}

async function submitReview(e) {
    e.preventDefault();

    if (!currentProduct) return;

    const reviewData = {
        product_id: currentProduct.product_id,
        order_id: 1, // In a real app, this would be from a specific order
        rating: parseInt(document.getElementById('rating').value),
        review_title: document.getElementById('reviewTitle').value,
        review_text: document.getElementById('reviewText').value
    };

    try {
        const response = await createReview(reviewData);
        if (response.success) {
            showMessage('productMessage', 'Review posted successfully!', 'success');
            document.getElementById('reviewForm').reset();
            loadReviews(currentProduct.product_id);
        }
    } catch (error) {
        showMessage('productMessage', 'Failed to post review', 'error');
    }
}
