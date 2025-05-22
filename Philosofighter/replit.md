# Philosophical Fighter - Game Architecture

## Overview

Philosophical Fighter is a 2D fighting game that pits famous philosophers against each other in arcade-style combat. The game features pixel art aesthetics, 8-bit audio, and philosophical-themed special attacks. Built with vanilla JavaScript and HTML5 Canvas, it runs as a web-based application with retro gaming sensibilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a **client-side only architecture** with vanilla JavaScript and HTML5 Canvas for rendering. The game follows a component-based structure with separate modules for different game systems:

- **Game Engine**: Main game loop with 60fps targeting using requestAnimationFrame
- **State Management**: Simple state machine handling game screens (title, character select, arena select, fighting, game over)
- **Rendering System**: Canvas-based 2D graphics with pixel art styling
- **Audio System**: Web Audio API for 8-bit style sound effects and music
- **Input System**: Keyboard-based controls with event listeners

### Key Components

1. **Game Controller** (`game.js`): Core game logic, state management, and main game loop
2. **Character System** (`characters.js`): Fighter definitions with unique abilities and animations
3. **Arena System** (`arenas.js`): Fighting stage backgrounds with thematic elements
4. **Sprite Manager** (`sprites.js`): Handles character animations and visual effects
5. **Audio Manager** (`audio.js`): Manages sound effects and background music using Web Audio API
6. **UI Layer** (`index.html` + `styles.css`): Game screens and 8-bit styled interface

## Data Flow

1. **Game Initialization**: Load sprites, initialize audio context, set up input handlers
2. **State Transitions**: User input drives state changes (title → character select → arena select → fighting)
3. **Game Loop**: 60fps update cycle handling:
   - Input processing
   - Game state updates
   - Physics calculations
   - Collision detection
   - Animation updates
   - Audio triggers
   - Canvas rendering

4. **Character Selection**: Two-phase selection process for multiplayer matches
5. **Combat System**: Real-time fighting with special attacks, health management, and timer

## External Dependencies

- **Google Fonts**: Press Start 2P font for authentic 8-bit typography
- **Web Audio API**: Browser-native audio for sound effects and music generation
- **HTML5 Canvas**: 2D graphics rendering
- **No external libraries**: Pure vanilla JavaScript implementation

## Deployment Strategy

The application uses a **static web deployment** approach:

- **Development Server**: Python HTTP server on port 5000 for local development
- **Production Ready**: Can be deployed to any static web hosting service
- **No Backend Required**: Fully client-side application with no server dependencies
- **Cross-Platform**: Runs in any modern web browser with JavaScript support

### Architecture Decisions

**Problem**: Need for retro gaming aesthetics
**Solution**: Pure Canvas rendering with pixel art styling and Web Audio API for 8-bit sounds
**Rationale**: Maintains authentic retro feel without requiring external game engines

**Problem**: Character and arena variety
**Solution**: Class-based system with data-driven character and arena definitions
**Rationale**: Easy to extend with new characters and arenas, clean separation of data and logic

**Problem**: Audio without external libraries
**Solution**: Web Audio API with programmatically generated 8-bit style sounds
**Rationale**: Reduces dependencies while maintaining retro audio aesthetic

**Problem**: Game state management
**Solution**: Simple state machine with string-based states
**Rationale**: Lightweight and sufficient for the game's complexity level

The architecture prioritizes simplicity, performance, and retro authenticity while maintaining clean code organization and extensibility for future features.