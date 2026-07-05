const APP = {
  STORAGE_KEYS: { users: 'saas_users', current: 'saas_current', activity: 'saas_activity' },
  getUsers() { return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.users) || '[]'); },
  setUsers(u) { localStorage.setItem(this.STORAGE_KEYS.users, JSON.stringify(u)); },
  getCurrent() { return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.current) || 'null'); },
  setCurrent(c) { localStorage.setItem(this.STORAGE_KEYS.current, JSON.stringify(c)); },
  getActivity() { return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.activity) || '[]'); },
  setActivity(a) { localStorage.setItem(this.STORAGE_KEYS.activity, JSON.stringify(a)); },
  logActivity(userId, action, data) {
    const a = this.getActivity();
    a.push({ userId, action, data, date: new Date().toISOString() });
    if (a.length > 5000) a.splice(0, a.length - 5000);
    this.setActivity(a);
  },
  generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
  formatDate(d) { const dt = new Date(d); return dt.toLocaleDateString() + ' ' + dt.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}); },
  formatNumber(n) { return n.toLocaleString(); },
  requireAuth() { const cur = this.getCurrent(); if (!cur) { window.location.href = 'login.html'; return false; } this.renderNav(cur); return true; },
  requireAdmin() { const cur = this.getCurrent(); if (!cur || cur.role !== 'admin') { window.location.href = 'login.html'; return false; } this.renderNav(cur); return true; },
  logout() { this.setCurrent(null); window.location.href = 'index.html'; },
  renderNav(cur) {
    const links = document.getElementById('navLinks');
    const menu = document.getElementById('userMenu');
    if (links) {
      links.innerHTML = `<a href="index.html">Home</a><a href="pricing.html">Pricing</a><a href="dashboard.html">Dashboard</a><a href="api-playground.html">API</a>`;
      if (cur && cur.role === 'admin') links.innerHTML += `<a href="admin.html">Admin</a>`;
    }
    if (menu && cur) {
      const plan = cur.plan || 'Free';
      menu.innerHTML = `<span class="badge badge-info" style="margin-right:8px;">${plan}</span><span style="color:#8b949e;margin-right:8px;">${cur.role === 'admin' ? '&#x1F6E1;&#xFE0F;' : '&#x1F464;'} ${cur.username}</span><button class="btn btn-sm btn-outline" onclick="APP.logout()">Logout</button>`;
    }
  }
};
document.addEventListener('DOMContentLoaded', () => {
  const cur = APP.getCurrent();
  const loginLink = document.getElementById('loginLink');
  if (loginLink) loginLink.style.display = cur ? 'none' : 'inline';
  if (cur) APP.renderNav(cur);
  if (document.getElementById('userMenu') && cur) APP.renderNav(cur);
});
