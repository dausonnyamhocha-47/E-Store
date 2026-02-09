// Input Validation Middleware
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validatePassword = (password) => {
    // At least 6 characters, 1 uppercase, 1 lowercase, 1 number
    return password.length >= 6 && 
           /[A-Z]/.test(password) && 
           /[a-z]/.test(password) && 
           /[0-9]/.test(password);
};

const validatePhone = (phone) => {
    const phoneRegex = /^\d{10,}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
};

const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    return input
        .trim()
        .replace(/[<>\"']/g, '')
        .substring(0, 255);
};

const validateUserRegistration = (userData) => {
    const errors = [];

    if (!userData.username || userData.username.length < 3) {
        errors.push('Username must be at least 3 characters long');
    }

    if (!userData.email || !validateEmail(userData.email)) {
        errors.push('Valid email is required');
    }

    if (!userData.password || !validatePassword(userData.password)) {
        errors.push('Password must be at least 6 characters with uppercase, lowercase, and number');
    }

    if (!userData.first_name || !userData.last_name) {
        errors.push('First name and last name are required');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

const validateProductCreation = (productData) => {
    const errors = [];

    if (!productData.product_name || productData.product_name.length < 3) {
        errors.push('Product name must be at least 3 characters long');
    }

    if (!productData.price || isNaN(productData.price) || productData.price <= 0) {
        errors.push('Valid price is required');
    }

    if (!productData.category_id || isNaN(productData.category_id)) {
        errors.push('Valid category is required');
    }

    if (!productData.sku || productData.sku.length < 3) {
        errors.push('SKU must be at least 3 characters long');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

module.exports = {
    validateEmail,
    validatePassword,
    validatePhone,
    sanitizeInput,
    validateUserRegistration,
    validateProductCreation
};
