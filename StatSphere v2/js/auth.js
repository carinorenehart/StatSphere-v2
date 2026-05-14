/* ============================================
 * AUTHENTICATION FUNCTIONS - LOGIN/LOGOUT ONLY
 * ============================================
 * Version: 1.0.0
 * Description: Authentication UI functions and handlers
 * ============================================ */

'use strict';

/* ============================================
 * AUTHENTICATION FUNCTIONS
 * ============================================ */
function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    if (!username || !password) {
        ui.showNotification('Please enter username and password', 'error');
        return;
    }
    
    const success = userManager.login(username, password, rememberMe);
    
    if (success) {
        ui.showNotification(`Welcome back, ${username}!`, 'success');
        updateUserInterface();
        loadPanel('bracket');
    } else {
        ui.showNotification('Invalid username or password', 'error');
    }
}

function handleRegister() {
    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    if (!username || !email || !password || !confirmPassword) {
        ui.showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        ui.showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        ui.showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    const result = userManager.register(username, password, email);
    
    if (result.success) {
        ui.showNotification('Registration successful! Please login.', 'success');
        loadPanel('login');
    } else {
        ui.showNotification(result.message, 'error');
    }
}

function handleLogout() {
    userManager.clearSession();
    ui.showNotification('Logged out successfully', 'success');
    updateUserInterface();
    loadPanel('home');
}

function updateUserInterface() {
    if (userManager.isAuthenticated()) {
        // Update navigation to show logged in user
        const navUser = document.querySelector('.nav-user');
        if (navUser) {
            navUser.innerHTML = `
                <div class="user-avatar">${userManager.currentUser.username[0].toUpperCase()}</div>
                <span class="user-name">${userManager.currentUser.username}</span>
                <button class="nav-btn logout-btn" onclick="handleLogout()" aria-label="Logout">
                    <span>Logout</span>
                </button>
            `;
        }
    } else {
        // Update navigation to show login option
        const navUser = document.querySelector('.nav-user');
        if (navUser) {
            navUser.innerHTML = `
                <button class="nav-btn login-btn" onclick="loadPanel('login')" aria-label="Login">
                    <span>Login</span>
                </button>
            `;
        }
    }
}

// Global function assignments
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.handleLogout = handleLogout;
window.updateUserInterface = updateUserInterface;
