/* ============================================
 * TOURNAMENT MANAGEMENT - TOURNAMENT FEATURES ONLY
 * ============================================
 * Version: 1.0.0
 * Description: Tournament brackets, MVP tracking, and standings
 * ============================================ */

'use strict';

/* ============================================
 * TOURNAMENT RENDERING FUNCTIONS
 * ============================================ */
function renderTournamentStats() {
    renderMVPList();
    renderTeamStandings();
}

function renderMVPList() {
    userManager.requireAuth(() => {
        if (!ui.dom.mvpList) return;

        const mvps = {};
        
        appState.players.forEach(player => {
            if (!mvps[player.sport]) {
                mvps[player.sport] = player;
            } else if (player.score > mvps[player.sport].score) {
                mvps[player.sport] = player;
            }
        });

        const mvpHtml = Object.entries(mvps).map(([sport, player]) => `
            <div class="subtitle">
                <strong>${sport}:</strong> ${player.name} (${player.teamName}) - ${player.score} pts
            </div>
        `).join('');

        ui.dom.mvpList.innerHTML = mvpHtml || '<p class="subtitle">No MVPs yet.</p>';
    });
}

function renderTeamStandings() {
    if (!ui.dom.teamStatsList) return;

    const teamScores = {};
    
    appState.players.forEach(player => {
        if (!teamScores[player.teamId]) {
            teamScores[player.teamId] = {
                name: player.teamName,
                sport: player.sport,
                score: 0
            };
        }
        teamScores[player.teamId].score += player.score;
    });

    const sortedTeams = Object.values(teamScores).sort((a, b) => b.score - a.score);

    const standingsHtml = sortedTeams.map((team, index) => `
        <div class="subtitle">
            <strong>${index + 1}. ${team.name} (${team.sport}):</strong> ${team.score} pts
        </div>
    `).join('');

    ui.dom.teamStatsList.innerHTML = standingsHtml || '<p class="subtitle">No team standings yet.</p>';
}

function getCanonicalTeam(team) {
    if (!team) return null;
    return appState.teams.find(t => t.id === team.id) || team;
}

function getTeamScore(team) {
    const canonical = getCanonicalTeam(team);
    return canonical ? (canonical.score || 0) : 0;
}

/* ============================================
 * BRACKET MANAGEMENT
 * ============================================ */
function generateBracket() {
    try {
        const sportSel = document.getElementById('bracket-sport-sel');
        const finalSeriesSel = document.getElementById('final-series-sel');
        const selectedSport = sportSel.value;
        const finalSeries = parseInt(finalSeriesSel?.value, 10) || 3;
        
        if (!selectedSport) {
            ui.showNotification('Please select a sport first', 'error');
            return;
        }

        const sportTeams = appState.teams.filter(team => team.sport === selectedSport);
        
        if (sportTeams.length < 2) {
            ui.showNotification('Need at least 2 teams to generate a bracket', 'error');
            return;
        }

        const bracket = {
            initialized: true,
            teams: sportTeams,
            rounds: [],
            champion: null,
            finalSeries,
            createdAt: new Date().toISOString()
        };

        const shuffled = [...sportTeams].sort(() => Math.random() - 0.5);
        const firstRound = [];

        for (let i = 0; i < shuffled.length; i += 2) {
            firstRound.push({
                team1: shuffled[i],
                team2: shuffled[i + 1] || null,
                winner: shuffled[i + 1] ? null : shuffled[i],
                series: null
            });
        }

        bracket.rounds.push(firstRound);
        let nextMatchCount = Math.ceil(firstRound.length / 2);
        while (nextMatchCount > 0) {
            const nextRound = Array.from({ length: nextMatchCount }, () => ({
                team1: null,
                team2: null,
                winner: null,
                series: null
            }));
            bracket.rounds.push(nextRound);
            if (nextMatchCount === 1) break;
            nextMatchCount = Math.ceil(nextMatchCount / 2);
        }

        autoAdvanceByes(bracket);

        appState.brackets[selectedSport] = bracket;
        appState.saveToStorage();
        
        renderBracketView();
        ui.showNotification(`${selectedSport} bracket generated!`, 'success');
    } catch (error) {
        console.error('Error generating bracket:', error);
        ui.showNotification('Failed to generate bracket', 'error');
    }
}

function autoAdvanceByes(bracket) {
    for (let roundIdx = 0; roundIdx < bracket.rounds.length - 1; roundIdx++) {
        const round = bracket.rounds[roundIdx];
        const nextRound = bracket.rounds[roundIdx + 1];

        round.forEach((matchup, matchupIdx) => {
            if (matchup.team1 && !matchup.team2 && !matchup.winner) {
                const canonical = getCanonicalTeam(matchup.team1);
                matchup.winner = canonical;
                const nextRoundIdx = Math.floor(matchupIdx / 2);
                if (!nextRound[nextRoundIdx]) {
                    nextRound[nextRoundIdx] = { team1: null, team2: null, winner: null, series: null };
                }
                if (matchupIdx % 2 === 0) {
                    nextRound[nextRoundIdx].team1 = canonical;
                } else {
                    nextRound[nextRoundIdx].team2 = canonical;
                }
            }
        });
    }

    const finalRound = bracket.rounds[bracket.rounds.length - 1];
    if (finalRound && finalRound.length === 1) {
        const finalMatch = finalRound[0];
        if (finalMatch.team1 && !finalMatch.team2) {
            finalMatch.winner = getCanonicalTeam(finalMatch.team1);
            bracket.champion = finalMatch.winner;
        }
    }
}

function selectWinner(roundIdx, matchupIdx, teamNum) {
    try {
        const sportSel = document.getElementById('bracket-sport-sel');
        const selectedSport = sportSel.value;
        const bracket = appState.brackets[selectedSport];
        
        if (!bracket) return;
        
        const matchup = bracket.rounds[roundIdx][matchupIdx];
        const selectedTeam = teamNum === 1 ? matchup.team1 : matchup.team2;
        if (!selectedTeam) return;
        const currentTeam = getCanonicalTeam(selectedTeam);

        const isFinalRound = roundIdx === bracket.rounds.length - 1;
        const targetWins = Math.ceil((bracket.finalSeries || 3) / 2);
        const winnerAlreadyDecided = matchup.winner && (!isFinalRound || (matchup.series && (matchup.series.team1 >= targetWins || matchup.series.team2 >= targetWins)));
        if (winnerAlreadyDecided) return;

        if (isFinalRound && matchup.team1 && matchup.team2 && bracket.finalSeries > 1) {
            matchup.series = matchup.series || { team1: 0, team2: 0, target: targetWins };
            const side = teamNum === 1 ? 'team1' : 'team2';
            matchup.series[side] += 1;

            if (matchup.series.team1 >= targetWins || matchup.series.team2 >= targetWins) {
                matchup.winner = matchup.series.team1 >= targetWins ? matchup.team1 : matchup.team2;
            } else {
                appState.saveToStorage();
                renderBracketView();
                return;
            }
        } else {
            matchup.winner = currentTeam;
        }

        if (!matchup.winner) return;

        const winner = matchup.winner;
        winner.score = (winner.score || 0) + 1;
        const team = appState.teams.find(t => t.id === winner.id);
        if (team) {
            team.score = winner.score;
        }

        if (roundIdx < bracket.rounds.length - 1) {
            const nextRoundIdx = Math.floor(matchupIdx / 2);
            const nextRound = bracket.rounds[roundIdx + 1];
            if (!nextRound[nextRoundIdx]) {
                nextRound[nextRoundIdx] = { team1: null, team2: null, winner: null, series: null };
            }
            if (matchupIdx % 2 === 0) {
                nextRound[nextRoundIdx].team1 = winner;
            } else {
                nextRound[nextRoundIdx].team2 = winner;
            }
        } else {
            bracket.champion = winner;
        }

        appState.saveToStorage();
        renderBracketView();
        renderTournamentStats();
        ui.showNotification(`${winner.name} advanced!`, 'success');
    } catch (error) {
        console.error('Error selecting winner:', error);
        ui.showNotification('Failed to select winner', 'error');
    }
}

function resetBracket() {
    try {
        const sportSel = document.getElementById('bracket-sport-sel');
        const selectedSport = sportSel.value;
        
        if (!selectedSport) {
            ui.showNotification('Please select a sport first', 'error');
            return;
        }
        
        if (!confirm(`Are you sure you want to reset the ${selectedSport} bracket?`)) {
            return;
        }
        
        delete appState.brackets[selectedSport];
        appState.saveToStorage();
        
        renderBracketView();
        ui.showNotification(`${selectedSport} bracket reset`, 'success');
    } catch (error) {
        console.error('Error resetting bracket:', error);
        ui.showNotification('Failed to reset bracket', 'error');
    }
}

function renderBracketView() {
    userManager.requireAuth(() => {
        updateBracketSportOptions();
        const sportSel = document.getElementById('bracket-sport-sel');
        const selectedSport = sportSel ? sportSel.value : null;

        if (!selectedSport) {
            const bracketContainer = document.getElementById('bracket-container');
            if (bracketContainer) {
                bracketContainer.innerHTML = `
                    <div class="panel-card no-pointer bracket-message">
                        <h4>Select a Sport</h4>
                        <p class="subtitle">Choose a sport from the dropdown to view its bracket.</p>
                    </div>
                `;
            }
            return;
        }

        const bracket = appState.brackets[selectedSport];

        if (!bracket || !bracket.initialized) {
            const bracketContainer = document.getElementById('bracket-container');
            if (bracketContainer) {
                bracketContainer.innerHTML = `
                    <div class="panel-card no-pointer bracket-message">
                        <h4>No ${selectedSport} Bracket Yet</h4>
                        <p class="subtitle">Create teams for this sport first, then generate the bracket.</p>
                        <button class="submit-btn" onclick="generateBracket()">Generate Bracket</button>
                    </div>
                `;
            }
            return;
        }

        const roundNames = bracket.rounds.map((_, idx) => {
            if (idx === bracket.rounds.length - 1) return 'Finals';
            if (idx === bracket.rounds.length - 2) return 'Semifinals';
            return `Round ${idx + 1}`;
        });
        const roundsHtml = bracket.rounds.map((round, roundIdx) => {
            const isFinalRound = roundIdx === bracket.rounds.length - 1;
            const matchupsHtml = round.map((matchup, matchupIdx) => {
                const team1Series = isFinalRound && matchup.series ? ` <span class="team-series">(${matchup.series.team1}/${matchup.series.target})</span>` : '';
                const team2Series = isFinalRound && matchup.series ? ` <span class="team-series">(${matchup.series.team2}/${matchup.series.target})</span>` : '';
                const team1Score = getTeamScore(matchup.team1);
                const team2Score = getTeamScore(matchup.team2);
                const team1Html = matchup.team1 ? `
                    <div class="team-slot ${matchup.winner?.id === matchup.team1?.id ? 'winner' : ''}" 
                         onclick="selectWinner(${roundIdx}, ${matchupIdx}, 1)">
                        <span class="team-name">${matchup.team1.name}</span>
                        <span class="team-score">${team1Score}${team1Series}</span>
                    </div>
                ` : '<div class="team-slot team-slot-tbd">TBD</div>';

                const team2Html = matchup.team2 ? `
                    <div class="team-slot ${matchup.winner?.id === matchup.team2?.id ? 'winner' : ''}" 
                         onclick="selectWinner(${roundIdx}, ${matchupIdx}, 2)">
                        <span class="team-name">${matchup.team2.name}</span>
                        <span class="team-score">${team2Score}${team2Series}</span>
                    </div>
                ` : '<div class="team-slot team-slot-tbd">TBD</div>';

                return `<div class="matchup">${team1Html}${team2Html}</div>`;
            }).join('');

            return `
                <div class="bracket-round">
                    <div class="bracket-round-title">${roundNames[roundIdx]}</div>
                    ${matchupsHtml}
                </div>
            `;
        }).join('');

        const bracketWrapperHtml = `
            <div class="bracket-wrapper">
                ${roundsHtml}
            </div>
        `;

        const championHtml = bracket.champion ? `
            <div class="champion-section">
                <div class="champion-trophy">🏆</div>
                <div class="champion-name">${bracket.champion.name}</div>
                <div class="subtitle">Champion</div>
            </div>
        ` : '';

        const bracketContainer = document.getElementById('bracket-container');
        if (bracketContainer) {
            bracketContainer.innerHTML = bracketWrapperHtml + championHtml;
        }
    });
}

function updateBracketSportOptions() {
    const sportSel = document.getElementById('bracket-sport-sel');
    if (sportSel) {
        const currentValue = sportSel.value;
        const sports = [...new Set(appState.teams.map(team => team.sport))];
        sportSel.innerHTML = `<option value="">Choose a sport...</option>` + 
            sports.map(sport => `
                <option value="${sport}" ${sport === currentValue ? 'selected' : ''}>${sport}</option>
            `).join('');
    }
}

// Global function assignments
window.generateBracket = generateBracket;
window.selectWinner = selectWinner;
window.resetBracket = resetBracket;
window.renderBracketView = renderBracketView;
window.renderTournamentStats = renderTournamentStats;
window.updateBracketSportOptions = updateBracketSportOptions;

/* ============================================
 * MATCHUP NAVIGATOR FUNCTIONS
 * ============================================ */

// Store current matchup state
const matchupState = {
    currentMatchupIndex: 0,
    matchups: [],
    selectedSport: null
};

function initializeMatchupNavigator() {
    const sportSelector = document.getElementById('matchup-sport-selector');
    if (sportSelector) {
        const sports = [...new Set(appState.teams.map(team => team.sport))];
        sportSelector.innerHTML = `<option value="">Select a sport...</option>` + 
            sports.map(sport => `<option value="${sport}">${sport}</option>`).join('');
    }
    renderMatchupNavigator();
}

function generateMatchups(sport) {
    const sportTeams = appState.teams.filter(team => team.sport === sport);
    const matchups = [];
    
    // Create matchups from teams (pair them up)
    for (let i = 0; i < sportTeams.length; i += 2) {
        if (i + 1 < sportTeams.length) {
            matchups.push({
                team1: sportTeams[i],
                team2: sportTeams[i + 1]
            });
        }
    }
    
    return matchups;
}

function renderMatchupNavigator() {
    const sportSelector = document.getElementById('matchup-sport-selector');
    const selectedSport = sportSelector ? sportSelector.value : null;
    
    if (!selectedSport) {
        matchupState.matchups = [];
        matchupState.currentMatchupIndex = 0;
        const display = document.getElementById('matchup-display');
        if (display) {
            display.innerHTML = `<div class="matchup-placeholder">Select a sport to view matchups</div>`;
        }
        const counter = document.getElementById('matchup-counter');
        if (counter) {
            counter.textContent = '0 / 0';
        }
        return;
    }
    
    matchupState.selectedSport = selectedSport;
    matchupState.matchups = generateMatchups(selectedSport);
    matchupState.currentMatchupIndex = 0;
    
    if (matchupState.matchups.length === 0) {
        const display = document.getElementById('matchup-display');
        if (display) {
            display.innerHTML = `<div class="matchup-placeholder">No matchups available. Add more teams for ${selectedSport}.</div>`;
        }
        const counter = document.getElementById('matchup-counter');
        if (counter) {
            counter.textContent = '0 / 0';
        }
        return;
    }
    
    displayCurrentMatchup();
}

function displayCurrentMatchup() {
    if (matchupState.matchups.length === 0) return;
    
    const currentMatchup = matchupState.matchups[matchupState.currentMatchupIndex];
    const display = document.getElementById('matchup-display');
    const counter = document.getElementById('matchup-counter');
    
    if (display && currentMatchup) {
        const matchupHtml = `
            <div class="matchup-card">
                <div class="matchup-team team-1">
                    <div class="team-logo">🏆</div>
                    <div class="team-info">
                        <h3 class="team-name">${currentMatchup.team1.name}</h3>
                        <p class="team-sport">${currentMatchup.team1.sport}</p>
                        <p class="team-score">Score: ${getTeamScore(currentMatchup.team1)}</p>
                    </div>
                </div>
                <div class="matchup-separator">
                    <span class="vs-text">VS</span>
                </div>
                <div class="matchup-team team-2">
                    <div class="team-info">
                        <h3 class="team-name">${currentMatchup.team2.name}</h3>
                        <p class="team-sport">${currentMatchup.team2.sport}</p>
                        <p class="team-score">Score: ${getTeamScore(currentMatchup.team2)}</p>
                    </div>
                    <div class="team-logo">🏆</div>
                </div>
            </div>
        `;
        display.innerHTML = matchupHtml;
    }
    
    if (counter) {
        counter.textContent = `${matchupState.currentMatchupIndex + 1} / ${matchupState.matchups.length}`;
    }
}

function nextMatchup() {
    if (matchupState.matchups.length === 0) return;
    
    matchupState.currentMatchupIndex = (matchupState.currentMatchupIndex + 1) % matchupState.matchups.length;
    displayCurrentMatchup();
}

function previousMatchup() {
    if (matchupState.matchups.length === 0) return;
    
    matchupState.currentMatchupIndex = (matchupState.currentMatchupIndex - 1 + matchupState.matchups.length) % matchupState.matchups.length;
    displayCurrentMatchup();
}

// Global function assignments
window.initializeMatchupNavigator = initializeMatchupNavigator;
window.renderMatchupNavigator = renderMatchupNavigator;
window.nextMatchup = nextMatchup;
window.previousMatchup = previousMatchup;
window.displayCurrentMatchup = displayCurrentMatchup;