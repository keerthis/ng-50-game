const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Game state
const GRID_SIZE = 20;
const NUM_BLOCKERS = 5;

// Initialize grid (false = covered, true = revealed)
const gridState = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));

// Grey blockers positions (fixed for all players)
const blockers = [];

// Generate random blocker positions
function generateBlockers() {
    blockers.length = 0; // Clear existing
    const used = new Set();

    while (blockers.length < NUM_BLOCKERS) {
        const x = Math.floor(Math.random() * GRID_SIZE);
        const y = Math.floor(Math.random() * GRID_SIZE);
        const key = `${x},${y}`;

        // Don't place blockers at starting position (0,0) or too close
        if (!used.has(key) && !(x < 2 && y < 2)) {
            blockers.push({ x, y });
            used.add(key);
        }
    }
}

// Initialize blockers
generateBlockers();

// Track connected players
const players = {};

// Calculate reveal percentage
function getRevealPercentage() {
    let revealed = 0;
    let total = GRID_SIZE * GRID_SIZE;

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (gridState[y][x]) revealed++;
        }
    }

    return (revealed / total) * 100;
}

io.on('connection', (socket) => {
    console.log(`New player connected: ${socket.id}`);

    socket.on('playerJoin', (data) => {
        const { username } = data;
        const isHero = username.toUpperCase() === 'HERO50';

        // Create player object
        players[socket.id] = {
            id: socket.id,
            username: username,
            x: 0,
            y: 0,
            isHero: isHero
        };

        console.log(`${username} joined as ${isHero ? 'HERO' : 'regular player'}`);

        // Send initial game state to the new player
        socket.emit('gameState', {
            gridState: gridState,
            blockers: blockers,
            players: players,
            isHero: isHero,
            revealPercentage: getRevealPercentage()
        });

        // Notify all other players about the new player
        socket.broadcast.emit('playerJoined', players[socket.id]);
    });

    socket.on('playerMove', (data) => {
        const player = players[socket.id];
        if (!player) return;

        const { x, y } = data;

        // Validate move is within bounds
        if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) {
            return;
        }

        // Check if position has a blocker (only matters for non-heroes)
        if (!player.isHero) {
            const hasBlocker = blockers.some(b => b.x === x && b.y === y);
            if (hasBlocker) {
                // Don't allow the move
                socket.emit('moveBlocked', { x, y });
                return;
            }
        }

        // Update player position
        player.x = x;
        player.y = y;

        // Reveal the tile
        if (!gridState[y][x]) {
            gridState[y][x] = true;

            // Broadcast the revealed tile to all clients
            io.emit('tileRevealed', { x, y });

            // Check win condition
            const revealPercentage = getRevealPercentage();
            if (revealPercentage >= 100) {
                io.emit('gameWon', {
                    revealPercentage: 100,
                    winner: player.username
                });
            } else {
                io.emit('revealUpdate', { revealPercentage });
            }
        }

        // Broadcast player position to all clients
        io.emit('playerMoved', {
            id: socket.id,
            x: x,
            y: y
        });
    });

    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);

        if (players[socket.id]) {
            const username = players[socket.id].username;
            delete players[socket.id];

            // Notify all players
            io.emit('playerLeft', { id: socket.id, username: username });
        }
    });

    // Admin command to reset the game
    socket.on('resetGame', () => {
        // Clear grid
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                gridState[y][x] = false;
            }
        }

        // Generate new blockers
        generateBlockers();

        // Reset all player positions
        Object.values(players).forEach(player => {
            player.x = 0;
            player.y = 0;
        });

        // Broadcast reset to all clients
        io.emit('gameReset', {
            gridState: gridState,
            blockers: blockers,
            players: players
        });

        console.log('Game reset by admin');
    });
});

server.listen(PORT, () => {
    console.log(`🎮 Pixel Mosaic Reveal Game running on http://localhost:${PORT}`);
    console.log(`📊 Grid Size: ${GRID_SIZE}x${GRID_SIZE}`);
    console.log(`🚧 Grey Blockers: ${NUM_BLOCKERS}`);
    console.log(`👑 Hero Username: HERO50`);
});
