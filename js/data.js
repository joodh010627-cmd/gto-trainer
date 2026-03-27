// RFI Range Data - NL25 6max, 100bb effective, 5% rake / 8bb cap, 2.5x open
// Position → Hand → { raise, call, fold }

const POSITIONS = ['UTG', 'HJ', 'CO', 'BTN', 'SB'];
const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];

// Generate all 169 unique hands
function generateAll169Hands() {
    const hands = [];
    for (let i = 0; i < 13; i++) {
        for (let j = 0; j < 13; j++) {
            if (i === j) {
                hands.push({ hand: RANKS[i] + RANKS[j], category: 'Pocket' });
            } else if (i < j) {
                hands.push({ hand: RANKS[i] + RANKS[j] + 's', category: 'Suited' });
            } else {
                hands.push({ hand: RANKS[j] + RANKS[i] + 'o', category: 'Offsuit' });
            }
        }
    }
    return hands;
}

const ALL_HANDS = generateAll169Hands();

// RFI Range data from CSV
// Format: { "Position": { "Hand": { raise: %, call: %, fold: % } } }
// Hands not listed are 100% fold (raise=0, call=0, fold=100)

const RFI_DATA = {
    UTG: {
        // Pocket Pairs
        'AA': { raise: 100, call: 0, fold: 0 },
        'KK': { raise: 100, call: 0, fold: 0 },
        'QQ': { raise: 100, call: 0, fold: 0 },
        'JJ': { raise: 100, call: 0, fold: 0 },
        'TT': { raise: 100, call: 0, fold: 0 },
        '99': { raise: 100, call: 0, fold: 0 },
        '88': { raise: 100, call: 0, fold: 0 },
        '77': { raise: 75, call: 0, fold: 25 },
        '66': { raise: 25, call: 0, fold: 75 },
        '55': { raise: 25, call: 0, fold: 75 },
        // Suited
        'AKs': { raise: 100, call: 0, fold: 0 },
        'AQs': { raise: 100, call: 0, fold: 0 },
        'AJs': { raise: 100, call: 0, fold: 0 },
        'ATs': { raise: 100, call: 0, fold: 0 },
        'A9s': { raise: 100, call: 0, fold: 0 },
        'A8s': { raise: 100, call: 0, fold: 0 },
        'A7s': { raise: 100, call: 0, fold: 0 },
        'A6s': { raise: 100, call: 0, fold: 0 },
        'A5s': { raise: 100, call: 0, fold: 0 },
        'A4s': { raise: 100, call: 0, fold: 0 },
        'A3s': { raise: 100, call: 0, fold: 0 },
        'A2s': { raise: 100, call: 0, fold: 0 },
        'KQs': { raise: 100, call: 0, fold: 0 },
        'KJs': { raise: 100, call: 0, fold: 0 },
        'KTs': { raise: 100, call: 0, fold: 0 },
        'K9s': { raise: 100, call: 0, fold: 0 },
        'K8s': { raise: 100, call: 0, fold: 0 },
        'K7s': { raise: 100, call: 0, fold: 0 },
        'K6s': { raise: 75, call: 0, fold: 25 },
        'K5s': { raise: 100, call: 0, fold: 0 },
        'QJs': { raise: 100, call: 0, fold: 0 },
        'QTs': { raise: 100, call: 0, fold: 0 },
        'Q9s': { raise: 75, call: 0, fold: 25 },
        'JTs': { raise: 100, call: 0, fold: 0 },
        'T9s': { raise: 25, call: 0, fold: 75 },
        '65s': { raise: 25, call: 0, fold: 75 },
        '54s': { raise: 25, call: 0, fold: 75 },
        // Offsuit
        'AKo': { raise: 100, call: 0, fold: 0 },
        'AQo': { raise: 100, call: 0, fold: 0 },
        'AJo': { raise: 100, call: 0, fold: 0 },
        'ATo': { raise: 100, call: 0, fold: 0 },
        'A5o': { raise: 25, call: 0, fold: 75 },
        'KQo': { raise: 100, call: 0, fold: 0 },
        'KJo': { raise: 100, call: 0, fold: 0 },
        'KTo': { raise: 50, call: 0, fold: 50 },
        'QJo': { raise: 25, call: 0, fold: 75 },
    },

    HJ: {
        // Pocket Pairs
        'AA': { raise: 100, call: 0, fold: 0 },
        'KK': { raise: 100, call: 0, fold: 0 },
        'QQ': { raise: 100, call: 0, fold: 0 },
        'JJ': { raise: 100, call: 0, fold: 0 },
        'TT': { raise: 100, call: 0, fold: 0 },
        '99': { raise: 100, call: 0, fold: 0 },
        '88': { raise: 100, call: 0, fold: 0 },
        '77': { raise: 100, call: 0, fold: 0 },
        '66': { raise: 100, call: 0, fold: 0 },
        '55': { raise: 50, call: 0, fold: 50 },
        // Suited
        'AKs': { raise: 100, call: 0, fold: 0 },
        'AQs': { raise: 100, call: 0, fold: 0 },
        'AJs': { raise: 100, call: 0, fold: 0 },
        'ATs': { raise: 100, call: 0, fold: 0 },
        'A9s': { raise: 100, call: 0, fold: 0 },
        'A8s': { raise: 100, call: 0, fold: 0 },
        'A7s': { raise: 100, call: 0, fold: 0 },
        'A6s': { raise: 100, call: 0, fold: 0 },
        'A5s': { raise: 100, call: 0, fold: 0 },
        'A4s': { raise: 100, call: 0, fold: 0 },
        'A3s': { raise: 100, call: 0, fold: 0 },
        'A2s': { raise: 100, call: 0, fold: 0 },
        'KQs': { raise: 100, call: 0, fold: 0 },
        'KJs': { raise: 100, call: 0, fold: 0 },
        'KTs': { raise: 100, call: 0, fold: 0 },
        'K9s': { raise: 100, call: 0, fold: 0 },
        'K8s': { raise: 100, call: 0, fold: 0 },
        'K7s': { raise: 100, call: 0, fold: 0 },
        'K6s': { raise: 100, call: 0, fold: 0 },
        'K5s': { raise: 100, call: 0, fold: 0 },
        'K4s': { raise: 100, call: 0, fold: 0 },
        'K3s': { raise: 25, call: 0, fold: 75 },
        'QJs': { raise: 100, call: 0, fold: 0 },
        'QTs': { raise: 100, call: 0, fold: 0 },
        'Q9s': { raise: 100, call: 0, fold: 0 },
        'Q8s': { raise: 75, call: 0, fold: 25 },
        'JTs': { raise: 100, call: 0, fold: 0 },
        'J9s': { raise: 50, call: 0, fold: 50 },
        'T9s': { raise: 50, call: 0, fold: 50 },
        '65s': { raise: 25, call: 0, fold: 75 },
        '54s': { raise: 25, call: 0, fold: 75 },
        // Offsuit
        'AKo': { raise: 100, call: 0, fold: 0 },
        'AQo': { raise: 100, call: 0, fold: 0 },
        'AJo': { raise: 100, call: 0, fold: 0 },
        'ATo': { raise: 100, call: 0, fold: 0 },
        'A9o': { raise: 75, call: 0, fold: 25 },
        'A8o': { raise: 25, call: 0, fold: 75 },
        'A5o': { raise: 50, call: 0, fold: 50 },
        'KQo': { raise: 100, call: 0, fold: 0 },
        'KJo': { raise: 100, call: 0, fold: 0 },
        'KTo': { raise: 100, call: 0, fold: 0 },
        'QJo': { raise: 100, call: 0, fold: 0 },
        'QTo': { raise: 25, call: 0, fold: 75 },
    },

    CO: {
        // Pocket Pairs
        'AA': { raise: 100, call: 0, fold: 0 },
        'KK': { raise: 100, call: 0, fold: 0 },
        'QQ': { raise: 100, call: 0, fold: 0 },
        'JJ': { raise: 100, call: 0, fold: 0 },
        'TT': { raise: 100, call: 0, fold: 0 },
        '99': { raise: 100, call: 0, fold: 0 },
        '88': { raise: 100, call: 0, fold: 0 },
        '77': { raise: 100, call: 0, fold: 0 },
        '66': { raise: 100, call: 0, fold: 0 },
        '55': { raise: 100, call: 0, fold: 0 },
        '44': { raise: 50, call: 0, fold: 50 },
        '33': { raise: 25, call: 0, fold: 75 },
        // Suited
        'AKs': { raise: 100, call: 0, fold: 0 },
        'AQs': { raise: 100, call: 0, fold: 0 },
        'AJs': { raise: 100, call: 0, fold: 0 },
        'ATs': { raise: 100, call: 0, fold: 0 },
        'A9s': { raise: 100, call: 0, fold: 0 },
        'A8s': { raise: 100, call: 0, fold: 0 },
        'A7s': { raise: 100, call: 0, fold: 0 },
        'A6s': { raise: 100, call: 0, fold: 0 },
        'A5s': { raise: 100, call: 0, fold: 0 },
        'A4s': { raise: 100, call: 0, fold: 0 },
        'A3s': { raise: 100, call: 0, fold: 0 },
        'A2s': { raise: 100, call: 0, fold: 0 },
        'KQs': { raise: 100, call: 0, fold: 0 },
        'KJs': { raise: 100, call: 0, fold: 0 },
        'KTs': { raise: 100, call: 0, fold: 0 },
        'K9s': { raise: 100, call: 0, fold: 0 },
        'K8s': { raise: 100, call: 0, fold: 0 },
        'K7s': { raise: 100, call: 0, fold: 0 },
        'K6s': { raise: 100, call: 0, fold: 0 },
        'K5s': { raise: 100, call: 0, fold: 0 },
        'K4s': { raise: 100, call: 0, fold: 0 },
        'K3s': { raise: 100, call: 0, fold: 0 },
        'K2s': { raise: 50, call: 0, fold: 50 },
        'QJs': { raise: 100, call: 0, fold: 0 },
        'QTs': { raise: 100, call: 0, fold: 0 },
        'Q9s': { raise: 100, call: 0, fold: 0 },
        'Q8s': { raise: 100, call: 0, fold: 0 },
        'Q6s': { raise: 25, call: 0, fold: 75 },
        'JTs': { raise: 100, call: 0, fold: 0 },
        'J9s': { raise: 100, call: 0, fold: 0 },
        'J8s': { raise: 100, call: 0, fold: 0 },
        'J7s': { raise: 50, call: 0, fold: 50 },
        'T9s': { raise: 100, call: 0, fold: 0 },
        'T8s': { raise: 50, call: 0, fold: 50 },
        '98s': { raise: 75, call: 0, fold: 25 },
        '65s': { raise: 25, call: 0, fold: 75 },
        '54s': { raise: 25, call: 0, fold: 75 },
        // Offsuit
        'AKo': { raise: 100, call: 0, fold: 0 },
        'AQo': { raise: 100, call: 0, fold: 0 },
        'AJo': { raise: 100, call: 0, fold: 0 },
        'ATo': { raise: 100, call: 0, fold: 0 },
        'A9o': { raise: 100, call: 0, fold: 0 },
        'A8o': { raise: 100, call: 0, fold: 0 },
        'A7o': { raise: 75, call: 0, fold: 25 },
        'A5o': { raise: 100, call: 0, fold: 0 },
        'KQo': { raise: 100, call: 0, fold: 0 },
        'KJo': { raise: 100, call: 0, fold: 0 },
        'KTo': { raise: 100, call: 0, fold: 0 },
        'K9o': { raise: 50, call: 0, fold: 50 },
        'QJo': { raise: 100, call: 0, fold: 0 },
        'QTo': { raise: 100, call: 0, fold: 0 },
        'JTo': { raise: 100, call: 0, fold: 0 },
    },

    BTN: {
        // Pocket Pairs
        'AA': { raise: 100, call: 0, fold: 0 },
        'KK': { raise: 100, call: 0, fold: 0 },
        'QQ': { raise: 100, call: 0, fold: 0 },
        'JJ': { raise: 100, call: 0, fold: 0 },
        'TT': { raise: 100, call: 0, fold: 0 },
        '99': { raise: 100, call: 0, fold: 0 },
        '88': { raise: 100, call: 0, fold: 0 },
        '77': { raise: 100, call: 0, fold: 0 },
        '66': { raise: 100, call: 0, fold: 0 },
        '55': { raise: 100, call: 0, fold: 0 },
        '44': { raise: 100, call: 0, fold: 0 },
        '33': { raise: 100, call: 0, fold: 0 },
        '22': { raise: 25, call: 0, fold: 75 },
        // Suited
        'AKs': { raise: 100, call: 0, fold: 0 },
        'AQs': { raise: 100, call: 0, fold: 0 },
        'AJs': { raise: 100, call: 0, fold: 0 },
        'ATs': { raise: 100, call: 0, fold: 0 },
        'A9s': { raise: 100, call: 0, fold: 0 },
        'A8s': { raise: 100, call: 0, fold: 0 },
        'A7s': { raise: 100, call: 0, fold: 0 },
        'A6s': { raise: 100, call: 0, fold: 0 },
        'A5s': { raise: 100, call: 0, fold: 0 },
        'A4s': { raise: 100, call: 0, fold: 0 },
        'A3s': { raise: 100, call: 0, fold: 0 },
        'A2s': { raise: 100, call: 0, fold: 0 },
        'KQs': { raise: 100, call: 0, fold: 0 },
        'KJs': { raise: 100, call: 0, fold: 0 },
        'KTs': { raise: 100, call: 0, fold: 0 },
        'K9s': { raise: 100, call: 0, fold: 0 },
        'K8s': { raise: 100, call: 0, fold: 0 },
        'K7s': { raise: 100, call: 0, fold: 0 },
        'K6s': { raise: 100, call: 0, fold: 0 },
        'K5s': { raise: 100, call: 0, fold: 0 },
        'K4s': { raise: 100, call: 0, fold: 0 },
        'K3s': { raise: 100, call: 0, fold: 0 },
        'K2s': { raise: 100, call: 0, fold: 0 },
        'QJs': { raise: 100, call: 0, fold: 0 },
        'QTs': { raise: 100, call: 0, fold: 0 },
        'Q9s': { raise: 100, call: 0, fold: 0 },
        'Q8s': { raise: 100, call: 0, fold: 0 },
        'Q7s': { raise: 100, call: 0, fold: 0 },
        'Q6s': { raise: 100, call: 0, fold: 0 },
        'Q5s': { raise: 100, call: 0, fold: 0 },
        'Q4s': { raise: 100, call: 0, fold: 0 },
        'Q3s': { raise: 75, call: 0, fold: 25 },
        'JTs': { raise: 100, call: 0, fold: 0 },
        'J9s': { raise: 100, call: 0, fold: 0 },
        'J8s': { raise: 100, call: 0, fold: 0 },
        'J7s': { raise: 100, call: 0, fold: 0 },
        'J6s': { raise: 100, call: 0, fold: 0 },
        'J5s': { raise: 100, call: 0, fold: 0 },
        'T9s': { raise: 100, call: 0, fold: 0 },
        'T8s': { raise: 100, call: 0, fold: 0 },
        'T7s': { raise: 100, call: 0, fold: 0 },
        'T6s': { raise: 100, call: 0, fold: 0 },
        '98s': { raise: 100, call: 0, fold: 0 },
        '97s': { raise: 100, call: 0, fold: 0 },
        '87s': { raise: 100, call: 0, fold: 0 },
        '86s': { raise: 100, call: 0, fold: 0 },
        '76s': { raise: 100, call: 0, fold: 0 },
        '65s': { raise: 100, call: 0, fold: 0 },
        '54s': { raise: 75, call: 0, fold: 25 },
        // Offsuit
        'AKo': { raise: 100, call: 0, fold: 0 },
        'AQo': { raise: 100, call: 0, fold: 0 },
        'AJo': { raise: 100, call: 0, fold: 0 },
        'ATo': { raise: 100, call: 0, fold: 0 },
        'A9o': { raise: 100, call: 0, fold: 0 },
        'A8o': { raise: 100, call: 0, fold: 0 },
        'A7o': { raise: 100, call: 0, fold: 0 },
        'A6o': { raise: 100, call: 0, fold: 0 },
        'A5o': { raise: 100, call: 0, fold: 0 },
        'A4o': { raise: 100, call: 0, fold: 0 },
        'A3o': { raise: 100, call: 0, fold: 0 },
        'KQo': { raise: 100, call: 0, fold: 0 },
        'KJo': { raise: 100, call: 0, fold: 0 },
        'KTo': { raise: 100, call: 0, fold: 0 },
        'K9o': { raise: 100, call: 0, fold: 0 },
        'K8o': { raise: 100, call: 0, fold: 0 },
        'K7o': { raise: 25, call: 0, fold: 75 },
        'QJo': { raise: 100, call: 0, fold: 0 },
        'QTo': { raise: 100, call: 0, fold: 0 },
        'Q9o': { raise: 100, call: 0, fold: 0 },
        'J9o': { raise: 100, call: 0, fold: 0 },
        'T9o': { raise: 100, call: 0, fold: 0 },
        'T8o': { raise: 25, call: 0, fold: 75 },
    },

    SB: {
        // Pocket Pairs
        'AA': { raise: 100, call: 0, fold: 0 },
        'KK': { raise: 100, call: 0, fold: 0 },
        'QQ': { raise: 100, call: 0, fold: 0 },
        'JJ': { raise: 75, call: 25, fold: 0 },
        'TT': { raise: 100, call: 0, fold: 0 },
        '99': { raise: 50, call: 50, fold: 0 },
        '88': { raise: 50, call: 50, fold: 0 },
        '77': { raise: 50, call: 50, fold: 0 },
        '66': { raise: 50, call: 50, fold: 0 },
        '55': { raise: 50, call: 50, fold: 0 },
        '44': { raise: 75, call: 25, fold: 0 },
        '33': { raise: 75, call: 25, fold: 0 },
        '22': { raise: 100, call: 0, fold: 0 },
        // Suited
        'AKs': { raise: 100, call: 0, fold: 0 },
        'AQs': { raise: 100, call: 0, fold: 0 },
        'AJs': { raise: 100, call: 0, fold: 0 },
        'ATs': { raise: 100, call: 0, fold: 0 },
        'A9s': { raise: 75, call: 25, fold: 0 },
        'A8s': { raise: 50, call: 50, fold: 0 },
        'A7s': { raise: 25, call: 75, fold: 0 },
        'A6s': { raise: 50, call: 50, fold: 0 },
        'A5s': { raise: 50, call: 50, fold: 0 },
        'A4s': { raise: 25, call: 75, fold: 0 },
        'A3s': { raise: 25, call: 75, fold: 0 },
        'A2s': { raise: 75, call: 25, fold: 0 },
        'KQs': { raise: 100, call: 0, fold: 0 },
        'KJs': { raise: 100, call: 0, fold: 0 },
        'KTs': { raise: 75, call: 25, fold: 0 },
        'K9s': { raise: 25, call: 75, fold: 0 },
        'K8s': { raise: 25, call: 75, fold: 0 },
        'K7s': { raise: 75, call: 25, fold: 0 },
        'K6s': { raise: 75, call: 25, fold: 0 },
        'K5s': { raise: 75, call: 25, fold: 0 },
        'K4s': { raise: 100, call: 0, fold: 0 },
        'K3s': { raise: 100, call: 0, fold: 0 },
        'K2s': { raise: 100, call: 0, fold: 0 },
        'QJs': { raise: 75, call: 25, fold: 0 },
        'QTs': { raise: 25, call: 75, fold: 0 },
        'Q9s': { raise: 25, call: 75, fold: 0 },
        'Q8s': { raise: 75, call: 25, fold: 0 },
        'Q7s': { raise: 100, call: 0, fold: 0 },
        'Q6s': { raise: 100, call: 0, fold: 0 },
        'Q5s': { raise: 100, call: 0, fold: 0 },
        'Q4s': { raise: 100, call: 0, fold: 0 },
        'Q3s': { raise: 100, call: 0, fold: 0 },
        'Q2s': { raise: 75, call: 25, fold: 0 },
        'JTs': { raise: 50, call: 50, fold: 0 },
        'J9s': { raise: 25, call: 75, fold: 0 },
        'J8s': { raise: 100, call: 0, fold: 0 },
        'J7s': { raise: 100, call: 0, fold: 0 },
        'J6s': { raise: 50, call: 50, fold: 0 },
        'J5s': { raise: 50, call: 50, fold: 0 },
        'J4s': { raise: 75, call: 25, fold: 0 },
        'J3s': { raise: 25, call: 50, fold: 25 },
        'T9s': { raise: 50, call: 50, fold: 0 },
        'T8s': { raise: 50, call: 50, fold: 0 },
        'T7s': { raise: 100, call: 0, fold: 0 },
        'T6s': { raise: 50, call: 50, fold: 0 },
        'T5s': { raise: 0, call: 100, fold: 0 },
        '98s': { raise: 75, call: 25, fold: 0 },
        '97s': { raise: 100, call: 0, fold: 0 },
        '96s': { raise: 100, call: 0, fold: 0 },
        '95s': { raise: 0, call: 75, fold: 25 },
        '87s': { raise: 75, call: 25, fold: 0 },
        '86s': { raise: 100, call: 0, fold: 0 },
        '85s': { raise: 75, call: 25, fold: 0 },
        '76s': { raise: 75, call: 25, fold: 0 },
        '75s': { raise: 100, call: 0, fold: 0 },
        '74s': { raise: 0, call: 75, fold: 25 },
        '65s': { raise: 75, call: 25, fold: 0 },
        '64s': { raise: 50, call: 50, fold: 0 },
        '54s': { raise: 75, call: 25, fold: 0 },
        '53s': { raise: 50, call: 50, fold: 0 },
        // Offsuit
        'AKo': { raise: 100, call: 0, fold: 0 },
        'AQo': { raise: 100, call: 0, fold: 0 },
        'AJo': { raise: 75, call: 25, fold: 0 },
        'ATo': { raise: 75, call: 25, fold: 0 },
        'A9o': { raise: 100, call: 0, fold: 0 },
        'A8o': { raise: 100, call: 0, fold: 0 },
        'A7o': { raise: 100, call: 0, fold: 0 },
        'A6o': { raise: 100, call: 0, fold: 0 },
        'A5o': { raise: 100, call: 0, fold: 0 },
        'A4o': { raise: 75, call: 25, fold: 0 },
        'A3o': { raise: 75, call: 25, fold: 0 },
        'A2o': { raise: 50, call: 50, fold: 0 },
        'KQo': { raise: 75, call: 25, fold: 0 },
        'KJo': { raise: 50, call: 50, fold: 0 },
        'KTo': { raise: 75, call: 25, fold: 0 },
        'K9o': { raise: 100, call: 0, fold: 0 },
        'K8o': { raise: 50, call: 50, fold: 0 },
        'K7o': { raise: 50, call: 50, fold: 0 },
        'K6o': { raise: 0, call: 25, fold: 75 },
        'QJo': { raise: 75, call: 25, fold: 0 },
        'QTo': { raise: 100, call: 0, fold: 0 },
        'Q9o': { raise: 75, call: 25, fold: 0 },
        'Q8o': { raise: 0, call: 50, fold: 50 },
        'JTo': { raise: 75, call: 25, fold: 0 },
        'J9o': { raise: 75, call: 25, fold: 0 },
        'J8o': { raise: 0, call: 25, fold: 75 },
        'T9o': { raise: 75, call: 25, fold: 0 },
        'T8o': { raise: 25, call: 50, fold: 25 },
        '98o': { raise: 50, call: 50, fold: 0 },
        '87o': { raise: 0, call: 25, fold: 75 },
    }
};

// Helper: get action data for a hand at a position
function getHandData(position, handName) {
    const posData = RFI_DATA[position];
    if (posData && posData[handName]) {
        return posData[handName];
    }
    // Hand not in data = 100% fold
    return { raise: 0, call: 0, fold: 100 };
}

// Helper: check if position has call option
function positionHasCall(position) {
    return position === 'SB';
}

// Helper: get positions that fold before current position
function getFoldPositions(position) {
    const order = ['UTG', 'HJ', 'CO', 'BTN', 'SB'];
    const idx = order.indexOf(position);
    return order.slice(0, idx);
}

// Generate random suits for a hand
function generateCardSuits(handName) {
    const suits = ['s', 'h', 'd', 'c']; // spade, heart, diamond, club
    
    if (handName.length === 2) {
        // Pocket pair
        const available = [...suits];
        const s1idx = Math.floor(Math.random() * available.length);
        const s1 = available.splice(s1idx, 1)[0];
        const s2idx = Math.floor(Math.random() * available.length);
        const s2 = available[s2idx];
        return [s1, s2];
    } else if (handName.endsWith('s')) {
        // Suited
        const suit = suits[Math.floor(Math.random() * suits.length)];
        return [suit, suit];
    } else {
        // Offsuit
        const s1 = suits[Math.floor(Math.random() * suits.length)];
        let s2;
        do {
            s2 = suits[Math.floor(Math.random() * suits.length)];
        } while (s2 === s1);
        return [s1, s2];
    }
}

// Get hand name without suffix for rank extraction
function getHandRanks(handName) {
    return [handName[0], handName[1]];
}
