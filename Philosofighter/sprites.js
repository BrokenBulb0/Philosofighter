// Sprite management for 8-bit style characters and animations
class SpriteManager {
    constructor() {
        this.sprites = {};
        this.animations = {};
        this.initializeSprites();
    }

    initializeSprites() {
        // Character sprite definitions using pixel art patterns
        this.sprites = {
            socrates: {
                idle: this.createCharacterSprite('socrates', 'idle'),
                walk: this.createCharacterSprite('socrates', 'walk'),
                attack: this.createCharacterSprite('socrates', 'attack'),
                special: this.createCharacterSprite('socrates', 'special'),
                hurt: this.createCharacterSprite('socrates', 'hurt')
            },
            nietzsche: {
                idle: this.createCharacterSprite('nietzsche', 'idle'),
                walk: this.createCharacterSprite('nietzsche', 'walk'),
                attack: this.createCharacterSprite('nietzsche', 'attack'),
                special: this.createCharacterSprite('nietzsche', 'special'),
                hurt: this.createCharacterSprite('nietzsche', 'hurt')
            },
            kant: {
                idle: this.createCharacterSprite('kant', 'idle'),
                walk: this.createCharacterSprite('kant', 'walk'),
                attack: this.createCharacterSprite('kant', 'attack'),
                special: this.createCharacterSprite('kant', 'special'),
                hurt: this.createCharacterSprite('kant', 'hurt')
            },
            zizek: {
                idle: this.createCharacterSprite('zizek', 'idle'),
                walk: this.createCharacterSprite('zizek', 'walk'),
                attack: this.createCharacterSprite('zizek', 'attack'),
                special: this.createCharacterSprite('zizek', 'special'),
                hurt: this.createCharacterSprite('zizek', 'hurt')
            },
            foucault: {
                idle: this.createCharacterSprite('foucault', 'idle'),
                walk: this.createCharacterSprite('foucault', 'walk'),
                attack: this.createCharacterSprite('foucault', 'attack'),
                special: this.createCharacterSprite('foucault', 'special'),
                hurt: this.createCharacterSprite('foucault', 'hurt')
            },
            descartes: {
                idle: this.createCharacterSprite('descartes', 'idle'),
                walk: this.createCharacterSprite('descartes', 'walk'),
                attack: this.createCharacterSprite('descartes', 'attack'),
                special: this.createCharacterSprite('descartes', 'special'),
                hurt: this.createCharacterSprite('descartes', 'hurt')
            },
            sartre: {
                idle: this.createCharacterSprite('sartre', 'idle'),
                walk: this.createCharacterSprite('sartre', 'walk'),
                attack: this.createCharacterSprite('sartre', 'attack'),
                special: this.createCharacterSprite('sartre', 'special'),
                hurt: this.createCharacterSprite('sartre', 'hurt')
            },
            wittgenstein: {
                idle: this.createCharacterSprite('wittgenstein', 'idle'),
                walk: this.createCharacterSprite('wittgenstein', 'walk'),
                attack: this.createCharacterSprite('wittgenstein', 'attack'),
                special: this.createCharacterSprite('wittgenstein', 'special'),
                hurt: this.createCharacterSprite('wittgenstein', 'hurt')
            }
        };
    }

    createCharacterSprite(character, action) {
        // Create pixel art style sprite data
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 96;
        const ctx = canvas.getContext('2d');
        
        // Disable anti-aliasing for pixel art
        ctx.imageSmoothingEnabled = false;
        
        // Enhanced character color schemes for Street Fighter-like detail
        const colorSchemes = {
            socrates: { 
                primary: '#8B7355', secondary: '#D2B48C', accent: '#F5DEB3',
                hair: '#E6E6FA', beard: '#D3D3D3', clothes: '#FFFFFF', skin: '#DDBEA9'
            },
            nietzsche: { 
                primary: '#2F2F2F', secondary: '#8B4513', accent: '#FFFFFF',
                hair: '#2F2F2F', beard: '#2F2F2F', clothes: '#000000', skin: '#DDBEA9'
            },
            kant: { 
                primary: '#4169E1', secondary: '#D2B48C', accent: '#FFFFFF',
                hair: '#808080', beard: '#A9A9A9', clothes: '#191970', skin: '#DDBEA9'
            },
            zizek: { 
                primary: '#DC143C', secondary: '#D2B48C', accent: '#000000',
                hair: '#2F2F2F', beard: '#2F2F2F', clothes: '#8B0000', skin: '#DDBEA9'
            },
            foucault: { 
                primary: '#000000', secondary: '#D2B48C', accent: '#696969',
                hair: '#000000', beard: '#000000', clothes: '#2F2F2F', skin: '#DDBEA9'
            },
            descartes: { 
                primary: '#8B4513', secondary: '#D2B48C', accent: '#FFFFFF',
                hair: '#654321', beard: '#8B4513', clothes: '#4B0082', skin: '#DDBEA9'
            },
            sartre: { 
                primary: '#000000', secondary: '#D2B48C', accent: '#333333',
                hair: '#2F2F2F', beard: '#000000', clothes: '#000000', skin: '#DDBEA9'
            },
            wittgenstein: { 
                primary: '#696969', secondary: '#D2B48C', accent: '#FFFFFF',
                hair: '#556B2F', beard: '#8B4513', clothes: '#2F4F4F', skin: '#DDBEA9'
            }
        };

        const colors = colorSchemes[character];
        
        // Draw basic character sprite based on action
        this.drawCharacterBase(ctx, colors, action, character);
        
        return canvas;
    }

    drawCharacterBase(ctx, colors, action, character) {
        const pixelSize = 4;
        const animFrame = Math.floor(Date.now() / 200) % 4;
        
        // Helper function to draw pixel with automatic shading
        const drawPixel = (x, y, color, shade = false) => {
            ctx.fillStyle = color;
            if (shade) {
                // Add depth shading
                ctx.fillStyle = this.darkenColor(color, 0.3);
            }
            ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        };

        // Street Fighter-style detailed head structure
        // Head outline and base
        for (let x = 5; x < 11; x++) {
            for (let y = 3; y < 8; y++) {
                const isEdge = x === 5 || x === 10 || y === 3 || y === 7;
                drawPixel(x, y, colors.skin, isEdge);
            }
        }
        
        // Hair (detailed by character)
        this.drawHair(drawPixel, colors, animFrame, character);
        
        // Eye whites first
        drawPixel(6, 4, '#FFFFFF'); 
        drawPixel(9, 4, '#FFFFFF'); 
        
        // Character-specific facial features (includes eyes, nose, accessories)
        this.drawCharacterFeatures(drawPixel, colors, action, character);
        
        // Eye highlights
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(6 * pixelSize + 1, 4 * pixelSize + 1, 1, 1);
        ctx.fillRect(9 * pixelSize + 1, 4 * pixelSize + 1, 1, 1);
        
        // Mouth
        drawPixel(7, 6, '#8B0000');

        // Character-specific clothing
        this.drawClothing(drawPixel, colors, character, action);

        // Enhanced arms with muscle definition
        const armOffset = action === 'attack' ? 2 : 
                         (action === 'walk' ? Math.sin(animFrame) : 0);
        const rightArmOffset = action === 'attack' ? -2 : 
                              (action === 'walk' ? -Math.sin(animFrame) : 0);
        
        // Left arm with detailed structure
        for (let y = 9; y < 14; y++) {
            drawPixel(3, y + armOffset, colors.skin);
            drawPixel(4, y + armOffset, colors.skin, true); // Shaded inner arm
            drawPixel(2, y + armOffset + 1, colors.skin); // Hand
            
            // Sleeve detail
            if (y < 11) {
                drawPixel(3, y + armOffset, colors.clothes);
            }
        }
        
        // Right arm with detailed structure  
        for (let y = 9; y < 14; y++) {
            drawPixel(12, y + rightArmOffset, colors.skin);
            drawPixel(11, y + rightArmOffset, colors.skin, true); // Shaded inner arm
            drawPixel(13, y + rightArmOffset + 1, colors.skin); // Hand
            
            // Sleeve detail
            if (y < 11) {
                drawPixel(12, y + rightArmOffset, colors.clothes);
            }
        }

        // Detailed legs with pants
        const leftLegOffset = action === 'walk' ? Math.sin(animFrame) : 0;
        const rightLegOffset = action === 'walk' ? -Math.sin(animFrame) : 0;
        
        for (let y = 16; y < 22; y++) {
            // Left leg
            drawPixel(6 + leftLegOffset, y, colors.clothes);
            drawPixel(7 + leftLegOffset, y, colors.clothes, true); // Shading
            
            // Right leg
            drawPixel(9 + rightLegOffset, y, colors.clothes);
            drawPixel(8 + rightLegOffset, y, colors.clothes, true); // Shading
        }
        
        // Detailed feet/shoes
        for (let x = 0; x < 3; x++) {
            drawPixel(5 + leftLegOffset + x, 21, '#000000');
            drawPixel(9 + rightLegOffset + x, 21, '#000000');
        }
        
        // Shoe highlights
        drawPixel(6 + leftLegOffset, 20, '#333333');
        drawPixel(10 + rightLegOffset, 20, '#333333');

        // Enhanced special effects
        if (action === 'special') {
            this.drawSpecialAura(drawPixel, colors, animFrame);
        }

        // Enhanced damage effects
        if (action === 'hurt') {
            this.drawDamageEffect(drawPixel, animFrame);
        }

        // Enhanced blocking stance
        if (action === 'block') {
            this.drawBlockingStance(drawPixel, colors);
        }
    }

    // Helper method to darken colors for shading
    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }

    // Character-specific hair patterns
    drawHair(drawPixel, colors, animFrame, character) {
        const windEffect = Math.sin(animFrame * 0.1) * 0.3;
        
        switch (character) {
            case 'socrates':
                // Balding with curly side hair and full beard
                drawPixel(4, 2 + windEffect, colors.hair);
                drawPixel(5, 1 + windEffect, colors.hair);
                drawPixel(6, 1 + windEffect, colors.hair);
                drawPixel(9, 1 + windEffect, colors.hair);
                drawPixel(10, 1 + windEffect, colors.hair);
                drawPixel(11, 2 + windEffect, colors.hair);
                // Full beard
                for (let x = 5; x < 11; x++) {
                    for (let y = 6; y < 9; y++) {
                        drawPixel(x, y, colors.beard);
                    }
                }
                break;
                
            case 'nietzsche':
                // Wild hair and distinctive mustache
                for (let x = 4; x < 12; x++) {
                    for (let y = 1; y < 4; y++) {
                        const chaos = Math.sin(x + y + animFrame) * 0.5;
                        drawPixel(x, y + chaos, colors.hair);
                    }
                }
                // Famous mustache
                drawPixel(6, 5, colors.beard);
                drawPixel(7, 5, colors.beard);
                drawPixel(8, 5, colors.beard);
                drawPixel(9, 5, colors.beard);
                drawPixel(6, 6, colors.beard);
                drawPixel(9, 6, colors.beard);
                break;
                
            case 'kant':
                // Neat, powdered wig style
                for (let x = 4; x < 12; x++) {
                    for (let y = 1; y < 4; y++) {
                        drawPixel(x, y, '#F5F5F5'); // Powdered white
                    }
                }
                // Side curls
                drawPixel(3, 3, '#F5F5F5');
                drawPixel(3, 4, '#F5F5F5');
                drawPixel(12, 3, '#F5F5F5');
                drawPixel(12, 4, '#F5F5F5');
                break;
                
            case 'zizek':
                // Messy modern hair, beard
                for (let x = 4; x < 12; x++) {
                    for (let y = 1; y < 4; y++) {
                        if (Math.random() > 0.2) {
                            drawPixel(x, y + Math.random() - 0.5, colors.hair);
                        }
                    }
                }
                // Scruffy beard
                for (let x = 5; x < 11; x++) {
                    if (Math.random() > 0.3) {
                        drawPixel(x, 6 + Math.random(), colors.beard);
                        drawPixel(x, 7 + Math.random(), colors.beard);
                    }
                }
                break;
                
            case 'foucault':
                // Bald head with side hair
                drawPixel(4, 3, colors.hair);
                drawPixel(4, 4, colors.hair);
                drawPixel(11, 3, colors.hair);
                drawPixel(11, 4, colors.hair);
                break;
                
            case 'descartes':
                // 17th century style with long hair
                for (let x = 3; x < 13; x++) {
                    for (let y = 1; y < 6; y++) {
                        if (x < 5 || x > 10 || y < 3) {
                            drawPixel(x, y, colors.hair);
                        }
                    }
                }
                // Small beard
                for (let x = 7; x < 9; x++) {
                    drawPixel(x, 6, colors.beard);
                    drawPixel(x, 7, colors.beard);
                }
                break;
                
            case 'sartre':
                // Balding, glasses, pipe
                drawPixel(4, 2, colors.hair);
                drawPixel(5, 2, colors.hair);
                drawPixel(10, 2, colors.hair);
                drawPixel(11, 2, colors.hair);
                break;
                
            case 'wittgenstein':
                // Neat side-parted hair
                for (let x = 5; x < 12; x++) {
                    for (let y = 1; y < 4; y++) {
                        drawPixel(x, y, colors.hair);
                    }
                }
                // Side part
                drawPixel(6, 1, colors.skin);
                drawPixel(6, 2, colors.skin);
                break;
        }
    }

    // Character-specific facial features
    drawCharacterFeatures(drawPixel, colors, action, character) {
        switch (character) {
            case 'socrates':
                // Snub nose (famous feature)
                drawPixel(7, 5, this.darkenColor(colors.skin, 0.4));
                drawPixel(8, 5, this.darkenColor(colors.skin, 0.4));
                // Wise eyes
                drawPixel(6, 4, '#8B4513'); // Brown eyes
                drawPixel(9, 4, '#8B4513');
                break;
                
            case 'nietzsche':
                // Intense eyes
                drawPixel(6, 4, '#000000');
                drawPixel(9, 4, '#000000');
                // Heavy brow
                drawPixel(5, 3, this.darkenColor(colors.skin, 0.3));
                drawPixel(6, 3, this.darkenColor(colors.skin, 0.3));
                drawPixel(9, 3, this.darkenColor(colors.skin, 0.3));
                drawPixel(10, 3, this.darkenColor(colors.skin, 0.3));
                break;
                
            case 'kant':
                // Small, precise features
                drawPixel(7, 5, this.darkenColor(colors.skin, 0.2));
                // Blue eyes
                drawPixel(6, 4, '#4169E1');
                drawPixel(9, 4, '#4169E1');
                break;
                
            case 'zizek':
                // Thick glasses
                drawPixel(5, 4, '#000000');
                drawPixel(6, 3, '#000000');
                drawPixel(7, 3, '#000000');
                drawPixel(8, 3, '#000000');
                drawPixel(9, 3, '#000000');
                drawPixel(10, 4, '#000000');
                drawPixel(6, 5, '#000000');
                drawPixel(9, 5, '#000000');
                // Bridge
                drawPixel(7, 4, '#000000');
                drawPixel(8, 4, '#000000');
                // Glasses lenses
                drawPixel(6, 4, '#E6F3FF');
                drawPixel(9, 4, '#E6F3FF');
                break;
                
            case 'foucault':
                // Stern expression
                drawPixel(6, 4, '#654321'); // Dark eyes
                drawPixel(9, 4, '#654321');
                // Prominent nose
                drawPixel(7, 5, this.darkenColor(colors.skin, 0.3));
                drawPixel(8, 5, this.darkenColor(colors.skin, 0.3));
                drawPixel(7, 6, this.darkenColor(colors.skin, 0.2));
                break;
                
            case 'descartes':
                // Thoughtful expression
                drawPixel(6, 4, '#2E8B57'); // Green eyes
                drawPixel(9, 4, '#2E8B57');
                // Refined nose
                drawPixel(7, 5, this.darkenColor(colors.skin, 0.2));
                drawPixel(8, 5, this.darkenColor(colors.skin, 0.2));
                break;
                
            case 'sartre':
                // Thick round glasses
                drawPixel(5, 3, '#000000');
                drawPixel(6, 3, '#000000');
                drawPixel(7, 3, '#000000');
                drawPixel(8, 3, '#000000');
                drawPixel(9, 3, '#000000');
                drawPixel(10, 3, '#000000');
                drawPixel(5, 4, '#000000');
                drawPixel(10, 4, '#000000');
                drawPixel(5, 5, '#000000');
                drawPixel(10, 5, '#000000');
                drawPixel(6, 5, '#000000');
                drawPixel(9, 5, '#000000');
                // Lens
                drawPixel(6, 4, '#F0F8FF');
                drawPixel(9, 4, '#F0F8FF');
                // Pipe (if idle)
                if (action === 'idle') {
                    drawPixel(10, 6, '#8B4513');
                    drawPixel(11, 6, '#8B4513');
                    drawPixel(12, 6, '#333333');
                }
                break;
                
            case 'wittgenstein':
                // Piercing blue eyes
                drawPixel(6, 4, '#4682B4');
                drawPixel(9, 4, '#4682B4');
                // Angular features
                drawPixel(7, 5, this.darkenColor(colors.skin, 0.3));
                drawPixel(8, 5, this.darkenColor(colors.skin, 0.3));
                break;
        }
    }

    // Character-specific clothing styles
    drawClothing(drawPixel, colors, character, action) {
        switch (character) {
            case 'socrates':
                // Ancient Greek toga
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#FFFFFF');
                    }
                }
                // Toga drape
                drawPixel(4, 9, '#FFFFFF');
                drawPixel(4, 10, '#FFFFFF');
                drawPixel(11, 12, '#FFFFFF');
                drawPixel(11, 13, '#FFFFFF');
                // Belt rope
                for (let x = 5; x < 11; x++) {
                    drawPixel(x, 11, '#8B4513');
                }
                break;

            case 'nietzsche':
                // 19th century coat
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#2F2F2F');
                    }
                }
                // Coat buttons
                drawPixel(7, 9, '#C0C0C0');
                drawPixel(7, 11, '#C0C0C0');
                drawPixel(7, 13, '#C0C0C0');
                // Collar
                drawPixel(6, 8, '#000000');
                drawPixel(9, 8, '#000000');
                break;

            case 'kant':
                // Prussian formal wear
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#191970');
                    }
                }
                // White shirt front
                drawPixel(7, 8, '#FFFFFF');
                drawPixel(8, 8, '#FFFFFF');
                drawPixel(7, 9, '#FFFFFF');
                drawPixel(8, 9, '#FFFFFF');
                // Formal buttons
                drawPixel(7, 10, '#FFD700');
                drawPixel(7, 12, '#FFD700');
                break;

            case 'zizek':
                // Casual modern shirt
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#8B0000');
                    }
                }
                // Wrinkled effect
                drawPixel(6, 10, this.darkenColor('#8B0000', 0.3));
                drawPixel(9, 12, this.darkenColor('#8B0000', 0.3));
                break;

            case 'foucault':
                // Academic turtleneck
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#2F2F2F');
                    }
                }
                // High neck
                drawPixel(7, 7, '#2F2F2F');
                drawPixel(8, 7, '#2F2F2F');
                break;

            case 'descartes':
                // 17th century doublet
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#4B0082');
                    }
                }
                // Ornate buttons
                drawPixel(7, 9, '#FFD700');
                drawPixel(7, 11, '#FFD700');
                drawPixel(7, 13, '#FFD700');
                // Lace collar
                drawPixel(6, 8, '#FFFFFF');
                drawPixel(7, 8, '#FFFFFF');
                drawPixel(8, 8, '#FFFFFF');
                drawPixel(9, 8, '#FFFFFF');
                break;

            case 'sartre':
                // Simple sweater
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#000000');
                    }
                }
                // V-neck
                drawPixel(7, 8, colors.skin);
                drawPixel(8, 8, colors.skin);
                break;

            case 'wittgenstein':
                // Academic jacket
                for (let x = 5; x < 11; x++) {
                    for (let y = 8; y < 16; y++) {
                        drawPixel(x, y, '#2F4F4F');
                    }
                }
                // Lapels
                drawPixel(5, 9, this.darkenColor('#2F4F4F', 0.3));
                drawPixel(10, 9, this.darkenColor('#2F4F4F', 0.3));
                // Shirt underneath
                drawPixel(7, 8, '#FFFFFF');
                drawPixel(8, 8, '#FFFFFF');
                break;
        }
        
        // Belt for all characters
        for (let x = 5; x < 11; x++) {
            drawPixel(x, 15, '#654321');
        }
    }

    // Enhanced special move aura
    drawSpecialAura(drawPixel, colors, animFrame) {
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2 + (animFrame * 0.1);
            const radius = 12 + Math.sin(animFrame * 0.2 + i) * 3;
            const x = 8 + Math.cos(angle) * radius;
            const y = 12 + Math.sin(angle) * radius;
            
            if (x >= 0 && x < 16 && y >= 0 && y < 24) {
                const intensity = Math.sin(animFrame * 0.3 + i) * 0.5 + 0.5;
                if (intensity > 0.5) {
                    drawPixel(Math.floor(x), Math.floor(y), colors.accent);
                }
            }
        }
    }

    // Enhanced damage effect
    drawDamageEffect(drawPixel, animFrame) {
        // Impact flashes
        for (let i = 0; i < 8; i++) {
            const x = 4 + Math.random() * 8;
            const y = 4 + Math.random() * 16;
            const colors = ['#FFFFFF', '#FFFF00', '#FF8800', '#FF0000'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            drawPixel(Math.floor(x), Math.floor(y), color);
        }
    }

    // Enhanced blocking stance
    drawBlockingStance(drawPixel, colors) {
        // Defensive arm positioning
        for (let i = 0; i < 4; i++) {
            drawPixel(6 + i, 9 + i, colors.skin);
            drawPixel(10 - i, 9 + i, colors.skin);
        }
    }

    createSpecialEffect(type, x, y) {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        const pixelSize = 4;
        const time = Date.now() / 100;
        const drawPixel = (px, py, color) => {
            ctx.fillStyle = color;
            ctx.fillRect(px * pixelSize, py * pixelSize, pixelSize, pixelSize);
        };

        switch (type) {
            case 'socratic_method':
                // Animated question marks in a spiral
                for (let i = 0; i < 20; i++) {
                    const angle = (i / 20) * Math.PI * 2 + time;
                    const radius = 8 + Math.sin(time + i) * 4;
                    const px = 16 + Math.cos(angle) * radius;
                    const py = 16 + Math.sin(angle) * radius;
                    drawPixel(Math.floor(px), Math.floor(py), '#FFD700');
                    // Add glow effect
                    drawPixel(Math.floor(px-1), Math.floor(py), '#FFFF99');
                    drawPixel(Math.floor(px+1), Math.floor(py), '#FFFF99');
                }
                break;

            case 'will_to_power':
                // Lightning bolts radiating outward
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    for (let r = 0; r < 15; r++) {
                        const px = 16 + Math.cos(angle) * r + Math.sin(time * 3 + r) * 2;
                        const py = 16 + Math.sin(angle) * r + Math.cos(time * 3 + r) * 2;
                        const intensity = 1 - (r / 15);
                        const color = intensity > 0.5 ? '#FFFFFF' : '#8A2BE2';
                        drawPixel(Math.floor(px), Math.floor(py), color);
                    }
                }
                break;

            case 'categorical_imperative':
                // Perfect geometric mandala pattern
                for (let r = 1; r < 16; r += 2) {
                    const segments = r * 4;
                    for (let i = 0; i < segments; i++) {
                        const angle = (i / segments) * Math.PI * 2 + time * 0.5;
                        const px = 16 + Math.cos(angle) * r;
                        const py = 16 + Math.sin(angle) * r;
                        const color = (r % 4 === 0) ? '#4169E1' : '#87CEEB';
                        drawPixel(Math.floor(px), Math.floor(py), color);
                    }
                }
                break;

            case 'ideology':
                // Chaotic glitch effect
                for (let i = 0; i < 40; i++) {
                    const px = Math.random() * 32;
                    const py = Math.random() * 32;
                    const colors = ['#DC143C', '#FF4569', '#8B0000', '#FF1744'];
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    drawPixel(Math.floor(px), Math.floor(py), color);
                    
                    // Glitch lines
                    if (Math.random() < 0.3) {
                        for (let j = 0; j < 8; j++) {
                            drawPixel(Math.floor(px + j), Math.floor(py), color);
                        }
                    }
                }
                break;

            case 'panopticon':
                // All-seeing eye with rotating rays
                const centerX = 16;
                const centerY = 16;
                
                // Eye center
                for (let r = 0; r < 6; r++) {
                    for (let angle = 0; angle < 360; angle += 15) {
                        const px = centerX + Math.cos(angle * Math.PI / 180) * r;
                        const py = centerY + Math.sin(angle * Math.PI / 180) * r;
                        const color = r < 2 ? '#000000' : (r < 4 ? '#333333' : '#666666');
                        drawPixel(Math.floor(px), Math.floor(py), color);
                    }
                }
                
                // Rotating surveillance rays
                for (let i = 0; i < 12; i++) {
                    const angle = (i / 12) * Math.PI * 2 + time;
                    for (let r = 6; r < 16; r++) {
                        const px = centerX + Math.cos(angle) * r;
                        const py = centerY + Math.sin(angle) * r;
                        const alpha = Math.sin(time * 2 + r) * 0.5 + 0.5;
                        if (alpha > 0.3) {
                            drawPixel(Math.floor(px), Math.floor(py), '#FF0000');
                        }
                    }
                }
                break;

            case 'cogito':
                // Thought cloud with floating ideas
                for (let i = 0; i < 25; i++) {
                    const angle = (i / 25) * Math.PI * 2 + time * 0.3;
                    const radius = 8 + Math.sin(time + i * 0.5) * 6;
                    const px = 16 + Math.cos(angle) * radius;
                    const py = 16 + Math.sin(angle) * radius;
                    
                    // Thought bubbles of different sizes
                    const size = Math.sin(time * 2 + i) > 0 ? 1 : 2;
                    for (let dx = 0; dx < size; dx++) {
                        for (let dy = 0; dy < size; dy++) {
                            drawPixel(Math.floor(px + dx), Math.floor(py + dy), '#F0E68C');
                        }
                    }
                }
                break;

            case 'existential_dread':
                // Void consuming reality
                const voidCenterX = 16;
                const voidCenterY = 16;
                for (let i = 0; i < 50; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const radius = Math.random() * 16;
                    const px = voidCenterX + Math.cos(angle) * radius;
                    const py = voidCenterY + Math.sin(angle) * radius;
                    
                    const distance = Math.sqrt((px - voidCenterX) ** 2 + (py - voidCenterY) ** 2);
                    const darkness = Math.max(0, 1 - distance / 16);
                    
                    if (darkness > 0.3) {
                        const colors = ['#000000', '#1A1A1A', '#2F2F2F'];
                        const colorIndex = Math.floor(darkness * colors.length);
                        drawPixel(Math.floor(px), Math.floor(py), colors[colorIndex] || '#000000');
                    }
                }
                break;

            case 'language_game':
                // Floating letters and symbols
                const symbols = ['?', '!', 'A', 'α', '∀', '∃', '⊃', '¬'];
                for (let i = 0; i < 15; i++) {
                    const angle = (i / 15) * Math.PI * 2 + time * 0.7;
                    const radius = 6 + Math.sin(time * 2 + i) * 4;
                    const px = 16 + Math.cos(angle) * radius;
                    const py = 16 + Math.sin(angle) * radius;
                    
                    // Create pixelated letters
                    const letterPattern = Math.floor(Math.random() * 4);
                    for (let dx = 0; dx < 3; dx++) {
                        for (let dy = 0; dy < 3; dy++) {
                            if ((letterPattern & (1 << (dx + dy * 3))) !== 0) {
                                drawPixel(Math.floor(px + dx), Math.floor(py + dy), '#32CD32');
                            }
                        }
                    }
                }
                break;

            case 'hit':
                // Impact burst effect
                for (let i = 0; i < 12; i++) {
                    const angle = (i / 12) * Math.PI * 2;
                    for (let r = 0; r < 8; r++) {
                        const px = 16 + Math.cos(angle) * r;
                        const py = 16 + Math.sin(angle) * r;
                        const colors = ['#FFFFFF', '#FFFF00', '#FF8800', '#FF4400'];
                        const color = colors[Math.min(r * 2, colors.length - 1)];
                        drawPixel(Math.floor(px), Math.floor(py), color);
                    }
                }
                break;
        }

        return canvas;
    }

    getSprite(character, action) {
        return this.sprites[character] && this.sprites[character][action];
    }

    createProjectile(type) {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        const pixelSize = 2;
        const drawPixel = (x, y, color) => {
            ctx.fillStyle = color;
            ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        };

        switch (type) {
            case 'question':
                // Simple question mark projectile
                for (let i = 0; i < 8; i++) {
                    drawPixel(6 + i % 4, 2 + Math.floor(i / 4), '#FFD700');
                }
                break;

            case 'lightning':
                // Zigzag lightning
                for (let i = 0; i < 16; i++) {
                    const x = 6 + (i % 2 === 0 ? 0 : 2);
                    const y = i;
                    drawPixel(x, y, '#8A2BE2');
                }
                break;

            case 'book':
                // Small book projectile
                for (let x = 4; x < 12; x++) {
                    for (let y = 6; y < 10; y++) {
                        drawPixel(x, y, '#8B4513');
                    }
                }
                break;
        }

        return canvas;
    }
}

// Global sprite manager instance
const spriteManager = new SpriteManager();
