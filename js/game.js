// Winter Bowl - Retro American Football Game
// Made by Winter

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Higher resolution for cleaner look
canvas.width = 640;
canvas.height = 360;

// Game states
const STATES = {
    LOADING: 'loading',
    CREDITS: 'credits',
    MAIN_MENU: 'main_menu',
    ROSTER: 'roster',
    PLAYER_VIEW: 'player_view',
};

let currentState = STATES.LOADING;
let loadingProgress = 0;
let creditsTimer = 0;
let animationFrame = 0;
let lastTime = 0;
let selectedMenuIndex = 0;
let selectedRosterIndex = 0;
let selectedPlayer = null;
let celebrationType = null;
let celebrationTimer = 0;

// Music support
let menuMusic = null;
let musicEnabled = true;

// Sample roster
const roster = [
    { name: "JAXON REED", pos: "QB", ovr: 92, spd: 78, str: 65, thr: 94, awr: 91, age: 26, teamColor: "#1a5fb4" },
    { name: "MARCUS COLE", pos: "RB", ovr: 88, spd: 93, str: 82, thr: 40, awr: 85, age: 24, teamColor: "#1a5fb4" },
    { name: "TYRONE BLAKE", pos: "WR", ovr: 90, spd: 95, str: 60, thr: 35, awr: 88, age: 23, teamColor: "#1a5fb4" },
    { name: "DEVON HALE", pos: "WR", ovr: 85, spd: 91, str: 58, thr: 30, awr: 82, age: 25, teamColor: "#1a5fb4" },
    { name: "KYLE STONE", pos: "TE", ovr: 84, spd: 72, str: 88, thr: 45, awr: 80, age: 27, teamColor: "#1a5fb4" },
    { name: "ANDRE CROSS", pos: "OL", ovr: 87, spd: 55, str: 95, thr: 20, awr: 86, age: 29, teamColor: "#1a5fb4" },
    { name: "LEON PARKS", pos: "DL", ovr: 89, spd: 70, str: 92, thr: 25, awr: 84, age: 28, teamColor: "#c01c28" },
    { name: "RAY VANCE", pos: "LB", ovr: 86, spd: 82, str: 85, thr: 30, awr: 87, age: 26, teamColor: "#c01c28" },
    { name: "CHRIS MOON", pos: "CB", ovr: 91, spd: 96, str: 62, thr: 25, awr: 89, age: 24, teamColor: "#c01c28" },
    { name: "SAMUEL RIVERS", pos: "S", ovr: 83, spd: 88, str: 70, thr: 30, awr: 85, age: 25, teamColor: "#c01c28" }
];

function drawText(text, x, y, size = 16, color = '#ffffff', align = 'center') {
    ctx.save();
    ctx.font = `bold ${size}px "Press Start 2P", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText(text, x + 2, y + 2);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// Retro Bowl style player (bigger head, compact body, clean shapes)
function drawPlayerSprite(x, y, color, frame = 0, scale = 1, facingRight = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facingRight ? scale : -scale, scale);

    const skin = '#f0c8a0';
    const pants = '#1c1c1c';
    const helmet = color;
    const jersey = color;

    // Soft shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 30, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = pants;
    if (frame === 1) {
        ctx.fillRect(-10, 14, 8, 16);
        ctx.fillRect(2, 10, 8, 20);
    } else if (frame === 2) {
        ctx.fillRect(-10, 10, 8, 20);
        ctx.fillRect(2, 14, 8, 16);
    } else if (frame === 3) { // celebrate
        ctx.fillRect(-9, 14, 7, 16);
        ctx.fillRect(2, 14, 7, 16);
    } else if (frame === 4) { // sack
        ctx.fillRect(-12, 12, 9, 18);
        ctx.fillRect(3, 12, 9, 18);
    } else {
        ctx.fillRect(-9, 14, 7, 16);
        ctx.fillRect(2, 14, 7, 16);
    }

    // Body / Jersey (compact)
    ctx.fillStyle = jersey;
    ctx.beginPath();
    ctx.roundRect(-13, -4, 26, 20, 4);
    ctx.fill();

    // Arms
    ctx.fillStyle = skin;
    if (frame === 3) { // arms up
        ctx.fillRect(-20, -24, 7, 18);
        ctx.fillRect(13, -24, 7, 18);
    } else if (frame === 4) { // arms wide
        ctx.fillRect(-24, 0, 12, 7);
        ctx.fillRect(12, 0, 12, 7);
    } else if (frame === 5) { // first down point
        ctx.fillRect(-18, 0, 6, 12);
        ctx.fillRect(11, -14, 18, 6);
    } else {
        ctx.fillRect(-18, 0, 6, 14);
        ctx.fillRect(12, 0, 6, 14);
    }

    // Helmet (bigger, classic Retro Bowl look)
    ctx.fillStyle = helmet;
    ctx.beginPath();
    ctx.arc(0, -18, 13, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.roundRect(-9, -23, 18, 8, 2);
    ctx.fill();

    // Facemask bars
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -15);
    ctx.lineTo(7, -15);
    ctx.moveTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.stroke();

    // Number
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 10);

    ctx.restore();
}

// Retro Bowl style football (more oval, clean laces)
function drawFootball(cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Ball
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // White stripe tips
    ctx.fillStyle = '#f5f5f5';
    ctx.beginPath();
    ctx.ellipse(-18, 0, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(18, 0, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Laces
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.stroke();

    ctx.lineWidth = 2;
    for (let i = -5; i <= 5; i += 2.5) {
        ctx.beginPath();
        ctx.moveTo(i, -4);
        ctx.lineTo(i, 4);
        ctx.stroke();
    }

    ctx.restore();
}

function loadAssets() {
    return new Promise((resolve) => {
        // Try to load menu music (user can add assets/menu-music.mp3)
        try {
            menuMusic = new Audio('assets/menu-music.mp3');
            menuMusic.loop = true;
            menuMusic.volume = 0.4;
        } catch (e) {
            menuMusic = null;
        }

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 10;
            loadingProgress = Math.min(progress, 100);
            if (loadingProgress >= 100) {
                clearInterval(interval);
                setTimeout(resolve, 300);
            }
        }, 70);
    });
}

function playMenuMusic() {
    if (menuMusic && musicEnabled) {
        menuMusic.play().catch(() => {
            // Browser blocked autoplay - will start on first interaction
        });
    }
}

function stopMenuMusic() {
    if (menuMusic) {
        menuMusic.pause();
        menuMusic.currentTime = 0;
    }
}

function drawLoading(dt) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0d2818');
    grad.addColorStop(1, '#0a1f12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    drawText('WINTER BOWL', canvas.width / 2, 110, 32, '#7CFC00');
    drawText('RETRO FOOTBALL', canvas.width / 2, 150, 14, '#4a9c4a');

    const dots = '.'.repeat(Math.floor(animationFrame / 12) % 4);
    drawText(`LOADING${dots}`, canvas.width / 2, 220, 14, '#ffffff');

    const barW = 320, barH = 16;
    const barX = (canvas.width - barW) / 2;
    const barY = 250;

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = '#7CFC00';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#7CFC00';
    ctx.fillRect(barX + 3, barY + 3, (loadingProgress / 100) * (barW - 6), barH - 6);

    drawText(`${Math.floor(loadingProgress)}%`, canvas.width / 2, 290, 14, '#aaaaaa');
}

function drawCredits(dt) {
    creditsTimer += dt;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft particles
    ctx.fillStyle = 'rgba(100, 200, 100, 0.12)';
    for (let i = 0; i < 25; i++) {
        const x = (i * 73 + animationFrame * 0.25) % canvas.width;
        const y = (i * 47) % canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    const alpha = Math.min(creditsTimer / 700, 1);
    ctx.globalAlpha = alpha;

    drawText('WINTER BOWL', canvas.width / 2, 120, 28, '#7CFC00');
    drawText('A RETRO FOOTBALL EXPERIENCE', canvas.width / 2, 160, 13, '#5a9c5a');
    drawText('MADE BY WINTER', canvas.width / 2, 230, 18, '#ffffff');

    if (creditsTimer > 1200) {
        const pulse = 0.6 + Math.sin(creditsTimer / 250) * 0.4;
        ctx.globalAlpha = alpha * pulse;
        drawText('PRESS ANY KEY OR CLICK TO CONTINUE', canvas.width / 2, 310, 12, '#7CFC00');
    }

    ctx.globalAlpha = 1;
}

function drawMainMenu(dt) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0d2818');
    grad.addColorStop(1, '#0a1f12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 30; x < canvas.width; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    drawText('WINTER BOWL', canvas.width / 2, 55, 30, '#7CFC00');
    drawText('RETRO AMERICAN FOOTBALL', canvas.width / 2, 90, 12, '#4a9c4a');
    drawFootball(canvas.width / 2, 135, 1.0);

    const menuItems = [
        { text: 'NEW CAREER', y: 195 },
        { text: 'ROSTER', y: 235 },
        { text: 'SETTINGS', y: 275 },
        { text: 'CREDITS', y: 315 }
    ];

    menuItems.forEach((item, i) => {
        const isHover = selectedMenuIndex === i;
        // Bigger selection highlight
        if (isHover) {
            ctx.fillStyle = 'rgba(124, 252, 0, 0.12)';
            ctx.fillRect(canvas.width / 2 - 140, item.y - 18, 280, 36);
            ctx.strokeStyle = '#7CFC00';
            ctx.lineWidth = 2;
            ctx.strokeRect(canvas.width / 2 - 140, item.y - 18, 280, 36);
        }
        const color = isHover ? '#ffffff' : '#7CFC00';
        const prefix = isHover ? '▶  ' : '   ';
        drawText(prefix + item.text, canvas.width / 2, item.y, 16, color);
    });

    drawText('v0.4', canvas.width - 20, canvas.height - 16, 11, '#444444', 'right');
}

function drawRoster(dt) {
    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawText('TEAM ROSTER', canvas.width / 2, 28, 22, '#7CFC00');
    drawText('SELECT A PLAYER', canvas.width / 2, 52, 12, '#888888');

    roster.forEach((p, i) => {
        const y = 82 + i * 24;
        const isSelected = i === selectedRosterIndex;

        if (isSelected) {
            ctx.fillStyle = 'rgba(124, 252, 0, 0.15)';
            ctx.fillRect(30, y - 12, canvas.width - 60, 24);
            ctx.strokeStyle = '#7CFC00';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(30, y - 12, canvas.width - 60, 24);
        }

        const color = isSelected ? '#ffffff' : '#bbbbbb';
        drawText(p.pos, 55, y, 13, '#7CFC00', 'left');
        drawText(p.name, 120, y, 13, color, 'left');
        drawText(String(p.ovr), canvas.width - 55, y, 14, isSelected ? '#7CFC00' : '#888888', 'right');
    });

    drawText('↑↓ SELECT   ENTER VIEW   ESC BACK', canvas.width / 2, canvas.height - 18, 11, '#555555');
}

function drawPlayerView(dt) {
    if (!selectedPlayer) return;
    const p = selectedPlayer;

    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawText(p.name, canvas.width / 2, 28, 20, '#7CFC00');
    drawText(`${p.pos}   •   OVR ${p.ovr}   •   AGE ${p.age}`, canvas.width / 2, 52, 12, '#aaaaaa');

    // Sprite
    const spriteX = 150;
    const spriteY = 185;
    let frame = 0;

    if (celebrationType) {
        celebrationTimer += dt;
        if (celebrationType === 'td') {
            frame = 3;
            const bounce = Math.sin(celebrationTimer / 90) * 6;
            drawPlayerSprite(spriteX, spriteY + bounce, p.teamColor, frame, 2.9);
            drawText('TOUCHDOWN!', canvas.width / 2, 310, 18, '#ffdd00');
        } else if (celebrationType === 'sack') {
            frame = 4;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.9);
            drawText('SACK!', canvas.width / 2, 310, 22, '#ff4444');
        } else if (celebrationType === 'firstdown') {
            frame = 5;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.9);
            drawText('FIRST DOWN!', canvas.width / 2, 310, 18, '#00e5ff');
        }

        if (celebrationTimer > 2200) {
            celebrationType = null;
            celebrationTimer = 0;
        }
    } else {
        frame = Math.floor(animationFrame / 18) % 2 === 0 ? 0 : 1;
        drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.9);
    }

    // Stats panel
    const sx = 320;
    const stats = [
        { label: 'SPEED', val: p.spd },
        { label: 'STRENGTH', val: p.str },
        { label: 'THROW', val: p.thr },
        { label: 'AWARENESS', val: p.awr }
    ];

    stats.forEach((s, i) => {
        const y = 100 + i * 42;
        drawText(s.label, sx, y, 12, '#888888', 'left');

        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(sx + 115, y - 8, 155, 16);

        const fillW = (s.val / 100) * 155;
        ctx.fillStyle = s.val >= 90 ? '#7CFC00' : s.val >= 80 ? '#c0ff00' : '#ffaa00';
        ctx.fillRect(sx + 115, y - 8, fillW, 16);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 115, y - 8, 155, 16);

        drawText(String(s.val), sx + 280, y, 13, '#ffffff', 'left');
    });

    if (!celebrationType) {
        drawText('1 TOUCHDOWN   2 SACK   3 FIRST DOWN', canvas.width / 2, 340, 11, '#4a9c4a');
        drawText('ESC — BACK', canvas.width / 2, canvas.height - 16, 11, '#555555');
    }
}

function goToMainMenu() {
    currentState = STATES.MAIN_MENU;
    selectedMenuIndex = 0;
    celebrationType = null;
    playMenuMusic();
}

function goToRoster() {
    currentState = STATES.ROSTER;
    selectedRosterIndex = 0;
    celebrationType = null;
}

function goToPlayerView(player) {
    selectedPlayer = player;
    currentState = STATES.PLAYER_VIEW;
    celebrationType = null;
    celebrationTimer = 0;
}

function handleInput(e) {
    // Start music on first interaction if needed
    if (menuMusic && menuMusic.paused && musicEnabled && currentState === STATES.MAIN_MENU) {
        playMenuMusic();
    }

    if (currentState === STATES.CREDITS) {
        goToMainMenu();
        return;
    }

    if (currentState === STATES.MAIN_MENU) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            selectedMenuIndex = (selectedMenuIndex - 1 + 4) % 4;
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            selectedMenuIndex = (selectedMenuIndex + 1) % 4;
        } else if (e.key === 'Enter' || e.key === ' ') {
            selectMenuItem(selectedMenuIndex);
        }
    }

    if (currentState === STATES.ROSTER) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            selectedRosterIndex = (selectedRosterIndex - 1 + roster.length) % roster.length;
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            selectedRosterIndex = (selectedRosterIndex + 1) % roster.length;
        } else if (e.key === 'Enter' || e.key === ' ') {
            goToPlayerView(roster[selectedRosterIndex]);
        } else if (e.key === 'Escape' || e.key === 'Backspace') {
            goToMainMenu();
        }
    }

    if (currentState === STATES.PLAYER_VIEW) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
            goToRoster();
        } else if (e.key === '1') {
            celebrationType = 'td';
            celebrationTimer = 0;
        } else if (e.key === '2') {
            celebrationType = 'sack';
            celebrationTimer = 0;
        } else if (e.key === '3') {
            celebrationType = 'firstdown';
            celebrationTimer = 0;
        }
    }
}

function selectMenuItem(index) {
    switch (index) {
        case 0:
            alert('NEW CAREER coming soon!\n\nTeam select + full season mode next.');
            break;
        case 1:
            goToRoster();
            break;
        case 2:
            alert('SETTINGS - Coming soon.\n\nYou can already add menu music:\nPut a file at assets/menu-music.mp3');
            break;
        case 3:
            stopMenuMusic();
            currentState = STATES.CREDITS;
            creditsTimer = 0;
            break;
    }
}

canvas.addEventListener('click', (e) => {
    if (currentState === STATES.CREDITS) {
        goToMainMenu();
        return;
    }

    // Start music on click if needed
    if (menuMusic && menuMusic.paused && musicEnabled) {
        playMenuMusic();
    }

    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (e.clientY - rect.top) * scaleY;

    if (currentState === STATES.MAIN_MENU) {
        if (y > 177 && y < 213) selectMenuItem(0);
        else if (y > 217 && y < 253) selectMenuItem(1);
        else if (y > 257 && y < 293) selectMenuItem(2);
        else if (y > 297 && y < 333) selectMenuItem(3);
    }

    if (currentState === STATES.ROSTER) {
        const idx = Math.floor((y - 70) / 24);
        if (idx >= 0 && idx < roster.length) {
            selectedRosterIndex = idx;
            goToPlayerView(roster[idx]);
        }
    }
});

// Mouse move for hover feedback on menu
canvas.addEventListener('mousemove', (e) => {
    if (currentState !== STATES.MAIN_MENU) return;

    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (e.clientY - rect.top) * scaleY;

    if (y > 177 && y < 213) selectedMenuIndex = 0;
    else if (y > 217 && y < 253) selectedMenuIndex = 1;
    else if (y > 257 && y < 293) selectedMenuIndex = 2;
    else if (y > 297 && y < 333) selectedMenuIndex = 3;
});

window.addEventListener('keydown', handleInput);

function gameLoop(timestamp) {
    const dt = timestamp - lastTime || 16;
    lastTime = timestamp;
    animationFrame++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';

    switch (currentState) {
        case STATES.LOADING: drawLoading(dt); break;
        case STATES.CREDITS: drawCredits(dt); break;
        case STATES.MAIN_MENU: drawMainMenu(dt); break;
        case STATES.ROSTER: drawRoster(dt); break;
        case STATES.PLAYER_VIEW: drawPlayerView(dt); break;
    }

    requestAnimationFrame(gameLoop);
}

async function boot() {
    await loadAssets();
    currentState = STATES.CREDITS;
    creditsTimer = 0;
    requestAnimationFrame(gameLoop);
}

boot();
