/* ============================================
 * TEAMS MANAGEMENT - TEAM FEATURES ONLY
 * ============================================
 * Version: 1.0.0
 * Description: Team creation, management, and roster display
 * ============================================ */

'use strict';

/* ============================================
 * TEAM MANAGEMENT FUNCTIONS
 * ============================================ */
function addTeam() {
    try {
        const nameInput = document.getElementById('t-name-in');
        const sportSelect = document.getElementById('t-sport-in');
        const coachInput = document.getElementById('t-coach-in');
        const descriptionInput = document.getElementById('t-description-in');
        const name = nameInput.value.trim();
        const sport = sportSelect.value;
        const coach = coachInput?.value.trim() || '';
        const description = descriptionInput?.value.trim() || '';

        if (!name) {
            ui.showNotification('Please enter a team name', 'error');
            return;
        }

        if (!sport) {
            ui.showNotification('Please select a sport', 'error');
            return;
        }

        if (appState.teams.find(t => t.name === name && t.sport === sport)) {
            ui.showNotification('Team already exists', 'error');
            return;
        }

        const newTeam = {
            id: Date.now().toString(),
            name: name,
            sport: sport,
            coach: coach,
            description: description,
            score: 0,
            createdAt: Date.now()
        };

        appState.teams.push(newTeam);
        appState.saveToStorage();
        updateTeamOptions();
        updateBracketSportOptions();
        renderTeams();
        nameInput.value = '';
        coachInput.value = '';
        descriptionInput.value = '';
        ui.showNotification(`${name} added successfully!`, 'success');
    } catch (error) {
        console.error('Error adding team:', error);
        ui.showNotification('Failed to add team', 'error');
    }
}

function deleteTeam(teamId) {
    try {
        const team = appState.teams.find(t => t.id === teamId);
        if (!team) return;
        if (!confirm(`Are you sure you want to delete ${team.name}? This will also remove all players from this team.`)) return;
        appState.teams = appState.teams.filter(t => t.id !== teamId);
        appState.players = appState.players.filter(p => p.teamId !== teamId);
        appState.saveToStorage();
        updateTeamOptions();
        updateBracketSportOptions();
        renderTeams();
        renderPlayerStats();
        renderTournamentStats();
        ui.showNotification(`${team.name} has been removed`, 'success');
    } catch (error) {
        console.error('Error deleting team:', error);
        ui.showNotification('Failed to delete team', 'error');
    }
}

function renderTeams() {
    if (!ui.dom.teamsContainer) return;

    if (appState.teams.length === 0) {
        ui.dom.teamsContainer.innerHTML = '<p class="subtitle">No teams added yet.</p>';
        return;
    }

    ui.dom.teamsContainer.innerHTML = appState.teams.map(team => {
        const teamPlayers = appState.players.filter(p => p.teamId === team.id);
        const rosterHtml = teamPlayers.length > 0 ? `
            <details class="team-roster">
                <summary class="subtitle">Roster (${teamPlayers.length})</summary>
                ${teamPlayers.map(player => {
                    let playerInfo = player.name;
                    if (player.number) {
                        playerInfo = `#${player.number} ${player.name}`;
                    }
                    
                    let roleInfo = player.role;
                    if (player.sportData) {
                        if (player.sport === 'Swimming' && player.sportData['p-distance-in']) {
                            roleInfo += ` (${player.sportData['p-distance-in']})`;
                        } else if (player.sport === 'Track & Field' && player.sportData['p-personal-best-in']) {
                            roleInfo += ` (PB: ${player.sportData['p-personal-best-in']})`;
                        } else if (player.sport === 'Swimming' && player.sportData['p-personal-best-in']) {
                            roleInfo += ` (PB: ${player.sportData['p-personal-best-in']})`;
                        } else if (player.sport === 'Tennis' && player.sportData['p-rank-in']) {
                            roleInfo += ` (${player.sportData['p-rank-in']})`;
                        } else if (player.sportData['p-role-specific']) {
                            roleInfo += ` (${player.sportData['p-role-specific']})`;
                        }
                    }
                    
                    return `<div class="subtitle roster-item">${playerInfo} — ${roleInfo} (${player.score} pts) <button class="nav-btn delete-btn-small" onclick="deletePlayer('${player.id}')" aria-label="Delete athlete">×</button></div>`;
                }).join('')}</details>` : '';
        const teamInfoHtml = [];
        if (team.coach) {
            teamInfoHtml.push(`<p class="subtitle">Coach: ${team.coach}</p>`);
        }
        if (team.description) {
            teamInfoHtml.push(`<p class="subtitle">${team.description}</p>`);
        }
        return `
            <div class="panel-card">
                <header>
                    <h2>${team.name}</h2>
                    <div class="team-meta">
                        <span class="sport-tag">${team.sport}</span>
                        <span class="score-tag">${team.score} pts</span>
                    </div>
                </header>
                <div class="team-content">
                    ${teamInfoHtml.join('')}
                    <p class="subtitle">${teamPlayers.length} athlete${teamPlayers.length !== 1 ? 's' : ''} on roster</p>
                    ${rosterHtml}
                    <button class="nav-btn delete-btn" onclick="deleteTeam('${team.id}')" aria-label="Delete team">
                        <span>Remove Team</span>
                        <span class="btn-x" aria-hidden="true">×</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function updateTeamOptions() {
    const teamSel = document.getElementById('p-team-sel');
    if (teamSel) {
        teamSel.innerHTML = '<option value="">Select a team</option>' + 
            appState.teams.map(team => 
                `<option value="${team.id}">${team.name} (${team.sport})</option>`
            ).join('');
    }
}

// Global function assignments
window.addTeam = addTeam;
window.deleteTeam = deleteTeam;
window.renderTeams = renderTeams;
window.updateTeamOptions = updateTeamOptions;
