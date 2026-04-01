export class GameManager {
    constructor(ctx, map, player, ghosts) {
        this.ctx = ctx;
        this.map = map;
        this.player = player;
        this.ghosts = ghosts;
        
        this.score = 0;
        this.isGameOver = false;
        
        // Initialize Score UI safely
        this.updateScoreUI();
    }

    start() {
        // Utilizing arrow function binds 'this' safely to the requestAnimationFrame
        this.gameLoop();
    }

    gameLoop = () => {
        if (this.isGameOver) return;

        // 1. Process Grid rendering (Clears canvas)
        this.map.render(this.ctx);

        // 2. Process Player logic & Draw
        this.player.update(this.map.grid, this.map.tileSize);
        this.player.draw(this.ctx);

        // 3. Process Ghosts logic, Handle Entity Collision, & Draw
        for (let ghost of this.ghosts) {
            // Give update a reference to player for AI tracking
            ghost.update(this.map.grid, this.map.tileSize, this.player);
            ghost.draw(this.ctx);
            
            this.checkEntityCollision(ghost);
        }

        // 4. Process Grid Object Interaction (Dot eating)
        this.checkDotCollision();

        // 5. Recursive loop
        if (!this.isGameOver) {
            requestAnimationFrame(this.gameLoop);
        }
    }

    checkDotCollision() {
        const tileSize = this.map.tileSize;
        
        // Detect current tile coordinates based on center integer
        const col = Math.floor(this.player.x / tileSize);
        const row = Math.floor(this.player.y / tileSize);
        
        // Bounds checking
        if (row < 0 || row >= this.map.grid.length || col < 0 || col >= this.map.grid[0].length) return;

        const cell = this.map.grid[row][col];
        
        // Only evaluate if actually on a consumable geometry
        if (cell === 0 || cell === 3) {
            // Find perfect center coordinate of current tile to prevent "eating through walls"
            const centerX = col * tileSize + tileSize / 2;
            const centerY = row * tileSize + tileSize / 2;
            
            // Check radius proximity to exact dot geometric center
            const dist = Math.sqrt(Math.pow(this.player.x - centerX, 2) + Math.pow(this.player.y - centerY, 2));

            if (dist < this.player.radius) {
                if (cell === 0) {
                    // Standard Dot
                    this.map.grid[row][col] = 2; // Mutate to Empty (2)
                    this.score += 10;
                    this.updateScoreUI();
                } else if (cell === 3) {
                    // Power Pellet
                    this.map.grid[row][col] = 2;
                    this.score += 50;
                    this.updateScoreUI();
                    
                    // Trigger Frightened State across all ghosts simultaneously
                    for (let ghost of this.ghosts) {
                        ghost.becomeFrightened();
                    }
                }
            }
        }
    }

    checkEntityCollision(ghost) {
        // Fast bounding circle intersection calculation
        const dx = this.player.x - ghost.x;
        const dy = this.player.y - ghost.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Sum of both radii means physical overlapping
        if (distance < this.player.radius + ghost.radius) {
            if (ghost.state === 'normal') {
                this.triggerGameOver();
            } else if (ghost.state === 'frightened') {
                // Chomp! Ghost is eaten
                this.score += 200;
                this.updateScoreUI();
                
                // Reset Ghost immediately to their starting origin node
                ghost.resetToSpawn();
            }
        }
    }

    updateScoreUI() {
        const scoreElement = document.getElementById('score-display');
        if (scoreElement) {
            scoreElement.innerText = `Score: ${this.score}`;
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        
        // Dim the canvas slightly behind the Game Over text
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        
        // Print Game Over UI directly sequentially onto canvas
        this.ctx.fillStyle = '#FF0000';
        this.ctx.font = 'bold 45px "Courier New"';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.ctx.canvas.width / 2, this.ctx.canvas.height / 2);
        
        // Print Subtext
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '20px "Courier New"';
        this.ctx.fillText(`Final Score: ${this.score}`, this.ctx.canvas.width / 2, (this.ctx.canvas.height / 2) + 40);
    }
}
