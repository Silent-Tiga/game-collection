// Man Go Down - 100 Floors Game
// Pure JavaScript implementation using Canvas API

// Import ad system
// In a real project, this would be a proper import
// For now, assuming adSystem.js is loaded before game.js

// Game initialization
window.addEventListener('load', function() {
    // Get canvas and context
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // Game dimensions
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    
    // Power-up inventory
    const powerUpInventory = {
        shield: parseInt(localStorage.getItem('powerUp_shield') || '0'),
        springShoes: parseInt(localStorage.getItem('powerUp_springShoes') || '0'),
        shortFlight: parseInt(localStorage.getItem('powerUp_shortFlight') || '0'),
        magnet: parseInt(localStorage.getItem('powerUp_magnet') || '0')
    };
    
    // Initialize power-up buttons after inventory is defined
    initPowerUpButtons();
    
    // Save inventory to localStorage
    function saveInventory() {
        localStorage.setItem('powerUp_shield', powerUpInventory.shield);
        localStorage.setItem('powerUp_springShoes', powerUpInventory.springShoes);
        localStorage.setItem('powerUp_shortFlight', powerUpInventory.shortFlight);
        localStorage.setItem('powerUp_magnet', powerUpInventory.magnet);
    }
    
    // Game state
    const gameState = {
        score: 0,
        highScore: localStorage.getItem('manGoDownHighScore') || 0,
        isGameOver: false,
        isMainMenu: true,  // 添加主菜单状态
        platformSpeed: 1,  // 初始速度从1开始
        basePlatformSpeed: 1,  // 基础速度，可以被方块减速系统修改
        gravity: 0.15,  // 进一步减小重力，使下落更缓慢
        jumpStrength: -10,
        level: 1,
        showingLevelComplete: false,  // 是否显示关卡完成界面
        coins: parseInt(localStorage.getItem('manGoDownCoins') || '0'),  // 金币数量（转换为数字）
        // Ad related state
        revivesUsed: 0,
        showFiftyFloorPrompt: true,
        hasShownPreGameAd: false,
        // Coin multiplier mini-game state
        levelCoins: 0,  // 当前关卡获得的金币
        showingCoinMultiplier: false,  // 是否显示金币翻倍选项
        multiplierValue: 0,  // 当前倍率值
        finalMultiplier: 0  // 最终确定的倍率
    };
    
    // Update high score display
    document.getElementById('highScore').textContent = `High Score: ${gameState.highScore}`;
    document.getElementById('level').textContent = `Level: ${gameState.level}`;
    document.getElementById('coinsDisplay').textContent = `Coins: ${gameState.coins}`;
    
    // Initialize power-up buttons
    function initPowerUpButtons() {
        // Get or create power-up container
        let powerUpContainer = document.getElementById('powerUpContainer');
        if (!powerUpContainer) {
            powerUpContainer = document.createElement('div');
            powerUpContainer.id = 'powerUpContainer';
            powerUpContainer.style.position = 'fixed';
            powerUpContainer.style.bottom = '20px';
            powerUpContainer.style.left = '50%';
            powerUpContainer.style.transform = 'translateX(-50%)';
            powerUpContainer.style.display = 'flex';
            powerUpContainer.style.gap = '10px';
            powerUpContainer.style.zIndex = '99';
            document.body.appendChild(powerUpContainer);
        }
        
        // Power-up button configuration
        const powerUps = [
            {
                id: 'shield',
                name: 'Shield',
                color: '#0099ff',
                icon: '/assets/images/shield.svg',
                description: 'Blocks 1 damage'
            },
            {
                id: 'springShoes',
                name: 'Spring Shoes',
                color: '#00ff00',
                icon: '/assets/images/spring_shoes.svg',
                description: 'Double jump height for 10s'
            },
            {
                id: 'shortFlight',
                name: 'Short Flight',
                color: '#ff9900',
                icon: '/assets/images/flight.svg',
                description: 'Fly without gravity for 5s'
            },
            {
                id: 'magnet',
                name: 'Magnet',
                color: '#ff66cc',
                icon: '/assets/images/magnet.svg',
                description: 'Attracts coins for 15s'
            }
        ];
        
        // Create buttons
        powerUps.forEach(powerUp => {
            const button = document.createElement('div');
            button.id = `powerUpButton_${powerUp.id}`;
            button.style.position = 'relative';
            button.style.width = '60px';
            button.style.height = '60px';
            button.style.backgroundColor = powerUp.color;
            button.style.border = '2px solid white';
            button.style.borderRadius = '10px';
            button.style.display = 'flex';
            button.style.alignItems = 'center';
            button.style.justifyContent = 'center';
            button.style.fontSize = '24px';
            button.style.cursor = 'pointer';
            button.style.boxShadow = '0 4px 8px rgba(0,0,0,0.3)';
            button.style.transition = 'transform 0.2s';
            button.title = `${powerUp.name}: ${powerUp.description}`;
            
            // Icon
            const icon = document.createElement('img');
            icon.src = powerUp.icon;
            icon.alt = powerUp.name;
            icon.style.width = '40px';
            icon.style.height = '40px';
            button.appendChild(icon);
            
            // Count display
            const count = document.createElement('div');
            count.id = `powerUpCount_${powerUp.id}`;
            count.style.position = 'absolute';
            count.style.top = '-10px';
            count.style.right = '-10px';
            count.style.width = '24px';
            count.style.height = '24px';
            count.style.backgroundColor = '#ff0000';
            count.style.color = 'white';
            count.style.borderRadius = '50%';
            count.style.display = 'flex';
            count.style.alignItems = 'center';
            count.style.justifyContent = 'center';
            count.style.fontSize = '14px';
            count.style.fontWeight = 'bold';
            count.textContent = powerUpInventory[powerUp.id];
            button.appendChild(count);
            
            // Add click event
            button.addEventListener('click', function() {
                usePowerUp(powerUp.id);
            });
            
            // Hover effect
            button.addEventListener('mouseenter', function() {
                this.style.transform = 'scale(1.1)';
            });
            
            button.addEventListener('mouseleave', function() {
                this.style.transform = 'scale(1)';
            });
            
            powerUpContainer.appendChild(button);
        });
        
        // Initially hide power-up buttons (will show during gameplay)
        powerUpContainer.style.display = 'none';
    }
    
    // Update power-up counts display
    function updatePowerUpCounts() {
        for (let key in powerUpInventory) {
            const countElement = document.getElementById(`powerUpCount_${key}`);
            if (countElement) {
                countElement.textContent = powerUpInventory[key];
                // Change color based on availability
                if (powerUpInventory[key] <= 0) {
                    countElement.style.backgroundColor = '#666666';
                } else {
                    countElement.style.backgroundColor = '#ff0000';
                }
            }
        }
    }
    
    // Show or hide power-up buttons
    function togglePowerUpButtons(show) {
        const container = document.getElementById('powerUpContainer');
        if (container) {
            container.style.display = show ? 'flex' : 'none';
        }
    }
    
    // Use a power-up
    function usePowerUp(type) {
        if (powerUpInventory[type] > 0 && !gameState.isMainMenu && !gameState.isGameOver && !gameState.showingLevelComplete) {
            // Decrease inventory
            powerUpInventory[type]--;
            saveInventory();
            updatePowerUpCounts();
            
            // Activate power-up
            if (window.adSystem) {
                switch (type) {
                    case 'shield':
                        window.adSystem.activateShield();
                        break;
                    case 'springShoes':
                        window.adSystem.activateSpringShoes();
                        break;
                    case 'shortFlight':
                        window.adSystem.activateShortFlight();
                        break;
                    case 'magnet':
                        // Add magnet implementation here
                        activateMagnet();
                        break;
                }
            }
            
            // Show usage feedback
            showPowerUpFeedback(type);
        } else if (powerUpInventory[type] <= 0) {
            // No power-ups left, prompt to watch ad
            showAdPromptForPowerUp(type);
        }
    }
    
    // Activate magnet power-up
    function activateMagnet() {
        if (!window.adSystem) return;
        
        // Create magnet power-up entry if not exists
        if (!window.adSystem.powerUps.magnet) {
            window.adSystem.powerUps.magnet = {
                name: 'Magnet',
                description: 'Attracts coins from a distance',
                isActive: false,
                duration: 15000, // 15 seconds in ms
                startTime: 0
            };
        }
        
        // Activate magnet
        window.adSystem.powerUps.magnet.isActive = true;
        window.adSystem.powerUps.magnet.startTime = Date.now();
        
        // Play power-up sound
        if (window.audioSystem) {
            window.audioSystem.playSound('powerup');
        }
        
        // Add magnet status check to adSystem
        if (!window.adSystem.isMagnetActive) {
            window.adSystem.isMagnetActive = function() {
                const powerUp = this.powerUps.magnet;
                if (!powerUp || !powerUp.isActive) return false;
                
                // Check if duration has expired
                if (Date.now() - powerUp.startTime > powerUp.duration) {
                    powerUp.isActive = false;
                    return false;
                }
                return true;
            };
        }
        
        console.log('Magnet activated');
    }
    
    // Show ad prompt for power-up
    function showAdPromptForPowerUp(type) {
        const powerUpNames = {
            shield: 'Shield',
            springShoes: 'Spring Shoes',
            shortFlight: 'Short Flight',
            magnet: 'Magnet'
        };
        
        if (window.adSystem) {
            window.adSystem.showAd(`free${type.charAt(0).toUpperCase() + type.slice(1)}`, () => {
                // Add power-up to inventory
                powerUpInventory[type]++;
                saveInventory();
                updatePowerUpCounts();
                
                // Show custom notification instead of alert
                const notification = document.createElement('div');
                notification.style.position = 'fixed';
                notification.style.top = '50%';
                notification.style.left = '50%';
                notification.style.transform = 'translate(-50%, -50%)';
                notification.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
                notification.style.color = '#00ff00';
                notification.style.padding = '20px 40px';
                notification.style.borderRadius = '10px';
                notification.style.fontSize = '24px';
                notification.style.zIndex = '1000';
                notification.style.textAlign = 'center';
                notification.textContent = `You have received a ${powerUpNames[type]}!`;
                document.body.appendChild(notification);
                
                // Remove notification after 2 seconds
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 2000);
            });
        }
    }
    
    // Show power-up usage feedback
    function showPowerUpFeedback(type) {
        const feedback = document.createElement('div');
        feedback.style.position = 'absolute';
        feedback.style.top = '50%';
        feedback.style.left = '50%';
        feedback.style.transform = 'translate(-50%, -50%)';
    }
    
    // Global function to update power-up inventory from shop
    window.updatePowerUpInventory = function(itemId) {
        // Map shop item IDs to power-up inventory keys
        const itemMap = {
            'doubleJump': 'doubleJump',
            'slowFall': 'slowFall',
            'magnet': 'magnet'
        };
        
        const inventoryKey = itemMap[itemId];
        if (inventoryKey && powerUpInventory[inventoryKey] !== undefined) {
            // Increment inventory count
            powerUpInventory[inventoryKey]++;
            saveInventory();
            updatePowerUpCounts();
        }
        feedback.style.padding = '20px 40px';
        feedback.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        feedback.style.color = 'white';
        feedback.style.borderRadius = '10px';
        feedback.style.fontSize = '24px';
        feedback.style.zIndex = '101';
        feedback.style.opacity = '0';
        feedback.style.transition = 'opacity 0.5s';
        
        const powerUpNames = {
            shield: 'Shield Activated!',
            springShoes: 'Spring Shoes On!',
            shortFlight: 'Flight Engaged!',
            magnet: 'Magnet Active!'
        };
        
        feedback.textContent = powerUpNames[type];
        document.getElementById('gameContainer').appendChild(feedback);
        
        // Animate feedback
        setTimeout(() => {
            feedback.style.opacity = '1';
        }, 10);
        
        setTimeout(() => {
            feedback.style.opacity = '0';
            setTimeout(() => {
                feedback.remove();
            }, 500);
        }, 2000);
    }
    
    // Player object
    const player = {
        x: WIDTH / 2 - 20,
        y: HEIGHT - 200,
        width: 40,
        height: 60,
        velocityX: 0,
        velocityY: 0,
        speed: 5,
        jumpSpeed: -10,
        fallSpeed: 5,
        onGround: false,
        invulnerable: false,
        invulnerableEndTime: 0,
        fellOffScreen: false
    };
    
    // Platforms array
    const platforms = [];
    
    // Coins array
    const coins = [];
    
    // Spikes array (new for top spikes)
    const spikes = [];
    
    // Keyboard controls
    const keys = {
        left: false,
        right: false,
        up: false,
        down: false,
        space: false
    };
    
    // Create initial platforms
    function createInitialPlatforms() {
        // Clear existing platforms
        platforms.length = 0;
        coins.length = 0;
        spikes.length = 0;
        
        // Create platforms from bottom to top (减少初始平台数量)
        for (let i = 0; i < 10; i++) {
            const platform = {
                x: Math.random() * (WIDTH - 150) + 25,
                y: HEIGHT + i * 100,  // 增加平台间距，降低出现频率
                width: Math.random() * 100 + 100,
                height: 20,
                type: 'normal' // Default type
            };
            
            // For some initial platforms, set different types
            if (i > 2) { // Skip first few platforms to ensure playability
                const rand = Math.random();
                if (rand < 0.15) { // 15% chance for spike platform
                    platform.type = 'spike';
                } else if (rand < 0.3) { // 15% chance for bounce platform
                    platform.type = 'bounce';
                } else if (rand < 0.45) { // 15% chance for moving platform
                    platform.type = 'moving';
                }
            }
            
            // 确保平台不重合
            if (i > 0) {
                checkAndAdjustPlatformOverlap(platform, i);
            }
            
            platforms.push(platform);
            
            // 有一定概率在平台上生成金币
            if (Math.random() < 0.3) {
                spawnCoinOnPlatform(platform);
            }
        }
        
        // Add a starting platform
        const startingPlatform = {
            x: WIDTH / 2 - 100,
            y: HEIGHT - 100,
            width: 200,
            height: 20,
            type: 'normal' // Starting platform is always normal
        };
        platforms.push(startingPlatform);
        
        // 在起始平台上生成一些金币
        for (let i = 0; i < 3; i++) {
            spawnCoinOnPlatform(startingPlatform);
        }
        
        // Create initial spikes at the top of the screen
        createTopSpikes();
    }
    
    // Create top spikes
    function createTopSpikes() {
        // Clear existing spikes first
        spikes.length = 0;
        
        // Create spikes along the top of the screen
        const spikeWidth = 20;
        const spikeHeight = 30;
        const numSpikes = Math.ceil(WIDTH / spikeWidth);
        
        // Randomize spike positions to make it more interesting
        const gapChance = 0.3; // 30% chance of a gap in the spikes
        
        for (let i = 0; i < numSpikes; i++) {
            // Skip some positions randomly to create gaps
            if (Math.random() < gapChance) continue;
            
            const spike = {
                x: i * spikeWidth,
                y: 0, // Fixed at the top of the screen
                width: spikeWidth,
                height: spikeHeight
            };
            spikes.push(spike);
        }
    }
    
    // 检查并调整平台重叠
    function checkAndAdjustPlatformOverlap(newPlatform, newPlatformIndex) {
        let overlapFound = true;
        
        // 尝试多次调整平台位置，直到没有重叠或达到最大尝试次数
        for (let attempts = 0; attempts < 10 && overlapFound; attempts++) {
            overlapFound = false;
            
            // 检查与之前所有平台的重叠
            for (let i = 0; i < newPlatformIndex; i++) {
                const existingPlatform = platforms[i];
                
                // 计算垂直距离
                const verticalDistance = Math.abs(newPlatform.y - existingPlatform.y);
                
                // 如果垂直距离太近，检查水平重叠
                if (verticalDistance < 80) {  // 设置最小垂直间距
                    // 检查水平重叠
                    if (!(newPlatform.x + newPlatform.width < existingPlatform.x || 
                          newPlatform.x > existingPlatform.x + existingPlatform.width)) {
                        // 有重叠，调整新平台的x位置
                        if (Math.random() < 0.5) {
                            newPlatform.x = existingPlatform.x - newPlatform.width - 20;
                        } else {
                            newPlatform.x = existingPlatform.x + existingPlatform.width + 20;
                        }
                        
                        // 确保平台在画布内
                        if (newPlatform.x < 0) {
                            newPlatform.x = 0;
                        } else if (newPlatform.x + newPlatform.width > WIDTH) {
                            newPlatform.x = WIDTH - newPlatform.width;
                        }
                        
                        overlapFound = true;
                        break;  // 重新检查所有平台
                    }
                }
            }
        }
    }
    
    // 在平台上生成金币
    function spawnCoinOnPlatform(platform) {
        const coinX = platform.x + Math.random() * (platform.width - 20) + 10;
        const coinY = platform.y - 15;
        
        coins.push({
            x: coinX,
            y: coinY,
            radius: 10,
            value: 1  // 金币价值
        });
    }
    
    // Spawn new platforms
    function spawnPlatform() {
        // Spawn new platform at the bottom
        const platform = {
            x: Math.random() * (WIDTH - 150) + 25,
            y: HEIGHT,
            width: Math.random() * 100 + 100,
            height: 20,
            type: 'normal' // Default type
        };
        
        // Randomly determine platform type with probabilities
        const rand = Math.random();
        if (rand < 0.15) { // 15% chance for spike platform
            platform.type = 'spike';
        } else if (rand < 0.3) { // 15% chance for bounce platform
            platform.type = 'bounce';
        } else if (rand < 0.45) { // 15% chance for moving platform
            platform.type = 'moving';
        }
        
        // 确保新平台与已有平台不重叠
        let adjusted = false;
        for (let attempts = 0; attempts < 10 && !adjusted; attempts++) {
            let overlapping = false;
            
            for (let i = 0; i < platforms.length; i++) {
                const existingPlatform = platforms[i];
                const verticalDistance = Math.abs(platform.y - existingPlatform.y);
                
                if (verticalDistance < 80) {  // 最小垂直间距
                    if (!(platform.x + platform.width < existingPlatform.x || 
                          platform.x > existingPlatform.x + existingPlatform.width)) {
                        // 有重叠，调整位置
                        platform.x = Math.random() * (WIDTH - 150) + 25;
                        overlapping = true;
                        break;
                    }
                }
            }
            
            if (!overlapping) {
                adjusted = true;
            }
        }
        
        platforms.push(platform);
        
        // 有一定概率在平台上生成金币
        if (Math.random() < 0.3) {
            spawnCoinOnPlatform(platform);
        }
    }
    
    // Update game state
    function update() {
        // Update audio based on game state
        if (window.audioSystem) {
            // Start BGM if game is active and not muted
            if (!gameState.isMainMenu && !gameState.showingLevelComplete && !gameState.isGameOver) {
                window.audioSystem.toggleBgm(true);
            } else if (gameState.isMainMenu || gameState.isGameOver) {
                // Pause BGM in main menu or game over
                window.audioSystem.toggleBgm(false);
            }
        }
        
        // Check for main menu input
        if (gameState.isMainMenu) {
            // 主菜单状态下不需要键盘输入，通过按钮控制
            return;  // Don't update game state while in main menu
        }
        
        if (gameState.isGameOver) {
            // Check for restart
            if (keys.space) {
                restartGame();
                keys.space = false; // Prevent continuous restart
            }
            return;
        }
        
        if (gameState.showingLevelComplete) {
            // Check for continue or skip
            if (keys.space) {
                if (gameState.showingCoinMultiplier && gameState.finalMultiplier === 0) {
                    // Skip ad and continue
                    continueToNextLevel();
                }
                keys.space = false; // Prevent continuous action
            }
            return;
        }
        
        // Check if score reaches 50 floors for the first time
        if (window.adSystem && gameState.score === 50 && gameState.showFiftyFloorPrompt) {
            gameState.showFiftyFloorPrompt = false;
            window.adSystem.showSpringShoesAd(() => {}, () => {});
        }
        
        // Check for emergency flight situation
        if (window.adSystem && window.adSystem.checkEmergencyFlight(player, platforms)) {
            window.adSystem.showEmergencyFlightAd(() => {}, () => {});
        }
        
        // Update player position
        updatePlayer();
        
        // Update platforms
        updatePlatforms();
        
        // Update coins
        updateCoins();
        
        // Check collisions
        checkCollisions();
        
        // Check coin collection
        checkCoinCollection();
        
        // Update score is now handled in updatePlatforms
        
        // Speed up game as score increases
        if (gameState.score % 10 === 0 && gameState.score > 0) {
            gameState.platformSpeed = 1 + (gameState.score / 50);
        }
        
        // Check for level up
        if (gameState.score > 0 && gameState.score % 100 === 0 && gameState.score / 100 >= gameState.level) {
            showLevelCompleteScreen();
        }
    }
    
    // Update coins
    function updateCoins() {
        // Move coins up with platforms
        for (let i = 0; i < coins.length; i++) {
            coins[i].y -= gameState.platformSpeed;
        }
        
        // Apply magnet effect if active
        if (window.adSystem && window.adSystem.magnetActive) {
            const magnetRadius = 200; // 磁铁吸引范围
            const magnetStrength = 5; // 磁铁吸引力强度
            
            for (let i = 0; i < coins.length; i++) {
                const coin = coins[i];
                
                // 计算金币与玩家之间的距离
                const dx = player.x + player.width / 2 - coin.x;
                const dy = player.y + player.height / 2 - coin.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // 如果金币在磁铁范围内，吸引金币向玩家移动
                if (distance < magnetRadius && distance > 0) {
                    // 计算移动方向的单位向量
                    const dirX = dx / distance;
                    const dirY = dy / distance;
                    
                    // 根据距离调整吸引力大小
                    const force = magnetStrength * (1 - distance / magnetRadius);
                    
                    // 应用吸引力
                    coin.x += dirX * force;
                    coin.y += dirY * force;
                }
            }
        }
        
        // Remove coins that are off screen (top)
        for (let i = coins.length - 1; i >= 0; i--) {
            if (coins[i].y + coins[i].radius < 0) {
                coins.splice(i, 1);
            }
        }
    }
    
    // Check coin collection
    function checkCoinCollection() {
        for (let i = coins.length - 1; i >= 0; i--) {
            const coin = coins[i];
            
            // 简单的圆形碰撞检测
            const dx = player.x + player.width / 2 - coin.x;
            const dy = player.y + player.height / 2 - coin.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < player.width / 2 + coin.radius) {
                // 收集金币
                gameState.coins += coin.value;
                document.getElementById('coinsDisplay').textContent = `Coins: ${gameState.coins}`;
                localStorage.setItem('manGoDownCoins', gameState.coins);
                
                // Play coin collection sound
                if (window.audioSystem) {
                    window.audioSystem.playSound('coin');
                }
                
                // 从数组中移除金币
                coins.splice(i, 1);
            }
        }
    }
    
    // Show level complete screen
    function showLevelCompleteScreen() {
        // Play level complete sound
        if (window.audioSystem) {
            window.audioSystem.playSound('level_complete');
        }
        
        gameState.showingLevelComplete = true;
        gameState.level = Math.floor(gameState.score / 100) + 1;
        gameState.levelCoins = gameState.coins - (parseInt(localStorage.getItem('manGoDownCoinsBeforeLevel') || '0'));
        localStorage.setItem('manGoDownCoinsBeforeLevel', gameState.coins);
        // Hide power-up buttons
        togglePowerUpButtons(false);
        
        // Prepare coin multiplier mini-game
        gameState.showingCoinMultiplier = true;
        gameState.multiplierValue = 3; // Default 3x multiplier
        gameState.finalMultiplier = 0;
    }
    
    // Continue to next level
    function continueToNextLevel() {
        gameState.showingLevelComplete = false;
        gameState.showingCoinMultiplier = false;
        
        // Hide main menu buttons
        document.getElementById('mainMenuButtons').style.display = 'none';
        
        // Show power-up buttons
        togglePowerUpButtons(true);
        
        // Update level display
        document.getElementById('level').textContent = `Level: ${gameState.level}`;
        
        // Use base platform speed for next level (modified by Block Deceleration if applicable)
        gameState.platformSpeed = gameState.basePlatformSpeed;
    }
    
    // Start coin multiplier mini-game - Simplified version
    function startCoinMultiplierGame() {
        // Play power-up sound for bonus coins
        if (window.audioSystem) {
            window.audioSystem.playSound('powerup');
        }
        if (window.adSystem) {
            window.adSystem.showCoinMultiplierAd(() => {
                // Ad successfully shown
                // Apply 3x multiplier directly
                gameState.finalMultiplier = 3;
                
                // Apply multiplier
                const bonusCoins = Math.floor(gameState.levelCoins * (gameState.finalMultiplier - 1));
                gameState.coins += bonusCoins;
                document.getElementById('coinsDisplay').textContent = `Coins: ${gameState.coins}`;
                localStorage.setItem('manGoDownCoins', gameState.coins);
                
                // Show bonus coins effect
                setTimeout(() => {
                    continueToNextLevel();
                }, 2000);
            }, () => {
                // Ad cancelled, go to next level without bonus
                continueToNextLevel();
            });
        } else {
            // No ad system, go to next level directly
            continueToNextLevel();
        }
    }
    
    // Update player
    function updatePlayer() {
        // Check if invulnerability has expired
        if (player.invulnerable && Date.now() > player.invulnerableEndTime) {
            player.invulnerable = false;
        }
        // Handle horizontal movement
        player.velocityX = 0;
        if (keys.left) {
            player.velocityX = -player.speed;
        } else if (keys.right) {
            player.velocityX = player.speed;
        }
        
        // Handle jump (which moves player up)
        if ((keys.space || keys.up) && player.onGround) {
            // Play jump sound
            if (window.audioSystem) {
                window.audioSystem.playSound('jump');
            }
            // Check if spring shoes power-up is active
            let jumpSpeed = player.jumpSpeed;
            if (window.adSystem && window.adSystem.isSpringShoesActive()) {
                jumpSpeed = jumpSpeed * 2; // Double jump height
            }
            player.velocityY = jumpSpeed;
            player.onGround = false;
        }
        
        // Check if short flight power-up is active
        if (window.adSystem && window.adSystem.isShortFlightActive()) {
            // No gravity during flight
            player.velocityY = 0;
            // Allow vertical movement during flight with up/down keys
            if (keys.up) {
                player.velocityY = -5; // Move up
            } else if (keys.down) {
                player.velocityY = 5; // Move down
            }
        } else {
            // Apply gravity (which pulls player down)
            if (!player.onGround) {
                player.velocityY += gameState.gravity;
                // 添加下落速度限制，防止速度过快
                if (player.velocityY > player.fallSpeed) {
                    player.velocityY = player.fallSpeed;
                }
            } else {
                player.velocityY = 0;
            }
        }
        
        // Update position
        player.x += player.velocityX;
        player.y += player.velocityY;
        
        // Boundary checks
        if (player.x < 0) {
            player.x = 0;
        } else if (player.x + player.width > WIDTH) {
            player.x = WIDTH - player.width;
        }
        
        // Keep player within vertical bounds
        if (player.y < 0) {
            player.y = 0;
            player.velocityY = 0;
        } else if (player.y + player.height > HEIGHT) {
            // Mark that death was caused by falling off screen
            player.fellOffScreen = true;
            gameOver();
        }
        
        // Reset onGround flag
        player.onGround = false;
    }
    
    // Update platforms
    function updatePlatforms() {
        // Move platforms up
        for (let i = 0; i < platforms.length; i++) {
            platforms[i].y -= gameState.platformSpeed;
            
            // Move moving platforms horizontally
            if (platforms[i].type === 'moving') {
                if (!platforms[i].direction) {
                    platforms[i].direction = Math.random() > 0.5 ? 1 : -1; // Random initial direction
                    platforms[i].moveSpeed = 0.8; // Reduced horizontal movement speed
                }
                
                platforms[i].x += platforms[i].direction * platforms[i].moveSpeed;
                
                // Reverse direction if platform hits edge
                if (platforms[i].x <= 0 || platforms[i].x + platforms[i].width >= WIDTH) {
                    platforms[i].direction *= -1;
                }
            }
        }
        
        // Spikes are fixed at the top, no movement needed
        
        // Remove platforms that are off screen (top)
        for (let i = platforms.length - 1; i >= 0; i--) {
            if (platforms[i].y + platforms[i].height < 0) {
                platforms.splice(i, 1);
                // Increase score when platform goes off screen
                gameState.score++;
                document.getElementById('score').textContent = `Score: ${gameState.score}`;
            }
        }
        
        // Remove spikes that are off screen (bottom)
        for (let i = spikes.length - 1; i >= 0; i--) {
            if (spikes[i].y > HEIGHT) {
                spikes.splice(i, 1);
            }
        }
        
        // Spawn new platforms at the bottom if needed (减少最大平台数量)
        if (platforms.length < 8) {
            spawnPlatform();
        }
        
        // Add new spikes at the top when needed (randomly)
        if (spikes.length === 0 || Math.random() < 0.01) { // 1% chance each frame to spawn spikes
            createTopSpikes();
        }
    }
    
    // Check collisions
    function checkCollisions() {
        for (let i = 0; i < platforms.length; i++) {
            const platform = platforms[i];
            
            // Simple AABB collision detection
            if (
                player.x < platform.x + platform.width &&
                player.x + player.width > platform.x &&
                player.y < platform.y + platform.height &&
                player.y + player.height > platform.y
            ) {
                // Player is falling onto the platform (top collision)
                if (player.velocityY > 0) {
                    // Handle spike platforms - only trigger if hitting from above
                    if (platform.type === 'spike') {
                        // Check if player is invulnerable
                        if (player.invulnerable) {
                            // Play hit sound but don't die
                            if (window.audioSystem) {
                                window.audioSystem.playSound('hit');
                            }
                            // Player is invulnerable - bounce slightly
                            player.y = platform.y - player.height - 10;
                            player.velocityY = -5;
                            player.onGround = false;
                        } else {
                            // Check if player has shield
                            if (window.adSystem && window.adSystem.useShield()) {
                                // Shield was used - don't end the game
                                player.y = platform.y - player.height - 10;
                                player.velocityY = -5; // Bounce slightly
                                player.onGround = false;
                                player.invulnerable = true;
                                player.invulnerableEndTime = Date.now() + 10000; // 10 seconds of invulnerability
                            } else {
                                // No shield - trigger game over
                                gameOver();
                                break;
                            }
                        }
                    } else if (platform.type === 'bounce') {
                        // Bounce platform with reduced jump height
                        player.y = platform.y - player.height;
                        player.velocityY = -5; // Reduced jump height
                        player.onGround = false;
                    } else {
                        // Regular or moving platform
                        player.y = platform.y - player.height;
                        player.velocityY = 0;
                        player.onGround = true;
                    }
                } 
                // Player is jumping up and hits the bottom of a platform
                else if (player.velocityY < 0) {
                    // Set player position to just below the platform
                    player.y = platform.y + platform.height;
                    // Let player fall with normal gravity
                    player.velocityY = 0.5; // Small downward velocity to start falling
                    player.onGround = false;
                }
            }
        }
        
        // Check collision with spikes (尖刺碰撞检测)
        for (let i = 0; i < spikes.length; i++) {
            const spike = spikes[i];
            
            // Simple AABB collision detection
            if (
                player.x < spike.x + spike.width &&
                player.x + player.width > spike.x &&
                player.y < spike.y + spike.height &&
                player.y + player.height > spike.y
            ) {
                // Check if player is invulnerable
            if (player.invulnerable) {
                // Player is invulnerable - do nothing
                continue;
            }
            
            // Player hit a spike - trigger game over
            // Shield will block this damage if active
            // Play hit sound
            if (window.audioSystem) {
                window.audioSystem.playSound('hit');
            }
            gameOver();
            break; // No need to check other spikes after collision
            }
        }
    }
    
    // Update score - Removed since score is updated in updatePlatforms
    function updateScore() {
        // Score is now updated when platforms go off screen
    }
    
    // Game over function
    function gameOver() {
        // Check if shield is active and can be used to prevent game over
        if (window.adSystem && window.adSystem.useShield()) {
            // Shield was used - don't end the game
            player.y = HEIGHT - 150; // Reset player position
            player.velocityY = 0;
            player.onGround = true;
            player.invulnerable = true;
            player.invulnerableEndTime = Date.now() + 10000; // 10 seconds of invulnerability
            return;
        }
        
        gameState.isGameOver = true;
        
        // Hide power-up buttons
        togglePowerUpButtons(false);
        
        // Update high score if needed
        if (gameState.score > gameState.highScore) {
            gameState.highScore = gameState.score;
            localStorage.setItem('manGoDownHighScore', gameState.highScore);
            document.getElementById('highScore').textContent = `High Score: ${gameState.highScore}`;
        }
        
        // Offer revive option with ad
        if (window.adSystem && gameState.revivesUsed < 3) { // Limit revives to 3 per game
                // 传递成功回调和取消回调两个函数参数
                window.adSystem.showReviveAd(
                    // 成功回调函数
                    function() {
                        console.log('=== REVIVE PROCESS START ===');
                        console.log('Initial game state:', {
                            isGameOver: gameState.isGameOver,
                            isMainMenu: gameState.isMainMenu,
                            showingLevelComplete: gameState.showingLevelComplete,
                            revivesUsed: gameState.revivesUsed
                        });
                        
                        // 1. 完全重置游戏状态 - 这是让游戏继续运行的核心
                        gameState.isGameOver = false;
                        gameState.isMainMenu = false;
                        gameState.showingLevelComplete = false;
                        gameState.revivesUsed++;
                        
                        console.log('After state reset:', {
                            isGameOver: gameState.isGameOver,
                            isMainMenu: gameState.isMainMenu,
                            showingLevelComplete: gameState.showingLevelComplete
                        });
                        
                        // 2. 找到最低的平台（y值最大的平台）
                        let lowestPlatform = null;
                        let lowestY = -Infinity;
                        
                        console.log('Finding lowest platform among', platforms.length, 'platforms');
                        
                        for (let i = 0; i < platforms.length; i++) {
                            if (platforms[i].y > lowestY) {
                                lowestY = platforms[i].y;
                                lowestPlatform = platforms[i];
                            }
                        }
                        
                        if (lowestPlatform) {
                            console.log('Found lowest platform at y:', lowestPlatform.y, 'width:', lowestPlatform.width);
                        } else {
                            console.log('No platforms found, using default position');
                        }
                        
                        // 3. 在最低平台上复活玩家
                        player.velocityY = -8; // 为掉落导致的死亡添加升空机制
                        player.onGround = false;
                        player.jumping = true;
                        player.gravity = gravity; // 使用全局gravity变量而不是gameState.gravity
                        
                        // 如果是因为掉落导致的死亡，触发升空机制
                        if (player.fellOffScreen) {
                            console.log('触发掉落死亡的升空机制');
                            player.velocityY = -10; // 更强的升空速度
                            player.fellOffScreen = false; // 重置标记
                        }
                        
                        if (lowestPlatform) {
                            // 将玩家放在最低平台的中央
                            player.x = lowestPlatform.x + lowestPlatform.width / 2 - player.width / 2;
                            player.y = lowestPlatform.y - player.height;
                        } else {
                            // 如果没有找到平台，使用默认位置
                            player.x = WIDTH / 2 - player.width / 2;
                            player.y = HEIGHT - player.height - 50;
                        }
                        
                        console.log('Player state reset:', {
                            x: player.x,
                            y: player.y,
                            velocityY: player.velocityY
                        });
                        
                        // 3. 清空键盘状态
                        keys = {
                            left: false,
                            right: false,
                            up: false,
                            down: false,
                            space: false,
                            shield: false,
                            magnet: false,
                            spring: false,
                            flight: false
                        };
                        
                        console.log('Keys state cleared');
                        
                        // 4. DOM元素管理
                        document.getElementById('mainMenuButtons').style.display = 'none';
                        togglePowerUpButtons(true);
                        
                        console.log('DOM elements updated');
                        
                        // 5. 激活护盾
                        if (window.adSystem) {
                            window.adSystem.activateShield();
                            console.log('Shield activated');
                        }
                        
                        // 6. 强制清空并重置画布
            ctx.clearRect(0, 0, WIDTH, HEIGHT);
            console.log('Canvas cleared');
            
            // 7. Set invulnerability for 10 seconds after revive
            player.invulnerable = true;
            player.invulnerableEndTime = Date.now() + 10000;
            
            // 8. 关键修复：完全绕过draw函数的条件判断，直接绘制游戏元素
                        console.log('Directly drawing game elements to bypass state checks');
                        
                        // 绘制背景
                        ctx.fillStyle = '#1a1a2e';
                        ctx.fillRect(0, 0, WIDTH, HEIGHT);
                        
                        // 绘制平台
                        ctx.fillStyle = '#00ff00';
                        for (let i = 0; i < platforms.length; i++) {
                            const platform = platforms[i];
                            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                        }
                        
                        // 绘制玩家
                        ctx.fillStyle = '#00ff00';
                        ctx.fillRect(player.x, player.y, player.width, player.height);
                        
                        // 8. 创建明显的视觉反馈
                        let reviveOverlay = document.createElement('div');
                        reviveOverlay.style.position = 'fixed';
                        reviveOverlay.style.top = '50%';
                        reviveOverlay.style.left = '50%';
                        reviveOverlay.style.transform = 'translate(-50%, -50%)';
                        reviveOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
                        reviveOverlay.style.color = '#00ff00';
                        reviveOverlay.style.padding = '30px';
                        reviveOverlay.style.borderRadius = '10px';
                        reviveOverlay.style.fontFamily = 'Arial, sans-serif';
                        reviveOverlay.style.fontSize = '48px';
                        reviveOverlay.style.zIndex = '1000';
                        reviveOverlay.style.textAlign = 'center';
                        reviveOverlay.innerText = '继续游戏!';
                        document.body.appendChild(reviveOverlay);
                        
                        console.log('Visual feedback created');
                        
                        // 9. 延迟后移除消息并重启游戏循环
                        setTimeout(() => {
                            document.body.removeChild(reviveOverlay);
                            
                            console.log('Visual feedback removed, attempting to restart game loop');
                            
                            // 强制运行update和draw
                            update();
                            draw();
                            
                            console.log('=== REVIVE PROCESS COMPLETED ===');
                        }, 500);
                    },
                    
                    // 取消回调函数
                    function() {
                        console.log('Revive ad cancelled');
                        // User cancelled ad - show main menu immediately
                        document.getElementById('mainMenuButtons').style.display = 'flex';
                    }
                );
        } else {
            // No more revives allowed - show main menu
            document.getElementById('mainMenuButtons').style.display = 'flex';
        }
        // Note: gameState.isGameOver remains true if player doesn't choose to revive
    }
    
    // Restart game
     function restartGame() {
         // Reset game state
         gameState.score = 0;
         gameState.isGameOver = false;
         gameState.isMainMenu = true;  // 重启后返回到主菜单
         gameState.platformSpeed = gameState.basePlatformSpeed;  // 使用基础速度，受方块减速系统影响
         gameState.level = 1;
           
         // Reset ad related state
         gameState.revivesUsed = 0;
         gameState.showFiftyFloorPrompt = true;
         gameState.hasShownPreGameAd = false;
         
         // Reset magnet state
         if (window.adSystem) {
             window.adSystem.magnetActive = false;
         }
           
         // Reset player - Fixed initial position
         player.x = WIDTH / 2 - 20;
         player.y = HEIGHT - 200;
         player.velocityX = 0;
         player.velocityY = 0;
           
         // Reset score display
         document.getElementById('score').textContent = `Score: 0`;
         document.getElementById('level').textContent = `Level: 1`;
           
         // Create new platforms
         createInitialPlatforms();
           
         // Show main menu buttons again
         document.getElementById('mainMenuButtons').style.display = 'flex';
         
         // Hide power-up buttons
         togglePowerUpButtons(false);
     }
    
    // Draw game elements
    function draw() {
        // Clear canvas
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        
        // Draw main menu
        if (gameState.isMainMenu) {
            // Draw background
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            
            // Draw title - 向上移动50像素
            ctx.fillStyle = '#ff0000';
            ctx.font = '64px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('MAN GO DOWN', WIDTH / 2, HEIGHT / 2 - 150);
            
            // Draw subtitle - 向上移动50像素
            ctx.fillStyle = '#00ff00';
            ctx.font = '32px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('100 FLOORS CHALLENGE', WIDTH / 2, HEIGHT / 2 - 90);
            
            // Draw high score - 向上移动80像素
            ctx.fillStyle = '#ffffff';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`HIGH SCORE: ${gameState.highScore}`, WIDTH / 2, HEIGHT / 2 - 20);
            
            // Draw coins - 向上移动80像素
            ctx.fillStyle = '#ffcc00';
            ctx.fillText(`COINS: ${gameState.coins}`, WIDTH / 2, HEIGHT / 2 + 20);
            
            // Draw start message - 向上移动100像素
            ctx.fillStyle = '#ffffff';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Click PLAY to start or SHOP to buy items', WIDTH / 2, HEIGHT / 2 + 50);
            
            // Draw instructions - 向上移动100像素
            ctx.fillStyle = '#ffffff';
            ctx.font = '18px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Use Arrow Keys to Move', WIDTH / 2, HEIGHT / 2 + 100);
            ctx.fillText('Use Space Bar or Arrow Up to Jump', WIDTH / 2, HEIGHT / 2 + 130);
            return;
        }
        
        // Draw player
        if (player.invulnerable) {
            // Make player blink when invulnerable
            if (Math.floor(Date.now() / 100) % 2 === 0) {
                ctx.fillStyle = '#ffff00';
            } else {
                ctx.fillStyle = '#ff0000';
            }
        } else {
            ctx.fillStyle = '#ff0000';
        }
        ctx.fillRect(player.x, player.y, player.width, player.height);
        
        // Draw active power-ups
        if (window.adSystem) {
            const activePowerUps = window.adSystem.getActivePowerUps();
            if (activePowerUps.length > 0) {
                // Draw power-up indicators at top of screen
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(10, 10, 200, 40);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '14px Arial';
                ctx.textAlign = 'left';
                ctx.fillText('Active: ' + activePowerUps.join(', '), 20, 35);
                
                // Draw shield indicator
                if (window.adSystem.powerUps.shield.isActive) {
                    ctx.strokeStyle = '#0099ff';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(player.x + player.width/2, player.y + player.height/2, player.width/2 + 10, 0, Math.PI * 2);
                    ctx.stroke();
                }
                
                // Draw spring shoes indicator
                if (window.adSystem.isSpringShoesActive()) {
                    ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
                    ctx.fillRect(player.x, player.y + player.height - 10, player.width, 10);
                }
                
                // Draw flight indicator
                if (window.adSystem.isShortFlightActive()) {
                    ctx.fillStyle = 'rgba(255, 165, 0, 0.3)';
                    ctx.fillRect(player.x - 5, player.y - 5, player.width + 10, player.height + 10);
                }
                
                // Draw magnet indicator
                if (window.adSystem.magnetActive) {
                    // Draw magnet field
                    ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(player.x + player.width/2, player.y + player.height/2, 100, 0, Math.PI * 2);
                    ctx.stroke();
                    
                    // Draw second circle for visual effect
                    ctx.beginPath();
                    ctx.arc(player.x + player.width/2, player.y + player.height/2, 120, 0, Math.PI * 2);
                    ctx.stroke();
                    
                    // Draw magnet symbol
                    ctx.fillStyle = '#ff00ff';
                    ctx.font = '16px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('Ⓜ', player.x + player.width/2, player.y + player.height/2 + 8);
                }
            }
        }
        
        // Draw platforms
        for (let i = 0; i < platforms.length; i++) {
            const platform = platforms[i];
            
            // Set color based on platform type
            if (platform.type === 'spike') {
                ctx.fillStyle = '#ff6600'; // Orange for spike platforms
            } else if (platform.type === 'bounce') {
                ctx.fillStyle = '#ff00ff'; // Pink for bounce platforms
            } else if (platform.type === 'moving') {
                ctx.fillStyle = '#0099ff'; // Blue for moving platforms
            } else {
                ctx.fillStyle = '#00ff00'; // Green for normal platforms
            }
            
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Draw spikes on spike platforms
            if (platform.type === 'spike') {
                ctx.fillStyle = '#ff3333';
                const spikeWidth = 15;
                const spikeHeight = 15;
                const numSpikes = Math.floor(platform.width / spikeWidth);
                
                for (let j = 0; j < numSpikes; j++) {
                    const spikeX = platform.x + j * spikeWidth;
                    const spikeY = platform.y - spikeHeight;
                    
                    ctx.beginPath();
                    ctx.moveTo(spikeX, spikeY + spikeHeight);
                    ctx.lineTo(spikeX + spikeWidth / 2, spikeY);
                    ctx.lineTo(spikeX + spikeWidth, spikeY + spikeHeight);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
        
        // Draw spikes
        ctx.fillStyle = '#ff3333';
        for (let i = 0; i < spikes.length; i++) {
            const spike = spikes[i];
            
            // Draw a triangle for each spike
            ctx.beginPath();
            ctx.moveTo(spike.x, spike.y);
            ctx.lineTo(spike.x + spike.width / 2, spike.y + spike.height);
            ctx.lineTo(spike.x + spike.width, spike.y);
            ctx.closePath();
            ctx.fill();
        }
        
        // Draw coins
        ctx.fillStyle = '#ffcc00';
        for (let i = 0; i < coins.length; i++) {
            const coin = coins[i];
            ctx.beginPath();
            ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // 添加金币的光泽效果
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.arc(coin.x - 3, coin.y - 3, coin.radius / 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw level complete screen
        if (gameState.showingLevelComplete) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            
            ctx.fillStyle = '#00ff00';
            ctx.font = '64px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('LEVEL COMPLETE!', WIDTH / 2, HEIGHT / 2 - 150);
            
            ctx.font = '48px Arial';
            ctx.fillText(`Level ${gameState.level - 1}`, WIDTH / 2, HEIGHT / 2 - 80);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '32px Arial';
            ctx.fillText(`Score: ${gameState.score}`, WIDTH / 2, HEIGHT / 2 - 20);
            ctx.fillText(`Coins: ${gameState.coins}`, WIDTH / 2, HEIGHT / 2 + 20);
            
            // Draw coin multiplier mini-game - Simplified version
                if (gameState.showingCoinMultiplier) {
                    ctx.fillStyle = '#ffcc00';
                    ctx.font = '36px Arial';
                    ctx.fillText('Level Coins: ' + gameState.levelCoins, WIDTH / 2, HEIGHT / 2 + 70);
                    
                    // Show default 3x multiplier
                    ctx.fillStyle = '#ff9900';
                    ctx.font = '64px Arial';
                    ctx.fillText('3x', WIDTH / 2, HEIGHT / 2 + 140);
                    
                    ctx.fillStyle = '#ffffff';
                    ctx.font = '24px Arial';
                    ctx.fillText('Default Bonus', WIDTH / 2, HEIGHT / 2 + 180);
                
                // Draw ad button
                ctx.fillStyle = '#0099ff';
                ctx.fillRect(WIDTH / 2 - 100, HEIGHT / 2 + 190, 200, 60);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '24px Arial';
                ctx.fillText('Watch Ad for Bonus', WIDTH / 2, HEIGHT / 2 + 225);
                
                // Draw skip option
                ctx.fillStyle = '#666666';
                ctx.font = '20px Arial';
                ctx.fillText('Press SPACE to Skip', WIDTH / 2, HEIGHT / 2 + 270);
                
                // If multiplier is finalized, show result
                if (gameState.finalMultiplier > 0) {
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
                    ctx.fillRect(WIDTH / 2 - 150, HEIGHT / 2 - 180, 300, 60);
                    
                    ctx.fillStyle = '#ffcc00';
                    ctx.font = '32px Arial';
                    ctx.fillText('Bonus: +' + (gameState.levelCoins * (gameState.finalMultiplier - 1)) + ' Coins!', WIDTH / 2, HEIGHT / 2 - 145);
                }
            }
        }
        
        // Draw game over screen
        if (gameState.isGameOver) {
            // Hide main menu buttons
            document.getElementById('mainMenuButtons').style.display = 'none';
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            
            ctx.fillStyle = '#ff0000';
            ctx.font = '64px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', WIDTH / 2, HEIGHT / 2 - 50);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '32px Arial';
            ctx.fillText(`Final Score: ${gameState.score}`, WIDTH / 2, HEIGHT / 2 + 20);
            ctx.fillText(`Level: ${gameState.level}`, WIDTH / 2, HEIGHT / 2 + 60);
            ctx.fillText(`Coins Collected: ${gameState.coins}`, WIDTH / 2, HEIGHT / 2 + 100);
            
            ctx.font = '24px Arial';
            ctx.fillText('Press SPACE to Play Again', WIDTH / 2, HEIGHT / 2 + 150);
        }
    }
    
    // Game loop
    function gameLoop() {
        // Mark the game loop as active
        window.gameLoopActive = true;
        
        // Update game state (always update, even in game over state to handle input)
        update();
        
        // Always draw the current state
        draw();
        
        // Continue the game loop
        requestAnimationFrame(gameLoop);
    }
    
    // Keyboard event listeners
    window.addEventListener('keydown', function(e) {
        switch (e.key) {
            case 'ArrowLeft':
                keys.left = true;
                break;
            case 'ArrowRight':
                keys.right = true;
                break;
            case 'ArrowUp':
                keys.up = true;
                break;
            case 'ArrowDown':
                keys.down = true;
                break;
            case ' ': // Space bar
                keys.space = true;
                break;
        }
    });
    
    window.addEventListener('keyup', function(e) {
        switch (e.key) {
            case 'ArrowLeft':
                keys.left = false;
                break;
            case 'ArrowRight':
                keys.right = false;
                break;
            case 'ArrowUp':
                keys.up = false;
                break;
            case 'ArrowDown':
                keys.down = false;
                break;
            case ' ': // Space bar
                keys.space = false;
                break;
        }
    });
    
    // Button event listeners
        document.getElementById('playButton').addEventListener('click', function() {
            if (gameState.isMainMenu) {
                // Offer shield before starting game
                if (window.adSystem && !gameState.hasShownPreGameAd) {
                    gameState.hasShownPreGameAd = true;
                    window.adSystem.showPreGameShieldAd(() => {
                        gameState.isMainMenu = false;
                        document.getElementById('mainMenuButtons').style.display = 'none';
                        // Show power-up buttons
                        togglePowerUpButtons(true);
                    }, () => {
                        gameState.isMainMenu = false;
                        document.getElementById('mainMenuButtons').style.display = 'none';
                        // Show power-up buttons
                        togglePowerUpButtons(true);
                    });
                } else {
                    gameState.isMainMenu = false;
                    document.getElementById('mainMenuButtons').style.display = 'none';
                    // Show power-up buttons
                    togglePowerUpButtons(true);
                }
            }
        });
    
    document.getElementById('shopButton').addEventListener('click', function() {
        if (gameState.isMainMenu) {
            showShop();
        }
    });
    
    // Handle clicks on the level complete screen for coin multiplier ad
    canvas.addEventListener('click', function(e) {
        if (gameState.showingLevelComplete && gameState.showingCoinMultiplier && gameState.finalMultiplier === 0) {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            // Check if click is on the ad button
            if (clickX >= WIDTH / 2 - 100 && clickX <= WIDTH / 2 + 100 && 
                clickY >= HEIGHT / 2 + 190 && clickY <= HEIGHT / 2 + 250) {
                startCoinMultiplierGame();
            }
        }
    });
    
    // Initialize game loop tracking
    window.gameLoopActive = false;
    
    // Save initial coin count
    localStorage.setItem('manGoDownCoinsBeforeLevel', gameState.coins);
    
    // Start the game
    createInitialPlatforms();
    gameLoop();
});