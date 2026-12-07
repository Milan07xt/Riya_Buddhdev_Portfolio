/* ==========================================================================
   Riya Buddhdev Portfolio — Shared Client-Side CMS Store & Admin Session
   ========================================================================== */

(() => {
  'use strict';

  const DATA_STORAGE_KEY = 'riya_portfolio_cms_v1';
  const AUTH_STORAGE_KEY = 'riya_admin_session_v1';
  const SUPABASE_CONFIG = (/** @type {any} */ (window)).PortfolioSupabaseConfig || {};
  const PORTFOLIO_ROW_KEY = 'portfolio';

  /** Local-development credentials used only when cloud sync is unconfigured. */
  const DEMO_CREDENTIALS = {
    username: '_riya_2805_',
    password: 'Riya_2805_',
  };

  /** @returns {Record<string, any>} */
  function createDefaultData() {
    return {
      profile: {
        name: 'Riya Buddhdev',
        role: 'Software Developer & Problem Solver',
        statusBadge: 'STATUS: OPEN TO SOFTWARE & INTERN ROLES',
        availabilityText: 'Open to Software & Internship Roles',
        heroTitleLine1: 'Building crisp software',
        heroTitleHighlight: 'with precision & clarity.',
        heroDescription:
          'Bachelor of Computer Applications developer crafting dependable web applications, clean frontend interfaces, and structured full-stack workflows.',
        portraitImage: 'images/riya-portrait.jpg',
        portraitAlt: 'Portrait of Riya Buddhdev, Software Developer',
        heroWindowLabel: 'riya.profile',
        heroWindowBadge: 'BCA • 2026',
        heroImageCaption: 'Dream. Code. Create.',
        buildsStat: '5+',
        buildsLabel: 'Completed Builds',
        yearsStat: '2+',
        yearsLabel: 'Years Coding',
        heroProjectsCta: 'Explore Projects',
        heroContactCta: 'Contact Me',
        heroResumeCta: 'View Resume',
        heroSocialsLabel: 'Connect',
        heroEmailLabel: 'Email',
        linkedinUrl: 'https://www.linkedin.com',
        githubUrl: 'https://github.com',
        aboutEyebrow: 'Who I Am',
        aboutHeading: 'Thoughtful code meets editorial craft.',
        aboutHeadingHighlight: 'editorial craft.',
        aboutBio:
          "I'm Riya Buddhdev, a Bachelor of Computer Applications student and software developer focused on building clean, intuitive, and dependable digital products. I enjoy breaking complex problems into structured, user-friendly solutions.",
        aboutQuote:
          'My workflow pairs analytical problem-solving with thoughtful interface design, maintainable code, and a drive to keep learning.',
        aboutFrameIndex: '01 / Profile',
        aboutFrameTagline: 'Full-Stack & UI',
        aboutTraits: ['Innovative', 'Dedicated', 'Team Player', 'Quick Learner'],
        aboutCtaLabel: 'Explore My Journey',
        contactEyebrow: "Let's Connect",
        contactHeading: "Let's Work",
        contactHeadingHighlight: 'Together.',
        contactIntro:
          'Have a project, internship, or collaboration in mind? Reach out directly or send a message below.',
        contactDirectTitle: 'Direct Channels',
        contactDirectIntro:
          'Prefer a direct platform? Connect via LinkedIn, browse code on GitHub, or message me using the form.',
        contactEmailValue: 'Send a Direct Message',
        contactPhoneValue: '97276 24577',
        contactLinkedinValue: 'Connect on LinkedIn',
        contactGithubValue: 'Explore Repositories',
        contactLocationValue: 'Open to Remote & On-site',
        contactFormTitle: 'Send a Message',
        contactFormIntro: "Select a topic and share a few details about what you're building.",
        contactTopicLabel: 'Topic',
        contactTopics: ['Internship / Role', 'Project Collaboration', 'Freelance', 'Say Hello'],
        contactNameLabel: 'Your Name',
        contactNamePlaceholder: 'Your full name',
        contactEmailFieldLabel: 'Email Address',
        contactEmailPlaceholder: 'you@example.com',
        contactMessageLabel: 'Message',
        contactMessagePlaceholder: 'Tell me about your project, role, or timeline...',
        contactSubmitLabel: 'Send Message',
      },
      skills: [
        { id: 'skill-python', name: 'Python', category: 'programming' },
        { id: 'skill-java', name: 'Java', category: 'programming' },
        { id: 'skill-js', name: 'JavaScript', category: 'programming' },
        { id: 'skill-react', name: 'React', category: 'web' },
        { id: 'skill-html', name: 'HTML', category: 'web' },
        { id: 'skill-css', name: 'CSS', category: 'web' },
        { id: 'skill-mysql', name: 'MySQL', category: 'database' },
        { id: 'skill-git', name: 'Git', category: 'tools' },
        { id: 'skill-github', name: 'GitHub', category: 'tools' },
        { id: 'skill-figma', name: 'Figma', category: 'tools' },
        { id: 'skill-problem', name: 'Problem Solving', category: 'professional' },
      ],
      projects: [
        {
          id: 'taskflow',
          title: 'TaskFlow',
          subtitle: 'Productivity Workspace',
          domain: 'taskflow.app',
          image: 'images/project-taskflow.jpg',
          imageAlt: 'TaskFlow productivity and task management web application preview',
          description:
            'A clean task-management application designed to simplify daily planning, organize priorities across columns, and keep team workflows visible in real time.',
          highlights: [
            'Structured board workflow with intuitive status tracking and priority tags',
            'Real-time cloud synchronization backed by Firebase',
            'Responsive, distraction-free UI styled with Tailwind CSS',
          ],
          tech: ['React', 'Firebase', 'Tailwind CSS'],
          githubUrl: 'https://github.com',
        },
        {
          id: 'healthtrack',
          title: 'HealthTrack',
          subtitle: 'Wellness Analytics',
          domain: 'healthtrack.dashboard',
          image: 'images/project-healthtrack.jpg',
          imageAlt: 'HealthTrack health monitoring dashboard preview',
          description:
            'A personal health monitoring dashboard for logging daily wellness metrics, spotting activity trends at a glance, and maintaining organized health records.',
          highlights: [
            'Modular Flask API routes with clean input validation',
            'Clear visual summaries for daily activity, sleep, and hydration check-ins',
            'Normalized MySQL database schema for consistent record storage',
          ],
          tech: ['Python', 'Flask', 'MySQL'],
          githubUrl: 'https://github.com',
        },
        {
          id: 'eshop',
          title: 'E-Shop',
          subtitle: 'E-Commerce Platform',
          domain: 'eshop.store',
          image: 'images/project-eshop.jpg',
          imageAlt: 'E-Shop modern online shopping platform preview',
          description:
            'A modern full-stack online storefront offering smooth product browsing, detailed item views, and a responsive shopping cart experience.',
          highlights: [
            'Component-driven React catalog with category browsing and product views',
            'Interactive cart state management and streamlined checkout flow',
            'Node.js backend API paired with MongoDB document storage',
          ],
          tech: ['React', 'Node.js', 'MongoDB'],
          githubUrl: 'https://github.com',
        },
      ],
      experiences: [
        {
          id: 'exp-abc-tech',
          role: 'Intern — Software Developer',
          organization: 'ABC Tech Solutions',
          period: '2025 — 2026',
          description:
            'Collaborated on production-oriented software tasks, applying clean coding practices, debugging workflows, and team-based feature delivery.',
          tags: ['Clean Coding Practices', 'Debugging Workflows', 'Team Feature Delivery'],
        },
      ],
      educations: [
        {
          id: 'edu-bca-noble',
          degree: 'Bachelor of Computer Applications (BCA)',
          institution: 'Noble University',
          period: '2023 — 2026',
          description:
            'Strengthening core computer science fundamentals across programming, databases, and web engineering through practical project work.',
          tags: ['Programming', 'Databases', 'Web Engineering'],
        },
      ],
      certificates: [
        {
          id: 'python-programming',
          title: 'Python Programming',
          organization: 'Coursera',
          year: '2026',
          focus:
            'Applied Python syntax, algorithmic problem solving, core data structures, and modular scripting.',
        },
        {
          id: 'web-development',
          title: 'Web Development',
          organization: 'Udemy',
          year: '2026',
          focus:
            'Responsive layout architecture, semantic HTML/CSS, interactive JavaScript, and modern frontend workflows.',
        },
        {
          id: 'data-science-basics',
          title: 'Data Science Basics',
          organization: 'Great Learning',
          year: '2026',
          focus:
            'Exploratory data analysis, structured analytical reasoning, and clear visual interpretation.',
        },
      ],
    };
  }

  /** @param {any} parsed */
  function mergeWithDefaults(parsed) {
    const defaults = createDefaultData();
    if (!parsed || typeof parsed !== 'object') return defaults;
    const profile = { ...defaults.profile, ...(parsed.profile || {}) };
    if (profile.contactPhoneValue === 'Available upon request') {
      profile.contactPhoneValue = defaults.profile.contactPhoneValue;
    }
    return {
      profile,
      skills: Array.isArray(parsed.skills) ? parsed.skills : defaults.skills,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : defaults.experiences,
      educations: Array.isArray(parsed.educations)
        ? parsed.educations
        : defaults.educations,
      certificates: Array.isArray(parsed.certificates)
        ? parsed.certificates
        : defaults.certificates,
    };
  }

  function loadPortfolioData() {
    try {
      const raw = localStorage.getItem(DATA_STORAGE_KEY);
      if (!raw) return createDefaultData();
      return mergeWithDefaults(JSON.parse(raw));
    } catch {
      return createDefaultData();
    }
  }

  function isCloudConfigured() {
    return Boolean(
      typeof SUPABASE_CONFIG.url === 'string' &&
      SUPABASE_CONFIG.url.trim() &&
      typeof SUPABASE_CONFIG.anonKey === 'string' &&
      SUPABASE_CONFIG.anonKey.trim()
    );
  }

  function getStorageStatus() {
    return isCloudConfigured() ? 'supabase' : 'local';
  }

  /** @param {string} path */
  function getSupabaseUrl(path) {
    return `${SUPABASE_CONFIG.url.replace(/\/+$/, '')}${path}`;
  }

  function getStoredAdminSession() {
    try {
      const raw =
        sessionStorage.getItem(AUTH_STORAGE_KEY) ||
        localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /**
   * @param {any} session
   * @param {boolean} remember
   */
  function storeAdminSession(session, remember) {
    const payload = JSON.stringify(session);
    try {
      if (remember) {
        localStorage.setItem(AUTH_STORAGE_KEY, payload);
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (error) {
      throw new Error('Could not save the admin session in this browser.');
    }
  }

  /**
   * @param {string} path
   * @param {RequestInit} [options]
   */
  async function supabaseRequest(path, options = {}) {
    const response = await fetch(getSupabaseUrl(path), {
      ...options,
      headers: {
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
        ...(options.headers || {}),
      },
    });
    if (!response.ok) {
      let detail = '';
      try {
        const body = await response.json();
        detail = body.message || body.msg || body.error_description || body.error || '';
      } catch {
        detail = '';
      }
      throw new Error(detail || `Supabase request failed (${response.status}).`);
    }
    const body = await response.text();
    return body ? JSON.parse(body) : null;
  }

  async function getValidAdminSession() {
    const session = getStoredAdminSession();
    if (!session || !session.access_token) {
      throw new Error('Sign in with your Supabase admin account before saving.');
    }

    if (Number(session.expires_at) > Date.now() / 1000 + 30) return session;
    if (!session.refresh_token) {
      logoutAdmin();
      throw new Error('Your admin session expired. Sign in again.');
    }

    const refreshed = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    const nextSession = {
      ...refreshed,
      authenticated: true,
      username: refreshed.user && refreshed.user.email,
      expires_at: refreshed.expires_at || Date.now() / 1000 + refreshed.expires_in,
    };
    storeAdminSession(nextSession, Boolean(localStorage.getItem(AUTH_STORAGE_KEY)));
    return nextSession;
  }

  async function initializePortfolioData() {
    if (!isCloudConfigured()) return loadPortfolioData();

    const rows = await supabaseRequest(
      `/rest/v1/portfolio_content?key=eq.${encodeURIComponent(PORTFOLIO_ROW_KEY)}&select=data&limit=1`
    );
    const normalized =
      Array.isArray(rows) && rows.length && rows[0].data
        ? mergeWithDefaults(rows[0].data)
        : createDefaultData();
    const serialized = JSON.stringify(normalized);
    if (localStorage.getItem(DATA_STORAGE_KEY) !== serialized) {
      localStorage.setItem(DATA_STORAGE_KEY, serialized);
      window.dispatchEvent(new CustomEvent('portfolio-data-updated', { detail: normalized }));
    }
    return normalized;
  }

  function hasCustomPortfolioData() {
    try {
      return Boolean(localStorage.getItem(DATA_STORAGE_KEY));
    } catch {
      return false;
    }
  }

  /** @param {any} data */
  async function savePortfolioData(data) {
    const normalized = mergeWithDefaults(data);
    if (isCloudConfigured()) {
      const session = await getValidAdminSession();
      await supabaseRequest('/rest/v1/portfolio_content?on_conflict=key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          key: PORTFOLIO_ROW_KEY,
          data: normalized,
          updated_at: new Date().toISOString(),
        }),
      });
    }
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(normalized));
    } catch (error) {
      throw new Error(
        isCloudConfigured()
          ? 'Cloud save succeeded, but the local browser cache could not be updated.'
          : 'Could not save changes in this browser. Check browser storage and try again.'
      );
    }
    window.dispatchEvent(new CustomEvent('portfolio-data-updated', { detail: normalized }));
    return { ok: true, source: getStorageStatus() };
  }

  async function resetPortfolioData() {
    const defaults = createDefaultData();
    await savePortfolioData(defaults);
    return defaults;
  }

  /**
   * @param {unknown} value
   * @param {string} prefix
   */
  function slugify(value, prefix) {
    const clean = String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return clean || `${prefix}-${Date.now()}`;
  }

  function isAdminAuthenticated() {
    const session = getStoredAdminSession();
    if (!session || session.authenticated !== true || !session.username) return false;
    return !isCloudConfigured() || Number(session.expires_at) > Date.now() / 1000;
  }

  function getAdminSession() {
    return getStoredAdminSession();
  }

  /**
   * @param {string} username
   * @param {string} password
   * @param {boolean} [remember]
   */
  async function loginAdmin(username, password, remember = false) {
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');
    if (isCloudConfigured()) {
      try {
        const response = await supabaseRequest('/auth/v1/token?grant_type=password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanUser, password: cleanPass }),
        });
        storeAdminSession(
          {
            ...response,
            authenticated: true,
            username: response.user && response.user.email,
            expires_at: response.expires_at || Date.now() / 1000 + response.expires_in,
          },
          remember
        );
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : 'Supabase sign-in failed.',
        };
      }
    }

    if (
      cleanUser === DEMO_CREDENTIALS.username &&
      cleanPass === DEMO_CREDENTIALS.password
    ) {
      const payload = JSON.stringify({
        authenticated: true,
        username: DEMO_CREDENTIALS.username,
        loggedInAt: new Date().toISOString(),
      });
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
        if (remember) {
          localStorage.setItem(AUTH_STORAGE_KEY, payload);
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      } catch {
        // Ignore storage restrictions
      }
      return { ok: true };
    }
    return { ok: false, error: 'Invalid username or password.' };
  }

  function logoutAdmin() {
    const session = getStoredAdminSession();
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    if (isCloudConfigured() && session && session.access_token) {
      supabaseRequest('/auth/v1/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).catch((error) => console.error('Could not revoke Supabase admin session:', error));
    }
  }

  (/** @type {any} */ (window)).PortfolioStore = {
    DEMO_CREDENTIALS,
    createDefaultData,
    loadPortfolioData,
    initializePortfolioData,
    hasCustomPortfolioData,
    isCloudConfigured,
    getStorageStatus,
    savePortfolioData,
    resetPortfolioData,
    slugify,
    isAdminAuthenticated,
    getAdminSession,
    loginAdmin,
    logoutAdmin,
  };
})();
