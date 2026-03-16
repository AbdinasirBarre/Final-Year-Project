const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');
const startWaveBtn = document.getElementById('startWaveBtn');
const waveNumberEl = document.getElementById('waveNumber');
const currencyAmountEl = document.getElementById('currencyAmount');
const currencyWarningEl = document.getElementById('currencyWarning');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const restartBtn = document.getElementById('restartBtn');
const healthContainer = document.getElementById('healthContainer');
const towerMenu = document.getElementById('towerMenu');
const towerManageMenu = document.getElementById('towerManageMenu');

// Tower manage menu elements
const tmSwatch = document.getElementById('tmSwatch');
const tmName = document.getElementById('tmName');
const tmLevel = document.getElementById('tmLevel');
const tmStats = document.getElementById('tmStats');
const upgradeOption = document.getElementById('upgradeOption');
const upgradeLabel = document.getElementById('upgradeLabel');
const upgradeStats = document.getElementById('upgradeStats');
const upgradeCost = document.getElementById('upgradeCost');
const sellOption = document.getElementById('sellOption');
const sellRefund = document.getElementById('sellRefund');

// Pop-up elements
const infoPopup = document.getElementById('infoPopup');
const popupBox = document.getElementById('popupBox');

// Quiz elements
const quizPopup = document.getElementById('quizPopup');
const quizQuestionsWrapper = document.getElementById('quizQuestionsWrapper');
const quizSubmitBtn = document.getElementById('quizSubmitBtn');
const quizResult = document.getElementById('quizResult');
const quizScoreEl = document.getElementById('quizScoreEl');
const quizResultText = document.getElementById('quizResultText');
const quizDismissBtn = document.getElementById('quizDismissBtn');

// --- Image Loading ---
const image = new Image();
image.src = "./img/CyberMap.png";

// --- State Management ---
let waypoints = [];
let enemies = [];
let towers = [];
let projectiles = [];
let placementSpots = [];
let gameInitialized = false;
let waveActive = false;
let waveNumber = 1;
let gameOver = false;
let gamePaused = false;

// --- Menu State ---
let activeSpot = null;
let activeTower = null;

// --- Health ---
const MAX_HEALTH = 5;
let health = MAX_HEALTH;

function updateHealthDisplay() {
    const hearts = healthContainer.querySelectorAll('.heart');
    hearts.forEach((heart, i) => {
        if (i < health) heart.classList.add('active');
        else heart.classList.remove('active');
    });
}

function loseHealth() {
    if (gameOver) return;
    const hearts = healthContainer.querySelectorAll('.heart');
    if (health > 0) {
        const lostHeart = hearts[health - 1];
        lostHeart.classList.add('hit');
        setTimeout(() => lostHeart.classList.remove('hit'), 500);
    }
    health--;
    updateHealthDisplay();
    if (health <= 0) triggerGameOver();
}

// --- Game Over ---
function triggerGameOver() {
    gameOver = true;
    waveActive = false;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Game Over';
    closeTowerMenu();
    closeTowerManageMenu();
    gameOverOverlay.classList.add('show');
}

function restartGame() {
    health = MAX_HEALTH;
    updateHealthDisplay();
    currency = 100;
    updateCurrencyDisplay();
    waveNumber = 1;
    waveNumberEl.textContent = waveNumber;
    waveActive = false;
    gamePaused = false;
    enemies.length = 0;
    towers.length = 0;
    projectiles.length = 0;
    placementSpots.length = 0;
    closeTowerMenu();
    closeTowerManageMenu();

    // Reset pop-up tracking
    shownPopups.clear();
    introShown = false;
    quizShown = false;
    quizScoreEl.textContent = '';
    quizResultText.textContent = '';
    quizResult.classList.remove('show');
    quizQuestionsWrapper.classList.remove('hide');
    quizSubmitBtn.disabled = true;
    resetQuizSelections();

    PLACEMENT_POSITIONS.forEach(pos => {
        placementSpots.push(new PlacementSpot({
            position: { x: pos.x, y: pos.y }
        }));
    });

    startWaveBtn.disabled = false;
    startWaveBtn.textContent = 'Start Wave';
    gameOverOverlay.classList.remove('show');
    setTimeout(() => { gameOver = false; }, 50);

    // Show intro again on restart
    showIntroPopup();
}

restartBtn.addEventListener('click', () => restartGame());

// --- Currency ---
let currency = 100;

function updateCurrencyDisplay() {
    currencyAmountEl.textContent = currency;
    updateTowerMenuAffordability();
    if (activeTower) updateTowerManageMenuContent();
}

let warningTimeout = null;
function showCurrencyWarning() {
    currencyWarningEl.classList.add('show');
    if (warningTimeout) clearTimeout(warningTimeout);
    warningTimeout = setTimeout(() => {
        currencyWarningEl.classList.remove('show');
    }, 1500);
}

// --- Wave Bonus Popup ---
function showWaveBonusPopup(clearedWave, bonus) {
    const gameWrapper = document.querySelector('.game-wrapper');
    const popup = document.createElement('div');
    popup.className = 'wave-bonus-popup';
    popup.textContent = `WAVE ${clearedWave} CLEARED  — +${bonus} ⚡`;
    gameWrapper.appendChild(popup);
    setTimeout(() => popup.remove(), 2200);
}

// --- Mouse Tracking ---
const mouse = { x: undefined, y: undefined };
window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
});

// ============================
// EDUCATIONAL POP-UP SYSTEM
// ============================

// Pop-up queue for chained popups
let popupQueue = [];
let popupCallback = null;

function buildPopupHTML(data) {
    let html = '';

    if (data.label) {
        html += `<div class="popup-label">${data.label}</div>`;
    }

    if (data.title) {
        html += `<div class="popup-title">${data.title}</div>`;
    }

    if (data.body) {
        html += `<p class="popup-body">${data.body}</p>`;
    }

    // Threat section
    if (data.threatLabel || data.threatName) {
        html += `<hr class="popup-divider">`;
        html += `<div class="popup-threat-section">`;
        if (data.threatLabel) {
            html += `<div class="popup-threat-label" style="color:${data.threatColor || '#fff'}">${data.threatLabel}</div>`;
        }
        if (data.threatName) {
            html += `<div class="popup-threat-name" style="color:${data.threatColor || '#fff'}">${data.threatName}</div>`;
        }
        if (data.threatDesc) {
            html += `<p class="popup-threat-desc">${data.threatDesc}</p>`;
        }
        html += `</div>`;
    }

    // Defence section
    if (data.defenceLabel || data.defenceName) {
        html += `<hr class="popup-divider">`;
        html += `<div class="popup-defence-section">`;
        if (data.defenceLabel) {
            html += `<div class="popup-defence-label">${data.defenceLabel}</div>`;
        }
        if (data.defenceName) {
            html += `<div class="popup-defence-name">${data.defenceName}</div>`;
        }
        if (data.defenceDesc) {
            html += `<p class="popup-defence-desc">${data.defenceDesc}</p>`;
        }
        html += `</div>`;
    }

    html += `<button class="popup-btn" id="popupDismissBtn">${data.btnText || 'Got It'}</button>`;

    return html;
}

function showPopup(data, callback) {
    gamePaused = true;
    popupBox.innerHTML = buildPopupHTML(data);
    infoPopup.classList.remove('hidden');

    const btn = document.getElementById('popupDismissBtn');
    btn.addEventListener('click', () => {
        infoPopup.classList.add('hidden');
        if (callback) {
            callback();
        } else {
            gamePaused = false;
        }
    }, { once: true });
}

function showPopupChain(popups, finalCallback) {
    if (popups.length === 0) {
        if (finalCallback) finalCallback();
        else gamePaused = false;
        return;
    }

    const current = popups.shift();
    showPopup(current, () => {
        showPopupChain(popups, finalCallback);
    });
}

// ============================
// INTRO POP-UP (shown on game load)
// ============================
let introShown = false;

function showIntroPopup() {
    if (introShown) return;
    introShown = true;

    const introData = {
        label: '// Welcome, Player',
        title: 'Cyber Defence',
        body: 'Your organisation\'s network is under attack. Your mission is to deploy defensive towers along the network path to stop incoming cyber threats.'
            + '<br><br>'
            + 'Your server has <strong style="color:#FF3333;">5 health points</strong> — shown by the hearts in the <strong>top-left</strong>. Every threat that reaches the end costs one heart. Lose them all and the server is breached.'
            + '<br><br>'
            + 'Use the <strong style="color:#208cff;">Start Wave</strong> button in the <strong>top-right</strong> to begin each wave. Place your defences on the highlighted spots before you start.'
            + '<br><br>'
            + 'Good luck.',
        btnText: 'Begin'
    };

    showPopup(introData, () => {
        // After intro, show Wave 1 threat briefing
        showWaveBriefing();
    });
}

// ============================
// WAVE BRIEFING POP-UPS
// (shown BEFORE player clicks Start Wave)
// ============================
const WAVE_BRIEFINGS = {
    1: [
        {
            label: '// Wave 1 — Threat Briefing',
            title: 'New Threat Detected',
            threatLabel: 'Threat — Balanced',
            threatName: 'Spyware',
            threatColor: '#CC0000',
            threatDesc: 'Covert software that secretly monitors your activity and steals sensitive data like passwords, keystrokes, and banking details. Moderate speed and moderate health.',
            defenceLabel: 'Counter — Encryption',
            defenceName: 'Encryption Tower',
            defenceDesc: 'Scrambles data into unreadable ciphertext. Even if spyware intercepts your data, encryption renders it completely useless to the attacker. Place Encryption towers to target Spyware.',
            btnText: 'Understood'
        }
    ],
    2: [
        {
            label: '// Wave 2 — Threat Briefing',
            title: 'New Threat Detected',
            threatLabel: 'Threat — Swarm',
            threatName: 'Phishing',
            threatColor: '#E6C800',
            threatDesc: 'Massive waves of deceptive emails and messages designed to trick users into clicking malicious links or handing over credentials. Fast but individually weaker.',
            defenceLabel: 'Counter — Spam Filter',
            defenceName: 'Spam Filter Tower',
            defenceDesc: 'Analyses incoming messages for suspicious patterns, spoofed senders, and malicious links. Rapid-fire detection designed to catch high-volume phishing swarms. Place Spam Filter towers to target Phishing.',
            btnText: 'Understood'
        }
    ],
    4: [
        {
            label: '// Wave 4 — Threat Briefing',
            title: 'New Threat Detected',
            threatLabel: 'Threat — Tank',
            threatName: 'Brute Force',
            threatColor: '#FF8C00',
            threatDesc: 'A relentless, methodical assault that tries every possible password combination to crack authentication. Extremely slow but with very high health — hard to take down.',
            defenceLabel: 'Counter — MFA Gate',
            defenceName: 'MFA Gate Tower',
            defenceDesc: 'Requires multiple forms of verification beyond just a password, such as a phone code or fingerprint. Stops brute force attacks dead by adding layers that password guessing cannot bypass. Place MFA Gate towers to target Brute Force.',
            btnText: 'Understood'
        }
    ]
};

const shownPopups = new Set();

function showWaveBriefing() {
    const briefings = WAVE_BRIEFINGS[waveNumber];
    if (!briefings || shownPopups.has(waveNumber)) {
        gamePaused = false;
        return;
    }

    shownPopups.add(waveNumber);
    const popups = [...briefings];
    showPopupChain(popups, () => {
        gamePaused = false;
    });
}

// ============================
// QUIZ SYSTEM
// ============================
const QUIZ_ANSWERS = ['encryption', 'deceptive', 'secondstep'];
let quizShown = false;
let quizResultData = { score: 0, total: 3 };

document.querySelectorAll('.quiz-question').forEach(question => {
    const options = question.querySelectorAll('.quiz-option');
    options.forEach(option => {
        option.addEventListener('click', () => {
            options.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            checkAllQuestionsAnswered();
        });
    });
});

function checkAllQuestionsAnswered() {
    const questions = document.querySelectorAll('.quiz-question');
    let allAnswered = true;
    questions.forEach(q => {
        const selected = q.querySelector('.quiz-option.selected');
        if (!selected) allAnswered = false;
    });
    quizSubmitBtn.disabled = !allAnswered;
}

function resetQuizSelections() {
    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.remove('selected', 'correct', 'incorrect');
    });
}

quizSubmitBtn.addEventListener('click', () => {
    const questions = document.querySelectorAll('.quiz-question');
    let score = 0;

    questions.forEach((q, index) => {
        const selected = q.querySelector('.quiz-option.selected');
        if (!selected) return;

        const answer = selected.dataset.answer;
        const correctAnswer = QUIZ_ANSWERS[index];

        if (answer === correctAnswer) {
            selected.classList.add('correct');
            score++;
        } else {
            selected.classList.add('incorrect');
            q.querySelectorAll('.quiz-option').forEach(opt => {
                if (opt.dataset.answer === correctAnswer) {
                    opt.classList.add('correct');
                }
            });
        }
    });

    quizResultData.score = score;

    setTimeout(() => {
        quizQuestionsWrapper.classList.add('hide');
        quizScoreEl.textContent = `${score} / ${QUIZ_ANSWERS.length}`;
        if (score === QUIZ_ANSWERS.length) {
            quizScoreEl.classList.add('perfect');
        } else {
            quizScoreEl.classList.remove('perfect');
        }

        if (score === 3) {
            quizResultText.textContent = 'Perfect score! You\'ve mastered the fundamentals of encryption, phishing defence, and multi-factor authentication.';
        } else if (score === 2) {
            quizResultText.textContent = 'Great work! You understand most of the core concepts. Keep playing to reinforce your knowledge.';
        } else if (score === 1) {
            quizResultText.textContent = 'Good start! Pay attention to how each tower counters its specific threat, the clues are in the gameplay.';
        } else {
            quizResultText.textContent = 'No worries, learning takes time! Watch how each defence interacts with its target threat as you keep playing.';
        }

        quizResult.classList.add('show');
    }, 1200);
});

quizDismissBtn.addEventListener('click', () => {
    quizPopup.classList.add('hidden');
    gamePaused = false;
});

function showQuiz() {
    if (quizShown) return;
    quizShown = true;
    gamePaused = true;

    resetQuizSelections();
    quizSubmitBtn.disabled = true;
    quizResult.classList.remove('show');
    quizQuestionsWrapper.classList.remove('hide');

    quizPopup.classList.remove('hidden');
}

// ============================
// TOWER TYPE DEFINITIONS
// ============================
const TOWER_TYPES = {
    encryption: {
        name: 'Encryption',
        label: 'E',
        color: '#CC0000',
        borderColor: '#FF3333',
        targetType: 'spyware',
        cost: 45,
        projectileSpeed: 5,
        projectileColor: '#FF4444',
        projectileRadius: 5,
        levels: [
            { damage: 20, range: 160, fireRate: 42, upgradeCost: 0 },
            { damage: 30, range: 175, fireRate: 35, upgradeCost: 35 },
            { damage: 45, range: 195, fireRate: 28, upgradeCost: 60 }
        ]
    },
    spamfilter: {
        name: 'Spam Filter',
        label: 'F',
        color: '#B8A000',
        borderColor: '#E6C800',
        targetType: 'phishing',
        cost: 55,
        projectileSpeed: 8,
        projectileColor: '#FFEE55',
        projectileRadius: 3,
        levels: [
            { damage: 8, range: 180, fireRate: 18, upgradeCost: 0 },
            { damage: 12, range: 200, fireRate: 15, upgradeCost: 45 },
            { damage: 15, range: 220, fireRate: 12, upgradeCost: 75 }
        ]
    },
    mfagate: {
        name: 'MFA Gate',
        label: 'M',
        color: '#CC7000',
        borderColor: '#FF8C00',
        targetType: 'bruteforce',
        cost: 75,
        projectileSpeed: 3,
        projectileColor: '#FF8C00',
        projectileRadius: 7,
        levels: [
            { damage: 55, range: 145, fireRate: 65, upgradeCost: 0 },
            { damage: 80, range: 165, fireRate: 54, upgradeCost: 55 },
            { damage: 115, range: 185, fireRate: 42, upgradeCost: 90 }
        ]
    }
};

// --- Placement Positions ---
const PLACEMENT_POSITIONS = [
    { x: 190, y: 610 },
    { x: 450, y: 225 },
    { x: 670, y: 610 },
    { x: 1008, y: 190 },
    { x: 1200, y: 600 }
];

// ============================
// ENEMY TYPE DEFINITIONS
// Spyware      → Balanced (steals sensitive data)
// Phishing     → Swarm (floods users with scam messages)
// Brute Force  → Tank (slow persistent password cracking)
// ============================
const ENEMY_TYPES = {
    spyware: {
        name: 'Spyware', label: 'S', color: '#CC0000',
        health: 100, velocity: 1.8, reward: 6, spacing: 150
    },
    phishing: {
        name: 'Phishing', label: 'P', color: '#E6C800',
        health: 60, velocity: 2.5, reward: 4, spacing: 120
    },
    bruteforce: {
        name: 'Brute Force', label: 'B', color: '#FF8C00',
        health: 400, velocity: 1.2, reward: 18, spacing: 200
    }
};

// ============================
// WAVE DEFINITIONS (5 SCRIPTED + ENDLESS)
// ============================
const WAVE_DATA = [
    // Wave 1: Gentle intro — spyware only (learn Encryption)
    [{ type: 'spyware', count: 8 }],

    // Wave 2: Phishing introduced — nudges toward Spam Filter
    [{ type: 'phishing', count: 5 }, { type: 'spyware', count: 8 }],

    // Wave 3: Phishing swarm — tests Spam Filter investment
    [{ type: 'phishing', count: 10 }, { type: 'spyware', count: 4 }],

    // Wave 4: Brute Force introduced — forces MFA Gate purchase
    [{ type: 'bruteforce', count: 2 }, { type: 'phishing', count: 8 }, { type: 'spyware', count: 6 }],

    // Wave 5: Full threat spectrum escalation
    [{ type: 'bruteforce', count: 4 }, { type: 'phishing', count: 14 }, { type: 'spyware', count: 8 }]
];

function getWaveData() {
    const waveIndex = waveNumber - 1;

    if (waveIndex < WAVE_DATA.length) {
        return {
            groups: WAVE_DATA[waveIndex],
            hpScale: 1,
            speedScale: 1
        };
    }

    // Endless mode: scale from Wave 5 template
    const extraWaves = waveIndex - WAVE_DATA.length + 1;
    const countScale = 1 + extraWaves * 0.20;
    const hpScale = 1 + extraWaves * 0.15;
    const speedScale = Math.min(1 + extraWaves * 0.05, 1.5);

    const groups = WAVE_DATA[WAVE_DATA.length - 1].map(group => ({
        type: group.type,
        count: Math.ceil(group.count * countScale)
    }));

    return { groups, hpScale, speedScale };
}

// --- Wave Bonus Calculation ---
function getWaveBonus(wave) {
    return 20 + (wave - 1) * 10;
}

// ============================
// TOWER SELECTION MENU
// ============================
function openTowerMenu(spot) {
    closeTowerManageMenu();
    activeSpot = spot;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;

    let menuX = spot.position.x * scaleX + 50;
    let menuY = spot.position.y * scaleY - 60;
    const menuWidth = 210;
    const menuHeight = 170;
    if (menuX + menuWidth > rect.width) menuX = spot.position.x * scaleX - menuWidth - 10;
    if (menuY + menuHeight > rect.height) menuY = rect.height - menuHeight - 10;
    if (menuY < 10) menuY = 10;

    towerMenu.style.left = `${menuX}px`;
    towerMenu.style.top = `${menuY}px`;
    towerMenu.classList.add('show');
    updateTowerMenuAffordability();
}

function closeTowerMenu() {
    activeSpot = null;
    towerMenu.classList.remove('show');
}

function updateTowerMenuAffordability() {
    towerMenu.querySelectorAll('.tower-option').forEach(opt => {
        const config = TOWER_TYPES[opt.dataset.tower];
        if (currency < config.cost) opt.classList.add('disabled');
        else opt.classList.remove('disabled');
    });
}

towerMenu.querySelectorAll('.tower-option').forEach(opt => {
    opt.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!activeSpot || activeSpot.occupied || gameOver) return;
        const towerType = opt.dataset.tower;
        const config = TOWER_TYPES[towerType];
        if (currency < config.cost) { showCurrencyWarning(); return; }

        currency -= config.cost;
        updateCurrencyDisplay();
        activeSpot.occupied = true;

        towers.push(new Tower({
            position: { x: activeSpot.position.x, y: activeSpot.position.y },
            towerType: towerType,
            spot: activeSpot
        }));
        closeTowerMenu();
    });
});

// ============================
// TOWER MANAGEMENT MENU
// ============================
function openTowerManageMenu(tower) {
    closeTowerMenu();
    activeTower = tower;

    updateTowerManageMenuContent();

    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;

    let menuX = tower.position.x * scaleX + 50;
    let menuY = tower.position.y * scaleY - 80;
    const menuWidth = 220;
    const menuHeight = 200;
    if (menuX + menuWidth > rect.width) menuX = tower.position.x * scaleX - menuWidth - 10;
    if (menuY + menuHeight > rect.height) menuY = rect.height - menuHeight - 10;
    if (menuY < 10) menuY = 10;

    towerManageMenu.style.left = `${menuX}px`;
    towerManageMenu.style.top = `${menuY}px`;
    towerManageMenu.classList.add('show');
}

function closeTowerManageMenu() {
    activeTower = null;
    towerManageMenu.classList.remove('show');
}

function updateTowerManageMenuContent() {
    if (!activeTower) return;
    const tower = activeTower;
    const config = tower.config;

    // Header
    tmSwatch.style.background = config.color;
    tmSwatch.textContent = config.label;
    tmName.textContent = config.name;
    tmLevel.textContent = `Level ${tower.level} ${'★'.repeat(tower.level)}${'☆'.repeat(3 - tower.level)}`;

    // Current stats
    tmStats.textContent = `DMG: ${tower.projectileDamage} | RNG: ${tower.range} | RATE: ${tower.fireRate}`;

    // Upgrade option
    if (tower.level >= 3) {
        upgradeOption.classList.add('disabled');
        upgradeLabel.textContent = 'MAX LEVEL';
        upgradeStats.textContent = 'Fully upgraded';
        upgradeCost.textContent = '---';
    } else {
        const next = config.levels[tower.level];
        upgradeLabel.textContent = `Upgrade to Lv.${tower.level + 1}`;
        upgradeStats.textContent = `DMG: ${next.damage} | RNG: ${next.range} | RATE: ${next.fireRate}`;
        upgradeCost.textContent = `⚡${next.upgradeCost}`;
        if (currency >= next.upgradeCost) upgradeOption.classList.remove('disabled');
        else upgradeOption.classList.add('disabled');
    }

    // Sell option
    sellRefund.textContent = `+⚡${tower.getSellRefund()}`;
}

// Upgrade click
upgradeOption.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeTower || activeTower.level >= 3 || gameOver) return;

    const next = activeTower.config.levels[activeTower.level];
    if (currency < next.upgradeCost) { showCurrencyWarning(); return; }

    activeTower.upgrade();
    updateTowerManageMenuContent();
});

// Sell click
sellOption.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeTower || gameOver) return;

    const refund = activeTower.getSellRefund();
    const spot = activeTower.spot;

    // Remove tower
    const idx = towers.indexOf(activeTower);
    if (idx > -1) towers.splice(idx, 1);

    // Free spot
    if (spot) spot.occupied = false;

    // Refund
    currency += refund;
    updateCurrencyDisplay();

    closeTowerManageMenu();
});

// Close menus when clicking elsewhere
document.addEventListener('click', (e) => {
    if (activeSpot && !towerMenu.contains(e.target)) closeTowerMenu();
    if (activeTower && !towerManageMenu.contains(e.target)) closeTowerManageMenu();
});

// ============================
// PLACEMENT SPOT CLASS
// ============================
class PlacementSpot {
    constructor({ position }) {
        this.position = position;
        this.width = 75;
        this.height = 75;
        this.center = {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2
        };
        this.occupied = false;
        this.hovered = false;
    }

    contains(px, py) {
        return (
            px >= this.center.x &&
            px <= this.center.x + this.width &&
            py >= this.center.y &&
            py <= this.center.y + this.height
        );
    }

    draw() {
        if (this.occupied) return;
        c.save();
        if (this.hovered) {
            c.fillStyle = 'rgba(32, 140, 255, 0.2)';
            c.strokeStyle = 'rgba(32, 140, 255, 0.7)';
            c.lineWidth = 2;
            c.fillRect(this.center.x, this.center.y, this.width, this.height);
            c.strokeRect(this.center.x, this.center.y, this.width, this.height);
            c.fillStyle = 'rgba(32, 140, 255, 0.8)';
            c.font = 'bold 30px "Chakra Petch", monospace';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('+', this.position.x, this.position.y);
        } else {
            c.setLineDash([6, 4]);
            c.strokeStyle = 'rgba(255, 255, 255, 0.7)';
            c.lineWidth = 2;
            c.strokeRect(this.center.x, this.center.y, this.width, this.height);
            c.setLineDash([]);
        }
        c.restore();
    }

    update() {
        if (!this.occupied) {
            this.hovered = !gameOver && !gamePaused && !activeSpot && !activeTower && this.contains(mouse.x, mouse.y);
        }
        this.draw();
    }
}

// ============================
// CANVAS CLICK HANDLER
// ============================
canvas.addEventListener('click', (e) => {
    if (!gameInitialized || !mouse.x || gameOver || gamePaused) return;

    // If a menu is open, close it
    if (activeSpot) {
        closeTowerMenu();
        return;
    }
    if (activeTower) {
        closeTowerManageMenu();
        return;
    }

    // Check if clicking on an existing tower
    for (const tower of towers) {
        const dx = mouse.x - tower.position.x;
        const dy = mouse.y - tower.position.y;
        const halfW = tower.width / 2;
        const halfH = tower.height / 2;
        if (dx >= -halfW && dx <= halfW && dy >= -halfH && dy <= halfH) {
            openTowerManageMenu(tower);
            e.stopPropagation();
            return;
        }
    }

    // Check if clicking on an empty placement spot
    for (const spot of placementSpots) {
        if (spot.occupied) continue;
        if (!spot.contains(mouse.x, mouse.y)) continue;
        openTowerMenu(spot);
        e.stopPropagation();
        return;
    }
});

// ============================
// WAVE START — player clicks Start Wave
// Briefings are shown BEFORE this, so
// clicking Start Wave spawns immediately
// ============================
startWaveBtn.addEventListener('click', () => {
    if (!gameInitialized || waveActive || gameOver || gamePaused) return;

    waveActive = true;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Wave In Progress...';
    closeTowerMenu();
    closeTowerManageMenu();

    initEnemies();
});

// ============================
// PROJECTILE CLASS
// ============================
class Projectile {
    constructor({ position = { x: 0, y: 0 }, target, speed, damage, color, radius }) {
        this.position = { ...position };
        this.velocity = speed;
        this.target = target;
        this.radius = radius;
        this.damage = damage;
        this.color = color;
    }

    draw() {
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.shadowColor = this.color;
        c.shadowBlur = 10;
        c.fill();
        c.shadowBlur = 0;
    }

    update() {
        this.draw();
        const yDistance = this.target.center.y - this.position.y;
        const xDistance = this.target.center.x - this.position.x;
        const angle = Math.atan2(yDistance, xDistance);
        this.position.x += Math.cos(angle) * this.velocity;
        this.position.y += Math.sin(angle) * this.velocity;
        const distance = Math.sqrt(
            (this.position.x - this.target.center.x) ** 2 +
            (this.position.y - this.target.center.y) ** 2
        );
        if (distance < this.radius + this.target.width / 2) {
            this.target.health -= this.damage;
            this.radius = -1;
        }
    }
}

// ============================
// TOWER CLASS (with upgrades)
// ============================
class Tower {
    constructor({ position = { x: 0, y: 0 }, towerType = 'encryption', spot = null }) {
        const config = TOWER_TYPES[towerType];
        this.towerType = towerType;
        this.config = config;
        this.position = position;
        this.spot = spot;
        this.width = 75;
        this.height = 75;
        this.center = {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2
        };

        // Level system
        this.level = 1;
        this.totalInvested = config.cost;

        // Stats from level 1
        const lvl = config.levels[0];
        this.projectileDamage = lvl.damage;
        this.range = lvl.range;
        this.fireRate = lvl.fireRate;

        this.fireCooldown = 0;
        this.target = null;
    }

    getSellRefund() {
        return Math.floor(this.totalInvested / 2);
    }

    upgrade() {
        if (this.level >= 3) return;
        const nextLevel = this.config.levels[this.level];
        if (currency < nextLevel.upgradeCost) return;

        currency -= nextLevel.upgradeCost;
        this.totalInvested += nextLevel.upgradeCost;
        updateCurrencyDisplay();

        this.level++;
        this.projectileDamage = nextLevel.damage;
        this.range = nextLevel.range;
        this.fireRate = nextLevel.fireRate;
    }

    draw() {
        // Tower body
        c.fillStyle = this.target ? this.config.borderColor : this.config.color;
        c.fillRect(this.center.x, this.center.y, this.width, this.height);

        // Border — thicker for higher levels
        c.strokeStyle = this.config.borderColor;
        c.lineWidth = 1 + this.level;
        c.strokeRect(this.center.x, this.center.y, this.width, this.height);

        // Label
        c.save();
        c.fillStyle = '#FFFFFF';
        c.font = 'bold 24px "Chakra Petch", monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(this.config.label, this.position.x, this.position.y - 6);
        c.restore();

        // Level stars
        c.save();
        c.font = 'bold 18px "Chakra Petch", monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        
        const stars = '★'.repeat(this.level) + '☆'.repeat(3 - this.level);

        c.strokeStyle = '#000000';
        c.lineWidth = 2;
        c.strokeText(stars, this.position.x, this.position.y + 22);
        c.fillStyle = '#FFD700';
        c.fillText(stars, this.position.x, this.position.y + 22);
        c.restore();

        // Highlight if selected
        if (activeTower === this) {
            c.save();
            c.strokeStyle = '#FFFFFF';
            c.lineWidth = 2;
            c.setLineDash([4, 4]);
            c.strokeRect(this.center.x - 3, this.center.y - 3, this.width + 6, this.height + 6);
            c.setLineDash([]);
            c.restore();
        }

        // Range circle
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.range, 0, Math.PI * 2);
        if (activeTower === this) {
            c.strokeStyle = this.config.borderColor + 'AA';
            c.lineWidth = 2;
        } else if (this.target) {
            c.strokeStyle = this.config.borderColor + '80';
            c.lineWidth = 1;
        } else {
            c.strokeStyle = 'rgba(100, 100, 100, 0.2)';
            c.lineWidth = 1;
        }
        c.stroke();
    }

    findTarget() {
        let closestDistance = Infinity;
        let closestEnemy = null;
        for (const enemy of enemies) {
            if (enemy.type !== this.config.targetType) continue;
            const distance = Math.sqrt(
                (this.position.x - enemy.center.x) ** 2 +
                (this.position.y - enemy.center.y) ** 2
            );
            if (distance < this.range && distance < closestDistance) {
                closestDistance = distance;
                closestEnemy = enemy;
            }
        }
        this.target = closestEnemy;
    }

    update() {
        this.draw();
        if (this.fireCooldown > 0) this.fireCooldown--;

        if (!this.target || this.target.health <= 0 || this.target.type !== this.config.targetType) {
            this.findTarget();
        } else {
            const distance = Math.sqrt(
                (this.position.x - this.target.center.x) ** 2 +
                (this.position.y - this.target.center.y) ** 2
            );
            if (distance > this.range) this.target = null;
        }

        if (this.target && this.fireCooldown <= 0) {
            projectiles.push(new Projectile({
                position: { x: this.position.x, y: this.position.y },
                target: this.target,
                speed: this.config.projectileSpeed,
                damage: this.projectileDamage,
                color: this.config.projectileColor,
                radius: this.config.projectileRadius
            }));
            this.fireCooldown = this.fireRate;
        }
    }
}

// ============================
// ENEMY CLASS (with scaling)
// ============================
class Enemy {
    constructor({ position = { x: 0, y: 0 }, type = 'spyware', hpScale = 1, speedScale = 1 }) {
        const config = ENEMY_TYPES[type];
        this.type = type;
        this.position = position;
        this.width = 60;
        this.height = 60;
        this.waypointIndex = 0;

        // Apply endless-mode scaling
        this.maxHealth = Math.round(config.health * hpScale);
        this.health = this.maxHealth;
        this.velocity = parseFloat((config.velocity * speedScale).toFixed(2));

        this.color = config.color;
        this.reward = config.reward;
        this.label = config.label;
        this.name = config.name;
        this.center = {
            x: this.position.x + this.width / 2,
            y: this.position.y + this.height / 2
        };
        this.reachedEnd = false;
    }

    draw() {
        c.fillStyle = this.color;
        c.fillRect(this.position.x, this.position.y, this.width, this.height);
        c.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        c.lineWidth = 2;
        c.strokeRect(this.position.x, this.position.y, this.width, this.height);

        c.save();
        c.fillStyle = 'rgba(255, 255, 255, 0.9)';
        c.font = 'bold 22px "Chakra Petch", monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(this.label, this.center.x, this.center.y);
        c.restore();

        // Health bar background
        c.fillStyle = 'black';
        c.fillRect(this.position.x, this.position.y - 15, this.width, 10);

        // Health bar fill
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent > 0.6) c.fillStyle = '#00FF00';
        else if (healthPercent > 0.3) c.fillStyle = '#FFFF00';
        else c.fillStyle = '#FF0000';
        const healthWidth = (this.width * this.health) / this.maxHealth;
        c.fillRect(this.position.x, this.position.y - 15, healthWidth > 0 ? healthWidth : 0, 10);
    }

    update() {
        this.draw();
        if (this.waypointIndex >= waypoints.length) {
            if (!this.reachedEnd) {
                this.reachedEnd = true;
                loseHealth();
            }
            return;
        }
        const target = waypoints[this.waypointIndex];
        const yDistance = target.y - this.center.y;
        const xDistance = target.x - this.center.x;
        const distance = Math.sqrt(xDistance * xDistance + yDistance * yDistance);
        const angle = Math.atan2(yDistance, xDistance);
        if (distance > this.velocity) {
            this.position.x += Math.cos(angle) * this.velocity;
            this.position.y += Math.sin(angle) * this.velocity;
        } else {
            this.position.x = target.x - this.width / 2;
            this.position.y = target.y - this.height / 2;
            this.waypointIndex++;
        }
        this.center = {
            x: this.position.x + this.width / 2,
            y: this.position.y + this.height / 2
        };
    }
}

// --- Currency Popup ---
function spawnCurrencyPopup(x, y, amount) {
    const gameWrapper = document.querySelector('.game-wrapper');
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;
    const popup = document.createElement('div');
    popup.className = 'currency-popup';
    popup.textContent = `+${amount} ⚡`;
    popup.style.left = `${x * scaleX}px`;
    popup.style.top = `${y * scaleY}px`;
    gameWrapper.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
}

// --- Enemy Spawning (with scaling) ---
function initEnemies() {
    if (waypoints.length === 0) return;
    const startX = waypoints[0].x;
    const startY = waypoints[0].y;
    enemies.length = 0;

    const waveData = getWaveData();
    const { groups, hpScale, speedScale } = waveData;

    let offset = 0;
    for (const group of groups) {
        const spacing = ENEMY_TYPES[group.type].spacing || 150;
        for (let i = 0; i < group.count; i++) {
            offset += spacing;
            enemies.push(new Enemy({
                position: { x: startX - offset, y: startY - 30 },
                type: group.type,
                hpScale: hpScale,
                speedScale: speedScale
            }));
        }
    }
}

// ============================
// ANIMATE LOOP
// ============================
function animate() {
    requestAnimationFrame(animate);
    c.drawImage(image, 0, 0);
    placementSpots.forEach(spot => spot.update());

    towers.forEach(tower => {
        if (gameOver || gamePaused) tower.draw();
        else tower.update();
    });

    if (gameOver || gamePaused) return;

    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.update();
        if (p.radius < 0) projectiles.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.update();
        if (e.health <= 0) {
            currency += e.reward;
            updateCurrencyDisplay();
            spawnCurrencyPopup(e.center.x, e.center.y, e.reward);
            enemies.splice(i, 1);
            continue;
        }
        if (e.reachedEnd) enemies.splice(i, 1);
    }

    // Wave cleared — award bonus, check for quiz, show next briefing, advance
    if (waveActive && enemies.length === 0 && !gameOver) {
        waveActive = false;

        // Award wave completion bonus
        const bonus = getWaveBonus(waveNumber);
        currency += bonus;
        updateCurrencyDisplay();
        showWaveBonusPopup(waveNumber, bonus);

        const justClearedWave = waveNumber;

        waveNumber++;
        waveNumberEl.textContent = waveNumber;
        startWaveBtn.disabled = false;
        startWaveBtn.textContent = 'Start Wave';

        // Show quiz after Wave 5 clears
        if (justClearedWave === 5 && !quizShown) {
            setTimeout(() => {
                showQuiz();
            }, 2500);
        } else {
            // Show next wave briefing after bonus popup fades
            // so player can read it and place towers before clicking Start Wave
            setTimeout(() => {
                showWaveBriefing();
            }, 2500);
        }
    }
}

// ============================
// INIT
// ============================
function init() {
    waypoints = Waypoints;
    gameInitialized = true;
    PLACEMENT_POSITIONS.forEach(pos => {
        placementSpots.push(new PlacementSpot({
            position: { x: pos.x, y: pos.y }
        }));
    });
    animate();

    // Show intro popup on first load
    showIntroPopup();
}

image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    init();
};