// CANVAS
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight * 0.8;

// GAME VARIABLES
let keys = {}, player, enemies=[], projectiles=[], particles=[], score=0, hp=100, timer=0, fps=0, lastFrame=Date.now();
let gameInterval, enemyInterval, timerInterval, gameRunning=false, darkMode=false;

// PARTICLE BACKGROUND
for(let i=0;i<80;i++){
    particles.push({x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:Math.random()*3+1, dx:(Math.random()-0.5)*0.5, dy:(Math.random()-0.5)*0.5});
}
function drawParticles(){
    ctx.fillStyle='rgba(0,255,255,0.2)';
    particles.forEach(p=>{
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
        p.x+=p.dx; p.y+=p.dy;
        if(p.x>canvas.width)p.x=0;
        if(p.x<0)p.x=canvas.width;
        if(p.y>canvas.height)p.y=0;
        if(p.y<0)p.y=canvas.height;
    });
}

// CLASSES
class GameObject{
    constructor(x,y,w,h){ this.x=x; this.y=y; this.width=w; this.height=h; }
    draw(){ ctx.fillStyle='#0ff'; ctx.fillRect(this.x,this.y,this.width,this.height); }
    update(){}
    collidesWith(obj){ return this.x < obj.x+obj.width && this.x+this.width>obj.x && this.y<obj.y+obj.height && this.y+this.height>obj.y; }
}

class Player extends GameObject{
    constructor(x,y){ super(x,y,50,50); this.speed=6; this.color='#0ff'; }
    draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.width,this.height); }
    update(){
        if(keys['ArrowUp']||keys['w']) this.y-=this.speed;
        if(keys['ArrowDown']||keys['s']) this.y+=this.speed;
        if(keys['ArrowLeft']||keys['a']) this.x-=this.speed;
        if(keys['ArrowRight']||keys['d']) this.x+=this.speed;
        this.x=Math.max(0,Math.min(canvas.width-this.width,this.x));
        this.y=Math.max(0,Math.min(canvas.height-this.height,this.y));
        this.draw();
    }
}

class Enemy extends GameObject{
    constructor(x,y,speed=2){ super(x,y,40,40); this.speed=speed; this.color='#f00'; }
    draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.width,this.height); }
    update(){ this.y+=this.speed; if(this.y>canvas.height)this.y=-50; this.draw(); }
}

class EnemyBoss extends Enemy{
    constructor(x,y){ super(x,y,1.5); this.width=80; this.height=80; this.color='orange'; }
}

class Projectile extends GameObject{
    constructor(x,y,speed=7){ super(x,y,10,10); this.speed=speed; this.color='#0ff'; }
    draw(){ ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.width,this.height); }
    update(){ this.y-=this.speed; this.draw(); }
}

// GAME FUNCTIONS
function spawnEnemy(){ 
    const x=Math.random()*(canvas.width-40); 
    enemies.push(Math.random()>0.9?new EnemyBoss(x,-80):new Enemy(x,-40)); 
}
function flashScreen(){ canvas.classList.add('flash'); setTimeout(()=>canvas.classList.remove('flash'),100); }
function shoot(){ projectiles.push(new Projectile(player.x+player.width/2-5,player.y)); }

function gameLoop(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawParticles();
    const now=Date.now(); fps=Math.round(1000/(now-lastFrame)); lastFrame=now;
    document.getElementById('fps').textContent=`FPS: ${fps}`;
    player.update();
    enemies.forEach((enemy,i)=>{
        enemy.update();
        if(enemy.collidesWith(player)){ hp-=10; enemies.splice(i,1); flashScreen(); if(hp<=0) endGame(); }
    });
    projectiles.forEach((proj,i)=>{
        proj.update();
        enemies.forEach((enemy,j)=>{ if(proj.collidesWith(enemy)){ enemies.splice(j,1); projectiles.splice(i,1); score+=10; }});
        if(proj.y<0) projectiles.splice(i,1);
    });
    document.getElementById('score').textContent=`Scor: ${score}`;
    document.getElementById('hp').textContent=hp;
    document.getElementById('timer').textContent=`Timp: ${timer}s`;
    if(gameRunning) requestAnimationFrame(gameLoop);
}

// EVENTS
window.addEventListener('keydown',e=>{ keys[e.key]=true; if(e.key===' ')shoot(); if(e.key.toLowerCase()==='p') pauseGame(); });
window.addEventListener('keyup',e=>{ keys[e.key]=false; });
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('instructionsBtn').addEventListener('click',()=>{ 
    const instr=document.getElementById('instructions');
    instr.style.display=(instr.style.display==='none'?'block':'none'); 
});
document.getElementById('darkModeBtn').addEventListener('click', toggleDarkMode);

// GAME CONTROL
function startGame(){
    player=new Player(canvas.width/2-25,canvas.height-100);
    gameRunning=true; timer=0; score=0; hp=100; enemies=[]; projectiles=[];
    document.getElementById('menu').style.display='none';
    document.getElementById('restartBtn').style.display='inline-block';
    timerInterval=setInterval(()=>timer++,1000);
    enemyInterval=setInterval(spawnEnemy,1500);
    requestAnimationFrame(gameLoop);
}
function restartGame(){
    clearInterval(timerInterval);
    clearInterval(enemyInterval);
    startGame();
}
function endGame(){
    gameRunning=false;
    clearInterval(timerInterval);
    clearInterval(enemyInterval);
    localStorage.setItem('lastScore',score);
    alert(`Game Over! Scor: ${score}`);
}
function pauseGame(){ gameRunning=!gameRunning; if(gameRunning) requestAnimationFrame(gameLoop); }
function toggleDarkMode(){
    darkMode=!darkMode;
    if(darkMode){
        canvas.style.background='#000';
        document.body.style.background='#111';
        document.body.style.color='#0ff';
    } else{
        canvas.style.background='linear-gradient(to bottom, #000000, #111111)';
        document.body.style.background='linear-gradient(45deg, #0f0f0f, #1a1a1a)';
        document.body.style.color='#0ff';
    }
}

// RESIZE
window.addEventListener('resize',()=>{
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight*0.8;
});