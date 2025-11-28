# 🔧 FIREBASE ERROR DEBUG GUIDE

## 🔴 Error: "Firebase: Error (auth/api-key-not-valid)"

### 🎯 Kemungkinan Penyebab:

1. **API Key masih salah** (typo)
2. **Firebase SDK version tidak compatible**
3. **Authorized domains tidak include localhost**
4. **Browser cache masih simpan config lama**
5. **Google Sign-In tidak enable di Firebase**

---

## ✅ Cara Debug Step-by-Step

### Step 1: Check Browser Console
```
Press F12 → Console tab
Cari pesan dari Firebase:
  - ✅ "✅ Firebase initialized successfully!"
  - ❌ "❌ Firebase SDK not loaded"
  - ❌ Pesan error lainnya
```

### Step 2: Verify Config di game.js
Buka `game.js` line 25-31 dan pastikan:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDwvR9mS52trBXdrnGegXC4d_DX1tItabg",  ← Benar?
    authDomain: "try-it-50f19.firebaseapp.com",          ← Benar?
    projectId: "try-it-50f19",                            ← Benar?
    storageBucket: "try-it-50f19.firebasestorage.app",    ← Benar?
    messagingSenderId: "58312794440",                     ← Benar?
    appId: "1:58312794440:web:048b626df1d2e93e7c537d",   ← Benar?
    measurementId: "G-3BZD13D7WL"                         ← Benar?
};
```

### Step 3: Verify Firebase Scripts Loaded
Di Console, ketik:
```javascript
console.log(firebase);  // Lihat apakah ada object
console.log(firebase.auth);
console.log(firebase.firestore);
```

Harus tidak undefined! ✅

### Step 4: Clear Cache & Reload
```
Ctrl + Shift + R  (Hard refresh)
```

### Step 5: Check Authorized Domains
```
Firebase Console → Build → Authentication → Settings
↓
Scroll ke "Authorized domains"
↓
Pastikan ada:
  ✅ localhost
  ✅ 127.0.0.1
  ✅ try-it-50f19.web.app (jika sudah deploy)
```

### Step 6: Check Google Sign-In Provider
```
Firebase Console → Build → Authentication → Sign-in method
↓
Pastikan "Google" ada dan status ENABLED ✅
```

---

## 🔍 Diagnostic Checklist

```
Firebase SDK Loading:
  ☐ index.html punya 3 script tags? (lines 257-259)
  ☐ Version di index.html = 11.0.0? (sudah update)
  ☐ Game.js ter-load? (DevTools Network tab)

Config Valid:
  ☐ API Key benar? (copas dari Firebase Console)
  ☐ Project ID benar?
  ☐ Auth domain benar?
  ☐ Storage bucket benar?

Firebase Console:
  ☐ Google Sign-In enabled?
  ☐ Localhost di authorized domains?
  ☐ Firestore Database exist?
  ☐ Firestore Rules published?

Browser:
  ☐ Console lihat "Firebase initialized"?
  ☐ Tidak ada error merah?
  ☐ Cache di-clear? (Ctrl+Shift+R)
```

---

## 🔨 Solusi Cepat

### Jika masih error, coba ini:

**1. Nuclear option - Clear everything:**
```
1. Close browser completely
2. Clear browser cache (Settings → Privacy)
3. Clear cookies
4. Reopen browser
5. Go to http://localhost:8000
```

**2. Force reload:**
```
F12 → Network tab → Disable cache (checkbox)
→ Refresh page
→ Try sign in
```

**3. Check di Firebase Console:**
```
https://console.firebase.google.com/
→ try-it-50f19
→ See if project looks correct
→ Try other config (copy fresh from Console)
```

---

## 📝 Debugging Steps untuk Error Spesifik

### Error: "auth/api-key-not-valid"
```
Penyebab: API Key salah
Solusi:
  1. Firebase Console → Project Settings
  2. Copy ulang API Key
  3. Paste ke game.js line 25
  4. Hard refresh browser (Ctrl+Shift+R)
  5. Try again
```

### Error: "auth/operation-not-allowed"
```
Penyebab: Google Sign-In tidak enable
Solusi:
  1. Firebase Console → Authentication
  2. Click "Google" provider
  3. Enable it
  4. Set support email
  5. Save
  6. Wait 30 seconds
  7. Try again
```

### Error: "auth/unauthorized-domain"
```
Penyebab: localhost tidak di authorized domains
Solusi:
  1. Firebase Console → Authentication → Settings
  2. Scroll ke "Authorized domains"
  3. Add "localhost"
  4. Save
  5. Try again
```

### Error: "Firebase SDK not loaded"
```
Penyebab: Script tags tidak ter-load
Solusi:
  1. Check index.html lines 257-259
  2. Verify URLs correct (11.0.0)
  3. Network tab (F12) - lihat jika scripts loaded
  4. Hard refresh
```

---

## 🎯 Next Action

### Langkah-langkah sekarang:

1. **Buka DevTools** (F12)
2. **Go to Console tab**
3. **Hard refresh** (Ctrl+Shift+R)
4. **Lihat console output**

### Report yang Anda lihat:
- Apa pesan di console?
- Ada error merah?
- "Firebase initialized" ada?

Kirim screenshot console output, kami bisa debug lebih lanjut! 🔍

---

## 📞 Common Issues Summary

| Error | Solusi |
|-------|--------|
| api-key-not-valid | Copy API Key baru dari Firebase |
| operation-not-allowed | Enable Google provider |
| unauthorized-domain | Add localhost di authorized domains |
| SDK not loaded | Check script tags di index.html |
| undefined firebase | Hard refresh browser |

---

**Mari debug bersama! Lapor console output Anda! 🔍**
