/* ============================================
 * UI MANAGEMENT - UI FEATURES ONLY
 * ============================================
 * Version: 1.0.0
 * Description: UI components, panels, and navigation
 * ============================================ */

'use strict';

/* ============================================
 * UI MANAGEMENT CLASS
 * ============================================ */
class UIManager {
    constructor() {
        this.dom = {
            views: document.querySelectorAll('.view-section'),
            navBtns: document.querySelectorAll('.nav-btn'),
            teamsContainer: document.getElementById('teams-container'),
            playerStatsBody: document.getElementById('player-stats-body'),
            mvpList: document.getElementById('mvp-list'),
            teamStatsList: document.getElementById('team-stats-list')
        };
    }

    refreshDomRefs() {
        this.dom.playerStatsBody = document.getElementById('player-stats-body');
        this.dom.mvpList = document.getElementById('mvp-list');
        this.dom.teamStatsList = document.getElementById('team-stats-list');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

/* ============================================
 * PANEL MANAGEMENT
 * ============================================ */
function loadPanel(panelName) {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;
    
    const panels = {
        'home': `
            <section class="home-hero">
                <video class="hero-video" autoplay muted loop playsinline>
                    <source src="assets/videos/Anime_sport.mp4" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
                <div class="hero-overlay"></div>
                <div class="hero-copy">
                    <span class="eyebrow">Welcome</span>
                    <h1>Welcome to <span>Statsphere</span></h1>
                    <p class="hero-subtitle">A premium tournament and roster management platform designed for modern teams and sports organizations.</p>
                    <div class="hero-actions">
                        <button class="submit-btn" onclick="loadPanel('dashboard')">
                            Open Dashboard <span class="btn-arrow">→</span>
                        </button>
                        <button class="submit-btn submit-btn-secondary" onclick="loadPanel('bracket')">
                            View Bracket
                        </button>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="hero-card">
                        <h3>Quick Actions</h3>
                        <ul>
                            <li onclick="loadPanel('teams')" role="button" tabindex="0">Manage Teams</li>
                            <li onclick="loadPanel('tournament')" role="button" tabindex="0">View Tournament</li>
                            <li onclick="loadPanel('create-player')" role="button" tabindex="0">Add Athlete</li>
                        </ul>
                    </div>
                </div>
            </section>
            <div class="panel-grid" role="region" aria-label="Quick actions">
                <article class="panel-card dashboard-card" onclick="loadPanel('dashboard')" role="button" tabindex="0" aria-label="Go to dashboard">
                    <div class="card-icon">📊</div>
                    <h2>Dashboard</h2>
                    <p class="subtitle">Manage System</p>
                </article>
                <article class="panel-card dashboard-card" onclick="loadPanel('teams')" role="button" tabindex="0" aria-label="View teams">
                    <div class="card-icon">👥</div>
                    <h2>Teams</h2>
                    <p class="subtitle">${appState.teams.length} team${appState.teams.length !== 1 ? 's' : ''}</p>
                </article>
                <article class="panel-card dashboard-card" onclick="loadPanel('tournament')" role="button" tabindex="0" aria-label="View tournament">
                    <div class="card-icon">🎯</div>
                    <h2>Tournament</h2>
                    <p class="subtitle">View Stats</p>
                </article>
                <article class="panel-card dashboard-card" onclick="loadPanel('bracket')" role="button" tabindex="0" aria-label="View brackets">
                    <div class="card-icon">🏆</div>
                    <h2>Bracket</h2>
                    <p class="subtitle">View & Manage</p>
                </article>
            </div>
            <article class="panel-card mt-18">
                <h3>Getting Started</h3>
                <ol class="subtitle">
                    <li>Create teams from the Dashboard</li>
                    <li>Add athletes to your teams</li>
                    <li>Track scores and performance</li>
                    <li>Generate tournament brackets</li>
                </ol>
            </article>
        `,
        
        'about': `
            <div class="about-hero">
                <div class="about-hero-content">
                    <div class="about-hero-icon">📋</div>
                    <h1>About <span>Statsphere</span></h1>
                    <p class="about-hero-subtitle">Professional tournament management for modern teams</p>
                </div>
            </div>
            
            <div class="about-features">
                <article class="about-card">
                    <div class="about-card-icon">🎯</div>
                    <h2>What is Statsphere?</h2>
                    <p>Statsphere is a lightweight yet powerful roster manager built to help you track teams, assign athletes, and follow tournament performance in a simple, intuitive interface.</p>
                </article>
                <article class="about-card">
                    <div class="about-card-icon">⚡</div>
                    <h2>Why Choose It?</h2>
                    <p>Quickly add sports, create teams, draft athletes, and review standings — all from one dashboard designed for agile team management and real-time performance tracking.</p>
                </article>
                <article class="about-card">
                    <div class="about-card-icon">🚀</div>
                    <h2>Getting Started</h2>
                    <p>Begin on the Home page, create a new team from Dashboard, then draft athletes and monitor scoring inside the Tournament hub. It's that simple.</p>
                </article>
            </div>

            <div class="about-features-detail">
                <h2>Core Features</h2>
                <div class="features-grid">
                    <div class="feature-item">
                        <span class="feature-icon">👥</span>
                        <h3>Team Management</h3>
                        <p>Create and manage multiple teams with coach assignments and detailed info</p>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">📊</span>
                        <h3>Performance Tracking</h3>
                        <p>Monitor athlete statistics and tournament standings in real-time</p>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">🏆</span>
                        <h3>Tournament Brackets</h3>
                        <p>Generate and manage single/double elimination brackets automatically</p>
                    </div>
                    <div class="feature-item">
                        <span class="feature-icon">💾</span>
                        <h3>Data Management</h3>
                        <p>Export, import, and backup all your tournament data seamlessly</p>
                    </div>
                </div>
            </div>

            <div class="about-cta">
                <h2>Ready to manage your tournament?</h2>
                <p>Get started in minutes with our intuitive dashboard</p>
                <button class="submit-btn" onclick="loadPanel('dashboard')" aria-label="Go to dashboard">
                    <span>Open Dashboard</span>
                    <span class="btn-arrow">→</span>
                </button>
            </div>
        `,
        
        'login': `
            <div class="view-header">
                <h1>User <span>Login</span></h1>
                <p class="view-subtitle">Access restricted features</p>
            </div>
            <div class="form-container" role="form" aria-label="Login form">
                <fieldset>
                    <legend class="form-legend">Login Information</legend>
                    <div class="form-group">
                        <label for="login-username" class="form-label">Username</label>
                        <input type="text" id="login-username" class="form-input" placeholder="Enter username..." aria-required="true" autocomplete="username">
                    </div>
                    <div class="form-group">
                        <label for="login-password" class="form-label">Password</label>
                        <input type="password" id="login-password" class="form-input" placeholder="Enter password..." aria-required="true" autocomplete="current-password">
                    </div>
                    <div class="form-group">
                        <label class="form-checkbox-container">
                            <input type="checkbox" id="remember-me" class="form-checkbox">
                            <span class="checkmark"></span>
                            Remember me for 7 days
                        </label>
                    </div>
                    <button type="button" class="submit-btn" onclick="handleLogin()" aria-label="Login to account">
                        <span>Login</span>
                        <span class="btn-arrow" aria-hidden="true">→</span>
                    </button>
                    <div class="auth-links">
                        <a href="#" onclick="loadPanel('register')" class="auth-link">Don't have an account? Register</a>
                    </div>
                </fieldset>
            </div>
        `,
        
        'register': `
            <div class="view-header">
                <h1>User <span>Registration</span></h1>
                <p class="view-subtitle">Create your account</p>
            </div>
            <div class="form-container-wide" role="form" aria-label="Registration form">
                <fieldset>
                    <legend class="form-legend">Account Information</legend>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="register-username" class="form-label">Username</label>
                            <input type="text" id="register-username" class="form-input" placeholder="Choose username..." aria-required="true" autocomplete="username">
                        </div>
                        <div class="form-group">
                            <label for="register-email" class="form-label">Email</label>
                            <input type="email" id="register-email" class="form-input" placeholder="Enter email..." aria-required="true" autocomplete="email">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="register-password" class="form-label">Password</label>
                        <input type="password" id="register-password" class="form-input" placeholder="Create password..." aria-required="true" autocomplete="new-password">
                    </div>
                    <div class="form-group">
                        <label for="register-confirm-password" class="form-label">Confirm Password</label>
                        <input type="password" id="register-confirm-password" class="form-input" placeholder="Confirm password..." aria-required="true" autocomplete="new-password">
                    </div>
                    <button type="button" class="submit-btn" onclick="handleRegister()" aria-label="Create account">
                        <span>Register</span>
                        <span class="btn-plus" aria-hidden="true">+</span>
                    </button>
                    <div class="auth-links">
                        <a href="#" onclick="loadPanel('login')" class="auth-link">Already have an account? Login</a>
                    </div>
                </fieldset>
            </div>
        `,
        
        'dashboard': `
            <div class="view-header">
                <h1>System <span>Dashboard</span></h1>
                <p class="view-subtitle">Manage your tournament data</p>
            </div>
            <div class="dashboard-grid" role="region" aria-label="Dashboard actions">
                <button class="panel-card dashboard-card" onclick="loadPanel('create-team')" role="button" tabindex="0" aria-label="Create new team">
                    <div class="card-icon">🏆</div>
                    <h2>New Team</h2>
                    <p class="subtitle">Add Franchise</p>
                </button>
                <button class="panel-card dashboard-card" onclick="loadPanel('create-player')" role="button" tabindex="0" aria-label="Add new athlete">
                    <div class="card-icon">👤</div>
                    <h2>New Athlete</h2>
                    <p class="subtitle">Draft Player</p>
                </button>
                <button class="panel-card dashboard-card" onclick="loadPanel('add-sport')" role="button" tabindex="0" aria-label="Add new sport">
                    <div class="card-icon">⚙️</div>
                    <h2>Add Sport</h2>
                    <p class="subtitle">New Category</p>
                </button>
                <button class="panel-card dashboard-card" onclick="exportData()" role="button" tabindex="0" aria-label="Export data">
                    <div class="card-icon">💾</div>
                    <h2>Export</h2>
                    <p class="subtitle">Save Data</p>
                </button>
                <button class="panel-card dashboard-card" onclick="importData()" role="button" tabindex="0" aria-label="Import data">
                    <div class="card-icon">📂</div>
                    <h2>Import</h2>
                    <p class="subtitle">Load Data</p>
                </button>
                <button class="panel-card dashboard-card" onclick="clearAllData()" role="button" tabindex="0" aria-label="Clear all data">
                    <div class="card-icon">🗑️</div>
                    <h2>Clear</h2>
                    <p class="subtitle">Reset All</p>
                </button>
            </div>
        `,
        
        'create-team': `
            <div class="view-header">
                <h1>Create <span>Team</span></h1>
                <p class="view-subtitle">Add a new team to your tournament</p>
            </div>
            <div class="form-container" role="form" aria-label="Team creation form">
                <fieldset>
                    <legend class="form-legend">Team Information</legend>
                    <div class="form-group">
                        <label for="t-name-in" class="form-label">Team Name</label>
                        <input type="text" id="t-name-in" class="form-input" placeholder="Enter team name..." aria-required="true">
                    </div>
                    <div class="form-group">
                        <label for="t-sport-in" class="form-label">Sport</label>
                        <select id="t-sport-in" class="form-select" aria-required="true"></select>
                    </div>
                    <div class="form-group">
                        <label for="t-coach-in" class="form-label">Coach / Manager</label>
                        <input type="text" id="t-coach-in" class="form-input" placeholder="Enter coach or manager name...">
                    </div>
                    <div class="form-group">
                        <label for="t-description-in" class="form-label">Team Info</label>
                        <textarea id="t-description-in" class="form-input" placeholder="Enter team description, location, or notes..." rows="3"></textarea>
                    </div>
                    <button type="button" class="submit-btn" onclick="addTeam()" aria-label="Create team">
                        <span>Create Team</span>
                        <span class="btn-plus" aria-hidden="true">+</span>
                    </button>
                </fieldset>
            </div>
        `,
        
        'create-player': `
            <div class="view-header">
                <h1>Add <span>Athlete</span></h1>
                <p class="view-subtitle">Draft a new player to a team</p>
            </div>
            <div class="form-container-wide" role="form" aria-label="Athlete creation form">
                <fieldset>
                    <legend class="form-legend">Athlete Information</legend>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="p-name-in" class="form-label">Name</label>
                            <input type="text" id="p-name-in" class="form-input" placeholder="Athlete name..." aria-required="true">
                        </div>
                        <div class="form-group">
                            <label for="p-sport-sel" class="form-label">Sport</label>
                            <select id="p-sport-sel" class="form-select" onchange="updatePlayerFormFields()">
                                <option value="">Select a sport</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="p-team-sel" class="form-label">Team</label>
                            <select id="p-team-sel" class="form-select" onchange="updatePlayerFormFields()">
                                <option value="">Select a team (optional)</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="p-number-in" class="form-label">Jersey Number</label>
                            <input type="text" id="p-number-in" class="form-input" placeholder="#00">
                        </div>
                        <div class="form-group">
                            <label for="p-role-in" class="form-label">Role/Position</label>
                            <input type="text" id="p-role-in" class="form-input" placeholder="Position...">
                        </div>
                    </div>
                    <div id="sport-fields"></div>
                    <button type="button" class="submit-btn" onclick="addPlayer()" aria-label="Add athlete">
                        <span>Add Athlete</span>
                        <span class="btn-plus" aria-hidden="true">+</span>
                    </button>
                </fieldset>
            </div>
        `,
        
        'add-sport': `
            <div class="view-header">
                <h1>Add <span>Sport</span></h1>
                <p class="view-subtitle">Create a new sport category</p>
            </div>
            <div class="form-container" role="form" aria-label="Sport creation form">
                <fieldset>
                    <legend class="form-legend">Sport Information</legend>
                    <div class="form-group">
                        <label for="new-sport-name" class="form-label">Sport Name</label>
                        <input type="text" id="new-sport-name" class="form-input" placeholder="Enter sport name..." aria-required="true">
                    </div>
                    <button type="button" class="submit-btn" onclick="addNewSport()" aria-label="Add sport">
                        <span>Add Sport</span>
                        <span class="btn-plus" aria-hidden="true">+</span>
                    </button>
                </fieldset>
            </div>
        `,
        
'bracket': `
            <div class="view-header">
                <h1>Tournament <span>Bracket</span></h1>
                <p class="view-subtitle">Manage tournament brackets</p>
            </div>
            <div class="panel-card">
                <header>
                    <h2>Bracket Generator</h2>
                </header>
                <div class="form-row">
                    <div class="form-group">
                        <label for="bracket-sport-sel" class="form-label">Select Sport</label>
                        <select id="bracket-sport-sel" class="form-select" onchange="renderBracketView()"></select>
                    </div>
                    <div class="form-group">
                        <label for="final-series-sel" class="form-label">Final Series</label>
                        <select id="final-series-sel" class="form-select">
                            <option value="2">Best of 2</option>
                            <option value="3" selected>Best of 3</option>
                            <option value="5">Best of 5</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <button type="button" class="submit-btn" onclick="generateBracket()">Generate Bracket</button>
                        <button type="button" class="nav-btn" onclick="resetBracket()">Reset</button>
                    </div>
                </div>
                <div id="bracket-container" role="region" aria-label="Tournament bracket"></div>
            </div>
        `,
        
        'tournament': `
            <div class="view-header">
                <h1>Tournament <span>Hub</span></h1>
                <p class="view-subtitle">Track athlete performance and standings</p>
            </div>
            <div class="tournament-grid">
                <div>
                    <div class="panel-card">
                        <header>
                            <h2 class="subtitle mb-15">Matchup Navigator</h2>
                        </header>
                        <div id="tournament-navigator" role="region" aria-label="Tournament matchup navigator" aria-live="polite">
                            <div class="matchup-controls">
                                <select id="matchup-sport-selector" class="form-input" onchange="renderMatchupNavigator()">
                                    <option value="">Select a sport...</option>
                                </select>
                            </div>
                            <div id="matchup-display" class="matchup-display"></div>
                            <div class="matchup-nav-buttons">
                                <button class="nav-arrow-btn" onclick="previousMatchup()" aria-label="Previous matchup">←</button>
                                <span id="matchup-counter" class="matchup-counter">0 / 0</span>
                                <button class="nav-arrow-btn" onclick="nextMatchup()" aria-label="Next matchup">→</button>
                            </div>
                        </div>
                    </div>
                    <div class="panel-card">
                        <header>
                            <h2 class="subtitle mb-15">Full Roster Stats</h2>
                        </header>
                        <div role="region" aria-label="Athlete statistics table" aria-live="polite">
                            <table class="stats-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Athlete</th>
                                        <th scope="col">Team/Role</th>
                                        <th scope="col">Score</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody id="player-stats-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <aside>
                    <div class="panel-card mvp-card">
                        <header>
                            <h2 class="subtitle mvp-title">Category MVPs</h2>
                        </header>
                        <div id="mvp-list" role="region" aria-label="MVP list" aria-live="polite"></div>
                    </div>
                    <div class="panel-card">
                        <header>
                            <h2 class="subtitle mb-15">Standings</h2>
                        </header>
                        <div id="team-stats-list" role="region" aria-label="Team standings" aria-live="polite"></div>
                    </div>
                </aside>
            </div>
        `
    };
    
    if (panels[panelName]) {
        mainContent.innerHTML = panels[panelName];
        updateNavigationActive(panelName);
        ui.refreshDomRefs();
        
        // Re-initialize specific functionality for certain panels
        if (panelName === 'tournament') {
            renderPlayerStats();
            renderTournamentStats();
            initializeMatchupNavigator();
        } else if (panelName === 'bracket') {
            renderBracketView();
        } else if (panelName === 'create-team') {
            updateSportOptions();
        } else if (panelName === 'create-player') {
            updatePlayerSportOptions();
            updateTeamOptions();
        }
    }
}

function updateNavigationActive(activePanel) {
    const normalizedPanel = String(activePanel || '').trim().toLowerCase();
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.classList.remove('active');
        btn.removeAttribute('aria-current');
    });
    
    let activeBtn = document.querySelector(`[data-view="${normalizedPanel}"]`);
    if (!activeBtn) {
        activeBtn = document.querySelector(`.nav-btn[onclick*="loadPanel('${normalizedPanel}')"]`);
    }
    
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-current', 'page');
    }
}

// Global instances and assignments
const ui = new UIManager();

window.loadPanel = loadPanel;
window.updateNavigationActive = updateNavigationActive;
