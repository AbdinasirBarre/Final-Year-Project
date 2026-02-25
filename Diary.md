# **Project Diary**

##### 2025-10-02 
Choose a theme for the project game.
Decided on tower-defence.

##### 2025-10-10
Conduct initial research into cybersecurity awareness and game-based learning.

##### 2025-10-20
Review academic literature on serious games, educational design, and cybersecurity training.

##### 2025-10-30
Define project aims and learning objectives.

##### 2025-11-09
Outline the core game mechanics and structure.

##### 2025-11-15
Develop early sketches or storyboards for game flow and user interaction.

##### 2025-11-23
Continue background reading and create a tower defence prototype.

##### 2025-11-26
Initial project game setup:
- Create the index.html file with a canvas element.
- Create the main.js file.
- The index.html file must link to main.js file.
- Map.png was creatued using free assets and Tiled(app).
- The main.js file must load the Map.png image.
- When the page loads, the map image should be drawn to fill the canvas.

##### 2025-11-27
Enemy Pathfinding:
- Determined waypoint coordinates in Tiled to cover all path turns.
- Enemies spawn off-map and proceed to the first waypoint.
- Enemies follow the waypoint path until reaching the end, then stop.

##### 2025-12-02
Tower Placement:
- Added click-to-place tower logic
- Towers now visually show their range
- Towers change color when they acquire a target

##### 2025-12-13
Projectile;
- Added projectiles class that shoots bullets
- Bullets shoot from towers and damage enemy health
- Enemy health reduces til 0 and is deleted


#### Weeks 1 – 2 Milestone: Finalising Core Gameplay Mechanics
##### 20-02-2026
**Planned (from Term 2 Plan):**
- Finalise core gameplay mechanics and game loop.
- Confirm which cybersecurity principles will be embedded in gameplay (e.g., reacting to attacks, recognising threats, defensive decision-making).

**Note on timing:**
This work was completed later than originally scheduled in my Term 2 plan. The delay was due to time management difficulties identified in my Term 1 retrospective. I am now working to close this gap and bring the project back on track.

**Completed:**
- Finalised the game's core cybersecurity metaphor:
  - The Map/Path represents a network routing path from the outside Internet to an Internal Server.
  - The Base (end of path) represents the Main Server/Database — if enemies reach it, the player loses 
    Data/Health.

- Defined tower types as real-world security defences:
  - Firewall (Basic Tower): Blocks generic threats
  - Traffic Controller (Planned): Targets DDoS attacks
  - File Shredder (Planned): High damage vs Ransomware

- Defined enemy types as real-world cyber threats:
  - Malware/Virus (Basic): Standard speed and health
  - DDoS Attack (Planned): Fast swarm, low health
  - Ransomware (Planned): Slow, extremely high health

- Implemented UI elements:
  - Start wave button that spawns enemies
  - Wave counter displaying current wave number
  - Adjusted tower/enemy size ratio for clarity

**Link to project objectives:**
This work directly addresses the plan's goal of confirming which cybersecurity principles will be embedded in gameplay. Each tower and enemy type is designed to teach players about a specific real-world threat and its corresponding defence, supporting the project's aim of teaching cybersecurity through gameplay rather than theory alone.

**Deviations from plan:**
- Milestone delivered behind original schedule due to time management issues.
- Tower and enemy variety were designed but not yet implemented in code. Implementation deferred to the Weeks 3–4 milestone.

**Next steps:**
Begin Weeks 3–4 milestone: implement core game systems and integrate cybersecurity mechanics requiring player responses.


#### Weeks 3–4 Milestone (In Progress): Core Systems and Cybersecurity Mechanics
##### 22-02-2026

**Planned (from Term 2 Plan):**

- Implement core game systems using HTML, CSS, and JavaScript.
- Begin integrating cybersecurity mechanics that require player responses to simulated attacks.
  

**Note on timing:**

This milestone is being worked on behind the original schedule. I am prioritising steady, consistent progress to recover lost time.

**Completed so far:**

**Gameplay and Cybersecurity Mechanics:**

- Added fixed tower placement points representing key network defence locations.
- Restricted tower placement to strategic points to mirror real-world network architecture.
- Implemented a currency (energy) system to simulate limited defensive resources.
- Each tower costs energy to place.
- Prevented placement when the player has insufficient energy.
- Rewarded energy on enemy defeat, simulating resource recovery from blocked attacks.

**Player Feedback and Usability:**

- Added visual hover feedback for valid and invalid placement.
- Displayed a warning when energy is insufficient.
- Added floating currency indicators on enemy defeat.    

**Still to complete for this milestone:**

- Implement additional tower types (Traffic Controller, File Shredder) to represent different defence strategies.
- Implement additional enemy types (DDoS swarm, Ransomware) to represent distinct cyber threats.    
- Ensure each new unit clearly teaches a different cybersecurity principle through gameplay.

**Link to project objectives:**

The completed features address the plan’s goal of integrating cybersecurity mechanics requiring player responses. Restricted placement teaches that defences must be positioned strategically, reflecting real world firewall deployment. The energy system mirrors real budget constraints security teams face, requiring active defensive decision making.

**Deviations from plan:**

- Core placement and resource systems are complete.
- Tower and enemy variety remain outstanding and will be completed as part of ongoing work on this milestone.

**Next steps:**

Continue Weeks 3–4 milestone work by implementing the remaining tower and enemy types to establish at least 2–3 distinct cybersecurity scenarios within gameplay.

##### 24-02-26
Health and Game Over System:
- Implemented a 5 point health system representing the server's security layers.
- Each enemy that reaches the end of the network path (the Main Server) deals one point of damage, simulating a successful breach past the player's defences.
- When all 5 health points are lost, the game ends and displays a critical failure screen:
  - "Server Infiltrated"
  - "All security layers have been breached."
  - "[ CRITICAL SYSTEM FAILURE ]"
  - A "Restart Defence" button allows the player to retry.

**Link to project objectives:**
This milestone directly embeds core cybersecurity principles into the game's failure state:

- System Resilience: Reinforces the principle that defence is not binary. Systems can withstand limited attacks, but will eventually fail if perimeter security measures are consistently bypassed.
- Cumulative Impact of Breaches: The 5 point health system teaches players that every missed threat has a compounding cost. This mirrors how repeated real world breaches slowly degrade system integrity until total compromise occurs.
- Industry Terminology Exposure: The Game Over screen deliberately utilises authentic incident response phrasing (e.g., "Server Infiltrated," "Critical System Failure") to familiarise players with real world cybersecurity language.

##### 25-02-26
Enemy Types and Wave System:

- Implemented three distinct enemy types representing real world cyber threats:
  - Malware (Red) – 150 health, 1.5 speed, 20 reward
  - DDoS (Yellow) – 80 health, 2.5 speed, 10 reward
  - Ransomware (Orange) – 300 health, 1.0 speed, 50 reward
- Each enemy displays a type identifier (M / D / R) for now to differentiate the threats.
- Added colour-changing health bars (green → yellow → red) to visually communicate remaining threat strength.
- Designed a structured wave system to progressively introduce threats:
  - Wave 1: 10 Malware (introduces basic threat response)
  - Wave 2: 6 Malware + 8 DDoS (introduces fast swarm attacks)
  - Wave 3: 5 Malware + 8 DDoS + 3 Ransomware (introduces high-resilience threats)
- Implemented a `getWaveData()` function to dynamically return wave compositions.
- Added scaling beyond Wave 3 (+35% enemies per wave) to support increasing difficulty and extended gameplay.
- Updated the reward system so each enemy drops currency based on its difficulty.
- Modified `spawnCurrencyPopup` to display the correct reward value per enemy defeated.

**Link to project objectives:**
This milestone directly embeds core cybersecurity principles into the game mechanics:

- Threat Classification: Players must visually identify and differentiate between common attack vectors (Malware, DDoS, and Ransomware).
- Real-World Attack Patterns: Enemy behaviors mirror actual cyber threats. DDoS enemies overwhelm through speed and volume, whereas Ransomware acts as a slow, highly resilient threat.
- Evolving Threat Landscape: The progressive wave system demonstrates how real-world attacks escalate from isolated incidents to complex, multi-vector campaigns.
- Resource Management: The dynamic reward system teaches incident response prioritisation, illustrating that different threats require varying levels of mitigation effort and financial budget.