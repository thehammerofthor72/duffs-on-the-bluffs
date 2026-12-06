// Phase 2 Live Multi-Phone Sync Configuration (Firebase Realtime Database)
// 1. Create a free Firebase project at https://console.firebase.google.com/
// 2. Enable Realtime Database (Start in test mode or use the rules in FIREBASE_SETUP.md)
// 3. Register a Web App in Project Settings and paste your config object below
// 4. Flip enabled: true to activate live multi-device sync across all phones!
window.DUFFS_LIVE_CONFIG = {
  enabled: true,
  eventId: 'duffs2027-test',
  // Optional 4-digit PIN to prevent stray edits by public spectators (leave '' for open testing)
  editPin: '',
  firebase: {
    apiKey: 'AIzaSyAxZt1SB9NvO3A31tQrCvydKPhTU8WjTGg',
    authDomain: 'duffs-scoring.firebaseapp.com',
    databaseURL: 'https://duffs-scoring-default-rtdb.firebaseio.com',
    projectId: 'duffs-scoring',
    storageBucket: 'duffs-scoring.firebasestorage.app',
    messagingSenderId: '275277302859',
    appId: '1:275277302859:web:9790c6f9d181566e9e51ce'
  }
};
