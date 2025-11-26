const canvas = document.getElementById('gameCanvas');
const c = canvas.getContext('2d');

// --- Image Loading ---
const image = new Image();
image.src = "./img/Map.png"; 

// --- State Management ---
let gameInitialized = false;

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