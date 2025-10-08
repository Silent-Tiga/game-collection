// End Scene - Game Over Screen
class EndScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndScene' });
    }

    create(data) {
        // Set background color
        this.cameras.main.setBackgroundColor('#000033');

        // Game over title
        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 150, 
            'GAME OVER', {
            fontSize: '72px',
            fill: '#ff0000',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);

        // Final score
        const finalScore = data.score || gameState.score;
        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 - 50, 
            'Final Score: ' + finalScore, {
            fontSize: '48px',
            fill: '#fff',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);

        // High score
        if (finalScore > gameState.highScore) {
            gameState.highScore = finalScore;
            localStorage.setItem('highScore', gameState.highScore);
            this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 50, 
                'NEW HIGH SCORE!', {
                fontSize: '36px',
                fill: '#ffff00',
                fontFamily: 'Arial',
                align: 'center'
            }).setOrigin(0.5);
        } else {
            this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 50, 
                'High Score: ' + gameState.highScore, {
                fontSize: '36px',
                fill: '#fff',
                fontFamily: 'Arial',
                align: 'center'
            }).setOrigin(0.5);
        }

        // Restart instruction
        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 150, 
            'Press SPACE to Play Again', {
            fontSize: '32px',
            fill: '#fff',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);

        // Game title
        this.add.text(this.cameras.main.width / 2, 100, 
            'MAN GO DOWN - 100 FLOORS', {
            fontSize: '36px',
            fill: '#00ff00',
            fontFamily: 'Arial',
            align: 'center'
        }).setOrigin(0.5);

        // Controls
        this.input.keyboard.on('keydown-SPACE', () => {
            this.scene.start('GameScene');
        });

        // Add some animation effects
        this.pulseText(this.children.getAt(0)); // Pulse game over text
    }

    pulseText(text) {
        this.tweens.add({
            targets: text,
            scale: {
                from: 1,
                to: 1.1,
                duration: 1000,
                ease: 'Sine.easeInOut'
            },
            yoyo: true,
            repeat: -1
        });
    }
}