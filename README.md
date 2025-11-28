# 🎮 Endless Idle RPG Adventure - Setup Guide

A comprehensive web-based endless idle RPG with Firebase authentication and Firestore cloud save!

## ✨ Features Implemented (All 15 Required)

1. ✅ **Google Authentication** - One-click Google Sign-In/Sign-Up
2. ✅ **Cloud Save System** - Auto-save every 5 seconds to Firestore
3. ✅ **Global Leaderboard** - Top 10 players by highest stage reached
4. ✅ **Core Clicker Mechanic** - Click to deal damage to enemies
5. ✅ **Auto-Combat Heroes** - Hire mercenaries (Knight, Archer, Mage) for passive DPS
6. ✅ **Stage Progression System** - Defeat 10 enemies per stage, then face boss
7. ✅ **Boss Battles** - 30-second timed boss fights with increased health scaling
8. ✅ **RPG Stats** - Attack, Critical Chance, Critical Damage stats
9. ✅ **Equipment/Inventory** - Sword, Shield, Ring with stat bonuses
10. ✅ **Active Skills** - Fireball, Rage Mode, Heal with cooldown timers
11. ✅ **Prestige/Rebirth System** - Reset progress for permanent artifact multipliers
12. ✅ **Offline Earnings** - Earn gold based on last login time and DPS
13. ✅ **Currency System** - Gold (standard) and Gems (premium/prestige)
14. ✅ **Floating Combat Text** - Damage numbers pop up on screen (normal + critical hits)
15. ✅ **Responsive UI** - Mobile-optimized, dark RPG fantasy theme

---

## 🚀 Quick Setup Instructions

### Step 1: Set Up Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a new project"** or select an existing one
3. Enter project name (e.g., "Endless Idle RPG")
4. Accept terms and create the project
5. Wait for provisioning to complete

### Step 2: Create Web App

1. In Firebase Console, click **"Project Settings"** (gear icon, top-left)
2. Go to **"General"** tab
3. Under **"Your apps"**, click **"Add app"** or **"</> (Web)"**
4. Register app name (e.g., "Idle RPG Web")
5. Copy the `firebaseConfig` object

### Step 3: Update `game.js`

1. Open `game.js`
2. Find the **FIREBASE CONFIGURATION** section at the top (around line 13-20)
3. Replace the placeholder values with your config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",           // Copy from Firebase
    authDomain: "YOUR_AUTH_DOMAIN_HERE",   // e.g., "myapp-12345.firebaseapp.com"
    projectId: "YOUR_PROJECT_ID_HERE",     // e.g., "myapp-12345"
    storageBucket: "YOUR_STORAGE_BUCKET_HERE",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID_HERE",
    appId: "YOUR_APP_ID_HERE",
};
```

### Step 4: Enable Google Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Click **"Google"** → Enable it
3. Select a project support email
4. Click **"Save"**

### Step 5: Enable Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **"Create database"**
3. Select **"Start in test mode"** for development
4. Choose region (closest to you)
5. Click **"Create"**

### Step 6: Set Firestore Security Rules

See **Firestore Rules** section below for production-ready rules.

### Step 7: Deploy & Test

#### Local Testing:
```bash
# Use a simple HTTP server
python -m http.server 8000

# Or Node.js
npx http-server
```

Visit `http://localhost:8000` and test the game!

#### Deployment Options:
- **Firebase Hosting** (recommended)
- **GitHub Pages**
- **Vercel**
- **Netlify**

---

## 🔐 Firestore Database Rules

### For Development (Test Mode - 30 days expiry)

In Firebase Console → Firestore Database → Rules tab, paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own player document
    match /players/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Public leaderboard query (anyone can read, no write)
    match /players {
      allow read: if true;
    }
  }
}
```

### For Production (Recommended)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Player documents - only user can write their own
    match /players/{userId} {
      allow read: if request.auth.uid != null;
      allow write: if request.auth.uid == userId && 
                      validatePlayerData();
      allow create: if request.auth.uid == userId;
      
      function validatePlayerData() {
        let data = request.resource.data;
        return data.size() > 0 && // Has content
               data.userId == request.auth.uid && // Matches auth
               data.playerName is string && // Has name
               data.gold is number && // Has number fields
               data.stage is number &&
               data.level is number;
      }
    }
    
    // Global leaderboard - authenticated users can read
    match /players {
      allow list: if request.auth.uid != null;
      allow read: if request.auth.uid != null;
    }
  }
}
```

---

## 📊 Firestore Database Structure

```
players (collection)
├── {userId} (document)
│   ├── playerName: string
│   ├── userId: string
│   ├── gold: number
│   ├── gems: number
│   ├── level: number
│   ├── stage: number
│   ├── highestStage: number (for leaderboard)
│   ├── baseAttack: number
│   ├── attackMultiplier: number
│   ├── heroes: object
│   │   ├── knight: { owned: number, dps: number, cost: number }
│   │   ├── archer: { ... }
│   │   └── mage: { ... }
│   ├── equipment: object
│   │   ├── sword: { owned: boolean, cost: number, ... }
│   │   ├── shield: { ... }
│   │   └── ring: { ... }
│   ├── artifacts: object
│   │   ├── power: { collected: number, ... }
│   │   ├── haste: { ... }
│   │   └── wealth: { ... }
│   ├── prestiges: number
│   ├── lastLoginTime: number (timestamp in ms)
│   └── lastSaveTime: timestamp
```

---

## 🎮 Game Mechanics Overview

### Combat
- **Click** the enemy to deal damage
- Damage = Base Attack × Equipment/Prestige Multipliers
- **Critical Hits**: Random chance (base 5%) for 1.5x damage (scales with Shield)
- **Auto-Combat**: Hired heroes deal DPS automatically every 100ms

### Progression
- **Stages**: Defeat 10 enemies per stage
- **Bosses**: After 10 enemies, face a boss (30-second timer)
- **Rewards**: Gold per defeated enemy, Gems for boss defeats

### Heroes
- **Knight**: 1 DPS, 50 Gold
- **Archer**: 2 DPS, 150 Gold
- **Mage**: 4 DPS, 500 Gold

### Equipment
- **Sword** (+10% Attack): 100 Gold
- **Shield** (+5% Crit Chance): 150 Gold
- **Ring of Power** (+25% Crit Damage): 300 Gold

### Active Skills (with cooldowns)
- **🔥 Fireball** (8s cooldown): 50 damage
- **💪 Rage Mode** (12s cooldown): 5s of 1.5x damage multiplier
- **💚 Heal** (15s cooldown): Reduce enemy health by 100

### Prestige System
- **Requirement**: Reach Stage 10+
- **Reward**: +50 Gems + 3 Artifacts
- **Effect**: Permanent multipliers (5% Attack, 2% DPS, 10% Gold per prestige)
- **Reset**: Gold/Stage/Level reset, heroes/equipment cleared

### Offline Earnings
- When logging back in, gold is awarded based on:
  - Time offline (in minutes)
  - Current DPS × 10 × minutes offline
  - Multiplied by wealth artifacts if applicable

---

## 💾 Code Structure

### `index.html`
- Auth screen (login)
- Game screen with 4 tabs:
  - **Game**: Combat area, stats, heroes, skills
  - **Inventory**: Equipment cards
  - **Leaderboard**: Top 10 players
  - **Prestige**: Rebirth UI and artifact tracker

### `style.css`
- Dark RPG fantasy theme
- Responsive grid layouts
- Animations (floating text, enemy bob, buttons)
- Mobile-optimized breakpoints (768px, 480px)
- Custom scrollbars

### `game.js`
- Firebase init & auth flow
- Game state management
- Combat calculations & DPS
- Auto-save (Firestore)
- Leaderboard sync
- Skill cooldown system
- Prestige multiplier logic
- Offline earnings calculation

---

## 🛠️ Customization Tips

### Adjust Game Balance
Edit these in `game.js`:

```javascript
const gameConfig = {
    enemiesPerStage: 10,           // Change to 5 for faster bosses
    bossFightDuration: 30000,      // 30 seconds
    baseEnemyHealth: 100,
    baseEnemyScaling: 1.1,         // Per-stage health multiplier
    baseBossHealth: 500,
    autoSaveInterval: 5000,        // 5 seconds
};
```

### Add More Heroes
```javascript
gameState.heroes = {
    knight: { owned: 0, dps: 1, cost: 50 },
    archer: { owned: 0, dps: 2, cost: 150 },
    mage: { owned: 0, dps: 4, cost: 500 },
    paladin: { owned: 0, dps: 6, cost: 1000 }, // NEW
};
```

### Add More Equipment
```javascript
gameState.equipment = {
    sword: { owned: false, cost: 100, attackBonus: 0.1 },
    // ... add new equipment
    amulet: { owned: false, cost: 250, critChanceBonus: 0.1 },
};
```

### Add More Skills
```javascript
gameState.skills = {
    fireball: { cooldown: 8000, lastUsed: 0, damage: 50 },
    // ... add new skill
    meteor: { cooldown: 20000, lastUsed: 0, damage: 150 },
};
```

---

## 📱 Responsive Design

The game adapts to:
- **Desktop** (1200px+): 2-column layout (combat + heroes/skills)
- **Tablet** (768px-1199px): Stacked layout with adjusted grid
- **Mobile** (< 480px): Full-width single column, smaller fonts

Test by resizing browser or using DevTools device emulation!

---

## 🐛 Troubleshooting

### "Firebase is not initialized"
- Check Firebase config values in `game.js`
- Verify API Key and Project ID match Firebase Console

### "Cannot read property 'uid' of null"
- User not authenticated
- Check browser console for auth errors
- Verify Google Sign-In is enabled in Firebase

### "Permission denied" errors in Firestore
- Update security rules (see above)
- Ensure Firestore database exists
- Wait a moment for rules to propagate

### Game not saving to Firestore
- Check network tab in DevTools
- Verify Firestore rules allow write
- Check user is authenticated (uid shows in console)

### Leaderboard empty
- Ensure other players have been created
- Check Firestore for "players" collection
- Verify `highestStage` field exists in documents

---

## 📈 Performance Tips

- Game runs at 100ms tick for auto-combat (10 updates/sec)
- Skills update every 100ms for smooth cooldown display
- Auto-save every 5 seconds (configurable)
- All animations use CSS for better performance
- Lazy-load leaderboard on tab click

---

## 🎯 Future Enhancement Ideas

- 🏪 Shop with premium items
- ⚔️ PvP battles against other players
- 📜 Quest system
- 🐉 Special rare bosses
- 🎨 Character customization
- 🔊 Sound effects & music
- 📱 Progressive Web App (PWA)
- 🌙 Dark/Light theme toggle

---

## 📄 License

This project is provided as-is for educational and personal use.

---

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Firestore rules
3. Inspect browser console for errors
4. Verify Firebase configuration

Good luck, adventurer! 🎮✨
