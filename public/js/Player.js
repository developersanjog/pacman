export class Player {
    constructor(x, y, radius, velocity) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.velocity = velocity;
        this.speed = 2; // Movement speed
        
        // This stores the direction the player WANTS to go next.
        // It allows turning "around corners" smoothly if pressed early.
        this.nextVelocity = { x: 0, y: 0 }; 

        // Input setup
        this.setupInputs();
    }

    setupInputs() {
        window.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'w':
                case 'ArrowUp':
                    this.nextVelocity = { x: 0, y: -this.speed };
                    break;
                case 's':
                case 'ArrowDown':
                    this.nextVelocity = { x: 0, y: this.speed };
                    break;
                case 'a':
                case 'ArrowLeft':
                    this.nextVelocity = { x: -this.speed, y: 0 };
                    break;
                case 'd':
                case 'ArrowRight':
                    this.nextVelocity = { x: this.speed, y: 0 };
                    break;
            }
        });
    }

    draw(ctx) {
        ctx.beginPath();
        // A simple circle for Pac-Man
        // We'll add the classic mouth animation in a future step!
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'yellow';
        ctx.fill();
        ctx.closePath();
    }

    update(grid, tileSize) {
        // Try to apply nextVelocity if it's not colliding
        // This essentially means "can I turn here?"
        if (this.nextVelocity.x !== 0 || this.nextVelocity.y !== 0) {
            if (!this.checkCollision(this.nextVelocity, grid, tileSize)) {
                this.velocity = { x: this.nextVelocity.x, y: this.nextVelocity.y };
            }
        }

        // Apply current velocity if it doesn't collide
        if (!this.checkCollision(this.velocity, grid, tileSize)) {
            this.x += this.velocity.x;
            this.y += this.velocity.y;
        } else {
            // Stop if colliding against a wall
            this.velocity = { x: 0, y: 0 };
        }
    }

    checkCollision(velocity, grid, tileSize) {
        // Calculate the proposed new position bounds
        const bounds = {
            left: this.x + velocity.x - this.radius,
            right: this.x + velocity.x + this.radius,
            top: this.y + velocity.y - this.radius,
            bottom: this.y + velocity.y + this.radius
        };

        // If not moving, don't check
        if (velocity.x === 0 && velocity.y === 0) return false;

        // Check the 4 corners of the bounding box against the grid
        const pointsToCheck = [
            { x: bounds.left, y: bounds.top },
            { x: bounds.right, y: bounds.top },
            { x: bounds.left, y: bounds.bottom },
            { x: bounds.right, y: bounds.bottom }
        ];

        for (let point of pointsToCheck) {
            const col = Math.floor(point.x / tileSize);
            const row = Math.floor(point.y / tileSize);

            // Out of bounds safety check
            if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) {
                return true; 
            }

            // Grid collision (1 represents a wall)
            if (grid[row][col] === 1) {
                return true;
            }
        }

        return false;
    }
}
