const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');

// --- Image Loading ---
const image = new Image();
image.src = "./img/Map.png"; 

// --- MODIFIED: State Management ---
let waypoints = []; 
let enemies = [];
let gameInitialized = false;

// --- NEW: Enemy Class ---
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

// --- Animate Loop ---
function animate() {
    requestAnimationFrame(animate)
    
    // 1. Draw the map background
    c.drawImage(image, 0, 0);
}

// --- Initialization ---
function init() {
    gameInitialized = true;
    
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