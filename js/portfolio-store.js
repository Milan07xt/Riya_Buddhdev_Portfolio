/* ==========================================================================
   Riya Buddhdev Portfolio — Shared Client-Side CMS Store & Admin Session
   ========================================================================== */

(() => {
  'use strict';

  const DATA_STORAGE_KEY = 'riya_portfolio_cms_v1';
  const AUTH_STORAGE_KEY = 'riya_admin_session_v1';
  const SYNC_CHANNEL_NAME = 'riya_portfolio_sync';

  /** @param {Record<string, any>} payload */
  function broadcastUpdate(payload) {
    window.dispatchEvent(new CustomEvent('portfolio-data-updated', { detail: payload }));
    try {
      if (typeof BroadcastChannel === 'function') {
        const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.postMessage(payload);
        channel.close();
      }
    } catch {
      // Ignore BroadcastChannel unavailability (e.g. restricted contexts)
    }
  }

  /** Local admin credentials for this client-side admin portal. */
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
          image: '',
          focus:
            'Applied Python syntax, algorithmic problem solving, core data structures, and modular scripting.',
        },
        {
          id: 'web-development',
          title: 'Web Development',
          organization: 'Udemy',
          year: '2026',
          image: '',
          focus:
            'Responsive layout architecture, semantic HTML/CSS, interactive JavaScript, and modern frontend workflows.',
        },
        {
          id: 'data-science-basics',
          title: 'Data Science Basics',
          organization: 'Great Learning',
          year: '2026',
          image: '',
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
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      throw new Error('Could not save changes in this browser. Check browser storage and try again.');
    }
    broadcastUpdate(normalized);
    return { ok: true, source: 'local' };
  }

  async function resetPortfolioData() {
    try {
      localStorage.removeItem(DATA_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    const defaults = createDefaultData();
    broadcastUpdate(defaults);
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
    return Boolean(session && session.authenticated === true && session.username);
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
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  (/** @type {any} */ (window)).PortfolioStore = {
    DEMO_CREDENTIALS,
    createDefaultData,
    loadPortfolioData,
    hasCustomPortfolioData,
    savePortfolioData,
    resetPortfolioData,
    slugify,
    isAdminAuthenticated,
    getAdminSession,
    loginAdmin,
    logoutAdmin,
  };
})();
