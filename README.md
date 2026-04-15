# Cyber Defence: Learn Cybersecurity Through Play

> **Note for Supervisors & Markers:**
> *The default repository topics and the project members list have been preserved as originally defined to ensure proper tracking of this Final Year Project.*

---

## Overview

**Cyber Defence** is a browser-based serious game developed as a Final Year Project. It applies the tower defence genre as a vehicle for teaching human-centric cybersecurity concepts, moving beyond passive, text-based instruction toward active, experience-driven learning.

Players are placed in a simulated threat environment where they must identify incoming attacks, allocate a limited security budget, and deploy the correct defensive tools in real time, mirroring the decision-making process of genuine security practice.

---

## Educational Design

The game is structured around three core cybersecurity threats, each paired with a real-world countermeasure:

| Threat | Mechanic | Defence | Concept Taught |
|---|---|---|---|
| Spyware | Moderate speed, moderate health | Encryption Tower | Data protection |
| Phishing | Fast, low health swarms | Spam Filter Tower | Social engineering awareness |
| Brute Force | Slow, high health | MFA Gate Tower | Authentication security |

Knowledge is assessed through dynamic in-game quizzes triggered after each wave briefing, testing retention at the point of learning rather than through a single post-game evaluation.

The final wave includes **Defence in Depth**: players must use all three tower types simultaneously, reinforcing that no single security control is sufficient in isolation.

---

## Key Features

- **Active learning loop** — threat briefings precede each new enemy type, connecting theory directly to gameplay
- **Real-time assessment** — animated quiz popups test comprehension before each wave begins
- **Progressive difficulty** — a structured 6-wave campaign with scaling enemy health and composition
- **Zero dependencies** — built entirely with vanilla web technologies; no external game engines or frameworks

---

## Technology Stack

| Layer | Technology |
|---|---|
| Rendering | HTML5 Canvas API |
| Logic | Vanilla JavaScript (ES6+), OOP class architecture |
| Interface | CSS3, Flexbox, custom animations |

---

## Running the Project

No build steps or installations required.

1. Clone or download the repository
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
3. Click **Play Now** to launch the game

---

*Developed by Barre Abdinasir (ZMAC625) · Final Year Project*