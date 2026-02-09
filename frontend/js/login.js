// Login Page Script
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showMessage('loginMessage', 'Email and password are required', 'error');
        return;
    }

    try {
        showMessage('loginMessage', 'Logging in...', 'info');
        const response = await loginUser(email, password);

        if (response.success) {
            setToken(response.token);
            setUser(response.user);
            showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    } catch (error) {
        showMessage('loginMessage', error.message || 'Login failed', 'error');
    }
}
