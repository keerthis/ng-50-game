// Socket.io connection
let socket = io();

// Game configuration
const GRID_SIZE = 20;
const TILE_SIZE = 40; // pixels

// Game state
let game;
let username = '';
let isHero = false;
let playerX = 0;
let playerY = 0;

// DOM elements
const loginScreen = document.getElementById('loginScreen');
const gameScreen = document.getElementById('gameScreen');
const winScreen = document.getElementById('winScreen');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('usernameInput');
const playerNameEl = document.getElementById('playerName');
const heroIndicator = document.getElementById('heroIndicator');
const revealPercentageEl = document.getElementById('revealPercentage');
const mobileControls = document.getElementById('mobileControls');
const resetBtn = document.getElementById('resetBtn');

// Detect mobile device
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           window.innerWidth < 768;
}

// Login handler
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    username = usernameInput.value.trim();

    if (username) {
        loginScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');

        playerNameEl.textContent = username;

        // Show mobile controls if on mobile
        if (isMobile()) {
            mobileControls.classList.remove('hidden');
        }

        // Emit join event to server
        socket.emit('playerJoin', { username });
    }
});

// Phaser game configuration
const config = {
    type: Phaser.AUTO,
    width: GRID_SIZE * TILE_SIZE,
    height: GRID_SIZE * TILE_SIZE,
    parent: 'gameContainer',
    backgroundColor: '#000000',
    scene: {
        preload: preload,
        create: create,
        update: update
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

// Game objects
let tiles = [];
let players = {};
let blockers = [];
let cursors;
let backgroundImage;

function preload() {
    // ⚠️ IMPORTANT: Replace this placeholder with your colleague's photo!
    // Put the photo in the public/ folder and name it 'hero.png'
    // Then change the line below to:
    // this.load.image('bg', 'hero.png');
    this.load.image('bg', 'https://placehold.co/800x600/4A90E2/FFFFFF?text=Happy+50th+Birthday');
}

function create() {
    // Add background image
    backgroundImage = this.add.image(400, 300, 'bg');
    backgroundImage.setDisplaySize(GRID_SIZE * TILE_SIZE, GRID_SIZE * TILE_SIZE);
    backgroundImage.setOrigin(0.5, 0.5);
    backgroundImage.setPosition(
        (GRID_SIZE * TILE_SIZE) / 2,
        (GRID_SIZE * TILE_SIZE) / 2
    );

    // Create grid of black tiles
    tiles = [];
    for (let y = 0; y < GRID_SIZE; y++) {
        tiles[y] = [];
        for (let x = 0; x < GRID_SIZE; x++) {
            const tile = this.add.rectangle(
                x * TILE_SIZE + TILE_SIZE / 2,
                y * TILE_SIZE + TILE_SIZE / 2,
                TILE_SIZE - 2,
                TILE_SIZE - 2,
                0x000000
            );
            tile.setAlpha(1);
            tiles[y][x] = tile;
        }
    }

    // Enable keyboard input
    cursors = this.input.keyboard.createCursorKeys();

    // Add WASD keys as alternative
    this.input.keyboard.on('keydown-W', () => movePlayer('up'));
    this.input.keyboard.on('keydown-A', () => movePlayer('left'));
    this.input.keyboard.on('keydown-S', () => movePlayer('down'));
    this.input.keyboard.on('keydown-D', () => movePlayer('right'));
}

function update() {
    // Handle arrow key input
    if (Phaser.Input.Keyboard.JustDown(cursors.up)) {
        movePlayer('up');
    } else if (Phaser.Input.Keyboard.JustDown(cursors.down)) {
        movePlayer('down');
    } else if (Phaser.Input.Keyboard.JustDown(cursors.left)) {
        movePlayer('left');
    } else if (Phaser.Input.Keyboard.JustDown(cursors.right)) {
        movePlayer('right');
    }
}

function movePlayer(direction) {
    let newX = playerX;
    let newY = playerY;

    switch (direction) {
        case 'up':
            newY = Math.max(0, playerY - 1);
            break;
        case 'down':
            newY = Math.min(GRID_SIZE - 1, playerY + 1);
            break;
        case 'left':
            newX = Math.max(0, playerX - 1);
            break;
        case 'right':
            newX = Math.min(GRID_SIZE - 1, playerX + 1);
            break;
    }

    // Only send if position changed
    if (newX !== playerX || newY !== playerY) {
        playerX = newX;
        playerY = newY;
        socket.emit('playerMove', { x: playerX, y: playerY });
    }
}

// Mobile D-pad controls
document.querySelectorAll('.dpad-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const direction = e.target.getAttribute('data-direction');
        movePlayer(direction);
    });

    // Prevent scrolling on mobile
    btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const direction = e.target.getAttribute('data-direction');
        movePlayer(direction);
    });
});

// Socket.io event handlers
socket.on('gameState', (data) => {
    console.log('Received game state:', data);

    isHero = data.isHero;

    if (isHero) {
        heroIndicator.classList.remove('hidden');
        playerNameEl.style.color = '#FFD700';
    }

    // Update grid based on server state
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (data.gridState[y][x]) {
                if (tiles[y] && tiles[y][x]) {
                    tiles[y][x].setAlpha(0);
                }
            }
        }
    }

    // Create blockers
    data.blockers.forEach(blocker => {
        createBlocker(blocker.x, blocker.y);
    });

    // Create other players
    Object.values(data.players).forEach(player => {
        if (player.id !== socket.id) {
            createOtherPlayer(player);
        }
    });

    // Update percentage
    revealPercentageEl.textContent = Math.floor(data.revealPercentage);
});

socket.on('tileRevealed', (data) => {
    const { x, y } = data;
    if (tiles[y] && tiles[y][x]) {
        // Animate tile disappearing
        game.scene.scenes[0].tweens.add({
            targets: tiles[y][x],
            alpha: 0,
            duration: 200,
            ease: 'Power2'
        });
    }
});

socket.on('revealUpdate', (data) => {
    revealPercentageEl.textContent = Math.floor(data.revealPercentage);
});

socket.on('playerJoined', (player) => {
    console.log('Player joined:', player);
    createOtherPlayer(player);
});

socket.on('playerMoved', (data) => {
    const { id, x, y } = data;

    if (id === socket.id) {
        // This is us, already handled locally
        return;
    }

    // Update other player's position
    if (players[id]) {
        const playerSprite = players[id];
        game.scene.scenes[0].tweens.add({
            targets: playerSprite,
            x: x * TILE_SIZE + TILE_SIZE / 2,
            y: y * TILE_SIZE + TILE_SIZE / 2,
            duration: 100,
            ease: 'Linear'
        });
    }
});

socket.on('playerLeft', (data) => {
    console.log('Player left:', data);
    if (players[data.id]) {
        players[data.id].destroy();
        delete players[data.id];
    }
});

socket.on('moveBlocked', (data) => {
    console.log('Move blocked at', data);
    // Revert position (already prevented on client, but just in case)
});

socket.on('gameWon', (data) => {
    console.log('Game won!', data);
    revealPercentageEl.textContent = '100';

    // Show win screen after a short delay
    setTimeout(() => {
        gameScreen.classList.add('hidden');
        winScreen.classList.remove('hidden');
        createConfetti();
    }, 1000);
});

socket.on('gameReset', (data) => {
    console.log('Game reset');
    location.reload();
});

// Create blocker visual
function createBlocker(x, y) {
    const scene = game.scene.scenes[0];
    const blocker = scene.add.rectangle(
        x * TILE_SIZE + TILE_SIZE / 2,
        y * TILE_SIZE + TILE_SIZE / 2,
        TILE_SIZE - 4,
        TILE_SIZE - 4,
        0x808080
    );
    blocker.setDepth(10);
    blocker.setAlpha(0.9);

    // Add border
    const graphics = scene.add.graphics();
    graphics.lineStyle(3, 0x404040);
    graphics.strokeRect(
        x * TILE_SIZE + 2,
        y * TILE_SIZE + 2,
        TILE_SIZE - 4,
        TILE_SIZE - 4
    );
    graphics.setDepth(10);

    blockers.push(blocker);
}

// Create other player's avatar
function createOtherPlayer(player) {
    const scene = game.scene.scenes[0];
    const color = player.isHero ? 0xFFD700 : 0x00FF00;
    const size = player.isHero ? TILE_SIZE * 1.5 : TILE_SIZE * 0.8;

    const playerSprite = scene.add.circle(
        player.x * TILE_SIZE + TILE_SIZE / 2,
        player.y * TILE_SIZE + TILE_SIZE / 2,
        size / 2,
        color
    );

    playerSprite.setDepth(20);

    // Add player name text
    const nameText = scene.add.text(
        player.x * TILE_SIZE + TILE_SIZE / 2,
        player.y * TILE_SIZE - 10,
        player.username,
        {
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 4, y: 2 }
        }
    );
    nameText.setOrigin(0.5);
    nameText.setDepth(20);

    playerSprite.nameText = nameText;

    players[player.id] = playerSprite;

    // Make sprite pulsate if hero
    if (player.isHero) {
        scene.tweens.add({
            targets: playerSprite,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
}

// Confetti animation
function createConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];

    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
        container.appendChild(confetti);
    }
}

// Reset button (for admin/testing)
resetBtn.addEventListener('click', () => {
    socket.emit('resetGame');
});

// Start the game when socket is ready
socket.on('connect', () => {
    console.log('Connected to server');
});

// Initialize Phaser after user joins
socket.on('gameState', (data) => {
    if (!game) {
        game = new Phaser.Game(config);
    }
});
