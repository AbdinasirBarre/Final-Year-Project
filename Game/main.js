const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');

// --- Image Loading ---
const image = new Image();
image.src = "./img/Map.png"; 

// --- State Management ---
let waypoints = []; 
let enemies = [];
let towers = [];
let gameInitialized = false;

// --- Mouse Tracking ---
const mouse = { // --- NEW ---
    x: undefined,
    y: undefined
}
window.addEventListener('mousemove', (event) => { // --- NEW ---
    // Get mouse position relative to the scaled canvas
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    mouse.x = (event.clientX - rect.left) * scaleX;
    mouse.y = (event.clientY - rect.top) * scaleY;
});

// --- NEW: Click to Place Tower ---
canvas.addEventListener('click', () => { // --- NEW ---
    if (!gameInitialized || !mouse.x) return; 
    
    // For now, just place a tower on any click
    towers.push(new Tower({
        position: { x: mouse.x, y: mouse.y }
    }));
});

// --- NEW: Tower Class ---
class Tower {
    constructor({ position = { x: 0, y: 0 }}) {
        this.position = position;
        this.width = 60; 
        this.height = 60;
        this.center = {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2
        }
        this.range = 175; 
        this.target = null; 
    }

    draw() {
        // --- Change color based on if it has a target ---
        if (this.target) {
            c.fillStyle = '#007BFF'; // Bright Blue
            c.shadowColor = '#007BFF';
        } else {
            c.fillStyle = '#444'; // Dark Gray
            c.shadowColor = '#444';
        }

        c.shadowBlur = 10;
        c.fillRect(this.center.x, this.center.y, this.width, this.height);
        c.shadowBlur = 0;
        
        // Draw range
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.range, 0, Math.PI * 2);
        
        if (this.target) {
            c.strokeStyle = 'rgba(0, 123, 255, 0.5)'; // Brighter range
        } else {
            c.strokeStyle = 'rgba(100, 100, 100, 0.3)'; // Dim range
        }
        c.lineWidth = 1;
        c.stroke();
    }

    findTarget() {
        let closestDistance = Infinity;
        let closestEnemy = null;
        for (const enemy of enemies) {
            const distance = Math.sqrt(
                Math.pow(this.position.x - enemy.center.x, 2) +
                Math.pow(this.position.y - enemy.center.y, 2)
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

        this.findTarget(); 
    }
}
// --- Enemy Class ---
class Enemy {
    constructor({ position = { x: 0, y: 0 }}) {
        this.position = position;
        this.width = 75;
        this.height = 75;
        this.waypointIndex = 0;
        this.center = {
            x: this.position.x + this.width / 2,
            y: this.position.y + this.height / 2
        };
        this.velocity = 1.5;
    }
    
    draw() {
        c.fillStyle = 'red';
        c.fillRect(this.position.x, this.position.y, this.width, this.height);
    }

    update() {
        this.draw();

        if (this.waypointIndex >= waypoints.length) {
            return; // Reached the end, stay there & do nothing
        }

        const target = waypoints[this.waypointIndex];
        const yDistance = target.y - this.center.y;
        const xDistance = target.x - this.center.x;
        const distance = Math.hypot(xDistance, yDistance);
        const angle = Math.atan2(yDistance, xDistance);

        if (distance > this.velocity) {
            this.position.x += Math.cos(angle) * this.velocity;
            this.position.y += Math.sin(angle) * this.velocity;
        } else {
            // Snap to waypoint and move on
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
    
    enemies.length = 0; // Clear any existing enemies
    
    // Spawn 10 enemies, staggered off-screen
    for (let i = 1; i < 10; i++){
        const staggerX = i * 150; 
        enemies.push(new Enemy({
            position: {
                x : startX - staggerX, 
                y: startY              
            } 
        }))
    }
}

// --- Animate Loop ---
function animate() {
    requestAnimationFrame(animate)
    
    // 1. Draw the map background
    c.drawImage(image, 0, 0);

    // 2. Update Towers
    towers.forEach(tower => { // --- NEW ---
        tower.update();
    });

    // 3. Update Projectiles (Will be added in Issue #4)

    // 4. Update and draw enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.update();
    }
}

// --- init() function ---
function init() {
    waypoints = Waypoints; // This uses variables from waypoints.js
    gameInitialized = true;
    
    initEnemies(); // --- Spawn enemies on load ---

    // Start the game loop
    animate();
}

// --- Start ---
image.onload = () => {
    // Set canvas dimensions to match the loaded map image
    canvas.width = image.width;
    canvas.height = image.height;
    
    // Initialize the game
    init();
};