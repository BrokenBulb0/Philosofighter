# PhilosoFighter 🥊🧠

A Street Fighter-style 2D fighting game featuring famous philosophers with special attacks based on their philosophical ideas. Battle through the ages with authentic 8-bit pixel art, immersive sound effects, and Mozart's Dies Irae on the title screen!

## 🎮 Game Features

- **8 Iconic Philosophers**: From ancient Socrates to modern Žižek
- **Authentic Character Design**: Each philosopher has distinctive features, clothing, and animations
- **Philosophical Special Attacks**: Unique moves based on each thinker's ideas
- **Multiple Game Modes**: 1 Player vs AI or 2 Player local multiplayer
- **4 Themed Arenas**: Fight in iconic locations from The Matrix to Plato's Academy
- **8-bit Audio**: Retro sound effects and Mozart's Dies Irae intro music
- **Smart AI**: Challenging computer opponents with strategic behavior
- **Responsive Design**: Works on desktop and mobile devices

## 🏛️ Characters

### **Socrates** (470-399 BCE)
- **Appearance**: Balding with curly hair, full beard, Greek toga
- **Basic Attack**: Questioning Jab
- **Special**: Socratic Method - Confuses opponents with swirling questions
- **Philosophy**: "The unexamined life is not worth living"

### **Nietzsche** (1844-1900)
- **Appearance**: Wild hair, famous mustache, 19th century coat
- **Basic Attack**: Hammer Strike
- **Special**: Will to Power - Temporary power boost with lightning effects
- **Philosophy**: "What does not kill me makes me stronger"

### **Kant** (1724-1804)
- **Appearance**: Powdered wig, blue eyes, formal Prussian wear
- **Basic Attack**: Duty Punch
- **Special**: Categorical Imperative - Area effect based on moral law
- **Philosophy**: "Act only according to maxims you could will to be universal laws"

### **Žižek** (1949-present)
- **Appearance**: Messy hair, thick glasses, casual red shirt
- **Basic Attack**: Ideological Slap
- **Special**: Pure Ideology! - Chaotic reality-disrupting attack
- **Philosophy**: "The big Other doesn't exist"

### **Foucault** (1926-1984)
- **Appearance**: Bald with side hair, stern expression, black turtleneck
- **Basic Attack**: Disciplinary Gaze
- **Special**: Panopticon - Surveillance attack affecting entire screen
- **Philosophy**: "Where there is power, there is resistance"

### **Descartes** (1596-1650)
- **Appearance**: Long 17th century hair, small beard, purple doublet
- **Basic Attack**: Methodical Doubt
- **Special**: Cogito Ergo Sum - Self-reflection attack that also heals
- **Philosophy**: "I think, therefore I am"

### **Sartre** (1905-1980)
- **Appearance**: Balding, thick round glasses, pipe, black sweater
- **Basic Attack**: Existential Crisis
- **Special**: Radical Freedom - Temporary invincibility from all constraints
- **Philosophy**: "Hell is other people"

### **Wittgenstein** (1889-1951)
- **Appearance**: Side-parted hair, piercing blue eyes, academic jacket
- **Basic Attack**: Language Confusion
- **Special**: Language Game - Linguistic paradoxes confuse opponents
- **Philosophy**: "Whereof one cannot speak, thereof one must be silent"

## 🏟️ Arenas

1. **The Matrix** - Digital reality with falling code and glitch effects
2. **Ancient Library** - Classical columns, scrolls, and towering bookshelves
3. **Parisian Café** - Existentialist hangout with animated coffee steam
4. **Plato's Academy** - Ancient Greek setting with olive trees and statues

## 🎯 Setup Instructions

### Quick Start (Recommended)
1. **Download** or clone this repository
2. **Open a terminal** in the project directory
3. **Start the web server**:
   ```bash
   python3 -m http.server 5000
   ```
4. **Open your browser** and go to `http://localhost:5000`
5. **Start playing!** Press Space to begin

### Alternative Setup Methods

#### Using Node.js
```bash
npx http-server -p 5000
```

#### Using PHP
```bash
php -S localhost:5000
```

#### Using Python 2
```bash
python -m SimpleHTTPServer 5000
```

### System Requirements
- **Modern web browser** (Chrome, Firefox, Safari, Edge)
- **JavaScript enabled**
- **Web Audio API support** (for sound effects)
- **Local web server** (for file loading)

## 🎮 How to Play

### Game Controls

#### Player 1 Controls
- **Movement**: W (up/jump), A (left), S (down/block), D (right)
- **Basic Attack**: J
- **Special Attack**: K

#### Player 2 Controls (2-Player Mode)
- **Movement**: Arrow Keys (↑ jump, ← left, ↓ block, → right)
- **Basic Attack**: N
- **Special Attack**: M

### Game Flow

1. **Title Screen**: Press Space to start, enjoy Dies Irae music
2. **Mode Selection**: Choose 1 Player (vs AI) or 2 Players (vs Human)
3. **Character Selection**: 
   - In 1 Player: Choose your fighter, AI picks randomly
   - In 2 Players: Both players select characters
4. **Arena Selection**: Pick your battlefield
5. **Fight**: Battle for 99 seconds or until knockout
6. **Victory**: Winner displays their philosophical quote

### Combat System

- **Basic Attacks**: Fast, low damage, short range
- **Special Attacks**: Powerful, unique effects, longer cooldown
- **Blocking**: Hold block button to reduce incoming damage
- **Jumping**: Avoid low attacks and reposition
- **Health System**: 100 HP, no regeneration
- **Timer**: 99 seconds per round

### AI Behavior

The computer opponent features sophisticated AI that:
- Adapts strategy based on distance and health
- Blocks incoming attacks
- Uses special moves strategically
- Becomes more aggressive when low on health
- Provides a challenging but fair experience

## 🎨 Technical Details

### Architecture
- **Pure JavaScript** - No external libraries or frameworks
- **HTML5 Canvas** - 2D graphics rendering with pixel art styling
- **Web Audio API** - 8-bit style sound generation
- **Responsive CSS** - Adapts to different screen sizes
- **Module-based** - Clean separation of game systems

### File Structure
```
philosophical-fighter/
├── index.html          # Main game page
├── styles.css          # 8-bit styling and responsive design
├── game.js             # Core game logic and state management
├── characters.js       # Fighter definitions and abilities
├── sprites.js          # Pixel art generation and animations
├── arenas.js           # Fighting stage backgrounds
├── audio.js            # 8-bit sound effects and music
└── README.md           # This file
```

### Performance Features
- **60 FPS targeting** using requestAnimationFrame
- **Pixel-perfect rendering** with disabled anti-aliasing
- **Efficient sprite generation** with canvas-based pixel art
- **Optimized collision detection** using bounding boxes
- **Memory-conscious** audio generation without external files

## 🎵 Audio Features

- **Dies Irae by Mozart** - 8-bit arrangement on title screen
- **Dynamic Fight Music** - Layered 8-bit composition with drums and harmony
- **Character-Specific Sounds** - Unique audio for each philosopher's abilities
- **Retro Sound Effects** - Authentic 8-bit style using Web Audio API

## 🔧 Customization

### Adding New Characters
1. Add character data to `characters.js`
2. Create sprite patterns in `sprites.js`
3. Add unique sound effects in `audio.js`
4. Update character selection screen in `index.html`

### Modifying AI Difficulty
Edit the `getAIReactionTime()` method in `game.js`:
- Easy: 300ms reaction time
- Normal: 200ms reaction time  
- Hard: 100ms reaction time

### Creating New Arenas
1. Add arena data to `arenas.js`
2. Implement background rendering method
3. Add arena preview to selection screen

## 🐛 Troubleshooting

### Common Issues

**No sound playing:**
- Check if browser supports Web Audio API
- Try clicking somewhere to resume audio context
- Ensure you're not on a mobile device with silent mode

**Game not loading:**
- Make sure you're running a local web server
- Check browser console for errors
- Verify all files are in the same directory

**Characters look wrong:**
- Clear browser cache and reload
- Check if JavaScript is enabled
- Try a different modern browser

**AI not working:**
- Ensure you selected "1 Player" mode
- Check browser console for JavaScript errors
- Try refreshing the page

### Browser Compatibility
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+
- ❌ Internet Explorer (not supported)

## 🎯 Tips for Players

### Combat Strategy
1. **Learn Special Attacks** - Each has unique properties and timing
2. **Master Blocking** - Reduces damage significantly
3. **Use Distance** - Control space with movement and jumping
4. **Watch Cooldowns** - Special attacks have recovery time
5. **Study Opponents** - AI patterns become recognizable over time

### Character Recommendations
- **Beginners**: Socrates (balanced), Kant (defensive)
- **Aggressive Players**: Nietzsche (high damage), Žižek (chaotic)
- **Strategic Players**: Foucault (range), Wittgenstein (speed)
- **Advanced Players**: Descartes (healing), Sartre (invincibility)

## 🎨 Development Philosophy

This game celebrates both the intellectual legacy of great philosophers and the golden age of 8-bit gaming. Each character's moves reflect their actual philosophical contributions, making this both entertaining and educational.

The pixel art style pays homage to classic fighting games while the philosophical theme adds intellectual depth. Every detail, from Socrates' snub nose to Žižek's glasses, aims for historical accuracy within the constraints of retro aesthetics.

## 🤝 Contributing

Want to add more philosophers or features? Contributions are welcome! The codebase is designed to be easily extensible with new characters, arenas, and game modes.

## 📜 Credits

- **Game Design & Programming**: Created with vanilla JavaScript and Web Audio API
- **Character Inspiration**: The brilliant minds of philosophical history
- **Musical Arrangement**: 8-bit adaptation of Mozart's Dies Irae
- **Art Style**: Inspired by classic Street Fighter and retro arcade games

---

**"The unexamined game is not worth playing."** - Socrates (probably)

Enjoy battling through the greatest ideas in human history! 🧠⚔️