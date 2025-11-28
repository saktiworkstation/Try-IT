/* ========================================
   ENDLESS IDLE RPG - GAME.JS
   Main game logic with Firebase integration
   ======================================== */

/* ========================================
   FIREBASE CONFIGURATION
   ========================================
   IMPORTANT: Replace the values below with your Firebase project credentials.
   Get these from: Firebase Console > Project Settings > General > Your apps
   
   Steps to obtain:
   1. Go to https://console.firebase.google.com/
   2. Create a new project or select existing one
   3. Click Project Settings (gear icon)
   4. Select your app or create a new web app
   5. Copy the firebaseConfig object values below
*/

// ========================================
// FIREBASE CONFIGURATION
// ========================================
// Paste your Firebase config from Firebase Console here
const firebaseConfig = {
    apiKey: "AIzaSyDwvR9mS52trBXdrnGegXC4d_DX1tItabg",
    authDomain: "try-it-50f19.firebaseapp.com",
    projectId: "try-it-50f19",
    storageBucket: "try-it-50f19.firebasestorage.app",
    messagingSenderId: "58312794440",
    appId: "1:58312794440:web:048b626df1d2e93e7c537d",
    measurementId: "G-3BZD13D7WL"
};

// ========================================
// FIREBASE INITIALIZATION (via CDN)
// Firebase globals will be available from script tags in index.html
// ========================================
let app, auth, db, googleProvider;

// Wait for Firebase to be loaded
if (typeof firebase !== 'undefined') {
    try {
        // Initialize Firebase
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();
        googleProvider = new firebase.auth.GoogleAuthProvider();
        console.log("✅ Firebase initialized successfully!");
        console.log("Project:", firebaseConfig.projectId);
    } catch (error) {
        console.error("❌ Firebase initialization error:", error);
    }
} else {
    console.error("❌ Firebase SDK not loaded. Check <script> tags in index.html");
}

// ========================================
// GAME STATE & CONFIGURATION
// ========================================

const gameConfig = {
    enemiesPerStage: 10,
    bossFightDuration: 30000, // 30 seconds
    baseEnemyHealth: 100,
    baseEnemyScaling: 1.1,
    baseBossHealth: 500,
    autoSaveInterval: 5000, // Save every 5 seconds
};

let gameState = {
    // Player basics
    userId: null,
    playerName: "Player",
    gold: 0,
    gems: 0,
    level: 1,
    stage: 1,
    enemiesDefeated: 0,
    isBossFight: false,
    bossTimeRemaining: 0,

    // Combat stats
    baseAttack: 5,
    attackMultiplier: 1,
    baseCritChance: 5, // percentage
    baseCritDamage: 50, // percentage
    currentDPS: 0,

    // Player Health System
    playerHealth: 100,
    playerMaxHealth: 100,
    shieldActive: false,
    shieldDamageReduction: 0, // 20% when shield is active

    // Heroes (auto-combat)
    heroes: {
        knight: { owned: 0, dps: 1, cost: 50 },
        archer: { owned: 0, dps: 2, cost: 150 },
        mage: { owned: 0, dps: 4, cost: 500 },
    },

    // Equipment
    equipment: {
        sword: { owned: false, cost: 100, attackBonus: 0.1 },
        shield: { owned: false, cost: 150, critChanceBonus: 0.05 },
        ring: { owned: false, cost: 300, critDamageBonus: 0.25 },
    },

    // Skills with cooldowns
    skills: {
        fireball: { cooldown: 8000, lastUsed: 0, damage: 50 },
        rage: { cooldown: 12000, lastUsed: 0, duration: 5000, activeUntil: 0, damageMultiplier: 1.5 },
        heal: { cooldown: 15000, lastUsed: 0, healAmount: 100 },
    },

    // Prestige system
    prestiges: 0,
    artifacts: {
        power: { collected: 0, bonusPerPrestige: 0.05 },
        haste: { collected: 0, bonusPerPrestige: 0.02 },
        wealth: { collected: 0, bonusPerPrestige: 0.1 },
    },

    // Enemy state
    currentEnemyHealth: 100,
    currentEnemyMaxHealth: 100,
    currentEnemyName: "Goblin",

    // Offline tracking
    lastLoginTime: Date.now(),
};

// ========================================
// DOM ELEMENTS
// ========================================

const authScreen = document.getElementById("authScreen");
const gameScreen = document.getElementById("gameScreen");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const signOutBtn = document.getElementById("signOutBtn");
const attackBtn = document.getElementById("attackBtn");
const fireballBtn = document.getElementById("fireballBtn");
const rageBtn = document.getElementById("rageBtn");
const healBtn = document.getElementById("healBtn");
const prestigeBtn = document.getElementById("prestigeBtn");
const prestigeNotice = document.getElementById("prestigeNotice");
const refreshLeaderboardBtn = document.getElementById("refreshLeaderboardBtn");

// Display elements
const playerNameDisplay = document.getElementById("playerName");
const levelDisplay = document.getElementById("levelDisplay");
const goldDisplay = document.getElementById("goldDisplay");
const gemsDisplay = document.getElementById("gemsDisplay");
const stageDisplay = document.getElementById("stageDisplay");
const enemyCountDisplay = document.getElementById("enemyCountDisplay");
const enemyNameDisplay = document.getElementById("enemyName");
const enemyHealthDisplay = document.getElementById("enemyHealth");
const enemyHealthBar = document.getElementById("enemyHealthBar");
const damagePerClickDisplay = document.getElementById("damagePerClick");
const attackStatDisplay = document.getElementById("attackStat");
const critChanceStatDisplay = document.getElementById("critChanceStat");
const critDamageStatDisplay = document.getElementById("critDamageStat");
const dpsStatDisplay = document.getElementById("dpsStat");
const combatTextContainer = document.getElementById("combatTextContainer");
const prestigeMultiplierDisplay = document.getElementById("prestigeMultiplier");

// ========================================
// FIREBASE AUTHENTICATION FUNCTIONS
// ========================================

function setupAuthListeners() {
    firebase.auth().onAuthStateChanged(async (user) => {
        if (user) {
            // User is logged in
            gameState.userId = user.uid;
            gameState.playerName = user.displayName || "Player";
            playerNameDisplay.textContent = gameState.playerName;

            // Load game state from Firestore
            await loadGameState();

            // Show game screen, hide auth screen
            authScreen.classList.remove("active");
            gameScreen.classList.add("active");

            // Start game loop
            startGameLoop();
            setupAutoSave();

            // Handle offline earnings
            handleOfflineEarnings();
        } else {
            // User is logged out
            authScreen.classList.add("active");
            gameScreen.classList.remove("active");
        }
    });
}

async function handleGoogleSignIn() {
    try {
        console.log("🔐 Attempting Google Sign-In...");
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await firebase.auth().signInWithPopup(provider);
        console.log("✅ User signed in:", result.user.email);
    } catch (error) {
        console.error("❌ Sign in error:", error);
        const errorMsg = `${error.code}: ${error.message}`;
        document.getElementById("authError").textContent = errorMsg;
        document.getElementById("authError").style.display = "block";
    }
}

async function handleSignOut() {
    try {
        await firebase.auth().signOut();
        console.log("User signed out");
    } catch (error) {
        console.error("Sign out error:", error.message);
    }
}

// ========================================
// FIRESTORE FUNCTIONS
// ========================================

async function loadGameState() {
    try {
        const db = firebase.firestore();
        const userDocRef = db.collection("players").doc(gameState.userId);
        const userDocSnapshot = await userDocRef.get();

        if (userDocSnapshot.exists) {
            const savedState = userDocSnapshot.data();
            Object.assign(gameState, savedState);
            console.log("Game state loaded from Firestore");
        } else {
            // New player, initialize and save
            await saveGameState();
            console.log("New player created");
        }

        updateUIDisplays();
    } catch (error) {
        console.error("Error loading game state:", error);
    }
}

async function saveGameState() {
    try {
        const db = firebase.firestore();
        const userDocRef = db.collection("players").doc(gameState.userId);
        const stateToSave = {
            ...gameState,
            lastSaveTime: firebase.firestore.FieldValue.serverTimestamp(),
        };
        await userDocRef.set(stateToSave, { merge: true });
        console.log("Game state saved to Firestore");
    } catch (error) {
        console.error("Error saving game state:", error);
    }
}

async function updateLeaderboard() {
    try {
        const db = firebase.firestore();
        const userDocRef = db.collection("players").doc(gameState.userId);
        await userDocRef.update({
            stage: gameState.stage,
            level: gameState.level,
            highestStage: Math.max(gameState.stage, gameState.highestStage || 0),
        });
    } catch (error) {
        console.error("Error updating leaderboard:", error);
    }
}

async function fetchLeaderboard() {
    try {
        const db = firebase.firestore();
        const querySnapshot = await db.collection("players")
            .orderBy("highestStage", "desc")
            .limit(10)
            .get();

        const leaderboardContent = document.getElementById("leaderboardContent");
        leaderboardContent.innerHTML = "";

        let rank = 1;
        querySnapshot.forEach((docSnapshot) => {
            const playerData = docSnapshot.data();
            const row = document.createElement("div");
            row.className = "leaderboard-row";
            row.innerHTML = `
                <span class="lb-rank">#${rank}</span>
                <span class="lb-name">${playerData.playerName || "Unknown"}</span>
                <span class="lb-stage">Stage ${playerData.highestStage || 0}</span>
            `;
            leaderboardContent.appendChild(row);
            rank++;
        });
    } catch (error) {
        console.error("Error fetching leaderboard:", error);
    }
}

// ========================================
// OFFLINE EARNINGS FUNCTION
// ========================================

function handleOfflineEarnings() {
    const lastLogin = gameState.lastLoginTime || Date.now();
    const timeDiff = Date.now() - lastLogin;
    const minutesOffline = Math.floor(timeDiff / 60000);

    if (minutesOffline > 0) {
        // Calculate offline earnings based on DPS
        const offlineEarnings = Math.floor(calculateTotalDPS() * minutesOffline * 10);
        gameState.gold += offlineEarnings;
        showNotification(`🎉 Offline Earnings: +${offlineEarnings} Gold for ${minutesOffline} minutes`);
    }

    gameState.lastLoginTime = Date.now();
    updateUIDisplays();
}

// ========================================
// COMBAT FUNCTIONS
// ========================================

function calculatePlayerAttack() {
    let attack = gameState.baseAttack * gameState.attackMultiplier;

    // Add equipment bonuses
    if (gameState.equipment.sword.owned) {
        attack *= (1 + gameState.equipment.sword.attackBonus);
    }

    // Add artifact bonuses
    attack *= (1 + gameState.artifacts.power.collected * gameState.artifacts.power.bonusPerPrestige);

    return Math.floor(attack);
}

function calculateCritChance() {
    let chance = gameState.baseCritChance;

    // Add equipment bonuses
    if (gameState.equipment.shield.owned) {
        chance += gameState.equipment.shield.critChanceBonus * 100;
    }

    return Math.min(chance, 100); // Cap at 100%
}

function calculateCritDamage() {
    let damage = gameState.baseCritDamage;

    // Add equipment bonuses
    if (gameState.equipment.ring.owned) {
        damage += gameState.equipment.ring.critDamageBonus * 100;
    }

    return damage;
}

function calculateTotalDPS() {
    let dps = 0;

    // Hero DPS
    for (const [heroType, heroData] of Object.entries(gameState.heroes)) {
        dps += heroData.owned * heroData.dps;
    }

    // Add artifact bonuses
    dps *= (1 + gameState.artifacts.haste.collected * gameState.artifacts.haste.bonusPerPrestige);

    return dps;
}

function performAttack() {
    const attack = calculatePlayerAttack();
    let finalDamage = attack;
    let isCrit = false;

    // Check for critical hit
    const critChance = calculateCritChance();
    if (Math.random() * 100 < critChance) {
        const critMultiplier = 1 + calculateCritDamage() / 100;
        finalDamage = Math.floor(attack * critMultiplier);
        isCrit = true;
    }

    // Apply rage mode multiplier
    if (gameState.skills.rage.activeUntil > Date.now()) {
        finalDamage = Math.floor(finalDamage * gameState.skills.rage.damageMultiplier);
    }

    // Deal damage to enemy
    gameState.currentEnemyHealth -= finalDamage;

    // Show floating text
    showFloatingText(finalDamage, isCrit);

    // Update health bar
    updateEnemyHealthDisplay();

    // Check if enemy is defeated
    if (gameState.currentEnemyHealth <= 0) {
        defeatEnemy();
    }
}

function defeatEnemy() {
    const goldReward = Math.floor(gameState.stage * 10 * (1 + gameState.artifacts.wealth.collected * gameState.artifacts.wealth.bonusPerPrestige));
    gameState.gold += goldReward;
    gameState.enemiesDefeated++;

    showNotification(`+${goldReward} Gold`);

    if (gameState.enemiesDefeated >= gameConfig.enemiesPerStage) {
        // Face boss
        startBossFight();
    } else {
        // Spawn next enemy
        spawnNextEnemy();
    }

    updateUIDisplays();
}

function startBossFight() {
    gameState.isBossFight = true;
    gameState.enemiesDefeated = 0;
    gameState.currentEnemyName = `Boss Tier ${gameState.stage}`;
    gameState.currentEnemyMaxHealth = Math.floor(gameConfig.baseBossHealth * (gameState.stage ** 1.5));
    gameState.currentEnemyHealth = gameState.currentEnemyMaxHealth;
    gameState.bossTimeRemaining = gameConfig.bossFightDuration;

    // Show boss timer bar
    const bossTimerContainer = document.getElementById("bossTimerContainer");
    if (bossTimerContainer) {
        bossTimerContainer.style.display = "block";
    }

    showNotification("🐉 BOSS FIGHT! 30 seconds to defeat the boss!");

    // Update UI
    document.getElementById("enemyVisual").textContent = "👹";
    updateEnemyHealthDisplay();

    // Boss timer with UI updates
    const bossInterval = setInterval(() => {
        gameState.bossTimeRemaining -= 100;
        updateBossTimerDisplay();

        if (gameState.bossTimeRemaining <= 0) {
            clearInterval(bossInterval);
            lossBossFight();
        }
    }, 100);
}

function updateBossTimerDisplay() {
    const bossTimerBar = document.getElementById("bossTimerBar");
    const bossTimeText = document.getElementById("bossTimeText");

    if (!bossTimerBar || !bossTimeText) return;

    const timeRemaining = Math.max(0, gameState.bossTimeRemaining / 1000); // Convert to seconds
    const timePercent = (gameState.bossTimeRemaining / gameConfig.bossFightDuration) * 100;

    // Update bar width and color
    bossTimerBar.style.width = `${timePercent}%`;

    // Color transitions: green (>66%) -> yellow (33-66%) -> red (<33%)
    if (timePercent > 66) {
        bossTimerBar.className = "boss-timer-bar timer-green";
    } else if (timePercent > 33) {
        bossTimerBar.className = "boss-timer-bar timer-yellow";
    } else {
        bossTimerBar.className = "boss-timer-bar";
    }

    // Update time text
    bossTimeText.textContent = `${timeRemaining.toFixed(1)}s`;
}

function lossBossFight() {
    gameState.isBossFight = false;

    // Hide boss timer bar
    const bossTimerContainer = document.getElementById("bossTimerContainer");
    if (bossTimerContainer) {
        bossTimerContainer.style.display = "none";
    }

    showNotification("❌ Boss fight failed! Try again.");
    // Keep stage same, respawn regular enemies
    gameState.enemiesDefeated = 0;
    spawnNextEnemy();
}

function defeatBoss() {
    gameState.isBossFight = false;

    // Hide boss timer bar
    const bossTimerContainer = document.getElementById("bossTimerContainer");
    if (bossTimerContainer) {
        bossTimerContainer.style.display = "none";
    }

    gameState.stage++;
    gameState.level++;
    gameState.gems += 10; // Reward gems for boss defeat
    showNotification(`🎉 Boss defeated! Stage ${gameState.stage} unlocked! +10 Gems`);

    updateLeaderboard();
    spawnNextEnemy();
    updateUIDisplays();
}

function spawnNextEnemy() {
    const enemyTypes = ["Goblin", "Orc", "Skeleton", "Dark Elf", "Troll", "Zombie"];
    gameState.currentEnemyName = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    gameState.currentEnemyMaxHealth = Math.floor(gameConfig.baseEnemyHealth * (gameConfig.baseEnemyScaling ** (gameState.stage - 1)));
    gameState.currentEnemyHealth = gameState.currentEnemyMaxHealth;
    gameState.isBossFight = false;

    document.getElementById("enemyVisual").textContent = "👹";
    updateEnemyHealthDisplay();
}

function updateEnemyHealthDisplay() {
    enemyNameDisplay.textContent = gameState.currentEnemyName;
    enemyHealthDisplay.textContent = `${Math.max(0, gameState.currentEnemyHealth)}/${gameState.currentEnemyMaxHealth}`;

    const healthPercent = Math.max(0, (gameState.currentEnemyHealth / gameState.currentEnemyMaxHealth) * 100);
    enemyHealthBar.style.setProperty("--health-percent", `${healthPercent}%`);
    enemyHealthBar.style.width = `${healthPercent}%`;

    // Check if boss is defeated
    if (gameState.isBossFight && gameState.currentEnemyHealth <= 0) {
        defeatBoss();
    }
}

// ========================================
// PLAYER HEALTH SYSTEM
// ========================================

function updatePlayerHealthDisplay() {
    const playerHealthBar = document.getElementById("playerHealthBar");
    const playerHealthText = document.getElementById("playerHealth");

    playerHealthText.textContent = `${Math.max(0, gameState.playerHealth)}/${gameState.playerMaxHealth}`;

    const healthPercent = Math.max(0, (gameState.playerHealth / gameState.playerMaxHealth) * 100);
    playerHealthBar.style.width = `${healthPercent}%`;

    // Game over condition
    if (gameState.playerHealth <= 0) {
        gameOver();
    }
}

function playerTakeDamage(damage) {
    // Apply shield damage reduction if active
    let actualDamage = damage;
    if (gameState.shieldActive) {
        actualDamage = Math.floor(damage * (1 - gameState.shieldDamageReduction));
    }

    gameState.playerHealth -= actualDamage;

    // Screen shake effect
    const gameContainer = document.querySelector(".game-container");
    if (gameContainer) {
        gameContainer.classList.remove("shake");
        void gameContainer.offsetWidth; // Trigger reflow
        gameContainer.classList.add("shake");
    }

    // Show damage notification
    showFloatingText(actualDamage, false);
    showNotification(`❤️ Player took ${actualDamage} damage!`);

    updatePlayerHealthDisplay();
}

function playerHeal(amount) {
    gameState.playerHealth = Math.min(gameState.playerMaxHealth, gameState.playerHealth + amount);
    showNotification(`💚 Healed for ${amount} HP!`);
    updatePlayerHealthDisplay();
}

function gameOver() {
    showNotification("💀 Game Over! You have been defeated!");
    // Reset player health and progress can be customized here
    gameState.playerHealth = gameState.playerMaxHealth;
    updatePlayerHealthDisplay();
}

// ========================================
// SKILL FUNCTIONS
// ========================================

function useSkill(skillName) {
    const skill = gameState.skills[skillName];
    const now = Date.now();

    if (now - skill.lastUsed < skill.cooldown) {
        const remainingCooldown = Math.ceil((skill.cooldown - (now - skill.lastUsed)) / 1000);
        showNotification(`Cooldown: ${remainingCooldown}s`);
        return;
    }

    skill.lastUsed = now;

    // Reset flash flag for next cooldown cycle
    const btn = document.getElementById(skillName + "Btn");
    if (btn) {
        btn.dataset.hasFlashed = "false";
    }

    switch (skillName) {
        case "fireball":
            gameState.currentEnemyHealth -= 50;
            showFloatingText(50, false);
            showNotification("🔥 Fireball cast!");
            break;
        case "rage":
            skill.activeUntil = now + skill.duration;
            showNotification("💪 Rage mode activated for 5 seconds!");
            break;
        case "heal":
            playerHeal(100);
            break;
    }

    updateEnemyHealthDisplay();
    updateSkillDisplay();
}

function updateSkillDisplay() {
    const now = Date.now();

    ["fireball", "rageBtn", "healBtn"].forEach((btnId) => {
        const btn = document.getElementById(btnId);
        const skillName = btnId.replace("Btn", "").toLowerCase();
        const skill = gameState.skills[skillName];
        const cooldown = skill.cooldown;
        const timeSinceLastUse = now - skill.lastUsed;

        if (timeSinceLastUse < cooldown) {
            const remainingMs = cooldown - timeSinceLastUse;
            const remainingS = Math.ceil(remainingMs / 1000);
            btn.querySelector(".skill-cooldown").textContent = `${remainingS}s`;
            btn.disabled = true;
            btn.classList.remove("cooldown-ready");
        } else {
            btn.querySelector(".skill-cooldown").textContent = "Ready";
            btn.disabled = false;

            // Flash effect when cooldown is ready (one time)
            if (!btn.dataset.hasFlashed) {
                btn.classList.add("cooldown-ready");
                btn.dataset.hasFlashed = "true";
                setTimeout(() => {
                    btn.classList.remove("cooldown-ready");
                }, 500);
            }
        }
    });
}

// ========================================
// AUTO-COMBAT (HERO DPS)
// ========================================

function autoCombat() {
    const dps = calculateTotalDPS();
    if (dps > 0) {
        const dpsPerSecond = dps / 10; // Apply DPS every 100ms, so divide by 10
        gameState.currentEnemyHealth -= dpsPerSecond;
        updateEnemyHealthDisplay();

        if (gameState.currentEnemyHealth <= 0) {
            if (gameState.isBossFight) {
                defeatBoss();
            } else {
                defeatEnemy();
            }
        }
    }
}

// ========================================
// HERO HIRING
// ========================================

function hireHero(heroType) {
    const hero = gameState.heroes[heroType];
    if (gameState.gold >= hero.cost) {
        gameState.gold -= hero.cost;
        hero.owned++;
        gameState.currentDPS = calculateTotalDPS();
        updateUIDisplays();
        showNotification(`Hired 1 ${heroType.charAt(0).toUpperCase() + heroType.slice(1)}`);
    } else {
        showNotification("Not enough gold!");
    }
}

// ========================================
// EQUIPMENT PURCHASE
// ========================================

function purchaseEquipment(itemName) {
    const item = gameState.equipment[itemName];
    if (gameState.gold >= item.cost) {
        gameState.gold -= item.cost;
        item.owned = true;

        // Activate shield effects
        if (itemName === "shield") {
            gameState.shieldActive = true;
            gameState.shieldDamageReduction = 0.2; // 20% damage reduction
            showNotification("🛡️ Shield equipped! Reduces incoming damage by 20%");
        } else {
            showNotification(`Equipped: ${itemName.charAt(0).toUpperCase() + itemName.slice(1)}`);
        }

        updateUIDisplays();
    } else {
        showNotification("Not enough gold!");
    }
}

// ========================================
// PRESTIGE SYSTEM
// ========================================

function canPrestige() {
    return gameState.stage >= 10;
}

function performPrestige() {
    if (!canPrestige()) {
        showNotification("Reach Stage 10 to prestige!");
        return;
    }

    // Award artifacts
    gameState.artifacts.power.collected++;
    gameState.artifacts.haste.collected++;
    gameState.artifacts.wealth.collected++;

    // Increase prestige counter
    gameState.prestiges++;

    // Gems bonus
    gameState.gems += 50;

    // Reset progress
    gameState.gold = 0;
    gameState.stage = 1;
    gameState.level = 1;
    gameState.enemiesDefeated = 0;
    gameState.heroes.knight.owned = 0;
    gameState.heroes.archer.owned = 0;
    gameState.heroes.mage.owned = 0;
    gameState.equipment.sword.owned = false;
    gameState.equipment.shield.owned = false;
    gameState.equipment.ring.owned = false;

    // Reset skills but keep prestige bonuses
    for (const skill of Object.values(gameState.skills)) {
        skill.lastUsed = 0;
    }

    showNotification(`🎉 Prestige #${gameState.prestiges}! +50 Gems and permanent bonuses!`);
    spawnNextEnemy();
    updateUIDisplays();
}

// ========================================
// UI UPDATE FUNCTIONS
// ========================================

function updateUIDisplays() {
    goldDisplay.textContent = Math.floor(gameState.gold);
    gemsDisplay.textContent = gameState.gems;
    levelDisplay.textContent = `Lv. ${gameState.level}`;
    stageDisplay.textContent = gameState.stage;
    enemyCountDisplay.textContent = gameState.enemiesDefeated + 1;

    // Player health
    updatePlayerHealthDisplay();

    // Stats
    const attack = calculatePlayerAttack();
    const critChance = calculateCritChance();
    const critDamage = calculateCritDamage();
    const dps = calculateTotalDPS();

    attackStatDisplay.textContent = attack;
    critChanceStatDisplay.textContent = `${critChance.toFixed(1)}%`;
    critDamageStatDisplay.textContent = `${critDamage.toFixed(1)}%`;
    dpsStatDisplay.textContent = dps.toFixed(1);
    damagePerClickDisplay.textContent = `+${attack} DMG`;

    // Heroes
    document.getElementById("knightCount").textContent = `Owned: ${gameState.heroes.knight.owned}`;
    document.getElementById("archerCount").textContent = `Owned: ${gameState.heroes.archer.owned}`;
    document.getElementById("mageCount").textContent = `Owned: ${gameState.heroes.mage.owned}`;

    // Equipment
    document.getElementById("swordOwned").style.display = gameState.equipment.sword.owned ? "inline-block" : "none";
    document.getElementById("shieldOwned").style.display = gameState.equipment.shield.owned ? "inline-block" : "none";
    document.getElementById("ringOwned").style.display = gameState.equipment.ring.owned ? "inline-block" : "none";

    // Artifacts
    document.getElementById("artifactPowerCount").textContent = `Collected: ${gameState.artifacts.power.collected}`;
    document.getElementById("artifactHasteCount").textContent = `Collected: ${gameState.artifacts.haste.collected}`;
    document.getElementById("artifactWealthCount").textContent = `Collected: ${gameState.artifacts.wealth.collected}`;

    // Prestige UI
    const attackMult = 1 + gameState.artifacts.power.collected * 0.05;
    const dpsMult = 1 + gameState.artifacts.haste.collected * 0.02;
    const goldMult = 1 + gameState.artifacts.wealth.collected * 0.1;
    prestigeMultiplierDisplay.textContent = `Attack: ${attackMult.toFixed(2)}x | DPS: ${dpsMult.toFixed(2)}x | Gold: ${goldMult.toFixed(2)}x`;

    if (canPrestige()) {
        prestigeBtn.style.display = "block";
        prestigeNotice.textContent = "✓ Ready to prestige!";
        prestigeNotice.style.color = "var(--success)";
    } else {
        prestigeBtn.style.display = "none";
        const stagesNeeded = 10 - gameState.stage;
        prestigeNotice.textContent = `Reach Stage 10 (${stagesNeeded} more stages)`;
    }

    updateEnemyHealthDisplay();
}

function showFloatingText(damage, isCrit) {
    const floatingText = document.createElement("div");
    floatingText.className = `floating-text ${isCrit ? "crit" : "normal"}`;
    floatingText.textContent = isCrit ? damage * 2 : damage;
    floatingText.style.left = Math.random() * 100 + "px";
    floatingText.style.top = "0px";

    combatTextContainer.appendChild(floatingText);

    setTimeout(() => floatingText.remove(), 1000);
}

function showNotification(message) {
    console.log(message);
    // Could be enhanced with a toast/notification UI
}

// ========================================
// EVENT LISTENERS
// ========================================

function setupEventListeners() {
    // Auth
    googleSignInBtn.addEventListener("click", handleGoogleSignIn);
    signOutBtn.addEventListener("click", handleSignOut);

    // Combat
    attackBtn.addEventListener("click", performAttack);

    // Skills
    fireballBtn.addEventListener("click", () => useSkill("fireball"));
    rageBtn.addEventListener("click", () => useSkill("rage"));
    healBtn.addEventListener("click", () => useSkill("heal"));

    // Heroes
    document.querySelectorAll(".btn-hire").forEach((btn) => {
        btn.addEventListener("click", () => hireHero(btn.dataset.hero));
    });

    // Equipment
    document.querySelectorAll(".btn-equip").forEach((btn) => {
        btn.addEventListener("click", () => purchaseEquipment(btn.dataset.item));
    });

    // Prestige
    prestigeBtn.addEventListener("click", performPrestige);

    // Leaderboard
    refreshLeaderboardBtn.addEventListener("click", fetchLeaderboard);

    // Tab navigation
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const tabName = btn.dataset.tab;

            // Hide all tabs
            document.querySelectorAll(".tab-content").forEach((tab) => {
                tab.classList.remove("active");
            });

            // Remove active class from all buttons
            document.querySelectorAll(".tab-btn").forEach((b) => {
                b.classList.remove("active");
            });

            // Show selected tab
            document.getElementById(`${tabName}Tab`).classList.add("active");
            btn.classList.add("active");

            // Fetch leaderboard when opening it
            if (tabName === "leaderboard") {
                fetchLeaderboard();
            }
        });
    });
}

// ========================================
// GAME LOOP
// ========================================

function startGameLoop() {
    // Auto-combat every 100ms
    setInterval(() => {
        autoCombat();
    }, 100);

    // Update skills display every 100ms
    setInterval(() => {
        updateSkillDisplay();
    }, 100);

    // Enemy attacks player every 1 second
    setInterval(() => {
        if (!gameState.isBossFight && gameState.currentEnemyHealth > 0) {
            // Regular enemy attack
            const enemyDamage = Math.floor(5 + (gameState.stage * 1.5));
            playerTakeDamage(enemyDamage);
        } else if (gameState.isBossFight && gameState.currentEnemyHealth > 0) {
            // Boss attacks harder
            const bossDamage = Math.floor(15 + (gameState.stage * 3));
            playerTakeDamage(bossDamage);
        }
    }, 1000);
}

function setupAutoSave() {
    setInterval(() => {
        saveGameState();
    }, gameConfig.autoSaveInterval);
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    setupEventListeners();
    setupAuthListeners();
    spawnNextEnemy();
});
