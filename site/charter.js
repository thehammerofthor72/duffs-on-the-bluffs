(() => {
  // ---------- 1. Days-to-Tee-Off Countdown ----------
  function initCountdown() {
    const el = document.getElementById('hero-countdown');
    if (!el) return;

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const todayUtc = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day));
    const startUtc = Date.UTC(2027, 4, 23); // May 23, 2027
    const endUtc = Date.UTC(2027, 4, 24);   // May 24, 2027

    const daysUntil = Math.round((startUtc - todayUtc) / 86400000);

    if (daysUntil > 1) {
      el.textContent = `${daysUntil} days to tee-off`;
      el.hidden = false;
    } else if (daysUntil === 1) {
      el.textContent = '1 day to tee-off!';
      el.hidden = false;
    } else if (todayUtc <= endUtc) {
      el.textContent = 'Tournament Weekend!';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  // ---------- 2. Interactive Packing Checklist (saved on device) ----------
  function initPackingChecklist() {
    const list = document.getElementById('packing-list');
    const meta = document.getElementById('packing-meta');
    if (!list) return;

    const STORAGE_KEY = 'duffs-packing-2027-v1';
    const items = Array.from(list.querySelectorAll('li'));
    if (!items.length) return;

    let checkedSet = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) checkedSet = new Set(saved);
    } catch (_) {
      checkedSet = new Set();
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(checkedSet)));
      } catch (_) {}
    }

    function updateProgress() {
      if (!meta) return;
      const done = checkedSet.size;
      const total = items.length;
      const statusText = done === total
        ? `${done} / ${total} packed — ready to roll!`
        : `${done} / ${total} packed`;
      const resetHtml = done > 0
        ? '<button type="button" class="packing-reset" id="packing-reset">Reset</button>'
        : '';
      meta.innerHTML = `<span class="packing-progress${done === total ? ' is-done' : ''}">${statusText}</span>${resetHtml}`;

      const resetBtn = document.getElementById('packing-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          checkedSet.clear();
          save();
          list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = false;
            cb.closest('li').classList.remove('is-checked');
          });
          updateProgress();
        });
      }
    }

    list.classList.add('is-interactive');

    items.forEach((li, idx) => {
      const labelText = li.textContent.trim();
      const id = `pack-item-${idx}`;
      const isChecked = checkedSet.has(labelText);

      li.textContent = '';
      if (isChecked) li.classList.add('is-checked');

      const label = document.createElement('label');
      label.className = 'pack-check';
      label.htmlFor = id;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = id;
      cb.checked = isChecked;

      const span = document.createElement('span');
      span.textContent = labelText;

      cb.addEventListener('change', () => {
        if (cb.checked) {
          checkedSet.add(labelText);
          li.classList.add('is-checked');
        } else {
          checkedSet.delete(labelText);
          li.classList.remove('is-checked');
        }
        save();
        updateProgress();
      });

      label.appendChild(cb);
      label.appendChild(span);
      li.appendChild(label);
    });

    updateProgress();
  }

  // ---------- 3. Lightweight Inline YouTube Course Tour Embeds ----------
  function initCourseTourEmbeds() {
    const canEmbed = window.location.protocol === 'https:' || window.location.protocol === 'http:';
    if (!canEmbed) return; // On local file:// preview, let click open YouTube directly to avoid Error 153

    document.querySelectorAll('.yt-embed[data-yt-id]').forEach((box) => {
      const facade = box.querySelector('.yt-facade');
      const id = box.dataset.ytId;
      const title = box.dataset.ytTitle || 'Course Tour video';
      if (!facade || !id) return;

      facade.addEventListener('click', (e) => {
        e.preventDefault();
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        box.innerHTML = '';
        box.appendChild(iframe);
      });
    });
  }

  initCountdown();
  initPackingChecklist();
  initCourseTourEmbeds();
})();
