// Boot Scene - Resource Loading
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Create loading bar
        const loadingBar = this.add.graphics();
        this.load.on('progress', (value) => {
            loadingBar.clear();
            loadingBar.fillStyle(0xffffff, 1);
            loadingBar.fillRect(0, this.cameras.main.height / 2 - 20, this.cameras.main.width * value, 40);
        });

        this.load.on('complete', () => {
            loadingBar.destroy();
        });

        // Load game assets
        // Since we don't have actual image files, we'll use basic shapes in the game
        // For a real implementation, you would load your sprites here
        // this.load.image('player', 'assets/player.png');
        // this.load.image('platform', 'assets/platform.png');
    }

    create() {
        // Display loading text
        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 60, 'LOADING GAME...', {
            font: '24px Arial',
            fill: '#ffffff'
        }).setOrigin(0.5);

        // Switch to game scene after a short delay
        this.time.delayedCall(1000, () => {
            this.scene.start('GameScene');
        });
    }
}