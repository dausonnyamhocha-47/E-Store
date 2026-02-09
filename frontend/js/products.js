// Products Page Script
let currentFilters = {
    page: 1,
    limit: 12,
    category_id: null,
    search: '',
    min_price: null,
    max_price: null,
    sort_by: ''
};

document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProducts();

    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchProducts();
    });

    // Load category from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('category')) {
        currentFilters.category_id = urlParams.get('category');
        document.querySelector(`input[value="${currentFilters.category_id}"]`)?.click();
    }
});

async function loadCategories() {
    try {
        const response = await getAllCategories();
        const filter = document.getElementById('categoriesFilter');
        
        if (response.categories) {
            filter.innerHTML = response.categories.map(category => `
                <label class="filter-checkbox">
                    <input type="radio" name="category" value="${category.category_id}" 
                           onchange="filterByCategory(${category.category_id})">
                    ${category.category_name}
                </label>
            `).join('');

            // Add clear option
            const clearLabel = document.createElement('label');
            clearLabel.className = 'filter-checkbox';
            clearLabel.innerHTML = `
                <input type="radio" name="category" value="" onclick="filterByCategory(null)">
                All Categories
            `;
            filter.appendChild(clearLabel);
            filter.querySelector('input[value=""]').checked = true;
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function loadProducts() {
    try {
        let query = `?page=${currentFilters.page}&limit=${currentFilters.limit}`;

        if (currentFilters.category_id) {
            query += `&category_id=${currentFilters.category_id}`;
        }

        if (currentFilters.search) {
            query += `&search=${encodeURIComponent(currentFilters.search)}`;
        }

        if (currentFilters.min_price) {
            query += `&min_price=${currentFilters.min_price}`;
        }

        if (currentFilters.max_price) {
            query += `&max_price=${currentFilters.max_price}`;
        }

        if (currentFilters.sort_by) {
            query += `&sort_by=${currentFilters.sort_by}`;
        }

        const response = await getAllProducts(query);
        displayProducts(response.products);
        displayPagination(response.pages, response.page);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function displayProducts(products) {
    const grid = document.getElementById('productsGrid');

    if (products.length === 0) {
        grid.innerHTML = '<p class="no-products">No products found</p>';
        return;
    }

    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image_url || 'images/default.jpg'}" alt="${product.product_name}">
            </div>
            <div class="product-body">
                <h3 class="product-title">${product.product_name}</h3>
                <p class="product-description">${(product.description || '').substring(0, 60)}...</p>
                <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="product-stock ${product.quantity_in_stock > 0 ? 'in-stock' : 'out-stock'}">
                    ${product.quantity_in_stock > 0 ? 'In Stock' : 'Out of Stock'}
                </p>
                <button onclick="goToProduct(${product.product_id})" class="btn btn-primary btn-block">View Details</button>
            </div>
        </div>
    `).join('');
}

function displayPagination(pages, currentPage) {
    const pagination = document.getElementById('pagination');
    let html = '';

    if (currentPage > 1) {
        html += `<button onclick="goToPage(${currentPage - 1})" class="btn btn-secondary">← Previous</button>`;
    }

    for (let i = 1; i <= pages; i++) {
        if (i === currentPage) {
            html += `<span class="page-number active">${i}</span>`;
        } else {
            html += `<button onclick="goToPage(${i})" class="page-number">${i}</button>`;
        }
    }

    if (currentPage < pages) {
        html += `<button onclick="goToPage(${currentPage + 1})" class="btn btn-secondary">Next →</button>`;
    }

    pagination.innerHTML = html;
}

function searchProducts() {
    currentFilters.search = document.getElementById('searchInput').value;
    currentFilters.page = 1;
    loadProducts();
}

function filterByCategory(categoryId) {
    currentFilters.category_id = categoryId;
    currentFilters.page = 1;
    loadProducts();
}

function applyFilters() {
    currentFilters.min_price = document.getElementById('minPrice').value || null;
    currentFilters.max_price = document.getElementById('maxPrice').value || null;
    currentFilters.sort_by = document.getElementById('sortBy').value || '';
    currentFilters.page = 1;
    loadProducts();
}

function clearFilters() {
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('sortBy').value = '';
    document.getElementById('searchInput').value = '';
    document.querySelector('input[value=""]').checked = true;
    
    currentFilters = {
        page: 1,
        limit: 12,
        category_id: null,
        search: '',
        min_price: null,
        max_price: null,
        sort_by: ''
    };

    loadProducts();
}

function goToPage(page) {
    currentFilters.page = page;
    loadProducts();
    window.scrollTo(0, 0);
}

function goToProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}
