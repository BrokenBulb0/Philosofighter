// Character definitions with philosophical attacks
class Character {
    constructor(name, data) {
        this.name = name;
        this.displayName = data.displayName;
        this.quote = data.quote;
        this.philosophy = data.philosophy;
        
        // Fighting stats
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.speed = data.speed || 5;
        this.attackPower = data.attackPower || 15;
        this.specialPower = data.specialPower || 25;
        
        // Position and state
        this.x = 0;
        this.y = 0;
        this.facing = 1; // 1 for right, -1 for left
        this.width = 64;
        this.height = 96;
        
        // Animation state
        this.currentAction = 'idle';
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.actionTimer = 0;
        
        // Special abilities
        this.basicAttack = data.basicAttack;
        this.specialAttack = data.specialAttack;
        this.specialCooldown = 0;
        this.maxSpecialCooldown = data.specialCooldownTime || 120; // 2 seconds at 60fps
        
        // Movement state
        this.velocityX = 0;
        this.velocityY = 0;
        this.isGrounded = true;
        this.isAttacking = false;
        this.isBlocking = false;
        this.isStunned = false;
        this.stunTimer = 0;
    }

    update() {
        // Update timers
        this.animationTimer++;
        if (this.actionTimer > 0) this.actionTimer--;
        if (this.specialCooldown > 0) this.specialCooldown--;
        if (this.stunTimer > 0) {
            this.stunTimer--;
            if (this.stunTimer === 0) {
                this.isStunned = false;
                this.currentAction = 'idle';
            }
        }

        // Update animation frame
        if (this.animationTimer >= 10) { // Change frame every 10 game ticks
            this.animationFrame = (this.animationFrame + 1) % 4;
            this.animationTimer = 0;
        }

        // Apply gravity
        if (!this.isGrounded) {
            this.velocityY += 0.8; // Gravity
        }

        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Ground collision
        const groundY = 450; // Ground level
        if (this.y >= groundY) {
            this.y = groundY;
            this.velocityY = 0;
            this.isGrounded = true;
        }

        // Screen boundaries
        this.x = Math.max(32, Math.min(1168 - this.width, this.x));

        // Reduce velocity (friction)
        this.velocityX *= 0.85;
    }

    moveLeft() {
        if (!this.isStunned && !this.isAttacking) {
            this.velocityX = -this.speed;
            this.facing = -1;
            if (this.currentAction === 'idle' || this.currentAction === 'walk') {
                this.currentAction = 'walk';
            }
        }
    }

    moveRight() {
        if (!this.isStunned && !this.isAttacking) {
            this.velocityX = this.speed;
            this.facing = 1;
            if (this.currentAction === 'idle' || this.currentAction === 'walk') {
                this.currentAction = 'walk';
            }
        }
    }

    jump() {
        if (!this.isStunned && this.isGrounded) {
            this.velocityY = -15;
            this.isGrounded = false;
        }
    }

    stopMoving() {
        if (!this.isAttacking && !this.isStunned) {
            this.currentAction = 'idle';
        }
    }

    performBasicAttack() {
        if (!this.isStunned && !this.isAttacking && this.actionTimer === 0) {
            this.isAttacking = true;
            this.currentAction = 'attack';
            this.actionTimer = 30; // Attack duration
            this.basicAttack.execute(this);
            audioManager.playSound('punch');
            
            // Reset to idle after attack
            setTimeout(() => {
                if (this.currentAction === 'attack') {
                    this.isAttacking = false;
                    this.currentAction = 'idle';
                }
            }, 500);
        }
    }

    performSpecialAttack() {
        if (!this.isStunned && !this.isAttacking && this.specialCooldown === 0 && this.actionTimer === 0) {
            this.isAttacking = true;
            this.currentAction = 'special';
            this.actionTimer = 60; // Special attack duration
            this.specialCooldown = this.maxSpecialCooldown;
            this.specialAttack.execute(this);
            
            // Reset to idle after special attack
            setTimeout(() => {
                if (this.currentAction === 'special') {
                    this.isAttacking = false;
                    this.currentAction = 'idle';
                }
            }, 1000);
        }
    }

    takeDamage(amount, attacker) {
        if (!this.isBlocking) {
            this.health = Math.max(0, this.health - amount);
            this.currentAction = 'hurt';
            this.isStunned = true;
            this.stunTimer = 20;
            audioManager.playSound('punch');
            
            // Knockback effect
            const knockbackDirection = this.x < attacker.x ? -1 : 1;
            this.velocityX = knockbackDirection * 8;
        } else {
            // Reduced damage when blocking
            this.health = Math.max(0, this.health - Math.floor(amount * 0.3));
            audioManager.playSound('block');
        }
    }

    block() {
        if (!this.isStunned && !this.isAttacking) {
            this.isBlocking = true;
        }
    }

    stopBlocking() {
        this.isBlocking = false;
    }

    render(ctx) {
        const sprite = spriteManager.getSprite(this.name, this.currentAction);
        if (sprite) {
            ctx.save();
            
            // Flip sprite if facing left
            if (this.facing === -1) {
                ctx.scale(-1, 1);
                ctx.drawImage(sprite, -this.x - this.width, this.y);
            } else {
                ctx.drawImage(sprite, this.x, this.y);
            }
            
            ctx.restore();
        }
        
        // Debug: Draw hitbox
        // ctx.strokeStyle = 'red';
        // ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    getAttackRange() {
        const range = 80;
        return {
            x: this.facing === 1 ? this.x + this.width : this.x - range,
            y: this.y,
            width: range,
            height: this.height
        };
    }
}

// Attack definitions
class Attack {
    constructor(name, damage, range, effect, soundEffect) {
        this.name = name;
        this.damage = damage;
        this.range = range;
        this.effect = effect;
        this.soundEffect = soundEffect;
    }

    execute(attacker) {
        if (this.soundEffect) {
            audioManager.playSound(this.soundEffect);
        }
        if (this.effect) {
            this.effect(attacker);
        }
    }
}

// Character data definitions
const characterData = {
    socrates: {
        displayName: "SOCRATES",
        quote: "The unexamined life is not worth living",
        philosophy: "Socratic Method",
        speed: 4,
        attackPower: 12,
        specialPower: 20,
        specialCooldownTime: 150,
        basicAttack: new Attack(
            "Questioning Jab",
            12,
            80,
            (attacker) => {
                // Create question mark effect
                game.addEffect('question', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Socratic Method",
            20,
            120,
            (attacker) => {
                // Confuse opponent with questions
                game.addEffect('socratic_method', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('socraticMethod');
            },
            'socraticMethod'
        )
    },

    nietzsche: {
        displayName: "NIETZSCHE",
        quote: "What does not kill me makes me stronger",
        philosophy: "Will to Power",
        speed: 6,
        attackPower: 18,
        specialPower: 30,
        specialCooldownTime: 180,
        basicAttack: new Attack(
            "Hammer Strike",
            18,
            70,
            (attacker) => {
                game.addEffect('lightning', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'kick'
        ),
        specialAttack: new Attack(
            "Will to Power",
            30,
            100,
            (attacker) => {
                // Temporary power boost
                attacker.attackPower *= 1.5;
                setTimeout(() => { attacker.attackPower /= 1.5; }, 3000);
                game.addEffect('will_to_power', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('willToPower');
            },
            'willToPower'
        )
    },

    kant: {
        displayName: "KANT",
        quote: "Act only according to maxims you could will to be universal laws",
        philosophy: "Categorical Imperative",
        speed: 3,
        attackPower: 15,
        specialPower: 25,
        specialCooldownTime: 120,
        basicAttack: new Attack(
            "Duty Punch",
            15,
            75,
            (attacker) => {
                game.addEffect('book', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Categorical Imperative",
            25,
            150,
            (attacker) => {
                // Area of effect attack based on moral law
                game.addEffect('categorical_imperative', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('categoricalImperative');
            },
            'categoricalImperative'
        )
    },

    zizek: {
        displayName: "ŽIŽEK",
        quote: "The big Other doesn't exist",
        philosophy: "Lacanian Psychoanalysis",
        speed: 5,
        attackPower: 16,
        specialPower: 28,
        specialCooldownTime: 160,
        basicAttack: new Attack(
            "Ideological Slap",
            16,
            70,
            (attacker) => {
                game.addEffect('ideology', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Pure Ideology!",
            28,
            110,
            (attacker) => {
                // Disorient opponent with ideology critique
                game.addEffect('ideology', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('ideology');
            },
            'ideology'
        )
    },

    foucault: {
        displayName: "FOUCAULT",
        quote: "Where there is power, there is resistance",
        philosophy: "Power/Knowledge",
        speed: 4,
        attackPower: 14,
        specialPower: 26,
        specialCooldownTime: 140,
        basicAttack: new Attack(
            "Disciplinary Gaze",
            14,
            90,
            (attacker) => {
                game.addEffect('panopticon', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Panopticon",
            26,
            200,
            (attacker) => {
                // Surveillance attack that affects entire screen
                game.addEffect('panopticon', 600, 300);
                audioManager.playSound('panopticon');
            },
            'panopticon'
        )
    },

    descartes: {
        displayName: "DESCARTES",
        quote: "I think, therefore I am",
        philosophy: "Cartesian Dualism",
        speed: 4,
        attackPower: 13,
        specialPower: 22,
        specialCooldownTime: 130,
        basicAttack: new Attack(
            "Methodical Doubt",
            13,
            85,
            (attacker) => {
                game.addEffect('cogito', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Cogito Ergo Sum",
            22,
            120,
            (attacker) => {
                // Self-reflection attack that also heals slightly
                attacker.health = Math.min(attacker.maxHealth, attacker.health + 5);
                game.addEffect('cogito', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('cogito');
            },
            'cogito'
        )
    },

    sartre: {
        displayName: "SARTRE",
        quote: "Hell is other people",
        philosophy: "Existentialism",
        speed: 5,
        attackPower: 17,
        specialPower: 27,
        specialCooldownTime: 170,
        basicAttack: new Attack(
            "Existential Crisis",
            17,
            75,
            (attacker) => {
                game.addEffect('existential_dread', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'kick'
        ),
        specialAttack: new Attack(
            "Radical Freedom",
            27,
            100,
            (attacker) => {
                // Freedom from all constraints - temporary invincibility
                attacker.isBlocking = true;
                setTimeout(() => { attacker.isBlocking = false; }, 2000);
                game.addEffect('existential_dread', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('existentialDread');
            },
            'existentialDread'
        )
    },

    wittgenstein: {
        displayName: "WITTGENSTEIN",
        quote: "Whereof one cannot speak, thereof one must be silent",
        philosophy: "Language Philosophy",
        speed: 6,
        attackPower: 11,
        specialPower: 24,
        specialCooldownTime: 110,
        basicAttack: new Attack(
            "Language Confusion",
            11,
            80,
            (attacker) => {
                game.addEffect('language_game', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
            },
            'punch'
        ),
        specialAttack: new Attack(
            "Language Game",
            24,
            140,
            (attacker) => {
                // Confuse opponent with linguistic paradoxes
                game.addEffect('language_game', attacker.x + attacker.width/2, attacker.y + attacker.height/2);
                audioManager.playSound('languageGame');
            },
            'languageGame'
        )
    }
};

// Factory function to create characters
function createCharacter(name) {
    const data = characterData[name];
    if (!data) {
        console.error(`Character ${name} not found`);
        return null;
    }
    return new Character(name, data);
}
