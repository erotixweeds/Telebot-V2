// Wait for the window to load before running any code
window.addEventListener('load', () => {

    // 1. --- INITIALIZE THE APP ---
    // Get the Telegram Web App object
    const tg = window.Telegram.WebApp;

    // Tell Telegram the app is ready
    tg.ready();
    // Expand the app to full screen
    tg.expand();
    // Enable the closing confirmation
    tg.enableClosingConfirmation();
    // Set the app's background color to match the Telegram theme
    tg.setHeaderColor(tg.themeParams.secondary_bg_color || '#ffffff');
    tg.setBackgroundColor(tg.themeParams.bg_color || '#f4f4f4');

    // Get user info
    const user = tg.initDataUnsafe.user;
    
    // This is from your bot's `authorized_users` list
    const authorized_pgen_users = [7713951010];

    // --- SIMULATED BACKEND DATA ---
    // In a real app, you would fetch this from your server.
    let simulatedUserData = {
        credits: 10.5,
        referrals: 3,
        last_daily_claim: '2025-10-31' // YYYY-MM-DD
    };

    const simulatedShopItems = [
        { name: 'Netflix', price: 35, wordlist: 'ask.txt' },
        { name: 'Crunchyroll', price: 18, wordlist: 'say.txt' },
        { name: 'Roxy 2 Week Trail', price: 60, wordlist: 'okay.txt' }
    ];

    const simulatedStats = {
        users: 1234,
        generations: 5678,
        credits: 9876.5
    };
    // --- END OF SIMULATED DATA ---


    // 2. --- HELPER FUNCTIONS ---

    // Function to switch between pages
    function showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');

        document.querySelectorAll('.nav-button').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.page === pageId) {
                btn.classList.add('active');
            }
        });
    }

    // Function to show a pop-up alert (like your bot's replies)
    function showAlert(message) {
        tg.showAlert(message);
    }
    
    // Function to show a result
    function showResult(title, message) {
        tg.showPopup({
            title: title,
            message: message,
            buttons: [{ type: 'ok', text: 'Got it!' }]
        });
    }

    // 3. --- LOAD APP PAGES & FEATURES ---

    // --- Home Page (from /start) ---
    function loadHomePage() {
        // Welcome the user by their first name
        document.getElementById('user-name').innerText = user.first_name || 'User';
        
        // Add click listeners to quick-action buttons
        document.querySelectorAll('#page-home .button').forEach(button => {
            button.addEventListener('click', () => {
                showPage(button.dataset.page);
            });
        });
    }

    // --- Profile Page (from /balance, /daily, /referral) ---
    function loadProfilePage() {
        // /balance
        document.getElementById('user-balance').innerText = simulatedUserData.credits;
        
        // /referral
        document.getElementById('user-referrals').innerText = simulatedUserData.referrals;
        const referralLink = `https://t.me/${tg.initDataUnsafe.start_param || 'YOUR_BOT_USERNAME'}?start=${user.id}`;
        document.getElementById('referral-link').value = referralLink;
    }

    // --- Daily Claim (from /daily) ---
    document.getElementById('daily-claim-button').addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0];
        const dailyButton = document.getElementById('daily-claim-button');

        // This logic is identical to your Python code
        if (simulatedUserData.last_daily_claim === today) {
            showAlert("You have already claimed your daily credit today. Come back tomorrow!");
            dailyButton.disabled = true;
            dailyButton.innerText = "Claimed Today";
        } else {
            // !! In a real app, you would send this update to your backend
            simulatedUserData.credits += 0.5;
            simulatedUserData.last_daily_claim = today;
            
            // Update UI
            document.getElementById('user-balance').innerText = simulatedUserData.credits;
            dailyButton.disabled = true;
            dailyButton.innerText = "Claimed!";
            
            showAlert("You have claimed 0.5 daily credits! Your balance has been updated.");
        }
    });

    // --- Referral Link Copy ---
    document.getElementById('copy-referral-button').addEventListener('click', () => {
        const linkInput = document.getElementById('referral-link');
        linkInput.select();
        linkInput.setSelectionRange(0, 99999); // For mobile
        try {
            document.execCommand('copy');
            showAlert('Referral link copied to clipboard!');
        } catch (err) {
            showAlert('Failed to copy link.');
        }
    });

    // --- Shop Page (from /shop) ---
    function loadShopPage() {
        const container = document.getElementById('shop-items-container');
        container.innerHTML = ''; // Clear old items
        
        // This is like your Python `SELECT * FROM shop`
        simulatedShopItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card shop-item';
            
            card.innerHTML = `
                <div class="item-info">
                    <h3>${item.name}</h3>
                    <p>${item.price} Credits</p>
                </div>
                <button class="button purchase-button" data-item-name="${item.name}" data-price="${item.price}">
                    Purchase
                </button>
            `;
            container.appendChild(card);
        });

        // Add event listeners for all new "Purchase" buttons
        addPurchaseListeners();
    }

    // --- Purchase Logic (from /purchase) ---
    function addPurchaseListeners() {
        document.querySelectorAll('.purchase-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemName = e.target.dataset.itemName;
                const itemPrice = parseFloat(e.target.dataset.price);

                // This is your Python `if user_data[0] < item[1]`
                if (simulatedUserData.credits < itemPrice) {
                    showAlert("Not enough credits to purchase this item.");
                    return;
                }

                // Ask for confirmation
                tg.showConfirm(`Purchase ${itemName} for ${itemPrice} credits?`, (confirmed) => {
                    if (confirmed) {
                        // !! In a real app, you'd call your backend API here
                        // fetch('/api/purchase', { method: 'POST', body: JSON.stringify({ item: itemName }) })
                        
                        // Simulate success
                        simulatedUserData.credits -= itemPrice;
                        document.getElementById('user-balance').innerText = simulatedUserData.credits; // Update balance
                        
                        // This replaces sending the word
                        showResult("Purchase Successful!", `Here is your ${itemName} account: \nuser@example.com:password123`);
                    }
                });
            });
        });
    }

    // --- Generator Page (from /gen and /pgen) ---
    function loadGenPage() {
        const premiumSection = document.getElementById('premium-gen-section');
        const authErrorSection = document.getElementById('premium-auth-error');
        
        // This is your Python `if user.id not in authorized_users["pgen"]`
        if (authorized_pgen_users.includes(user.id)) {
            premiumSection.style.display = 'block';
            authErrorSection.style.display = 'none';
        } else {
            premiumSection.style.display = 'none';
            authErrorSection.style.display = 'block';
        }
    }
    
    // --- Generator Logic (from button_handler) ---
    document.querySelectorAll('.gen-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const service = e.target.dataset.service;
            
            // Show a loading indicator
            tg.showScanQrPopup({ text: `Generating your ${service} account...` }, () => {
                // This callback fires when the QR scanner is closed, 
                // but we close it manually to simulate loading.
            });

            // Simulate a network delay (like your `asyncio.sleep`)
            const delay = service.includes("Premium") ? 2000 : 1500;
            
            setTimeout(() => {
                // !! In a real app, you'd call your backend API
                // fetch(`/api/generate?service=${service}`)
                
                // Close the loading popup
                tg.closeScanQrPopup();
                
                // Show the simulated result
                showResult(
                    "Generation Successful!", 
                    `Here is your ${service} account: \ngenerated-user@example.com:pass456`
                );
            }, delay);
        });
    });


    // --- Stats Page (from /stats) ---
    function loadStatsPage() {
        // !! In a real app, you'd fetch this from your backend
        document.getElementById('stats-users').innerText = simulatedStats.users.toLocaleString();
        document.getElementById('stats-generations').innerText = simulatedStats.generations.toLocaleString();
        document.getElementById('stats-credits').innerText = simulatedStats.credits.toLocaleString();
    }


    // 4. --- NAVIGATION ---
    // Add click listeners to all nav buttons
    document.querySelectorAll('.nav-button').forEach(button => {
        button.addEventListener('click', () => {
            const pageId = button.dataset.page;
            showPage(pageId);
        });
    });

    // 5. --- RUN THE APP ---
    // Hide loading screen and show the app
    document.getElementById('loading').style.display = 'none';
    document.getElementById('app').style.display = 'block';

    // Load initial data for all pages
    loadHomePage();
    loadProfilePage();
    loadShopPage();
    loadGenPage();
    loadStatsPage();
    
    // Show the home page first
    showPage('page-home');
});
