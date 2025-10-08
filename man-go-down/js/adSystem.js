// Ad system for Man Go Down game

// Ad state
const adSystem = {
    // New power-up items
    powerUps: {
        shield: {
            name: 'Shield',
            description: 'Blocks 1 obstacle damage',
            isActive: false,
            hasUsed: false
        },
        springShoes: {
            name: 'Spring Shoes',
            description: 'Double jump height for 10s',
            isActive: false,
            duration: 10000, // 10 seconds in ms
            startTime: 0
        },
        shortFlight: {
            name: 'Short Flight',
            description: 'Fly without gravity for 5s',
            isActive: false,
            duration: 5000, // 5 seconds in ms
            startTime: 0
        }
    },
    
    // Ad initialization
    init: function() {
        // In a real implementation, this would initialize an ad network SDK
        console.log('Ad system initialized');
    },
    
    // Show ad function (improved mock implementation with clickable UI)
    showAd: function(type, successCallback, cancelCallback) {
        console.log(`Showing ad type: ${type}`);
        
        // Create a custom ad popup instead of using confirm
        const adPopup = document.createElement('div');
        adPopup.id = 'adPopup';
        adPopup.style.position = 'fixed';
        adPopup.style.top = '50%';
        adPopup.style.left = '50%';
        adPopup.style.transform = 'translate(-50%, -50%)';
        adPopup.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
        adPopup.style.border = '4px solid #00ff00';
        adPopup.style.borderRadius = '20px';
        adPopup.style.padding = '40px';
        adPopup.style.zIndex = '10000';
        adPopup.style.textAlign = 'center';
        adPopup.style.minWidth = '300px';
        
        // Add ad content
        const adTitle = document.createElement('h2');
        if (type === 'revive') {
            adTitle.textContent = 'Continue Playing?';
        } else if (type === 'flightWithAd') {
            adTitle.textContent = 'Enhanced Flight!';
        } else if (type === 'preGameShield') {
            adTitle.textContent = 'Start with Shield';
        } else if (type === 'springShoes') {
            adTitle.textContent = 'Super Jumping';
        } else if (type === 'emergencyFlight') {
            adTitle.textContent = 'Emergency Escape';
        } else if (type === 'freeShield') {
            adTitle.textContent = 'Free Shield';
        } else if (type === 'coinMultiplier') {
            adTitle.textContent = 'Double Your Coins!';
        } else {
            adTitle.textContent = 'Watch Ad for Reward!';
        }
        adTitle.style.color = '#00ff00';
        adTitle.style.fontFamily = 'Arial, sans-serif';
        adTitle.style.marginBottom = '20px';
        
        const adMessage = document.createElement('p');
        if (type === 'revive') {
            adMessage.textContent = 'Watch an ad to revive and continue your progress!';
        } else if (type === 'flightWithAd') {
            adMessage.textContent = 'Watch an ad to activate Short Flight and soar through the air!';
        } else if (type === 'preGameShield') {
            adMessage.textContent = 'Watch an ad to start with a protective shield that blocks damage!';
        } else if (type === 'springShoes') {
            adMessage.textContent = 'Watch an ad to activate Spring Shoes for super high jumps!';
        } else if (type === 'emergencyFlight') {
            adMessage.textContent = 'Watch an ad to activate flight and avoid falling to your doom!';
        } else if (type === 'freeShield') {
            adMessage.textContent = 'Watch a short ad to receive a free shield!';
        } else if (type === 'coinMultiplier') {
            adMessage.textContent = 'Watch an ad to multiply your level coins! Spin to win!';
        } else {
            adMessage.textContent = 'Watch an ad to get a powerful item!';
        }
        adMessage.style.color = 'white';
        adMessage.style.fontFamily = 'Arial, sans-serif';
        adMessage.style.marginBottom = '30px';
        
        // Create ad image placeholder
        const adImage = document.createElement('div');
        adImage.style.width = '100%';
        adImage.style.height = '150px';
        adImage.style.backgroundColor = 'rgba(0, 255, 0, 0.1)';
        adImage.style.marginBottom = '30px';
        adImage.style.display = 'flex';
        adImage.style.alignItems = 'center';
        adImage.style.justifyContent = 'center';
        adImage.innerHTML = '<span style="color: #00ff00; font-size: 24px;">[Ad Content]</span>';
        
        // Create buttons container
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.justifyContent = 'center';
        buttonsContainer.style.gap = '20px';
        
        // Create watch ad button
        const watchButton = document.createElement('button');
        watchButton.textContent = 'Watch Ad';
        watchButton.style.backgroundColor = '#00ff00';
        watchButton.style.color = 'black';
        watchButton.style.border = 'none';
        watchButton.style.padding = '15px 30px';
        watchButton.style.fontSize = '18px';
        watchButton.style.fontWeight = 'bold';
        watchButton.style.borderRadius = '10px';
        watchButton.style.cursor = 'pointer';
        watchButton.style.transition = 'all 0.3s ease';
        
        // Hover effect
        watchButton.onmouseover = function() {
            this.style.backgroundColor = '#00cc00';
            this.style.transform = 'scale(1.05)';
        };
        
        watchButton.onmouseout = function() {
            this.style.backgroundColor = '#00ff00';
            this.style.transform = 'scale(1)';
        };
        
        // Create cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = 'Cancel';
        cancelButton.style.backgroundColor = 'transparent';
        cancelButton.style.color = 'white';
        cancelButton.style.border = '2px solid white';
        cancelButton.style.padding = '13px 28px';
        cancelButton.style.fontSize = '18px';
        cancelButton.style.borderRadius = '10px';
        cancelButton.style.cursor = 'pointer';
        cancelButton.style.transition = 'all 0.3s ease';
        
        // Hover effect
        cancelButton.onmouseover = function() {
            this.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        };
        
        cancelButton.onmouseout = function() {
            this.style.backgroundColor = 'transparent';
        };
        
        // Button click handlers
        watchButton.onclick = function() {
            console.log('Ad started by user click');
            // Hide popup
            document.body.removeChild(adPopup);
            
            // Show ad watching indicator
            const watchingIndicator = document.createElement('div');
            watchingIndicator.style.position = 'fixed';
            watchingIndicator.style.top = '50%';
            watchingIndicator.style.left = '50%';
            watchingIndicator.style.transform = 'translate(-50%, -50%)';
            watchingIndicator.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
            watchingIndicator.style.color = '#00ff00';
            watchingIndicator.style.padding = '30px';
            watchingIndicator.style.borderRadius = '10px';
            watchingIndicator.style.zIndex = '10001';
            watchingIndicator.style.fontSize = '24px';
            watchingIndicator.textContent = 'Ad playing...';
            document.body.appendChild(watchingIndicator);
            
            // Simulate ad viewing time
            setTimeout(() => {
                document.body.removeChild(watchingIndicator);
                console.log('Ad completed by user click');
                if (successCallback) successCallback();
            }, 2000); // Simulate 2 second ad for better testing
        };
        
        cancelButton.onclick = function() {
            document.body.removeChild(adPopup);
            console.log('Ad cancelled by user click');
            if (cancelCallback) cancelCallback();
        };
        
        // Assemble popup
        buttonsContainer.appendChild(watchButton);
        buttonsContainer.appendChild(cancelButton);
        
        adPopup.appendChild(adTitle);
        adPopup.appendChild(adMessage);
        adPopup.appendChild(adImage);
        adPopup.appendChild(buttonsContainer);
        
        // Add to document
        document.body.appendChild(adPopup);
        
        // Add ESC key handler to close popup
        function handleEscKey(event) {
            if (event.key === 'Escape') {
                if (document.getElementById('adPopup')) {
                    document.body.removeChild(adPopup);
                    console.log('Ad cancelled via ESC key');
                    if (cancelCallback) cancelCallback();
                }
                document.removeEventListener('keydown', handleEscKey);
            }
        }
        
        document.addEventListener('keydown', handleEscKey);
    },
    
    // Check if spring shoes power-up is active
    isSpringShoesActive: function() {
        const powerUp = this.powerUps.springShoes;
        if (!powerUp.isActive) return false;
        
        // Check if duration has expired
        if (Date.now() - powerUp.startTime > powerUp.duration) {
            powerUp.isActive = false;
            return false;
        }
        return true;
    },
    
    // Check if short flight power-up is active
    isShortFlightActive: function() {
        const powerUp = this.powerUps.shortFlight;
        if (!powerUp.isActive) return false;
        
        // Check if duration has expired
        if (Date.now() - powerUp.startTime > powerUp.duration) {
            powerUp.isActive = false;
            return false;
        }
        return true;
    },
    
    // Activate shield power-up
    activateShield: function() {
        this.powerUps.shield.isActive = true;
        this.powerUps.shield.hasUsed = false;
        console.log('Shield activated');
    },
    
    // Use shield to block damage
    useShield: function() {
        if (this.powerUps.shield.isActive && !this.powerUps.shield.hasUsed) {
            this.powerUps.shield.hasUsed = true;
            this.powerUps.shield.isActive = false;
            return true;
        }
        return false;
    },
    
    // Activate spring shoes power-up
    activateSpringShoes: function() {
        this.powerUps.springShoes.isActive = true;
        this.powerUps.springShoes.startTime = Date.now();
        console.log('Spring Shoes activated');
    },
    
    // Activate short flight power-up
    activateShortFlight: function() {
        this.powerUps.shortFlight.isActive = true;
        this.powerUps.shortFlight.startTime = Date.now();
        console.log('Short Flight activated');
    },
    
    // Get active power-ups
    getActivePowerUps: function() {
        return Object.entries(this.powerUps).filter(([key, powerUp]) => powerUp.isActive).map(([key, powerUp]) => key);
    },
    
    // Show shield ad before game start
    showPreGameShieldAd: function(successCallback, cancelCallback) {
        this.showAd('preGameShield', () => {
            this.activateShield();
            if (successCallback) successCallback();
        }, cancelCallback);
    },
    
    // Show revive ad after game over
    showReviveAd: function(successCallback, cancelCallback) {
        this.showAd('revive', () => {
            this.activateShield();
            if (successCallback) successCallback();
        }, cancelCallback);
    },
    
    // Show spring shoes ad during game
    showSpringShoesAd: function(successCallback, cancelCallback) {
        this.showAd('springShoes', () => {
            this.activateSpringShoes();
            if (successCallback) successCallback();
        }, cancelCallback);
    },
    
    // Show short flight ad during emergency
    showEmergencyFlightAd: function(successCallback, cancelCallback) {
        this.showAd('emergencyFlight', () => {
            this.activateShortFlight();
            if (successCallback) successCallback();
        }, cancelCallback);
    },
    
    // Show coin multiplier ad after completing a level
    showCoinMultiplierAd: function(successCallback, cancelCallback) {
        this.showAd('coinMultiplier', successCallback, cancelCallback);
    },
    
    // Check for emergency flight situation
    checkEmergencyFlight: function(player, platforms) {
        // Check if player is falling rapidly with no platforms below
        if (player.velocityY > 10) { // Very fast falling speed
            const playerBottom = player.y + player.height;
            let hasPlatformBelow = false;
            
            // Look for platforms below the player
            for (let i = 0; i < platforms.length; i++) {
                if (platforms[i].y > playerBottom && platforms[i].y < playerBottom + 200) {
                    hasPlatformBelow = true;
                    break;
                }
            }
            
            // No platforms nearby - potential emergency situation
            if (!hasPlatformBelow) {
                return true;
            }
        }
        return false;
    }
};

// Initialize ad system when window loads
window.addEventListener('load', function() {
    adSystem.init();
});

// Expose ad system to window
window.adSystem = adSystem;