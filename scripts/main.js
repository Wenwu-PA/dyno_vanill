const gameRect = document.querySelector('.game-rect');
const hero = document.querySelector('.hero');

const points = document.querySelector('#points');
const gameOver = document.querySelector('.game-over');
const result = document.querySelector('#result');
let score = 0;

// Настройки прыжка
const topPeak = 100;   
const bottomFloor = 262;
let currentTop = bottomFloor;
let velocity = 0;        
let isJumping = false;
const jumpImpulse = -550;
const gravity = 1200;

// Настройки препятствий
const gameSpeed = 265; 
let obstacles = [];
let lastTime = performance.now();

const obstacleTypes = [
  { className: 'small-rock', width: 25 },
  { className: 'rock', width: 40 },
  { className: 'large-rock', width: 30 }
];

function getRandomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

let spawnTimer = 0;
let nextSpawnTime = getRandomFloat(0.5, 1.5);

function spawnObstacle() {
  const randomIndex = Math.floor(Math.random() * obstacleTypes.length);
  const type = obstacleTypes[randomIndex];

  const el = document.createElement('div');
  el.classList.add('obstacle', type.className);
  
  const startX = gameRect.clientWidth;
  el.style.left = `${startX}px`;
  gameRect.appendChild(el);

  obstacles.push({
    element: el,
    x: startX,
    width: type.width,
    height: el.offsetHeight,
    passed: false
  });
}

function gameLoop(currentTime) {
  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  if (isJumping) {
    currentTop += velocity * deltaTime;
    velocity += gravity * deltaTime;

    if (currentTop <= topPeak) {
      currentTop = topPeak;
      if (velocity < 0) velocity = 0; 
    }

    if (currentTop >= bottomFloor) {
      currentTop = bottomFloor;
      velocity = 0;
      isJumping = false;
    }

    hero.style.top = `${currentTop}px`;
  }

  spawnTimer += deltaTime;
  if (spawnTimer >= nextSpawnTime) {
    spawnObstacle();
    spawnTimer = 0;
    nextSpawnTime = getRandomFloat(1.8, 4.0); 
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= gameSpeed * deltaTime;
    obs.element.style.left = `${obs.x}px`;

    // Небольшие отступы учитывают прозрачные края спрайта.
    const right = obs.x + obs.width;
    if (obs.x < 120 && right > 72 && bottomFloor - currentTop < obs.height - 4) {
      result.textContent = score;
      gameOver.hidden = false;
      gameRect.classList.add('paused');
      return;
    }

    if (!obs.passed && right < hero.offsetLeft) {
      obs.passed = true;
      score++;
      points.textContent = score;
    }

    if (right < 0) {
      obs.element.remove();
      obstacles.splice(i, 1);
    }
  }

  requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (event) => {
  if (gameOver.hidden && event.code === 'Space' && !event.repeat && !isJumping) {
    event.preventDefault();
    isJumping = true;
    velocity = jumpImpulse;
  }
});

document.addEventListener('keyup', (event) => {
  if (event.code === 'Space' && velocity < 0) {
    velocity *= 0.4;
  }
});

requestAnimationFrame(gameLoop);

document.querySelector('.game-over button').addEventListener('click', () => {
  for (const obs of obstacles) obs.element.remove();
  obstacles = [];
  score = 0;
  points.textContent = score;
  currentTop = bottomFloor;
  hero.style.top = currentTop + 'px';
  isJumping = false;
  velocity = 0;
  spawnTimer = 0;
  nextSpawnTime = getRandomFloat(0.5, 1.5);
  gameOver.hidden = true;
  gameRect.classList.remove('paused');
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
});
