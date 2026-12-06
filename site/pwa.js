(() => {
  'use strict';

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

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const ua = navigator.userAgent || '';
  const isIOS = (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;
  const isMacSafari = !isIOS && /^((?!chrome|android|edg).)*safari/i.test(ua);

  let deferredPrompt = null;
  let installed = isStandalone;

  function notifyChange() {
    window.dispatchEvent(new CustomEvent('duffs:pwa-state'));
  }

  async function triggerInstall() {
    if (installed) return { outcome: 'installed' };
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        installed = true;
        const btn = document.getElementById('pwa-install-btn');
        if (btn) btn.hidden = true;
      }
      notifyChange();
      return { outcome };
    }
    if (isIOS) return { outcome: 'manual', platform: 'ios' };
    if (isMacSafari) return { outcome: 'manual', platform: 'mac-safari' };
    return { outcome: 'manual', platform: isSecureContext ? 'browser' : 'local' };
  }

  window.DUFFS_PWA = {
    get isStandalone() { return installed; },
    get isIOS() { return isIOS; },
    get isSecureContext() { return isSecureContext; },
    canPrompt() { return Boolean(deferredPrompt) && !installed; },
    install: triggerInstall
  };

  if (isStandalone) return;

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
    if (btn) {
      btn.hidden = false;
      btn.onclick = () => triggerInstall();
    }
    notifyChange();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.hidden = true;
    notifyChange();
  });

  // On iOS Safari, show the footer Install App button with quick "Add to Home Screen" instructions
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
