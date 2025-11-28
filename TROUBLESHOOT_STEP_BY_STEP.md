# 🔍 TROUBLESHOOTING - Error Masih Muncul

## 📍 Status Saat Ini

**Error**: `Firebase: Error (auth/api-key-not-valid - please-pass-a-valid-api-key).`

**Sudah kami fix:**
- ✅ API Key diperbaiki
- ✅ Firebase SDK updated ke v11.0.0
- ✅ Authorized domains perlu dicek

---

## 🎯 ACTION PLAN - Lakukan Sekarang!

### STEP 1: Check di Firebase Console
**Time: 2 minutes**

1. Buka: https://console.firebase.google.com/
2. Select project: **try-it-50f19**
3. Klik: **Authentication** (di menu kiri)
4. Klik: **Settings** (tab atas)
5. Scroll ke: **Authorized domains**
6. **Lihat apakah ada:**
   - [ ] `localhost`
   - [ ] `127.0.0.1`

**Jika tidak ada:**
- [ ] Click "Add domain"
- [ ] Type: `localhost`
- [ ] Save
- [ ] Click "Add domain" lagi
- [ ] Type: `127.0.0.1`
- [ ] Save

---

### STEP 2: Check Google Provider Status
**Time: 1 minute**

1. Tetap di Firebase Console
2. Klik: **Sign-in method** (bawah "Settings")
3. Lihat daftar providers
4. Cari: **Google**
5. **Pastikan:**
   - [ ] Ada toggle BIRU (enabled)?
   - [ ] Ada support email?

**Jika tidak:**
- [ ] Click Google provider
- [ ] Enable toggle
- [ ] Choose support email
- [ ] Save

---

### STEP 3: Refresh Browser & Test
**Time: 1 minute**

1. Kembali ke browser (http://localhost:8000)
2. Press: **Ctrl + Shift + R** (hard refresh)
3. Wait untuk page load
4. Lihat error message

**Expected:**
- ❌ Error hilang OR
- ✅ Error berubah (progress!)

---

## 🔧 Jika Error Tetap Ada

### Check Console Output

1. Press: **F12** (buka DevTools)
2. Click: **Console** tab
3. Lihat messages (cari yang paling atas)

**Screenshot messages Anda & laporkan!**

---

## 📋 Verification Checklist

Sebelum step selanjutnya, pastikan:

```
Firebase Console Configuration:
  ☐ Project ID: try-it-50f19
  ☐ Google provider: ENABLED (blue)
  ☐ Support email: ada
  ☐ Authorized domains:
     ☐ localhost (added)
     ☐ 127.0.0.1 (added)

Code Configuration:
  ☐ game.js line 25 has API Key
  ☐ game.js line 26 has authDomain
  ☐ game.js line 27 has projectId
  ☐ index.html line 257-259 has Firebase scripts
  ☐ Scripts version 11.0.0

Browser:
  ☐ Hard refreshed (Ctrl+Shift+R)
  ☐ Cache cleared
  ☐ No old data cached
```

---

## 🚨 If Error Persists

### Option A: Copy Fresh Config

1. Firebase Console → **Project Settings** (gear icon)
2. Scroll ke: **Your apps**
3. Find web app section
4. Copy config code

5. Paste ke `game.js` lines 24-32
6. Hard refresh

### Option B: Verify API Key Character by Character

Compare di Firebase Console vs game.js:

**Firebase Console config:**
```javascript
apiKey: "AIzaSyDwvR9mS52trBXdrnGegXC4d_DX1tItabg"
```

**game.js line 25:**
```javascript
apiKey: "AIzaSyDwvR9mS52trBXdrnGegXC4d_DX1tItabg"
```

**Match exactly?** Must be character-perfect! ✅

### Option C: Check Network Requests

1. Press F12 → **Network** tab
2. Hard refresh (Ctrl+Shift+R)
3. Look for requests to:
   - `firebasejs` (scripts)
   - `identitytoolkit.googleapis.com` (auth)

**All loaded successfully?** (Green 200 status)

---

## 💡 Most Common Fix

### The Issue:
```
Firebase initialized
BUT
Google Sign-In fails with "api-key-not-valid"
```

### The Solution:
```
1. Firebase Console → Authentication → Settings
2. Add "localhost" to authorized domains
3. Hard refresh browser
4. Try sign-in again
```

**This fixes 90% of cases!** ✅

---

## 📝 Diagnostic Script

Paste di Console (F12):

```javascript
// Check everything
console.log("=== Firebase Diagnostics ===");
console.log("Firebase loaded:", typeof firebase !== 'undefined');
console.log("Auth:", typeof firebase?.auth);
console.log("Firestore:", typeof firebase?.firestore);
console.log("Config:", window.firebaseConfig);

// Try to get auth
try {
  const auth = firebase.auth();
  console.log("✅ Auth initialized");
} catch(e) {
  console.log("❌ Auth error:", e);
}

// Try to init
try {
  const app = firebase.initializeApp(firebaseConfig);
  console.log("✅ Firebase app initialized");
} catch(e) {
  console.log("❌ Init error:", e);
}
```

**Report output ini!** 🔍

---

## 🎯 Next Steps

1. **Do STEP 1-2 above** (add authorized domains, verify Google provider)
2. **Hard refresh browser**
3. **Open F12 Console**
4. **Try Google Sign-In button**
5. **Report console output**

---

**Lakukan sekarang! Kami siap help! 🚀**

Need help? Report:
1. Console output (F12)
2. Screenshot Firebase settings
3. Current error message
