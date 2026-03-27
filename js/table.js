// 6-Ring Table Visualization

const TABLE_POSITIONS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

/**
 * Create the 6-ring table HTML
 * @param {string} containerId - Unique ID prefix to avoid duplicate IDs
 * @returns {string} HTML string
 */
function createTableHTML(containerId = 'default') {
    let seatsHTML = '';
    for (const pos of TABLE_POSITIONS) {
        const dealerMarker = pos === 'BTN' ? '<span class="dealer-marker">D</span>' : '';
        seatsHTML += `
            <div class="seat" data-position="${pos}" data-container="${containerId}">
                <span class="fold-text">FOLD</span>
                <div class="seat-circle">${pos}</div>
                <span class="seat-label">${pos}${dealerMarker}</span>
            </div>
        `;
    }
    
    return `
        <div class="table-container" data-container="${containerId}">
            <div class="poker-table"></div>
            ${seatsHTML}
        </div>
    `;
}

/**
 * Reset all seats in the trainer table to default state
 */
function resetTrainerSeats() {
    const seats = document.querySelectorAll('#trainer-table .seat');
    seats.forEach(seat => {
        seat.classList.remove('active', 'folded', 'waiting');
        const circle = seat.querySelector('.seat-circle');
        if (circle) circle.style.opacity = '';
    });
}

/**
 * Animate fold sequence and highlight active position
 * Scoped to #trainer-table only
 * @param {string} activePosition - The current player's position
 * @returns {Promise} Resolves when animation completes
 */
async function animateTableAction(activePosition) {
    resetTrainerSeats();
    
    const container = document.getElementById('trainer-table');
    if (!container) return;
    
    const foldPositions = getFoldPositions(activePosition);
    
    // Sequentially fold each position
    for (let i = 0; i < foldPositions.length; i++) {
        const pos = foldPositions[i];
        const seat = container.querySelector(`.seat[data-position="${pos}"]`);
        if (seat) {
            await delay(250);
            seat.classList.add('folded');
        }
    }
    
    // Small delay before highlighting active seat
    await delay(200);
    
    // Highlight active position
    const activeSeat = container.querySelector(`.seat[data-position="${activePosition}"]`);
    if (activeSeat) {
        activeSeat.classList.add('active');
    }
    
    // Dim BB (not involved in RFI action)
    const bbSeat = container.querySelector('.seat[data-position="BB"]');
    if (bbSeat && activePosition !== 'BB') {
        bbSeat.querySelector('.seat-circle').style.opacity = '0.5';
    }
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
