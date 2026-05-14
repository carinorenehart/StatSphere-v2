/* ============================================
 * DASHBOARD MANAGEMENT - DASHBOARD FEATURES ONLY
 * ============================================
 * Version: 1.0.0
 * Description: Dashboard panels and sport management
 * ============================================ */

'use strict';

/* ============================================
 * SPORT MANAGEMENT FUNCTIONS
 * ============================================ */
function addNewSport() {
    try {
        const input = document.getElementById('new-sport-name');
        const sportName = input.value.trim();
        if (!sportName) {
            ui.showNotification('Please enter a sport name', 'error');
            return;
        }
        if (appState.sports.includes(sportName)) {
            ui.showNotification('Sport already exists', 'error');
            return;
        }
        appState.sports.push(sportName);
        appState.saveToStorage();
        updateSportOptions();
        updateBracketSportOptions();
        input.value = '';
        ui.showNotification(`${sportName} added successfully!`, 'success');
    } catch (error) {
        console.error('Error adding sport:', error);
        ui.showNotification('Failed to add sport', 'error');
    }
}

function updateSportOptions() {
    const sportSel = document.getElementById('t-sport-in');
    if (sportSel) {
        sportSel.innerHTML = appState.sports.map(sport => 
            `<option value="${sport}">${sport}</option>`
        ).join('');
    }
    if (typeof updatePlayerSportOptions === 'function') {
        updatePlayerSportOptions();
    }
}

/* ============================================
 * DATA MANAGEMENT FUNCTIONS
 * ============================================ */
function exportData() {
    try {
        const data = {
            sports: appState.sports,
            teams: appState.teams,
            players: appState.players,
            brackets: appState.brackets,
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `statsphere-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        ui.showNotification('Data exported successfully!', 'success');
    } catch (error) {
        console.error('Error exporting data:', error);
        ui.showNotification('Failed to export data', 'error');
    }
}

function importData() {
    try {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    if (!data.sports || !data.teams || !data.players) {
                        ui.showNotification('Invalid backup file format', 'error');
                        return;
                    }
                    
                    if (!confirm('This will replace all current data. Are you sure?')) {
                        return;
                    }
                    
                    appState.sports = data.sports || ['Basketball', 'Swimming', 'Track & Field', 'Volleyball', 'Football', 'Tennis'];
                    appState.teams = data.teams || [];
                    appState.players = data.players || [];
                    appState.brackets = data.brackets || {};
                    
                    appState.saveToStorage();
                    
                    updateSportOptions();
                    updateBracketSportOptions();
                    renderTeams();
                    renderPlayerStats();
                    renderTournamentStats();
                    renderBracketView();
                    
                    ui.showNotification('Data imported successfully!', 'success');
                } catch (error) {
                    console.error('Error parsing import file:', error);
                    ui.showNotification('Failed to import data - invalid file format', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    } catch (error) {
        console.error('Error importing data:', error);
        ui.showNotification('Failed to import data', 'error');
    }
}

function clearAllData() {
    try {
        if (!confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
            return;
        }
        
        if (!confirm('This will delete all teams, athletes, brackets, and sports. Type "DELETE" to confirm:')) {
            return;
        }
        
        const confirmation = prompt('Type "DELETE" to confirm permanent data deletion:');
        if (confirmation !== 'DELETE') {
            ui.showNotification('Data deletion cancelled', 'info');
            return;
        }
        
        appState.sports = ['Basketball', 'Swimming', 'Track & Field', 'Volleyball', 'Football', 'Tennis'];
        appState.teams = [];
        appState.players = [];
        appState.brackets = {};
        
        appState.saveToStorage();
        
        updateSportOptions();
        updateTeamOptions();
        updateBracketSportOptions();
        renderTeams();
        renderPlayerStats();
        renderTournamentStats();
        renderBracketView();
        
        ui.showNotification('All data has been cleared', 'success');
    } catch (error) {
        console.error('Error clearing data:', error);
        ui.showNotification('Failed to clear data', 'error');
    }
}

// Global function assignments
window.addNewSport = addNewSport;
window.updateSportOptions = updateSportOptions;
window.exportData = exportData;
window.importData = importData;
window.clearAllData = clearAllData;
