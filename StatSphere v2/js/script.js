/* ============================================
 * Statphere - Modern Tournament Management
 * ============================================
 * Version: 1.0.0
 * Author: Renhart Cariño
 * Description: Modern JavaScript with ES2023+ features.
 *              Main application initialization and coordination.
 * ============================================ */

'use strict';

/* ============================================
 * STATE MANAGEMENT CLASS
 * ============================================ */
class AppState {
    constructor() {
        this.sports = ['Basketball', 'Swimming', 'Track & Field', 'Volleyball', 'Football', 'Tennis'];
        this.teams = [];
        this.players = [];
        this.brackets = {};
        this.loadFromStorage();
    }

    saveToStorage() {
        try {
            const data = {
                sports: this.sports,
                teams: this.teams,
                players: this.players,
                brackets: this.brackets,
                version: '1.0.0',
                timestamp: Date.now()
            };
            localStorage.setItem('statsphere_data', JSON.stringify(data));
        } catch (error) {
            console.warn('Failed to save data to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const data = localStorage.getItem('statsphere_data');
            if (data) {
                const parsed = JSON.parse(data);
                this.sports = parsed.sports || ['Basketball', 'Swimming', 'Track & Field', 'Volleyball', 'Football', 'Tennis'];
                this.teams = parsed.teams || [];
                this.players = parsed.players || [];
                this.brackets = parsed.brackets || {};
            }
        } catch (error) {
            console.warn('Failed to load data from localStorage:', error);
        }
    }

    clearStorage() {
        try {
            localStorage.removeItem('statsphere_data');
        } catch (error) {
            console.warn('Failed to clear localStorage:', error);
        }
    }
}

/* ============================================
 * GLOBAL INSTANCES
 * ============================================ */
const appState = new AppState();

/* ============================================
 * LEGACY VIEW MANAGEMENT (kept for compatibility)
 * ============================================ */
function showView(viewName) {
    try {
        const targetView = document.getElementById(`${viewName}-view`);
        if (!targetView) throw new Error(`View '${viewName}' not found`);
        
        const views = document.querySelectorAll('.view-section');
        views.forEach(view => view.classList.add('hidden'));
        targetView.classList.remove('hidden');
        
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            btn.classList.remove('active');
            btn.removeAttribute('aria-current');
        });
        
        const activeBtn = document.querySelector(`[data-view="${viewName}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            activeBtn.setAttribute('aria-current', 'page');
        }
    } catch (error) {
        console.error('Error changing view:', error);
        ui.showNotification('Failed to change view', 'error');
    }
}

/* ============================================
 * SPORT-SPECIFIC CONFIGURATIONS
 * ============================================ */
function getSportSpecificFields(sport) {
    const fields = {
        'Basketball': [
            { id: 'p-position', label: 'Position', type: 'text', placeholder: 'Point Guard, Center, etc.' }
        ],
        'Swimming': [
            { id: 'p-stroke', label: 'Primary Stroke', type: 'text', placeholder: 'Freestyle, Backstroke, etc.' },
            { id: 'p-distance', label: 'Preferred Distance', type: 'text', placeholder: '50m, 100m, etc.' },
            { id: 'p-personal-best', label: 'Personal Best Time', type: 'text', placeholder: '00:00.00' }
        ],
        'Track & Field': [
            { id: 'p-event', label: 'Primary Event', type: 'text', placeholder: '100m, Long Jump, etc.' },
            { id: 'p-personal-best', label: 'Personal Best', type: 'text', placeholder: '10.5s, 7.2m, etc.' }
        ],
        'Volleyball': [
            { id: 'p-position', label: 'Position', type: 'text', placeholder: 'Setter, Libero, etc.' }
        ],
        'Football': [
            { id: 'p-position', label: 'Position', type: 'text', placeholder: 'Goalkeeper, Defender, etc.' }
        ],
        'Tennis': [
            { id: 'p-rank', label: 'Ranking', type: 'text', placeholder: '#1, #15, etc.' },
            { id: 'p-dominant-hand', label: 'Dominant Hand', type: 'text', placeholder: 'Right, Left, Both' }
        ]
    };
    
    return fields[sport] || [
        { id: 'p-role-specific', label: 'Primary Role / Specialty', type: 'text', placeholder: 'Enter role, character, or specialty...' }
    ];
}

/* ============================================
 * INITIALIZATION
 * ============================================ */
function initApp() {
    try {
        console.log('Initializing Statsphere application...');
        
        updateSportOptions();
        updateBracketSportOptions();
        renderTeams();
        renderPlayerStats();
        renderTournamentStats();
        
        // Update user interface based on authentication status
        updateUserInterface();
        
        // Load home panel by default
        loadPanel('home');
        
        console.log('Application initialized successfully');
        ui.showNotification('Welcome to Statsphere!', 'success');
    } catch (error) {
        console.error('Error initializing app:', error);
        ui.showNotification('Failed to initialize app', 'error');
    }
}

// Keyboard support for dashboard cards
document.addEventListener('DOMContentLoaded', () => {
    const dashboardCards = document.querySelectorAll('.dashboard-card');
    dashboardCards.forEach(card => {
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
});

// Global function assignments
window.showView = showView;
window.appState = appState;

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
