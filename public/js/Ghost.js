export class Ghost {
    constructor(x, y, radius, velocity, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.velocity = velocity;
        this.color = color || 'red';
        this.speed = 2; // Must divide tileSize perfectly for exact center intersections
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    calculateDistance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    update(grid, tileSize, player) {
        const col = Math.floor(this.x / tileSize);
        const row = Math.floor(this.y / tileSize);

        // Calculate the exact center of the current tile
        const centerX = col * tileSize + tileSize / 2;
        const centerY = row * tileSize + tileSize / 2;

        // The Ghost only makes AI pathfinding decisions when exactly dead-center of a tile intersection
        if (this.x === centerX && this.y === centerY) {
            const directions = [
                { x: this.speed, y: 0 },
                { x: -this.speed, y: 0 },
                { x: 0, y: this.speed },
                { x: 0, y: -this.speed }
            ];

            let validDirections = [];

            for (let dir of directions) {
                // Rule: Ghosts cannot reverse direction instantly 180 degrees
                if (this.velocity.x !== 0 || this.velocity.y !== 0) {
                    if (dir.x === -this.velocity.x && dir.y === -this.velocity.y) {
                        continue;
                    }
                }

                // Predict next grid coordinate to see if it's an open path
                const nextCol = col + Math.sign(dir.x);
                const nextRow = row + Math.sign(dir.y);

                // Check out of bounds and wall collision
                if (grid[nextRow] && grid[nextRow][nextCol] !== undefined) {
                    if (grid[nextRow][nextCol] !== 1) { // 1 is a wall
                        validDirections.push(dir);
                    }
                }
            }

            // In dead-ends, ghost must reverse
            if (validDirections.length === 0) {
                this.velocity = { x: -this.velocity.x, y: -this.velocity.y };
            } else {
                // Check which valid intersection move gets the ghost closest directly to the player
                let bestDir = validDirections[0];
                let minDistance = Infinity;

                for (let dir of validDirections) {
                    // Simulate coordinates of moving 1 tile into this direction
                    const nextTileX = centerX + Math.sign(dir.x) * tileSize;
                    const nextTileY = centerY + Math.sign(dir.y) * tileSize;

                    // Calculate straight line distance (greedy approach similar to classic AI)
                    const dist = this.calculateDistance(nextTileX, nextTileY, player.x, player.y);
                    if (dist < minDistance) {
                        minDistance = dist;
                        bestDir = dir;
                    }
                }
                
                this.velocity = bestDir;
            }
        }

        // Apply continuous movement
        this.x += this.velocity.x;
        this.y += this.velocity.y;
    }
}
