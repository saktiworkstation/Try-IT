# 🚀 Quick Start - SCRIPT TAG VERSION

## ✅ Sudah Selesai!

Saya sudah update game untuk menggunakan **Script Tag** (CDN) bukan NPM!

---

## 📝 Apa yang Berubah?

### Sebelumnya (Module/NPM):
```javascript
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
```

### Sekarang (Script Tag/CDN):
```html
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore-compat.js"></script>
```

---

## ✨ Keuntungan Script Tag

✅ **Lebih mudah** - Tidak perlu build/bundle  
✅ **Deploy langsung** - Upload HTML, CSS, JS ke server  
✅ **Instant testing** - Langsung buka di browser  
✅ **No dependencies** - Tidak perlu npm install  

---

## 🎮 Testing Lokal

### Sudah Running di:
```
http://localhost:8000
```

### Cara test:
1. Buka browser → http://localhost:8000
2. Klik tombol **"Sign in with Google"**
3. Login dengan akun Google
4. Mainkan game!
5. Check **Firestore** di Firebase Console untuk verify data save

---

## 📁 File yang Sudah Update

✅ **index.html** - Tambah Firebase scripts
✅ **game.js** - Ganti ke Firebase compat SDK
✅ **style.css** - Tetap sama (CSS tidak perlu diubah)

---

## 🔧 Firebase Config

Sudah ada di `game.js` (line 7-13):

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDvvR9mS52trBXdrnGe9XC4d_DXItTLabg",
    authDomain: "try-it-50f19.firebaseapp.com",
    projectId: "try-it-50f19",
    storageBucket: "try-it-50f19.appspot.com",
    messagingSenderId: "5831279440",
    appId: "1:5831279440:web:048b626df1d2e93e7c537d",
};
```

---

## ✅ Next Steps

1. **Test di browser**: http://localhost:8000
2. **Sign in** dengan Google
3. **Play** dan lihat data save di Firestore
4. **Enable rules** di Firebase (lihat bawah)
5. **Deploy** ke Firebase Hosting / Vercel

---

## 🔐 Firestore Security Rules

Di Firebase Console → Firestore → Rules, pakai:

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

Click **Publish**.

---

## 🚀 Deploy ke Firebase Hosting

```bash
# Install Firebase CLI (jika belum)
npm install -g firebase-tools

# Login
firebase login

# Initialize project
firebase init hosting

# Deploy
firebase deploy
```

URL akan jadi: `https://try-it-50f19.web.app`

---

## 🎯 Checklist

- [x] Firebase config ditambah ke game.js
- [x] Script tags ditambah ke index.html
- [x] Game.js updated untuk compat SDK
- [ ] Test di http://localhost:8000
- [ ] Sign in dengan Google
- [ ] Play game & check Firestore
- [ ] Add Firestore rules
- [ ] Deploy ke Firebase Hosting

---

## 💡 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Firebase is not defined" | Pastikan script tags loaded sebelum game.js |
| "Auth error" | Check Google sign-in enabled di Firebase |
| "Firestore error" | Update security rules |
| "CORS error" | Add localhost ke authorized domains |

---

## 📞 Quick Tips

- **Local port**: 8000 (bisa ubah di command)
- **Console logs**: Buka DevTools (F12) untuk debug
- **Firestore console**: Firebase → Firestore Database → lihat collection "players"
- **Clear cache**: Ctrl+Shift+Delete jika ada issue

---

**Siap mainkan! 🎮✨**

Buka http://localhost:8000 sekarang juga!
