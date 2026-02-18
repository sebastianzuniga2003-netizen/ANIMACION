const canvas = document.getElementById('animationCanvas');
const ctx = canvas.getContext('2d');
const playBtn = document.getElementById('playBtn');
const resetBtn = document.getElementById('resetBtn');
const timerDisplay = document.getElementById('timer');
const sceneText = document.getElementById('sceneText');

// Set canvas resolution
const width = 1920;
const height = 1080;
canvas.width = width;
canvas.height = height;

let isPlaying = false;
let startTime = 0;
let currentTime = 0;
let lastTimestamp = 0;
const DURATION = 40000; // 40 seconds in ms

const COLORS = {
    bg_start: { r: 30, g: 41, b: 59 }, // Slate 800
    bg_end: { r: 52, g: 211, b: 153 },   // Emerald 400
    character: '#fef3c7',
    dirt: '#451a03',
    flower: '#f43f5e',
    leaf: '#10b981'
};

const scenes = [
    { start: 0, end: 5000, text: "A veces el mundo se siente gris y desordenado..." },
    { start: 5000, end: 15000, text: "Pero la responsabilidad comienza con una pequeña acción." },
    { start: 15000, end: 25000, text: "Cuidar de lo que importa requiere constancia." },
    { start: 25000, end: 35000, text: "Y lo que siembras hoy, dará sus frutos mañana." },
    { start: 35000, end: 40000, text: "Ser responsable es transformar tu mundo. Fin." }
];

function drawBackground() {
    const progress = Math.min(currentTime / DURATION, 1);
    const r = Math.floor(COLORS.bg_start.r + (COLORS.bg_end.r - COLORS.bg_start.r) * progress);
    const g = Math.floor(COLORS.bg_start.g + (COLORS.bg_end.g - COLORS.bg_start.g) * progress);
    const b = Math.floor(COLORS.bg_start.b + (COLORS.bg_end.b - COLORS.bg_start.b) * progress);

    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, width, height);

    // Floor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, height * 0.8, width, height * 0.2);
}

function drawCharacter(time) {
    const x = width * 0.3 + Math.sin(time / 500) * 20;
    const y = height * 0.82; // Slightly lower to be on the floor

    // Head
    ctx.fillStyle = COLORS.character;
    ctx.beginPath();
    ctx.arc(x, y - 140, 50, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#3b82f6'; // Blue shirt
    ctx.fillRect(x - 40, y - 90, 80, 100);

    // Legs
    ctx.fillStyle = COLORS.character;
    ctx.fillRect(x - 35, y + 10, 25, 50);
    ctx.fillRect(x + 10, y + 10, 25, 50);
}

function drawPlant(time) {
    const x = width * 0.7;
    const y = height * 0.82; // Slightly lower

    // Pot
    ctx.fillStyle = COLORS.dirt;
    ctx.beginPath();
    ctx.moveTo(x - 80, y);
    ctx.lineTo(x + 80, y);
    ctx.lineTo(x + 60, y + 120);
    ctx.lineTo(x - 60, y + 120);
    ctx.closePath();
    ctx.fill();

    // Growth
    if (time > 15000) {
        const growthProgress = Math.min((time - 15000) / 10000, 1);
        const stemHeight = 400 * growthProgress;

        ctx.strokeStyle = COLORS.leaf;
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - stemHeight);
        ctx.stroke();

        if (growthProgress > 0.7) {
            const flowerScale = (growthProgress - 0.7) / 0.3;
            ctx.fillStyle = COLORS.flower;
            ctx.beginPath();
            // Draw petals
            for (let i = 0; i < 5; i++) {
                const angle = (i * Math.PI * 2) / 5;
                const px = x + Math.cos(angle) * 40 * flowerScale;
                const py = (y - stemHeight) + Math.sin(angle) * 40 * flowerScale;
                ctx.arc(px, py, 30 * flowerScale, 0, Math.PI * 2);
            }
            ctx.fill();

            // Center
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(x, y - stemHeight, 25 * flowerScale, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function updateSceneText() {
    const activeScene = scenes.find(s => currentTime >= s.start && currentTime < s.end);
    if (activeScene) {
        if (sceneText.textContent !== activeScene.text) {
            sceneText.textContent = activeScene.text;
            sceneText.classList.remove('visible'); // Force reflow for transition
            void sceneText.offsetWidth;
            sceneText.classList.add('visible');
        }
    } else {
        sceneText.classList.remove('visible');
    }
}

function render() {
    ctx.clearRect(0, 0, width, height);
    drawBackground();
    drawCharacter(currentTime);
    drawPlant(currentTime);
    updateSceneText();

    const elapsed = Math.min(currentTime, DURATION);
    const totalSeconds = Math.floor(elapsed / 1000);
    const secs = totalSeconds % 60;
    timerDisplay.textContent = `00:${secs.toString().padStart(2, '0')} / 00:40`;
}

function animate(timestamp) {
    if (!isPlaying) return;
    if (!startTime) {
        startTime = timestamp - currentTime;
    }

    currentTime = timestamp - startTime;

    if (currentTime >= DURATION) {
        currentTime = DURATION;
        render();
        isPlaying = false;
        playBtn.textContent = "Reiniciar Animación";
        return;
    }

    render();
    requestAnimationFrame(animate);
}

playBtn.addEventListener('click', () => {
    if (currentTime >= DURATION) {
        currentTime = 0;
        startTime = 0;
    }

    if (!isPlaying) {
        isPlaying = true;
        playBtn.textContent = "Pausar";
        requestAnimationFrame(animate);
    } else {
        isPlaying = false;
        playBtn.textContent = "Continuar";
    }
});

resetBtn.addEventListener('click', () => {
    isPlaying = false;
    startTime = 0;
    currentTime = 0;
    playBtn.textContent = "Iniciar Animación";
    render();
});

// Initial render to show preview
render();
console.log("Animation script initialized.");
