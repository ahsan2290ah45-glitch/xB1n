(() => {
  const state = {
    user: null,
    loading: true
  };

  const routes = {
    '/': { render: renderHome },
    '/login': { render: renderLogin },
    '/register': { render: renderRegister },
    '/dashboard': { render: renderDashboard, auth: true },
    '/premium': { render: renderPremium, auth: true, access: 'premium' },
    '/admin': { render: renderAdmin, auth: true, access: 'admin' }
  };

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    });
    children.forEach((c) => node.appendChild(c));
    return node;
  }

  function getAccessLevel(user) {
    if (!user) return null;
    if (user.role === 'admin') return 'admin';
    if (user.tier === 'premium') return 'premium';
    return 'free';
  }

  function hasAccess(user, required) {
    const current = getAccessLevel(user);
    if (!required) return true;
    if (required === 'free') return !!current;
    if (required === 'premium') return current === 'premium' || current === 'admin';
    if (required === 'admin') return current === 'admin';
    return false;
  }

  async function apiFetch(path, { method = 'GET', body } = {}) {
    const res = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include'
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const err = new Error(data?.error || 'Request failed');
      err.status = res.status;
      throw err;
    }

    return data;
  }

  const api = {
    register: (email, password) => apiFetch('/api/auth/register', { method: 'POST', body: { email, password } }),
    login: (email, password) => apiFetch('/api/auth/login', { method: 'POST', body: { email, password } }),
    logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),
    me: () => apiFetch('/api/auth/me'),
    refresh: () => apiFetch('/api/auth/refresh', { method: 'POST' }),
    content: (level) => apiFetch(`/api/content/${level}`)
  };

  function setUser(user) {
    state.user = user;
    renderNavbar();
  }

  function navigate(path, { replace = false } = {}) {
    if (replace) history.replaceState({}, '', path);
    else history.pushState({}, '', path);
    renderRoute();
  }

  function currentPath() {
    return window.location.pathname || '/';
  }

  function renderNavbar() {
    const navbar = document.getElementById('navbar');
    navbar.innerHTML = '';

    const link = (href, label) => {
      const a = el('a', { href, 'data-link': 'true', text: label });
      return a;
    };

    navbar.appendChild(link('/', 'Home'));

    if (!state.user) {
      navbar.appendChild(link('/login', 'Login'));
      navbar.appendChild(link('/register', 'Register'));
      navbar.appendChild(el('div', { class: 'spacer' }));
      navbar.appendChild(el('div', { class: 'muted', text: 'Not signed in' }));
      return;
    }

    navbar.appendChild(link('/dashboard', 'Dashboard'));

    const access = getAccessLevel(state.user);
    if (access === 'premium' || access === 'admin') {
      navbar.appendChild(link('/premium', 'Premium'));
    }
    if (access === 'admin') {
      navbar.appendChild(link('/admin', 'Admin'));
    }

    navbar.appendChild(el('div', { class: 'spacer' }));
    navbar.appendChild(
      el('div', {
        class: 'muted',
        text: `${state.user.email} (${access})`
      })
    );

    const btn = el('button', { class: 'secondary', type: 'button', text: 'Logout' });
    btn.addEventListener('click', async () => {
      await api.logout();
      setUser(null);
      navigate('/login');
    });
    navbar.appendChild(btn);
  }

  function renderRoute() {
    const path = currentPath();
    const route = routes[path] || null;

    const app = document.getElementById('app');
    app.innerHTML = '';

    if (!route) {
      app.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Not found' })]));
      return;
    }

    if (route.auth && !state.user) {
      navigate(`/login?next=${encodeURIComponent(path)}`, { replace: true });
      return;
    }

    if (route.access && !hasAccess(state.user, route.access)) {
      app.appendChild(
        el('div', { class: 'card' }, [
          el('h2', { text: 'Forbidden' }),
          el('p', { text: 'You do not have access to this page.' })
        ])
      );
      return;
    }

    route.render(app);
  }

  function renderHome(root) {
    root.appendChild(
      el('div', { class: 'card' }, [
        el('h2', { text: 'Welcome' }),
        el('p', { text: 'Register or login to see role/tier-based navigation and access guards.' })
      ])
    );
  }

  function renderLogin(root) {
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next') || '/dashboard';

    const emailInput = el('input', { type: 'email', placeholder: 'Email', autocomplete: 'email' });
    const passwordInput = el('input', { type: 'password', placeholder: 'Password', autocomplete: 'current-password' });
    const errorNode = el('div', { class: 'error' });

    const submitBtn = el('button', { type: 'submit', text: 'Login' });

    const form = el('form', {}, [
      el('div', { class: 'form-row' }, [emailInput]),
      el('div', { class: 'form-row' }, [passwordInput]),
      submitBtn,
      errorNode
    ]);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorNode.textContent = '';
      submitBtn.disabled = true;

      try {
        const data = await api.login(emailInput.value, passwordInput.value);
        setUser(data.user);
        navigate(next);
      } catch (err) {
        errorNode.textContent = err.message;
      } finally {
        submitBtn.disabled = false;
      }
    });

    root.appendChild(
      el('div', { class: 'card' }, [
        el('h2', { text: 'Login' }),
        el('p', { text: 'Use your account credentials.' }),
        form
      ])
    );
  }

  function renderRegister(root) {
    const emailInput = el('input', { type: 'email', placeholder: 'Email', autocomplete: 'email' });
    const passwordInput = el('input', { type: 'password', placeholder: 'Password (min 8 chars)', autocomplete: 'new-password' });
    const errorNode = el('div', { class: 'error' });

    const submitBtn = el('button', { type: 'submit', text: 'Create account' });

    const form = el('form', {}, [
      el('div', { class: 'form-row' }, [emailInput]),
      el('div', { class: 'form-row' }, [passwordInput]),
      submitBtn,
      errorNode
    ]);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorNode.textContent = '';
      submitBtn.disabled = true;

      try {
        const data = await api.register(emailInput.value, passwordInput.value);
        setUser(data.user);
        navigate('/dashboard');
      } catch (err) {
        errorNode.textContent = err.message;
      } finally {
        submitBtn.disabled = false;
      }
    });

    root.appendChild(
      el('div', { class: 'card' }, [
        el('h2', { text: 'Register' }),
        el('p', { text: 'Creates a free-tier account and logs you in.' }),
        form
      ])
    );
  }

  function renderDashboard(root) {
    const access = getAccessLevel(state.user);

    root.appendChild(
      el('div', { class: 'card' }, [
        el('h2', { text: 'Dashboard' }),
        el('p', { text: `Signed in as ${state.user.email}` }),
        el('p', { text: `Access: ${access}` })
      ])
    );

    const actions = el('div', { style: 'margin-top: 12px; display:flex; gap:8px; flex-wrap:wrap;' });

    const freeBtn = el('button', { type: 'button', class: 'secondary', text: 'Fetch free content' });
    freeBtn.addEventListener('click', () => fetchAndAlert('free'));

    const premiumBtn = el('button', { type: 'button', class: 'secondary', text: 'Fetch premium content' });
    premiumBtn.addEventListener('click', () => fetchAndAlert('premium'));

    const adminBtn = el('button', { type: 'button', class: 'secondary', text: 'Fetch admin content' });
    adminBtn.addEventListener('click', () => fetchAndAlert('admin'));

    actions.appendChild(freeBtn);
    actions.appendChild(premiumBtn);
    actions.appendChild(adminBtn);

    root.appendChild(actions);
  }

  function renderPremium(root) {
    root.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Premium page' })]));
  }

  function renderAdmin(root) {
    root.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Admin page' })]));
  }

  async function fetchAndAlert(level) {
    try {
      const data = await api.content(level);
      alert(data.content);
    } catch (err) {
      alert(err.message);
    }
  }

  function wireLinkInterception() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-link="true"]');
      if (!a) return;

      e.preventDefault();
      navigate(a.getAttribute('href'));
    });

    window.addEventListener('popstate', () => renderRoute());
  }

  async function initSession() {
    state.loading = true;

    try {
      const data = await api.me();
      setUser(data.user);

      // keep the session alive while the tab is active
      setInterval(() => {
        if (!state.user) return;
        api.refresh().catch(() => setUser(null));
      }, 10 * 60 * 1000);
    } catch (err) {
      if (err.status !== 401) {
        console.error(err);
      }
      setUser(null);
    } finally {
      state.loading = false;
    }
  }

  async function bootstrap() {
    wireLinkInterception();
    renderNavbar();

    const app = document.getElementById('app');
    app.appendChild(el('div', { class: 'card' }, [el('p', { text: 'Loading session…' })]));

    await initSession();
    renderRoute();
  }

  bootstrap();
})();
