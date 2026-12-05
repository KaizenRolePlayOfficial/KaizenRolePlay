/* Kaizen SA-MP status: primary and mirror API fallback. */
(() => {
  'use strict';
  const host = '5.42.217.107', port = '6313';
  const endpoints = [
    `https://samp-api.tk/server/${host}:${port}`,
    `https://samp-api.ct8.pl/server/${host}:${port}`
  ];
  const countEls = [...document.querySelectorAll('[data-online-count]')];
  const dots = [...document.querySelectorAll('.kaizen-online-dot')];
  if (!countEls.length) return;

  const setStatus = (text, state='unknown') => {
    countEls.forEach(el => { el.textContent = text; });
    dots.forEach(dot => {
      dot.classList.remove('is-online','is-offline');
      if (state === 'online') dot.classList.add('is-online');
      if (state === 'offline') dot.classList.add('is-offline');
    });
  };

  async function request(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function update() {
    for (const endpoint of endpoints) {
      try {
        const data = await request(endpoint);
        if (data.online === false) {
          setStatus('سرور آفلاین', 'offline');
          return;
        }
        const players = Number(data.players ?? data.onlinePlayers ?? data.pc);
        const maximum = Number(data.maxplayers ?? data.maxPlayers ?? data.pm);
        if (data.online === true || Number.isFinite(players)) {
          if (!Number.isFinite(players) || players < 0) throw new Error('Invalid players');
          setStatus(
            Number.isFinite(maximum) && maximum > 0 ? `${players} / ${maximum}` : String(players),
            'online'
          );
          return;
        }
        throw new Error('Unknown response format');
      } catch (err) {
        console.warn('Kaizen status endpoint failed:', endpoint, err);
      }
    }
    setStatus('وضعیت موقتاً در دسترس نیست', 'unknown');
  }

  update();
  window.setInterval(update, 120000);
})();
