const STORAGE_KEY = "gyana_saarthi_state_v2";

const ROLE_TARGETS = {
  "Section Officer": {
    "Office procedure": 90,
    "Data governance": 80,
    "Communication": 80,
    "AI literacy": 65,
    "Citizen engagement": 70,
    "Digital skills": 75
  },
  "Statistical Officer": {
    "Office procedure": 75,
    "Data governance": 95,
    "Communication": 80,
    "AI literacy": 80,
    "Citizen engagement": 65,
    "Digital skills": 85
  },
  "Data Analyst": {
    "Office procedure": 65,
    "Data governance": 90,
    "Communication": 75,
    "AI literacy": 90,
    "Citizen engagement": 60,
    "Digital skills": 90
  },
  "Citizen Service Officer": {
    "Office procedure": 80,
    "Data governance": 75,
    "Communication": 92,
    "AI literacy": 65,
    "Citizen engagement": 90,
    "Digital skills": 80
  }
};

const COURSES = [
  {
    id: "noting-drafting",
    title: "Noting and Drafting",
    domain: "Office procedure",
    theme: "office",
    track: "oss",
    duration: "2h 06m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Structure every decision note around issue framing, verified evidence, policy options, and a clear recommendation.",
      "Cite exact file numbers and previous orders so approving authorities can trace precedent without delay.",
      "Draft communications with explicit action owners, deliverables, and response deadlines."
    ],
    mcqs: [
      {
        q: "What should a decision note present before stating a recommendation?",
        options: ["Issue framing, evidence, and available options", "Only final approval blocks", "Unverified verbal remarks", "Budget tables without citations"],
        answer: 0
      },
      {
        q: "Why are exact file and circular references mandatory in official noting?",
        options: ["To ensure auditability and quick lookup of precedent", "To lengthen the note", "To replace executive summaries", "To bypass review"],
        answer: 0
      }
    ]
  },
  {
    id: "responsible-data",
    title: "Responsible Data Management",
    domain: "Data governance",
    theme: "data",
    track: "oss",
    duration: "1h 58m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Apply PII minimization and statistical de-identification before publishing unit-level survey records.",
      "Enforce schema, range, and missing-value validation checks during survey ingestion.",
      "Document sampling frames, base years, and revision status alongside every statistical release."
    ],
    mcqs: [
      {
        q: "What is the primary goal of statistical de-identification?",
        options: ["Preventing individual re-identification while preserving analytical utility", "Deleting all numerical indicators", "Publishing raw respondent IDs", "Skipping metadata documentation"],
        answer: 0
      },
      {
        q: "When should schema and outlier validation occur in a statistical pipeline?",
        options: ["At data ingestion before aggregation", "Only after public release", "Never for provisional series", "Manually without logs"],
        answer: 0
      }
    ]
  },
  {
    id: "basics-communication",
    title: "Basics of Communication",
    domain: "Communication",
    theme: "comm",
    track: "oss",
    duration: "1h 10m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Lead executive briefings with the bottom-line takeaway before presenting supporting methodology.",
      "Translate technical statistical indices into plain-language policy implications for stakeholders.",
      "Close inter-departmental meetings with confirmed owners and timelines."
    ],
    mcqs: [
      {
        q: "Which structure works best for an executive policy brief?",
        options: ["Bottom-line takeaway first, followed by supporting evidence", "Raw appendix tables first", "Jargon-heavy footnotes only", "Unordered notes"],
        answer: 0
      }
    ]
  },
  {
    id: "genai-everyone",
    title: "Gen AI for Everyone",
    domain: "AI literacy",
    theme: "tech",
    track: "tech",
    duration: "1h 40m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Ground AI-assisted summaries strictly on verified source documents to prevent hallucinated clauses.",
      "Keep human-in-the-loop verification mandatory for all policy citations and numerical tables."
    ],
    mcqs: [
      {
        q: "What is the safest practice when summarizing official circulars with Generative AI?",
        options: ["Ground on source excerpts and verify every citation manually", "Publish unreviewed model output", "Rely on model memory for circular numbers", "Omit source references"],
        answer: 0
      }
    ]
  },
  {
    id: "jan-bhagidari",
    title: "Jan Bhagidari Program",
    domain: "Citizen engagement",
    theme: "comm",
    track: "oss",
    duration: "1h 15m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Publish accessible summaries showing how citizen feedback shaped program outcomes.",
      "Provide bilingual indicators and clear grievance escalation paths."
    ],
    mcqs: [
      {
        q: "How do you close the feedback loop in a public consultation program?",
        options: ["Publish a summary of feedback received and actions taken", "Archive inputs without review", "Restrict notices internally", "Replace dialogue with one-way notices"],
        answer: 0
      }
    ]
  },
  {
    id: "digital-skills",
    title: "Digital Literacy & Data Pipelines",
    domain: "Digital skills",
    theme: "tech",
    track: "tech",
    duration: "1h 25m",
    provider: "iGOT Karmayogi",
    igotUrl: "https://igotkarmayogi.gov.in/",
    notes: [
      "Use multi-factor authentication and verify official domains before entering credentials.",
      "Apply structured version control and automated validation scripts to recurring statistical tables."
    ],
    mcqs: [
      {
        q: "Which habit best protects official portals against credential phishing?",
        options: ["Enforcing MFA and verifying exact domain URLs", "Reusing passwords across portals", "Sharing OTPs over chat", "Disabling browser security alerts"],
        answer: 0
      }
    ]
  }
];

const DEFAULT_STATE = {
  name: "Shobha Singh",
  role: "Section Officer",
  mastery: {
    "Office procedure": 33,
    "Data governance": 42,
    "Communication": 50,
    "AI literacy": 58,
    "Citizen engagement": 67,
    "Digital skills": 75
  },
  savedIds: ["noting-drafting"],
  pathFilter: "all"
};

let appState = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function getTarget(domain) {
  const roleMap = ROLE_TARGETS[appState.role] || ROLE_TARGETS["Section Officer"];
  return roleMap[domain] ?? 80;
}

function getGap(domain) {
  const current = appState.mastery[domain] ?? 0;
  return Math.max(0, getTarget(domain) - current);
}

function getBannerSvg(theme) {
  const waves = `<path d="M0 105 Q90 80 180 105 T360 105 L360 140 L0 140 Z" fill="rgba(255,255,255,0.45)"/>`;
  const stars = `
    <circle cx="52" cy="38" r="2.8" fill="#FFFFFF" opacity="0.9"/>
    <circle cx="308" cy="34" r="3.2" fill="#FFFFFF" opacity="0.9"/>
    <path d="M294 82l3.5 7 7 3.5-7 3.5-3.5 7-3.5-7-7-3.5 7-3.5z" fill="#FFFFFF" opacity="0.85"/>
  `;

  if (theme === "office") {
    return `<svg class="banner-svg" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice">
      ${waves}${stars}
      <rect x="130" y="94" width="100" height="10" rx="3" fill="#4338CA"/>
      <rect x="140" y="58" width="12" height="36" rx="2" fill="#5B46F6"/>
      <rect x="162" y="58" width="12" height="36" rx="2" fill="#4F46E5"/>
      <rect x="184" y="58" width="12" height="36" rx="2" fill="#5B46F6"/>
      <rect x="206" y="58" width="12" height="36" rx="2" fill="#4338CA"/>
      <path d="M124 58 L180 30 L236 58 Z" fill="#3730A3"/>
      <rect x="178" y="15" width="3" height="16" fill="#3730A3"/>
      <path d="M181 15 L202 20 L181 26 Z" fill="#6366F1"/>
    </svg>`;
  }

  if (theme === "data") {
    return `<svg class="banner-svg" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice">
      ${waves}${stars}
      <rect x="112" y="34" width="106" height="66" rx="9" fill="#2563EB"/>
      <rect x="120" y="42" width="90" height="48" rx="4" fill="#EFF6FF"/>
      <rect x="132" y="66" width="12" height="18" rx="2" fill="#60A5FA"/>
      <rect x="152" y="56" width="12" height="28" rx="2" fill="#3B82F6"/>
      <rect x="172" y="48" width="12" height="36" rx="2" fill="#1D4ED8"/>
      <ellipse cx="230" cy="66" rx="24" ry="8" fill="#1E40AF"/>
      <rect x="206" y="66" width="48" height="30" rx="6" fill="#2563EB"/>
      <ellipse cx="230" cy="96" rx="24" ry="8" fill="#1D4ED8"/>
      <path d="M206 81 Q230 89 254 81" stroke="#93C5FD" stroke-width="2" fill="none"/>
    </svg>`;
  }

  if (theme === "comm") {
    return `<svg class="banner-svg" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice">
      ${waves}${stars}
      <rect x="110" y="32" width="100" height="54" rx="14" fill="#0F766E"/>
      <polygon points="134,86 150,86 130,104" fill="#0F766E"/>
      <rect x="126" y="48" width="58" height="5" rx="2.5" fill="#CCFBF1"/>
      <rect x="126" y="60" width="40" height="5" rx="2.5" fill="#99F6E4"/>
      <rect x="172" y="58" width="80" height="42" rx="12" fill="#14B8A6"/>
      <polygon points="224,100 236,100 238,114" fill="#14B8A6"/>
      <circle cx="196" cy="79" r="4" fill="#FFFFFF"/>
      <circle cx="212" cy="79" r="4" fill="#FFFFFF"/>
      <circle cx="228" cy="79" r="4" fill="#FFFFFF"/>
    </svg>`;
  }

  return `<svg class="banner-svg" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice">
    ${waves}${stars}
    <rect x="122" y="34" width="116" height="72" rx="12" fill="#D97706"/>
    <rect x="130" y="44" width="100" height="52" rx="6" fill="#FFFBEB"/>
    <circle cx="156" cy="70" r="9" fill="#F59E0B"/>
    <circle cx="204" cy="58" r="8" fill="#5B46F6"/>
    <circle cx="204" cy="82" r="8" fill="#0D9488"/>
    <line x1="164" y1="67" x2="196" y2="60" stroke="#92400E" stroke-width="2.5"/>
    <line x1="164" y1="73" x2="196" y2="80" stroke="#92400E" stroke-width="2.5"/>
  </svg>`;
}

function renderIdentity() {
  const firstName = (appState.name || "Learner").trim().split(/\s+/)[0];
  const initials = (appState.name || "GS")
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() || "")
    .join("");

  document.getElementById("greeting-heading").textContent = `Welcome back, ${firstName}!`;
  document.getElementById("sidebar-user-name").textContent = appState.name;
  document.getElementById("sidebar-user-role").textContent = appState.role;
  document.getElementById("sidebar-avatar").textContent = initials || "GS";
}

function renderKpis() {
  const domains = Object.keys(appState.mastery);
  const completed = domains.filter(d => getGap(d) === 0).length;
  const inProgress = domains.filter(d => {
    const m = appState.mastery[d] || 0;
    return m > 0 && getGap(d) > 0;
  }).length;
  const gaps = domains.filter(d => getGap(d) > 0).length;
  const avg = Math.round(domains.reduce((sum, d) => sum + (appState.mastery[d] || 0), 0) / domains.length);

  const kpis = [
    {
      label: "Completed Courses",
      value: completed,
      sub: `of ${COURSES.length} courses`,
      tone: "green",
      stroke: "#16A34A",
      spark: "M2 22 L16 14 L30 18 L44 8 L58 12 L72 4",
      icon: `<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>`
    },
    {
      label: "In Progress",
      value: inProgress,
      sub: "Active courses",
      tone: "blue",
      stroke: "#2563EB",
      spark: "M2 20 L18 15 L32 19 L48 10 L62 14 L72 7",
      icon: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`
    },
    {
      label: "Skill Gaps",
      value: gaps,
      sub: "Below target",
      tone: "amber",
      stroke: "#D97706",
      spark: "M2 22 L18 12 L34 19 L50 14 L72 8",
      icon: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>`
    },
    {
      label: "Avg. Mastery",
      value: `${avg}%`,
      sub: `Across ${domains.length} skills`,
      tone: "purple",
      stroke: "#5B46F6",
      spark: "M2 22 L18 18 L34 13 L50 16 L72 5",
      icon: `<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>`
    }
  ];

  document.getElementById("kpi-grid").innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-top">
        <div class="kpi-icon ${k.tone}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${k.icon}</svg>
        </div>
        <span class="kpi-label">${k.label}</span>
      </div>
      <div class="kpi-bottom">
        <div>
          <div class="kpi-value">${k.value}</div>
          <div class="kpi-sub">${k.sub}</div>
        </div>
        <svg width="74" height="26" viewBox="0 0 74 26" fill="none">
          <path d="${k.spark}" stroke="${k.stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
  `).join("");
}

function buildCourseCard(course) {
  const gap = getGap(course.domain);
  const current = appState.mastery[course.domain] || 0;
  const isSaved = appState.savedIds.includes(course.id);
  const ctaText = current > 35 && gap > 0 ? "Continue Learning →" : "Start Learning →";

  return `
    <article class="course-card">
      <div class="card-banner ${course.theme}">
        ${getBannerSvg(course.theme)}
        <button class="bookmark-btn ${isSaved ? "saved" : ""}" data-bookmark="${course.id}" aria-label="Bookmark course">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <div class="card-meta-top">
          <span class="domain-pill ${course.theme}">${course.domain}</span>
          <span class="gap-label">${gap} pt gap</span>
        </div>
        <h3 class="card-title">${course.title}</h3>
        <div class="card-provider">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
          </svg>
          <span>${course.duration} &nbsp;•&nbsp; ${course.provider}</span>
        </div>
        <button class="card-cta" data-open-course="${course.id}">${ctaText}</button>
      </div>
    </article>
  `;
}

function renderCourses() {
  const sortedByGap = [...COURSES].sort((a, b) => getGap(b.domain) - getGap(a.domain));
  document.getElementById("recommendations-grid").innerHTML = sortedByGap.slice(0, 3).map(buildCourseCard).join("");

  const query = (document.getElementById("library-search")?.value || "").trim().toLowerCase();
  const filteredLib = sortedByGap.filter(c =>
    !query || c.title.toLowerCase().includes(query) || c.domain.toLowerCase().includes(query)
  );
  document.getElementById("library-grid").innerHTML = filteredLib.map(buildCourseCard).join("");

  const savedCourses = COURSES.filter(c => appState.savedIds.includes(c.id));
  document.getElementById("saved-grid").innerHTML = savedCourses.length
    ? savedCourses.map(buildCourseCard).join("")
    : `<p class="greeting-subtitle">No bookmarked courses yet. Click the bookmark icon on any course card to save it here.</p>`;
}

function renderCompetencies() {
  const html = Object.keys(appState.mastery).map(domain => {
    const current = appState.mastery[domain] || 0;
    const target = getTarget(domain);
    return `
      <div class="comp-row">
        <div class="comp-row-top">
          <span class="comp-name">${domain}</span>
          <span class="comp-score"><strong>${current}%</strong> &nbsp;/&nbsp; ${target}% target</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.min(100, current)}%"></div>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("competency-overview-list").innerHTML = html;
  document.getElementById("analytics-full-list").innerHTML = html;
}

function renderLearningPath() {
  const filter = appState.pathFilter;
  const list = [...COURSES]
    .filter(c => filter === "all" || c.track === filter)
    .sort((a, b) => getGap(b.domain) - getGap(a.domain));

  document.getElementById("path-subtitle").textContent =
    `Priority order for a ${appState.role}. Select a step to review notes and practice questions.`;

  document.getElementById("learning-path-list").innerHTML = list.map((c, idx) => {
    const gap = getGap(c.domain);
    const current = appState.mastery[c.domain] || 0;
    const status = gap === 0 ? "Completed" : current > 35 ? "In progress" : "Not started";
    return `
      <div class="path-row" data-open-course="${c.id}">
        <div class="path-left">
          <div class="path-step-badge">${idx + 1}</div>
          <div>
            <div class="card-title" style="margin-bottom: 2px;">${c.title}</div>
            <div class="gap-label">${gap} point gap &nbsp;•&nbsp; ${status}</div>
          </div>
        </div>
        <span>→</span>
      </div>
    `;
  }).join("");
}

function initQuizGenerator() {
  const select = document.getElementById("quiz-module-select");
  select.innerHTML = COURSES.map(c => `<option value="${c.id}">${c.title} (${c.domain})</option>`).join("");
}

function renderGeneratedQuiz(courseId, customText) {
  const course = COURSES.find(c => c.id === courseId) || COURSES[0];
  const questions = [...course.mcqs];

  if (customText && customText.trim().length > 20) {
    const snippet = customText.trim().slice(0, 90);
    questions.unshift({
      q: `Based on your uploaded excerpt ("${snippet}..."), which verification rule applies before official publication?`,
      options: [
        "Cross-check definitions, coverage, and metadata against authoritative circulars",
        "Publish unverified figures without source attribution",
        "Omit methodology notes from the final brief",
        "Skip stakeholder validation"
      ],
      answer: 0
    });
  }

  const stage = document.getElementById("quiz-stage");
  stage.innerHTML = questions.map((item, qIdx) => `
    <div class="mcq-card">
      <strong>Q${qIdx + 1}. ${item.q}</strong>
      <div class="mcq-options">
        ${item.options.map((opt, oIdx) => `
          <button type="button" class="mcq-opt" data-q="${qIdx}" data-opt="${oIdx}" data-ans="${item.answer}" data-domain="${course.domain}">
            ${opt}
          </button>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function switchView(viewId) {
  document.querySelectorAll(".nav-item[data-view]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
  document.querySelectorAll(".view-section").forEach(sec => {
    sec.classList.toggle("active", sec.id === `view-${viewId}`);
  });
  document.getElementById("sidebar").classList.remove("open");
}

function openCourseModal(courseId) {
  const course = COURSES.find(c => c.id === courseId);
  if (!course) return;

  document.getElementById("course-modal-banner").innerHTML =
    `<div class="card-banner ${course.theme}">${getBannerSvg(course.theme)}</div>`;
  document.getElementById("course-modal-title").textContent = course.title;
  document.getElementById("course-modal-meta").textContent =
    `${course.domain} • ${course.duration} • ${getGap(course.domain)} pt gap remaining`;
  document.getElementById("course-modal-notes").innerHTML =
    `<ul>${course.notes.map(n => `<li>${n}</li>`).join("")}</ul>`;
  document.getElementById("course-igot-link").href = course.igotUrl;
  document.getElementById("course-start-quiz-btn").onclick = () => {
    document.getElementById("course-modal-backdrop").classList.remove("open");
    switchView("quiz");
    document.getElementById("quiz-module-select").value = course.id;
    renderGeneratedQuiz(course.id, "");
  };

  document.getElementById("course-modal-backdrop").classList.add("open");
}

function refreshAll() {
  renderIdentity();
  renderKpis();
  renderCourses();
  renderCompetencies();
  renderLearningPath();
}

document.addEventListener("DOMContentLoaded", () => {
  initQuizGenerator();
  refreshAll();

  document.querySelectorAll(".nav-item[data-view]").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll("[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.nav));
  });

  document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("take-assessment-btn").addEventListener("click", () => {
    switchView("quiz");
    renderGeneratedQuiz(COURSES[0].id, "");
  });

  document.body.addEventListener("click", (e) => {
    const bookmarkBtn = e.target.closest("[data-bookmark]");
    if (bookmarkBtn) {
      const id = bookmarkBtn.dataset.bookmark;
      if (appState.savedIds.includes(id)) {
        appState.savedIds = appState.savedIds.filter(x => x !== id);
      } else {
        appState.savedIds.push(id);
      }
      saveState();
      renderCourses();
      return;
    }

    const openCourseBtn = e.target.closest("[data-open-course]");
    if (openCourseBtn) {
      openCourseModal(openCourseBtn.dataset.openCourse);
      return;
    }

    const mcqBtn = e.target.closest(".mcq-opt");
    if (mcqBtn) {
      const parent = mcqBtn.parentElement;
      if (parent.dataset.answered) return;
      parent.dataset.answered = "1";
      const chosen = Number(mcqBtn.dataset.opt);
      const ans = Number(mcqBtn.dataset.ans);
      parent.querySelectorAll(".mcq-opt").forEach((b, i) => {
        if (i === ans) b.classList.add("correct");
        else if (i === chosen) b.classList.add("wrong");
      });
      if (chosen === ans) {
        const domain = mcqBtn.dataset.domain;
        appState.mastery[domain] = Math.min(100, (appState.mastery[domain] || 0) + 5);
        saveState();
        refreshAll();
      }
    }
  });

  document.getElementById("library-search").addEventListener("input", renderCourses);
  document.querySelectorAll("#track-filter-pills .pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#track-filter-pills .pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      appState.pathFilter = pill.dataset.filter;
      renderLearningPath();
    });
  });

  document.getElementById("generate-quiz-btn").addEventListener("click", () => {
    renderGeneratedQuiz(
      document.getElementById("quiz-module-select").value,
      document.getElementById("quiz-source-text").value
    );
  });

  document.getElementById("tutor-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("tutor-input");
    const q = input.value.trim();
    if (!q) return;
    const feed = document.getElementById("tutor-feed");
    feed.innerHTML += `<div class="chat-msg user">${q.replace(/</g, "&lt;")}</div>`;
    input.value = "";

    const topGapDomain = Object.keys(appState.mastery).sort((a, b) => getGap(b) - getGap(a))[0];
    const reply = `For your current role (${appState.role}), your highest priority gap is ${topGapDomain} (${getGap(topGapDomain)} pts below target). Review its quick revision notes or practice MCQs in the Quiz Generator to increase mastery.`;
    feed.innerHTML += `<div class="chat-msg bot">${reply}</div>`;
    feed.scrollTop = feed.scrollHeight;
  });

  const profileModal = document.getElementById("profile-modal-backdrop");
  document.getElementById("open-profile-modal").addEventListener("click", () => {
    document.getElementById("profile-display-name").value = appState.name;
    document.getElementById("profile-role-select").value = appState.role;
    profileModal.classList.add("open");
  });
  document.getElementById("close-profile-modal").addEventListener("click", () => profileModal.classList.remove("open"));
  document.getElementById("close-course-modal").addEventListener("click", () => {
    document.getElementById("course-modal-backdrop").classList.remove("open");
  });

  document.getElementById("learner-profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    appState.name = document.getElementById("profile-display-name").value.trim() || "Learner";
    appState.role = document.getElementById("profile-role-select").value;
    saveState();
    refreshAll();
    profileModal.classList.remove("open");
  });

  document.getElementById("reset-sample-btn").addEventListener("click", () => {
    Object.keys(appState.mastery).forEach(k => { appState.mastery[k] = 0; });
    appState.savedIds = [];
    saveState();
    refreshAll();
    profileModal.classList.remove("open");
  });

  const devModal = document.getElementById("dev-modal-backdrop");
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "d") {
      e.preventDefault();
      document.getElementById("dev-api-url").value = localStorage.getItem("gyana_backend_url") || "";
      devModal.classList.add("open");
    }
  });
  document.getElementById("close-dev-modal").addEventListener("click", () => devModal.classList.remove("open"));
  document.getElementById("save-dev-config").addEventListener("click", () => {
    localStorage.setItem("gyana_backend_url", document.getElementById("dev-api-url").value.trim());
    devModal.classList.remove("open");
  });
});
