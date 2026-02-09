// Profile Page Script
document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    loadUserProfile();

    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
});

async function loadUserProfile() {
    try {
        const response = await getUserProfile();
        const user = response.user;

        document.getElementById('firstName').value = user.first_name || '';
        document.getElementById('lastName').value = user.last_name || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('username').value = user.username || '';
        document.getElementById('phone').value = user.phone || '';
        document.getElementById('address').value = user.address || '';
        document.getElementById('city').value = user.city || '';
        document.getElementById('postalCode').value = user.postal_code || '';
    } catch (error) {
        console.error('Error loading profile:', error);
        showMessage('profileMessage', 'Failed to load profile', 'error');
    }
}

async function handleProfileUpdate(e) {
    e.preventDefault();

    const profileData = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value || null,
        address: document.getElementById('address').value || null,
        city: document.getElementById('city').value || null,
        postal_code: document.getElementById('postalCode').value || null
    };

    try {
        showMessage('profileMessage', 'Updating profile...', 'info');
        const response = await updateUserProfile(profileData);

        if (response.success) {
            showMessage('profileMessage', 'Profile updated successfully!', 'success');
            // Update user data in localStorage
            const user = getUser();
            user.first_name = profileData.first_name;
            user.last_name = profileData.last_name;
            setUser(user);
        }
    } catch (error) {
        showMessage('profileMessage', error.message || 'Failed to update profile', 'error');
    }
}
