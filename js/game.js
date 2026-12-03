// Pixel Bowl - Retro American Football Game
// Inspired by Retro Bowl

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

// Game states
const STATES = {
    LOADING: 'loading',
    CREDITS: 'credits',
    MAIN_MENU: 'main_menu',
    // Future: TEAM_SELECT, FRONT_OFFICE, MATCH, etc.
};

let currentState = STATES.LOADING;
let loadingProgress = 0;
let creditsTimer = 0;
let assets = {};
let animationFrame = 0;
let lastTime = 0;

// Pixel font helper (fallback if Press Start not loaded)
function drawPixelText(text, x, y, size = 8, color = '#0f0', align = 'center') {
    ctx.save();
    ctx.font = `${size}px "Press Start 2P", monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    // Simple shadow for retro feel
    ctx.fillStyle = '#000';
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// Load assets
function loadAssets() {
    return new Promise((resolve) => {
        // Simulate loading other assets (no external image dependency for reliability)
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 18 + 8;
            loadingProgress = Math.min(progress, 100);
            if (loadingProgress >= 100) {
                clearInterval(interval);
                setTimeout(resolve, 400);
            }
        }, 80);
    });
}

// Draw loading screen
function drawLoading(dt) {
    // Background - dark green field vibe
    ctx.fillStyle = '#0a1a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Pixel grid pattern
    ctx.strokeStyle = 'rgba(0, 80, 0, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Title
    drawPixelText('PIXEL BOWL', canvas.width / 2, 50, 16, '#0f0');
    drawPixelText('RETRO FOOTBALL', canvas.width / 2, 70, 8, '#0a0');

    // Loading text
    const dots = '.'.repeat(Math.floor(animationFrame / 10) % 4);
    drawPixelText(`LOADING${dots}`, canvas.width / 2, 110, 8, '#fff');

    // Progress bar background
    const barW = 200;
    const barH = 12;
    const barX = (canvas.width - barW) / 2;
    const barY = 130;

    ctx.fillStyle = '#222';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = '#0f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);

    // Progress fill
    const fillW = (loadingProgress / 100) * (barW - 4);
    ctx.fillStyle = '#0f0';
    ctx.fillRect(barX + 2, barY + 2, fillW, barH - 4);

    // Percentage
    drawPixelText(`${Math.floor(loadingProgress)}%`, canvas.width / 2, 155, 8, '#aaa');
}

// Draw credits screen
function drawCredits(dt) {
    creditsTimer += dt;

    // Fade in
    const alpha = Math.min(creditsTimer / 1000, 1);
    ctx.globalAlpha = alpha;

    // Background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle stars / pixels
    ctx.fillStyle = '#0a0a0a';
    for (let i = 0; i < 50; i++) {
        const x = (i * 37 + animationFrame) % canvas.width;
        const y = (i * 23) % canvas.height;
        ctx.fillRect(x, y, 1, 1);
    }

    drawPixelText('PIXEL BOWL', canvas.width / 2, 40, 12, '#0f0');
    drawPixelText('A RETRO FOOTBALL EXPERIENCE', canvas.width / 2, 58, 6, '#0a0');

    ctx.fillStyle = '#888';
    drawPixelText('CREATED WITH LOVE', canvas.width / 2, 90, 6, '#aaa');
    drawPixelText('INSPIRED BY RETRO BOWL', canvas.width / 2, 105, 6, '#666');
    drawPixelText('& CLASSIC TECMO BOWL', canvas.width / 2, 118, 6, '#666');

    drawPixelText('PIXEL ART & CODE', canvas.width / 2, 140, 6, '#0f0');
    drawPixelText('BY GROK + KROMAAWRLD', canvas.width / 2, 155, 6, '#fff');

    // Skip hint after a bit
    if (creditsTimer > 2000) {
        const pulse = Math.sin(creditsTimer / 200) * 0.3 + 0.7;
        ctx.globalAlpha = alpha * pulse;
        drawPixelText('PRESS ANY KEY OR CLICK TO CONTINUE', canvas.width / 2, 175, 5, '#0f0');
    }

    ctx.globalAlpha = 1;

    // Auto advance after 6 seconds
    if (creditsTimer > 6000) {
        goToMainMenu();
    }
}

// Draw main menu
function drawMainMenu(dt) {
    // Animated background - football field lines
    ctx.fillStyle = '#0a2a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Field lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    // Yard lines
    for (let i = 0; i < 10; i++) {
        const x = 20 + i * 30;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    // Hash marks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    for (let y = 20; y < canvas.height; y += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Title (pure canvas pixel art style)
    drawPixelText('PIXEL BOWL', canvas.width / 2, 35, 18, '#0f0');
    drawPixelText('RETRO AMERICAN FOOTBALL', canvas.width / 2, 55, 6, '#0a0');

    // Decorative football
    drawFootball(canvas.width / 2, 75, 0.6);

    // Menu options drawn on canvas for consistency
    const menuItems = [
        { text: 'NEW CAREER', y: 105 },
        { text: 'CONTINUE', y: 125 },
        { text: 'SETTINGS', y: 145 },
        { text: 'CREDITS', y: 165 }
    ];

    menuItems.forEach((item, i) => {
        const isHover = selectedMenuIndex === i;
        const color = isHover ? '#fff' : '#0f0';
        const prefix = isHover ? '> ' : '  ';
        drawPixelText(prefix + item.text, canvas.width / 2, item.y, 8, color);
    });

    // Version
    drawPixelText('v0.1 ALPHA', canvas.width - 10, canvas.height - 8, 5, '#444', 'right');
}

// Simple pixel football
function drawFootball(cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Ball body
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Laces
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    for (let i = -4; i <= 4; i += 2) {
        ctx.beginPath();
        ctx.moveTo(i, -2);
        ctx.lineTo(i, 2);
        ctx.stroke();
    }
    ctx.restore();
}

let selectedMenuIndex = 0;

function goToMainMenu() {
    currentState = STATES.MAIN_MENU;
    overlay.innerHTML = ''; // Clear any DOM UI
}

// Input handling
function handleInput(e) {
    if (currentState === STATES.CREDITS) {
        goToMainMenu();
        return;
    }

    if (currentState === STATES.MAIN_MENU) {
        if (e.type === 'keydown') {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                selectedMenuIndex = (selectedMenuIndex - 1 + 4) % 4;
            } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
                selectedMenuIndex = (selectedMenuIndex + 1) % 4;
            } else if (e.key === 'Enter' || e.key === ' ') {
                selectMenuItem(selectedMenuIndex);
            }
        }
    }
}

function selectMenuItem(index) {
    switch (index) {
        case 0: // New Career
            alert('NEW CAREER - Coming soon!\n\nThis will start team selection and the season.');
            break;
        case 1: // Continue
            alert('CONTINUE - No save data found yet.');
            break;
        case 2: // Settings
            alert('SETTINGS - Coming in next update.');
            break;
        case 3: // Credits
            currentState = STATES.CREDITS;
            creditsTimer = 0;
            break;
    }
}

// Mouse / touch for menu
canvas.addEventListener('click', (e) => {
    if (currentState === STATES.CREDITS) {
        goToMainMenu();
        return;
    }
    if (currentState === STATES.MAIN_MENU) {
        const rect = canvas.getBoundingClientRect();
        const scaleY = canvas.height / rect.height;
        const y = (e.clientY - rect.top) * scaleY;

        if (y > 95 && y < 115) selectMenuItem(0);
        else if (y > 115 && y < 135) selectMenuItem(1);
        else if (y > 135 && y < 155) selectMenuItem(2);
        else if (y > 155 && y < 175) selectMenuItem(3);
    }
});

// Keyboard
window.addEventListener('keydown', handleInput);

// Main loop
function gameLoop(timestamp) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;
    animationFrame++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    switch (currentState) {
        case STATES.LOADING:
            drawLoading(dt);
            break;
        case STATES.CREDITS:
            drawCredits(dt);
            break;
        case STATES.MAIN_MENU:
            drawMainMenu(dt);
            break;
    }

    requestAnimationFrame(gameLoop);
}

// Boot
async function boot() {
    // Keep internal resolution fixed for pixel perfect
    // CSS handles scaling

    await loadAssets();
    currentState = STATES.CREDITS;
    creditsTimer = 0;
    requestAnimationFrame(gameLoop);
}

boot();
