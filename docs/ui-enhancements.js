(function () {
  const RESET_STORE_KEY = "gyana_pwd_reset_v1";
  let observer = null;
  let scheduled = false;

  function readResetStore() {
    try { return JSON.parse(localStorage.getItem(RESET_STORE_KEY) || "{}"); }
    catch { return {}; }
  }
  function writeResetStore(obj) {
    localStorage.setItem(RESET_STORE_KEY, JSON.stringify(obj));
  }

  function pickArtworkTheme(titleOrRole) {
    const t = (titleOrRole || "").toLowerCase();
    if (t.includes("noting") || t.includes("draft") || t.includes("bhagidari") || t.includes("office")) return "noting";
    if (t.includes("data") || t.includes("stat") || t.includes("dbms") || t.includes("literacy")) return "data";
    if (t.includes("comm") || t.includes("consult")) return "comm";
    if (t.includes("ai") || t.includes("llm") || t.includes("genai")) return "ai";
    return "dsa";
  }

  window.getCourseArtworkHtml = function (titleOrRole) {
    const theme = pickArtworkTheme(titleOrRole);
    const wave = '<path d="M0 98 Q60 76 120 98 T240 98 T360 98 L360 132 L0 132 Z" fill="rgba(255,255,255,0.45)"/>';
    const sparkles = '<circle cx="48" cy="36" r="3" fill="#fff" opacity="0.9"/><circle cx="312" cy="32" r="3.5" fill="#fff" opacity="0.9"/><path d="M292 78l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fff" opacity="0.85"/>';
    const artMap = {
      noting: '<svg class="banner-art-svg" viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">' + wave + sparkles + '<rect x="132" y="88" width="96" height="10" rx="3" fill="#5b46f6"/><rect x="142" y="54" width="12" height="34" fill="#6d5dfc"/><rect x="164" y="54" width="12" height="34" fill="#5b46f6"/><rect x="186" y="54" width="12" height="34" fill="#6d5dfc"/><rect x="208" y="54" width="12" height="34" fill="#4f46e5"/><path d="M126 54 L180 28 L234 54 Z" fill="#4338ca"/><rect x="178" y="14" width="3" height="16" fill="#4338ca"/><path d="M181 14 L200 19 L181 25 Z" fill="#7c3aed"/></svg>',
      data: '<svg class="banner-art-svg" viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">' + wave + sparkles + '<rect x="114" y="34" width="102" height="62" rx="8" fill="#1d4ed8"/><rect x="122" y="42" width="86" height="44" rx="4" fill="#eff6ff"/><rect x="134" y="64" width="12" height="16" rx="2" fill="#3b82f6"/><rect x="154" y="54" width="12" height="26" rx="2" fill="#2563eb"/><rect x="174" y="48" width="12" height="32" rx="2" fill="#1d4ed8"/><ellipse cx="228" cy="64" rx="22" ry="8" fill="#1e40af"/><rect x="206" y="64" width="44" height="28" rx="6" fill="#2563eb"/><ellipse cx="228" cy="92" rx="22" ry="7" fill="#1d4ed8"/></svg>',
      comm: '<svg class="banner-art-svg" viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">' + wave + sparkles + '<rect x="112" y="32" width="96" height="52" rx="14" fill="#0f766e"/><polygon points="134,84 150,84 130,102" fill="#0f766e"/><rect x="128" y="48" width="56" height="5" rx="2.5" fill="#ccfbf1"/><rect x="128" y="60" width="38" height="5" rx="2.5" fill="#99f6e4"/><rect x="174" y="56" width="76" height="40" rx="12" fill="#14b8a6"/><circle cx="196" cy="76" r="4" fill="#fff"/><circle cx="212" cy="76" r="4" fill="#fff"/><circle cx="228" cy="76" r="4" fill="#fff"/></svg>',
      ai: '<svg class="banner-art-svg" viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">' + wave + sparkles + '<rect x="134" y="34" width="92" height="64" rx="14" fill="#6d28d9"/><circle cx="162" cy="64" r="7" fill="#f3e8ff"/><circle cx="198" cy="64" r="7" fill="#f3e8ff"/><path d="M158 82 Q180 92 202 82" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
      dsa: '<svg class="banner-art-svg" viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice">' + wave + sparkles + '<line x1="126" y1="68" x2="180" y2="40" stroke="#0284c7" stroke-width="4"/><line x1="126" y1="68" x2="180" y2="94" stroke="#0284c7" stroke-width="4"/><line x1="180" y1="40" x2="236" y2="68" stroke="#4f46e5" stroke-width="4"/><line x1="180" y1="94" x2="236" y2="68" stroke="#4f46e5" stroke-width="4"/><circle cx="126" cy="68" r="14" fill="#0369a1"/><circle cx="180" cy="40" r="14" fill="#4f46e5"/><circle cx="180" cy="94" r="14" fill="#0d9488"/><circle cx="236" cy="68" r="14" fill="#7c3aed"/></svg>'
    };
    return '<div class="banner-art-wrap ' + theme + '">' + (artMap[theme] || artMap.dsa) + '</div>';
  };

  function injectForgotResetUi() {
    const authForm = document.querySelector(".auth-form-box");
    if (!authForm || document.getElementById("forgot-pwd-panel")) return;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "auth-link-btn";
    trigger.textContent = "Forgot password? Reset here";

    const panel = document.createElement("div");
    panel.id = "forgot-pwd-panel";
    panel.className = "auth-reset-panel";
    panel.innerHTML =
      '<strong style="font-size:0.86rem;">Reset Password (2-Step Flow)</strong>' +
      '<input id="reset-email-input" type="email" placeholder="Account email" />' +
      '<button type="button" id="send-reset-code-btn" class="btn btn-outline">Send Reset Code</button>' +
      '<div id="reset-code-preview" class="reset-code-banner" style="display:none;"></div>' +
      '<input id="reset-otp-input" type="text" maxlength="6" placeholder="6-digit reset code" />' +
      '<input id="reset-new-pass-input" type="password" placeholder="New password (min 8 chars)" />' +
      '<button type="button" id="confirm-reset-btn" class="btn">Reset Password</button>' +
      '<div id="reset-status-msg" style="font-size:0.82rem;"></div>';

    trigger.addEventListener("click", function () {
      panel.classList.toggle("open");
      const loginEmail = document.getElementById("auth-email");
      const resetEmail = document.getElementById("reset-email-input");
      if (loginEmail && resetEmail && !resetEmail.value) resetEmail.value = loginEmail.value;
    });

    panel.querySelector("#send-reset-code-btn").addEventListener("click", function () {
      const email = panel.querySelector("#reset-email-input").value.trim().toLowerCase();
      const msg = panel.querySelector("#reset-status-msg");
      const prev = panel.querySelector("#reset-code-preview");
      if (!email || !email.includes("@")) {
        msg.style.color = "#ef4444";
        msg.textContent = "Enter a valid account email first.";
        return;
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const store = readResetStore();
      store[email] = { code: code, exp: Date.now() + 15 * 60 * 1000 };
      writeResetStore(store);
      prev.style.display = "block";
      prev.textContent = "Demo Reset Code: " + code + " (expires in 15 min)";
      msg.style.color = "#4338ca";
      msg.textContent = "Enter the code and your new password below.";
    });

    panel.querySelector("#confirm-reset-btn").addEventListener("click", function () {
      const email = panel.querySelector("#reset-email-input").value.trim().toLowerCase();
      const code = panel.querySelector("#reset-otp-input").value.trim();
      const nextPass = panel.querySelector("#reset-new-pass-input").value;
      const msg = panel.querySelector("#reset-status-msg");
      const store = readResetStore();
      const rec = store[email];
      if (!rec || Date.now() > rec.exp) { msg.style.color = "#ef4444"; msg.textContent = "Code expired or not requested."; return; }
      if (code !== rec.code) { msg.style.color = "#ef4444"; msg.textContent = "Incorrect reset code."; return; }
      if (!nextPass || nextPass.length < 8) { msg.style.color = "#ef4444"; msg.textContent = "New password must be at least 8 characters."; return; }
      ["gs_users_db_v4", "gyana_users_v1"].forEach(function (k) {
        try {
          const db = JSON.parse(localStorage.getItem(k) || "{}");
          if (db[email]) { db[email].password = nextPass; localStorage.setItem(k, JSON.stringify(db)); }
        } catch (_) {}
      });
      delete store[email];
      writeResetStore(store);
      msg.style.color = "#10b981";
      msg.textContent = "Password reset complete. Sign in with your new password.";
    });

    const submitBtn = authForm.querySelector("#auth-submit-btn");
    if (submitBtn && submitBtn.parentNode) {
      submitBtn.insertAdjacentElement("afterend", trigger);
      trigger.insertAdjacentElement("afterend", panel);
    }
  }

  function applyBannerArtOnce() {
    if (observer) observer.disconnect();
    try {
      const pill = document.getElementById("backend-pill");
      if (pill && !pill.classList.contains("fastapi-badge")) {
        pill.classList.add("fastapi-badge");
        if (window.SHOW_FASTAPI_BADGE === true) pill.classList.add("show-live");
      }
      document.querySelectorAll(".course-card .card-banner").forEach(function (banner) {
        if (banner.dataset.artApplied === "1") return;
        const card = banner.closest(".course-card");
        const title = (card && card.querySelector(".card-title") ? card.querySelector(".card-title").textContent : "") || "";
        const bookmarkBtn = banner.querySelector(".bookmark-btn");
        banner.innerHTML = window.getCourseArtworkHtml(title);
        if (bookmarkBtn) {
          bookmarkBtn.classList.add("bookmark-pill-btn");
          banner.appendChild(bookmarkBtn);
        }
        banner.dataset.artApplied = "1";
      });
    } finally {
      if (observer && document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  function scheduleUpgrade() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      applyBannerArtOnce();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    try { injectForgotResetUi(); } catch (e) { console.error(e); }
    applyBannerArtOnce();
    observer = new MutationObserver(function (mutations) {
      const hasAddedCard = mutations.some(function (m) {
        return Array.from(m.addedNodes || []).some(function (n) {
          return n.nodeType === 1 && (n.matches && (n.matches(".course-card") || n.matches(".card-banner")) || (n.querySelector && n.querySelector(".card-banner")));
        });
      });
      if (hasAddedCard) scheduleUpgrade();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
