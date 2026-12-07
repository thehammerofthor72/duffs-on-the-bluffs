// Live Multi-Phone Sync Configuration (Firebase Realtime Database)
// Shared by Banquet Potluck signup and Phase 2 Live Scoring
window.DUFFS_LIVE_CONFIG = {
  enabled: true,
  eventId: 'duffs2027-test',
  potluckEventId: 'duffs2027',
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
