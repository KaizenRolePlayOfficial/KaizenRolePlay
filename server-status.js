/* Kaizen RolePlay server status. Android uses native SA-MP UDP query; browsers use the public API fallback. */
(() => {
  const countEls = [...document.querySelectorAll('[data-online-count]')];
  const dots = [...document.querySelectorAll('.kaizen-online-dot')];
  if (!countEls.length) return;

  const setStatus = (text, state = 'unknown') => {
    countEls.forEach(el => { el.textContent = text; });
    dots.forEach(dot => {
      dot.classList.remove('is-online', 'is-offline');
      if (state === 'online') dot.classList.add('is-online');
      if (state === 'offline') dot.classList.add('is-offline');
    });
  };

  // Android WebView can send the SA-MP UDP query directly; browsers cannot.
  if (window.KaizenAndroid && typeof window.KaizenAndroid.requestServerStatus === 'function') {
    window.KaizenNativeStatus = {
      nativeMode: false,
      setNativeMode(enabled) {
        this.nativeMode = !!enabled;
        if (this.nativeMode) {
          setStatus('در حال دریافت...', 'unknown');
          window.KaizenAndroid.requestServerStatus();
        }
      },
      update(players, maximum) {
        if (!this.nativeMode) return;
        if (Number.isFinite(players) && players >= 0) {
          const cap = Number.isFinite(maximum) && maximum > 0 ? ` / ${maximum}` : '';
          setStatus(`${players}${cap}`, 'online');
        } else {
          setStatus('بدون پاسخ از سرور', 'unknown');
        }
      }
    };
    return;
  }

  const endpoint = 'https://samp-api.tk/server/5.42.217.107:6313';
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
