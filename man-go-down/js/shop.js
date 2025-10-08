// Shop system for Man Go Down game
window.addEventListener('load', function() {
    // Custom notification function
    function showCustomNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '15px 25px';
        notification.style.borderRadius = '8px';
        notification.style.color = 'white';
        notification.style.fontFamily = 'Arial, sans-serif';
        notification.style.fontSize = '16px';
        notification.style.fontWeight = 'bold';
        notification.style.zIndex = '10001';
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s, transform 0.3s';
        notification.style.transform = 'translateX(100px)';
        
        // Set background color based on type
        if (type === 'success') {
            notification.style.backgroundColor = 'rgba(0, 200, 0, 0.9)'; // Green
        } else if (type === 'error') {
            notification.style.backgroundColor = 'rgba(200, 0, 0, 0.9)'; // Red
        } else {
            notification.style.backgroundColor = 'rgba(0, 0, 200, 0.9)'; // Blue
        }
        
        // Set message
        notification.textContent = message;
        
        // Add to document
        document.body.appendChild(notification);
        
        // Show notification with animation
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            
            // Remove from document after animation completes
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Shop state
    const shopState = {
        coins: 0,
        items: [
            {
                id: 'doubleJump',
                name: 'Double Jump',
                description: 'Allows you to jump twice in mid-air',
                price: 50,
                unlocked: false,
                count: 0,
                isConsumable: true
            },
            {
                id: 'blockDeceleration',
                name: 'Block Deceleration',
                description: 'Reduces initial platform speed (Levels 0-9)',
                price: 75,
                unlocked: false,
                level: 0,
                maxLevel: 9,
                isLevelBased: true
            },
            {
                id: 'magnet',
                name: 'Magnet',
                description: 'Attracts coins from a distance',
                price: 100,
                unlocked: false,
                count: 0,
                isConsumable: true
            },
            {
                id: 'shield',
                name: 'Shield',
                description: 'Blocks 1 obstacle damage',
                price: 150,
                unlocked: false,
                count: 0,
                isConsumable: true
            },
            // Ad-based items
            {
                id: 'freeShield',
                name: 'Free Shield',
                description: 'Watch an ad to get a shield (blocks 1 damage)',
                price: 0,
                isAdItem: true,
                adType: 'freeShield'
            },
            {
                id: 'flightWithAd',
                name: 'Short Flight + Ad',
                description: '50 coins + watch ad for short flight (5s gravity-free)',
                price: 50,
                isAdItem: true,
                adType: 'flightWithAd'
            }
        ]
    };
    
    // Update shop from localStorage
    function updateShopFromLocalStorage() {
        // Load coins
        const savedCoins = localStorage.getItem('manGoDownCoins');
        if (savedCoins !== null) {
            shopState.coins = parseInt(savedCoins);
        }
        
        // Load item states
        shopState.items.forEach(item => {
            const savedUnlocked = localStorage.getItem(item.id);
            if (savedUnlocked !== null) {
                item.unlocked = savedUnlocked === 'true';
            }
            
            if (item.isLevelBased) {
                // Load level for level-based items
                const savedLevel = localStorage.getItem(`${item.id}Level`);
                if (savedLevel !== null) {
                    item.level = parseInt(savedLevel);
                }
            } else if (item.isConsumable) {
                // Load count for consumable items
                const savedCount = localStorage.getItem(`${item.id}Count`);
                if (savedCount !== null) {
                    item.count = parseInt(savedCount);
                }
            }
        });
        
        // Apply block deceleration if it's already purchased
        applyBlockDeceleration();
        
        // Update UI
        updateShopUI();
    }
    
    // Initialize from localStorage
    updateShopFromLocalStorage();
    
    // Initialize shop
    function initShop() {
        // Create shop UI
        const shopUI = document.createElement('div');
        shopUI.id = 'shopUI';
        shopUI.style.display = 'none';
        shopUI.style.position = 'absolute';
        shopUI.style.top = '50%';
        shopUI.style.left = '50%';
        shopUI.style.transform = 'translate(-50%, -50%)';
        shopUI.style.width = '600px';
        shopUI.style.height = '500px';
        shopUI.style.backgroundColor = 'rgba(50, 50, 50, 0.95)';
        shopUI.style.borderRadius = '10px';
        shopUI.style.padding = '20px';
        shopUI.style.zIndex = '100';
        shopUI.style.color = 'white';
        shopUI.style.fontFamily = 'Arial, sans-serif';
        
        // Shop title
        const shopTitle = document.createElement('h2');
        shopTitle.textContent = 'Game Shop';
        shopTitle.style.textAlign = 'center';
        shopTitle.style.color = '#ffcc00';
        shopTitle.style.marginBottom = '20px';
        shopUI.appendChild(shopTitle);
        
        // Coins display
        const coinsDisplay = document.createElement('div');
        coinsDisplay.id = 'coinsDisplay';
        coinsDisplay.textContent = `Coins: ${shopState.coins}`;
        coinsDisplay.style.textAlign = 'center';
        coinsDisplay.style.fontSize = '24px';
        coinsDisplay.style.marginBottom = '30px';
        coinsDisplay.style.color = '#ffcc00';
        shopUI.appendChild(coinsDisplay);
        
        // Items list
        const itemsContainer = document.createElement('div');
        itemsContainer.style.height = '300px';
        itemsContainer.style.overflowY = 'auto';
        
        shopState.items.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.style.padding = '15px';
            itemDiv.style.marginBottom = '10px';
            itemDiv.style.backgroundColor = 'rgba(80, 80, 80, 0.8)';
            itemDiv.style.borderRadius = '5px';
            
            const itemName = document.createElement('h3');
            itemName.textContent = item.name;
            itemName.style.margin = '0 0 5px 0';
            itemName.style.color = '#ffcc00';
            
            const itemDesc = document.createElement('p');
            itemDesc.textContent = item.description;
            itemDesc.style.margin = '0 0 10px 0';
            itemDesc.style.fontSize = '14px';
            
            const itemPrice = document.createElement('span');
            itemPrice.textContent = `Price: ${item.price} coins`;
            itemPrice.style.fontWeight = 'bold';
            
            const buyButton = document.createElement('button');
            if (item.unlocked) {
                buyButton.textContent = item.isActive ? 'Deactivate' : 'Activate';
                buyButton.style.backgroundColor = item.isActive ? '#ff6666' : '#66ff66';
            } else {
                buyButton.textContent = 'Buy';
                buyButton.style.backgroundColor = '#6666ff';
            }
            buyButton.style.color = 'white';
            buyButton.style.border = 'none';
            buyButton.style.padding = '8px 16px';
            buyButton.style.borderRadius = '5px';
            buyButton.style.cursor = 'pointer';
            buyButton.style.marginLeft = '15px';
            
            buyButton.addEventListener('click', function() {
                handleItemClick(item);
            });
            
            const itemFooter = document.createElement('div');
            itemFooter.style.display = 'flex';
            itemFooter.style.alignItems = 'center';
            itemFooter.style.justifyContent = 'space-between';
            
            itemFooter.appendChild(itemPrice);
            itemFooter.appendChild(buyButton);
            
            itemDiv.appendChild(itemName);
            itemDiv.appendChild(itemDesc);
            itemDiv.appendChild(itemFooter);
            
            itemsContainer.appendChild(itemDiv);
        });
        
        shopUI.appendChild(itemsContainer);
        
        // Close button
        const closeButton = document.createElement('button');
        closeButton.textContent = 'Close Shop';
        closeButton.style.display = 'block';
        closeButton.style.margin = '20px auto 0';
        closeButton.style.padding = '10px 20px';
        closeButton.style.backgroundColor = '#ff6666';
        closeButton.style.color = 'white';
        closeButton.style.border = 'none';
        closeButton.style.borderRadius = '5px';
        closeButton.style.cursor = 'pointer';
        
        closeButton.addEventListener('click', function() {
            hideShop();
        });
        
        shopUI.appendChild(closeButton);
        
        // Add shop UI to the game container
        const gameContainer = document.getElementById('gameContainer');
        gameContainer.appendChild(shopUI);
    }
    
    // Handle item click
    function handleItemClick(item) {
        // Handle ad-based items differently
        if (item.isAdItem) {
            switch (item.adType) {
                case 'freeShield':
                    // Free shield via ad
                    if (window.adSystem) {
                        window.adSystem.showAd('freeShield', () => {
                            window.adSystem.activateShield();
                            // Show custom success notification
                            showCustomNotification('You have received a shield!', 'success');
                            hideShop(); // Close shop after receiving shield
                        });
                    }
                    break;
                
                case 'flightWithAd':
                    // Check if player has enough coins
                    if (shopState.coins >= item.price) {
                        // Flight via coins + ad
                        if (window.adSystem) {
                            // Show custom ad popup for flight
                            window.adSystem.showAd('flightWithAd', () => {
                                // Deduct coins
                                shopState.coins -= item.price;
                                localStorage.setItem('manGoDownCoins', shopState.coins);
                                updateShopUI();
                                  
                                // Activate flight
                                window.adSystem.activateShortFlight();
                                // Show custom success notification
                                    showCustomNotification('Short Flight activated!', 'success');
                                hideShop(); // Close shop after activating flight
                            }, () => {
                                console.log('Flight ad cancelled');
                            });
                        }
                    } else {
                        // Show custom error notification
                        showCustomNotification('Not enough coins!', 'error');
                    }
                    break;
            }
            return;
        }
        
        if (item.isLevelBased) {
            // Handle level-based item (Block Deceleration)
            if (item.level < item.maxLevel) {
                if (shopState.coins >= item.price) {
                    // Deduct coins
                    shopState.coins -= item.price;
                    
                    // Increase level
                    item.level += 1;
                    item.unlocked = true; // Ensure it's unlocked
                    
                    // Save to localStorage
                    localStorage.setItem('manGoDownCoins', shopState.coins);
                    localStorage.setItem(item.id, 'true');
                    localStorage.setItem(`${item.id}Level`, item.level);
                    
                    // Apply the speed reduction
                    applyBlockDeceleration();
                    
                    // Show notification
                    showCustomNotification(`${item.name} upgraded to Level ${item.level}!`, 'success');
                    
                    // Update UI
                    updateShopUI();
                } else {
                    showCustomNotification('Not enough coins!', 'error');
                }
            }
        } else if (item.isConsumable) {
            // Handle quantity-based consumable items
            if (shopState.coins >= item.price) {
                // Deduct coins
                shopState.coins -= item.price;
                
                // Increase count
                item.count += 1;
                item.unlocked = true; // Ensure it's unlocked
                
                // Save to localStorage
                localStorage.setItem('manGoDownCoins', shopState.coins);
                localStorage.setItem(item.id, 'true');
                localStorage.setItem(`${item.id}Count`, item.count);
                
                // Show notification
                showCustomNotification(`${item.name} purchased! Count: ${item.count}`, 'success');
                
                // Update UI
                updateShopUI();
            } else {
                showCustomNotification('Not enough coins!', 'error');
            }
        } else if (item.unlocked) {
            // Toggle item activation
            item.isActive = !item.isActive;
            localStorage.setItem(item.id, item.isActive ? 'true' : 'false');
            
            // Show notification
            showCustomNotification(item.isActive ? `${item.name} activated!` : `${item.name} deactivated!`, 'success');
            
            // Update UI
            updateShopUI();
        }
    }
    
    // Apply block deceleration based on current level
    function applyBlockDeceleration() {
        const blockDecelItem = shopState.items.find(i => i.id === 'blockDeceleration');
        if (blockDecelItem && window.gameState) {
            // Calculate base speed (from level 0 to 9: 1.0 to 0.1)
            const baseSpeed = Math.max(0.1, 1.0 - (blockDecelItem.level * 0.1));
            
            // Update game state with the new base speed
            window.gameState.basePlatformSpeed = baseSpeed;
            
            // Also update the current platform speed if the game is running
            if (!window.gameState.isMainMenu && !window.gameState.isGameOver) {
                window.gameState.platformSpeed = baseSpeed;
            }
            
            console.log(`Block Deceleration applied: Level ${blockDecelItem.level}, Base Speed: ${baseSpeed}`);
        }
    }
    
    // Update shop UI
    function updateShopUI() {
        document.getElementById('coinsDisplay').textContent = `Coins: ${shopState.coins}`;
        
        // Update buttons
        const itemsContainer = document.querySelector('#shopUI > div:nth-child(4)'); // Select items container specifically
        if (!itemsContainer) return;
        
        const itemDivs = itemsContainer.querySelectorAll('div');
        
        itemDivs.forEach((div, index) => {
            if (index < shopState.items.length) {
                const item = shopState.items[index];
                const button = div.querySelector('button');
                const priceSpan = div.querySelector('span');
                
                // Clear any existing info elements
                const existingInfo = div.querySelector('.item-info');
                if (existingInfo) {
                    div.removeChild(existingInfo);
                }
                
                if (item.isAdItem) {
                    // Special handling for ad-based items
                    if (priceSpan) {
                        if (item.price > 0) {
                            priceSpan.textContent = `Cost: ${item.price} coins + Ad`;
                        } else {
                            priceSpan.textContent = 'Free with Ad';
                        }
                    }
                    
                    if (button) {
                        button.textContent = 'Watch Ad';
                        button.style.backgroundColor = '#ff9900'; // Orange for ad buttons
                        button.style.color = 'white';
                    }
                } else if (item.isLevelBased) {
                    // Level-based items (Block Deceleration)
                    if (item.level < item.maxLevel) {
                        if (priceSpan) {
                            priceSpan.textContent = `Upgrade Cost: ${item.price} coins`;
                        }
                        
                        if (button) {
                            button.textContent = `Upgrade (Level ${item.level + 1})`;
                            button.style.backgroundColor = item.unlocked ? '#6666ff' : '#6666ff';
                        }
                    } else {
                        if (priceSpan) {
                            priceSpan.textContent = 'Max Level';
                        }
                        
                        if (button) {
                            button.textContent = 'Max Level';
                            button.style.backgroundColor = '#999999';
                            button.disabled = true;
                        }
                    }
                    
                    // Add level info
                    const levelInfo = document.createElement('div');
                    levelInfo.className = 'item-info';
                    levelInfo.textContent = `Level: ${item.level}/${item.maxLevel}`;
                    levelInfo.style.fontSize = '12px';
                    levelInfo.style.color = '#cccccc';
                    div.appendChild(levelInfo);
                } else if (item.isConsumable) {
                    // Quantity-based consumable items
                    if (priceSpan) {
                        priceSpan.textContent = `Price: ${item.price} coins`;
                    }
                    
                    if (button) {
                        button.textContent = item.unlocked ? 'Buy More' : 'Buy';
                        button.style.backgroundColor = item.unlocked ? '#6666ff' : '#6666ff';
                    }
                    
                    // Add count info
                    const countInfo = document.createElement('div');
                    countInfo.className = 'item-info';
                    countInfo.textContent = `Count: ${item.count}`;
                    countInfo.style.fontSize = '12px';
                    countInfo.style.color = '#cccccc';
                    div.appendChild(countInfo);
                } else if (item.unlocked) {
                    // Regular unlocked items
                    if (button) {
                        button.textContent = item.isActive ? 'Deactivate' : 'Activate';
                        button.style.backgroundColor = item.isActive ? '#ff6666' : '#66ff66';
                    }
                }
            }
        });
    }
    
    // Show shop
    window.showShop = function() {
        document.getElementById('shopUI').style.display = 'block';
        updateShopUI();
    };
    
    // Hide shop
    window.hideShop = function() {
        document.getElementById('shopUI').style.display = 'none';
    };
    
    // Add coins
    window.addCoins = function(amount) {
        // Ensure amount is a number
        const numAmount = typeof amount === 'number' ? amount : parseInt(amount) || 0;
        // Add to coins as a number
        shopState.coins = parseInt(shopState.coins) + numAmount;
        // Store as string in localStorage
        localStorage.setItem('manGoDownCoins', shopState.coins.toString());
        
        // Update coins display if shop is open
        if (document.getElementById('shopUI').style.display === 'block') {
            updateShopUI();
        }
    };
    
    // Get active items
    window.getActiveItems = function() {
        return shopState.items.filter(item => item.isActive);
    };
    
    // Initialize shop
    initShop();
});