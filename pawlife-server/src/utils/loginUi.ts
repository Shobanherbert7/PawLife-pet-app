/** Generates the dark-mode PawLife Backend Login & Registration UI at GET /login. */
export function renderLoginUiHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PawLife Backend Sign In</title>
  <style>
    :root { --bg:#0b0f19; --panel:#111827; --card:#1e293b; --border:rgba(255,255,255,0.1); --text:#f8fafc; --muted:#94a3b8; --accent:#10b981; --danger:#f87171; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:radial-gradient(circle at top,#0f2922 0%,#0b0f19 55%); color:var(--text); min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
    .shell { width:100%; max-width:430px; background:var(--panel); border:1px solid var(--border); border-radius:20px; padding:28px; box-shadow:0 24px 60px rgba(0,0,0,0.55); }
    .brand { display:flex; align-items:center; gap:12px; margin-bottom:18px; }
    .logo { width:44px; height:44px; border-radius:13px; background:rgba(16,185,129,0.18); border:1px solid rgba(16,185,129,0.45); display:flex; align-items:center; justify-content:center; font-weight:900; color:#34d399; font-size:20px; }
    .tabs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; background:#090d16; padding:5px; border-radius:12px; margin-bottom:18px; border:1px solid var(--border); }
    .tab { padding:8px 6px; border:none; border-radius:8px; background:transparent; color:var(--muted); font-size:12px; font-weight:700; cursor:pointer; }
    .tab.active { background:rgba(16,185,129,0.18); color:#6ee7b7; }
    .field { margin-bottom:14px; }
    label { display:block; font-size:12px; font-weight:700; color:#cbd5e1; margin-bottom:6px; }
    .input-wrap { position:relative; display:flex; align-items:center; }
    input { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:var(--card); color:var(--text); font:inherit; font-size:14px; }
    input:focus { outline:none; border-color:var(--accent); }
    .eye-btn { position:absolute; right:10px; background:transparent; border:none; color:var(--muted); cursor:pointer; font-size:12px; font-weight:700; padding:4px 6px; }
    .submit-btn { width:100%; padding:11px; border:none; border-radius:11px; background:var(--accent); color:#042f2e; font:inherit; font-size:14px; font-weight:800; cursor:pointer; margin-top:4px; }
    .submit-btn:disabled { opacity:0.65; cursor:wait; }
    .alert { display:none; padding:10px 12px; border-radius:10px; font-size:13px; margin-bottom:14px; border:1px solid rgba(248,113,113,0.35); background:rgba(248,113,113,0.12); color:#fca5a5; }
    .alert.ok { border-color:rgba(16,185,129,0.4); background:rgba(16,185,129,0.12); color:#6ee7b7; }
    .footer { margin-top:20px; padding-top:16px; border-top:1px solid var(--border); display:flex; flex-wrap:wrap; gap:10px; justify-content:space-between; font-size:12px; }
    a { color:#34d399; text-decoration:none; font-weight:600; }
    a:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <div class="shell">
    <div class="brand">
      <div class="logo">P</div>
      <div>
        <h1 style="margin:0;font-size:19px;font-weight:800;">PawLife Backend Login</h1>
        <div style="font-size:12px;color:var(--muted);">Firebase Auth &amp; Server API Session</div>
      </div>
    </div>

    <div id="sessionBanner" class="alert ok"></div>
    <div id="errorBox" class="alert"></div>

    <div class="tabs">
      <button type="button" class="tab active" data-mode="login">Sign In</button>
      <button type="button" class="tab" data-mode="register">Sign Up</button>
      <button type="button" class="tab" data-mode="apikey">API Key</button>
    </div>

    <form id="authForm" novalidate>
      <div id="nameGroup" class="field" style="display:none;">
        <label for="nameInput">Full Name</label>
        <input id="nameInput" type="text" placeholder="Shoban Herbert" autocomplete="name" />
      </div>

      <div id="emailGroup" class="field">
        <label for="emailInput">Email Address</label>
        <input id="emailInput" type="email" placeholder="you@example.com" autocomplete="email" />
      </div>

      <div id="passwordGroup" class="field">
        <label for="passwordInput">Password</label>
        <div class="input-wrap">
          <input id="passwordInput" type="password" placeholder="Enter password" autocomplete="current-password" />
          <button type="button" id="togglePwBtn" class="eye-btn">Show</button>
        </div>
      </div>

      <div id="apiKeyGroup" class="field" style="display:none;">
        <label for="apiKeyInput">Server API Secret Key</label>
        <input id="apiKeyInput" type="password" placeholder="Enter API_SECRET_KEY" autocomplete="off" />
      </div>

      <button type="submit" id="submitBtn" class="submit-btn">Sign In to Backend</button>
    </form>

    <div class="footer">
      <a href="/backend">Backend Engine UI</a>
      <a href="/db">Database UI</a>
      <a href="https://pawlife-pet-app.vercel.app/" target="_blank" rel="noopener">Live Web App</a>
    </div>
  </div>

  <script>
    let mode = 'login';
    const tabs = Array.from(document.querySelectorAll('.tab'));
    const nameGroup = document.getElementById('nameGroup');
    const emailGroup = document.getElementById('emailGroup');
    const passwordGroup = document.getElementById('passwordGroup');
    const apiKeyGroup = document.getElementById('apiKeyGroup');
    const nameInput = document.getElementById('nameInput');
    const emailInput = document.getElementById('emailInput');
    const passwordInput = document.getElementById('passwordInput');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const submitBtn = document.getElementById('submitBtn');
    const errorBox = document.getElementById('errorBox');
    const sessionBanner = document.getElementById('sessionBanner');

    function safeNextTarget() {
      const raw = new URLSearchParams(location.search).get('next') || '/backend';
      return raw.startsWith('/') && !raw.startsWith('//') ? raw : '/backend';
    }

    function showError(msg) {
      errorBox.textContent = msg;
      errorBox.style.display = msg ? 'block' : 'none';
    }

    function setMode(nextMode) {
      mode = nextMode;
      tabs.forEach(t => t.className = 'tab' + (t.dataset.mode === nextMode ? ' active' : ''));
      nameGroup.style.display = nextMode === 'register' ? 'block' : 'none';
      emailGroup.style.display = nextMode === 'apikey' ? 'none' : 'block';
      passwordGroup.style.display = nextMode === 'apikey' ? 'none' : 'block';
      apiKeyGroup.style.display = nextMode === 'apikey' ? 'block' : 'none';
      submitBtn.textContent =
        nextMode === 'register' ? 'Create Account & Sign In' :
        nextMode === 'apikey' ? 'Verify Server API Key' : 'Sign In to Backend';
      showError('');
    }

    tabs.forEach(t => t.onclick = () => setMode(t.dataset.mode));

    document.getElementById('togglePwBtn').onclick = (e) => {
      const hidden = passwordInput.type === 'password';
      passwordInput.type = hidden ? 'text' : 'password';
      e.target.textContent = hidden ? 'Hide' : 'Show';
    };

    async function checkExistingSession() {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (data.authenticated) {
          sessionBanner.replaceChildren();
          const txt = document.createElement('span');
          txt.textContent = 'Already signed in as ' + (data.email || data.mode) + '. ';
          const go = document.createElement('a');
          go.href = safeNextTarget();
          go.textContent = 'Continue';
          sessionBanner.append(txt, go);
          sessionBanner.style.display = 'block';
        }
      } catch {
        // Ignore transient session lookup error
      }
    }

    document.getElementById('authForm').onsubmit = async (e) => {
      e.preventDefault();
      showError('');

      let url = '/api/auth/login';
      let body = {};

      if (mode === 'apikey') {
        const apiKey = apiKeyInput.value.trim();
        if (!apiKey) { showError('Server API key is required.'); return; }
        url = '/api/auth/apikey';
        body = { apiKey };
      } else {
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        if (mode === 'register') {
          const name = nameInput.value.trim();
          if (name.length < 2) { showError('Please enter your full name (min 2 characters).'); return; }
          url = '/api/auth/register';
          body = { name, email, password };
        } else {
          body = { email, password };
        }
        if (!email || !email.includes('@')) { showError('Please enter a valid email address.'); return; }
        if (!password || (mode === 'register' && password.length < 6)) {
          showError(mode === 'register' ? 'Password must be at least 6 characters.' : 'Password is required.');
          return;
        }
      }

      submitBtn.disabled = true;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          const issueMsg = data.issues && data.issues[0] ? data.issues[0].message : '';
          showError(data.error || issueMsg || 'Authentication failed.');
          return;
        }
        location.assign(safeNextTarget());
      } catch (err) {
        showError('Network error: ' + err.message);
      } finally {
        submitBtn.disabled = false;
      }
    };

    checkExistingSession();
  </script>
</body>
</html>`;
}
