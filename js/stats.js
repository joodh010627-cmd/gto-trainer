// Stats tracking module (localStorage)

const STATS_KEY = 'rfi_trainer_stats';

function getStats() {
    try {
        const data = localStorage.getItem(STATS_KEY);
        if (data) return JSON.parse(data);
    } catch (e) {}
    return {
        totalSessions: 0,
        totalHands: 0,
        totalCorrect: 0,
        positionStats: {},
        handStats: {},
        recentSessions: []
    };
}

function saveStats(stats) {
    try {
        localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (e) {}
}

/**
 * Record a single hand result
 */
function recordHandResult(position, handName, isCorrect) {
    const stats = getStats();
    
    stats.totalHands++;
    if (isCorrect) stats.totalCorrect++;
    
    // Position stats
    if (!stats.positionStats[position]) {
        stats.positionStats[position] = { total: 0, correct: 0 };
    }
    stats.positionStats[position].total++;
    if (isCorrect) stats.positionStats[position].correct++;
    
    // Hand stats
    const handKey = `${position}_${handName}`;
    if (!stats.handStats[handKey]) {
        stats.handStats[handKey] = { total: 0, correct: 0 };
    }
    stats.handStats[handKey].total++;
    if (isCorrect) stats.handStats[handKey].correct++;
    
    saveStats(stats);
}

/**
 * Record a completed session
 */
function recordSession(sessionData) {
    const stats = getStats();
    
    stats.totalSessions++;
    
    // Keep last 20 sessions
    stats.recentSessions.push({
        date: new Date().toISOString(),
        total: sessionData.total,
        correct: sessionData.correct,
        positions: sessionData.positions,
        accuracy: sessionData.total > 0 
            ? Math.round(sessionData.correct / sessionData.total * 100) 
            : 0
    });
    
    if (stats.recentSessions.length > 20) {
        stats.recentSessions = stats.recentSessions.slice(-20);
    }
    
    saveStats(stats);
}

/**
 * Get overall accuracy
 */
function getOverallAccuracy() {
    const stats = getStats();
    if (stats.totalHands === 0) return 0;
    return Math.round(stats.totalCorrect / stats.totalHands * 100);
}

/**
 * Get most missed hands
 */
function getMostMissedHands(limit = 10) {
    const stats = getStats();
    const hands = [];
    
    for (const [key, val] of Object.entries(stats.handStats)) {
        const missed = val.total - val.correct;
        if (missed > 0) {
            const [position, hand] = key.split('_');
            hands.push({
                position,
                hand,
                total: val.total,
                correct: val.correct,
                missed,
                accuracy: Math.round(val.correct / val.total * 100)
            });
        }
    }
    
    hands.sort((a, b) => b.missed - a.missed || a.accuracy - b.accuracy);
    return hands.slice(0, limit);
}

/**
 * Clear all stats
 */
function clearStats() {
    localStorage.removeItem(STATS_KEY);
}
