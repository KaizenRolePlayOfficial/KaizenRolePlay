/* Kaizen RolePlay SA-MP live status. Public query API refreshes its cache roughly every 2 minutes. */
(() => {
  const host = '5.42.217.107';
  const port = '6313';
  const endpoint = `https://samp-api.tk/server/${host}:${port}`;
  const countEls = [...document.querySelectorAll('[data-online-count]')];
  const dots = [...document.querySelectorAll('.kaizen-online-dot')];
  if (!countEls.length) return;

  const setStatus = (text, state = 'unknown') => {
    countEls.forEach(el => { el.textContent = text; });
    dots.forEach(dot => { dot.classList.remove('is-online', 'is-offline'); if (state === 'online') dot.classList.add('is-online'); if (state === 'offline') dot.classList.add('is-offline'); });
  };

  async function updateStatus() {
    try {
      const response = await fetch(endpoint, { cache: 'no-store', headers: { 'Accept': 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.online === true) {
        const online = Number(data.players);
        const maximum = Number(data.maxplayers);
        if (!Number.isFinite(online)) throw new Error('Invalid player count');
        setStatus(Number.isFinite(maximum) && maximum > 0 ? `${online} / ${maximum}` : `${online}`, 'online');
      } else if (data.online === false) {
        setStatus('سرور آفلاین', 'offline');
      } else {
        throw new Error('Unknown server response');
      }
    } catch (error) {
      setStatus('وضعیت نامشخص', 'unknown');
      console.warn('Kaizen server status could not be loaded:', error);
    }
  }

  updateStatus();
  window.setInterval(updateStatus, 120000);
})();
