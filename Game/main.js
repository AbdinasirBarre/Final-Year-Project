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

// Quiz elements (dynamic — content injected per wave)
const quizPopup = document.getElementById('quizPopup');
const quizBox = document.getElementById('quizBox');

// Victory elements
const victoryOverlay = document.getElementById('victoryOverlay');
const victoryScoreNumber = document.getElementById('victoryScoreNumber');
const victoryScoreSub = document.getElementById('victoryScoreSub');
const victoryRestartBtn = document.getElementById('victoryRestartBtn');

// --- Image Loading ---
const image = new Image();
image.src = "./img/CyberMap.png";

// --- UI Sprites ---
const uiSprites = {
    placementTile: new Image()
};
uiSprites.placementTile.src = "./img/Towerplacement.png";

// --- Enemy Sprite Loading ---
const enemySprites = {
    spyware: new Image(),
    phishing: new Image(),
    bruteforce: new Image()
};
enemySprites.spyware.src = "./img/enemy_spyware.png";
enemySprites.phishing.src = "./img/enemy_phishing.png";
enemySprites.bruteforce.src = "./img/enemy_bruteforce.png";

// --- Tower Sprites (type → [lv1, lv2, lv3]) ---
const towerSprites = {
    encryption: [new Image(), new Image(), new Image()],
    spamfilter:  [new Image(), new Image(), new Image()],
    mfagate:     [new Image(), new Image(), new Image()]
};
towerSprites.encryption[0].src = './img/tower_encryption_1.png';
towerSprites.encryption[1].src = './img/tower_encryption_2.png';
towerSprites.encryption[2].src = './img/tower_encryption_3.png';
towerSprites.spamfilter[0].src  = './img/tower_spamfilter_1.png';
towerSprites.spamfilter[1].src  = './img/tower_spamfilter_2.png';
towerSprites.spamfilter[2].src  = './img/tower_spamfilter_3.png';
towerSprites.mfagate[0].src     = './img/tower_mfagate_1.png';
towerSprites.mfagate[1].src     = './img/tower_mfagate_2.png';
towerSprites.mfagate[2].src     = './img/tower_mfagate_3.png';

// --- Projectile Sprites ---
const projectileSprites = {
    encryption: new Image(),
    spamfilter:  new Image(),
    mfagate:     new Image()
};
projectileSprites.encryption.src = './img/projectile_encryption.png';
projectileSprites.spamfilter.src  = './img/projectile_spamfilter.png';
projectileSprites.mfagate.src     = './img/projectile_mfagate.png';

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

// --- Victory ---
function triggerVictory() {
    gameOver = true; // reuse flag to freeze the game
    waveActive = false;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Complete!';
    closeTowerMenu();
    closeTowerManageMenu();

    const total = getTotalQuizQuestions();
    victoryScoreNumber.textContent = `${totalQuizScore} / ${total}`;

    const pct = total > 0 ? totalQuizScore / total : 0;
    if (pct === 1) {
        victoryScoreNumber.classList.add('perfect');
        victoryScoreSub.textContent = 'Perfect score — outstanding cybersecurity awareness!';
    } else if (pct >= 0.75) {
        victoryScoreNumber.classList.remove('perfect');
        victoryScoreSub.textContent = 'Excellent — you have a strong grasp of most concepts.';
    } else if (pct >= 0.5) {
        victoryScoreNumber.classList.remove('perfect');
        victoryScoreSub.textContent = 'Good progress — replay to reinforce the weaker areas.';
    } else {
        victoryScoreNumber.classList.remove('perfect');
        victoryScoreSub.textContent = 'Keep learning — the briefings hold all the answers. Try again!';
    }

    victoryOverlay.classList.add('show');
}

victoryRestartBtn.addEventListener('click', () => restartGame());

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

    // Reset pop-up and quiz tracking
    totalQuizScore = 0;
    shownPopups.clear();
    introShown = false;

    PLACEMENT_POSITIONS.forEach(pos => {
        placementSpots.push(new PlacementSpot({
            position: { x: pos.x, y: pos.y }
        }));
    });

    startWaveBtn.disabled = false;
    startWaveBtn.textContent = 'Start Wave';
    gameOverOverlay.classList.remove('show');
    victoryOverlay.classList.remove('show');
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

    const introPopups = [
        {
            label: '// Welcome, Player',
            title: 'Cyber Defence',
            body: 'Welcome to <strong style="color:#208cff">Cyber Defence</strong> — a tower defence game where you protect your personal computer from cyber attacks.'
                + '<br><br>'
                + 'Threats travel along a <strong style="color:#208cff">Fixed Path</strong> toward your personal data. Place <strong style="color:#208cff">Defensive Towers</strong> along the path to intercept them.'
                + '<br><br>'
                + 'If a threat reaches the end without being destroyed, your computer takes damage. <br> <strong>STOP THEM ALL TO SURVIVE<strong>.',
            btnText: 'Next'
        },
        {
            label: '// How It Works',
            title: 'Game Basics',
            body: '<strong style="color:#208cff;">Waves</strong> — Enemies spawn in groups. A briefing on new threats appears before each wave. Hit <strong>Start Wave</strong> (top-right) when ready.'
                + '<br><br>'
                + '<strong style="color:#208cff;">Towers</strong> — Click a <strong>placement tile (Blue X)</strong> on the map to place a tower. Each tower only targets one specific enemy type.'
                + '<br><br>'
                + '<strong style="color:#FF3333;">Health</strong> — Your computer has <strong>5 security layers</strong>. Every enemy that reaches the end costs one. Lose them all: game over.'
                + '<br><br>'
                + '<strong style="color:#FFD700;">Energy ⚡</strong> — Killing enemies earns energy. Spend it to buy and upgrade towers. You start with <strong>100⚡</strong>.',
            btnText: 'Got It'
        }
    ];

    showPopupChain(introPopups, () => {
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
            btnText: 'Ready for Quiz?'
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
            btnText: 'Ready for Quiz?'
        }
    ],
    3: [
        {
            label: '// Wave 3 — Tower Management',
            title: 'Upgrade Your Defences',
            body: 'Waves are getting tougher. Learn to strengthen your existing towers.'
                + '<br><br>'
                + '<strong style="color:#208cff;">Upgrade</strong> — Click any placed tower to open its menu. Upgrade up to <strong>Level 3</strong> for increased damage, range, and fire rate.'
                + '<br><br>'
                + '<strong style="color:#ff5555;">Sell</strong> — Need to change strategy? Click a tower and hit <strong>Sell</strong> to remove it and recover <strong>half</strong> of all energy invested.'
                + '<br><br>'
                + '<strong style="color:#E6C800;">💡 Tip:</strong> Wave 3 brings a larger Phishing swarm — consider upgrading your <strong style="color:#E6C800;">Spam Filter</strong> first to keep up with the volume.'
                + '<br><br>'
                + 'Adapt your defences to match the incoming threats — just like protecting your own devices requires layered security.',
            btnText: 'Understood'
        }
    ],
    4: [
        {
            label: '// Wave 4 — Threat Briefing',
            title: 'New Threat Detected',
            threatLabel: 'Threat — Tank',
            threatName: 'Brute Force',
            threatColor: '#8B00FF',
            threatDesc: 'A relentless, methodical assault that tries every possible password combination to crack authentication. Extremely slow but with very high health — hard to take down.',
            defenceLabel: 'Counter — MFA Gate',
            defenceName: 'MFA Gate Tower',
            defenceDesc: 'Requires multiple forms of verification beyond just a password, such as a phone code or fingerprint. Stops brute force attacks by adding layers that password guessing cannot bypass. MFA blocks 99.9% of automated attacks.',
            btnText: 'Ready for Quiz?'
        }
    ],
    6: [
        {
            label: '// Wave 6 — Final Stand',
            title: 'Last Line of Defence',
            body: 'This is the final wave. The attack is at maximum intensity — more enemies, higher health, faster speeds.'
                + '<br><br>'
                + 'This is the core principle of <strong style="color:#208cff;">Defence in Depth</strong>: no single tool stops everything. You need <strong>layered defences</strong> working together, just as real security teams deploy multiple controls to protect systems.'
                + '<br><br>'
                + 'Hold the line. Defend your computer.',
            btnText: 'Defend!'
        }
    ]
};

const shownPopups = new Set();

function showWaveBriefing() {
    const currentWave = waveNumber;
    const briefings = WAVE_BRIEFINGS[currentWave];

    if (shownPopups.has(currentWave)) {
        gamePaused = false;
        return;
    }

    gamePaused = true;
    shownPopups.add(currentWave);

    const afterBriefing = () => {
        showWaveQuiz(currentWave, () => {
            gamePaused = false;
        });
    };

    if (!briefings || briefings.length === 0) {
        afterBriefing();
        return;
    }

    showPopupChain([...briefings], afterBriefing);
}

// ============================
// QUIZ DATA — 2 questions per wave
// Answers drawn directly from briefing content
// ============================
const WAVE_QUIZZES = {
    1: {
        subtitle: 'Based on the Spyware and Encryption briefing',
        questions: [
            {
                text: 'What does Spyware secretly do on an infected device?',
                options: [
                    { id: 'a', text: 'Makes the device run faster' },
                    { id: 'b', text: 'Monitors activity and steals sensitive data' },
                    { id: 'c', text: 'Sends bulk emails to contacts' },
                    { id: 'd', text: 'Repairs corrupted system files' }
                ],
                correct: 'b'
            },
            {
                text: 'How does Encryption protect data from Spyware?',
                options: [
                    { id: 'a', text: 'It blocks all suspicious files from opening' },
                    { id: 'b', text: 'It permanently deletes intercepted files' },
                    { id: 'c', text: 'It scrambles data into unreadable ciphertext' },
                    { id: 'd', text: 'It reduces enemy movement speed' }
                ],
                correct: 'c'
            }
        ]
    },
    2: {
        subtitle: 'Based on the Phishing and Spam Filter briefing',
        questions: [
            {
                text: 'How does a Phishing attack attempt to compromise a system?',
                options: [
                    { id: 'a', text: 'By guessing passwords automatically' },
                    { id: 'b', text: 'By hiding malware deep in system files' },
                    { id: 'c', text: 'By sending deceptive emails and fake links to trick users' },
                    { id: 'd', text: 'By overwhelming your browser with pop-ups' }
                ],
                correct: 'c'
            },
            {
                text: 'What does the Spam Filter analyse to detect Phishing?',
                options: [
                    { id: 'a', text: 'Password strength and complexity' },
                    { id: 'b', text: 'Suspicious message patterns and malicious links' },
                    { id: 'c', text: 'Device processing speed and memory usage' },
                    { id: 'd', text: 'File encryption key length' }
                ],
                correct: 'b'
            }
        ]
    },
    4: {
        subtitle: 'Based on the Brute Force and MFA Gate briefing',
        questions: [
            {
                text: 'What makes a Brute Force attack hard to stop with a password alone?',
                options: [
                    { id: 'a', text: 'It moves extremely fast and targets multiple accounts' },
                    { id: 'b', text: 'It systematically tries every possible password combination' },
                    { id: 'c', text: 'It disguises itself as normal traffic' },
                    { id: 'd', text: 'It corrupts files on contact' }
                ],
                correct: 'b'
            },
            {
                text: 'Why does Multi-Factor Authentication stop Brute Force attacks?',
                options: [
                    { id: 'a', text: 'It encrypts the password database' },
                    { id: 'b', text: 'It filters suspicious email patterns' },
                    { id: 'c', text: 'It adds a verification step that password guessing cannot bypass' },
                    { id: 'd', text: 'It locks all your files until a ransom is paid' }
                ],
                correct: 'c'
            }
        ]
    },
    6: {
        subtitle: 'Final assessment — core cybersecurity concepts',
        questions: [
            {
                text: 'Deploying multiple different tower types in this game represents which real cybersecurity principle?',
                options: [
                    { id: 'a', text: 'Phishing Awareness' },
                    { id: 'b', text: 'Defence in Depth' },
                    { id: 'c', text: 'Password Strength' },
                    { id: 'd', text: 'Single Point of Failure' }
                ],
                correct: 'b'
            },
            {
                text: 'Which of the following is the most effective way to reduce the risk of a data breach caused by stolen login credentials?',
                options: [
                    { id: 'a', text: 'Changing your password once a year' },
                    { id: 'b', text: 'Using the same strong password across multiple accounts' },
                    { id: 'c', text: 'Enabling Multi-Factor Authentication (MFA) on all accounts' },
                    { id: 'd', text: 'Only logging in from trusted devices'}
                ],
                correct: 'c'
            }
        ]
    }
};

// --- Quiz Score Tracking ---
let totalQuizScore = 0;

function getTotalQuizQuestions() {
    return Object.values(WAVE_QUIZZES).reduce((sum, wq) => sum + wq.questions.length, 0);
}

// ============================
// DYNAMIC WAVE QUIZ
// ============================
function showWaveQuiz(waveNum, callback) {
    const quizData = WAVE_QUIZZES[waveNum];
    if (!quizData) {
        if (callback) callback();
        return;
    }

    gamePaused = true;
    const questions = quizData.questions;
    const selections = {};

    // Build question HTML
    const questionsHTML = questions.map((q, qi) => `
        <div class="quiz-question">
            <div class="quiz-question-text">${qi + 1}. ${q.text}</div>
            <div class="quiz-options">
                ${q.options.map(opt => `
                    <div class="quiz-option" data-qi="${qi}" data-answer="${opt.id}">
                        <div class="quiz-radio"></div>
                        <span>${opt.text}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('<hr class="quiz-divider">');

    // Turn quizBox into a transparent flex row — the two cards sit inside it
    quizBox.style.cssText = `
        background: none;
        border: none;
        box-shadow: none;
        padding: 0;
        display: flex;
        flex-direction: row;
        gap: 20px;
        align-items: stretch;
        max-width: none;
        width: auto;
        transition: none;
    `;

    quizBox.innerHTML = `
        <div id="quizCard" style="
            background: rgba(10, 15, 25, 0.95);
            border: 1px solid #208cff;
            box-shadow: 0 0 20px rgba(32, 140, 255, 0.3), inset 0 0 15px rgba(32, 140, 255, 0.1);
            border-radius: 8px;
            padding: 40px;
            width: 550px;
            box-sizing: border-box;
            transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
        ">
            <div class="quiz-label">// Wave ${waveNum} — Knowledge Check</div>
            <h3 class="quiz-title">Quick Assessment</h3>
            <p class="quiz-subtitle">${quizData.subtitle}</p>
            <div id="dynamicQuizQuestions">
                ${questionsHTML}
                <div class="quiz-footer">
                    <button class="quiz-submit-btn" id="dynamicQuizSubmit" disabled>Submit Answers</button>
                </div>
            </div>
        </div>

        <div id="resultCard" style="
            background: rgba(10, 15, 25, 0.95);
            border: 1px solid #208cff;
            box-shadow: 0 0 20px rgba(32, 140, 255, 0.3), inset 0 0 15px rgba(32, 140, 255, 0.1);
            border-radius: 8px;
            padding: 32px 24px;
            width: 260px;
            height: fit-content;
            align-self: center;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            text-align: center;
            opacity: 0;
            transform: translateX(30px);
            transition: opacity 0.4s cubic-bezier(0.4,0,0.2,1), transform 0.4s cubic-bezier(0.4,0,0.2,1);
            pointer-events: none;
        ">
            <div class="quiz-label" style="align-self:center; margin-bottom: 10px;">// Result</div>
            <div class="quiz-score" id="dynamicQuizScore"></div>
            <p class="quiz-result-text" id="dynamicQuizResultText" style="margin:0; font-size:14px; line-height:1.6; color:#ccc;"></p>
            <button class="popup-btn" id="dynamicQuizDismiss" style="margin-top:16px; width:100%;">
                Continue to Wave ${waveNum}
            </button>
        </div>
    `;

    quizPopup.classList.remove('hidden');

    const quizCard    = document.getElementById('quizCard');
    const resultCard  = document.getElementById('resultCard');
    const submitBtn   = document.getElementById('dynamicQuizSubmit');
    const scoreEl     = document.getElementById('dynamicQuizScore');
    const resultTextEl = document.getElementById('dynamicQuizResultText');
    const dismissBtn  = document.getElementById('dynamicQuizDismiss');

    // Option selection
    quizBox.querySelectorAll('.quiz-option').forEach(opt => {
        opt.addEventListener('click', () => {
            const qi = parseInt(opt.dataset.qi);
            quizBox.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            selections[qi] = opt.dataset.answer;
            submitBtn.disabled = Object.keys(selections).length < questions.length;
        });
    });

    // Submit — mark answers, slide result card in, quiz card shifts left naturally
    submitBtn.addEventListener('click', () => {
        let waveScore = 0;

        questions.forEach((q, qi) => {
            const selected = quizBox.querySelector(`.quiz-option[data-qi="${qi}"].selected`);
            if (!selected) return;
            if (selected.dataset.answer === q.correct) {
                selected.classList.add('correct');
                waveScore++;
            } else {
                selected.classList.add('incorrect');
                quizBox.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach(opt => {
                    if (opt.dataset.answer === q.correct) opt.classList.add('correct');
                });
            }
        });

        totalQuizScore += waveScore;

        // Lock options, hide submit
        submitBtn.style.display = 'none';
        quizBox.querySelectorAll('.quiz-option').forEach(o => o.style.pointerEvents = 'none');

        // Populate result card
        scoreEl.textContent = `${waveScore} / ${questions.length}`;
        if (waveScore === questions.length) {
            scoreEl.classList.add('perfect');
            resultTextEl.textContent = 'Perfect! You have a solid grasp of these concepts.';
        } else if (waveScore === 1) {
            scoreEl.classList.remove('perfect');
            resultTextEl.textContent = 'Good effort — re-read the briefing to strengthen your knowledge.';
        } else {
            scoreEl.classList.remove('perfect');
            resultTextEl.textContent = 'No worries — watch how each defence interacts with its target threat as you play.';
        }

        // Animate result card in — both cards now visible, overlay re-centres them
        requestAnimationFrame(() => {
            resultCard.style.opacity = '1';
            resultCard.style.transform = 'translateX(0)';
            resultCard.style.pointerEvents = 'auto';
        });
    }, { once: true });

    // Dismiss
    dismissBtn.addEventListener('click', () => {
        quizBox.style.cssText = '';   // restore default styles for next quiz
        quizPopup.classList.add('hidden');
        if (callback) callback();
    }, { once: true });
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
            { damage: 17, range: 220, fireRate: 12, upgradeCost: 75 }
        ]
    },
    mfagate: {
        name: 'MFA Gate',
        label: 'M',
        color: '#5A0099',
        borderColor: '#A64DFF',
        targetType: 'bruteforce',
        cost: 75,
        projectileSpeed: 3,
        projectileColor: '#8B00FF',
        projectileRadius: 7,
        levels: [
            { damage: 60, range: 145, fireRate: 65, upgradeCost: 0 },
            { damage: 90, range: 165, fireRate: 50, upgradeCost: 55 },
            { damage: 120, range: 185, fireRate: 42, upgradeCost: 90 }
        ]
    }
};

// --- Placement Positions ---
const PLACEMENT_POSITIONS = [
    { x: 190, y: 610 },
    { x: 450, y: 225 },
    { x: 670, y: 590 },
    { x: 1008, y: 190 },
    { x: 1200, y: 590 }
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
        health: 100, velocity: 1.8, reward: 6, spacing: 150,
        sprite: enemySprites.spyware
    },
    phishing: {
        name: 'Phishing', label: 'P', color: '#E6C800',
        health: 70, velocity: 2.5, reward: 4, spacing: 120,
        sprite: enemySprites.phishing
    },
    bruteforce: {
        name: 'Brute Force', label: 'B', color: '#5A0099',
        health: 300, velocity: 1.2, reward: 18, spacing: 200,
        sprite: enemySprites.bruteforce
    }
};

// ============================
// WAVE DEFINITIONS — 6 scripted waves, no endless mode
// ============================
const WAVE_DATA = [
    // Wave 1: Intro — Spyware only (learn Encryption)
    [{ type: 'spyware', count: 8 }],

    // Wave 2: Phishing introduced — nudges toward Spam Filter
    [{ type: 'phishing', count: 5 }, { type: 'spyware', count: 8 }],

    // Wave 3: Phishing swarm — tests Spam Filter investment
    [{ type: 'phishing', count: 10 }, { type: 'spyware', count: 4 }],

    // Wave 4: Brute Force introduced — forces MFA Gate purchase
    [{ type: 'bruteforce', count: 2 },{ type: 'spyware', count: 6 } ,{ type: 'phishing', count: 8 }],

    // Wave 5: Full threat spectrum escalation
    [{ type: 'bruteforce', count: 4 },{ type: 'spyware', count: 8 }, { type: 'phishing', count: 14 }],

    // Wave 6: Final stand — maximum intensity
    [{ type: 'bruteforce', count: 6 },{ type: 'spyware', count: 12 }, { type: 'phishing', count: 20 }]
];

const TOTAL_WAVES = WAVE_DATA.length; // 6

function getWaveData() {
    const waveIndex = waveNumber - 1;
    
    // Calculate HP Scale: 10% compounding increase starting at Wave 4
    let currentHpScale = 1;
    if (waveNumber >= 4) {
        // Wave 4-6
        currentHpScale = Math.pow(1.1, waveNumber - 3);
    }

    if (waveIndex < WAVE_DATA.length) {
        return { groups: WAVE_DATA[waveIndex], hpScale: currentHpScale, speedScale: 1 };
    }
    
    // Fallback — should never be reached with 6-wave cap
    return { groups: WAVE_DATA[WAVE_DATA.length - 1], hpScale: currentHpScale, speedScale: 1 };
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
        
        const isSpriteReady = uiSprites.placementTile.complete && uiSprites.placementTile.naturalWidth > 0;

        if (isSpriteReady) {
            const customSize = 150; 
            const drawX = this.position.x - (customSize / 2);
            const drawY = this.position.y - (customSize / 2);

            // If hovered, apply a bright blue glow and full opacity
            if (this.hovered) {
                c.shadowColor = '#ffffff';
                c.shadowBlur = 20;   // Controls how wide the glow spreads
                c.globalAlpha = 1.0;
            } else {
                c.shadowBlur = 0;
                c.globalAlpha = 0.9; // Slightly faded when not hovered
            }

            c.drawImage(uiSprites.placementTile, drawX, drawY, customSize, customSize);
            
            // Reset shadow so it doesn't accidentally make other game elements glow
            c.shadowBlur = 0;
            c.globalAlpha = 1.0;
            
        } else {
            // Fallback dashed box if image isn't loaded
            c.setLineDash([6, 4]);
            c.strokeStyle = this.hovered ? '#208cff' : 'rgba(255, 255, 255, 0.7)';
            c.lineWidth = this.hovered ? 4 : 2;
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
    if (activeSpot) { closeTowerMenu(); return; }
    if (activeTower) { closeTowerManageMenu(); return; }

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
    constructor({ position = { x: 0, y: 0 }, target, speed, damage, color, radius, towerType }) {
        this.position = { ...position };
        this.velocity = speed;
        this.target = target;
        this.radius = radius;
        this.damage = damage;
        this.color = color;
        this.angle = 0;
        this.sprite = projectileSprites[towerType] || null;
    }

    draw() {
        if (this.sprite && this.sprite.complete && this.sprite.naturalWidth > 0) {
            const w = 80;
            const h = 30;
            c.save();
            c.translate(this.position.x, this.position.y);
            c.rotate(this.angle);
            // screen blend strips the black background from the PNG
            c.globalCompositeOperation = 'screen';
            c.drawImage(this.sprite, -w / 2, -h / 2, w, h);
            c.restore();
        } else {
            // Fallback circle
            c.beginPath();
            c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
            c.fillStyle = this.color;
            c.shadowColor = this.color;
            c.shadowBlur = 10;
            c.fill();
            c.shadowBlur = 0;
        }
    }

    update() {
        const yDistance = this.target.center.y - this.position.y;
        const xDistance = this.target.center.x - this.position.x;
        this.angle = Math.atan2(yDistance, xDistance);
        this.position.x += Math.cos(this.angle) * this.velocity;
        this.position.y += Math.sin(this.angle) * this.velocity;
        this.draw();
        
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
        this.sprite = towerSprites[towerType][0];
        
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
        this.sprite = towerSprites[this.towerType][this.level - 1];
    }

    draw() {
        let spriteSize = 150; // Default size for all towers

        if (this.towerType === 'spamfilter' && this.level === 3) {
            spriteSize = 200;
        } else if (this.towerType === 'encryption' && this.level === 2) {
            spriteSize = 170;
        }
        const spriteX = this.position.x - spriteSize / 2;
        const spriteY = this.position.y - spriteSize / 2;

        if (this.sprite && this.sprite.complete && this.sprite.naturalWidth > 0) {
            c.drawImage(this.sprite, spriteX, spriteY, spriteSize, spriteSize);
        } else {
            // Fallback while sprites load
            c.fillStyle = this.config.color;
            c.fillRect(this.center.x, this.center.y, this.width, this.height);
            c.save();
            c.fillStyle = '#FFFFFF';
            c.font = 'bold 24px "Chakra Petch", monospace';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(this.config.label, this.position.x, this.position.y);
            c.restore();
        }

        // Selection outline when tower is active
        if (activeTower === this) {
            c.save();
            c.strokeStyle = '#FFFFFF';
            c.lineWidth = 2;
            c.setLineDash([4, 4]);
            c.strokeRect(spriteX - 3, spriteY - 3, spriteSize + 6, spriteSize + 6);
            c.setLineDash([]);
            c.restore();
        }

        // Range ring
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
                radius: this.config.projectileRadius,
                towerType: this.towerType // Passes tower type for sprite mapping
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
        
        // Apply wave scaling
        this.maxHealth = Math.round(config.health * hpScale);
        this.health = this.maxHealth;
        this.velocity = parseFloat((config.velocity * speedScale).toFixed(2));
        
        this.color = config.color;
        this.reward = config.reward;
        this.label = config.label;
        this.name = config.name;
        this.sprite = config.sprite;
        this.center = {
            x: this.position.x + this.width / 2,
            y: this.position.y + this.height / 2
        };
        this.reachedEnd = false;
    }

    draw() {
        // Draw sprite if loaded, otherwise fall back to coloured square
        if (this.sprite && this.sprite.complete && this.sprite.naturalWidth > 0) {
            // Draw sprite slightly larger than hitbox for visual impact
            const spriteSize = this.width + 20;
            const offsetX = (spriteSize - this.width) / 2;
            const offsetY = (spriteSize - this.height) / 2;
            c.drawImage(
                this.sprite,
                this.position.x - offsetX,
                this.position.y - offsetY,
                spriteSize,
                spriteSize
            );
        } else {
            // Fallback coloured square
            c.fillStyle = this.color;
            c.fillRect(this.position.x, this.position.y, this.width, this.height);
            c.strokeStyle = 'rgba(0, 0, 0, 0.4)';
            c.lineWidth = 2;
            c.strokeRect(this.position.x, this.position.y, this.width, this.height);
        }

        // Label letter on top of sprite
        c.save();
        c.fillStyle = 'rgba(255, 255, 255, 0.9)';
        c.font = 'bold 22px "Chakra Petch", monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Add dark stroke so the white text pops over light-coloured sprites
        c.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        c.lineWidth = 3;
        c.strokeText(this.label, this.center.x, this.center.y);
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

    const { groups, hpScale, speedScale } = getWaveData();
    let offset = 0;
    for (const group of groups) {
        const spacing = ENEMY_TYPES[group.type].spacing || 150;
        for (let i = 0; i < group.count; i++) {
            offset += spacing;
            enemies.push(new Enemy({
                position: { x: startX - offset, y: startY - 30 },
                type: group.type,
                hpScale,
                speedScale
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

    // Wave cleared — award bonus, show next briefing/quiz, advance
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

        if (justClearedWave >= TOTAL_WAVES) {
            // All 6 waves cleared — show victory
            startWaveBtn.textContent = 'Complete!';
            setTimeout(() => triggerVictory(), 1500);
        } else {
            // More waves ahead — re-enable button and show next briefing + quiz
            startWaveBtn.disabled = false;
            startWaveBtn.textContent = 'Start Wave';
            setTimeout(() => showWaveBriefing(), 1000);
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
    showIntroPopup();
}

image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    init();
};