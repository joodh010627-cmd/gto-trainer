// Trainer core logic - Segment Bar Mode
// With auto-complement for non-SB positions

let trainerState = {
    // Session config
    selectedPositions: ['UTG', 'HJ', 'CO', 'BTN', 'SB'],
    selectedCategories: ['Pocket', 'Suited', 'Offsuit'],
    handCount: 20,
    filterMode: 'all', // 'all' or 'mixed'
    
    // Session state
    isRunning: false,
    currentIndex: 0,
    deck: [],
    currentHand: null,
    currentPosition: null,
    
    // User selections (values: 0, 25, 50, 75, 100 or null)
    userFreqs: { raise: null, call: null, fold: null },
    
    // Results
    results: [],
    sessionCorrect: 0,
    sessionTotal: 0,
};

// ==========================================
// Setup Screen
// ==========================================

function initSetupScreen() {
    const tableArea = document.getElementById('setup-table-preview');
    if (tableArea) {
        tableArea.innerHTML = createTableHTML('setup', 'BTN');
    }
    updateStartButton();
}

function updateStartButton() {
    const btn = document.getElementById('btn-start');
    const positions = getSelectedPositions();
    const categories = getSelectedCategories();
    
    if (btn) {
        btn.disabled = positions.length === 0 || categories.length === 0;
    }
}

function getSelectedPositions() {
    const checked = document.querySelectorAll('.position-toggle:checked');
    return Array.from(checked).map(c => c.value);
}

function getSelectedCategories() {
    const checked = document.querySelectorAll('.category-toggle:checked');
    return Array.from(checked).map(c => c.value);
}

function getHandCount() {
    const checked = document.querySelector('.count-option:checked');
    return checked ? parseInt(checked.value) : 20;
}

function getFilterMode() {
    const checked = document.querySelector('.filter-option:checked');
    return checked ? checked.value : 'all';
}

// ==========================================
// Deck building
// ==========================================

function buildDeck() {
    const positions = trainerState.selectedPositions;
    const categories = trainerState.selectedCategories;
    const filterMode = trainerState.filterMode;
    
    const deck = [];
    
    for (const position of positions) {
        for (const handInfo of ALL_HANDS) {
            if (!categories.includes(handInfo.category)) continue;
            
            const data = getHandData(position, handInfo.hand);
            
            // Filter: mixed only
            if (filterMode === 'mixed') {
                const isPure = (data.raise === 100 && data.call === 0 && data.fold === 0) ||
                               (data.raise === 0 && data.call === 0 && data.fold === 100) ||
                               (data.raise === 0 && data.call === 100 && data.fold === 0);
                if (isPure) continue;
            }
            
            deck.push({
                position,
                hand: handInfo.hand,
                category: handInfo.category,
                gto: data
            });
        }
    }
    
    // Shuffle (Fisher-Yates)
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    // Limit to session count
    return deck.slice(0, trainerState.handCount);
}

// ==========================================
// Session Control
// ==========================================

function startSession() {
    trainerState.selectedPositions = getSelectedPositions();
    trainerState.selectedCategories = getSelectedCategories();
    trainerState.handCount = getHandCount();
    trainerState.filterMode = getFilterMode();
    
    trainerState.deck = buildDeck();
    
    if (trainerState.deck.length === 0) {
        alert('선택한 조건에 해당하는 핸드가 없습니다.');
        return;
    }
    
    // Adjust if deck is smaller than requested
    trainerState.handCount = trainerState.deck.length;
    
    trainerState.isRunning = true;
    trainerState.currentIndex = 0;
    trainerState.results = [];
    trainerState.sessionCorrect = 0;
    trainerState.sessionTotal = 0;
    
    switchScreen('trainer');
    
    // Create table in trainer screen
    const trainerTable = document.getElementById('trainer-table');
    if (trainerTable) {
        trainerTable.innerHTML = createTableHTML('trainer', 'BTN');
    }
    
    dealNextHand();
}

async function dealNextHand() {
    if (trainerState.currentIndex >= trainerState.deck.length) {
        endSession();
        return;
    }
    
    const item = trainerState.deck[trainerState.currentIndex];
    trainerState.currentHand = item.hand;
    trainerState.currentPosition = item.position;
    
    // Reset user selections
    trainerState.userFreqs = { raise: null, call: null, fold: null };
    
    // Update UI
    updateProgressBar();
    showActionArea();
    hideResult();
    resetSegmentBars();
    updateSubmitButton();
    
    // Animate table (also rotates hero to bottom)
    await animateTableAction(item.position);
    
    // Update position display
    const posDisplay = document.getElementById('position-tag');
    if (posDisplay) {
        posDisplay.textContent = item.position;
    }
    
    const catDisplay = document.getElementById('category-tag');
    if (catDisplay) {
        catDisplay.textContent = item.category;
    }
    
    // Deal cards
    const ranks = getHandRanks(item.hand);
    const suits = generateCardSuits(item.hand);
    const cardArea = document.getElementById('card-area');
    if (cardArea) {
        renderCards(cardArea, ranks[0], suits[0], ranks[1], suits[1]);
    }
    
    // Show hand name
    const handLabel = document.getElementById('hand-name');
    if (handLabel) {
        handLabel.textContent = item.hand;
    }
    
    // Show/hide call row based on position
    const callRow = document.getElementById('segment-row-call');
    if (callRow) {
        callRow.style.display = positionHasCall(item.position) ? 'flex' : 'none';
    }
    
    // For non-SB positions, auto-set call to 0
    if (!positionHasCall(item.position)) {
        trainerState.userFreqs.call = 0;
    }
}

function endSession() {
    trainerState.isRunning = false;
    
    // Record session
    recordSession({
        total: trainerState.sessionTotal,
        correct: trainerState.sessionCorrect,
        positions: trainerState.selectedPositions
    });
    
    showSummary();
}

// ==========================================
// Segment Bar Selection
// ==========================================

/**
 * Handle clicking a segment cell
 * Clicking cell at index N fills cells 0..N (value = (N+1)*25)
 * Clicking already-filled last cell clears to 0
 * @param {string} action - 'raise', 'call', or 'fold'
 * @param {number} clickedIndex - 0-3
 */
function selectSegment(action, clickedIndex) {
    const currentValue = trainerState.userFreqs[action];
    const currentFilledCells = currentValue !== null ? currentValue / 25 : 0;
    
    // If clicking the last filled cell, toggle to 0
    if (currentFilledCells === clickedIndex + 1) {
        trainerState.userFreqs[action] = 0;
    } else {
        trainerState.userFreqs[action] = (clickedIndex + 1) * 25;
    }
    
    // Auto-complement for non-SB positions:
    // When raise is set, auto-set fold to (100 - raise)
    if (!positionHasCall(trainerState.currentPosition)) {
        if (action === 'raise') {
            trainerState.userFreqs.fold = 100 - trainerState.userFreqs.raise;
        } else if (action === 'fold') {
            trainerState.userFreqs.raise = 100 - trainerState.userFreqs.fold;
        }
    }
    
    renderSegmentBars();
    updateSumIndicator();
    updateSubmitButton();
}

/**
 * Render all segment bars based on current state
 */
function renderSegmentBars() {
    const actions = ['raise', 'call', 'fold'];
    
    actions.forEach(action => {
        const bar = document.querySelector(`.segment-bar[data-action="${action}"]`);
        const valueDisplay = document.querySelector(`.segment-value[data-action="${action}"]`);
        if (!bar) return;
        
        const value = trainerState.userFreqs[action];
        const filledCells = value !== null ? value / 25 : 0;
        
        const cells = bar.querySelectorAll('.segment-cell');
        cells.forEach((cell, idx) => {
            cell.classList.remove('filled-raise', 'filled-call', 'filled-fold');
            if (value !== null && idx < filledCells) {
                cell.classList.add(`filled-${action}`);
            }
        });
        
        if (valueDisplay) {
            if (value !== null) {
                valueDisplay.textContent = `${value}%`;
                valueDisplay.classList.add('has-value');
            } else {
                valueDisplay.textContent = '—';
                valueDisplay.classList.remove('has-value');
            }
        }
    });
}

/**
 * Reset all segment bars
 */
function resetSegmentBars() {
    trainerState.userFreqs = { raise: null, call: null, fold: null };
    if (!positionHasCall(trainerState.currentPosition)) {
        trainerState.userFreqs.call = 0;
    }
    renderSegmentBars();
    updateSumIndicator();
}

function getFrequencySum() {
    const { raise, call, fold } = trainerState.userFreqs;
    let sum = 0;
    if (raise !== null) sum += raise;
    if (call !== null) sum += call;
    if (fold !== null) sum += fold;
    return sum;
}

function allFreqsSelected() {
    const { raise, call, fold } = trainerState.userFreqs;
    return raise !== null && call !== null && fold !== null;
}

function updateSumIndicator() {
    const indicator = document.getElementById('sum-indicator');
    if (!indicator) return;
    
    if (!allFreqsSelected()) {
        indicator.textContent = '';
        indicator.className = 'sum-indicator';
        return;
    }
    
    const sum = getFrequencySum();
    const isValid = sum === 100;
    
    indicator.innerHTML = `
        <span class="sum-icon">${isValid ? '✓' : '✗'}</span>
        합계: ${sum}%
    `;
    indicator.className = `sum-indicator ${isValid ? 'valid' : 'invalid'}`;
}

function updateSubmitButton() {
    const btn = document.getElementById('btn-submit');
    if (!btn) return;
    
    btn.disabled = !allFreqsSelected() || getFrequencySum() !== 100;
}

// ==========================================
// Submit & Result
// ==========================================

function submitAnswer() {
    if (!allFreqsSelected() || getFrequencySum() !== 100) return;
    
    const item = trainerState.deck[trainerState.currentIndex];
    const gto = item.gto;
    const user = trainerState.userFreqs;
    
    const isCorrect = user.raise === gto.raise && 
                      user.call === gto.call && 
                      user.fold === gto.fold;
    
    trainerState.sessionTotal++;
    if (isCorrect) trainerState.sessionCorrect++;
    
    // Record in stats
    recordHandResult(item.position, item.hand, isCorrect);
    
    // Store result
    trainerState.results.push({
        position: item.position,
        hand: item.hand,
        category: item.category,
        gto,
        userAnswer: { ...user },
        isCorrect
    });
    
    showResult(isCorrect, gto, user);
    hideActionArea();
    updateProgressBar();
}

function showResult(isCorrect, gto, user) {
    const resultArea = document.getElementById('result-area');
    if (!resultArea) return;
    
    resultArea.style.display = 'block';
    resultArea.className = `result-area ${isCorrect ? 'correct' : 'wrong'}`;
    
    const icon = isCorrect ? '✅' : '❌';
    const title = isCorrect ? 'Perfect!' : 'Incorrect';
    
    let gtoHTML = '<div class="gto-answer">';
    gtoHTML += `<span class="result-freq freq-raise">R ${gto.raise}%</span>`;
    if (positionHasCall(trainerState.currentPosition)) {
        gtoHTML += `<span class="result-freq freq-call">C ${gto.call}%</span>`;
    }
    gtoHTML += `<span class="result-freq freq-fold">F ${gto.fold}%</span>`;
    gtoHTML += '</div>';
    
    let detailHTML = '';
    if (!isCorrect) {
        detailHTML = '<div class="result-detail" style="margin-top: 6px;">';
        detailHTML += '나의 답: ';
        detailHTML += `<span class="result-freq freq-raise">R ${user.raise}%</span> `;
        if (positionHasCall(trainerState.currentPosition)) {
            detailHTML += `<span class="result-freq freq-call">C ${user.call}%</span> `;
        }
        detailHTML += `<span class="result-freq freq-fold">F ${user.fold}%</span>`;
        detailHTML += '</div>';
    }
    
    resultArea.innerHTML = `
        <div class="result-icon">${icon}</div>
        <div class="result-title">${title}</div>
        <div class="result-detail">GTO 정답</div>
        ${gtoHTML}
        ${detailHTML}
    `;
    
    // Show next button
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) nextBtn.style.display = 'inline-flex';
}

function hideResult() {
    const resultArea = document.getElementById('result-area');
    if (resultArea) resultArea.style.display = 'none';
    
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) nextBtn.style.display = 'none';
}

function showActionArea() {
    const area = document.getElementById('action-area');
    if (area) area.style.display = 'flex';
}

function hideActionArea() {
    const area = document.getElementById('action-area');
    if (area) area.style.display = 'none';
}

function nextHand() {
    trainerState.currentIndex++;
    dealNextHand();
}

// ==========================================
// Progress
// ==========================================

function updateProgressBar() {
    const fill = document.getElementById('progress-fill');
    const countText = document.getElementById('progress-count');
    const accuracyText = document.getElementById('progress-accuracy');
    
    const progress = (trainerState.currentIndex + (trainerState.results.length > trainerState.currentIndex ? 1 : 0)) / trainerState.deck.length * 100;
    
    if (fill) fill.style.width = `${progress}%`;
    if (countText) countText.textContent = `${Math.min(trainerState.currentIndex + 1, trainerState.deck.length)} / ${trainerState.deck.length}`;
    if (accuracyText) {
        const acc = trainerState.sessionTotal > 0 
            ? Math.round(trainerState.sessionCorrect / trainerState.sessionTotal * 100)
            : 0;
        accuracyText.textContent = `${acc}%`;
    }
}

// ==========================================
// Summary Screen
// ==========================================

function showSummary() {
    switchScreen('summary');
    
    const accuracy = trainerState.sessionTotal > 0 
        ? Math.round(trainerState.sessionCorrect / trainerState.sessionTotal * 100)
        : 0;
    
    // Main accuracy
    const accValue = document.getElementById('summary-accuracy');
    if (accValue) accValue.textContent = `${accuracy}%`;
    
    const accSub = document.getElementById('summary-score');
    if (accSub) accSub.textContent = `${trainerState.sessionCorrect} / ${trainerState.sessionTotal} correct`;
    
    // Position breakdown
    const posContainer = document.getElementById('summary-positions');
    if (posContainer) {
        const posMap = {};
        trainerState.results.forEach(r => {
            if (!posMap[r.position]) posMap[r.position] = { total: 0, correct: 0 };
            posMap[r.position].total++;
            if (r.isCorrect) posMap[r.position].correct++;
        });
        
        posContainer.innerHTML = '';
        for (const pos of POSITIONS) {
            if (!posMap[pos]) continue;
            const d = posMap[pos];
            const pctStr = Math.round(d.correct / d.total * 100);
            posContainer.innerHTML += `
                <div class="position-stat-card">
                    <span class="pos-name">${pos}</span>
                    <span class="pos-score">${pctStr}%</span>
                    <span class="pos-name">${d.correct}/${d.total}</span>
                </div>
            `;
        }
    }
    
    // Missed hands
    const missedContainer = document.getElementById('summary-missed');
    if (missedContainer) {
        const missed = trainerState.results.filter(r => !r.isCorrect);
        
        if (missed.length === 0) {
            missedContainer.innerHTML = '<div style="text-align:center; color: var(--color-raise); font-size: 0.8rem;">🎉 모든 핸드 정답!</div>';
        } else {
            missedContainer.innerHTML = '';
            missed.forEach(r => {
                let gtoStr = `R:${r.gto.raise}`;
                if (positionHasCall(r.position)) gtoStr += ` C:${r.gto.call}`;
                gtoStr += ` F:${r.gto.fold}`;
                
                missedContainer.innerHTML += `
                    <div class="missed-hand-item">
                        <div class="hand-info">
                            <span class="tag tag-position">${r.position}</span>
                            ${r.hand}
                        </div>
                        <div class="missed-detail">${gtoStr}</div>
                    </div>
                `;
            });
        }
    }
}

// ==========================================
// Stats Screen
// ==========================================

function showStatsScreen() {
    switchScreen('stats');
    
    const stats = getStats();
    
    document.getElementById('stat-total-sessions').textContent = stats.totalSessions;
    document.getElementById('stat-total-hands').textContent = stats.totalHands;
    document.getElementById('stat-overall-accuracy').textContent = `${getOverallAccuracy()}%`;
    
    // Recent sessions
    const recentContainer = document.getElementById('stat-recent');
    if (recentContainer) {
        if (stats.recentSessions.length === 0) {
            recentContainer.innerHTML = '<div style="text-align:center; color: var(--text-muted); font-size: 0.75rem;">아직 기록이 없습니다</div>';
        } else {
            recentContainer.innerHTML = '';
            const recent = [...stats.recentSessions].reverse().slice(0, 10);
            recent.forEach(s => {
                const date = new Date(s.date);
                const dateStr = `${date.getMonth()+1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2,'0')}`;
                recentContainer.innerHTML += `
                    <div class="missed-hand-item">
                        <div class="hand-info">${dateStr}</div>
                        <div class="missed-detail">${s.correct}/${s.total} (${s.accuracy}%)</div>
                    </div>
                `;
            });
        }
    }
    
    // Most missed
    const missedContainer = document.getElementById('stat-most-missed');
    if (missedContainer) {
        const missed = getMostMissedHands(8);
        if (missed.length === 0) {
            missedContainer.innerHTML = '<div style="text-align:center; color: var(--text-muted); font-size: 0.75rem;">데이터 없음</div>';
        } else {
            missedContainer.innerHTML = '';
            missed.forEach(m => {
                missedContainer.innerHTML += `
                    <div class="missed-hand-item">
                        <div class="hand-info">
                            <span class="tag tag-position">${m.position}</span>
                            ${m.hand}
                        </div>
                        <div class="missed-detail">${m.accuracy}% (${m.correct}/${m.total})</div>
                    </div>
                `;
            });
        }
    }
}

// ==========================================
// Screen management
// ==========================================

function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`screen-${screenId}`);
    if (target) target.classList.add('active');
}

// ==========================================
// Keyboard shortcuts
// ==========================================

function handleKeyboard(e) {
    // Only in trainer screen
    if (!trainerState.isRunning) return;
    
    const resultArea = document.getElementById('result-area');
    const isShowingResult = resultArea && resultArea.style.display !== 'none';
    
    if (isShowingResult) {
        // Space or Enter = next hand
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            nextHand();
        }
        return;
    }
    
    // Enter = submit (if valid)
    if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
    }
}

// ==========================================
// Init
// ==========================================

function initApp() {
    // Setup screen event listeners
    document.querySelectorAll('.position-toggle, .category-toggle').forEach(el => {
        el.addEventListener('change', updateStartButton);
    });
    
    // Start button
    document.getElementById('btn-start')?.addEventListener('click', startSession);
    
    // Segment bar cells — event delegation
    document.querySelectorAll('.segment-bar').forEach(bar => {
        const action = bar.dataset.action;
        bar.querySelectorAll('.segment-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                selectSegment(action, parseInt(cell.dataset.index));
            });
        });
    });
    
    // Submit
    document.getElementById('btn-submit')?.addEventListener('click', submitAnswer);
    
    // Next
    document.getElementById('btn-next')?.addEventListener('click', nextHand);
    
    // Back to setup
    document.querySelectorAll('.btn-back-setup').forEach(btn => {
        btn.addEventListener('click', () => {
            trainerState.isRunning = false;
            switchScreen('setup');
        });
    });
    
    // Stats
    document.getElementById('btn-stats')?.addEventListener('click', showStatsScreen);
    document.getElementById('btn-clear-stats')?.addEventListener('click', () => {
        if (confirm('모든 통계를 삭제하시겠습니까?')) {
            clearStats();
            showStatsScreen();
        }
    });
    
    // Play again
    document.getElementById('btn-play-again')?.addEventListener('click', startSession);
    
    // Quit mid-session
    document.getElementById('btn-quit')?.addEventListener('click', () => {
        if (confirm('세션을 종료하시겠습니까?')) {
            trainerState.isRunning = false;
            switchScreen('setup');
        }
    });
    
    // Keyboard
    document.addEventListener('keydown', handleKeyboard);
    
    // Init
    switchScreen('setup');
    initSetupScreen();
}

// Start when DOM ready
document.addEventListener('DOMContentLoaded', initApp);
