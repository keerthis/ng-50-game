# 🎨 Pixel Mosaic Reveal - Birthday Party Game

A multiplayer browser game where players work together to reveal a hidden photo by moving around a grid. Perfect for birthday parties!

## 🎮 Game Features

- **Multiplayer Real-time Gameplay**: Multiple players can join and play simultaneously
- **Regular Players**: Move around the grid like Snake/Pac-Man to reveal tiles
- **Hero Mode**: Special golden avatar for the birthday person (username: `HERO50`)
- **Grey Blockers**: Obstacles that only the hero can pass through
- **Win Condition**: Reveal 100% of the image to trigger birthday celebration
- **Mobile Support**: On-screen D-pad for mobile devices
- **Responsive Design**: Works on desktop, tablet, and mobile

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- A photo of your colleague (for the background image)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Add the Birthday Photo

**IMPORTANT**: Replace the placeholder image with your colleague's photo.

1. Find a good photo of the birthday person
2. Rename it to `hero.png` (or any name you prefer)
3. Place it in the `public/` folder
4. Open `public/game.js` and find this line (around line 79):

```javascript
this.load.image('bg', 'https://placehold.co/800x600/4A90E2/FFFFFF?text=Happy+50th+Birthday');
```

5. Replace it with:

```javascript
this.load.image('bg', 'hero.png');
```

**Image Tips**:
- Recommended size: 800x600 pixels (or similar 4:3 ratio)
- Formats: PNG, JPG, or JPEG
- Keep file size under 2MB for faster loading

### 3. Run the Server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

### 4. Open the Game

Open your browser and go to:
```
http://localhost:3000
```

## 🎉 Party Setup Strategy

### For the Venue:

1. **Host Screen** (Main Display):
   - Connect a laptop to the TV/Projector
   - Open the game and log in as "Spectator" or just leave it running
   - This shows everyone the progress of revealing the photo

2. **Birthday Person's Device**:
   - Give them a dedicated iPad or laptop
   - Have them log in with username: `HERO50`
   - They'll get the special golden avatar and can break through grey blockers

3. **Guests' Devices**:
   - Create a QR code pointing to your game URL (see below)
   - Print and display the QR code at the venue
   - Guests scan and join on their phones

### Creating a QR Code:

You'll need to make your game accessible on your local network:

1. Find your computer's local IP address:

**Windows**:
```bash
ipconfig
```
Look for "IPv4 Address" (e.g., 192.168.1.100)

**Mac/Linux**:
```bash
ifconfig | grep inet
```
Look for something like 192.168.1.100

2. The game URL will be: `http://YOUR_IP:3000` (e.g., `http://192.168.1.100:3000`)

3. Generate QR Code:
   - Go to [QR Code Generator](https://www.qr-code-generator.com/)
   - Enter your URL
   - Download and print the QR code

## 🎮 How to Play

### Regular Players:
- Move around the grid using arrow keys (desktop) or on-screen D-pad (mobile)
- As you move, you "eat" the black tiles, revealing the photo underneath
- Grey blockers will stop you - wait for the hero to break them!

### Hero Player (HERO50):
- Larger golden avatar that stands out
- Can pass through grey blockers to free trapped players
- Help coordinate the team to reveal the entire image

### Win Condition:
- When 100% of the image is revealed
- "Happy 50th Birthday!" banner drops with confetti animation
- Celebration time! 🎉

## 🛠️ Technical Details

### File Structure:
```
ng-50-game/
├── server.js           # Express + Socket.io backend
├── package.json        # Dependencies
├── public/
│   ├── index.html     # Main HTML page
│   ├── game.js        # Phaser 3 game logic
│   ├── style.css      # Responsive styling
│   └── hero.png       # YOUR PHOTO GOES HERE
└── README.md          # This file
```

### Technology Stack:
- **Backend**: Node.js, Express, Socket.io
- **Frontend**: Phaser 3, Vanilla JavaScript
- **Real-time Communication**: WebSockets (Socket.io)

### Game Configuration:

You can modify these values in `server.js`:

```javascript
const GRID_SIZE = 20;        // Grid dimensions (20x20 = 400 tiles)
const NUM_BLOCKERS = 5;      // Number of grey blockers
```

And in `public/game.js`:

```javascript
const TILE_SIZE = 40;        // Size of each tile in pixels
```

## 🌐 Deploying Online (Optional)

Want to make the game accessible from anywhere? Deploy it online:

### Option 1: Heroku
1. Create a Heroku account
2. Install Heroku CLI
3. Deploy:
```bash
heroku create birthday-game
git push heroku main
```

### Option 2: Railway
1. Go to [Railway.app](https://railway.app/)
2. Connect your GitHub repo
3. Deploy automatically

### Option 3: Glitch
1. Go to [Glitch.com](https://glitch.com/)
2. Import from GitHub
3. Share the URL

## 🐛 Troubleshooting

### Game won't start:
- Make sure Node.js is installed: `node --version`
- Check if port 3000 is available
- Try a different port: `PORT=8080 npm start`

### Image not showing:
- Verify the image is in `public/` folder
- Check the filename matches in `game.js`
- Make sure the image format is supported (PNG, JPG, JPEG)

### Mobile controls not working:
- Ensure you're using a touch device
- Try refreshing the page
- Check if JavaScript is enabled

### Players can't connect:
- Make sure all devices are on the same WiFi network
- Check your firewall settings
- Verify the IP address is correct

## 🎨 Customization Ideas

### Change the Grid Size:
Edit `GRID_SIZE` in `server.js` (both server and client must match)

### Add More Blockers:
Increase `NUM_BLOCKERS` in `server.js`

### Change Hero Username:
Search for `'HERO50'` in both files and replace with your custom name

### Modify Colors:
Edit the color values in `public/game.js`:
- Hero color: `0xFFD700` (gold)
- Regular player: `0x00FF00` (green)
- Blocker color: `0x808080` (gray)

### Birthday Message:
Edit the banner text in `public/index.html`:
```html
<h1 class="birthday-banner">🎉 Happy 50th Birthday! 🎉</h1>
```

## 📱 Mobile Optimization

The game automatically detects mobile devices and shows:
- On-screen D-pad controls
- Responsive layout
- Touch-friendly buttons

## 🎭 Admin Features

### Reset the Game:
Currently hidden in the code. To enable the reset button for testing:

In `public/index.html`, remove the `hidden` class from:
```html
<button id="resetBtn" class="hidden">Play Again (Admin)</button>
```

## 📝 License

MIT License - Feel free to use and modify for your party!

## 🙏 Credits

Built with:
- [Phaser 3](https://phaser.io/) - Game framework
- [Socket.io](https://socket.io/) - Real-time communication
- [Express](https://expressjs.com/) - Web server

---

**Have a fantastic 50th birthday party! 🎂🎉**

For issues or questions, check the console logs or modify the code as needed.
