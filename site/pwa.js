(() => {
  const isSecureContext =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if ('serviceWorker' in navigator && isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    });
  }

  // Subtle footer "Install App" button (only shown when not already running as an installed app)
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) return;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  let deferredPrompt = null;

  function ensureInstallButton() {
    let btn = document.getElementById('pwa-install-btn');
    if (btn) return btn;
    const footerLinks = document.querySelector('.site-footer .footer-links');
    if (!footerLinks) return null;

    btn = document.createElement('button');
    btn.id = 'pwa-install-btn';
    btn.type = 'button';
    btn.className = 'pwa-install-btn';
    btn.textContent = 'Install App';
    footerLinks.insertBefore(btn, footerLinks.firstChild);
    return btn;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = ensureInstallButton();
    if (!btn) return;
    btn.hidden = false;
    btn.onclick = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') btn.hidden = true;
      deferredPrompt = null;
    };
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.hidden = true;
    deferredPrompt = null;
  });

  // On iOS Safari, show the same subtle footer button with quick "Add to Home Screen" instructions
  if (isIOS && isSecureContext) {
    const btn = ensureInstallButton();
    if (btn) {
      btn.onclick = () => {
        let tip = document.getElementById('pwa-ios-tip');
        if (tip) {
          tip.hidden = !tip.hidden;
          return;
        }
        const footer = document.querySelector('.site-footer .container');
        if (!footer) return;
        tip = document.createElement('p');
        tip.id = 'pwa-ios-tip';
        tip.className = 'pwa-ios-tip';
        tip.textContent = 'To install on iPhone/iPad: tap the Share icon in Safari, then choose "Add to Home Screen."';
        footer.appendChild(tip);
      };
    }
  }
})();
