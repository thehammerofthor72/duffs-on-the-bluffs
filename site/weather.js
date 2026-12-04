(() => {
  const LAT = 44.556;
  const LON = -92.568;
  const TIMEZONE = 'America/Chicago';
  const FORECAST_WINDOW_DAYS = 15; // Open-Meteo forecast_days=16 covers today (0) through +15 days
  const NWS_URL = `https://forecast.weather.gov/MapClick.php?lat=${LAT}&lon=${LON}`;

  const WMO_CONDITIONS = {
    0: { label: 'Clear sky', icon: 'sun' },
    1: { label: 'Mostly clear', icon: 'partly' },
    2: { label: 'Partly cloudy', icon: 'partly' },
    3: { label: 'Overcast', icon: 'cloud' },
    45: { label: 'Fog', icon: 'fog' },
    48: { label: 'Rime fog', icon: 'fog' },
    51: { label: 'Light drizzle', icon: 'rain' },
    53: { label: 'Drizzle', icon: 'rain' },
    55: { label: 'Heavy drizzle', icon: 'rain' },
    56: { label: 'Freezing drizzle', icon: 'rain' },
    57: { label: 'Freezing drizzle', icon: 'rain' },
    61: { label: 'Light rain', icon: 'rain' },
    63: { label: 'Rain', icon: 'rain' },
    65: { label: 'Heavy rain', icon: 'rain' },
    66: { label: 'Freezing rain', icon: 'rain' },
    67: { label: 'Heavy freezing rain', icon: 'rain' },
    71: { label: 'Light snow', icon: 'snow' },
    73: { label: 'Snow', icon: 'snow' },
    75: { label: 'Heavy snow', icon: 'snow' },
    77: { label: 'Snow grains', icon: 'snow' },
    80: { label: 'Light showers', icon: 'rain' },
    81: { label: 'Showers', icon: 'rain' },
    82: { label: 'Heavy showers', icon: 'rain' },
    85: { label: 'Snow showers', icon: 'snow' },
    86: { label: 'Heavy snow showers', icon: 'snow' },
    95: { label: 'Thunderstorms', icon: 'storm' },
    96: { label: 'Storms with hail', icon: 'storm' },
    99: { label: 'Severe storms', icon: 'storm' }
  };

  const ICONS = {
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/></g></svg>',
    partly: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.5" fill="var(--accent)"/><g stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round"><line x1="9" y1="2.5" x2="9" y2="3.8"/><line x1="3" y1="8.5" x2="4.3" y2="8.5"/><line x1="4.8" y1="4.3" x2="5.7" y2="5.2"/><line x1="13.2" y1="4.3" x2="12.3" y2="5.2"/></g><path d="M8 19h9.5a3.5 3.5 0 0 0 .4-7 4.8 4.8 0 0 0-9.1-1.3A3.4 3.4 0 0 0 8 19Z" fill="currentColor"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5h10.5a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.5-1.5A3.8 3.8 0 0 0 7 18.5Z" fill="currentColor"/></svg>',
    fog: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14h10.5a3.5 3.5 0 0 0 .4-7 4.8 4.8 0 0 0-9.2-1.3A3.3 3.3 0 0 0 7 14Z" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="17.5" x2="20" y2="17.5"/><line x1="6.5" y1="21" x2="17.5" y2="21"/></g></svg>',
    rain: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5h10.5a3.5 3.5 0 0 0 .4-7 4.8 4.8 0 0 0-9.2-1.3A3.3 3.3 0 0 0 7 14.5Z" fill="currentColor"/><g stroke="var(--accent)" stroke-width="2" stroke-linecap="round"><line x1="8.5" y1="17.5" x2="7.5" y2="21"/><line x1="12.5" y1="17.5" x2="11.5" y2="21"/><line x1="16.5" y1="17.5" x2="15.5" y2="21"/></g></svg>',
    snow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5h10.5a3.5 3.5 0 0 0 .4-7 4.8 4.8 0 0 0-9.2-1.3A3.3 3.3 0 0 0 7 14.5Z" fill="currentColor"/><g fill="var(--accent)"><circle cx="8.5" cy="18.5" r="1.3"/><circle cx="12.5" cy="20" r="1.3"/><circle cx="16.5" cy="18.5" r="1.3"/></g></svg>',
    storm: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14h10.5a3.5 3.5 0 0 0 .4-7 4.8 4.8 0 0 0-9.2-1.3A3.3 3.3 0 0 0 7 14Z" fill="currentColor"/><path d="M13 14.5l-3 4.5h2.5l-1 4 4-5.5h-2.5l1-3Z" fill="var(--accent)"/></svg>'
  };

  function getTodayInCentral() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  }

  function parseYMD(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function diffDays(fromYmd, toYmd) {
    return Math.round((parseYMD(toYmd) - parseYMD(fromYmd)) / 86400000);
  }

  function addDays(ymd, delta) {
    const dt = new Date(parseYMD(ymd) + delta * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatShortDate(ymd) {
    const dt = new Date(parseYMD(ymd));
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(dt);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function renderCompact(slot, text) {
    slot.classList.remove('is-live');
    slot.innerHTML = `<strong>Forecast</strong><span class="weather-compact">${escapeHtml(text)}</span>`;
  }

  function renderWidget(slot, data) {
    const cond = WMO_CONDITIONS[data.code] || { label: 'Forecast', icon: 'partly' };
    const iconSvg = ICONS[cond.icon] || ICONS.partly;
    const high = Math.round(data.high);
    const low = Math.round(data.low);
    const wind = Math.round(data.wind);
    const badgeHtml = data.badge
      ? `<span class="weather-badge">${escapeHtml(data.badge)}</span>`
      : '';

    slot.classList.add('is-live');
    slot.innerHTML = `
      <div class="weather-head">
        <strong>${escapeHtml(data.heading || 'Forecast')}</strong>
        <div class="weather-head-meta">
          ${badgeHtml}
          <a class="weather-link" href="${NWS_URL}" target="_blank" rel="noopener">NWS Details</a>
        </div>
      </div>
      <div class="weather-card">
        <div class="weather-summary">
          <span class="weather-icon weather-icon-${cond.icon}">${iconSvg}</span>
          <span class="weather-condition">${escapeHtml(cond.label)}</span>
          <span class="weather-place">${escapeHtml(data.sublabel || 'Red Wing, MN')}</span>
        </div>
        <dl class="weather-metrics">
          <div><dt>High / Low</dt><dd>${high}&deg; / ${low}&deg;F</dd></div>
          <div><dt>${escapeHtml(data.precipLabel)}</dt><dd>${escapeHtml(data.precipValue)}</dd></div>
          <div><dt>Wind</dt><dd>${wind} mph</dd></div>
        </dl>
      </div>
    `;
  }

  async function fetchForecast() {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=${encodeURIComponent(TIMEZONE)}&forecast_days=16`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Forecast HTTP ${res.status}`);
    return res.json();
  }

  async function fetchArchive(startDate, endDate) {
    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${LAT}&longitude=${LON}&start_date=${startDate}&end_date=${endDate}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=${encodeURIComponent(TIMEZONE)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Archive HTTP ${res.status}`);
    return res.json();
  }

  async function initWeather() {
    const slots = Array.from(document.querySelectorAll('[data-weather-date]'));
    if (!slots.length) return;

    const params = new URLSearchParams(window.location.search);
    const previewMode = params.get('preview-weather') === '1';
    const today = getTodayInCentral();

    const liveSlots = [];
    const pastSlots = [];

    slots.forEach((slot, idx) => {
      const eventDate = slot.dataset.weatherDate;
      const typical = slot.dataset.weatherTypical || 'Typical late May: ~71° / 50°F';
      const daysUntil = diffDays(today, eventDate);

      if (previewMode) {
        liveSlots.push({ slot, eventDate, previewIndex: Math.min(idx + 1, 15) });
      } else if (daysUntil > FORECAST_WINDOW_DAYS) {
        const unlockDate = formatShortDate(addDays(eventDate, -FORECAST_WINDOW_DAYS));
        renderCompact(slot, `${typical} · Live forecast opens ${unlockDate}`);
      } else if (daysUntil >= 0) {
        liveSlots.push({ slot, eventDate, previewIndex: null });
      } else {
        pastSlots.push({ slot, eventDate });
      }
    });

    if (liveSlots.length) {
      try {
        const payload = await fetchForecast();
        const daily = payload.daily;
        liveSlots.forEach(({ slot, eventDate, previewIndex }) => {
          const i = previewIndex !== null ? previewIndex : daily.time.indexOf(eventDate);
          if (i < 0 || i >= daily.time.length) return;
          const rainPct = daily.precipitation_probability_max[i];
          const displayDate = formatShortDate(daily.time[i]);
          renderWidget(slot, {
            heading: 'Forecast',
            badge: previewIndex !== null ? `Preview · ${displayDate}` : null,
            sublabel: previewIndex !== null ? 'Red Wing (sample)' : `${displayDate} · Red Wing`,
            code: daily.weather_code[i],
            high: daily.temperature_2m_max[i],
            low: daily.temperature_2m_min[i],
            precipLabel: 'Rain',
            precipValue: rainPct != null ? `${Math.round(rainPct)}%` : '—',
            wind: daily.wind_speed_10m_max[i]
          });
        });
      } catch (err) {
        console.warn('Weather forecast unavailable:', err);
      }
    }

    if (pastSlots.length) {
      try {
        const dates = pastSlots.map((s) => s.eventDate).sort();
        const payload = await fetchArchive(dates[0], dates[dates.length - 1]);
        const daily = payload.daily;
        pastSlots.forEach(({ slot, eventDate }) => {
          const i = daily && daily.time ? daily.time.indexOf(eventDate) : -1;
          if (i < 0 || daily.temperature_2m_max[i] == null) {
            renderCompact(slot, 'Event completed · Red Wing, MN');
            return;
          }
          const rainIn = daily.precipitation_sum[i];
          renderWidget(slot, {
            heading: 'Weather',
            badge: 'Recorded',
            sublabel: `${formatShortDate(eventDate)} · Red Wing`,
            code: daily.weather_code[i],
            high: daily.temperature_2m_max[i],
            low: daily.temperature_2m_min[i],
            precipLabel: 'Precip',
            precipValue: rainIn != null ? `${rainIn.toFixed(2)}"` : '0.00"',
            wind: daily.wind_speed_10m_max[i]
          });
        });
      } catch (err) {
        pastSlots.forEach(({ slot }) => {
          renderCompact(slot, 'Event completed · Red Wing, MN');
        });
      }
    }
  }

  initWeather();
})();
