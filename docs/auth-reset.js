(function () {
  const RESET_KEY = "gyana_reset_tokens_v1";

  function loadTokens() {
    try { return JSON.parse(localStorage.getItem(RESET_KEY) || "{}"); }
    catch { return {}; }
  }

  function saveTokens(data) {
    localStorage.setItem(RESET_KEY, JSON.stringify(data));
  }

  window.requestPasswordReset = function (email) {
    const clean = (email || "").trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      return { ok: false, message: "Enter a valid email address." };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const tokens = loadTokens();
    tokens[clean] = { code, expiresAt: Date.now() + 15 * 60 * 1000 };
    saveTokens(tokens);
    return {
      ok: true,
      demoCode: code,
      message: "Demo reset code generated (valid 15 min). Wire SMTP/SES on FastAPI for production."
    };
  };

  window.confirmPasswordReset = function (email, code, newPassword) {
    const clean = (email || "").trim().toLowerCase();
    const tokens = loadTokens();
    const entry = tokens[clean];
    if (!entry || Date.now() > entry.expiresAt) {
      return { ok: false, message: "Reset code expired or missing. Request a new one." };
    }
    if ((code || "").trim() !== entry.code) {
      return { ok: false, message: "Invalid 6-digit reset code." };
    }
    if (!newPassword || newPassword.length < 8) {
      return { ok: false, message: "Use at least 8 characters for the new password." };
    }

    const usersKey = "gyana_users_v1";
    try {
      const users = JSON.parse(localStorage.getItem(usersKey) || "{}");
      if (users[clean]) {
        users[clean].password = newPassword;
        localStorage.setItem(usersKey, JSON.stringify(users));
      }
    } catch {}

    delete tokens[clean];
    saveTokens(tokens);
    return { ok: true, message: "Password updated. You can now sign in." };
  };

  window.getRoleBannerSvg = function (role) {
    const r = (role || "").toLowerCase();
    if (r.includes("data") || r.includes("analyst") || r.includes("iss")) {
      return '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true"><rect x="14" y="34" width="16" height="22" rx="4" fill="#2563eb"/><rect x="36" y="22" width="16" height="34" rx="4" fill="#4f46e5"/><rect x="58" y="14" width="16" height="42" rx="4" fill="#0ea5e9"/><circle cx="94" cy="32" r="14" fill="#c7d2fe" stroke="#4338ca" stroke-width="3"/></svg>';
    }
    if (r.includes("dsa") || r.includes("engineer") || r.includes("ai")) {
      return '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true"><circle cx="28" cy="32" r="10" fill="#7c3aed"/><circle cx="62" cy="18" r="10" fill="#4f46e5"/><circle cx="62" cy="46" r="10" fill="#06b6d4"/><circle cx="96" cy="32" r="10" fill="#10b981"/><path d="M37 28L53 21M37 36L53 43M71 21L87 29M71 43L87 35" stroke="#64748b" stroke-width="3"/></svg>';
    }
    return '<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true"><path d="M24 54h72v-6H24v6zm8-10h56V26H32v18zm28-34L26 24h68L60 10z" fill="#5b46f6"/></svg>';
  };
})();
