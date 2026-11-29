/* ==========================================================================
   Riya Buddhdev Portfolio — Vanilla JavaScript Interactions
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Portfolio Structured Data (for interactive modals & dynamic resume)
     ------------------------------------------------------------------------ */
  /**
   * @typedef {Object} ProjectItem
   * @property {string} title
   * @property {string} subtitle
   * @property {string} image
   * @property {string} imageAlt
   * @property {string} description
   * @property {string[]} highlights
   * @property {string[]} tech
   * @property {string} githubUrl
   */

  /** @type {Record<string, ProjectItem>} */
  const PROJECTS = {
    taskflow: {
      title: 'TaskFlow',
      subtitle: 'Productivity Workspace',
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
    healthtrack: {
      title: 'HealthTrack',
      subtitle: 'Wellness Analytics',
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
    eshop: {
      title: 'E-Shop',
      subtitle: 'E-Commerce Platform',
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
  };

  /**
   * @typedef {Object} CertificateItem
   * @property {string} title
   * @property {string} organization
   * @property {string} year
   * @property {string} focus
   */

  /** @type {Record<string, CertificateItem>} */
  const CERTIFICATES = {
    'python-programming': {
      title: 'Python Programming',
      organization: 'Coursera',
      year: '2026',
      focus:
        'Applied Python syntax, algorithmic problem solving, core data structures, and modular scripting.',
    },
    'web-development': {
      title: 'Web Development',
      organization: 'Udemy',
      year: '2026',
      focus:
        'Responsive layout architecture, semantic HTML/CSS, interactive JavaScript, and modern frontend workflows.',
    },
    'data-science-basics': {
      title: 'Data Science Basics',
      organization: 'Great Learning',
      year: '2026',
      focus:
        'Exploratory data analysis, structured analytical reasoning, and clear visual interpretation.',
    },
  };

  /* ------------------------------------------------------------------------
     1. Sticky Glass Navbar & Active Section Tracking
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  const trackedSections = document.querySelectorAll(
    'main section[id], article[id="education"]'
  );
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-38% 0px -50% 0px', threshold: 0.01 }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     1b. Recruiter Mode Pop-Up Menu & Fast-Scan Toggle
     ------------------------------------------------------------------------ */
  const recruiterToggleBtns = document.querySelectorAll('[data-recruiter-toggle]');
  const fastScanBtn = document.getElementById('recruiter-fastscan-btn');

  /** @param {boolean} enabled */
  function setRecruiterMode(enabled) {
    document.body.classList.toggle('recruiter-mode', enabled);
    recruiterToggleBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(enabled));
      const label = btn.querySelector('.recruiter-label');
      if (label) {
        label.textContent = enabled ? 'Recruiter Mode: ON' : 'Recruiter Mode';
      }
    });
    if (fastScanBtn) {
      fastScanBtn.setAttribute('aria-pressed', String(enabled));
      fastScanBtn.textContent = enabled ? 'Active' : 'Off';
    }
    try {
      sessionStorage.setItem('riya_recruiter_mode', enabled ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }

  recruiterToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setMobileMenu(false);
      openModal('recruiter-modal');
    });
  });

  if (fastScanBtn) {
    fastScanBtn.addEventListener('click', () => {
      const nextState = !document.body.classList.contains('recruiter-mode');
      setRecruiterMode(nextState);
    });
  }

  document.querySelectorAll('[data-recruiter-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      closeAllModals();
    });
  });

  try {
    if (sessionStorage.getItem('riya_recruiter_mode') === '1') {
      setRecruiterMode(true);
    }
  } catch {
    // Ignore storage restrictions
  }

  /* ------------------------------------------------------------------------
     2. Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  /** @param {boolean} open */
  function setMobileMenu(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.style.display = open ? 'none' : 'block';
      menuIconClose.style.display = open ? 'block' : 'none';
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = Boolean(mobileDrawer && mobileDrawer.classList.contains('open'));
      setMobileMenu(!isOpen);
    });
  }

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal-section');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3b. Top Scroll Progress, Timeline Progress & Pointer Spotlight
     ------------------------------------------------------------------------ */
  const scrollProgressEl = document.getElementById('scroll-progress');
  const timelineEl = document.getElementById('experience-timeline');
  const timelineProgressEl = document.getElementById('timeline-progress');

  function updateScrollEffects() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgressEl && docHeight > 0) {
      const pct = Math.min(1, Math.max(0, window.scrollY / docHeight));
      scrollProgressEl.style.transform = `scaleX(${pct})`;
    }

    if (timelineEl && timelineProgressEl) {
      const rect = timelineEl.getBoundingClientRect();
      const viewportTrigger = window.innerHeight * 0.72;
      const elapsed = viewportTrigger - rect.top;
      const ratio = Math.min(1, Math.max(0, elapsed / Math.max(1, rect.height)));
      timelineProgressEl.style.height = `${Math.round(ratio * 100)}%`;
    }
  }

  updateScrollEffects();
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  window.addEventListener('resize', updateScrollEffects, { passive: true });

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    if (!(card instanceof HTMLElement)) return;
    card.addEventListener('pointermove', (event) => {
      if (!(event instanceof PointerEvent)) return;
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });

  /* 3D Perspective Tilt on Showcase Frames & Portrait Cards */
  document
    .querySelectorAll('.project-browser-frame, .about-card-wrap')
    .forEach((surface) => {
      if (!(surface instanceof HTMLElement)) return;
      surface.classList.add('tilt-surface');

      surface.addEventListener('pointermove', (event) => {
        if (!(event instanceof PointerEvent)) return;
        const rect = surface.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        surface.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
        surface.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
      });

      surface.addEventListener('pointerleave', () => {
        surface.style.setProperty('--rx', '0deg');
        surface.style.setProperty('--ry', '0deg');
      });
    });

  /* Magnetic Pull Physics on Primary CTAs, Social Pills & Back-to-Top */
  document
    .querySelectorAll('.btn-primary, .btn-white, .back-to-top, .social-pill, .footer-social-btn')
    .forEach((btn) => {
    if (!(btn instanceof HTMLElement)) return;

    btn.addEventListener('pointermove', (event) => {
      if (!(event instanceof PointerEvent)) return;
      const rect = btn.getBoundingClientRect();
      const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      btn.style.setProperty('--tx', `${dx.toFixed(1)}px`);
      btn.style.setProperty('--ty', `${dy.toFixed(1)}px`);
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.setProperty('--tx', '0px');
      btn.style.setProperty('--ty', '0px');
    });
  });

  /* ------------------------------------------------------------------------
     3c. Skills Category Filter Tabs
     ------------------------------------------------------------------------ */
  const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
  const skillCategoryCards = document.querySelectorAll('[data-skill-category]');

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-skill-filter') || 'all';

      skillFilterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      skillCategoryCards.forEach((card) => {
        const cat = card.getAttribute('data-skill-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
        card.classList.toggle('is-filtered-single', show && filter !== 'all');
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Modal Helpers
     ------------------------------------------------------------------------ */
  const allModals = document.querySelectorAll('.modal-backdrop');

  /** @param {string} modalId */
  function openModal(modalId) {
    closeAllModals();
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    allModals.forEach((m) => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  allModals.forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeAllModals();
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllModals();
  });

  /* Project Preview Modal */
  const projModalTitle = document.getElementById('project-modal-title');
  const projModalImg = document.getElementById('project-modal-img');
  const projModalSub = document.getElementById('project-modal-subtitle');
  const projModalDesc = document.getElementById('project-modal-desc');
  const projModalHighlights = document.getElementById('project-modal-highlights');
  const projModalTech = document.getElementById('project-modal-tech');
  const projModalGithub = document.getElementById('project-modal-github');

  document.querySelectorAll('[data-project-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-project-id');
      const project = id ? PROJECTS[id] : null;
      if (!project) return;

      if (projModalTitle) projModalTitle.textContent = `${project.title} — Live Preview`;
      if (projModalImg instanceof HTMLImageElement) {
        projModalImg.src = project.image;
        projModalImg.alt = project.imageAlt;
      }
      if (projModalSub) projModalSub.textContent = project.subtitle;
      if (projModalDesc) projModalDesc.textContent = project.description;
      if (projModalGithub instanceof HTMLAnchorElement) {
        projModalGithub.href = project.githubUrl;
      }

      if (projModalHighlights) {
        projModalHighlights.innerHTML = '';
        project.highlights.forEach((text) => {
          const li = document.createElement('li');
          li.className = 'modal-highlight-item';
          li.innerHTML =
            '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
          const span = document.createElement('span');
          span.textContent = text;
          li.appendChild(span);
          projModalHighlights.appendChild(li);
        });
      }

      if (projModalTech) {
        projModalTech.innerHTML = '';
        project.tech.forEach((tag) => {
          const span = document.createElement('span');
          span.className = 'tech-badge';
          span.textContent = tag;
          projModalTech.appendChild(span);
        });
      }

      openModal('project-modal');
    });
  });

  /* Certificate Modal */
  const certTitle = document.getElementById('cert-modal-name');
  const certOrg = document.getElementById('cert-modal-org');
  const certYear = document.getElementById('cert-modal-year');
  const certFocus = document.getElementById('cert-modal-focus');

  document.querySelectorAll('[data-cert-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cert-id');
      const cert = id ? CERTIFICATES[id] : null;
      if (!cert) return;

      if (certTitle) certTitle.textContent = cert.title;
      if (certOrg) certOrg.textContent = cert.organization;
      if (certYear) certYear.textContent = cert.year;
      if (certFocus) certFocus.textContent = cert.focus;

      openModal('certificate-modal');
    });
  });

  /* Contact Modal */
  const contactForm = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success');
  const contactSuccessText = document.getElementById('contact-success-text');

  function resetContactForm() {
    if (contactForm instanceof HTMLFormElement) {
      contactForm.reset();
      contactForm.style.display = 'grid';
    }
    if (contactSuccess) contactSuccess.style.display = 'none';
  }

  document.querySelectorAll('[data-open-contact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetContactForm();
      openModal('contact-modal');
    });
  });

  if (contactForm instanceof HTMLFormElement) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = document.getElementById('contact-name');
      const senderName = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : '';
      if (!senderName) return;

      contactForm.style.display = 'none';
      if (contactSuccessText) {
        contactSuccessText.textContent = `Thank you, ${senderName}. Your message for Riya Buddhdev has been recorded in this session preview.`;
      }
      if (contactSuccess) contactSuccess.style.display = 'block';
    });
  }

  /* Resume Modal & Download */
  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMobileMenu(false);
      openModal('resume-modal');
    });
  });

  const downloadResumeBtn = document.getElementById('download-resume-file');
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener('click', () => {
      const resumeHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Riya Buddhdev — Resume</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #151233; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.55; }
  h1 { margin: 0; font-size: 28px; color: #4C1D95; }
  .role { font-size: 15px; font-weight: 600; color: #6D28D9; margin-top: 4px; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: #4C1D95; border-bottom: 1.5px solid #DDD6FE; padding-bottom: 4px; margin-top: 24px; }
  .item { margin-bottom: 12px; }
  .item-title { font-weight: 700; }
  .meta { color: #64748B; font-size: 13px; }
  ul { margin: 6px 0 0 18px; }
</style>
</head>
<body>
  <h1>Riya Buddhdev</h1>
  <div class="role">Software Developer &amp; Problem Solver</div>
  <p>Bachelor of Computer Applications student and software developer focused on clean, intuitive web applications and thoughtful problem solving.</p>
  <h2>Education &amp; Experience</h2>
  <div class="item">
    <div class="item-title">Bachelor of Computer Applications (BCA) — Noble University</div>
    <div class="meta">2023 — 2026</div>
    <div>Strengthening core computer science fundamentals across programming, databases, and web engineering through practical project work.</div>
  </div>
  <div class="item">
    <div class="item-title">Intern — Software Developer — ABC Tech Solutions</div>
    <div class="meta">2025 — 2026</div>
    <div>Collaborated on production-oriented software tasks, applying clean coding practices, debugging workflows, and team-based feature delivery.</div>
  </div>
  <h2>Technical Skills</h2>
  <ul>
    <li><strong>Programming:</strong> Python, Java, JavaScript</li>
    <li><strong>Web Development:</strong> React, HTML, CSS</li>
    <li><strong>Database:</strong> MySQL</li>
    <li><strong>Tools &amp; Design:</strong> Git, GitHub, Figma</li>
    <li><strong>Professional Skills:</strong> Problem Solving</li>
  </ul>
  <h2>Featured Projects</h2>
  <div class="item"><div class="item-title">TaskFlow (React, Firebase, Tailwind CSS)</div><div>Productivity/task-management application.</div></div>
  <div class="item"><div class="item-title">HealthTrack (Python, Flask, MySQL)</div><div>Health monitoring/dashboard application.</div></div>
  <div class="item"><div class="item-title">E-Shop (React, Node.js, MongoDB)</div><div>Modern online shopping platform.</div></div>
  <h2>Certifications</h2>
  <ul>
    <li>Python Programming — Coursera (2026)</li>
    <li>Web Development — Udemy (2026)</li>
    <li>Data Science Basics — Great Learning (2026)</li>
  </ul>
  <h2>Achievements</h2>
  <ul>
    <li>Hackathon Winner (TechFest 2026)</li>
    <li>Dean's Merit List (2025)</li>
    <li>Open Source Contributor</li>
  </ul>
</body>
</html>`;

      const blob = new Blob([resumeHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Riya_Buddhdev_Resume.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  }

  const printResumeBtn = document.getElementById('print-resume-btn');
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => window.print());
  }

  /* ------------------------------------------------------------------------
     6. Back to Top
     ------------------------------------------------------------------------ */
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();

