const gameConfig = {
    levels: [
        { id: 1, rotations: 20, name: "Principiante" },
        { id: 2, rotations: 20, name: "Intermedio" },
        { id: 3, rotations: 50, name: "Experto" },
        { id: 4, rotations: 75, name: "Maestro del Rollo" }
    ]
};

let currentLevelIndex = 0;
let currentRotations = 0;
let isDragging = false;
let startY = 0;
let lastY = 0;
let totalDraggedDistance = 0;
let rotationAngle = 0;

// DOM Elements
const roll = document.getElementById('toilet-paper-roll');
const paperStrip = document.getElementById('paper-strip');
const levelDisplay = document.getElementById('level-display');
const progressDisplay = document.getElementById('progress-display');
const startScreen = document.getElementById('start-screen');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');

const PIXELS_PER_ROTATION = 400; // Adjust for sensitivity

function initGame() {
    startBtn.addEventListener('click', startGame);
    nextBtn.addEventListener('click', nextLevel);

    window.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    window.addEventListener('touchstart', (e) => handleStart(e.touches[0]));
    window.addEventListener('touchmove', (e) => {
        handleMove(e.touches[0]);
        e.preventDefault(); // Prevent scrolling while playing
    }, { passive: false });
    window.addEventListener('touchend', handleEnd);
}

function startGame() {
    startScreen.classList.add('hidden');
    resetLevel();
}

function resetLevel() {
    currentRotations = 0;
    totalDraggedDistance = 0;
    rotationAngle = 0;
    const config = gameConfig.levels[currentLevelIndex];
    levelDisplay.textContent = `${config.id}/4`;
    updateUI();
    overlay.classList.add('hidden');
    
    // Reset roll size
    roll.style.width = '160px';
    roll.style.height = '160px';
    roll.style.transform = `rotate(0deg)`;
    paperStrip.style.transform = `translateY(0)`;
}

function handleStart(e) {
    if (!startScreen.classList.contains('hidden') || !overlay.classList.contains('hidden')) return;
    isDragging = true;
    startY = e.clientY;
    lastY = e.clientY;
}

function handleMove(e) {
    if (!isDragging) return;

    const currentY = e.clientY;
    const deltaY = currentY - lastY;

    // Only allow unrolling (dragging down)
    if (deltaY > 0) {
        totalDraggedDistance += deltaY;
        lastY = currentY;

        const config = gameConfig.levels[currentLevelIndex];
        const newRotations = Math.min(config.rotations, totalDraggedDistance / PIXELS_PER_ROTATION);
        
        if (newRotations > currentRotations) {
            currentRotations = newRotations;
            rotationAngle += deltaY * 0.5; // Visual rotation speed
            updateUI();
            checkLevelComplete();
        }
    } else if (deltaY < 0) {
        // Optional: allow scrolling back up slightly? 
        // For now, let's keep it simple: only down.
        lastY = currentY;
    }
}

function handleEnd() {
    isDragging = false;
}

function updateUI() {
    const config = gameConfig.levels[currentLevelIndex];
    
    // Update Progress Text
    progressDisplay.textContent = `${Math.floor(currentRotations)} / ${config.rotations}`;

    // Rotate Roll
    roll.style.transform = `rotate(${rotationAngle}deg)`;

    // Shrink Roll (Visualizing usage)
    const minSize = 80; // Size of core + some padding
    const maxSize = 160;
    const progressFactor = currentRotations / config.rotations;
    const currentSize = maxSize - ((maxSize - minSize) * progressFactor);
    roll.style.width = `${currentSize}px`;
    roll.style.height = `${currentSize}px`;

    // Move Paper Strip
    // We want the strip to look like it's descending
    const stripOffset = (totalDraggedDistance % 40); // 40 is the perf line spacing in CSS
    paperStrip.style.transform = `translateY(${stripOffset}px)`;
    
    // Give feedback on reaching milestones
    if (Math.floor(currentRotations) > 0 && Math.floor(currentRotations) % 5 === 0) {
        progressDisplay.style.color = 'var(--primary)';
        setTimeout(() => progressDisplay.style.color = 'var(--text-main)', 200);
    }
}

function checkLevelComplete() {
    const config = gameConfig.levels[currentLevelIndex];
    if (currentRotations >= config.rotations) {
        isDragging = false;
        showCompletionModal();
    }
}

function showCompletionModal() {
    const isLastLevel = currentLevelIndex === gameConfig.levels.length - 1;
    
    if (isLastLevel) {
        modalTitle.textContent = "¡ERES UN MAESTRO!";
        modalMessage.textContent = "Has completado todos los niveles y desenrollado cientos de vueltas. ¡Increíble!";
        nextBtn.textContent = "Reiniciar Juego";
    } else {
        modalTitle.textContent = "¡Nivel Completado!";
        modalMessage.textContent = `Has terminado el nivel ${currentLevelIndex + 1}. El siguiente reto es más largo.`;
        nextBtn.textContent = "Siguiente Nivel";
    }
    
    overlay.classList.remove('hidden');
}

function nextLevel() {
    if (currentLevelIndex === gameConfig.levels.length - 1) {
        currentLevelIndex = 0;
    } else {
        currentLevelIndex++;
    }
    resetLevel();
}

// Start
initGame();
