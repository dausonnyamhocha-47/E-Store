// Home Page Script
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProducts();
    loadCategories();
});

async function loadFeaturedProducts() {
    try {
        const response = await getAllProducts('?limit=6');
        const featuredProducts = document.getElementById('featuredProducts');
        
        if (response.products && response.products.length > 0) {
            featuredProducts.innerHTML = response.products.map(product => `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${product.image_url || 'images/default.jpg'}" alt="${product.product_name}">
                    </div>
                    <div class="product-body">
                        <h3 class="product-title">${product.product_name}</h3>
                        <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                        <p class="product-brand">${product.brand || 'Brand'}</p>
                        <button onclick="goToProduct(${product.product_id})" class="btn btn-secondary">View Details</button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading featured products:', error);
    }
}

async function loadCategories() {
    try {
        const response = await getAllCategories();
        const categoriesList = document.getElementById('categoriesList');
        
        if (response.categories && response.categories.length > 0) {
            categoriesList.innerHTML = response.categories.map(category => `
                <div class="category-card">
                    <div class="category-content">
                        <h3>${category.category_name}</h3>
                        <p>${category.description || ''}</p>
                        <a href="products.html?category=${category.category_id}" class="btn btn-secondary">Browse</a>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

function goToProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}
