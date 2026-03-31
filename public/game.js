// Name: Esmatullah Nickzad
// Student ID: 924713254
// GitHub: https://github.com/Nickzad143

const canvas = document.getElementById("game"); // declare variable and initialize it by getting the canvas element from HTML
const ctx = canvas.getContext("2d"); // declare variable and initialize 2D drawing context for the canvas

// IMAGES
const bgImg = new Image();    // creating background image object
bgImg.src = "images/bg.jpg"; // set background image source

const playerImg = new Image();  // creating player image object
playerImg.src = "images/player.png"; // set player image source
// Enemy images
const enemyImg = new Image();    enemyImg.src = "images/enemy.png";   // normal
const enemy1Img = new Image();   enemy1Img.src = "images/enemy1.png"; // tank (more hp)
const enemy2Img = new Image();   enemy2Img.src = "images/enemy2.png"; // spinner + shooter
const enemy3Img = new Image();   enemy3Img.src = "images/enemy3.png"; // fast enemy

// Bullet images (player)
const bulletImg1 = new Image(); bulletImg1.src = "images/bullet.png";  // level 1 bullet
const bulletImg2 = new Image(); bulletImg2.src = "images/bullet1.png"; // level 2 bullet
const bulletImg3 = new Image(); bulletImg3.src = "images/bullet2.png"; // level 3 bullet
const bulletImg4 = new Image(); bulletImg4.src = "images/bullet3.png"; // level 4 bullet

// SOUNDS
const shootSound = new Audio("sounds/shoot.mp3"); // creating shooting sound
shootSound.volume = 0.35; // set the sound loudness to 35%

const explosionSound = new Audio("sounds/explosion.mp3"); // creating explosion sound 
explosionSound.volume = 0.5;  // set volume to 50%

// GAME STATE
let state = "START"; // store current game state ( start, playing, game over)
const keys = {}; // store pressed keys from keyboard

// PLAYER : here I am creating my player object with position, size, and speed
const player = {             
  x: canvas.width / 2 - 30,   // set player starting x(center horizontally) 
  y: canvas.height - 80,     //set player starting y (near bottom) 
  w: 60,      // player width
  h: 30,      // player hight
  speed: 6    // player movement speed
};

// player bullets ( store bullets and shooting settings)
const bullets = [];       // array to store all player bullets
const bulletSpeed = 10;   // speed of bullets moving upward
let canShoot = true;      // control when playe ris allowed to shoot

// bullet upgrade level(controls bumber/power of bullets)
let bulletLevel = 1; // starting level 1 bullet

// enemies + score + difficulty (1-30)
let score = 0;      // store player score
const enemies = []; // array to store all enemies
let enemySpawnTimer = 0; // timer to control enemy spawing

let gameLevel = 1;        // current dificulty level
let enemySpawnEvery = 70; // how often enemies spawn(lower = faster)
let enemySpeed = 1.2;     // speed of enemies moving down

// enemy bullet(store bullets shot by enemies)
const enemyShots = [];  // array to store enemy bullets
const enemyShotSpeed = 4.0; // speed of enemy bullets

// HELPERS
function stopAllSounds() {  // stop and reset all game sounds
  shootSound.pause();       // stop shooting sound
  shootSound.currentTime = 0; //reset shooting sound to restart
  explosionSound.pause();     // stop explosion sound
  explosionSound.currentTime = 0; // reset explosion sound to start
}

function hit(a, b) { // checks collision between two objects by comparing their positions and sizes
  return (
    a.x < b.x + b.w && // left of a is before right of b
    a.x + a.w > b.x && // right of a is after left of b
    a.y < b.y + b.h && // top of a is above bottom of b
    a.y + a.h > b.y   // bottom of a is bellow top of b
  );
}

// // function that sets bullet level based on score (higher score gives more bullets)
function updateBulletLevel() { // update bullet level based on score
  if (score >= 30) bulletLevel = 4;
  else if (score >= 20) bulletLevel = 3;
  else if (score >= 10) bulletLevel = 2;
  else bulletLevel = 1;
}

// Difficulty scaling (1..30)
function updateGameLevel() {  // update game difficulty based on score
  gameLevel = Math.min(30, Math.floor(score / 10) + 1); // increase level with score max 30

  //this controls difficulty ONLY (spawn rate + base speed)
  enemySpeed = 1.2 + (gameLevel - 1) * 0.06; //enemies move faster as level increease
  enemySpawnEvery = Math.max(18, 70 - (gameLevel - 1) * 2); // enemies spawn faster as level increase
}

function resetGame() { // reset all game values to start again
  stopAllSounds(); // stopp all sounds

  player.x = canvas.width / 2 - player.w / 2; // reset player to center
  player.y = canvas.height - 80;          // reset player to bottom

  bullets.length = 0;   // clear all player bullets
  enemies.length = 0;   // clear all enemies
  enemyShots.length = 0;  // clear all enemy bullets

  score = 0;    // reset score
  bulletLevel = 1;  // reset bullet level

  enemySpawnTimer = 0;  // reset spawn timer
  updateGameLevel();  // reset difficulty level

  canShoot = true;    // allow shooting gain
}
// plays shooting sound by resetting and playing it
function playShoot() { // play shooting sound
  shootSound.currentTime = 0; // reset sound to start
  shootSound.play(); // play shooting sound
}
// plays explosion sound by resetting and playing it
function playExplosion() {  // play explosoin sound
  explosionSound.currentTime = 0; // reset sound to start
  explosionSound.play(); //play explosion sound
}

// Draws an image rotated around its center at (x, y) with given width, height, and angle
function drawRotated(img, x, y, w, h, angle) { 
  ctx.save(); // Save current canvas state
  ctx.translate(x + w / 2, y + h / 2); // Move origin to center of image
  ctx.rotate(angle); // Rotate canvas by given angle
  ctx.drawImage(img, -w / 2, -h / 2, w, h); // Draw image centered at origin
  ctx.restore(); // Restore original canvas state
}

// SPAWN ENEMIES (4 types)
function spawnEnemy() {
  // probabilities change with difficulty More chance for spinner/shooter later
  const r = Math.random();

  // NORMAL
  if (r < 0.55) {     // normal enemy(most common, weakest)
    const w = 90, h = 70; // size of the enemy
    enemies.push({   
      type: "normal", // basic enemy type
      x: Math.random() * (canvas.width - w), // randomhorizontal position within canvass
      y: -h, // start just above the screen
      w, h, // width and height 
      hp: 1, // health (dies in one hit)
      scoreValue: 1, // points warded when destroyed
      angle: 0 // no rotation
    });
    return; // stop here so nly one enemy spawn per call
  }

  // FAST
  if (r < 0.78) { // fast enemy( smaller, moves, quicker and slightly sideways)
    const w = 70, h = 55; // smaller size than normal enemy
    enemies.push({  
      type: "fast", //  fast moving enemy
      x: Math.random() * (canvas.width - w), // random horizontal spawn position
      y: -h, 
      w, h,
      hp: 2, // mpore health than normal enemy
      scoreValue: 2, // gives more points when destroyed
      angle: 0, // no rotation
      vx: (Math.random() < 0.5 ? -1 : 1) * 1.2 // random left/right movement
    });
    return; // exit after spawning this enemy
  }

  // SPINNER + SHOOTER (rotates and fires bullets)
  if (r < 0.92) {
    const w = 110, h = 95; // larger size than fast/normal enemy
    enemies.push({ 
      type: "spinner", // enemy type: rotation and shooting behavior
      x: Math.random() * (canvas.width - w), //random horizontal spawn position
      y: -h,  // start above the screen
      w, h,
      hp: 6, // higher health (takes 6 hits)
      scoreValue: 6, // higher score reward
      angle: 0, // no rotation
      spinSpeed: 0.08, // speed of the continuous rotation
      fireTimer: 0 // timer used to control shooting intervals
    });
    return; // exit after spawning this enemy
  }

  // TANK
  const w = 140, h = 120;  // tank enemy(strongest type, very large and high durability)
  enemies.push({
    type: "tank", //heavy enemy type
    x: Math.random() * (canvas.width - w), // random horizontal spawn position
    y: -h, 
    w, h,
    hp: 10, // very high health , it takes 10 hits to get destroy
    scoreValue: 10, // also get 10 awarded score when destroyed
    angle: 0 // no rotation
  });
}
  
// INPUT
window.addEventListener("keydown", (e) => {
  keys[e.key] = true; // mark the pressed key as active (used for movement/shooting)

  if (e.key === "Enter") { // start/restart game when enter is pressed
    if (state === "START" || state === "GAMEOVER") { // only allow starting if game is at start screen or gameover screen.
      resetGame(); //reset all game variables (score, enemies, player position, etc)
      state = "PLAYING"; // change game state to begin gameplay
    }
  }

  // shoot Space key only while PLAYING
  if (state === "PLAYING" && (e.key === " " || e.code === "Space") && canShoot) {
    const bW = 18; // bullet width
    const bH = 36; // bullet height
    const gap = 18; // space between bullets
    const count = bulletLevel; // number of bullets fired (depends on level)

    const centerX = player.x + player.w / 2 - bW / 2; // find center of player to align bullets nicely
    const totalWidth = (count - 1) * gap; // total width occupied by all bullets
    const startX = centerX - totalWidth / 2; // starting x position so bullets are ccentered around player

    for (let k = 0; k < count; k++) { // creawte multiple bullts ( spread baseed on level)
      bullets.push({ 
        x: startX + k * gap, // spread bullets horizontally
        y: player.y, // start from player's Y position
        w: bW, // width
        h: bH, //height
        level: bulletLevel // store bullet level(can affect damage later)
      });
    }

    playShoot(); // play shooting sound effect
    canShoot = false; // prevent continuous shoooting (cooldown control)
  }
});

window.addEventListener("keyup", (e) => { // listen for key release event
  keys[e.key] = false; // mark the released key as no longer pressed

  if (e.key === " " || e.code === "Space") { // when space key is released, allow shooting again
    canShoot = true; // reset shooting cooldown so player can shoot again
  }
});


// UPDATE
function update() { // runs every frame to handle movement, spawning, collisions, and game logic
  if (state !== "PLAYING") return;// do nothing unless teh game is currently being played

  // check which movement keys are being pressed
  const left  = keys["ArrowLeft"]  || keys["a"] || keys["A"];
  const right = keys["ArrowRight"] || keys["d"] || keys["D"];
  const up    = keys["ArrowUp"]    || keys["w"] || keys["W"];
  const down  = keys["ArrowDown"]  || keys["s"] || keys["S"];
  // Move player based on pressed keys
  if (left)  player.x -= player.speed;
  if (right) player.x += player.speed;
  if (up)    player.y -= player.speed;
  if (down)  player.y += player.speed;

  // keep player inside canvas boundaries
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
  if (player.y < 0) player.y = 0;
  if (player.y + player.h > canvas.height) player.y = canvas.height - player.h;

  // move player bullets upwardand remove bullets that leave the screen
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bulletSpeed; // move bullet up
    if (bullets[i].y + bullets[i].h < 0) bullets.splice(i, 1); // remove if off-screen
  }

  // spawn enemies after a certain number of frames
  enemySpawnTimer++;
  if (enemySpawnTimer >= enemySpawnEvery) {
    enemySpawnTimer = 0; // reset spawn timer
    spawnEnemy(); // create a new enemy
  }

  // move enemies and apply their special behavior
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i]; // current enemy

    // normal enemy falls straight down
    if (e.type === "normal") {
      e.y += enemySpeed;
      
    } else if (e.type === "fast") { // fast enemy falls faster and drifts sideways
      e.y += enemySpeed * 1.25;
      e.x += e.vx;
     
      if (e.x < 0 || e.x + e.w > canvas.width) e.vx *= -1; // bounce back when hitting left or right edge

    } else if (e.type === "tank") { // tank enemy moves slower but follows player horizontally
      e.y += enemySpeed * 0.75; // slow falling speed
      const px = player.x + player.w / 2; // palyer center x
      const ex = e.x + e.w / 2; //  enemy center x
      if (px < ex) e.x -= 1.0; // mvoe left toward player
      else e.x += 1.0;  // move right toward player

    } else if (e.type === "spinner") { // spinner enemy rotates , follow player, and shootis 
      e.angle += e.spinSpeed; // increase rotaion angle
      e.y += enemySpeed * 0.9; // fall speed

      const px = player.x + player.w / 2; // player center x
      const ex = e.x + e.w / 2; // enemy center x 
      if (px < ex) e.x -= 0.9; // move left toward player
      else e.x += 0.9; // move right toward player

      // shoot at player every few frames (faster when higher difficulty)
      e.fireTimer++;
      const shootEvery = Math.max(50, 100 - gameLevel); // higher level = faster shooting
      if (e.fireTimer >= shootEvery) { 
        e.fireTimer = 0; // reset shooter timer

        const sx = e.x + e.w / 2 - 5; // shot start x (center 0f enemy)
        const sy = e.y + e.h / 2 - 5; // shot start y

        const tx = player.x + player.w / 2; // player target x 
        const ty = player.y + player.h / 2; // palyer target y 

        let dx = tx - sx; // horizontal distance to player
        let dy = ty - sy; // vertical distance to player
        const len = Math.hypot(dx, dy) || 1; // distance length ( avoid divide zero)
        dx /= len; // normalize x direction 
        dy /= len; // normalize y direction

        enemyShots.push({
          x: sx,
          y: sy,
          w: 10,
          h: 10,
          vx: dx * enemyShotSpeed, // horizontal shot speed 
          vy: dy * enemyShotSpeed // vertical shot speed
        });
      }
    }

    // if enemy goes off bottom, remove it (NO GAME OVER)
    if (e.y > canvas.height) {
      enemies.splice(i, 1);
      continue;
    }

    // game over only if enemy hits player
    if (hit(e, player)) {
      state = "GAMEOVER";
      stopAllSounds(); // stop all audio when game ends
      return;
    }
  }

  // move enemy bullets and check if they hit the player
  for (let i = enemyShots.length - 1; i >= 0; i--) { 
    const s = enemyShots[i]; // current enemy shot
    s.x += s.vx; // move shot horizontally
    s.y += s.vy; // move shot vertically

    // revmoe shot if it goes out of the screen
    if (s.x + s.w < 0 || s.x > canvas.width || s.y + s.h < 0 || s.y > canvas.height) {
      enemyShots.splice(i, 1);
      continue;
    }

    // end the game if an enemy shot hits the player
    if (hit(s, player)) {
      state = "GAMEOVER";
      stopAllSounds();
      return;
    }
  }

  // check of collisionss: player bullets hitting enemies (uses hp system)
  for (let i = enemies.length - 1; i >= 0; i--) {
    for (let j = bullets.length - 1; j >= 0; j--) {
      if (hit(enemies[i], bullets[j])) {  // if a bullet hits an enemy
        bullets.splice(j, 1); // remove the bullet after impact
        enemies[i].hp--; // reduce enemy health by 1

        // if enemy's health reaches 0 or below , enemy is destroyed
        if (enemies[i].hp <= 0) {
          score += enemies[i].scoreValue; // add score based on enemy type
          enemies.splice(i, 1); // remove enemy from this game

          // update game progression (difficulty + bullet upgrade)
          updateBulletLevel();
          updateGameLevel();

          playExplosion(); // play explsion sound effect
        }
        break; // stop checking other bullets for this enemy
      } 
    }
  }
}


// DRAW: renders everything on the canvass each frame
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); // clear previous frame

  // draw background image if loaded
  if (bgImg.complete) ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height); 

  if (state === "START") {  // start screen
    ctx.fillStyle = "white"; // text color
    ctx.font = "28px Arial"; // title font
    ctx.fillText("Space Shooter", 300, 200); // game title
    ctx.font = "18px Arial"; // smaller font
    ctx.fillText("Press Enter to Start", 315, 240); // instruciton text
    return; //. stop drawing rest of game
  }

  if (state === "GAMEOVER") { // game over screen
    ctx.fillStyle = "white"; // text color
    ctx.font = "28px Arial"; 
    ctx.fillText("Game Over", 330, 220); // game over message
    ctx.font = "18px Arial"; 
    ctx.fillText("Press Enter to Restart", 300, 260); // restart instruction 
    ctx.fillText(`Final Score: ${score}`, 320, 300); // show final score
    return; // stop drawing rest of game
  }

  // player: draw the player using image if loaded, otherwise simple rectangle
  if (playerImg.complete) ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
  else {
    ctx.fillStyle = "white"; // fallback: draw a white rectangle if image is not loaded
    ctx.fillRect(player.x, player.y, player.w, player.h);
  }

  // player bullets: draw each bullet with differnet image based on its level 
  for (const b of bullets) { 
    let img = bulletImg1; // select bullet image depending on level (upgrade system)
    if (b.level === 2) img = bulletImg2; 
    if (b.level === 3) img = bulletImg3;
    if (b.level === 4) img = bulletImg4;

    if (img.complete)  // draw bullet image if loaded
      ctx.drawImage(img, b.x, b.y, b.w, b.h);
    else {
      ctx.fillStyle = "yellow"; // fallback: draw yellow rectangle if imag enot loaded
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  }

  // enemy shots: draw enemy bullet as simple cyan rectanlges 
  ctx.fillStyle = "cyan";
  for (const s of enemyShots) {
    ctx.fillRect(s.x, s.y, s.w, s.h); // draw each enemy shot at its current position
  }

  // draw each enemy based on its type
  for (const e of enemies) {
    if (e.type === "normal") { // draw normal enemy image
      if (enemyImg.complete) ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h);

    } else if (e.type === "tank") {
      if (enemy1Img.complete) ctx.drawImage(enemy1Img, e.x, e.y, e.w, e.h);// draw tank enemy image

    } else if (e.type === "spinner") {
      if (enemy2Img.complete) drawRotated(enemy2Img, e.x, e.y, e.w, e.h, e.angle); // draw rotated spinner enemy

    } else if (e.type === "fast") {
      if (enemy3Img.complete) ctx.drawImage(enemy3Img, e.x, e.y, e.w, e.h); // draw fast enemy image
    }
  }

  // draw score and difficulty level on screen
  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.fillText(`Score: ${score}`, 20, 30); // show current score
  ctx.fillText(`Difficulty Level: ${gameLevel}/30`, 20, 55); // show current difficulty level
}

// game loop: keep sthe game runnign continuously
function loop() {
  update(); // update all game logic and positions
  draw(); // draw everything on the canvass
  requestAnimationFrame(loop); // ask broswer to run loop again on next frame 
}

loop() // start the game loop