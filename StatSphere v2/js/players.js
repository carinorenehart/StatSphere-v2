/* ============================================
 * PLAYERS MANAGEMENT - PLAYER FEATURES ONLY
 * ============================================
 * Version: 1.0.0
 * Description: Player creation, management, and statistics
 * ============================================ */

'use strict';

/* ============================================
 * PLAYER MANAGEMENT FUNCTIONS
 * ============================================ */
function addPlayer() {
    try {
        const nameInput = document.getElementById('p-name-in');
        const sportSelect = document.getElementById('p-sport-sel');
        const teamSelect = document.getElementById('p-team-sel');
        const numberInput = document.getElementById('p-number-in');
        const roleInput = document.getElementById('p-role-in');
        
        const name = nameInput.value.trim();
        const selectedSport = sportSelect?.value || '';
        const teamId = teamSelect.value;
        const number = numberInput.value.trim();
        const role = roleInput.value.trim();

        if (!name) {
            ui.showNotification('Please enter athlete name', 'error');
            return;
        }

        if (!teamId && !selectedSport) {
            ui.showNotification('Please select a team or sport', 'error');
            return;
        }

        let team = null;
        if (teamId) {
            team = appState.teams.find(t => t.id === teamId);
            if (!team) {
                ui.showNotification('Invalid team selection', 'error');
                return;
            }
        }

        const sport = team ? team.sport : selectedSport;
        const teamName = team ? team.name : 'Free Agent';

        if (number && teamId && appState.players.some(p => p.teamId === teamId && p.number === number)) {
            ui.showNotification('Jersey number already exists on this team', 'error');
            return;
        }

        const newPlayer = {
            id: Date.now().toString(),
            name: name,
            teamId: teamId || null,
            teamName: teamName,
            sport: sport,
            number: number || null,
            role: role || 'Player',
            score: 0,
            sportData: {},
            createdAt: Date.now()
        };

        // Add sport-specific data
        const sportSpecificFields = getSportSpecificFields(sport);
        sportSpecificFields.forEach(field => {
            const fieldInput = document.getElementById(field.id);
            if (fieldInput && fieldInput.value) {
                newPlayer.sportData[field.id] = fieldInput.value;
            }
        });

        appState.players.push(newPlayer);
        appState.saveToStorage();
        renderTeams();
        renderPlayerStats();
        renderTournamentStats();

        // Clear form
        nameInput.value = '';
        sportSelect.value = '';
        teamSelect.value = '';
        numberInput.value = '';
        roleInput.value = '';
        sportSpecificFields.forEach(field => {
            const fieldInput = document.getElementById(field.id);
            if (fieldInput) fieldInput.value = '';
        });

        ui.showNotification(`${name} added to ${teamName}!`, 'success');
    } catch (error) {
        console.error('Error adding player:', error);
        ui.showNotification('Failed to add athlete', 'error');
    }
}

function deletePlayer(playerId) {
    try {
        const player = appState.players.find(p => p.id === playerId);
        if (!player) return;
        if (!confirm(`Are you sure you want to delete ${player.name}?`)) return;
        appState.players = appState.players.filter(p => p.id !== playerId);
        appState.saveToStorage();
        renderTeams();
        renderPlayerStats();
        renderTournamentStats();
        ui.showNotification(`${player.name} has been removed`, 'success');
    } catch (error) {
        console.error('Error deleting player:', error);
        ui.showNotification('Failed to delete athlete', 'error');
    }
}

function increaseScore(playerId, points) {
    userManager.requireAuth(() => {
        try {
            const player = appState.players.find(p => p.id === playerId);
            if (!player) return;
            player.score += points;
            appState.saveToStorage();
            renderPlayerStats();
            renderTournamentStats();
            renderTeams();
        } catch (error) {
            console.error('Error increasing score:', error);
            ui.showNotification('Failed to update score', 'error');
        }
    });
}

function decreaseScore(playerId, points) {
    userManager.requireAuth(() => {
        try {
            const player = appState.players.find(p => p.id === playerId);
            if (!player) return;
            player.score = Math.max(0, player.score - points);
            appState.saveToStorage();
            renderPlayerStats();
            renderTournamentStats();
            renderTeams();
        } catch (error) {
            console.error('Error decreasing score:', error);
            ui.showNotification('Failed to update score', 'error');
        }
    });
}

function renderPlayerStats() {
    if (!ui.dom.playerStatsBody) return;

    if (appState.players.length === 0) {
        ui.dom.playerStatsBody.innerHTML = '<tr><td colspan="4" class="subtitle">No athletes added yet.</td></tr>';
        return;
    }

    ui.dom.playerStatsBody.innerHTML = appState.players.map(player => {
        let roleDisplay = player.role;
        
        // Add sport-specific details to role display
        if (player.sportData) {
            if (player.sport === 'Swimming' && player.sportData['p-distance-in']) {
                roleDisplay += ` (${player.sportData['p-distance-in']})`;
            } else if (player.sport === 'Track & Field' && player.sportData['p-personal-best-in']) {
                roleDisplay += ` (PB: ${player.sportData['p-personal-best-in']})`;
            } else if (player.sport === 'Swimming' && player.sportData['p-personal-best-in']) {
                roleDisplay += ` (PB: ${player.sportData['p-personal-best-in']})`;
            } else if (player.sport === 'Tennis' && player.sportData['p-rank-in']) {
                roleDisplay += ` (${player.sportData['p-rank-in']})`;
            } else if (player.sportData['p-role-specific']) {
                roleDisplay += ` (${player.sportData['p-role-specific']})`;
            }
        }
        
        // Add jersey number for team sports
        let playerInfo = player.name;
        if (player.number) {
            playerInfo = `#${player.number} ${player.name}`;
        }
        
        return `
            <tr>
                <td>${playerInfo}</td>
                <td>${player.teamName} (${player.sport}) / ${roleDisplay}</td>
                <td>${player.score}</td>
                <td>
                    <div class="score-buttons">
                        <button class="nav-btn" onclick="increaseScore('${player.id}', 5)" aria-label="Add 5 points">+5</button>
                        <button class="nav-btn" onclick="increaseScore('${player.id}', 10)" aria-label="Add 10 points">+10</button>
                        <button class="nav-btn" onclick="decreaseScore('${player.id}', 5)" aria-label="Subtract 5 points">-5</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function updatePlayerFormFields() {
    const teamSelect = document.getElementById('p-team-sel');
    const sportSelect = document.getElementById('p-sport-sel');
    const sportFieldsContainer = document.getElementById('sport-fields');
    
    if (!teamSelect || !sportFieldsContainer || !sportSelect) return;
    
    const selectedTeamId = teamSelect.value;
    const team = appState.teams.find(t => t.id === selectedTeamId);
    let selectedSport = '';

    if (team) {
        selectedSport = team.sport;
        sportSelect.value = selectedSport;
        sportSelect.disabled = true;
    } else {
        selectedSport = sportSelect.value;
        sportSelect.disabled = false;
    }

    if (!selectedSport) {
        sportFieldsContainer.innerHTML = '';
        return;
    }
    
    const fields = getSportSpecificFields(selectedSport);
    const fieldsHtml = fields.map(field => `
        <div class="form-group">
            <label for="${field.id}" class="form-label">${field.label}</label>
            <input type="${field.type}" id="${field.id}" class="form-input" placeholder="${field.placeholder}">
        </div>
    `).join('');
    
    sportFieldsContainer.innerHTML = fieldsHtml;
}

function updatePlayerSportOptions() {
    const sportSel = document.getElementById('p-sport-sel');
    if (!sportSel) return;
    sportSel.innerHTML = '<option value="">Select a sport</option>' +
        appState.sports.map(sport => `<option value="${sport}">${sport}</option>`).join('');
}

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

// Global function assignments
window.addPlayer = addPlayer;
window.deletePlayer = deletePlayer;
window.increaseScore = increaseScore;
window.decreaseScore = decreaseScore;
window.renderPlayerStats = renderPlayerStats;
window.updatePlayerFormFields = updatePlayerFormFields;
