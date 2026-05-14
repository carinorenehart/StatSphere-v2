/* ============================================
 * USER MANAGEMENT - USER AUTHENTICATION ONLY
 * ============================================
 * Version: 1.0.0
 * Description: User authentication and session management
 * ============================================ */

'use strict';

class UserManager {
    constructor() {
        this.currentUser = null;
        this.loadUserSession();
    }

    loadUserSession() {
        try {
            const sessionData = localStorage.getItem('statsphere_user_session');
            if (sessionData) {
                const session = JSON.parse(sessionData);
                if (session.expiresAt && session.expiresAt > Date.now()) {
                    this.currentUser = session.user;
                } else {
                    // Session expired
                    this.clearSession();
                }
            }
        } catch (error) {
            console.warn('Failed to load user session:', error);
            this.clearSession();
        }
    }

    saveUserSession(user, rememberMe = false) {
        try {
            const session = {
                user: user,
                loginTime: Date.now(),
                expiresAt: rememberMe ? Date.now() + (7 * 24 * 60 * 60 * 1000) : Date.now() + (24 * 60 * 60 * 1000) // 7 days or 24 hours
            };
            localStorage.setItem('statsphere_user_session', JSON.stringify(session));
            this.currentUser = user;
            return true;
        } catch (error) {
            console.error('Failed to save user session:', error);
            return false;
        }
    }

    clearSession() {
        localStorage.removeItem('statsphere_user_session');
        this.currentUser = null;
    }

    login(username, password, rememberMe = false) {
        // Simple demo authentication (in production, use proper auth service)
        const users = this.getStoredUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            return this.saveUserSession(user, rememberMe);
        }
        return false;
    }

    register(username, password, email) {
        const users = this.getStoredUsers();
        
        // Check if username already exists
        if (users.find(u => u.username === username)) {
            return { success: false, message: 'Username already exists' };
        }
        
        // Check if email already exists
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'Email already registered' };
        }
        
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            username: username,
            email: email,
            password: password, // In production, hash this
            createdAt: Date.now(),
            role: 'user'
        };
        
        users.push(newUser);
        this.saveUsers(users);
        
        return { success: true, message: 'Registration successful' };
    }

    getStoredUsers() {
        try {
            const usersData = localStorage.getItem('statsphere_users');
            return usersData ? JSON.parse(usersData) : [];
        } catch (error) {
            console.error('Failed to load users:', error);
            return [];
        }
    }

    saveUsers(users) {
        try {
            localStorage.setItem('statsphere_users', JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Failed to save users:', error);
            return false;
        }
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    requireAuth(callback) {
        if (this.isAuthenticated()) {
            return callback();
        } else {
            ui.showNotification('Please login to access this feature', 'error');
            loadPanel('login');
        }
    }
}

// Global instance
const userManager = new UserManager();
