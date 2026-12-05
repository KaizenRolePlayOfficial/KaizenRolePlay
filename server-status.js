/* Kaizen RolePlay SA-MP live status.
   Restored in 1.0.4: index.html referenced this file, but it was missing
   from the previous ZIP, so the player counter stayed at its fallback text. */
(() => {
  'use strict';

  const host = '5.42.217.107';
  const port = '6313';
  const endpoint = `https://samp-api.tk/server/${host}:${port}`;
  const countEls = [...document.querySelectorAll('[data-online-count]')];
  const dots = [...document.querySelectorAll('.kaizen-online-dot')];

  if (!countEls.length) return;

  const setStatus = (text, state = 'unknown') => {
    countEls.forEach((el) => { el.textContent = text; });
    dots.forEach((dot) => {
      dot.classList.remove('is-online', 'is-offline');
      if (state === 'online') dot.classList.add('is-online');
      if (state === 'offline') dot.classList.add('is-offline');
    });
  };

  async function updateStatus() {
    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      if (data.online === true) {
        const players = Number(data.players);
        const maximum = Number(data.maxplayers);

        if (!Number.isFinite(players) || players < 0) {
          throw new Error('Invalid player count');
        }

        setStatus(
          Number.isFinite(maximum) && maximum > 0
            ? `${players} / ${maximum}`
            : String(players),
          'online'
        );
        return;
      }

      if (data.online === false) {
        setStatus('سرور آفلاین', 'offline');
        return;
      }

      throw new Error('Unexpected API response');
    } catch (error) {
      setStatus('عدم دریافت اطلاعات', 'unknown');
      console.warn('Kaizen live server status error:', error);
    }
  }

  updateStatus();
  window.setInterval(updateStatus, 120000);
})();
