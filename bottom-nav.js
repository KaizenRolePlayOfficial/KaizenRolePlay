/* Kaizen RolePlay persistent floating navigation */
(() => {
  'use strict';
  if (document.querySelector('.kaizen-bottom-nav')) return;

  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isHome = current === '' || current === 'index.html';
  const isBest = isHome && location.hash === '#best-players';
  const isCommands = current.startsWith('staff-commands');
  const isStaffList = current.startsWith('staff-list');
  const items = [
    { key: 'home', label: 'خانه', href: './index.html', icon: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>' , active: isHome && !isBest },
    { key: 'shop', label: 'فروشگاه', href: './shop.html', icon: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>', active: current === 'shop.html' },
    { key: 'community', label: 'انجمن', href: './community.html', icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', active: current === 'community.html' || current === 'forum-admin.html' },
    { key: 'best', label: 'بهترین بازیکن', href: './index.html#best-players', icon: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>', active: isBest },
    { key: 'commands', label: 'دستورات استف', href: './staff-commands.html', icon: '<path d="m8 9-3 3 3 3M16 9l3 3-3 3M14 5l-4 14"/>', active: isCommands },
    { key: 'staff', label: 'لیست ادمین‌ها', href: './staff-list.html', icon: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 11a3 3 0 1 0 0-6M18 14a5 5 0 0 1 3 5v1"/>', active: isStaffList }
  ];

  const nav = document.createElement('nav');
  nav.className = 'kaizen-bottom-nav';
  nav.setAttribute('aria-label', 'منوی اصلی کایزن');
  nav.innerHTML = items.map(item => `
    <a class="kaizen-nav-item${item.active ? ' active' : ''}" href="${item.href}"${item.active ? ' aria-current="page"' : ''}>
      <span class="kaizen-nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${item.icon}</svg></span>
      <span class="kaizen-nav-label">${item.label}</span>
    </a>`).join('');
  document.body.appendChild(nav);
})();
