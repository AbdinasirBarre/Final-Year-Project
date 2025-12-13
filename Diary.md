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