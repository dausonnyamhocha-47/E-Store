// Register Page Script
document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

async function handleRegister(e) {
    e.preventDefault();

    const formData = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        phone: document.getElementById('phone').value || null,
        address: document.getElementById('address').value || null,
        city: document.getElementById('city').value || null,
        postal_code: document.getElementById('postalCode').value || null
    };

    // Validation
    if (formData.first_name.length < 2) {
        showMessage('registerMessage', 'First name must be at least 2 characters', 'error');
        return;
    }

    if (formData.username.length < 3) {
        showMessage('registerMessage', 'Username must be at least 3 characters', 'error');
        return;
    }

    if (!validateEmail(formData.email)) {
        showMessage('registerMessage', 'Please enter a valid email', 'error');
        return;
    }

    if (!validatePassword(formData.password)) {
        showMessage('registerMessage', 'Password must have at least 6 chars with uppercase, lowercase, and number', 'error');
        return;
    }

    try {
        showMessage('registerMessage', 'Registering...', 'info');
        const response = await registerUser(formData);

        if (response.success) {
            showMessage('registerMessage', 'Registration successful! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    } catch (error) {
        showMessage('registerMessage', error.message || 'Registration failed', 'error');
    }
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePassword(password) {
    return password.length >= 6 && 
           /[A-Z]/.test(password) && 
           /[a-z]/.test(password) && 
           /[0-9]/.test(password);
}
