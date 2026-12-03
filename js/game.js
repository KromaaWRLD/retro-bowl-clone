// Winter Bowl - Retro American Football Game
// Made by Winter

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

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

// Sample roster data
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

// Pixel font helper
function drawPixelText(text, x, y, size = 8, color = '#0f0', align = 'center') {
    ctx.save();
    ctx.font = `${size}px "Press Start 2P", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// Simple pixel player sprite
// frame: 0 = idle, 1 = run1, 2 = run2, 3 = celebrate arms up, 4 = sack pose, 5 = first down point
function drawPlayerSprite(x, y, color, frame = 0, scale = 1, facingRight = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facingRight ? scale : -scale, scale);

    const helmetColor = color;
    const jersey = color;
    const pants = '#222';
    const skin = '#e0b090';

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = pants;
    if (frame === 1) {
        ctx.fillRect(-5, 6, 4, 8);
        ctx.fillRect(1, 4, 4, 10);
    } else if (frame === 2) {
        ctx.fillRect(-5, 4, 4, 10);
        ctx.fillRect(1, 6, 4, 8);
    } else if (frame === 3) {
        ctx.fillRect(-4, 6, 3, 8);
        ctx.fillRect(1, 6, 3, 8);
    } else if (frame === 4) {
        ctx.fillRect(-6, 5, 4, 9);
        ctx.fillRect(2, 5, 4, 9);
    } else {
        ctx.fillRect(-4, 6, 3, 8);
        ctx.fillRect(1, 6, 3, 8);
    }

    // Body / Jersey
    ctx.fillStyle = jersey;
    ctx.fillRect(-6, -4, 12, 11);

    // Arms
    ctx.fillStyle = skin;
    if (frame === 3) {
        ctx.fillRect(-9, -12, 3, 8);
        ctx.fillRect(6, -12, 3, 8);
    } else if (frame === 4) {
        ctx.fillRect(-11, -2, 5, 3);
        ctx.fillRect(6, -2, 5, 3);
    } else if (frame === 5) {
        ctx.fillRect(-8, -1, 3, 6);
        ctx.fillRect(5, -6, 8, 3);
    } else {
        ctx.fillRect(-8, -1, 3, 7);
        ctx.fillRect(5, -1, 3, 7);
    }

    // Helmet
    ctx.fillStyle = helmetColor;
    ctx.beginPath();
    ctx.arc(0, -9, 6, 0, Math.PI * 2);
    ctx.fill();
    // Visor
    ctx.fillStyle = '#111';
    ctx.fillRect(-4, -11, 8, 3);
    // Facemask
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, -8);
    ctx.lineTo(3, -8);
    ctx.stroke();

    // Number
    ctx.fillStyle = '#fff';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 3);

    ctx.restore();
}

function drawFootball(cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    for (let i = -3; i <= 3; i += 2) {
        ctx.beginPath();
        ctx.moveTo(i, -2);
        ctx.lineTo(i, 2);
        ctx.stroke();
    }
    ctx.restore();
}

function loadAssets() {
    return new Promise((resolve) => {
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

function drawLoading(dt) {
    ctx.fillStyle = '#0a1a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(0, 80, 0, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 16) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 16) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    drawPixelText('WINTER BOWL', canvas.width / 2, 50, 16, '#0f0');
    drawPixelText('RETRO FOOTBALL', canvas.width / 2, 70, 8, '#0a0');

    const dots = '.'.repeat(Math.floor(animationFrame / 10) % 4);
    drawPixelText(`LOADING${dots}`, canvas.width / 2, 110, 8, '#fff');

    const barW = 200, barH = 12;
    const barX = (canvas.width - barW) / 2, barY = 130;
    ctx.fillStyle = '#222';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = '#0f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);
    ctx.fillStyle = '#0f0';
    ctx.fillRect(barX + 2, barY + 2, (loadingProgress / 100) * (barW - 4), barH - 4);

    drawPixelText(`${Math.floor(loadingProgress)}%`, canvas.width / 2, 155, 8, '#aaa');
}

function drawCredits(dt) {
    creditsTimer += dt;
    const alpha = Math.min(creditsTimer / 1000, 1);
    ctx.globalAlpha = alpha;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0a0a0a';
    for (let i = 0; i < 50; i++) {
        const x = (i * 37 + animationFrame) % canvas.width;
        const y = (i * 23) % canvas.height;
        ctx.fillRect(x, y, 1, 1);
    }

    drawPixelText('WINTER BOWL', canvas.width / 2, 40, 14, '#0f0');
    drawPixelText('A RETRO FOOTBALL EXPERIENCE', canvas.width / 2, 60, 6, '#0a0');

    drawPixelText('MADE BY WINTER', canvas.width / 2, 100, 8, '#fff');
    drawPixelText('PIXEL ART & CODE', canvas.width / 2, 120, 6, '#0f0');

    if (creditsTimer > 2000) {
        const pulse = Math.sin(creditsTimer / 200) * 0.3 + 0.7;
        ctx.globalAlpha = alpha * pulse;
        drawPixelText('PRESS ANY KEY OR CLICK', canvas.width / 2, 160, 6, '#0f0');
    }

    ctx.globalAlpha = 1;
    if (creditsTimer > 5500) goToMainMenu();
}

function drawMainMenu(dt) {
    ctx.fillStyle = '#0a2a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 11; i++) {
        const x = 10 + i * 30;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }

    drawPixelText('WINTER BOWL', canvas.width / 2, 28, 16, '#0f0');
    drawPixelText('RETRO AMERICAN FOOTBALL', canvas.width / 2, 46, 6, '#0a0');
    drawFootball(canvas.width / 2, 65, 0.55);

    const menuItems = [
        { text: 'NEW CAREER', y: 95 },
        { text: 'ROSTER', y: 115 },
        { text: 'SETTINGS', y: 135 },
        { text: 'CREDITS', y: 155 }
    ];

    menuItems.forEach((item, i) => {
        const isHover = selectedMenuIndex === i;
        const color = isHover ? '#fff' : '#0f0';
        const prefix = isHover ? '> ' : '  ';
        drawPixelText(prefix + item.text, canvas.width / 2, item.y, 8, color);
    });

    drawPixelText('v0.2', canvas.width - 8, canvas.height - 8, 5, '#444', 'right');
}

function drawRoster(dt) {
    ctx.fillStyle = '#0a1a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawPixelText('TEAM ROSTER', canvas.width / 2, 14, 10, '#0f0');
    drawPixelText('SELECT A PLAYER', canvas.width / 2, 28, 5, '#888');

    roster.forEach((p, i) => {
        const y = 42 + i * 12;
        const isSelected = i === selectedRosterIndex;
        if (isSelected) {
            ctx.fillStyle = '#1a3a1a';
            ctx.fillRect(8, y - 5, canvas.width - 16, 12);
        }
        const color = isSelected ? '#fff' : '#0f0';
        drawPixelText(`${p.pos}`, 20, y, 6, '#aaa', 'left');
        drawPixelText(p.name, 50, y, 6, color, 'left');
        drawPixelText(`${p.ovr}`, 280, y, 6, color, 'right');
    });

    drawPixelText('ENTER: VIEW  ESC: BACK', canvas.width / 2, canvas.height - 10, 5, '#666');
}

function drawPlayerView(dt) {
    if (!selectedPlayer) return;
    const p = selectedPlayer;

    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawPixelText(p.name, canvas.width / 2, 14, 9, '#0f0');
    drawPixelText(`${p.pos}  •  OVR ${p.ovr}  •  AGE ${p.age}`, canvas.width / 2, 28, 5, '#aaa');

    const spriteX = 70;
    const spriteY = 90;
    let frame = 0;

    if (celebrationType) {
        celebrationTimer += dt;
        if (celebrationType === 'td') {
            frame = 3;
            const bounce = Math.sin(celebrationTimer / 80) * 4;
            drawPlayerSprite(spriteX, spriteY + bounce, p.teamColor, frame, 2.2);
            for (let i = 0; i < 12; i++) {
                ctx.fillStyle = `hsl(${(i * 40 + animationFrame * 3) % 360}, 80%, 60%)`;
                const cx = spriteX + Math.sin(i + celebrationTimer / 100) * 40;
                const cy = 40 + (celebrationTimer / 15 + i * 10) % 100;
                ctx.fillRect(cx, cy, 2, 2);
            }
            drawPixelText('TOUCHDOWN!', canvas.width / 2, 160, 8, '#ff0');
        } else if (celebrationType === 'sack') {
            frame = 4;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.2);
            drawPixelText('SACK!', canvas.width / 2, 160, 10, '#f44');
        } else if (celebrationType === 'firstdown') {
            frame = 5;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.2);
            drawPixelText('FIRST DOWN!', canvas.width / 2, 160, 8, '#0ff');
        }

        if (celebrationTimer > 2200) {
            celebrationType = null;
            celebrationTimer = 0;
        }
    } else {
        frame = Math.floor(animationFrame / 20) % 2 === 0 ? 0 : 1;
        drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.2);
    }

    const sx = 150;
    const stats = [
        { label: 'SPEED', val: p.spd },
        { label: 'STRENGTH', val: p.str },
        { label: 'THROW', val: p.thr },
        { label: 'AWARE', val: p.awr }
    ];

    stats.forEach((s, i) => {
        const y = 55 + i * 22;
        drawPixelText(s.label, sx, y, 5, '#888', 'left');
        ctx.fillStyle = '#222';
        ctx.fillRect(sx + 55, y - 4, 90, 8);
        const fill = (s.val / 100) * 90;
        ctx.fillStyle = s.val >= 90 ? '#0f0' : s.val >= 80 ? '#af0' : '#fa0';
        ctx.fillRect(sx + 55, y - 4, fill, 8);
        drawPixelText(String(s.val), sx + 150, y, 5, '#fff', 'left');
    });

    if (!celebrationType) {
        drawPixelText('1:TD  2:SACK  3:1ST DOWN', canvas.width / 2, 175, 5, '#0a0');
        drawPixelText('ESC: BACK TO ROSTER', canvas.width / 2, canvas.height - 8, 5, '#666');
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
        if (y > 85 && y < 105) selectMenuItem(0);
        else if (y > 105 && y < 125) selectMenuItem(1);
        else if (y > 125 && y < 145) selectMenuItem(2);
        else if (y > 145 && y < 165) selectMenuItem(3);
    }

    if (currentState === STATES.ROSTER) {
        const idx = Math.floor((y - 37) / 12);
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
    ctx.imageSmoothingEnabled = false;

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
