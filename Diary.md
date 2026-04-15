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
This work was completed later than originally scheduled in my Term 2 plan. I am now working to close this gap and bring the project back on track.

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

#### Weeks 5–6 Milestone: Expanding Cybersecurity Scenarios and Improving Player Feedback

##### 25-02-26

**Planned (from Term 2 Plan)**  
- Expand cybersecurity scenarios to cover at least **2–3 principles**.  
- Improve user interface and user feedback to clearly reflect **player decisions and consequences**.

**Motivation**  
This milestone focuses on shifting learning from passive knowledge to practical skill development, helping players learn how to react appropriately to cybersecurity threats.

**Note on Timing**  
Due to delays, the Weeks 3–4 milestone ran over schedule. This work represents the completion of both the remaining Weeks 3–4 tasks and the Weeks 5–6 milestone goals, bringing the project back closer to the original plan.

**Completed**

**Advanced Cyber Threats**

- Created an `ENEMY_TYPES` configuration dictionary storing distinct stats for three threat types:

  | Threat     | Colour | Health | Speed | Reward |
  |------------|--------|--------|-------|--------|
  | Malware    | Red    | 100    | 1.5   | ⚡20    |
  | DDoS       | Yellow | 80     | 2.5   | ⚡25    |
  | Ransomware | Orange | 300    | 1.0   | ⚡50    |

- Refactored the `Enemy` class to accept a type parameter and apply corresponding stats on creation.  
- Each enemy displays a type letter (**M / D / R**) and colour-coded health bars that shift **green → yellow → red** as health drops.  
- Implemented a `WAVE_DATA` system with structured waves:
  - **Wave 1:** 10 Malware (malware threat introduction)  
  - **Wave 2:** 6 Malware + 8 DDoS (introduces fast swarm)  
  - **Wave 3:** 5 Malware + 8 DDoS + 3 Ransomware (introduces persistent high-health threat)  
- Waves beyond 3 scale up by **+35% enemies**, allowing endless escalation.

##### 28-02-26

**Specialised Towers**

- Created a `TOWER_TYPES` configuration dictionary storing distinct stats for three defence types:

  | Tower              | Colour | Cost | Damage | Targets    |
  |--------------------|--------|-----|--------|-------------|
  | Firewall           | Blue   | ⚡40 | 20     | Malware     |
  | Traffic Controller | Green  | ⚡50 | 10     | DDoS        |
  | File Shredder      | Purple | ⚡70 | 60     | Ransomware  |

- Implemented a contextual tower selection menu that appears when clicking a placement block, showing all three options with **name, cost, and target description**.  
- Each tower displays a unique colour and a label letter (**F / T / S**) on the canvas.  
- Implemented **exclusive targeting**, forcing players to deploy a mix of specialised defences.  
- Tower options the player cannot afford are greyed out, have reduced opacity, and are unselectable.  
- The menu closes when clicking elsewhere on the canvas.

**Link to Project Objectives**

1. **Threat Recognition and Classification**  
   Players visually identify Malware, DDoS, and Ransomware through colour and labels.

2. **Defence-in-Depth / Layered Security**  
   No single defence counters all threats; multiple specialised defences are required.

3. **Strategic Resource Allocation**  
   Players must prioritise spending limited resources based on incoming threats.

UI improvements (colour coding, labels, selection menus, greyed-out options, and dynamic health bars) ensure player decisions and consequences are clearly reflected on screen.

**Deviations from Plan**  
- Delivery was behind the original schedule due to accumulated delays from earlier milestones.  
- The project now meets the Weeks 5–6 target by covering **three cybersecurity principles** through gameplay.

##### 05-03-26

**Tower Upgrade/Sell System and Cyber Map Asset**

- Replaced the placeholder background with a new cyber-themed map asset (`CyberMap.png`) to strengthen the game's visual identity as a network defence simulation.

- Expanded the `TOWER_TYPES` configuration to include a **3-tier level system** for each tower, with escalating **damage, range, fire rate, and upgrade costs** per level.

- Built a dynamic **Tower Management Menu (HTML/CSS)** that appears when clicking an already-placed tower, displaying:
  - Current tower name, level, and live stats
  - Preview of the next level's stats and upgrade cost

- Implemented an **Upgrade System** within the `Tower` class:
  - Deducts currency and applies the next level's stats
  - Towers can be upgraded up to **Level 3**
  - Upgrade button disables when the player lacks funds or the tower is at max level
  - Visual star rating (**★☆☆ → ★★☆ → ★★★**) and thicker borders reflect upgrade level on canvas

- Implemented a **Sell System** allowing players to:
  - Remove a tower from the board
  - Receive a **50% refund** of total invested currency (initial cost + upgrade costs)
  - Free up the placement spot for a new tower immediately

**Link to Project Objectives**

This feature introduces a **fourth cybersecurity principle** through gameplay:

4. **Adaptive Security Management**  
   In real-world cybersecurity, organisations must continuously evaluate their existing defences deciding whether to invest further in hardening current systems (upgrading) or decommission outdated tools and reallocate budget elsewhere (selling). This mechanic teaches players that security is not a one time decision but an ongoing process of assessment, investment, and adaptation.

**Next Steps**  
- Weeks 5–6 milestone completed. Exceeded target by delivering four cybersecurity principles through gameplay instead of the planned 2–3.

**Requirement 1: "At least 2–3 cybersecurity principles"**

1.	Threat Recognition:	Three enemy types with visual identifiers
2.	Defence-in-Depth:	Exclusive targeting forces mixed tower deployment
3.	Resource Allocation:	Different tower costs force budget decisions
4.	Adaptive Security Management: Upgrade/sell system teaches ongoing defence evaluation

- Moving on to Weeks 7–8 milestone: play testing and iterative refinement.
- Will be adding educational pop-ups or tooltips between waves to explicitly name the cybersecurity concepts being demonstrated as part of the refinement process.

#### Weeks 7–8 Milestone: Play testing and Iterative Refinement

##### 06-03-26

**Educational Landing Page and Cyber Themed UI**

- Built CSS grid-based sections covering:

  - **Threat Intelligence (Enemies):** Explains each enemy type (Malware, DDoS, Ransomware) and their real-world equivalents.

  - **Defence Arsenal (Towers):** Explains each tower type (Firewall, Traffic Controller, File Shredder) and which threat they counter, reflecting the rock-paper-scissors targeting mechanic.

- Created a dedicated **Learning Objectives** section that explicitly links game mechanics to academic cybersecurity concepts:

  - Defence-in-Depth  
  - Resource Management  
  - Threat Identification


**Link to Project Objectives**

This is a significant addition for the project's educational credibility. A key criticism of many serious games is that players engage with mechanics without understanding the real-world knowledge being taught. The landing page addresses this by:

1. **Providing explicit educational context** before gameplay begins: players now understand that the towers and enemies represent real cybersecurity concepts, not just game elements.

2. **Stating learning objectives upfront**: this aligns with established educational design principles where learners benefit from knowing what they are expected to learn before the activity begins (similar to how training programmes in industry present objectives before hands-on exercises).

3. **Bridging passive and active learning**:the landing page delivers passive knowledge (reading about threats and defences) which the game then reinforces through active decision making. This two stage approach strengthens knowledge retention.

This also directly supports the Weeks 7–8 motivation:  
*"Testing ensures the game is both educational and enjoyable, and that learning outcomes are achieved without overwhelming the player."*

By front-loading the educational context, players are less likely to feel overwhelmed when encountering new threat types during gameplay.

**Deviations from Plan**

- The Weeks 7–8 plan focused on play testing and refinement. This landing page was not originally planned but was identified as a necessary addition to strengthen the game's educational value before play testing begins.

- Having it in place ensures testers experience the full intended learning journey (context → gameplay) rather than just the gameplay in isolation.

**Next Steps**

- Conduct play testing sessions with the full experience (landing page → game) to evaluate whether the educational context improves player understanding of cybersecurity concepts.

##### 09-03-26

**Playtesting, Mechanic Balancing, and Difficulty Refinement**

Conducted active playtesting sessions through self-testing and peer feedback to identify balance issues across waves, economy, and tower/enemy interactions.

**Changes Made**

- Adjusted enemy stats (health, velocity, reward) so each threat feels distinct and requires a different response.
- Adjusted tower stats (cost, damage, fire rate, upgrade costs) so specialised towers feel like a necessary investment rather than an overpowered win button.
- Smoothed the infinite scaling formula beyond Wave 3 so difficulty ramps up steadily instead of spiking.
- Tightened the in-game economy so players must actively choose between placing new towers versus upgrading existing ones.

**Playtesting Observations**

| Observation | Action Taken |
|-------------|--------------|
| Players won easily without needing to add multiple towers | Increased enemy speed and health to ensure players are forced to build multiple towers to survive |
| Currency felt too generous mid-game | Reduced per-enemy rewards to force tighter budget decisions |
| Infinite scaling spiked too hard after Wave 4 | Smoothed scaling formula for gradual difficulty increase |
| Players eventually overwhelmed in endless mode | Working as intended, reinforces learning objective |

**Link to Project Objectives**

This directly fulfils the Weeks 7–8 plan: *"Playtesting and iterative refinement of gameplay mechanics."*

- **No single defence is sufficient**: balancing ensures players cannot rely on one tower type, mirroring the real-world principle that one security tool is never enough.
- **Systems eventually fail under sustained attack**: endless mode deliberately overwhelms the player, teaching that even well defended systems will be breached under continuous escalating threats.

**Next Steps**

- Finalise any remaining UI polish and Sprites.
- Will be adding educational pop-ups or tooltips between waves to explicitly name the cybersecurity concepts being demonstrated as part of the refinement process.
- Begin compiling findings for the final project report.

##### 14-03-26

**Refactor Threats and Defences to Align with Project Brief**

Restructured all enemy and tower types to represent relatable cybersecurity concepts that non-experts encounter in everyday life, directly aligning the game with the project brief's educational aims.

**What Changed**

Enemies:

| Old Name | New Name | Label | Behaviour | Teaches |
|----------|----------|-------|-----------|---------|
| Malware | Spyware | S | Balanced | Confidentiality: Stealing private data |
| DDoS | Phishing | P | Fast swarm | Social engineering: Volume-based email attacks |
| Ransomware | Brute Force | B | Slow, high health | Password cracking: Persistent login attempts |

Towers:

| Old Name | New Name | Label | Targets | Teaches |
|----------|----------|-------|---------|---------|
| Firewall | Encryption | E | Spyware | Encrypting data makes stolen info useless |
| Traffic Ctrl | Spam Filter | F | Phishing | Email filtering blocks social engineering |
| FileShredder | MFA Gate | M | Brute Force | Multi-Factor Authentication stops password attacks |

**Changes Made**

- Updated ENEMY_TYPES dictionary with new names, labels, and properties for Spyware, Phishing, and Brute Force.
- Updated TOWER_TYPES dictionary with new names, labels, targets, and descriptions for Encryption, Spam Filter, and MFA Gate.
- Updated all wave compositions in WAVE_DATA to use the new enemy names.
- Updated all UI text, labels, and data-tower attributes across both `index.html` and `game.html`.
- Updated landing page educational content to explain the new threat/defence pairings.

**Link to Project Objectives**

This refactor significantly strengthens the project's alignment with the brief, which specifically references phishing, social engineering, password strength, encryption, and authentication as target concepts. The game now teaches all five through gameplay:

1. **Phishing / Social Engineering** — the swarm mechanic teaches that phishing works through sheer volume, mirroring the billions of phishing emails sent daily.

2. **Confidentiality / Encryption** — Spyware tries to steal data, and the Encryption tower teaches players that encrypting data renders stolen information useless to attackers.

3. **Password Security / Authentication** — Brute Force is slow but persistent, and the MFA Gate teaches players that Multi-Factor Authentication stops password cracking by requiring a second verification.

**Next Steps**
- Will be adding educational pop-ups or tooltips between waves to explicitly name the cybersecurity concepts being demonstrated as part of the refinement process.
- Begin compiling findings for the final project report.

#### Weeks 9-10-11 Milestone: Finalise Game Features and Polish Visuals and Interactions.

##### 16-03-26

**Implement Educational Pop-Ups and Post-Wave Quiz**

Successfully integrated a comprehensive onboarding and educational assessment system. Players are now guided through the game's concepts via strategic briefings before encountering new threats, and their learning is actively tested after clearing Wave 5.
What Changed
Welcome Onboarding: Added a startup modal that introduces the core objective, explains the HUD (Health and Start Wave buttons), and instructs the player to place defences before engaging the enemy.
Threat Intelligence Briefings: Implemented targeted pop-ups that appear before specific waves, giving the player time to read, plan, and place the correct towers:
Wave 1: Introduces Spyware and its counter, the Encryption Tower.
Wave 2: Introduces Phishing swarms and the Spam Filter Tower.
Wave 4: Introduces Brute Force attacks and the MFA Gate Tower.
Post-Wave 5 Assessment (Quiz): Created a 3-question multiple-choice quiz that automatically triggers after Wave 5 to evaluate the player's retention of the three core concepts taught in the briefings.

**Changes Made**

- Built the HTML and CSS for reusable pop-up overlays (#infoPopup and #quizPopup), styled to match the cyber aesthetic using consistent typography, dividers, and no emojis.
- Created a WAVE_BRIEFINGS dictionary in main.js to store the educational lore, threat descriptions, and tower counters.
- Implemented display logic using a shown Pop-ups Set to ensure each briefing triggers only once per session.
- Programmed the game state to properly pause while modals are visible, and ensured all pop-up states cleanly reset when the player clicks "Restart Game".
- Wrote the JavaScript logic for the quiz to capture player answers, calculate the score, display immediate visual feedback, and store the result in a variable for evaluation tracking.

**Link to Project Objectives**

This implementation directly fulfils two of the most critical requirements in the project brief:

 - **Teaching Non-Experts**: By pausing the game and explicitly explaining the threats and their countermeasures before the wave begins, the game removes frustrating guesswork. Players learn exactly why an MFA Gate stops a Brute Force attack, satisfying the goal of teaching practical security behaviours.

 - **Evaluating Educational Effectiveness**: The brief specifically requests an evaluation technique to assess effectiveness. The Post-Wave 5 Quiz acts as a built-in metric to prove whether the player actually read and understood the cybersecurity concepts presented to them.

**Next Steps**
Conduct final play testing to ensure wave pacing and difficulty feel balanced alongside the new tutorial interruptions.
Begin writing the final documentation and report, detailing the design rationale behind using a Tower Defence metaphor to teach human-centric cybersecurity.

##### 02-04-26

**Implement Dynamic Quizzes, Victory State, and Game Rebalancing**

Significantly overhauled the educational assessment and overall game flow. Instead of backloading the evaluation to a single post-game quiz, the assessment is now dynamically integrated throughout the session. Additionally, the game has transitioned from an endless mode to a structured 6-wave campaign with a definitive victory state to better evaluate the player's overall performance.

**What Changed**

- **Dynamic Wave Quizzes:** Removed the single static post-Wave 5 quiz. Quizzes are now dynamically generated and appear immediately after specific threat briefings (Waves 1, 2, 4, and 6) to test immediate retention of the material.
- **Victory Screen & Grading:** The game now officially ends after Wave 6. Added a final Victory overlay that tallies the player's cumulative quiz score (e.g., 7/8) and provides custom feedback based on their cybersecurity awareness percentage.
- **Expanded Educational Content:** 
  - Split the initial onboarding into two sequential pop-ups to prevent text fatigue.
  - Added a Wave 3 briefing to teach players the mechanics of Upgrading and Selling towers.
  - Added a Wave 6 briefing introducing the core security concept of "Defence in Depth" before the final wave.
- **Visual Clarity & Balancing:** Changed the colour coding of the Brute Force enemy and MFA Gate tower from orange to purple for further changes (sprites). Slightly increased Phishing enemy health and introduced a compounding 10% enemy HP scaling modifier starting at Wave 4.

**Changes Made**

- Deleted the static HTML quiz block and replaced it with a JavaScript-driven dynamic injection system (`WAVE_QUIZZES` object and `showWaveQuiz()` function).
- Removed the endless mode scaling fallback and hardcoded the game to cap at 6 waves.
- Built the DOM elements and logic for `#victoryOverlay` and `triggerVictory()`, ensuring it freezes the game state and prevents further tower placements upon completion.
- Updated the `shownPopups` Set logic to handle back-to-back chaining of Briefings directly into Quizzes before returning control to the player.
- Created a persistent `totalQuizScore` variable that tracks correct answers across the entire session and cleanly resets via the `restartGame()` function.

**Link to Project Objectives**

This update significantly strengthens the project's educational effectiveness:

 - **Continuous Assessment:** By moving the quiz questions to immediately follow the relevant briefings, the game now acts as a continuous learning loop ("Read -> Test -> Play") rather than a delayed test. This yields a much more accurate evaluation of the player's immediate knowledge retention.

 - **Measurable Outcomes:** Cap-stoning the game with a 6-wave limit and a Graded Victory Screen gives the player a definitive sense of accomplishment. It directly fulfils the requirement to provide clear, quantifiable metrics on how well the game imparted its cybersecurity lessons to the user.

**Next Steps**

Replace the current basic geometric canvas shapes (squares and circles) with actual 2D sprites for towers, enemies, and projectiles to significantly improve the visual fidelity, polish, and overall game feel. Ensure the new sprites maintain the distinct colour coding established for the different threat/defence types.

##### 04-04-26

**Implement 2D Sprites for Towers, Enemies, and Projectiles**

Successfully completed a major visual overhaul of the game. The prototype’s basic geometric canvas shapes (squares and circles) have been entirely replaced with custom 2D image sprites (transparent PNGs). This transition significantly elevates the visual polish, making the game feel much more immersive and professional while maintaining the established colour-coded learning mechanics.

**What Changed**
- **Visual Overhaul:** Enemies, towers, and projectiles now use dedicated 2D sprite art instead of plain coloured blocks. 
- **Dynamic Tower Scaling:** Towers now visually reflect their power. Implemented custom sizing logic so specific upgrades appear larger on the map (e.g., Level 3 Spam Filter scales to 200px, Level 2 Encryption scales to 165px).
- **Projectile Physics:** Projectiles now rotate to face their target mid-flight and utilize a screen blend mode to strip dark backgrounds and look like glowing energy blasts.
- **UI Layering:** Ensured that all dynamic UI elements—such as enemy health bars, identification labels, tower level stars, and attack range rings—render cleanly on top of the new sprite graphics.

**Changes Made**
- Implemented an image pre-loading system in `main.js` (`enemySprites`, `towerSprites`, `projectileSprites`) to ensure all assets are fully loaded into memory before the `animate()` loop begins, preventing visual pop-in.
- Updated the `draw()` methods inside the `Tower`, `Enemy`, and `Projectile` classes, replacing `c.fillRect()` and `c.arc()` with `c.drawImage()`.
- Replaced the single `const` size variable in the Tower drawing method with a dynamic `let` statement and `if/else if` blocks to handle the custom scaling sizes for upgraded towers.
- Added canvas translation (`c.translate()`) and rotation (`c.rotate()`) logic to the projectiles using `Math.atan2()` so they accurately point toward moving enemies.

**Link to Project Objectives**

This implementation directly supports the project's goal of creating an engaging and accessible educational tool:

 - **Engagement and Retention:** Gamification relies heavily on game feel. Replacing prototype shapes with high-quality 2D sprites makes the tool feel like a "real" game rather than a dry academic test, keeping non-expert players engaged for longer.
 - **Visual Reinforcement of Concepts:** The new sprites strictly adhere to the established colour coding (Red for Spyware/Encryption, Yellow for Phishing/Spam Filter, Purple for Brute Force/MFA Gate). This visual consistency helps players intuitively memorize which defence counters which threat, directly aiding the educational learning loop.

**Next Steps**
- Conduct a final round of QA play testing to ensure hit boxes, sprite scaling, and dynamic quizzes trigger flawlessly across all 6 waves.
- Begin drafting the final project report, detailing the design rationale, the evaluation metrics (quiz scores), and how the Tower Defence genre was successfully adapted to teach human-centric cybersecurity.

##### 06-04-26

**Final Visual Polish: UI Sprites, Dynamic Glows, and Quiz Redesign**

Completed the final phase of visual refinement to ensure the game feels cohesive, professional, and fully gamified. The focus was on overhauling the user interface to match the cyberpunk aesthetic established by the new gameplay sprites, ensuring a seamless experience between the landing page and the game canvas.

**What Changed**
- **Placement Tile Sprites:** Completely removed the primitive dashed squares used for tower placement. Replaced them with a custom 2D UI sprite (`placement_tile.png`).
- **Dynamic Hover Glow:** Replaced the clunky, solid blue highlight box that appeared when hovering over a placement spot. The game now uses the Canvas API's `shadowBlur` and `shadowColor` properties to apply a dynamic, glowing blue aura that perfectly traces the outline of the transparent PNG sprite.
- **Quiz UI Overhaul:** Redesigned the Post-Wave Quiz from a static pop-up into a dynamic, animated side-by-side flex layout. The quiz now features a dark transparent background, `#208cff` blue borders, and layered inner/outer box shadows to match the overarching cyber theme. When submitted, the quiz elegantly slides the results panel in next to the locked questions.
- **Consistency Updates:** Updated the CSS on the main landing page so the Brute Force and MFA Gate educational cards use the exact purple hex codes (`#A64DFF` and `#5A0099`) as their in-game sprites. Updated the in-game tutorial text to instruct players to click "placement tiles" instead of "dashed squares".

**Changes Made**
- Added a `uiSprites` object to `main.js` to pre-load the new placement tile asset.
- Rewrote the `PlacementSpot.draw()` method to utilise `c.drawImage()` and canvas shadow rendering instead of `c.strokeRect()`.
- Replaced the inline HTML injection in `showWaveQuiz()` to utilize a CSS Flexbox structure, adding smooth `transition` properties for the result card animation.
- Updated `index.html` (landing page) CSS classes (`.card.bruteforce` and `.card.mfagate`) to sync the colour palette across the entire application.

**Link to Project Objectives**

This final polish directly addresses the project's requirement for **usability and engagement**:

 - **Professional Gamification:** The transition from primitive UI elements to fully themed, glowing sprites and animated modals bridges the gap between an "academic prototype" and a "real game." A highly polished UI reduces friction, keeps players immersed, and makes the learning process feel rewarding.
 - **Visual Consistency:** Ensuring that the colour-coding (Red, Yellow, Purple) is perfectly synced between the landing page's educational cards, the in-game tutorial pop-ups, and the actual game sprites reinforces the core learning loop. The player is consistently trained to associate specific threat colours with their correct countermeasures without cognitive dissonance.

**Next Steps**
- Transition fully to writing the final project report.

##### 07-04-26

**Content Reframing: Personal Computer Narrative and README Overhaul**

Addressed a core contextual misalignment identified during review: the game's written content consistently framed the player as defending a corporate server on a network, which conflicts with the project's human-centric learning objectives. The target audience is everyday users, not IT professionals. All player-facing text has been updated to reflect a personal device context, making the educational content more relatable and immediately applicable.

**What Changed**
- **Narrative Reframing:** Updated all player-facing language across `main.js`, `game.html`, and `index.html` to replace server/network framing with personal computer/personal data framing. This affects the intro popup, wave briefings, the landing page mission briefing, how-to-play steps, and the victory/game-over overlays.
- **Quiz Distractor Fixes:** Five quiz answer distractors were inadvertently teaching network-level concepts (e.g. "network bandwidth", "network connections") as wrong answers — which still exposes players to terminology outside the scope of the game. All five have been replaced with device-level alternatives that are meaningfully wrong without introducing unintended concepts.
- **Wave 3 Hint:** Added a contextual tip to the Wave 3 tower management briefing advising players to prioritise upgrading their Spam Filter ahead of the incoming Phishing swarm. Addresses observed player confusion at this point in the campaign.
- **README Rewrite:** Replaced the original README with a shorter, more professionally written document. Restructured content into clear sections using tables for the educational design and technology stack. Removed informal tone and redundant commentary while retaining necessary academic framing for FYP submission context.

**Changes Made**
- Edited intro popup body text in `main.js`: server → personal computer, fixed path → personal data, 5 hearts → 5 security layers.
- Edited Wave 3 briefing in `main.js`: added Spam Filter upgrade hint, updated closing line to reference personal devices.
- Edited Wave 6 briefing in `main.js`: "Defend the server" → "Defend your computer".
- Replaced five quiz distractors in `main.js` across Wave 1, 2, and 4 question sets.
- Updated mission briefing, how-to-play step 4, and footer CTA in `index.html`.
- Updated victory overlay ("Computer Secured!") and game-over overlay ("Computer Compromised") in `game.html`.
- Rewrote `README.md`: condensed to essential sections, introduced educational design table, removed emoji headers and bullet-heavy formatting.

**Link to Project Objectives**

This change directly addresses the project's requirement for **audience-appropriate design and educational validity**:

- **Contextual Relevance:** Learning research consistently shows that material is retained more effectively when learners can relate it to their own lived experience. Framing threats as targeting "your personal data" rather than "a server" places the player in a context they recognise, increasing both engagement and the perceived applicability of the concepts taught.
- **Assessment Integrity:** Quiz distractors that introduce out-of-scope terminology undermine the validity of the knowledge assessment. The corrected distractors ensure the quiz tests only what the game has explicitly taught, maintaining alignment between the learning objectives and the evaluation instrument.

**Next Steps**
- Continue writing the final project report.