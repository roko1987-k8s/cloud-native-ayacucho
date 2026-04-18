const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const levelElement = document.getElementById('level');
const gameOverScreen = document.getElementById('gameOver');
const startScreen = document.getElementById('startScreen');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const startBtn = document.getElementById('startBtn');

const TILE_SIZE = 25;
const COLS = 30;
const ROWS = 20;

let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let level = 1;
let gameLoop = null;
let speed = 100;
let particles = [];

highScoreElement.textContent = highScore;

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 8;
        this.speedY = (Math.random() - 0.5) * 8;
        this.life = 1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.02;
        this.size *= 0.98;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function initGame() {
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    level = 1;
    speed = 100;
    particles = [];
    scoreElement.textContent = score;
    levelElement.textContent = level;
    spawnFood();
}

function spawnFood() {
    do {
        food = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS)
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * TILE_SIZE, 0);
        ctx.lineTo(i * TILE_SIZE, canvas.height);
        ctx.stroke();
    }
    
    for (let i = 0; i <= ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * TILE_SIZE);
        ctx.lineTo(canvas.width, i * TILE_SIZE);
        ctx.stroke();
    }
}

function drawSnake() {
    snake.forEach((segment, index) => {
        const x = segment.x * TILE_SIZE;
        const y = segment.y * TILE_SIZE;
        
        // Gradiente de color: cabeza cian, cola azul oscuro
        const intensity = 1 - (index / snake.length) * 0.7;
        const r = 0;
        const g = Math.floor(245 * intensity);
        const b = Math.floor(255 * intensity);
        const color = `rgb(${r}, ${g}, ${b})`;
        
        // Glow effect
        ctx.shadowBlur = index === 0 ? 20 : 10;
        ctx.shadowColor = color;
        
        // Cuerpo redondeado
        ctx.fillStyle = color;
        roundRect(ctx, x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2, 8);
        ctx.fill();
        
        // Ojos en la cabeza
        if (index === 0) {
            ctx.fillStyle = '#000';
            ctx.shadowBlur = 0;
            const eyeSize = 4;
            const offset = 6;
            
            if (direction.x === 1) { // Derecha
                ctx.beginPath(); ctx.arc(x + 18, y + 8, eyeSize, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(x + 18, y + 17, eyeSize, 0, Math.PI*2); ctx.fill();
            } else if (direction.x === -1) { // Izquierda
                ctx.beginPath(); ctx.arc(x + 7, y + 8, eyeSize, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(x + 7, y + 17, eyeSize, 0, Math.PI*2); ctx.fill();
            } else if (direction.y === -1) { // Arriba
                ctx.beginPath(); ctx.arc(x + 8, y + 7, eyeSize, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(x + 17, y + 7, eyeSize, 0, Math.PI*2); ctx.fill();
            } else { // Abajo
                ctx.beginPath(); ctx.arc(x + 8, y + 18, eyeSize, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(x + 17, y + 18, eyeSize, 0, Math.PI*2); ctx.fill();
            }
        }
    });
    ctx.shadowBlur = 0;
}

function drawFood() {
    const x = food.x * TILE_SIZE + TILE_SIZE / 2;
    const y = food.y * TILE_SIZE + TILE_SIZE / 2;
    
    // Pulso animado
    const pulse = Math.sin(Date.now() / 200) * 3;
    
    // Glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff006e';
    
    // Manzana/Comida
    ctx.fillStyle = '#ff006e';
    ctx.beginPath();
    ctx.arc(x, y, (TILE_SIZE / 2 - 4) + pulse, 0, Math.PI * 2);
    ctx.fill();
    
    // Brillo interior
    ctx.fillStyle = '#ff4d9e';
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function update() {
    // Actualizar dirección
    direction = { ...nextDirection };
    
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    
    // Colisión con paredes
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        gameOver();
        return;
    }
    
    // Colisión con sí misma
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    snake.unshift(head);
    
    // Comer comida
    if (head.x === food.x && head.y === food.y) {
        score += 10 * level;
        scoreElement.textContent = score;
        
        // Efecto de partículas
        createExplosion(
            food.x * TILE_SIZE + TILE_SIZE/2, 
            food.y * TILE_SIZE + TILE_SIZE/2, 
            '#ff006e'
        );
        
        // Subir de nivel cada 50 puntos
        if (score % 50 === 0) {
            level++;
            levelElement.textContent = level;
            speed = Math.max(50, speed - 10);
            clearInterval(gameLoop);
            gameLoop = setInterval(gameStep, speed);
        }
        
        spawnFood();
    } else {
        snake.pop();
    }
}

function draw() {
    // Fondo con gradiente sutil
    const gradient = ctx.createRadialGradient(
        canvas.width/2, canvas.height/2, 0,
        canvas.width/2, canvas.height/2, canvas.width
    );
    gradient.addColorStop(0, '#0a0a0a');
    gradient.addColorStop(1, '#1a1a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawGrid();
    drawFood();
    drawSnake();
    
    // Partículas
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
}

function gameStep() {
    update();
    draw();
}

function gameOver() {
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    initGame();
    gameLoop = setInterval(gameStep, speed);
}

// Controles
document.addEventListener('keydown', (e) => {
    if (!gameLoop) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
            if (gameOverScreen.classList.contains('hidden') === false) {
                startGame();
            }
            break;
    }
});

// Botones
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Dibujo inicial
const bgGradient = ctx.createRadialGradient(
    canvas.width/2, canvas.height/2, 0,
    canvas.width/2, canvas.height/2, canvas.width
);
bgGradient.addColorStop(0, '#0a0a0a');
bgGradient.addColorStop(1, '#1a1a2e');
ctx.fillStyle = bgGradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);
drawGrid();
