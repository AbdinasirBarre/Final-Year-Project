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

// --- Tower Menu State ---
let activeSpot = null; // The placement spot currently showing the menu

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
    if (health <= 0) triggerGameOver();
}

// --- Game Over ---
function triggerGameOver() {
    gameOver = true;
    waveActive = false;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Game Over';
    closeTowerMenu();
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
    closeTowerMenu();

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

restartBtn.addEventListener('click', () => restartGame());

// --- Currency ---
let currency = 150;

function updateCurrencyDisplay() {
    currencyAmountEl.textContent = currency;
    updateTowerMenuAffordability();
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
const mouse = { x: undefined, y: undefined };
window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
});

// ============================
// --- TOWER TYPE DEFINITIONS ---
// ============================
const TOWER_TYPES = {
    firewall: {
        name: 'Firewall',
        label: 'F',
        color: '#CC0000',
        borderColor: '#FF3333',
        targetType: 'malware',       // Only targets Malware
        cost: 40,
        range: 175,
        fireRate: 40,              // Normal speed
        projectileSpeed: 5,
        projectileDamage: 20,
        projectileColor: '#FF4444',
        projectileRadius: 5
    },
    traffic: {
        name: 'Traffic Ctrl',
        label: 'T',
        color: '#B8A000',
        borderColor: '#E6C800',
        targetType: 'ddos',        // Only targets DDoS
        cost: 50,
        range: 200,
        fireRate: 20,              // Fast firing
        projectileSpeed: 8,        // Fast projectiles
        projectileDamage: 10,      // Less damage per hit
        projectileColor: '#FFEE55',
        projectileRadius: 3
    },
    shredder: {
        name: 'FileShredder',
        label: 'S',
        color: '#CC7000',
        borderColor: '#FF8C00',
        targetType: 'ransomware',  // Only targets Ransomware
        cost: 70,
        range: 160,
        fireRate: 60,              // Slow firing
        projectileSpeed: 3,        // Slow projectiles
        projectileDamage: 60,      // High damage per hit
        projectileColor: '#FF8C00',
        projectileRadius: 7
    }
};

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
    malware: {
        name: 'Malware',
        label: 'M',
        color: '#CC0000',
        health: 100,
        velocity: 1.5,
        reward: 20
    },
    ddos: {
        name: 'DDoS',
        label: 'D',
        color: '#E6C800',
        health: 80,
        velocity: 2.5,
        reward: 25
    },
    ransomware: {
        name: 'Ransomware',
        label: 'R',
        color: '#FF8C00',
        health: 300,
        velocity: 1.0,
        reward: 50
    }
};

// ============================
// --- WAVE DEFINITIONS ---
// ============================
const WAVE_DATA = [
    [{ type: 'malware', count: 10 }],
    [{ type: 'malware', count: 6 }, { type: 'ddos', count: 8 }],
    [{ type: 'ransomware', count: 3 }, { type: 'malware', count: 5 }, { type: 'ddos', count: 8 }]
];

function getWaveData() {
    const waveIndex = waveNumber - 1;
    if (waveIndex < WAVE_DATA.length) return WAVE_DATA[waveIndex];
    const extraWaves = waveIndex - WAVE_DATA.length + 1;
    const scale = 1 + extraWaves * 0.35;
    return WAVE_DATA[WAVE_DATA.length - 1].map(group => ({
        type: group.type,
        count: Math.ceil(group.count * scale)
    }));
}

// ============================
// --- TOWER MENU LOGIC ---
// ============================
function openTowerMenu(spot) {
    activeSpot = spot;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const scaleY = rect.height / canvas.height;

    // Position menu next to the spot
    let menuX = spot.position.x * scaleX + 50;
    let menuY = spot.position.y * scaleY - 60;

    // Keep menu within bounds
    const menuWidth = 200;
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
    const options = towerMenu.querySelectorAll('.tower-option');
    options.forEach(opt => {
        const towerType = opt.dataset.tower;
        const config = TOWER_TYPES[towerType];
        if (currency < config.cost) {
            opt.classList.add('disabled');
        } else {
            opt.classList.remove('disabled');
        }
    });
}

// --- Tower Menu Click Handlers ---
towerMenu.querySelectorAll('.tower-option').forEach(opt => {
    opt.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!activeSpot || activeSpot.occupied || gameOver) return;

        const towerType = opt.dataset.tower;
        const config = TOWER_TYPES[towerType];

        if (currency < config.cost) {
            showCurrencyWarning();
            return;
        }

        currency -= config.cost;
        updateCurrencyDisplay();
        activeSpot.occupied = true;

        towers.push(new Tower({
            position: { x: activeSpot.position.x, y: activeSpot.position.y },
            towerType: towerType
        }));

        closeTowerMenu();
    });
});

// Close menu when clicking elsewhere
document.addEventListener('click', (e) => {
    if (activeSpot && !towerMenu.contains(e.target)) {
        closeTowerMenu();
    }
});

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
            c.fillStyle = 'rgba(32, 140, 255, 0.2)';
            c.strokeStyle = 'rgba(32, 140, 255, 0.7)';
            c.lineWidth = 2;
            c.fillRect(this.center.x, this.center.y, this.width, this.height);
            c.strokeRect(this.center.x, this.center.y, this.width, this.height);

            // "+" icon
            c.fillStyle = 'rgba(32, 140, 255, 0.8)';
            c.font = 'bold 30px "Chakra Petch", monospace';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('+', this.position.x, this.position.y);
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
            this.hovered = !gameOver && !activeSpot && this.contains(mouse.x, mouse.y);
        }
        this.draw();
    }
}

// --- Click to Open Tower Menu ---
canvas.addEventListener('click', (e) => {
    if (!gameInitialized || !mouse.x || gameOver) return;

    // If menu is open, close it (clicked on canvas, not on menu)
    if (activeSpot) {
        closeTowerMenu();
        return;
    }

    for (const spot of placementSpots) {
        if (spot.occupied) continue;
        if (!spot.contains(mouse.x, mouse.y)) continue;
        openTowerMenu(spot);
        e.stopPropagation();
        return;
    }
});

// --- Start Wave Button ---
startWaveBtn.addEventListener('click', () => {
    if (!gameInitialized || waveActive || gameOver) return;
    waveActive = true;
    startWaveBtn.disabled = true;
    startWaveBtn.textContent = 'Wave In Progress...';
    closeTowerMenu();
    initEnemies();
});


// --- Projectile Class (Multi-Type) ---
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


// --- Tower Class (Multi-Type) ---
class Tower {
    constructor({ position = { x: 0, y: 0 }, towerType = 'firewall' }) {
        const config = TOWER_TYPES[towerType];
        this.towerType = towerType;
        this.config = config;
        this.position = position;
        this.width = 75;
        this.height = 75;
        this.center = {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2
        };
        this.range = config.range;
        this.fireCooldown = 0;
        this.fireRate = config.fireRate;
        this.target = null;
    }

    draw() {
        // Tower body
        c.fillStyle = this.target ? this.config.borderColor : this.config.color;
        c.fillRect(this.center.x, this.center.y, this.width, this.height);

        // Border
        c.strokeStyle = this.config.borderColor;
        c.lineWidth = 2;
        c.strokeRect(this.center.x, this.center.y, this.width, this.height);

        // Label
        c.save();
        c.fillStyle = '#FFFFFF';
        c.font = 'bold 24px "Chakra Petch", monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(this.config.label, this.position.x, this.position.y);
        c.restore();

        // Range circle
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.range, 0, Math.PI * 2);
        if (this.target) {
            c.strokeStyle = this.config.borderColor + '80'; // 50% opacity
        } else {
            c.strokeStyle = 'rgba(100, 100, 100, 0.2)';
        }
        c.lineWidth = 1;
        c.stroke();
    }

    findTarget() {
        let closestDistance = Infinity;
        let closestEnemy = null;
        for (const enemy of enemies) {
            // Only target the specific enemy type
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
                damage: this.config.projectileDamage,
                color: this.config.projectileColor,
                radius: this.config.projectileRadius
            }));
            this.fireCooldown = this.fireRate;
        }
    }
}


// --- Enemy Class (Multi-Type) ---
class Enemy {
    constructor({ position = { x: 0, y: 0 }, type = 'malware' }) {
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

        c.fillStyle = 'black';
        c.fillRect(this.position.x, this.position.y - 15, this.width, 10);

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

// --- Enemy Spawning ---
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
                    x: startX - offset * 150,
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
    c.drawImage(image, 0, 0);
    placementSpots.forEach(spot => spot.update());

    towers.forEach(tower => {
        if (gameOver) {
            tower.draw();
        } else {
            tower.update();
        }
    });

    if (gameOver) return;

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

image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    init();
};