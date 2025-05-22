// Main game class and logic
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false; // Pixel art style
        
        // Game state
        this.state = 'title'; // title, player_mode_select, campaign_select, character_select, arena_select, fighting, game_over
        this.gameMode = null; // 'campaign', '1player' or '2player'
        this.player1 = null;
        this.player2 = null;
        this.arena = null;
        this.winner = null;
        this.aiDifficulty = 'normal'; // easy, normal, hard
        
        // Campaign system
        this.campaignProgress = parseInt(localStorage.getItem('philosophicalFighterProgress') || '0');
        this.currentCampaignLevel = 0;
        this.campaignOpponents = ['wittgenstein', 'sartre', 'foucault', 'zizek', 'nietzsche', 'kant', 'descartes', 'socrates'];
        this.selectedCampaignLevel = null;
        
        // Game timing
        this.gameTimer = 99;
        this.gameTimerInterval = null;
        this.lastTime = 0;
        this.frameRate = 60;
        this.frameInterval = 1000 / this.frameRate;
        
        // Input handling
        this.keys = {};
        this.player1Selection = null;
        this.player2Selection = null;
        this.arenaSelection = null;
        this.currentCharacterIndex = 0;
        this.currentArenaIndex = 0;
        this.selectionPhase = 1; // 1 for player 1, 2 for player 2
        
        // Visual effects
        this.effects = [];
        this.projectiles = [];
        
        // Initialize
        this.initializeInput();
        this.startGameLoop();
        
        // Start title music immediately
        setTimeout(() => {
            audioManager.playMusic('dies_irae');
        }, 100);
    }

    initializeInput() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            this.handleKeyPress(e.code);
            
            // Resume audio context on first interaction
            audioManager.resumeAudioContext();
        });

        // Mode selection click handlers
        document.querySelectorAll('.mode-slot').forEach((slot) => {
            slot.addEventListener('click', () => {
                if (this.state === 'player_mode_select') {
                    this.gameMode = slot.dataset.mode;
                    audioManager.playSound('menuConfirm');
                    
                    if (this.gameMode === 'campaign') {
                        this.state = 'campaign_select';
                        this.showScreen('campaignSelect');
                        this.updateCampaignDisplay();
                    } else {
                        // Update character selection UI based on mode
                        if (this.gameMode === '1player') {
                            document.getElementById('opponentSelection').textContent = 'Computer: Random Fighter';
                        } else {
                            document.getElementById('opponentSelection').textContent = 'Player 2: Select Fighter';
                        }
                        
                        this.state = 'character_select';
                        this.showScreen('characterSelect');
                    }
                }
            });
        });

        // Campaign level selection handlers
        document.querySelectorAll('.tower-level').forEach((level, index) => {
            level.addEventListener('click', () => {
                if (this.state === 'campaign_select' && index <= this.campaignProgress) {
                    // Clear previous selections
                    document.querySelectorAll('.tower-level').forEach(l => l.classList.remove('selected'));
                    
                    // Select this level
                    level.classList.add('selected');
                    this.selectedCampaignLevel = index;
                    this.currentCampaignLevel = index;
                    
                    // Enable character selection button
                    document.getElementById('selectCharacterBtn').disabled = false;
                    audioManager.playSound('menuSelect');
                }
            });
        });

        // Campaign controls
        document.getElementById('selectCharacterBtn').addEventListener('click', () => {
            if (this.selectedCampaignLevel !== null) {
                this.state = 'character_select';
                this.showScreen('characterSelect');
                
                // Set opponent for campaign
                this.player2Selection = this.campaignOpponents[this.selectedCampaignLevel];
                document.getElementById('opponentSelection').textContent = `Opponent: ${characterData[this.player2Selection].displayName}`;
                
                audioManager.playSound('menuConfirm');
            }
        });

        document.getElementById('backToModeBtn').addEventListener('click', () => {
            this.state = 'player_mode_select';
            this.showScreen('playerModeSelect');
            audioManager.playSound('menuSelect');
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Character selection click handlers
        document.querySelectorAll('.character-slot').forEach((slot, index) => {
            slot.addEventListener('click', () => {
                if (this.state === 'character_select') {
                    const character = slot.dataset.character;
                    audioManager.playSound('menuSelect');
                    
                    if (this.selectionPhase === 1) {
                        this.player1Selection = character;
                        document.getElementById('playerSelection').textContent = `Player 1: ${characterData[character].displayName}`;
                        slot.classList.add('selected');
                        
                        if (this.gameMode === '1player') {
                            // AI selects random character
                            this.selectAICharacter();
                            // Move to arena selection immediately
                            setTimeout(() => {
                                this.state = 'arena_select';
                                this.showScreen('arenaSelect');
                                audioManager.playSound('menuConfirm');
                            }, 1000);
                        } else {
                            this.selectionPhase = 2;
                        }
                    } else if (this.selectionPhase === 2 && character !== this.player1Selection) {
                        this.player2Selection = character;
                        document.getElementById('opponentSelection').textContent = `Player 2: ${characterData[character].displayName}`;
                        slot.classList.add('selected');
                        
                        // Both players selected, move to arena selection
                        setTimeout(() => {
                            this.state = 'arena_select';
                            this.showScreen('arenaSelect');
                            audioManager.playSound('menuConfirm');
                        }, 1000);
                    }
                }
            });
        });

        // Arena selection click handlers
        document.querySelectorAll('.arena-slot').forEach((slot) => {
            slot.addEventListener('click', () => {
                if (this.state === 'arena_select') {
                    const arena = slot.dataset.arena;
                    this.arenaSelection = arena;
                    audioManager.playSound('menuConfirm');
                    
                    // Start the fight
                    setTimeout(() => {
                        this.startFight();
                    }, 500);
                }
            });
        });
    }

    handleKeyPress(keyCode) {
        switch (this.state) {
            case 'title':
                if (keyCode === 'Space') {
                    this.state = 'player_mode_select';
                    this.showScreen('playerModeSelect');
                    audioManager.stopMusic();
                    audioManager.playSound('menuConfirm');
                }
                break;
                
            case 'game_over':
                if (keyCode === 'Space') {
                    this.resetGame();
                }
                break;
        }
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    startFight() {
        // Create characters
        this.player1 = createCharacter(this.player1Selection);
        
        if (this.gameMode === 'campaign') {
            this.player2 = createCharacter(this.campaignOpponents[this.currentCampaignLevel]);
            // Increase AI difficulty as campaign progresses
            this.setCampaignDifficulty();
        } else if (this.gameMode === '1player') {
            this.player2 = createCharacter(this.selectAICharacter());
        } else {
            this.player2 = createCharacter(this.player2Selection);
        }
        
        // Position characters
        this.player1.x = 200;
        this.player1.y = 450;
        this.player1.facing = 1;
        
        this.player2.x = 800;
        this.player2.y = 450;
        this.player2.facing = -1;
        
        // Create arena
        this.arena = createArena(this.arenaSelection);
        
        // Update UI
        document.getElementById('player1Name').textContent = this.player1.displayName;
        document.getElementById('player2Name').textContent = this.player2.displayName;
        
        // Start game
        this.state = 'fighting';
        this.showScreen('gameScreen');
        this.gameTimer = 99;
        this.startGameTimer();
        
        // Play fight music
        audioManager.playMusic('fight');
        audioManager.playSound('roundStart');
    }

    startGameTimer() {
        this.gameTimerInterval = setInterval(() => {
            this.gameTimer--;
            document.getElementById('gameTimer').textContent = this.gameTimer.toString().padStart(2, '0');
            
            if (this.gameTimer <= 10) {
                audioManager.playSound('timeWarning');
            }
            
            if (this.gameTimer <= 0) {
                this.endGame('time');
            }
        }, 1000);
    }

    update(deltaTime) {
        if (this.state !== 'fighting') return;
        
        // Update characters
        if (this.player1) {
            this.updatePlayerInput(this.player1, 1);
            this.player1.update();
        }
        
        if (this.player2) {
            if (this.gameMode === '1player') {
                this.updateAI(this.player2);
            } else {
                this.updatePlayerInput(this.player2, 2);
            }
            this.player2.update();
        }
        
        // Check for collisions
        this.checkCollisions();
        
        // Update effects and projectiles
        this.updateEffects();
        this.updateProjectiles();
        
        // Check win conditions
        this.checkWinConditions();
        
        // Update health bars
        this.updateHealthBars();
    }

    updatePlayerInput(player, playerNum) {
        if (playerNum === 1) {
            // Player 1 controls: WASD + JK
            if (this.keys['KeyA']) player.moveLeft();
            if (this.keys['KeyD']) player.moveRight();
            if (this.keys['KeyW']) player.jump();
            if (this.keys['KeyS']) player.block();
            else player.stopBlocking();
            
            if (this.keys['KeyJ'] && !this.keys['KeyJ_processed']) {
                player.performBasicAttack();
                this.keys['KeyJ_processed'] = true;
                setTimeout(() => { this.keys['KeyJ_processed'] = false; }, 200);
            }
            
            if (this.keys['KeyK'] && !this.keys['KeyK_processed']) {
                player.performSpecialAttack();
                this.keys['KeyK_processed'] = true;
                setTimeout(() => { this.keys['KeyK_processed'] = false; }, 500);
            }
            
            if (!this.keys['KeyA'] && !this.keys['KeyD']) {
                player.stopMoving();
            }
        } else {
            // Player 2 controls: Arrow keys + NM
            if (this.keys['ArrowLeft']) player.moveLeft();
            if (this.keys['ArrowRight']) player.moveRight();
            if (this.keys['ArrowUp']) player.jump();
            if (this.keys['ArrowDown']) player.block();
            else player.stopBlocking();
            
            if (this.keys['KeyN'] && !this.keys['KeyN_processed']) {
                player.performBasicAttack();
                this.keys['KeyN_processed'] = true;
                setTimeout(() => { this.keys['KeyN_processed'] = false; }, 200);
            }
            
            if (this.keys['KeyM'] && !this.keys['KeyM_processed']) {
                player.performSpecialAttack();
                this.keys['KeyM_processed'] = true;
                setTimeout(() => { this.keys['KeyM_processed'] = false; }, 500);
            }
            
            if (!this.keys['ArrowLeft'] && !this.keys['ArrowRight']) {
                player.stopMoving();
            }
        }
    }

    checkCollisions() {
        if (!this.player1 || !this.player2) return;
        
        // Check if players are attacking each other
        if (this.player1.isAttacking && !this.player1.hasHit) {
            const attackRange = this.player1.getAttackRange();
            const player2Hitbox = this.player2.getHitbox();
            
            if (this.boxCollision(attackRange, player2Hitbox)) {
                const damage = this.player1.currentAction === 'special' ? 
                    this.player1.specialPower : this.player1.attackPower;
                this.player2.takeDamage(damage, this.player1);
                this.player1.hasHit = true;
                
                // Create hit effect
                this.addEffect('hit', this.player2.x + this.player2.width/2, this.player2.y + this.player2.height/2);
            }
        }
        
        if (this.player2.isAttacking && !this.player2.hasHit) {
            const attackRange = this.player2.getAttackRange();
            const player1Hitbox = this.player1.getHitbox();
            
            if (this.boxCollision(attackRange, player1Hitbox)) {
                const damage = this.player2.currentAction === 'special' ? 
                    this.player2.specialPower : this.player2.attackPower;
                this.player1.takeDamage(damage, this.player2);
                this.player2.hasHit = true;
                
                // Create hit effect
                this.addEffect('hit', this.player1.x + this.player1.width/2, this.player1.y + this.player1.height/2);
            }
        }
        
        // Reset hit flags when not attacking
        if (!this.player1.isAttacking) this.player1.hasHit = false;
        if (!this.player2.isAttacking) this.player2.hasHit = false;
    }

    boxCollision(box1, box2) {
        return box1.x < box2.x + box2.width &&
               box1.x + box1.width > box2.x &&
               box1.y < box2.y + box2.height &&
               box1.y + box1.height > box2.y;
    }

    checkWinConditions() {
        if (!this.player1 || !this.player2) return;
        
        if (this.player1.health <= 0) {
            this.endGame('player2');
        } else if (this.player2.health <= 0) {
            this.endGame('player1');
        }
    }

    endGame(winner) {
        this.state = 'game_over';
        clearInterval(this.gameTimerInterval);
        audioManager.stopMusic();
        
        let winnerText = '';
        let winnerQuote = '';
        
        if (winner === 'player1') {
            winnerText = `${this.player1.displayName} WINS!`;
            winnerQuote = this.player1.quote;
            audioManager.playSound('victory');
        } else if (winner === 'player2') {
            winnerText = `${this.player2.displayName} WINS!`;
            winnerQuote = this.player2.quote;
            audioManager.playSound('victory');
        } else if (winner === 'time') {
            if (this.player1.health > this.player2.health) {
                winnerText = `${this.player1.displayName} WINS BY TIME!`;
                winnerQuote = this.player1.quote;
            } else if (this.player2.health > this.player1.health) {
                winnerText = `${this.player2.displayName} WINS BY TIME!`;
                winnerQuote = this.player2.quote;
            } else {
                winnerText = 'DRAW!';
                winnerQuote = 'The eternal struggle continues...';
            }
            audioManager.playSound('defeat');
        }
        
        document.getElementById('winnerText').textContent = winnerText;
        document.getElementById('winnerQuote').textContent = `"${winnerQuote}"`;
        
        setTimeout(() => {
            this.showScreen('gameOver');
        }, 2000);
    }

    updateHealthBars() {
        if (this.player1) {
            const healthPercent = (this.player1.health / this.player1.maxHealth) * 100;
            document.getElementById('player1Health').style.width = `${healthPercent}%`;
        }
        
        if (this.player2) {
            const healthPercent = (this.player2.health / this.player2.maxHealth) * 100;
            document.getElementById('player2Health').style.width = `${healthPercent}%`;
        }
    }

    addEffect(type, x, y) {
        const effect = {
            type: type,
            x: x,
            y: y,
            life: 60, // Effect duration in frames
            maxLife: 60,
            sprite: spriteManager.createSpecialEffect(type, x, y)
        };
        this.effects.push(effect);
    }

    updateEffects() {
        for (let i = this.effects.length - 1; i >= 0; i--) {
            const effect = this.effects[i];
            effect.life--;
            
            if (effect.life <= 0) {
                this.effects.splice(i, 1);
            }
        }
    }

    updateProjectiles() {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            projectile.x += projectile.velocityX;
            projectile.y += projectile.velocityY;
            projectile.life--;
            
            if (projectile.life <= 0 || projectile.x < 0 || projectile.x > this.canvas.width) {
                this.projectiles.splice(i, 1);
            }
        }
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.state !== 'fighting') return;
        
        // Render arena
        if (this.arena) {
            this.arena.render(this.ctx, this.canvas);
        }
        
        // Render characters
        if (this.player1) this.player1.render(this.ctx);
        if (this.player2) this.player2.render(this.ctx);
        
        // Render effects
        this.renderEffects();
        
        // Render projectiles
        this.renderProjectiles();
        
        // Render foreground elements
        if (this.arena) {
            this.arena.renderForeground(this.ctx, this.canvas);
        }
    }

    renderEffects() {
        this.effects.forEach(effect => {
            if (effect.sprite) {
                const alpha = effect.life / effect.maxLife;
                this.ctx.save();
                this.ctx.globalAlpha = alpha;
                this.ctx.drawImage(effect.sprite, effect.x - effect.sprite.width/2, effect.y - effect.sprite.height/2);
                this.ctx.restore();
            }
        });
    }

    renderProjectiles() {
        this.projectiles.forEach(projectile => {
            if (projectile.sprite) {
                this.ctx.drawImage(projectile.sprite, projectile.x, projectile.y);
            }
        });
    }

    startGameLoop() {
        const gameLoop = (currentTime) => {
            const deltaTime = currentTime - this.lastTime;
            
            if (deltaTime >= this.frameInterval) {
                this.update(deltaTime);
                this.render();
                this.lastTime = currentTime - (deltaTime % this.frameInterval);
            }
            
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
    }

    selectAICharacter() {
        // AI selects a random character (excluding player 1's choice)
        const characters = Object.keys(characterData);
        const availableCharacters = characters.filter(char => char !== this.player1Selection);
        const randomIndex = Math.floor(Math.random() * availableCharacters.length);
        this.player2Selection = availableCharacters[randomIndex];
        
        document.getElementById('opponentSelection').textContent = `Computer: ${characterData[this.player2Selection].displayName}`;
        
        // Visually highlight the AI's selection
        setTimeout(() => {
            const aiSlot = document.querySelector(`[data-character="${this.player2Selection}"]`);
            if (aiSlot) {
                aiSlot.classList.add('selected');
            }
        }, 500);
    }

    updateAI(aiPlayer) {
        if (!this.player1 || aiPlayer.isStunned) return;
        
        const distance = Math.abs(aiPlayer.x - this.player1.x);
        const aiReactionTime = this.getAIReactionTime();
        
        // AI decision making based on distance and situation
        if (distance > 200) {
            // Move closer to player
            if (aiPlayer.x < this.player1.x) {
                aiPlayer.moveRight();
            } else {
                aiPlayer.moveLeft();
            }
        } else if (distance < 80) {
            // Too close - back away or attack
            if (Math.random() < 0.7) {
                // Attack
                if (Math.random() < 0.3 && aiPlayer.specialCooldown === 0) {
                    aiPlayer.performSpecialAttack();
                } else {
                    aiPlayer.performBasicAttack();
                }
            } else {
                // Back away
                if (aiPlayer.x < this.player1.x) {
                    aiPlayer.moveLeft();
                } else {
                    aiPlayer.moveRight();
                }
            }
        } else {
            // Medium range - strategic decisions
            const playerIsAttacking = this.player1.isAttacking;
            
            if (playerIsAttacking && Math.random() < 0.4) {
                // Block incoming attack
                aiPlayer.block();
            } else if (Math.random() < 0.3) {
                // Jump over potential low attacks
                aiPlayer.jump();
            } else if (Math.random() < 0.5) {
                // Move closer for attack
                if (aiPlayer.x < this.player1.x) {
                    aiPlayer.moveRight();
                } else {
                    aiPlayer.moveLeft();
                }
            } else {
                // Stay and potentially attack
                if (Math.random() < 0.4) {
                    if (Math.random() < 0.2 && aiPlayer.specialCooldown === 0) {
                        aiPlayer.performSpecialAttack();
                    } else {
                        aiPlayer.performBasicAttack();
                    }
                }
            }
        }
        
        // AI health-based strategy
        if (aiPlayer.health < 30) {
            // Desperate mode - more aggressive
            if (Math.random() < 0.6 && aiPlayer.specialCooldown === 0) {
                aiPlayer.performSpecialAttack();
            }
        }
        
        // Stop blocking after a random time
        if (aiPlayer.isBlocking && Math.random() < 0.1) {
            aiPlayer.stopBlocking();
        }
    }

    getAIReactionTime() {
        switch (this.aiDifficulty) {
            case 'easy': return 300;
            case 'normal': return 200;
            case 'hard': return 100;
            default: return 200;
        }
    }

    resetGame() {
        // Reset game state
        this.state = 'title';
        this.gameMode = null;
        this.player1 = null;
        this.player2 = null;
        this.arena = null;
        this.winner = null;
        this.gameTimer = 99;
        this.player1Selection = null;
        this.player2Selection = null;
        this.arenaSelection = null;
        this.selectionPhase = 1;
        this.effects = [];
        this.projectiles = [];
        
        // Clear intervals
        if (this.gameTimerInterval) {
            clearInterval(this.gameTimerInterval);
        }
        
        // Reset UI
        document.querySelectorAll('.character-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        
        document.getElementById('playerSelection').textContent = 'Player 1: Select Fighter';
        document.getElementById('opponentSelection').textContent = 'Player 2: Select Fighter';
        
        // Show title screen
        this.showScreen('titleScreen');
        audioManager.playMusic('dies_irae');
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const game = new Game();
    
    // Make game globally accessible for debugging
    window.game = game;
});
