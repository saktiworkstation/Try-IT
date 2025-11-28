# Firebase Setup - Quick Reference

## 📋 Checklist

- [ ] Create Firebase project
- [ ] Create web app
- [ ] Copy firebaseConfig values
- [ ] Enable Google Authentication
- [ ] Enable Firestore Database
- [ ] Add Firestore security rules
- [ ] Paste config into `game.js`
- [ ] Test with local server
- [ ] Deploy to Firebase Hosting / Vercel / etc.

---

## 🔑 Where to Find Firebase Config

### Step-by-step:
1. **Firebase Console** → https://console.firebase.google.com/
2. Select your project
3. Click **⚙️ Project Settings** (top-left)
4. Scroll to **"Your apps"** section
5. Find your **Web app** registration
6. Click the **copy icon** next to firebaseConfig

### What to copy:
```javascript
{
  apiKey: "YOUR_API_KEY",                    // Hidden API key
  authDomain: "projectid.firebaseapp.com",   // Your auth domain
  projectId: "projectid",                    // Short project ID
  storageBucket: "projectid.appspot.com",    // Storage bucket
  messagingSenderId: "123456789",            // Messaging ID
  appId: "1:123456789:web:abcdef123456"      // App ID
}
```

---

## 🔐 Security Rules (Copy & Paste)

### For Development (Test Mode):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /players/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    match /players {
      allow read: if true;
    }
  }
}
```

### For Production:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /players/{userId} {
      allow read: if request.auth.uid != null;
      allow write: if request.auth.uid == userId && 
                      validatePlayerData();
      allow create: if request.auth.uid == userId;
      
      function validatePlayerData() {
        let data = request.resource.data;
        return data.size() > 0 &&
               data.userId == request.auth.uid &&
               data.playerName is string &&
               data.gold is number &&
               data.stage is number &&
               data.level is number;
      }
    }
    
    match /players {
      allow list: if request.auth.uid != null;
      allow read: if request.auth.uid != null;
    }
  }
}
```

---

## 🚀 Deployment Options

### Option 1: Firebase Hosting (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Select your project
# Set public directory to current folder
firebase deploy
```

### Option 2: Vercel
```bash
npm i -g vercel
vercel
# Follow prompts, connect to GitHub repo
```

### Option 3: Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod --dir .
```

### Option 4: GitHub Pages
- Push to GitHub repo
- Settings → Pages → Deploy from main branch

---

## 🧪 Local Testing

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js
npx http-server

# Node.js with live-reload
npx live-server
```

Visit: `http://localhost:8000`

---

## ✅ Testing Checklist

1. [ ] Google Sign-In button appears
2. [ ] Can sign in with Google account
3. [ ] Player name shows after login
4. [ ] Can click enemy and deal damage
5. [ ] Enemy health decreases
6. [ ] Gold updates on enemy defeat
7. [ ] Can hire heroes
8. [ ] DPS increases with heroes
9. [ ] Can equip items
10. [ ] Leaderboard tab loads
11. [ ] Game saves to Firestore
12. [ ] Offline earnings work
13. [ ] Prestige system available at Stage 10+
14. [ ] Skills show cooldown timers
15. [ ] Mobile layout works on phone

---

## 🐛 Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot read property 'uid' of null` | User not authenticated | Ensure Google Sign-In enabled in Firebase |
| `Permission denied` | Firestore rules blocking | Update rules to test mode or fix security rules |
| `apiKey is undefined` | firebaseConfig not copied | Paste config from Firebase Console into game.js |
| `Leaderboard empty` | No data in Firestore | Play game first to create player documents |
| `CORS error` | Firebase domain not allowed | Add domain in Firebase Auth → Authorized domains |
| `Sign-in popup blocked` | Browser popup blocker | Disable popup blocker or use incognito mode |

---

## 📞 Firebase Support

- **Docs**: https://firebase.google.com/docs
- **Console**: https://console.firebase.google.com/
- **Status**: https://status.firebase.google.com/

---

## 💡 Pro Tips

1. **Test in Incognito Mode** to avoid cached auth
2. **Monitor Firestore Usage** in Console to avoid quota limits
3. **Use Firestore Emulator** for offline development
4. **Enable Billing** for higher quotas (free tier has limits)
5. **Set up Analytics** to track user engagement

---

Good luck! 🎮✨
