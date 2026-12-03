// Winter Bowl - Retro American Football Game
// Made by Winter

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Higher resolution for less extreme pixelation (closer to Retro Bowl feel)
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
    // Soft shadow
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillText(text, x + 2, y + 2);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// Improved player sprite - less blocky, more Retro Bowl style
function drawPlayerSprite(x, y, color, frame = 0, scale = 1, facingRight = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facingRight ? scale : -scale, scale);

    const skin = '#e8c4a0';
    const pants = '#1a1a1a';
    const helmet = color;
    const jersey = color;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 28, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = pants;
    if (frame === 1) { // run
        ctx.fillRect(-9, 12, 7, 16);
        ctx.fillRect(2, 8, 7, 20);
    } else if (frame === 2) {
        ctx.fillRect(-9, 8, 7, 20);
        ctx.fillRect(2, 12, 7, 16);
    } else if (frame === 3) { // celebrate
        ctx.fillRect(-8, 12, 6, 16);
        ctx.fillRect(2, 12, 6, 16);
    } else if (frame === 4) { // sack
        ctx.fillRect(-11, 10, 8, 18);
        ctx.fillRect(3, 10, 8, 18);
    } else {
        ctx.fillRect(-8, 12, 6, 16);
        ctx.fillRect(2, 12, 6, 16);
    }

    // Body
    ctx.fillStyle = jersey;
    ctx.fillRect(-12, -6, 24, 20);

    // Arms
    ctx.fillStyle = skin;
    if (frame === 3) { // arms up
        ctx.fillRect(-18, -22, 6, 16);
        ctx.fillRect(12, -22, 6, 16);
    } else if (frame === 4) { // arms out
        ctx.fillRect(-22, -2, 10, 6);
        ctx.fillRect(12, -2, 10, 6);
    } else if (frame === 5) { // first down point
        ctx.fillRect(-16, -2, 5, 12);
        ctx.fillRect(10, -12, 16, 5);
    } else {
        ctx.fillRect(-16, -2, 5, 14);
        ctx.fillRect(11, -2, 5, 14);
    }

    // Helmet
    ctx.fillStyle = helmet;
    ctx.beginPath();
    ctx.arc(0, -16, 11, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    ctx.fillStyle = '#111';
    ctx.fillRect(-8, -20, 16, 6);

    // Facemask
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(6, -14);
    ctx.moveTo(-5, -12);
    ctx.lineTo(5, -12);
    ctx.stroke();

    // Jersey number
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 8);

    ctx.restore();
}

function drawFootball(cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.stroke();
    for (let i = -6; i <= 6; i += 3) {
        ctx.beginPath();
        ctx.moveTo(i, -3);
        ctx.lineTo(i, 3);
        ctx.stroke();
    }
    ctx.restore();
}

function loadAssets() {
    return new Promise((resolve) => {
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

function drawLoading(dt) {
    // Soft field background
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0d2818');
    grad.addColorStop(1, '#0a1f12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle field lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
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

    // Progress bar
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

    // Dark background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft particles
    ctx.fillStyle = 'rgba(100, 200, 100, 0.15)';
    for (let i = 0; i < 30; i++) {
        const x = (i * 73 + animationFrame * 0.3) % canvas.width;
        const y = (i * 47) % canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    const alpha = Math.min(creditsTimer / 800, 1);
    ctx.globalAlpha = alpha;

    drawText('WINTER BOWL', canvas.width / 2, 100, 28, '#7CFC00');
    drawText('A RETRO FOOTBALL EXPERIENCE', canvas.width / 2, 140, 12, '#5a9c5a');

    drawText('MADE BY WINTER', canvas.width / 2, 210, 18, '#ffffff');
    drawText('PIXEL ART & CODE', canvas.width / 2, 250, 12, '#7CFC00');

    if (creditsTimer > 1500) {
        const pulse = 0.6 + Math.sin(creditsTimer / 250) * 0.4;
        ctx.globalAlpha = alpha * pulse;
        drawText('PRESS ANY KEY OR CLICK TO CONTINUE', canvas.width / 2, 320, 11, '#7CFC00');
    }

    ctx.globalAlpha = 1;
    // NO auto-advance — user must interact
}

function drawMainMenu(dt) {
    // Field background
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0d2818');
    grad.addColorStop(1, '#0a1f12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Field lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 30; x < canvas.width; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    drawText('WINTER BOWL', canvas.width / 2, 55, 30, '#7CFC00');
    drawText('RETRO AMERICAN FOOTBALL', canvas.width / 2, 90, 12, '#4a9c4a');
    drawFootball(canvas.width / 2, 130, 0.9);

    const menuItems = [
        { text: 'NEW CAREER', y: 190 },
        { text: 'ROSTER', y: 230 },
        { text: 'SETTINGS', y: 270 },
        { text: 'CREDITS', y: 310 }
    ];

    menuItems.forEach((item, i) => {
        const isHover = selectedMenuIndex === i;
        const color = isHover ? '#ffffff' : '#7CFC00';
        const prefix = isHover ? '▶ ' : '  ';
        drawText(prefix + item.text, canvas.width / 2, item.y, 16, color);
    });

    drawText('v0.3', canvas.width - 20, canvas.height - 16, 11, '#444444', 'right');
}

function drawRoster(dt) {
    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawText('TEAM ROSTER', canvas.width / 2, 30, 22, '#7CFC00');
    drawText('SELECT A PLAYER TO VIEW STATS', canvas.width / 2, 55, 11, '#888888');

    roster.forEach((p, i) => {
        const y = 85 + i * 24;
        const isSelected = i === selectedRosterIndex;

        if (isSelected) {
            ctx.fillStyle = 'rgba(124, 252, 0, 0.15)';
            ctx.fillRect(40, y - 12, canvas.width - 80, 24);
            ctx.strokeStyle = '#7CFC00';
            ctx.lineWidth = 1;
            ctx.strokeRect(40, y - 12, canvas.width - 80, 24);
        }

        const color = isSelected ? '#ffffff' : '#aaaaaa';
        drawText(p.pos, 70, y, 12, '#7CFC00', 'left');
        drawText(p.name, 130, y, 13, color, 'left');
        drawText(String(p.ovr), canvas.width - 70, y, 14, isSelected ? '#7CFC00' : '#888888', 'right');
    });

    drawText('ENTER / CLICK  •  ESC TO GO BACK', canvas.width / 2, canvas.height - 20, 11, '#555555');
}

function drawPlayerView(dt) {
    if (!selectedPlayer) return;
    const p = selectedPlayer;

    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawText(p.name, canvas.width / 2, 30, 20, '#7CFC00');
    drawText(`${p.pos}   •   OVR ${p.ovr}   •   AGE ${p.age}`, canvas.width / 2, 55, 12, '#aaaaaa');

    // Sprite
    const spriteX = 150;
    const spriteY = 180;
    let frame = 0;

    if (celebrationType) {
        celebrationTimer += dt;
        if (celebrationType === 'td') {
            frame = 3;
            const bounce = Math.sin(celebrationTimer / 90) * 6;
            drawPlayerSprite(spriteX, spriteY + bounce, p.teamColor, frame, 2.8);
            // Confetti
            for (let i = 0; i < 18; i++) {
                ctx.fillStyle = `hsl(${(i * 30 + animationFrame * 4) % 360}, 85%, 60%)`;
                const cx = spriteX + Math.sin(i * 1.3 + celebrationTimer / 120) * 70;
                const cy = 60 + ((celebrationTimer / 12 + i * 15) % 180);
                ctx.fillRect(cx, cy, 3, 3);
            }
            drawText('TOUCHDOWN!', canvas.width / 2, 310, 18, '#ffdd00');
        } else if (celebrationType === 'sack') {
            frame = 4;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
            drawText('SACK!', canvas.width / 2, 310, 22, '#ff4444');
        } else if (celebrationType === 'firstdown') {
            frame = 5;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
            drawText('FIRST DOWN!', canvas.width / 2, 310, 18, '#00e5ff');
        }

        if (celebrationTimer > 2400) {
            celebrationType = null;
            celebrationTimer = 0;
        }
    } else {
        // Idle animation
        frame = Math.floor(animationFrame / 18) % 2 === 0 ? 0 : 1;
        drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
    }

    // Stats panel on the right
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

        // Bar background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(sx + 110, y - 8, 160, 16);
        // Fill
        const fillW = (s.val / 100) * 160;
        ctx.fillStyle = s.val >= 90 ? '#7CFC00' : s.val >= 80 ? '#c0ff00' : '#ffaa00';
        ctx.fillRect(sx + 110, y - 8, fillW, 16);
        // Border
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 110, y - 8, 160, 16);

        drawText(String(s.val), sx + 280, y, 13, '#ffffff', 'left');
    });

    if (!celebrationType) {
        drawText('1: TOUCHDOWN   2: SACK   3: FIRST DOWN', canvas.width / 2, 340, 11, '#4a9c4a');
        drawText('ESC — BACK TO ROSTER', canvas.width / 2, canvas.height - 16, 11, '#555555');
    }
}

function goToMainMenu() {
    currentState = STATES.MAIN_MENU;
    selectedMenuIndex = 0;
    celebrationType = null;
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
            alert('SETTINGS - Coming soon.');
            break;
        case 3:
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

    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (e.clientY - rect.top) * scaleY;

    if (currentState === STATES.MAIN_MENU) {
        if (y > 175 && y < 205) selectMenuItem(0);
        else if (y > 215 && y < 245) selectMenuItem(1);
        else if (y > 255 && y < 285) selectMenuItem(2);
        else if (y > 295 && y < 325) selectMenuItem(3);
    }

    if (currentState === STATES.ROSTER) {
        const idx = Math.floor((y - 73) / 24);
        if (idx >= 0 && idx < roster.length) {
            selectedRosterIndex = idx;
            goToPlayerView(roster[idx]);
        }
    }
});

window.addEventListener('keydown', handleInput);

function gameLoop(timestamp) {
    const dt = timestamp - lastTime || 16;
    lastTime = timestamp;
    animationFrame++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Slight smoothing for less harsh pixels while keeping retro feel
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
