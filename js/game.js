// Winter Bowl - Retro American Football Game
// Made by Winter

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 640;
canvas.height = 360;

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

// Music
let menuMusic = null;
let musicEnabled = true;

// Your team (QB is the player)
const teamRoster = [
    { name: "YOU", pos: "QB", ovr: 85, spd: 72, str: 68, thr: 88, awr: 80, age: 22, teamColor: "#1a5fb4", isPlayer: true },
    { name: "MARCUS COLE", pos: "RB", ovr: 88, spd: 93, str: 82, thr: 40, awr: 85, age: 24, teamColor: "#1a5fb4" },
    { name: "TYRONE BLAKE", pos: "WR", ovr: 90, spd: 95, str: 60, thr: 35, awr: 88, age: 23, teamColor: "#1a5fb4" },
    { name: "DEVON HALE", pos: "WR", ovr: 85, spd: 91, str: 58, thr: 30, awr: 82, age: 25, teamColor: "#1a5fb4" },
    { name: "KYLE STONE", pos: "TE", ovr: 84, spd: 72, str: 88, thr: 45, awr: 80, age: 27, teamColor: "#1a5fb4" },
    { name: "ANDRE CROSS", pos: "OL", ovr: 87, spd: 55, str: 95, thr: 20, awr: 86, age: 29, teamColor: "#1a5fb4" },
    { name: "LEON PARKS", pos: "DL", ovr: 89, spd: 70, str: 92, thr: 25, awr: 84, age: 28, teamColor: "#1a5fb4" },
    { name: "RAY VANCE", pos: "LB", ovr: 86, spd: 82, str: 85, thr: 30, awr: 87, age: 26, teamColor: "#1a5fb4" },
    { name: "CHRIS MOON", pos: "CB", ovr: 91, spd: 96, str: 62, thr: 25, awr: 89, age: 24, teamColor: "#1a5fb4" },
    { name: "SAMUEL RIVERS", pos: "S", ovr: 83, spd: 88, str: 70, thr: 30, awr: 85, age: 25, teamColor: "#1a5fb4" }
];

function drawText(text, x, y, size = 16, color = '#ffffff', align = 'center') {
    ctx.save();
    ctx.font = `bold ${size}px "Press Start 2P", system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillText(text, x + 2, y + 2);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// Classic pixel art football player (big head, chunky, Retro Bowl / Tecmo style)
function drawPlayerSprite(x, y, color, frame = 0, scale = 1, facingRight = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facingRight ? scale : -scale, scale);

    const skin = '#f5c89a';
    const pants = '#222222';
    const helmet = color;
    const jersey = color;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-12, 26, 24, 5);

    // Legs
    ctx.fillStyle = pants;
    if (frame === 1) {
        ctx.fillRect(-9, 12, 7, 15);
        ctx.fillRect(2, 8, 7, 19);
    } else if (frame === 2) {
        ctx.fillRect(-9, 8, 7, 19);
        ctx.fillRect(2, 12, 7, 15);
    } else if (frame === 3) { // celebrate arms up
        ctx.fillRect(-8, 12, 6, 15);
        ctx.fillRect(2, 12, 6, 15);
    } else if (frame === 4) { // sack
        ctx.fillRect(-11, 10, 8, 17);
        ctx.fillRect(3, 10, 8, 17);
    } else {
        ctx.fillRect(-8, 12, 6, 15);
        ctx.fillRect(2, 12, 6, 15);
    }

    // Body
    ctx.fillStyle = jersey;
    ctx.fillRect(-11, -2, 22, 16);

    // Arms
    ctx.fillStyle = skin;
    if (frame === 3) {
        ctx.fillRect(-17, -20, 6, 16);
        ctx.fillRect(11, -20, 6, 16);
    } else if (frame === 4) {
        ctx.fillRect(-20, 0, 10, 6);
        ctx.fillRect(10, 0, 10, 6);
    } else if (frame === 5) {
        ctx.fillRect(-16, 0, 5, 11);
        ctx.fillRect(10, -12, 15, 5);
    } else {
        ctx.fillRect(-16, 0, 5, 12);
        ctx.fillRect(11, 0, 5, 12);
    }

    // Helmet (big classic pixel head)
    ctx.fillStyle = helmet;
    ctx.fillRect(-12, -22, 24, 18);

    // Visor
    ctx.fillStyle = '#111111';
    ctx.fillRect(-10, -19, 20, 7);

    // Facemask
    ctx.fillStyle = '#dddddd';
    ctx.fillRect(-8, -12, 16, 2);
    ctx.fillRect(-6, -10, 12, 2);

    // Number
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 10);

    ctx.restore();
}

// Classic pixel football
function drawFootball(cx, cy, scale = 1, rotation = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // White tips
    ctx.fillStyle = '#f0f0f0';
    ctx.beginPath();
    ctx.ellipse(-13, 0, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13, 0, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Laces
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    for (let i = -4; i <= 4; i += 2) {
        ctx.beginPath();
        ctx.moveTo(i, -3);
        ctx.lineTo(i, 3);
        ctx.stroke();
    }

    ctx.restore();
}

function loadAssets() {
    return new Promise((resolve) => {
        try {
            menuMusic = new Audio('assets/menu-music.mp3');
            menuMusic.loop = true;
            menuMusic.volume = 0.4;
        } catch (e) {
            menuMusic = null;
        }

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 16 + 9;
            loadingProgress = Math.min(progress, 100);
            if (loadingProgress >= 100) {
                clearInterval(interval);
                setTimeout(resolve, 250);
            }
        }, 60);
    });
}

function playMenuMusic() {
    if (menuMusic && musicEnabled) {
        menuMusic.play().catch(() => {});
    }
}

function stopMenuMusic() {
    if (menuMusic) {
        menuMusic.pause();
        menuMusic.currentTime = 0;
    }
}

function drawLoading(dt) {
    ctx.fillStyle = '#0a1a0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Animated field lines
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 2;
    for (let x = 20; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    drawText('WINTER BOWL', canvas.width / 2, 100, 28, '#7CFC00');
    drawText('RETRO FOOTBALL', canvas.width / 2, 135, 13, '#5aaa5a');

    const dots = '.'.repeat(Math.floor(animationFrame / 10) % 4);
    drawText('LOADING' + dots, canvas.width / 2, 200, 14, '#ffffff');

    // Progress bar
    const barW = 280, barH = 14;
    const barX = (canvas.width - barW) / 2;
    const barY = 230;

    ctx.fillStyle = '#111';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = '#7CFC00';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);
    ctx.fillStyle = '#7CFC00';
    ctx.fillRect(barX + 2, barY + 2, (loadingProgress / 100) * (barW - 4), barH - 4);

    drawText(Math.floor(loadingProgress) + '%', canvas.width / 2, 265, 12, '#aaa');
}

function drawCredits(dt) {
    creditsTimer += dt;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floating pixels
    ctx.fillStyle = 'rgba(124, 252, 0, 0.15)';
    for (let i = 0; i < 20; i++) {
        const x = (i * 61 + animationFrame * 0.4) % canvas.width;
        const y = (i * 37 + 20) % canvas.height;
        ctx.fillRect(x, y, 3, 3);
    }

    const alpha = Math.min(creditsTimer / 600, 1);
    ctx.globalAlpha = alpha;

    drawText('WINTER BOWL', canvas.width / 2, 90, 26, '#7CFC00');
    drawText('MADE BY WINTER', canvas.width / 2, 150, 16, '#ffffff');

    drawText('MAIN MENU THEME', canvas.width / 2, 210, 11, '#888');
    drawText('BOLANDS BEATZ', canvas.width / 2, 235, 14, '#7CFC00');

    if (creditsTimer > 1000) {
        const pulse = 0.55 + Math.sin(creditsTimer / 220) * 0.45;
        ctx.globalAlpha = alpha * pulse;
        drawText('PRESS ANY KEY OR CLICK', canvas.width / 2, 310, 12, '#7CFC00');
    }

    ctx.globalAlpha = 1;
}

function drawMainMenu(dt) {
    // Lively field background
    ctx.fillStyle = '#0b2214';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Moving field lines for life
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    const offset = (animationFrame * 0.4) % 50;
    for (let x = -20 + offset; x < canvas.width + 20; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    // Title
    drawText('WINTER BOWL', canvas.width / 2, 48, 28, '#7CFC00');
    drawText('RETRO AMERICAN FOOTBALL', canvas.width / 2, 78, 11, '#5aaa5a');

    // Animated football
    const ballY = 115 + Math.sin(animationFrame * 0.08) * 6;
    const ballRot = Math.sin(animationFrame * 0.05) * 0.3;
    drawFootball(canvas.width / 2, ballY, 1.1, ballRot);

    // Decorative players on sides (lively)
    const leftFrame = Math.floor(animationFrame / 12) % 2 === 0 ? 1 : 2;
    const rightFrame = Math.floor((animationFrame + 6) / 12) % 2 === 0 ? 1 : 2;
    drawPlayerSprite(90, 145, '#1a5fb4', leftFrame, 1.6, true);
    drawPlayerSprite(550, 145, '#c01c28', rightFrame, 1.6, false);

    // Centered menu
    const menuItems = [
        { text: 'NEW CAREER', y: 195 },
        { text: 'ROSTER', y: 235 },
        { text: 'SETTINGS', y: 275 },
        { text: 'CREDITS', y: 315 }
    ];

    menuItems.forEach((item, i) => {
        const isHover = selectedMenuIndex === i;
        const boxW = 260;
        const boxX = (canvas.width - boxW) / 2;

        if (isHover) {
            ctx.fillStyle = 'rgba(124, 252, 0, 0.15)';
            ctx.fillRect(boxX, item.y - 16, boxW, 32);
            ctx.strokeStyle = '#7CFC00';
            ctx.lineWidth = 2;
            ctx.strokeRect(boxX, item.y - 16, boxW, 32);
        }

        const color = isHover ? '#ffffff' : '#7CFC00';
        const prefix = isHover ? '▶ ' : '  ';
        drawText(prefix + item.text, canvas.width / 2, item.y, 15, color);
    });

    drawText('v0.5', canvas.width - 16, canvas.height - 14, 10, '#444', 'right');
}

function drawRoster(dt) {
    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawText('YOUR TEAM', canvas.width / 2, 26, 20, '#7CFC00');
    drawText('CUSTOMIZE YOUR QB  •  VIEW ROSTER', canvas.width / 2, 50, 11, '#888');

    teamRoster.forEach((p, i) => {
        const y = 78 + i * 24;
        const isSelected = i === selectedRosterIndex;

        if (isSelected) {
            ctx.fillStyle = 'rgba(124, 252, 0, 0.15)';
            ctx.fillRect(40, y - 11, canvas.width - 80, 22);
            ctx.strokeStyle = '#7CFC00';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(40, y - 11, canvas.width - 80, 22);
        }

        const color = isSelected ? '#ffffff' : '#bbbbbb';
        const nameColor = p.isPlayer ? '#7CFC00' : color;

        drawText(p.pos, 60, y, 12, '#7CFC00', 'left');
        drawText(p.name, 120, y, 12, nameColor, 'left');
        drawText(String(p.ovr), canvas.width - 60, y, 13, isSelected ? '#7CFC00' : '#888', 'right');
    });

    drawText('↑↓ SELECT   ENTER VIEW / EDIT   ESC BACK', canvas.width / 2, canvas.height - 16, 10, '#555');
}

function drawPlayerView(dt) {
    if (!selectedPlayer) return;
    const p = selectedPlayer;

    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const title = p.isPlayer ? p.name + '  (YOU)' : p.name;
    drawText(title, canvas.width / 2, 26, 18, '#7CFC00');
    drawText(p.pos + '   •   OVR ' + p.ovr + '   •   AGE ' + p.age, canvas.width / 2, 50, 11, '#aaa');

    // Sprite
    const spriteX = 150;
    const spriteY = 180;
    let frame = 0;

    if (celebrationType) {
        celebrationTimer += dt;
        if (celebrationType === 'td') {
            frame = 3;
            const bounce = Math.sin(celebrationTimer / 90) * 5;
            drawPlayerSprite(spriteX, spriteY + bounce, p.teamColor, frame, 2.8);
            drawText('TOUCHDOWN!', canvas.width / 2, 300, 16, '#ffdd00');
        } else if (celebrationType === 'sack') {
            frame = 4;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
            drawText('SACK!', canvas.width / 2, 300, 18, '#ff4444');
        } else if (celebrationType === 'firstdown') {
            frame = 5;
            drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
            drawText('FIRST DOWN!', canvas.width / 2, 300, 16, '#00e5ff');
        }

        if (celebrationTimer > 2000) {
            celebrationType = null;
            celebrationTimer = 0;
        }
    } else {
        frame = Math.floor(animationFrame / 16) % 2 === 0 ? 0 : 1;
        drawPlayerSprite(spriteX, spriteY, p.teamColor, frame, 2.8);
    }

    // Stats
    const sx = 310;
    const stats = [
        { label: 'SPEED', val: p.spd },
        { label: 'STRENGTH', val: p.str },
        { label: 'THROW', val: p.thr },
        { label: 'AWARENESS', val: p.awr }
    ];

    stats.forEach((s, i) => {
        const y = 95 + i * 40;
        drawText(s.label, sx, y, 11, '#888', 'left');

        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(sx + 110, y - 7, 150, 14);

        const fillW = (s.val / 100) * 150;
        ctx.fillStyle = s.val >= 90 ? '#7CFC00' : s.val >= 80 ? '#c0ff00' : '#ffaa00';
        ctx.fillRect(sx + 110, y - 7, fillW, 14);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 110, y - 7, 150, 14);

        drawText(String(s.val), sx + 270, y, 12, '#fff', 'left');
    });

    if (!celebrationType) {
        if (p.isPlayer) {
            drawText('THIS IS YOU  •  CUSTOMIZE COMING SOON', canvas.width / 2, 320, 11, '#7CFC00');
        }
        drawText('1 TD   2 SACK   3 1ST DOWN     ESC BACK', canvas.width / 2, canvas.height - 16, 10, '#555');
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
    selectedRosterIndex = 0; // Always start on YOU (the QB)
    celebrationType = null;
}

function goToPlayerView(player) {
    selectedPlayer = player;
    currentState = STATES.PLAYER_VIEW;
    celebrationType = null;
    celebrationTimer = 0;
}

function handleInput(e) {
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
            selectedRosterIndex = (selectedRosterIndex - 1 + teamRoster.length) % teamRoster.length;
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            selectedRosterIndex = (selectedRosterIndex + 1) % teamRoster.length;
        } else if (e.key === 'Enter' || e.key === ' ') {
            goToPlayerView(teamRoster[selectedRosterIndex]);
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
            alert('NEW CAREER coming soon!\n\nYou will create your QB and start the season.');
            break;
        case 1:
            goToRoster();
            break;
        case 2:
            alert('SETTINGS coming soon.\n\nAdd menu music at:\nassets/menu-music.mp3');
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

    if (menuMusic && menuMusic.paused && musicEnabled) {
        playMenuMusic();
    }

    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (e.clientY - rect.top) * scaleY;

    if (currentState === STATES.MAIN_MENU) {
        if (y > 179 && y < 211) selectMenuItem(0);
        else if (y > 219 && y < 251) selectMenuItem(1);
        else if (y > 259 && y < 291) selectMenuItem(2);
        else if (y > 299 && y < 331) selectMenuItem(3);
    }

    if (currentState === STATES.ROSTER) {
        const idx = Math.floor((y - 67) / 24);
        if (idx >= 0 && idx < teamRoster.length) {
            selectedRosterIndex = idx;
            goToPlayerView(teamRoster[idx]);
        }
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (currentState !== STATES.MAIN_MENU) return;
    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (e.clientY - rect.top) * scaleY;

    if (y > 179 && y < 211) selectedMenuIndex = 0;
    else if (y > 219 && y < 251) selectedMenuIndex = 1;
    else if (y > 259 && y < 291) selectedMenuIndex = 2;
    else if (y > 299 && y < 331) selectedMenuIndex = 3;
});

window.addEventListener('keydown', handleInput);

function gameLoop(timestamp) {
    const dt = timestamp - lastTime || 16;
    lastTime = timestamp;
    animationFrame++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false; // Keep it pixelated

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
