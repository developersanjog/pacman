export class GameMap {
    constructor(ctx) {
        this.ctx = ctx;
        this.tileSize = 20; // 20x20 pixel tiles
        
        // 1: Wall, 0: Dot, 2: Empty Space
        this.grid = [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
            [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
            [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
            [1, 1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1],
            [2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 2],
            [1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 2, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1],
            [2, 2, 2, 2, 2, 0, 2, 2, 1, 2, 2, 2, 1, 2, 2, 0, 2, 2, 2, 2, 2],
            [1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1],
            [2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 2],
            [1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
            [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1],
            [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
            [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1],
            [1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        ];

        this.rows = this.grid.length;
        this.cols = this.grid[0].length;
        this.width = this.cols * this.tileSize;
        this.height = this.rows * this.tileSize;
        
        // Scale canvas to fit the dimensions properly
        this.ctx.canvas.width = this.width;
        this.ctx.canvas.height = this.height;
    }

    render() {
        // Clear background
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.grid[row][col];
                const x = col * this.tileSize;
                const y = row * this.tileSize;

                if (cell === 1) {
                    // Draw Wall
                    this.ctx.fillStyle = '#0000AA'; // Classic blue for walls
                    this.ctx.fillRect(x, y, this.tileSize, this.tileSize);
                    
                    // Add an inner border to make walls distinctive and neon-like
                    this.ctx.strokeStyle = '#2222FF';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x, y, this.tileSize, this.tileSize);
                } else if (cell === 0) {
                    // Draw normal gameplay dot (pill)
                    this.ctx.fillStyle = '#FFB8AE'; // Classic dot color
                    this.ctx.beginPath();
                    this.ctx.arc(
                        x + this.tileSize / 2, 
                        y + this.tileSize / 2, 
                        3, 
                        0, 
                        Math.PI * 2
                    );
                    this.ctx.fill();
                    this.ctx.closePath();
                } else if (cell === 3) {
                    // Power Pellet
                    this.ctx.fillStyle = '#FFB8AE';
                    this.ctx.beginPath();
                    this.ctx.arc(
                        x + this.tileSize / 2, 
                        y + this.tileSize / 2, 
                        7, 
                        0, 
                        Math.PI * 2
                    );
                    this.ctx.fill();
                    this.ctx.closePath();
                } else if (cell === 2) {
                    // 2 signifies an empty space with no dot where characters could walk
                    // Render nothing
                }
            }
        }
    }
}
