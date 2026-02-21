const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');
const startWaveBtn = document.getElementById('startWaveBtn');
const waveNumberEl = document.getElementById('waveNumber');

// --- Image Loading ---
const image = new Image();
image.src = "./img/Map.png";

// --- State Management ---
let waypoints = []; 
let enemies = [];
let towers = [];      
let projectiles = [];
let gameInitialized = false;
let waveActive = false;
let waveNumber = 1;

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

// --- Click to Place Tower ---
canvas.addEventListener('click', () => {
    if (!gameInitialized || !mouse.x) return;

    towers.push(new Tower({
        position: { x: mouse.x, y: mouse.y }
    }));
});

// --- Start Wave Button ---
startWaveBtn.addEventListener('click', () => {
    if (!gameInitialized || waveActive) return;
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
        
        if (this.fireCooldown > 0) {
            this.fireCooldown--;
        }

        if (!this.target || this.target.health <= 0) {
            this.findTarget();
        } else {
            const distance = Math.sqrt(
                (this.position.x - this.target.center.x) ** 2 +
                (this.position.y - this.target.center.y) ** 2
            );
            if (distance > this.range) {
                this.target = null; 
            }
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


class Enemy {
    constructor({ position = { x: 0, y: 0 }}) {
        this.position = position;
        this.width = 60;
        this.height = 60;
        this.waypointIndex = 0;
        this.health = 100;
        this.center = {
            x: this.position.x + this.width / 2,
            y: this.position.y + this.height / 2
        };
        this.velocity = 1.5; 
    }
    
    draw() {
        c.fillStyle = 'red'; 
        c.fillRect(this.position.x, this.position.y, this.width, this.height);
        
        c.fillStyle = 'black';
        c.fillRect(this.position.x, this.position.y - 15, this.width, 10);
        
        c.fillStyle = '#00FF00';
        const healthWidth = (this.width * this.health) / 100;
        c.fillRect(this.position.x, this.position.y - 15, healthWidth > 0 ? healthWidth : 0, 10);
    }

    update() {
        this.draw();
        
        if (this.waypointIndex >= waypoints.length) {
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

// --- Enemy Spawning ---
function initEnemies() {
    if (waypoints.length === 0) return;
    const startX = waypoints[0].x;
    const startY = waypoints[0].y;
    enemies.length = 0; 
    for (let i = 1; i < 10; i++){
        const staggerX = i * 150; 
        enemies.push(new Enemy({
            position: {
                x: startX - staggerX, 
                y: startY              
            } 
        }));
    }
}


// --- Animate Loop ---
function animate() {
    requestAnimationFrame(animate);
    
    // 1. Draw Map
    c.drawImage(image, 0, 0);

    // 2. Update Towers
    towers.forEach(tower => {
        tower.update();
    });

    // 3. Update Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.update();
        if (p.radius < 0) {
            projectiles.splice(i, 1);
        }
    }

    // 4. Update Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.update();
        if (e.health <= 0) {
            enemies.splice(i, 1);
        }
    }

    // 5. Check if wave is complete
    if (waveActive && enemies.length === 0) {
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
    animate();
}

// --- Start ---
image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    init();
};