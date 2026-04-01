export class Ghost {
    constructor(x, y, radius, velocity, color) {
        this.x = x;
        this.y = y;
        this.startX = x; // Memory of original spawn for "eaten" mechanics
        this.startY = y;
        this.radius = radius;
        this.velocity = velocity;
        this.color = color || 'red';
        this.speed = 2; // Must divide tileSize perfectly
        
        this.state = 'normal'; // 'normal' | 'frightened'
        this.frightenedTimer = null;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Color override logic for frightened states
        if (this.state === 'frightened') {
            ctx.fillStyle = '#1A1AFF'; // Blue ghost mode
        } else {
            ctx.fillStyle = this.color;
        }
        
        ctx.fill();
        ctx.closePath();
    }

    calculateDistance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    becomeFrightened() {
        this.state = 'frightened';
        
        // Clear any active running timer to prevent immediate reversion
        if (this.frightenedTimer) {
            clearTimeout(this.frightenedTimer);
        }
        
        // Establish exactly 10,000 milliseconds of fright duration
        this.frightenedTimer = setTimeout(() => {
            if (this.state === 'frightened') {
                this.state = 'normal';
            }
        }, 10000);
    }
    
    resetToSpawn() {
        this.x = this.startX;
        this.y = this.startY;
        this.state = 'normal';
        this.velocity = { x: this.speed, y: 0 }; // Restart their engine slightly
        
        if (this.frightenedTimer) {
            clearTimeout(this.frightenedTimer);
            this.frightenedTimer = null;
        }
    }

    update(grid, tileSize, player) {
        const col = Math.floor(this.x / tileSize);
        const row = Math.floor(this.y / tileSize);

        const centerX = col * tileSize + tileSize / 2;
        const centerY = row * tileSize + tileSize / 2;

        if (this.x === centerX && this.y === centerY) {
            const directions = [
                { x: this.speed, y: 0 },
                { x: -this.speed, y: 0 },
                { x: 0, y: this.speed },
                { x: 0, y: -this.speed }
            ];

            let validDirections = [];

            for (let dir of directions) {
                // Rule: Ghosts cannot reverse direction instantly
                if (this.velocity.x !== 0 || this.velocity.y !== 0) {
                    if (dir.x === -this.velocity.x && dir.y === -this.velocity.y) {
                        continue;
                    }
                }

                const nextCol = col + Math.sign(dir.x);
                const nextRow = row + Math.sign(dir.y);

                if (grid[nextRow] && grid[nextRow][nextCol] !== undefined) {
                    if (grid[nextRow][nextCol] !== 1) { 
                        validDirections.push(dir);
                    }
                }
            }

            if (validDirections.length === 0) {
                // Must reverse inside a theoretical dead-end
                this.velocity = { x: -this.velocity.x, y: -this.velocity.y };
            } else {
                if (this.state === 'frightened') {
                    // Under Power-Pellet effect, AI randomly chooses paths rather than tracking
                    this.velocity = validDirections[Math.floor(Math.random() * validDirections.length)];
                } else {
                    // Normal state: Pursue Player actively tracking Euclidean distance reductions
                    let bestDir = validDirections[0];
                    let minDistance = Infinity;

                    for (let dir of validDirections) {
                        const nextTileX = centerX + Math.sign(dir.x) * tileSize;
                        const nextTileY = centerY + Math.sign(dir.y) * tileSize;

                        const dist = this.calculateDistance(nextTileX, nextTileY, player.x, player.y);
                        if (dist < minDistance) {
                            minDistance = dist;
                            bestDir = dir;
                        }
                    }
                    this.velocity = bestDir;
                }
            }
        }

        // Apply continuous linear movement mapped securely outside decision branches
        this.x += this.velocity.x;
        this.y += this.velocity.y;
    }
}
