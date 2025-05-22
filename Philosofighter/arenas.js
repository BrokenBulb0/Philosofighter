// Fighting arena definitions with pop culture themes
class Arena {
    constructor(name, data) {
        this.name = name;
        this.displayName = data.displayName;
        this.theme = data.theme;
        this.backgroundColor = data.backgroundColor;
        this.foregroundColor = data.foregroundColor;
        this.accentColor = data.accentColor;
        this.backgroundElements = data.backgroundElements || [];
        this.foregroundElements = data.foregroundElements || [];
        this.ambientEffects = data.ambientEffects || [];
        this.music = data.music;
    }

    render(ctx, canvas) {
        // Clear canvas with background color
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Render background elements
        this.renderBackground(ctx, canvas);
        
        // Render ground
        this.renderGround(ctx, canvas);
    }

    renderBackground(ctx, canvas) {
        switch (this.name) {
            case 'matrix':
                this.renderMatrixBackground(ctx, canvas);
                break;
            case 'library':
                this.renderLibraryBackground(ctx, canvas);
                break;
            case 'cafe':
                this.renderCafeBackground(ctx, canvas);
                break;
            case 'academy':
                this.renderAcademyBackground(ctx, canvas);
                break;
        }
    }

    renderMatrixBackground(ctx, canvas) {
        // Digital rain effect - enhanced
        ctx.font = '14px monospace';
        
        // Simulate falling code with multiple layers
        const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
        const time = Date.now() / 50;
        
        for (let i = 0; i < 80; i++) {
            const x = (i * 15) % canvas.width;
            const speed = 1 + (i % 3) * 0.5;
            
            for (let j = 0; j < 30; j++) {
                const y = (j * 18 + (time * speed + i * 20) % (canvas.height + 200)) % (canvas.height + 200) - 200;
                if (y > 0 && y < canvas.height) {
                    const char = chars[Math.floor((i + j + time / 100) * 7) % chars.length];
                    const alpha = Math.max(0, 1 - (j / 30));
                    const brightness = j === 0 ? 1 : alpha * 0.7;
                    
                    ctx.fillStyle = `rgba(0, ${Math.floor(255 * brightness)}, 0, ${alpha * 0.8})`;
                    ctx.fillText(char, x, y);
                }
            }
        }

        // Digital grid overlay with animation
        ctx.strokeStyle = `rgba(0, 255, 0, ${0.1 + Math.sin(time / 100) * 0.05})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 6]);
        ctx.lineDashOffset = time / 10;
        ctx.beginPath();
        
        // Animated grid
        for (let x = 0; x < canvas.width; x += 40) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
        }
        
        for (let y = 0; y < canvas.height; y += 40) {
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
        }
        
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Glitch effects
        if (Math.random() < 0.02) {
            ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
            ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 100, 20);
        }
    }

    renderLibraryBackground(ctx, canvas) {
        // Ancient columns
        ctx.fillStyle = '#8B7355';
        for (let i = 0; i < 6; i++) {
            const x = 100 + i * 180;
            const columnWidth = 40;
            const columnHeight = 300;
            
            // Column base
            ctx.fillRect(x - 5, canvas.height - 150, columnWidth + 10, 20);
            
            // Column shaft
            ctx.fillRect(x, canvas.height - 150, columnWidth, -columnHeight);
            
            // Column capital
            ctx.fillRect(x - 8, canvas.height - 150 - columnHeight, columnWidth + 16, 30);
        }

        // Bookshelves
        ctx.fillStyle = '#654321';
        for (let i = 0; i < 4; i++) {
            const x = 50 + i * 280;
            const shelfWidth = 200;
            const shelfHeight = 180;
            
            // Shelf frame
            ctx.fillRect(x, canvas.height - 250, shelfWidth, shelfHeight);
            
            // Books
            const bookColors = ['#8B0000', '#000080', '#006400', '#8B4513', '#4B0082'];
            for (let j = 0; j < 15; j++) {
                const bookX = x + 10 + j * 12;
                const bookHeight = 15 + Math.random() * 10;
                const bookColor = bookColors[Math.floor(Math.random() * bookColors.length)];
                
                ctx.fillStyle = bookColor;
                ctx.fillRect(bookX, canvas.height - 250 + 20, 10, bookHeight);
                ctx.fillRect(bookX, canvas.height - 250 + 50, 10, bookHeight);
                ctx.fillRect(bookX, canvas.height - 250 + 80, 10, bookHeight);
                ctx.fillRect(bookX, canvas.height - 250 + 110, 10, bookHeight);
            }
            ctx.fillStyle = '#654321';
        }

        // Scrolls and manuscripts
        ctx.fillStyle = '#F5DEB3';
        for (let i = 0; i < 8; i++) {
            const x = 150 + i * 130;
            const y = canvas.height - 400 + Math.sin(i) * 20;
            ctx.fillRect(x, y, 60, 8);
        }
    }

    renderCafeBackground(ctx, canvas) {
        // Parisian café atmosphere - enhanced
        const time = Date.now() / 1000;
        
        // Red awning with subtle animation
        const awningGradient = ctx.createLinearGradient(0, 0, 0, 80);
        awningGradient.addColorStop(0, '#FF1744');
        awningGradient.addColorStop(1, '#C62828');
        ctx.fillStyle = awningGradient;
        ctx.fillRect(0, 0, canvas.width, 80);
        
        // Awning stripes with wave effect
        ctx.fillStyle = '#FFFFFF';
        for (let x = 0; x < canvas.width; x += 40) {
            const waveOffset = Math.sin(time + x / 100) * 5;
            ctx.fillRect(x, waveOffset, 20, 80 - waveOffset);
        }

        // Vintage lamp posts
        ctx.fillStyle = '#2C2C2C';
        for (let i = 0; i < 3; i++) {
            const x = 150 + i * 400;
            // Lamp post
            ctx.fillRect(x, 100, 8, 200);
            // Lamp
            ctx.beginPath();
            ctx.arc(x + 4, 120, 25, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 240, 180, ${0.7 + Math.sin(time * 2 + i) * 0.2})`;
            ctx.fill();
            ctx.fillStyle = '#2C2C2C';
        }

        // Windows with reflections
        for (let i = 0; i < 4; i++) {
            const x = 200 + i * 250;
            
            // Window glass with gradient
            const windowGradient = ctx.createLinearGradient(x, 100, x + 120, 250);
            windowGradient.addColorStop(0, '#E3F2FD');
            windowGradient.addColorStop(0.5, '#BBDEFB');
            windowGradient.addColorStop(1, '#90CAF9');
            ctx.fillStyle = windowGradient;
            ctx.fillRect(x, 100, 120, 150);
            
            // Window frames
            ctx.strokeStyle = '#5D4037';
            ctx.lineWidth = 6;
            ctx.strokeRect(x, 100, 120, 150);
            
            // Window cross
            ctx.beginPath();
            ctx.moveTo(x + 60, 100);
            ctx.lineTo(x + 60, 250);
            ctx.moveTo(x, 175);
            ctx.lineTo(x + 120, 175);
            ctx.stroke();
            
            // Window reflection effects
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(x + 10, 110, 20, 60);
        }

        // Enhanced tables and chairs
        for (let i = 0; i < 3; i++) {
            const x = 300 + i * 200;
            const y = canvas.height - 200;
            
            // Table shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(x + 5, y + 5, 80, 10);
            
            // Table
            ctx.fillStyle = '#6D4C41';
            ctx.fillRect(x, y, 80, 10);
            ctx.fillRect(x + 10, y + 10, 8, 30);
            ctx.fillRect(x + 62, y + 10, 8, 30);
            
            // Chairs with cushions
            ctx.fillStyle = '#5D4037';
            ctx.fillRect(x - 30, y - 10, 25, 40);
            ctx.fillRect(x + 85, y - 10, 25, 40);
            
            // Chair cushions
            ctx.fillStyle = '#8E24AA';
            ctx.fillRect(x - 28, y - 8, 21, 15);
            ctx.fillRect(x + 87, y - 8, 21, 15);
        }

        // Animated coffee steam and enhanced items
        for (let i = 0; i < 3; i++) {
            const x = 320 + i * 200;
            const y = canvas.height - 200;
            
            // Coffee cup shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.arc(x + 22, y - 3, 8, 0, Math.PI * 2);
            ctx.fill();
            
            // Coffee cup
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(x + 20, y - 5, 8, 0, Math.PI * 2);
            ctx.fill();
            
            // Coffee inside cup
            ctx.fillStyle = '#3E2723';
            ctx.beginPath();
            ctx.arc(x + 20, y - 5, 6, 0, Math.PI * 2);
            ctx.fill();
            
            // Coffee steam animation
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 2;
            for (let j = 0; j < 3; j++) {
                ctx.beginPath();
                const steamX = x + 20 + Math.sin(time * 3 + j) * 3;
                const steamY = y - 15 - j * 10;
                ctx.moveTo(steamX, y - 5);
                ctx.quadraticCurveTo(steamX + 5, steamY, steamX, steamY - 10);
                ctx.stroke();
            }
            
            // Croissant
            ctx.fillStyle = '#FFB74D';
            ctx.beginPath();
            ctx.arc(x + 50, y - 5, 12, 0, Math.PI);
            ctx.fill();
            
            // Croissant texture
            ctx.strokeStyle = '#FF8F00';
            ctx.lineWidth = 1;
            for (let k = 0; k < 3; k++) {
                ctx.beginPath();
                ctx.arc(x + 50, y - 5, 8 - k * 2, 0, Math.PI);
                ctx.stroke();
            }
        }
        
        // Floating newspaper effect
        if (Math.random() < 0.1) {
            ctx.fillStyle = 'rgba(245, 245, 245, 0.8)';
            const paperX = 100 + Math.sin(time) * 50;
            const paperY = 250 + Math.cos(time * 0.7) * 20;
            ctx.save();
            ctx.translate(paperX, paperY);
            ctx.rotate(Math.sin(time) * 0.1);
            ctx.fillRect(-15, -10, 30, 20);
            ctx.restore();
        }
    }

    renderAcademyBackground(ctx, canvas) {
        // Ancient Greek academy
        
        // Sky gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#F0F8FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Mountains in background
        ctx.fillStyle = '#9370DB';
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - 200);
        for (let x = 0; x < canvas.width; x += 50) {
            const y = canvas.height - 200 - Math.sin(x / 100) * 50 - Math.random() * 30;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(canvas.width, canvas.height - 200);
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.fill();

        // Olive trees
        ctx.fillStyle = '#8FBC8F';
        for (let i = 0; i < 5; i++) {
            const x = 100 + i * 220;
            const y = canvas.height - 300;
            
            // Tree trunk
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(x, y, 20, 100);
            
            // Tree foliage
            ctx.fillStyle = '#228B22';
            ctx.beginPath();
            ctx.arc(x + 10, y - 20, 40, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(x - 15, y - 10, 35, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(x + 35, y - 15, 30, 0, Math.PI * 2);
            ctx.fill();
        }

        // Ancient Greek temple in background
        ctx.fillStyle = '#F5F5DC';
        const templeX = 400;
        const templeY = canvas.height - 350;
        
        // Temple base
        ctx.fillRect(templeX, templeY + 150, 400, 30);
        
        // Temple columns
        for (let i = 0; i < 8; i++) {
            const columnX = templeX + 30 + i * 50;
            ctx.fillRect(columnX, templeY, 20, 150);
        }
        
        // Temple roof
        ctx.beginPath();
        ctx.moveTo(templeX - 20, templeY);
        ctx.lineTo(templeX + 200, templeY - 60);
        ctx.lineTo(templeX + 420, templeY);
        ctx.fill();

        // Statues
        ctx.fillStyle = '#DCDCDC';
        for (let i = 0; i < 3; i++) {
            const x = 200 + i * 300;
            const y = canvas.height - 250;
            
            // Statue base
            ctx.fillRect(x, y + 80, 40, 20);
            
            // Statue body
            ctx.fillRect(x + 10, y, 20, 80);
            
            // Statue head
            ctx.beginPath();
            ctx.arc(x + 20, y - 10, 15, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    renderGround(ctx, canvas) {
        const groundY = 450;
        const groundHeight = canvas.height - groundY;
        
        switch (this.name) {
            case 'matrix':
                // Digital floor with grid
                ctx.fillStyle = '#001100';
                ctx.fillRect(0, groundY, canvas.width, groundHeight);
                
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                
                // Grid pattern
                for (let x = 0; x < canvas.width; x += 30) {
                    ctx.beginPath();
                    ctx.moveTo(x, groundY);
                    ctx.lineTo(x, canvas.height);
                    ctx.stroke();
                }
                
                for (let y = groundY; y < canvas.height; y += 30) {
                    ctx.beginPath();
                    ctx.moveTo(0, y);
                    ctx.lineTo(canvas.width, y);
                    ctx.stroke();
                }
                
                ctx.setLineDash([]);
                break;
                
            case 'library':
                // Marble floor
                ctx.fillStyle = '#F8F8FF';
                ctx.fillRect(0, groundY, canvas.width, groundHeight);
                
                // Marble veining
                ctx.strokeStyle = '#E6E6FA';
                ctx.lineWidth = 3;
                for (let i = 0; i < 20; i++) {
                    ctx.beginPath();
                    ctx.moveTo(Math.random() * canvas.width, groundY);
                    ctx.quadraticCurveTo(
                        Math.random() * canvas.width,
                        groundY + Math.random() * groundHeight / 2,
                        Math.random() * canvas.width,
                        canvas.height
                    );
                    ctx.stroke();
                }
                break;
                
            case 'cafe':
                // Cobblestone street
                ctx.fillStyle = '#696969';
                ctx.fillRect(0, groundY, canvas.width, groundHeight);
                
                // Cobblestones
                for (let x = 0; x < canvas.width; x += 20) {
                    for (let y = groundY; y < canvas.height; y += 20) {
                        ctx.fillStyle = '#808080';
                        ctx.fillRect(x + 2, y + 2, 16, 16);
                        ctx.fillStyle = '#A9A9A9';
                        ctx.fillRect(x + 4, y + 4, 12, 12);
                    }
                }
                break;
                
            case 'academy':
                // Grass and stone path
                ctx.fillStyle = '#90EE90';
                ctx.fillRect(0, groundY, canvas.width, groundHeight);
                
                // Stone path
                ctx.fillStyle = '#D3D3D3';
                ctx.fillRect(canvas.width / 2 - 100, groundY, 200, groundHeight);
                
                // Stone path details
                ctx.fillStyle = '#C0C0C0';
                for (let y = groundY; y < canvas.height; y += 40) {
                    ctx.fillRect(canvas.width / 2 - 95, y + 5, 190, 30);
                }
                break;
        }
    }

    renderForeground(ctx, canvas) {
        // Render any foreground elements that appear in front of characters
        switch (this.name) {
            case 'matrix':
                // Occasional digital glitches
                if (Math.random() < 0.1) {
                    ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
                    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 50, 20);
                }
                break;
                
            case 'cafe':
                // Falling leaves
                if (Math.random() < 0.2) {
                    ctx.fillStyle = '#DAA520';
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * 100;
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(Math.random() * Math.PI);
                    ctx.fillRect(-5, -2, 10, 4);
                    ctx.restore();
                }
                break;
        }
    }

    getMusic() {
        return this.music;
    }
}

// Arena data definitions
const arenaData = {
    matrix: {
        displayName: "THE MATRIX",
        theme: "Digital Reality",
        backgroundColor: "#000011",
        foregroundColor: "#00FF00",
        accentColor: "#0088FF",
        music: "fight"
    },
    
    library: {
        displayName: "ANCIENT LIBRARY",
        theme: "Alexandria",
        backgroundColor: "#2F1B14",
        foregroundColor: "#8B7355",
        accentColor: "#DAA520",
        music: "fight"
    },
    
    cafe: {
        displayName: "PARISIAN CAFÉ",
        theme: "Existentialist Hangout",
        backgroundColor: "#4A4A4A",
        foregroundColor: "#8B4513",
        accentColor: "#DC143C",
        music: "fight"
    },
    
    academy: {
        displayName: "PLATO'S ACADEMY",
        theme: "Ancient Greece",
        backgroundColor: "#87CEEB",
        foregroundColor: "#228B22",
        accentColor: "#DAA520",
        music: "fight"
    }
};

// Factory function to create arenas
function createArena(name) {
    const data = arenaData[name];
    if (!data) {
        console.error(`Arena ${name} not found`);
        return null;
    }
    return new Arena(name, data);
}
