# Cyber Defence: Learn Cybersecurity Through Play

> **Note for Supervisors & Markers:** 
> *The default repository topics and the project members list have been preserved as originally defined to ensure proper tracking of this Final Year Project.*

---

## 📌 Project Overview
**Cyber Defence** is a browser-based serious game developed for my Final Year Project. It utilises the **Tower Defence** genre to actively teach human-centric cybersecurity skills through interactive gameplay, moving beyond traditional, passive learning methods.

Rather than reading theoretical documentation, players are thrust into a simulated network environment. They must diagnose incoming cyber threats, manage a limited security budget (Energy `⚡`), and physically deploy the correct defensive countermeasures to protect their server.

## ✨ Key Features
* **Active Learning Loop:** Players receive "Threat Intelligence" briefings before encountering new enemies, teaching them the theory. They must then apply this theory immediately on the game board.
* **Dynamic Assessment System:** Instead of a single post-game test, the game injects dynamic, animated UI quizzes immediately after key wave briefings to test knowledge retention in real-time.
* **Progressive Difficulty:** A structured 6-wave campaign where enemies dynamically scale in health and quantity, culminating in a "Final Stand" that forces players to utilise multiple layered defences.
* **Custom 2D Visuals:** A fully cohesive cyber-themed aesthetic featuring custom transparent PNG sprites, dynamic canvas glow rendering (`shadowBlur`), and animated UI modals.
* **Zero Dependencies:** Built entirely from scratch without the use of external game engines (like Unity or Godot), demonstrating a deep understanding of standard web technologies and game loop mathematics.

## Educational Concepts Covered
The game is specifically mapped to teach and assess three core cybersecurity concepts, plus one overarching principle:

1. **Data Theft:** Defending against **Spyware** (moderate speed/health) using **Encryption Towers** to scramble stolen data.
2. **Social Engineering:** Defending against massive **Phishing** swarms (fast speed/low health) using rapid-fire **Spam Filter Towers**.
3. **Password Cracking:** Defending against **Brute Force** attacks (slow speed/massive health) using **MFA Gate Towers** to block automated guessing.
4. **Defence in Depth:** Wave 6 forces the player to understand that no single tool stops everything, requiring a layered approach of all three tower types to survive.

## Technology Stack
* **HTML5 Canvas API:** Used for all core game rendering (drawing sprites, rendering projectiles, calculating hitboxes and range rings).
* **Vanilla JavaScript (ES6+):** Object-Oriented Programming (Classes for Enemies, Towers, Projectiles, and Placement Spots), custom collision detection (`Math.atan2`, Pythagorean theorem), and game state management.
* **CSS3:** Advanced Flexbox layouts, CSS animations/transitions, and custom UI styling for the landing page and dynamic pop-ups.

## 🚀 How to Run the Game
Because this project was built using vanilla web technologies, there are no build steps, dependencies, or installations required. 

1. Clone or download this repository to your local machine.
2. Open the project folder.
3. Double-click on `index.html` to open the landing page in any modern web browser (Chrome, Firefox, Edge, Safari).
4. Click **Play Now** to launch the game canvas (`game.html`).

---
*Developed by Barre Abdinasir (ZMAC625) - Final Year Project*