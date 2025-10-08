// Game Scene - Main Gameplay
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.player = null;
        this.platforms = null;
        this.cursors = null;
        this.scoreText = null;
        this.platformTimer = null;
        this.lastPlatformY = 0;
    }

    // Create method modification
    create() {
        // Reset game state
        gameState.score = 0;
        gameState.isGameOver = false;
        gameState.platformSpeed = 200;
    
        // Create background
        this.cameras.main.setBackgroundColor('#000033');
    
        // Create platforms group
        this.platforms = this.physics.add.group({
            allowGravity: false,
            immovable: true
        });
    
        // Create initial platforms
        this.createInitialPlatforms();
    
        // Create player
        this.player = this.physics.add.sprite(400, 100);
        this.player.setCollideWorldBounds(true);
        this.player.setBounce(0.2);
        
        // Since we don't have a player image, create a simple shape
        this.player.setSize(40, 60);
        this.player.setDisplaySize(40, 60);
        
        // Create graphics for player
        this.playerGraphics = this.add.graphics();
        this.playerGraphics.fillStyle(0xff0000, 1);
        this.playerGraphics.fillRect(0, 0, 40, 60);
        this.playerGraphics.setDepth(1);
        
        // Follow player with camera
        this.cameras.main.startFollow(this.player);
    
        // Add collision between player and platforms
        this.physics.add.collider(this.player, this.platforms);
    
        // Set up controls
        this.cursors = this.input.keyboard.createCursorKeys();
        this.input.keyboard.on('keydown-SPACE', () => {
            if (gameState.isGameOver) {
                this.scene.restart();
            }
        });
    
        // Create score text
        this.scoreText = this.add.text(16, 16, 'Score: 0', {
            fontSize: '32px',
            fill: '#fff',
            fontFamily: 'Arial'
        });
        this.scoreText.setScrollFactor(0);
    
        // Create high score text
        this.highScoreText = this.add.text(16, 56, 'High Score: ' + gameState.highScore, {
            fontSize: '24px',
            fill: '#fff',
            fontFamily: 'Arial'
        });
        this.highScoreText.setScrollFactor(0);
    
        // Set up platform spawning
        this.platformTimer = this.time.addEvent({
            delay: 1000, // Spawn a new platform every second
            callback: this.spawnPlatform, 
            callbackScope: this,
            loop: true
        });
    
        // Instructions text
        this.instructionsText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height - 50, 
            'Use LEFT/RIGHT arrows to move, SPACE to restart', {
            fontSize: '18px',
            fill: '#fff',
            fontFamily: 'Arial'
        });
        this.instructionsText.setOrigin(0.5);
        this.instructionsText.setScrollFactor(0);
    }

    // Update method modification
    update() {
        if (gameState.isGameOver) {
            return;
        }
    
        // Update player graphics position
        this.playerGraphics.x = this.player.x - 20;
        this.playerGraphics.y = this.player.y - 30;
    
        // Player movement
        this.player.setVelocityX(0);
    
        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-200);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(200);
        }
    
        // Update score based on player's position
        const newScore = Math.floor(this.player.y / 10);
        if (newScore > gameState.score) {
            gameState.score = newScore;
            this.scoreText.setText('Score: ' + gameState.score);
        }
    
        // Check if player falls off screen
        if (this.player.y > this.cameras.main.height + 100) {
            this.gameOver();
        }
    
        // Speed up platforms as score increases
        if (gameState.score % 50 === 0 && gameState.score > 0) {
            gameState.platformSpeed = 200 + (gameState.score / 50) * 20;
            // Update velocity of all existing platforms
            this.platforms.children.each((platform) => {
                platform.setVelocityY(gameState.platformSpeed);
            });
        }
    
        // Clean up platforms that are off screen
        this.platforms.children.each((platform) => {
            if (platform.y > this.cameras.main.height + 100) {
                if (platform.graphics) {
                    platform.graphics.destroy();
                }
                platform.destroy();
            }
        });
    }

    // Game over method modification
    gameOver() {
        gameState.isGameOver = true;
        this.player.setTint(0xff0000);
        this.player.setVelocity(0);
        
        // Stop platform spawning
        this.platformTimer.remove();
        
        // Stop all platforms
        this.platforms.children.each((platform) => {
            platform.setVelocityY(0);
        });
        
        // Update high score if needed
        if (gameState.score > gameState.highScore) {
            gameState.highScore = gameState.score;
            localStorage.setItem('highScore', gameState.highScore);
            this.highScoreText.setText('High Score: ' + gameState.highScore);
        }
        
        // Show game over text temporarily
        const gameOverText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 50, 
            'GAME OVER', {
            fontSize: '64px',
            fill: '#ff0000',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5).setScrollFactor(0);
        
        // Switch to end scene after a short delay
        this.time.delayedCall(2000, () => {
            // Clean up before switching scenes
            gameOverText.destroy();
            this.scene.start('EndScene', { score: gameState.score });
        });
    }

    createInitialPlatforms() {
        // Create the first platform for player to start on
        const startPlatform = this.createPlatform(400, 200, 200, 20);
        this.platforms.add(startPlatform);
        this.lastPlatformY = 200;

        // Create some initial platforms
        for (let i = 0; i < 5; i++) {
            this.spawnPlatform();
        }
    }

    spawnPlatform() {
        // Random x position for platform
        const x = Phaser.Math.Between(50, 750);
        // Random y gap between platforms
        const yGap = Phaser.Math.Between(80, 150);
        const y = this.lastPlatformY + yGap;
        // Random width for platform
        const width = Phaser.Math.Between(100, 200);
        
        const platform = this.createPlatform(x, y, width, 20);
        this.platforms.add(platform);
        
        // Set platform velocity to move down
        platform.setVelocityY(gameState.platformSpeed);
        
        this.lastPlatformY = y;
    }

    createPlatform(x, y, width, height) {
        // Create a simple platform using graphics
        const platform = this.physics.add.sprite(x, y);
        platform.setSize(width, height);
        platform.setDisplaySize(width, height);
        
        const platformGraphics = this.add.graphics();
        platformGraphics.fillStyle(0x00ff00, 1);
        platformGraphics.fillRect(x - width/2, y - height/2, width, height);
        platformGraphics.setDepth(0);
        
        // Link graphics to platform so they move together
        platform.graphics = platformGraphics;
        platform.update = function() {
            this.graphics.x = this.x - width/2;
            this.graphics.y = this.y - height/2;
        };
        
        return platform;
    }
}