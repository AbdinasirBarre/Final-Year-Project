const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');
const startWaveBtn = document.getElementById('startWaveBtn');
const waveNumberEl = document.getElementById('waveNumber');
const currencyAmountEl = document.getElementById('currencyAmount');
const currencyWarningEl = document.getElementById('currencyWarning');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const restartBtn = document.getElementById('restartBtn');
const healthContainer = document.getElementById('healthContainer');

// --- Image Loading ---
const image = new Image();
image.src = "./img/Map.png";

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

// --- Health ---
const MAX_HEALTH = 5;
let health = MAX_HEALTH;

function updateHealthDisplay() {
    const hearts = healthContainer.querySelectorAll('.heart');
    hearts.forEach((heart, i) => {
        if (i < health) {
            heart.classList.add('active');
        } else {
            heart.classList.remove('active');
        }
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
    if (health <= 0) {
        triggerGameOver();
    }
}

// --- Game Over ---
function triggerGameOver() {
    gameOver = true;
    waveActive = false;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Game Over';
    gameOverOverlay.classList.add('show');
}

function restartGame() {
    health = MAX_HEALTH;
    updateHealthDisplay();
    currency = 150;
    updateCurrencyDisplay();
    waveNumber = 1;
    waveNumberEl.textContent = waveNumber;
    waveActive = false;
    enemies.length = 0;
    towers.length = 0;
    projectiles.length = 0;
    placementSpots.length = 0;

    PLACEMENT_POSITIONS.forEach(pos => {
        placementSpots.push(new PlacementSpot({
            position: { x: pos.x, y: pos.y }
        }));
    });

    startWaveBtn.disabled = false;
    startWaveBtn.textContent = 'Start Wave';
    gameOverOverlay.classList.remove('show');

    setTimeout(() => {
        gameOver = false;
    }, 50);
}

restartBtn.addEventListener('click', () => {
    restartGame();
});

// --- Currency ---
let currency = 150;
const TOWER_COST = 50;

function updateCurrencyDisplay() {
    currencyAmountEl.textContent = currency;
}

// --- Currency Warning ---
let warningTimeout = null;
function showCurrencyWarning() {
    currencyWarningEl.classList.add('show');
    if (warningTimeout) clearTimeout(warningTimeout);
    warningTimeout = setTimeout(() => {
        currencyWarningEl.classList.remove('show');
    }, 1500);
}

// --- Mouse Tracking ---
const mouse = {
    x: undefined,
    y: undefined
};
window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
});

// --- Tower Placement Spot Positions ---
const PLACEMENT_POSITIONS = [
    { x: 190, y: 610 },
    { x: 450, y: 225 },
    { x: 670, y: 610 },
    { x: 1008, y: 190 },
    { x: 1200, y: 600 }
];

// ============================
// --- ENEMY TYPE DEFINITIONS ---
// ============================
const ENEMY_TYPES = {
    basic: {
        name: 'Malware',
        label: 'M',
        color: '#CC0000',
        health: 150,
        velocity: 1.5,
        reward: 20
    },
    ddos: {
        name: 'DDoS',
        label: 'D',
        color: '#E6C800',
        health: 80,
        velocity: 3,
        reward: 25
    },
    ransomware: {
        name: 'Ransomware',
        label: 'R',
        color: '#FF8C00',
        health: 500,
        velocity: 1.0,
        reward: 50
    }
};

// ============================
// --- WAVE DEFINITIONS ---
// ============================
const WAVE_DATA = [
    // Wave 1: Red only
    [
        { type: 'basic', count: 10 }
    ],
    // Wave 2: Red + Yellow (DDoS)
    [
        { type: 'ddos', count: 8 },
        { type: 'basic', count: 6 }
    ],
    // Wave 3: Red + Yellow + Orange (Ransomware)
    [
        { type: 'ransomware', count: 3 },
        { type: 'basic', count: 5 },
        { type: 'ddos', count: 8 }
    ]
];

// Get wave data, scaling for waves beyond the defined ones
function getWaveData() {
    const waveIndex = waveNumber - 1;
    if (waveIndex < WAVE_DATA.length) {
        return WAVE_DATA[waveIndex];
    }
    // Scale wave 3 template for endless waves
    const extraWaves = waveIndex - WAVE_DATA.length + 1;
    const scale = 1 + extraWaves * 0.35;
    return WAVE_DATA[WAVE_DATA.length - 1].map(group => ({
        type: group.type,
        count: Math.ceil(group.count * scale)
    }));
}


// --- Placement Spot Class ---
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
            if (currency >= TOWER_COST) {
                c.fillStyle = 'rgba(0, 200, 100, 0.3)';
                c.strokeStyle = 'rgba(0, 200, 100, 0.8)';
            } else {
                c.fillStyle = 'rgba(200, 50, 50, 0.3)';
                c.strokeStyle = 'rgba(200, 50, 50, 0.8)';
            }
            c.lineWidth = 2;
            c.fillRect(this.center.x, this.center.y, this.width, this.height);
            c.strokeRect(this.center.x, this.center.y, this.width, this.height);
            c.fillStyle = currency >= TOWER_COST ? '#00FF88' : '#FF5555';
            c.font = 'bold 14px "Chakra Petch", monospace';
            c.textAlign = 'center';
            c.textBaseline = 'bottom';
            c.fillText(`⚡${TOWER_COST}`, this.position.x, this.center.y - 5);
        } else {
            c.setLineDash([6, 4]);
            c.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            c.lineWidth = 2;
            c.strokeRect(this.center.x, this.center.y, this.width, this.height);
            c.setLineDash([]);
        }
        c.restore();
    }

    update() {
        if (!this.occupied) {
            this.hovered = !gameOver && this.contains(mouse.x, mouse.y);
        }
        this.draw();
    }
}

// --- Click to Place Tower on Spots ---
canvas.addEventListener('click', () => {
    if (!gameInitialized || !mouse.x || gameOver) return;
    for (const spot of placementSpots) {
        if (spot.occupied) continue;
        if (!spot.contains(mouse.x, mouse.y)) continue;
        if (currency < TOWER_COST) {
            showCurrencyWarning();
            return;
        }
        currency -= TOWER_COST;
        updateCurrencyDisplay();
        spot.occupied = true;
        towers.push(new Tower({
            position: { x: spot.position.x, y: spot.position.y }
        }));
        return;
    }
});

// --- Start Wave Button ---
startWaveBtn.addEventListener('click', () => {
    if (!gameInitialized || waveActive || gameOver) return;
    waveActive = true;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Wave In Progress...';
    initEnemies();
});


// --- Projectile Class ---
class Projectile {
    constructor({ position = { x: 0, y: 0 }, target }) {
        this.position = position;
        this.velocity = 5;
        this.target = target; 
        this.radius = 4;
        this.damage = 20;
    }

    draw() {
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = 'orange'; 
        c.shadowColor = 'orange';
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


// --- Tower Class ---
class Tower {
    constructor({ position = { x: 0, y: 0 }}) {
        this.position = position;
        this.width = 75;
        this.height = 75;
        this.center = {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2
        };
        this.range = 175; 
        this.fireCooldown = 0;
        this.fireRate = 40;
        this.target = null; 
    }

    draw() {
        if (this.target) {
            c.fillStyle = '#007BFF'; 
        } else {
            c.fillStyle = '#444'; 
        }
        c.fillRect(this.center.x, this.center.y, this.width, this.height);
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.range, 0, Math.PI * 2);
        if (this.target) {
            c.strokeStyle = 'rgba(0, 123, 255, 0.5)'; 
        } else {
            c.strokeStyle = 'rgba(100, 100, 100, 0.3)'; 
        }
        c.lineWidth = 1;
        c.stroke();
    }

    findTarget() {
        let closestDistance = Infinity;
        let closestEnemy = null;
        for (const enemy of enemies) {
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
        if (!this.target || this.target.health <= 0) {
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
                target: this.target
            }));
            this.fireCooldown = this.fireRate;
        }
    }
}


// ============================
// --- ENEMY CLASS (MULTI-TYPE) ---
// ============================
class Enemy {
    constructor({ position = { x: 0, y: 0 }, type = 'basic' }) {
        const config = ENEMY_TYPES[type];
        this.type = type;
        this.position = position;
        this.width = 60;
        this.height = 60;
        this.waypointIndex = 0;
        this.maxHealth = config.health;
        this.health = config.health;
        this.velocity = config.velocity;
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
        // Enemy body
        c.fillStyle = this.color;
        c.fillRect(this.position.x, this.position.y, this.width, this.height);

        // Border
        c.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        c.lineWidth = 2;
        c.strokeRect(this.position.x, this.position.y, this.width, this.height);

        // Type label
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

        // Health bar fill — color based on percentage
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent > 0.6) {
            c.fillStyle = '#00FF00';
        } else if (healthPercent > 0.3) {
            c.fillStyle = '#FFFF00';
        } else {
            c.fillStyle = '#FF0000';
        }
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

// --- Enemy Spawning (Wave-Based) ---
function initEnemies() {
    if (waypoints.length === 0) return;
    const startX = waypoints[0].x;
    const startY = waypoints[0].y;
    enemies.length = 0;

    const wave = getWaveData();
    let offset = 0;

    for (const group of wave) {
        for (let i = 0; i < group.count; i++) {
            offset++;
            enemies.push(new Enemy({
                position: {
                    x: startX - offset * 100,
                    y: startY
                },
                type: group.type
            }));
        }
    }
}


// --- Animate Loop ---
function animate() {
    requestAnimationFrame(animate);
    
    // 1. Draw Map
    c.drawImage(image, 0, 0);

    // 2. Draw Placement Spots
    placementSpots.forEach(spot => spot.update());

    // 3. Update Towers
    towers.forEach(tower => {
        if (gameOver) {
            tower.draw();
        } else {
            tower.update();
        }
    });

    if (gameOver) return;

    // 4. Update Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.update();
        if (p.radius < 0) {
            projectiles.splice(i, 1);
        }
    }

    // 5. Update Enemies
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

        if (e.reachedEnd) {
            enemies.splice(i, 1);
        }
    }

    // 6. Check if wave is complete
    if (waveActive && enemies.length === 0 && !gameOver) {
        waveActive = false;
        waveNumber++;
        waveNumberEl.textContent = waveNumber;
        startWaveBtn.disabled = false;
        startWaveBtn.textContent = 'Start Wave';
    }
}

// --- Init ---
function init() {
    waypoints = Waypoints; 
    gameInitialized = true;

    PLACEMENT_POSITIONS.forEach(pos => {
        placementSpots.push(new PlacementSpot({
            position: { x: pos.x, y: pos.y }
        }));
    });

    animate();
}

// --- Start ---
image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    init();
};