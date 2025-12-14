const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
let frames = 0;
const gravity = 0.55;
const flapPower = -10;
const pipeWidth = 60;
const gapSize = 150;
const pipeInterval = 110; // frames

const bird = { x: 80, y: H / 2, vy: 0, r: 16 };
let pipes = [];
let score = 0;
let best = 0;
let state = 'start'; // 'start' | 'playing' | 'over'

function reset(){
  frames = 0;
  pipes = [];
  bird.y = H / 2;
  bird.vy = 0;
  score = 0;
  state = 'start';
  updateOverlay();
}

function spawnPipe(){
  const margin = 40;
  const top = Math.floor(Math.random() * (H - gapSize - margin * 2)) + margin;
  pipes.push({ x: W, top, passed: false });
}

function update(){
  frames++;
  if(state === 'playing'){
    bird.vy += gravity;
    bird.y += bird.vy;

    if(frames % pipeInterval === 0) spawnPipe();

    pipes.forEach(p => p.x -= 2.6);

    // score and remove
    pipes.forEach(p => {
      if(!p.passed && p.x + pipeWidth < bird.x){
        p.passed = true;
        score++;
      }
    });
    pipes = pipes.filter(p => p.x + pipeWidth > -50);

    // collisions
    if(bird.y + bird.r > H - 20) state = 'over';
    if(bird.y - bird.r < 0) state = 'over';

    pipes.forEach(p =>{
      if(bird.x + bird.r > p.x && bird.x - bird.r < p.x + pipeWidth){
        if(bird.y - bird.r < p.top || bird.y + bird.r > p.top + gapSize) state = 'over';
      }
    });

    if(state === 'over'){
      best = Math.max(best, score);
      updateOverlay();
    }

  } else {
    // idle bob
    bird.y += Math.sin(frames / 10) * 0.6;
  }
}

function draw(){
  // background
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#70c5ce');
  g.addColorStop(1,'#2ec4b6');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  // pipes
  ctx.fillStyle = '#0f9d58';
  pipes.forEach(p =>{
    ctx.fillRect(p.x, 0, pipeWidth, p.top);
    ctx.fillRect(p.x, p.top + gapSize, pipeWidth, H - p.top - gapSize - 20);
  });

  // ground
  ctx.fillStyle = '#ded895';
  ctx.fillRect(0,H-20,W,20);

  // bird
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(Math.min(Math.max(bird.vy / 10, -0.8), 0.8));
  // body
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.arc(0,0,bird.r,0,Math.PI*2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(6,-4,4,0,Math.PI*2);
  ctx.fill();
  ctx.restore();

  // UI
  document.getElementById('score').textContent = score;
}

function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}

function updateOverlay(){
  const o = document.getElementById('overlay');
  if(state === 'start'){
    o.innerHTML = `<div><h1>Flappy Bird</h1><p>Click or press Space to start and flap</p></div>`;
    o.style.pointerEvents = 'none';
  } else if(state === 'over'){
    o.innerHTML = `<div><h1>Game Over</h1><p>Score: ${score} — Best: ${best}</p><p>Click or press Space to restart</p></div>`;
    o.style.pointerEvents = 'none';
  } else {
    o.innerHTML = '';
  }
}

function flap(){
  if(state === 'start'){
    state = 'playing';
    bird.vy = flapPower;
    updateOverlay();
    return;
  }
  if(state === 'playing'){
    bird.vy = flapPower;
    return;
  }
  if(state === 'over'){
    reset();
    state = 'playing';
    bird.vy = flapPower;
    updateOverlay();
    return;
  }
}

window.addEventListener('keydown', e => {
  if(e.code === 'Space'){
    e.preventDefault();
    flap();
  }
});
canvas.addEventListener('click', flap);
document.addEventListener('touchstart', e => { e.preventDefault(); flap(); }, {passive:false});

reset();
loop();
