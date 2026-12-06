# Firebase Realtime Database Setup (Phase 2 Live Scoring)

Duffs on the Bluffs uses **Firebase Realtime Database (Spark free tier — $0/month)** to sync scores, Bluffs Wire alerts, and Tee-Time signups across every foursome's phone in real time.

## 1. Create a Free Firebase Project (~2 minutes)
1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and click **Create a project**.
2. Name it something like `duffs-on-the-bluffs` (you can disable Google Analytics).
3. In the left sidebar, click **Build → Realtime Database → Create Database**.
4. Choose **United States (`us-central1`)** and start in **Test mode** (we'll tighten rules in Step 3).
5. Copy the **Database URL** shown at the top of the Data tab (e.g., `https://duffs-on-the-bluffs-default-rtdb.firebaseio.com`).

## 2. Register a Web App & Copy Config
1. Click the **gear icon → Project settings → Your apps → `</>` (Web)**.
2. Give it a nickname (`duffs-web`) and click **Register app** (no Hosting needed).
3. Copy the `firebaseConfig` object.

You have **two ways** to connect:
- **Instant Browser Test (no commit needed):** Open `site/play.html`, click the **`Local Preview`** pill in the top hero, paste your `firebaseConfig` snippet into the Quick Paste box, and click **Save & Connect Live**.
- **Permanent Site Config (for all players):** Paste the values into `site/data/firebase-config.js` and flip `enabled: true`:

```js
window.DUFFS_LIVE_CONFIG = {
  enabled: true,
  eventId: 'duffs2027-test', // Switch to 'duffs2027' right before tournament weekend!
  editPin: '',               // Optional 4-digit PIN (e.g., '2027') to guard against spectator edits
  firebase: {
    apiKey: 'AIzaSy...',
    authDomain: 'duffs-on-the-bluffs.firebaseapp.com',
    databaseURL: 'https://duffs-on-the-bluffs-default-rtdb.firebaseio.com',
    projectId: 'duffs-on-the-bluffs',
    storageBucket: 'duffs-on-the-bluffs.firebasestorage.app',
    messagingSenderId: '...',
    appId: '...'
  }
};
```

## 3. Recommended Security Rules (Realtime Database → Rules tab)
Paste these rules so only valid golf scores (strokes 1–20), wire messages, and tee-time slots can be written under `events/`:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "events": {
      "$eventId": {
        ".read": true,
        ".write": true,
        "scores": {
          "$courseId": {
            ".validate": "$courseId === 'redwing' || $courseId === 'lowlands' || $courseId === 'highlands'",
            "$playerKey": {
              "name": { ".validate": "newData.isString() && newData.val().length <= 60" },
              "holes": {
                "$holeKey": {
                  ".validate": "$holeKey.matches(/^h([1-9]|1[0-8])$/)",
                  "strokes": { ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 20" },
                  "putts": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 10" },
                  "lost": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 10" }
                }
              }
            }
          }
        },
        "wire": {
          "$msgId": {
            "text": { ".validate": "newData.isString() && newData.val().length <= 240" }
          }
        }
      }
    }
  }
}
```

## 4. Testing Multi-Device Sync
1. Open `play.html` in **two browser windows** (or your laptop + phone once hosted) using the same `databaseURL` and `eventId`.
2. In Window A, go to **Tee Times** → claim a spot from the live 2027 Field → watch it appear instantly in Window B.
3. Click **Score This Group →** in Window A, enter a Birdie or 10+ on Hole 1, and tap **Save Hole & Next →** → watch the Leaderboard update live and the **Bluffs Wire** toast + chime fire in Window B!
4. Before May 23, 2027, simply switch `eventId` from `'duffs2027-test'` to `'duffs2027'` for a clean, fresh tournament room.
