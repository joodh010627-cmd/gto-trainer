// 6-Ring Table Visualization
// Dynamic rotation: Hero (active position) always at bottom center (slot 0)

const TABLE_POSITIONS = ['SB', 'BB', 'UTG', 'HJ', 'CO', 'BTN'];

/**
 * Compute slot assignments so that heroPosition is at slot 0 (bottom center)
 * Clockwise order: UTG → HJ → CO → BTN → SB → BB
 * 
 * @param {string} heroPosition - The position to place at the bottom
 * @returns {Object} Map of position → slot index (0-5)
 */
function computeSlots(heroPosition) {
    const heroIdx = TABLE_POSITIONS.indexOf(heroPosition);
    const slots = {};
    for (let i = 0; i < 6; i++) {
        const posIdx = (heroIdx + i) % 6;
        slots[TABLE_POSITIONS[posIdx]] = i;
    }
    return slots;
}

/**
 * Create the 6-ring table HTML
 * @param {string} containerId - Unique ID prefix
 * @param {string} heroPosition - Position to place at bottom center (default: 'BTN')
 * @returns {string} HTML string
 */
function createTableHTML(containerId = 'default', heroPosition = 'BTN') {
    const slots = computeSlots(heroPosition);
    
    let seatsHTML = '';
    for (const pos of TABLE_POSITIONS) {
        const dealerMarker = pos === 'BTN' ? '<span class="dealer-marker">D</span>' : '';
        const slotIdx = slots[pos];
        seatsHTML += `
            <div class="seat" data-position="${pos}" data-container="${containerId}" data-slot="${slotIdx}">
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
 * Update seat slots to rotate hero to bottom center
 * @param {HTMLElement} container - The table container element
 * @param {string} heroPosition - Position to place at bottom
 */
function rotateTable(container, heroPosition) {
    if (!container) return;
    const slots = computeSlots(heroPosition);
    const seats = container.querySelectorAll('.seat');
    seats.forEach(seat => {
        const pos = seat.dataset.position;
        seat.dataset.slot = slots[pos];
    });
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
 * Now also rotates the table so active position is at the bottom
 * @param {string} activePosition - The current player's position
 * @returns {Promise} Resolves when animation completes
 */
async function animateTableAction(activePosition) {
    resetTrainerSeats();
    
    const container = document.getElementById('trainer-table');
    if (!container) return;
    
    // Rotate table so hero is at bottom
    const tableContainer = container.querySelector('.table-container');
    if (tableContainer) {
        rotateTable(tableContainer, activePosition);
    }
    
    const foldPositions = getFoldPositions(activePosition);
    
    // Sequentially fold each position
    for (let i = 0; i < foldPositions.length; i++) {
        const pos = foldPositions[i];
        const seat = container.querySelector(`.seat[data-position="${pos}"]`);
        if (seat) {
            await delay(200);
            seat.classList.add('folded');
        }
    }
    
    // Small delay before highlighting active seat
    await delay(150);
    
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
