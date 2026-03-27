// Card rendering module
// Supports overlapping tilted layout via .card-pair wrapper

const SUIT_SYMBOLS = {
    s: '♠',
    h: '♥',
    d: '♦',
    c: '♣'
};

const SUIT_NAMES = {
    s: 'spade',
    h: 'heart',
    d: 'diamond',
    c: 'club'
};

/**
 * Create a playing card DOM element
 * @param {string} rank - Card rank (A, K, Q, J, T, 9-2)
 * @param {string} suit - Card suit (s, h, d, c)
 * @param {boolean} faceDown - Whether to show face down
 * @returns {HTMLElement}
 */
function createCardElement(rank, suit, faceDown = false) {
    const card = document.createElement('div');
    card.className = 'playing-card dealing';
    
    if (faceDown) {
        card.classList.add('face-down');
        return card;
    }
    
    const suitClass = `suit-${SUIT_NAMES[suit]}`;
    const symbol = SUIT_SYMBOLS[suit];
    const displayRank = rank === 'T' ? '10' : rank;
    
    card.innerHTML = `
        <div class="card-corner card-corner-tl">
            <span class="card-rank ${suitClass}">${displayRank}</span>
            <span class="card-suit-small ${suitClass}">${symbol}</span>
        </div>
        <span class="card-suit-center ${suitClass}">${symbol}</span>
        <div class="card-corner card-corner-br">
            <span class="card-rank ${suitClass}">${displayRank}</span>
            <span class="card-suit-small ${suitClass}">${symbol}</span>
        </div>
    `;
    
    return card;
}

/**
 * Render two cards into a container with overlapping layout
 * @param {HTMLElement} container - The card-area container
 * @param {string} rank1 - First card rank
 * @param {string} suit1 - First card suit
 * @param {string} rank2 - Second card rank
 * @param {string} suit2 - Second card suit
 */
function renderCards(container, rank1, suit1, rank2, suit2) {
    container.innerHTML = '';
    
    // Create card-pair wrapper for overlapping layout
    const pair = document.createElement('div');
    pair.className = 'card-pair';
    
    const card1 = createCardElement(rank1, suit1);
    const card2 = createCardElement(rank2, suit2);
    
    pair.appendChild(card1);
    pair.appendChild(card2);
    container.appendChild(pair);
}
