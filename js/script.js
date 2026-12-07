/* ==========================================================================
   Riya Buddhdev Portfolio — Interactive Behavior & Theme Controller
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Portfolio Structured Data & Optional Shared CMS Hydration
     ------------------------------------------------------------------------ */
  const store = (/** @type {any} */ (window)).PortfolioStore || null;
  let cmsData = store ? store.loadPortfolioData() : null;

  /** @param {unknown} value */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** @param {Array<Record<string, any>>} items */
  function buildIndexedMap(items) {
    /** @type {Record<string, any>} */
    const map = {};
    if (!Array.isArray(items)) return map;
    items.forEach((item) => {
      if (item && item.id) map[item.id] = item;
    });
    return map;
  }

  /** @type {Record<string, any>} */
  const PROJECTS = cmsData
    ? buildIndexedMap(cmsData.projects)
    : {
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

  /** @type {Record<string, any>} */
  const CERTIFICATES = cmsData
    ? buildIndexedMap(cmsData.certificates)
    : {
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

  const SKILL_CATEGORY_META = [
    { key: 'programming', title: 'Programming', desc: 'Languages & problem-solving', wide: true },
    { key: 'web', title: 'Web Development', desc: 'Frontend architecture', wide: false },
    { key: 'database', title: 'Database', desc: 'Structured persistence', wide: false },
    { key: 'tools', title: 'Tools & Design', desc: 'Versioning & UI workflows', wide: false },
    { key: 'professional', title: 'Professional', desc: 'Engineering mindset', wide: false },
  ];

  const FALLBACK_SKILL_SVG =
    '<svg viewBox="0 0 32 32" fill="none"><rect x="4" y="4" width="24" height="24" rx="6" fill="#CCFBF1"/><path d="m13 12-4 4 4 4m6-8 4 4-4 4m-2.5-10-3 12" stroke="#0F766E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const RECRUITER_COPY_REWRITES = new Map([
    [
      'My workflow pairs analytical problem-solving with thoughtful interface design, maintainable code, and a drive to keep learning.',
      'Software developer focused on building clear, dependable applications. Combines analytical problem-solving with thoughtful interface design, maintainable code, and a commitment to continuous learning.',
    ],
    [
      'Collaborated on production-oriented software tasks, applying clean coding practices, debugging workflows, and team-based feature delivery.',
      'Contributed to software delivery through clean implementation, systematic debugging, and collaborative feature work.',
    ],
    [
      'Strengthening core computer science fundamentals across programming, databases, and web engineering through practical project work.',
      'Built a foundation in programming, databases, and web engineering through focused coursework and practical project work.',
    ],
  ]);

  function polishRecruiterCopy(value) {
    const text = String(value || '').trim();
    return RECRUITER_COPY_REWRITES.get(text) || text;
  }

  /** @type {Record<string, string> | null} */
  let INITIAL_SKILL_ICON_MAP = null;

  function getSkillIconMap() {
    if (INITIAL_SKILL_ICON_MAP) return INITIAL_SKILL_ICON_MAP;
    /** @type {Record<string, string>} */
    const iconMap = {};
    document.querySelectorAll('.skills-dashboard .skill-tile').forEach((tile) => {
      const nameEl = tile.querySelector('.skill-name');
      const boxEl = tile.querySelector('.skill-icon-box');
      if (nameEl && boxEl) {
        iconMap[(nameEl.textContent || '').trim().toLowerCase()] = boxEl.innerHTML;
      }
    });
    INITIAL_SKILL_ICON_MAP = iconMap;
    return INITIAL_SKILL_ICON_MAP;
  }

  /** @param {string} name */
  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'RB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  /** @param {boolean} [force] */
  function hydratePortfolioFromStore(force = false) {
    if (!store || !cmsData || (!force && !store.hasCustomPortfolioData())) return;

    const { profile, skills, projects, experiences, educations, certificates } = cmsData;
    const skillIconMap = getSkillIconMap();
    const safeName = String(profile.name || 'Riya Buddhdev').trim();
    const safeRole = String(profile.role || 'Software Developer').trim();

    document.title = `${safeName} | ${safeRole}`;
    document.querySelectorAll('.brand-name, .footer-brand-name').forEach((el) => {
      el.textContent = safeName;
    });
    document.querySelectorAll('.brand-mark').forEach((el) => {
      el.textContent = getInitials(safeName);
    });
    const footerCopy = document.querySelector('.footer-copy');
    if (footerCopy) {
      footerCopy.textContent = `© 2026 ${safeName}. All rights reserved.`;
    }
    const certRecipient = document.querySelector('.cert-modal-recipient strong');
    if (certRecipient) certRecipient.textContent = safeName;

    // 1. Hero, About, and Contact profile content
    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element && value !== undefined && value !== null) element.textContent = String(value);
    };

    const kickerText = document.getElementById('hero-status-text');
    if (kickerText && profile.statusBadge) kickerText.textContent = profile.statusBadge;

    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
      heroTitle.innerHTML = `${escapeHtml(profile.heroTitleLine1)} <span class="hero-title-gradient">${escapeHtml(profile.heroTitleHighlight)}</span>`;
    }

    const monoTag = document.querySelector('.hero-mono-tag');
    if (monoTag) monoTag.textContent = `[ ${profile.name} — ${profile.role} ]`;

    const heroDesc = document.querySelector('.hero-description');
    if (heroDesc && profile.heroDescription) heroDesc.textContent = profile.heroDescription;

    const portraitImage = String(profile.portraitImage || 'images/riya-portrait.jpg');
    document.querySelectorAll('[data-profile-image]').forEach((image) => {
      image.setAttribute('src', portraitImage);
      image.setAttribute('alt', String(profile.portraitAlt || `${profile.name} portrait`));
    });

    setText('hero-window-label', profile.heroWindowLabel);
    setText('hero-window-badge', profile.heroWindowBadge);
    setText('hero-image-caption', profile.heroImageCaption);
    setText('hero-projects-cta', profile.heroProjectsCta);
    setText('hero-contact-cta', profile.heroContactCta);
    setText('hero-resume-cta', profile.heroResumeCta);
    setText('hero-socials-label', profile.heroSocialsLabel);
    setText('hero-email-label', profile.heroEmailLabel);

    const statValues = document.querySelectorAll('.hero-bento-stats .hero-stat-value');
    if (statValues[0] && profile.buildsStat) statValues[0].textContent = profile.buildsStat;
    if (statValues[1] && profile.yearsStat) statValues[1].textContent = profile.yearsStat;
    setText('hero-builds-label', profile.buildsLabel);
    setText('hero-years-label', profile.yearsLabel);

    document.querySelectorAll('[data-profile-link]').forEach((link) => {
      const network = link.getAttribute('data-profile-link');
      const destination = network === 'linkedin' ? profile.linkedinUrl : network === 'github' ? profile.githubUrl : '';
      let safeDestination = '';
      try {
        const parsedUrl = new URL(String(destination || ''));
        if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
          safeDestination = parsedUrl.href;
        }
      } catch {
        safeDestination = '';
      }

      if (safeDestination) {
        link.setAttribute('href', safeDestination);
        link.removeAttribute('aria-disabled');
      } else {
        link.removeAttribute('href');
        link.setAttribute('aria-disabled', 'true');
      }
    });

    const aboutCaptionName = document.querySelector('.about-caption-name');
    if (aboutCaptionName) aboutCaptionName.textContent = profile.name;
    const aboutCaptionRole = document.querySelector('.about-caption-role');
    if (aboutCaptionRole) aboutCaptionRole.textContent = profile.role;
    setText('about-eyebrow', profile.aboutEyebrow);
    setText('about-frame-index', profile.aboutFrameIndex);
    setText('about-frame-tagline', profile.aboutFrameTagline);
    setText('about-cta-label', profile.aboutCtaLabel);

    const aboutHeadingEl = document.getElementById('about-heading');
    if (aboutHeadingEl && profile.aboutHeading) {
      const heading = String(profile.aboutHeading);
      const highlight = String(profile.aboutHeadingHighlight || '');
      const highlightIndex = highlight ? heading.lastIndexOf(highlight) : -1;
      if (highlightIndex >= 0) {
        aboutHeadingEl.innerHTML = `${escapeHtml(heading.slice(0, highlightIndex))}<em>${escapeHtml(highlight)}</em>${escapeHtml(heading.slice(highlightIndex + highlight.length))}`;
      } else {
        aboutHeadingEl.textContent = heading;
      }
    }

    const aboutBioEl = document.getElementById('about-bio');
    if (aboutBioEl && profile.aboutBio) aboutBioEl.textContent = profile.aboutBio;

    const aboutQuoteEl = document.getElementById('about-quote');
    if (aboutQuoteEl && profile.aboutQuote) aboutQuoteEl.textContent = profile.aboutQuote;

    const aboutTraitsEl = document.getElementById('about-traits');
    if (aboutTraitsEl) {
      const traitIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>';
      const traits = Array.isArray(profile.aboutTraits) ? profile.aboutTraits : [];
      aboutTraitsEl.innerHTML = traits
        .map((trait, index) => `<span class="trait-badge stagger-item" style="--stagger: ${index}">${traitIcon}<span>${escapeHtml(trait)}</span></span>`)
        .join('');
    }

    setText('contact-availability', profile.availabilityText);
    setText('contact-eyebrow', profile.contactEyebrow);
    setText('contact-intro', profile.contactIntro);
    setText('contact-direct-title', profile.contactDirectTitle);
    setText('contact-direct-intro', profile.contactDirectIntro);
    setText('contact-email-value', profile.contactEmailValue);
    setText('contact-phone-value', profile.contactPhoneValue);
    const phoneLink = document.getElementById('contact-phone-link');
    if (phoneLink) {
      const phoneValue = String(profile.contactPhoneValue || '');
      const telNumber = phoneValue.replace(/[^\d+]/g, '');
      if (telNumber.replace(/\D/g, '').length >= 7) {
        phoneLink.setAttribute('href', `tel:${telNumber}`);
        phoneLink.setAttribute('aria-label', `Call ${phoneValue}`);
        phoneLink.removeAttribute('aria-disabled');
      } else {
        phoneLink.removeAttribute('href');
        phoneLink.setAttribute('aria-disabled', 'true');
      }
    }
    setText('contact-linkedin-value', profile.contactLinkedinValue);
    setText('contact-github-value', profile.contactGithubValue);
    setText('contact-location-value', profile.contactLocationValue);
    setText('contact-form-title', profile.contactFormTitle);
    setText('contact-form-intro', profile.contactFormIntro);
    setText('contact-topic-label', profile.contactTopicLabel);
    setText('contact-name-label', profile.contactNameLabel);
    setText('contact-email-label', profile.contactEmailFieldLabel);
    setText('contact-message-label', profile.contactMessageLabel);
    setText('contact-submit-label', profile.contactSubmitLabel);

    const contactHeadingEl = document.getElementById('contact-heading');
    if (contactHeadingEl) {
      contactHeadingEl.innerHTML = `${escapeHtml(profile.contactHeading)} <em>${escapeHtml(profile.contactHeadingHighlight)}</em>`;
    }

    const nameInput = document.getElementById('inline-contact-name');
    if (nameInput) nameInput.setAttribute('placeholder', String(profile.contactNamePlaceholder || ''));
    const emailInput = document.getElementById('inline-contact-email');
    if (emailInput) emailInput.setAttribute('placeholder', String(profile.contactEmailPlaceholder || ''));
    const messageInput = document.getElementById('inline-contact-message');
    if (messageInput) messageInput.setAttribute('placeholder', String(profile.contactMessagePlaceholder || ''));

    const contactTopicsEl = document.getElementById('contact-topic-options');
    if (contactTopicsEl) {
      const topics = Array.isArray(profile.contactTopics) ? profile.contactTopics.filter(Boolean) : [];
      contactTopicsEl.innerHTML = topics
        .map((topic, index) => `<button type="button" class="topic-chip${index === 0 ? ' active' : ''}" data-topic-chip="${escapeHtml(topic)}">${escapeHtml(topic)}</button>`)
        .join('');
      contactTopicsEl.setAttribute('aria-label', String(profile.contactTopicLabel || 'Inquiry topic'));
    }

    // 2. Skills Dashboard
    const skillsDashboard = document.querySelector('.skills-dashboard');
    if (skillsDashboard) {
      skillsDashboard.innerHTML = SKILL_CATEGORY_META.map((cat, idx) => {
        const catSkills = skills.filter((/** @type {any} */ s) => s.category === cat.key);
        const countLabel = String(catSkills.length).padStart(2, '0');
        const tilesHtml = catSkills.length
          ? catSkills
              .map((/** @type {any} */ skill, /** @type {number} */ skillIndex) => {
                const iconHtml =
                  skillIconMap[String(skill.name || '').toLowerCase()] || FALLBACK_SKILL_SVG;
                return `<div class="skill-tile" style="--skill-index: ${skillIndex}"><span class="skill-icon-box" aria-hidden="true">${iconHtml}</span><span class="skill-name">${escapeHtml(skill.name)}</span></div>`;
              })
              .join('')
          : '<p class="timeline-desc">No skills listed in this category yet.</p>';

        return `<div class="editorial-card skill-group-card ${cat.wide ? 'skill-span-wide ' : ''}stagger-item" data-skill-category="${cat.key}" style="--stagger: ${idx}">
          <div class="skill-group-head">
            <div>
              <h3 class="skill-group-title">${escapeHtml(cat.title)}</h3>
              <p class="skill-group-desc">${escapeHtml(cat.desc)}</p>
            </div>
            <span class="skill-count">${countLabel}<small>skills</small></span>
          </div>
          <div class="skill-items-grid">${tilesHtml}</div>
        </div>`;
      }).join('');
    }

    // 3. Projects Showcase
    const projectsShowcase = document.querySelector('.projects-showcase');
    if (projectsShowcase) {
      projectsShowcase.innerHTML = projects.length
        ? projects
            .map((/** @type {any} */ project, /** @type {number} */ idx) => {
              const num = String(idx + 1).padStart(2, '0');
              const isReverse = idx % 2 === 1;
              const imgSrc = project.image || 'images/project-taskflow.jpg';
              const domainLabel = project.domain || `${project.id || 'project'}.app`;
              const techHtml = (project.tech || [])
                .map((/** @type {string} */ tag) => `<span class="tech-badge">${escapeHtml(tag)}</span>`)
                .join('');
              const bulletsHtml = (project.highlights || [])
                .map((/** @type {string} */ item) => `<li>${escapeHtml(item)}</li>`)
                .join('');

              return `<article class="editorial-card project-row ${isReverse ? 'project-row--reverse ' : ''}stagger-item" style="--stagger: ${idx}">
                <div class="project-browser-frame">
                  <div class="browser-chrome" aria-hidden="true">
                    <span class="browser-dots"><i></i><i></i><i></i></span>
                    <span class="browser-pill">${escapeHtml(domainLabel)}</span>
                  </div>
                  <div class="project-media">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.imageAlt || `${project.title} preview`)}" class="project-img" />
                    <button type="button" data-project-id="${escapeHtml(project.id)}" class="project-quick-preview">
                      <span>Quick Preview</span>
                    </button>
                  </div>
                </div>
                <div class="project-body">
                  <div class="project-index-row">
                    <span class="project-num">${num}</span>
                    <p class="project-kicker">${escapeHtml(project.subtitle)}</p>
                  </div>
                  <h3 class="project-title">${escapeHtml(project.title)}</h3>
                  <p class="project-desc">${escapeHtml(project.description)}</p>
                  <div class="tech-badges">${techHtml}</div>
                  <ul class="recruiter-project-bullets">${bulletsHtml}</ul>
                  <div class="project-actions">
                    <button type="button" data-project-id="${escapeHtml(project.id)}" class="btn btn-primary btn-sm btn-shine">
                      <span>Interactive Preview</span>
                      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
                    </button>
                    <a href="${escapeHtml(project.githubUrl || 'https://github.com')}" target="_blank" rel="noreferrer" class="btn btn-secondary btn-sm">
                      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>
                      <span>GitHub</span>
                    </a>
                  </div>
                </div>
              </article>`;
            })
            .join('')
        : '<div class="editorial-card" style="padding: 1.5rem; text-align: center;"><p class="timeline-desc">No projects published yet. Add projects from the Admin Dashboard.</p></div>';
    }

    // 4. Experience & Education Sections
    /**
     * @param {string} containerSelector
     * @param {Array<Record<string, any>>} items
     * @param {string} kindLabel
     * @param {string} iconSvg
     * @param {string} titleKey
     * @param {string} orgKey
     */
    const renderJourneyCards = (containerSelector, items, kindLabel, iconSvg, titleKey, orgKey) => {
      const container = document.querySelector(containerSelector);
      if (!container) return;
      container.querySelectorAll('.journey-feature-card').forEach((/** @type {Element} */ card) => card.remove());

      const html = items.length
        ? items
            .map((entry, idx) => {
              const tagsHtml = (entry.tags || [])
                .map((/** @type {string} */ tag) => `<span class="tech-badge">${escapeHtml(tag)}</span>`)
                .join('');
              return `<article class="editorial-card timeline-card journey-feature-card stagger-item" style="--stagger: ${idx}; margin-bottom: 1.25rem;">
                <div class="timeline-card-accent" aria-hidden="true"></div>
                <div class="timeline-meta">
                  <span class="timeline-kind">${kindLabel}</span>
                  <span class="timeline-period">${escapeHtml(entry.period)}</span>
                </div>
                <div class="journey-card-identity">
                  <span class="journey-icon-badge" aria-hidden="true">${iconSvg}</span>
                  <div>
                    <h3 class="timeline-title">${escapeHtml(entry[titleKey])}</h3>
                    <p class="timeline-org">${escapeHtml(entry[orgKey])}</p>
                  </div>
                </div>
                <p class="timeline-desc">${escapeHtml(entry.description)}</p>
                <div class="tech-badges journey-tags">${tagsHtml}</div>
              </article>`;
            })
            .join('')
        : `<article class="editorial-card timeline-card journey-feature-card"><p class="timeline-desc">No ${kindLabel.toLowerCase()} entries published yet.</p></article>`;

      container.insertAdjacentHTML('beforeend', html);
    };

    renderJourneyCards(
      '#experience .container-narrow',
      experiences,
      'Experience',
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>',
      'role',
      'organization'
    );

    renderJourneyCards(
      '#education .container-narrow',
      educations,
      'Education',
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>',
      'degree',
      'institution'
    );

    // 5. Certificates Grid
    const certsGrid = document.querySelector('.certs-grid');
    if (certsGrid) {
      certsGrid.innerHTML = certificates.length
        ? certificates
            .map((/** @type {any} */ cert, /** @type {number} */ idx) => `<article class="editorial-card cert-card stagger-item" style="--stagger: ${idx}">
              <div class="cert-card-top">
                <div class="cert-head">
                  <span class="cert-icon-box" aria-hidden="true">
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>
                  </span>
                  <span class="cert-year">${escapeHtml(cert.year)}</span>
                </div>
                <span class="cert-verified-tag">Verified Credential</span>
                <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
                <p class="cert-org">${escapeHtml(cert.organization)}</p>
                ${cert.image ? `<div class="cert-card-thumb"><img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)} credential preview" /></div>` : ''}
                <p class="cert-focus">${escapeHtml(cert.focus)}</p>
              </div>
              <button type="button" data-cert-id="${escapeHtml(cert.id)}" class="cert-action-btn">
                <span>Preview Certificate</span>
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
              </button>
            </article>`)
            .join('')
        : '<div class="editorial-card" style="padding: 1.5rem; text-align: center;"><p class="timeline-desc">No certificates published yet.</p></div>';
    }

    // 6. Recruiter & Resume modal summary sync
    const recruiterHeading = document.getElementById('recruiter-modal-heading');
    if (recruiterHeading) recruiterHeading.textContent = profile.name;

    const recruiterSubtitle = document.getElementById('recruiter-modal-role');
    if (recruiterSubtitle) recruiterSubtitle.textContent = profile.role;

    const recruiterAvailability = document.getElementById('recruiter-modal-availability');
    if (recruiterAvailability) {
      recruiterAvailability.textContent = String(profile.availabilityText || profile.statusBadge || '').replace(/^status:\s*/i, '');
    }

    const recruiterLocation = document.getElementById('recruiter-location-value');
    if (recruiterLocation && profile.contactLocationValue) {
      recruiterLocation.textContent = profile.contactLocationValue;
    }

    const recruiterPhoneLink = document.getElementById('recruiter-phone-link');
    if (recruiterPhoneLink instanceof HTMLAnchorElement && profile.contactPhoneValue) {
      recruiterPhoneLink.textContent = profile.contactPhoneValue;
      const digits = String(profile.contactPhoneValue).replace(/[^+\d]/g, '');
      recruiterPhoneLink.href = digits ? `tel:${digits}` : '#contact';
    }

    const recruiterSummary = document.getElementById('recruiter-summary-text');
    if (recruiterSummary) {
      const quote = String(profile.aboutQuote || '').trim();
      recruiterSummary.textContent = polishRecruiterCopy(quote) || String(profile.aboutBio || '').trim();
    }

    const latestExp = experiences[0];
    const latestEdu = educations[0];

    const kpiExp = document.getElementById('recruiter-kpi-exp');
    if (kpiExp) kpiExp.textContent = latestExp ? latestExp.role : 'Software Developer';
    const kpiExpSub = document.getElementById('recruiter-kpi-exp-sub');
    if (kpiExpSub) {
      kpiExpSub.textContent = latestExp ? `${latestExp.organization} (${latestExp.period})` : 'Open to internships';
    }

    const kpiEdu = document.getElementById('recruiter-kpi-edu');
    if (kpiEdu) kpiEdu.textContent = latestEdu ? latestEdu.degree : 'Computer Applications';
    const kpiEduSub = document.getElementById('recruiter-kpi-edu-sub');
    if (kpiEduSub) {
      kpiEduSub.textContent = latestEdu ? `${latestEdu.institution} (${latestEdu.period})` : '';
    }

    const kpiBuilds = document.getElementById('recruiter-kpi-builds');
    if (kpiBuilds) {
      kpiBuilds.textContent = `${profile.buildsStat || '5+'} Builds • ${profile.yearsStat || '2+'} Yrs`;
    }
    const kpiBuildsSub = document.getElementById('recruiter-kpi-builds-sub');
    if (kpiBuildsSub) {
      kpiBuildsSub.textContent = `${projects.length} Featured Application${projects.length === 1 ? '' : 's'}`;
    }

    const kpiCerts = document.getElementById('recruiter-kpi-certs');
    if (kpiCerts) {
      kpiCerts.textContent = `${certificates.length} Certification${certificates.length === 1 ? '' : 's'}`;
    }
    const kpiCertsSub = document.getElementById('recruiter-kpi-certs-sub');
    if (kpiCertsSub) {
      kpiCertsSub.textContent = certificates.slice(0, 3).map((/** @type {any} */ c) => c.title).join(', ') || 'Technical Credentials';
    }

    const recruiterExpValue = document.getElementById('recruiter-experience-value');
    if (recruiterExpValue) {
      recruiterExpValue.textContent = latestExp
        ? `${latestExp.role} • ${latestExp.organization}`
        : 'Open to Software & Intern Roles';
    }
    const recruiterExpPeriod = document.getElementById('recruiter-experience-period');
    if (recruiterExpPeriod) recruiterExpPeriod.textContent = latestExp ? latestExp.period : '';
    const recruiterExpDesc = document.getElementById('recruiter-experience-desc');
    if (recruiterExpDesc) recruiterExpDesc.textContent = polishRecruiterCopy(latestExp && latestExp.description);
    const recruiterExpTags = document.getElementById('recruiter-experience-tags');
    if (recruiterExpTags) {
      recruiterExpTags.innerHTML = latestExp && Array.isArray(latestExp.tags)
        ? latestExp.tags.map((/** @type {string} */ tag) => `<span class="recruiter-skill-chip">${escapeHtml(tag)}</span>`).join('')
        : '';
    }

    const recruiterEducation = document.getElementById('recruiter-education-value');
    if (recruiterEducation) {
      recruiterEducation.textContent = latestEdu
        ? `${latestEdu.degree} • ${latestEdu.institution}`
        : 'No education listed';
    }
    const recruiterEducationPeriod = document.getElementById('recruiter-education-period');
    if (recruiterEducationPeriod) recruiterEducationPeriod.textContent = latestEdu ? latestEdu.period : '';
    const recruiterEducationDesc = document.getElementById('recruiter-education-desc');
    if (recruiterEducationDesc) recruiterEducationDesc.textContent = polishRecruiterCopy(latestEdu && latestEdu.description);
    const recruiterEducationTags = document.getElementById('recruiter-education-tags');
    if (recruiterEducationTags) {
      recruiterEducationTags.innerHTML = latestEdu && Array.isArray(latestEdu.tags)
        ? latestEdu.tags.map((/** @type {string} */ tag) => `<span class="recruiter-skill-chip">${escapeHtml(tag)}</span>`).join('')
        : '';
    }

    const recruiterSkills = document.getElementById('recruiter-skills');
    if (recruiterSkills) {
      recruiterSkills.innerHTML = skills
        .map((/** @type {any} */ skill) => `<span class="recruiter-skill-chip">${escapeHtml(skill.name)}</span>`)
        .join('') || '<span class="recruiter-empty-state">No skills listed</span>';
    }

    const recruiterTraits = document.getElementById('recruiter-traits');
    if (recruiterTraits && Array.isArray(profile.aboutTraits)) {
      recruiterTraits.innerHTML = profile.aboutTraits
        .map((/** @type {string} */ trait) => `<span class="recruiter-trait-tag">${escapeHtml(trait)}</span>`)
        .join('');
    }

    const recruiterProjects = document.getElementById('recruiter-projects');
    if (recruiterProjects) {
      recruiterProjects.innerHTML = projects
        .slice(0, 6)
        .map((/** @type {any} */ project) => `<li>
          <a href="#projects" data-recruiter-jump>
            <div class="recruiter-proj-top">
              <strong>${escapeHtml(project.title)}</strong>
              <span>${escapeHtml(project.subtitle || '')}</span>
            </div>
            <small>${escapeHtml((project.tech || []).join(' • '))}</small>
          </a>
        </li>`)
        .join('') || '<li class="recruiter-empty-state">No featured projects listed</li>';
    }

    const recruiterCertificateCount = document.getElementById('recruiter-certificate-count');
    if (recruiterCertificateCount) {
      recruiterCertificateCount.textContent = `${certificates.length} certification${certificates.length === 1 ? '' : 's'} listed`;
    }
    const recruiterCertificates = document.getElementById('recruiter-certificates');
    if (recruiterCertificates) {
      recruiterCertificates.innerHTML = certificates
        .slice(0, 6)
        .map((/** @type {any} */ certificate) => `<li><strong>${escapeHtml(certificate.title)}</strong><span>${escapeHtml(certificate.organization)} &bull; ${escapeHtml(certificate.year)}</span></li>`)
        .join('') || '<li class="recruiter-empty-state">No certificates listed</li>';
    }

    const resumeHeading = document.getElementById('resume-modal-heading');
    if (resumeHeading) resumeHeading.textContent = `${profile.name} — Resume`;
    const resumeName = document.querySelector('.resume-box-name');
    if (resumeName) resumeName.textContent = profile.name;
    const resumeRole = document.querySelector('.resume-box-role');
    if (resumeRole) resumeRole.textContent = profile.role;
    const resumeBio = document.querySelector('.resume-box-bio');
    if (resumeBio) resumeBio.textContent = profile.aboutBio;

    const resumeItemsGroup = document.querySelector('#resume-modal .resume-items-group');
    if (resumeItemsGroup) {
      const combined = [
        ...educations.map((/** @type {any} */ e) => ({ title: e.degree, period: e.period, org: e.institution })),
        ...experiences.map((/** @type {any} */ e) => ({ title: e.role, period: e.period, org: e.organization })),
      ];
      resumeItemsGroup.innerHTML = `<p class="project-kicker">Education &amp; Experience</p>${combined
        .map(
          (row) => `<div class="resume-item">
            <div class="resume-item-head">
              <strong>${escapeHtml(row.title)}</strong>
              <span class="resume-item-period">${escapeHtml(row.period)}</span>
            </div>
            <p class="resume-item-org">${escapeHtml(row.org)}</p>
          </div>`
        )
        .join('')}`;
    }

    const resumeSkillsWrap = document.querySelector('#resume-modal .tech-badges');
    if (resumeSkillsWrap) {
      resumeSkillsWrap.innerHTML = skills
        .map((/** @type {any} */ skill) => `<span class="tech-badge">${escapeHtml(skill.name)}</span>`)
        .join('');
    }
  }

  getSkillIconMap();
  hydratePortfolioFromStore();

  let lastAppliedSnapshot = JSON.stringify(cmsData || {});

  /** @param {any} data */
  function applyPortfolioData(data) {
    if (!data) return;
    const serialized = JSON.stringify(data);
    if (serialized === lastAppliedSnapshot) return;
    lastAppliedSnapshot = serialized;
    cmsData = data;
    Object.keys(PROJECTS).forEach((id) => delete PROJECTS[id]);
    Object.assign(PROJECTS, buildIndexedMap(cmsData.projects));
    Object.keys(CERTIFICATES).forEach((id) => delete CERTIFICATES[id]);
    Object.assign(CERTIFICATES, buildIndexedMap(cmsData.certificates));
    hydratePortfolioFromStore(true);
    applyActiveSkillFilter();
    bindInteractiveSurfaces();
  }

  if (store) {
    const syncLatestFromStore = () => applyPortfolioData(store.loadPortfolioData());

    window.addEventListener('portfolio-data-updated', (event) => {
      const updatedData = event instanceof CustomEvent ? event.detail : null;
      if (updatedData) applyPortfolioData(updatedData);
    });

    window.addEventListener('storage', (event) => {
      if (event.key === 'riya_portfolio_cms_v1' || event.key === null) {
        syncLatestFromStore();
      }
    });

    window.addEventListener('focus', syncLatestFromStore);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncLatestFromStore();
    });

    try {
      if (typeof BroadcastChannel === 'function') {
        const syncChannel = new BroadcastChannel('riya_portfolio_sync');
        syncChannel.addEventListener('message', (event) => {
          if (event.data) applyPortfolioData(event.data);
        });
      }
    } catch {
      // Ignore BroadcastChannel restriction
    }
  }

  /* ------------------------------------------------------------------------
     1. Light / Dark Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  /** @param {'light' | 'dark'} theme */
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.toggleAttribute('data-theme', isDark);
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (themeMeta instanceof HTMLMetaElement) {
      themeMeta.content = isDark ? '#081010' : '#F4F7F6';
    }
  }

  const initialTheme =
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme =
        document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      try {
        localStorage.setItem('riya_theme', nextTheme);
      } catch {
        // Ignore storage restrictions
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header, Sliding Indicator & ScrollSpy
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinksContainer = document.getElementById('nav-links');
  const navIndicator = document.getElementById('nav-indicator');
  const desktopNavLinks = document.querySelectorAll('.nav-link');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  /** @param {Element | null} targetLink */
  function moveNavIndicator(targetLink) {
    if (!navIndicator || !(targetLink instanceof HTMLElement)) return;
    navIndicator.style.width = `${targetLink.offsetWidth}px`;
    navIndicator.style.transform = `translate3d(${targetLink.offsetLeft}px, 0, 0)`;
    navIndicator.style.opacity = '1';
  }

  function syncActiveIndicator() {
    const activeLink = document.querySelector('.nav-link.active');
    if (activeLink) moveNavIndicator(activeLink);
  }

  if (navLinksContainer) {
    desktopNavLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveNavIndicator(link));
      link.addEventListener('focus', () => moveNavIndicator(link));
    });
    navLinksContainer.addEventListener('mouseleave', syncActiveIndicator);
  }

  window.addEventListener('resize', syncActiveIndicator, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActiveIndicator);
  }
  syncActiveIndicator();

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  const trackedSections = document.querySelectorAll('[data-nav-section][id]');
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
          syncActiveIndicator();
        });
      },
      { rootMargin: '-32% 0px -54% 0px', threshold: 0.01 }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Recruiter Mode Modal & Fast-Scan View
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
      fastScanBtn.textContent = enabled ? 'Hide Project Highlights' : 'Show Project Highlights';
      fastScanBtn.title = enabled
        ? 'Hide technical highlights on portfolio project cards'
        : 'Show technical highlights on portfolio project cards';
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

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest('[data-recruiter-jump]')) {
      closeAllModals();
    }
  });

  try {
    if (sessionStorage.getItem('riya_recruiter_mode') === '1') {
      setRecruiterMode(true);
    }
  } catch {
    // Ignore storage restrictions
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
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
     5. Scroll Reveals, Progress Hairline & Timeline Rail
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
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const scrollProgressEl = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  function updateScrollEffects() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgressEl && docHeight > 0) {
      const pct = Math.min(1, Math.max(0, window.scrollY / docHeight));
      scrollProgressEl.style.transform = `scaleX(${pct})`;
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', window.scrollY > 360);
    }
  }

  updateScrollEffects();
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  window.addEventListener('resize', updateScrollEffects, { passive: true });

  const cursorFollower = document.querySelector('[data-cursor-follower]');
  const cursorMotionQuery = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );

  if (cursorFollower instanceof HTMLElement && cursorMotionQuery.matches) {
    let cursorX = 0;
    let cursorY = 0;
    let cursorFrame = 0;

    document.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        cursorX = event.clientX;
        cursorY = event.clientY;

        if (cursorFrame) return;
        cursorFrame = window.requestAnimationFrame(() => {
          cursorFollower.style.setProperty('--cursor-x', `${cursorX}px`);
          cursorFollower.style.setProperty('--cursor-y', `${cursorY}px`);
          cursorFollower.classList.add('is-visible');
          cursorFrame = 0;
        });
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerover',
      (event) => {
        if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
        cursorFollower.classList.toggle(
          'is-interactive',
          Boolean(event.target.closest('a, button, input, textarea, select, [role="button"]'))
        );
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerout',
      (event) => {
        if (event.pointerType !== 'mouse' || event.relatedTarget) return;
        cursorFollower.classList.remove('is-visible', 'is-interactive', 'is-pressed');
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType === 'mouse') cursorFollower.classList.add('is-pressed');
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerup',
      (event) => {
        if (event.pointerType === 'mouse') cursorFollower.classList.remove('is-pressed');
      },
      { passive: true }
    );

    window.addEventListener('blur', () => {
      cursorFollower.classList.remove('is-visible', 'is-interactive', 'is-pressed');
    });
  }

  /* Pointer Spotlight, 3D Surface Tilt & Magnetic Pull */
  function bindInteractiveSurfaces() {
    document
      .querySelectorAll('.editorial-card, .hero-bento-card')
      .forEach((card) => {
        if (!(card instanceof HTMLElement) || card.dataset.spotlightBound === '1') return;
        card.dataset.spotlightBound = '1';
        card.classList.add('spotlight-card');
        card.addEventListener('pointermove', (event) => {
          if (!(event instanceof PointerEvent)) return;
          const rect = card.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty('--mx', `${x.toFixed(1)}%`);
          card.style.setProperty('--my', `${y.toFixed(1)}%`);
        });
      });

    document
      .querySelectorAll('.project-browser-frame, .hero-bento-card, .about-mat')
      .forEach((surface) => {
        if (!(surface instanceof HTMLElement) || surface.dataset.tiltBound === '1') return;
        surface.dataset.tiltBound = '1';
        surface.classList.add('tilt-surface');
        surface.addEventListener('pointermove', (event) => {
          if (!(event instanceof PointerEvent)) return;
          const rect = surface.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          surface.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`);
          surface.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`);
        });
        surface.addEventListener('pointerleave', () => {
          surface.style.setProperty('--rx', '0deg');
          surface.style.setProperty('--ry', '0deg');
        });
      });
  }

  bindInteractiveSurfaces();

  document
    .querySelectorAll('.btn-primary, .social-pill, .back-to-top')
    .forEach((btn) => {
      if (!(btn instanceof HTMLElement)) return;
      btn.addEventListener('pointermove', (event) => {
        if (!(event instanceof PointerEvent)) return;
        const rect = btn.getBoundingClientRect();
        const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.setProperty('--tx', `${dx.toFixed(1)}px`);
        btn.style.setProperty('--ty', `${dy.toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--tx', '0px');
        btn.style.setProperty('--ty', '0px');
      });
    });

  /* ------------------------------------------------------------------------
     6. Skills Category Filtering
     ------------------------------------------------------------------------ */
  const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');

  /** @param {string} [explicitFilter] */
  function applyActiveSkillFilter(explicitFilter) {
    const activeBtn = document.querySelector('[data-skill-filter].active');
    const filter = explicitFilter || (activeBtn ? activeBtn.getAttribute('data-skill-filter') : 'all') || 'all';
    const skillCategoryCards = document.querySelectorAll('[data-skill-category]');

    skillFilterBtns.forEach((b) => {
      const isActive = (b.getAttribute('data-skill-filter') || 'all') === filter;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });

    skillCategoryCards.forEach((card) => {
      const cat = card.getAttribute('data-skill-category');
      const show = filter === 'all' || cat === filter;
      card.classList.remove('skill-filter-enter');
      card.classList.toggle('is-hidden', !show);
      card.classList.toggle('is-filtered-single', show && filter !== 'all');
    });

    requestAnimationFrame(() => {
      skillCategoryCards.forEach((card) => {
        if (!card.classList.contains('is-hidden')) {
          card.classList.add('skill-filter-enter');
        }
      });
    });
  }

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyActiveSkillFilter(btn.getAttribute('data-skill-filter') || 'all');
    });
  });

  /* ------------------------------------------------------------------------
     7. Modals (Project Preview, Certificates, Contact, Resume)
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

  const certTitle = document.getElementById('cert-modal-name');
  const certOrg = document.getElementById('cert-modal-org');
  const certYear = document.getElementById('cert-modal-year');
  const certImg = document.getElementById('cert-modal-img');
  const certFocus = document.getElementById('cert-modal-focus');

  /* Delegated click handling supports dynamically added Projects & Certificates */
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const projBtn = target.closest('[data-project-id]');
    if (projBtn) {
      const id = projBtn.getAttribute('data-project-id');
      const project = id ? PROJECTS[id] : null;
      if (!project) return;

      if (projModalTitle) projModalTitle.textContent = `${project.title} — Interactive Preview`;
      if (projModalImg instanceof HTMLImageElement) {
        projModalImg.src = project.image || 'images/project-taskflow.jpg';
        projModalImg.alt = project.imageAlt || `${project.title} preview`;
      }
      if (projModalSub) projModalSub.textContent = project.subtitle;
      if (projModalDesc) projModalDesc.textContent = project.description;
      if (projModalGithub instanceof HTMLAnchorElement) {
        projModalGithub.href = project.githubUrl || 'https://github.com';
      }

      if (projModalHighlights) {
        projModalHighlights.innerHTML = '';
        (project.highlights || []).forEach((/** @type {string} */ text) => {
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
        (project.tech || []).forEach((/** @type {string} */ tag) => {
          const span = document.createElement('span');
          span.className = 'tech-badge';
          span.textContent = tag;
          projModalTech.appendChild(span);
        });
      }

      openModal('project-modal');
      return;
    }

    const certBtn = target.closest('[data-cert-id]');
    if (certBtn) {
      const id = certBtn.getAttribute('data-cert-id');
      const cert = id ? CERTIFICATES[id] : null;
      if (!cert) return;

      if (certTitle) certTitle.textContent = cert.title;
      if (certOrg) certOrg.textContent = cert.organization;
      if (certYear) certYear.textContent = cert.year;
      if (certImg instanceof HTMLImageElement) {
        if (cert.image) {
          certImg.src = cert.image;
          certImg.alt = `${cert.title} certificate preview`;
          certImg.style.display = 'block';
        } else {
          certImg.removeAttribute('src');
          certImg.style.display = 'none';
        }
      }
      if (certFocus) certFocus.textContent = cert.focus;

      openModal('certificate-modal');
    }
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
        const recipientName = cmsData && cmsData.profile ? cmsData.profile.name : 'Riya Buddhdev';
        contactSuccessText.textContent = `Thank you, ${senderName}. Your message for ${recipientName} has been recorded in this session preview.`;
      }
      if (contactSuccess) contactSuccess.style.display = 'block';
    });
  }

  /* Inline Contact Studio Form & Topic Chips (delegated to support live CMS updates) */
  const inlineForm = document.getElementById('inline-contact-form');
  const inlineSuccess = document.getElementById('inline-contact-success');
  const inlineSuccessText = document.getElementById('inline-contact-success-text');
  const inlineResetBtn = document.getElementById('inline-contact-reset');
  const focusContactBtn = document.getElementById('focus-contact-form');
  const activeTopicChip = document.querySelector('[data-topic-chip].active') || document.querySelector('[data-topic-chip]');
  let selectedTopic = activeTopicChip
    ? activeTopicChip.getAttribute('data-topic-chip') || 'General Inquiry'
    : 'General Inquiry';

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const chip = target ? target.closest('[data-topic-chip]') : null;
    if (!chip) return;
    selectedTopic = chip.getAttribute('data-topic-chip') || 'Internship / Role';
    document.querySelectorAll('[data-topic-chip]').forEach((c) => {
      c.classList.toggle('active', c === chip);
    });
  });

  if (focusContactBtn) {
    focusContactBtn.addEventListener('click', () => {
      const nameField = document.getElementById('inline-contact-name');
      if (nameField instanceof HTMLInputElement) {
        nameField.focus({ preventScroll: false });
      }
    });
  }

  if (inlineForm instanceof HTMLFormElement) {
    inlineForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameField = document.getElementById('inline-contact-name');
      const senderName = nameField instanceof HTMLInputElement ? nameField.value.trim() : '';
      if (!senderName) return;

      inlineForm.style.display = 'none';
      if (inlineSuccessText) {
        const recipientName = cmsData && cmsData.profile ? cmsData.profile.name : 'Riya Buddhdev';
        const activeChipEl = document.querySelector('[data-topic-chip].active');
        const activeTopic = activeChipEl ? activeChipEl.getAttribute('data-topic-chip') || selectedTopic : selectedTopic;
        inlineSuccessText.textContent = `Thank you, ${senderName}. Your "${activeTopic}" message for ${recipientName} has been prepared in this session preview.`;
      }
      if (inlineSuccess) inlineSuccess.style.display = 'block';
    });
  }

  if (inlineResetBtn && inlineForm instanceof HTMLFormElement) {
    inlineResetBtn.addEventListener('click', () => {
      inlineForm.reset();
      inlineForm.style.display = 'grid';
      if (inlineSuccess) inlineSuccess.style.display = 'none';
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
      const liveData = store ? store.loadPortfolioData() : {
        profile: {
          name: 'Riya Buddhdev',
          role: 'Software Developer & Problem Solver',
          aboutBio: 'Bachelor of Computer Applications student and software developer focused on clean, intuitive web applications and thoughtful problem solving.',
        },
        skills: [],
        projects: Object.values(PROJECTS),
        experiences: [],
        educations: [],
        certificates: Object.values(CERTIFICATES),
      };

      const groupedSkillsHtml = SKILL_CATEGORY_META.map((cat) => {
        const names = (liveData.skills || []).filter((/** @type {any} */ s) => s.category === cat.key).map((/** @type {any} */ s) => escapeHtml(s.name));
        return names.length ? `<li><strong>${escapeHtml(cat.title)}:</strong> ${names.join(', ')}</li>` : '';
      }).join('');

      const expEduHtml = [
        ...(liveData.experiences || []).map(
          (/** @type {any} */ e) => `<div class="item"><div class="item-title">${escapeHtml(e.role)} — ${escapeHtml(e.organization)}</div><div class="meta">${escapeHtml(e.period)}</div><div>${escapeHtml(e.description)}</div></div>`
        ),
        ...(liveData.educations || []).map(
          (/** @type {any} */ e) => `<div class="item"><div class="item-title">${escapeHtml(e.degree)} — ${escapeHtml(e.institution)}</div><div class="meta">${escapeHtml(e.period)}</div><div>${escapeHtml(e.description)}</div></div>`
        ),
      ].join('');

      const projHtml = (liveData.projects || [])
        .map(
          (/** @type {any} */ p) => `<div class="item"><div class="item-title">${escapeHtml(p.title)} (${escapeHtml((p.tech || []).join(', '))})</div><div>${escapeHtml(p.description)}</div></div>`
        )
        .join('');

      const certHtml = (liveData.certificates || [])
        .map((/** @type {any} */ c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.organization)} (${escapeHtml(c.year)})</li>`)
        .join('');

      const resumeHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(liveData.profile.name)} — Resume</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #F4F7F6; color: #0D1B1A; max-width: 780px; margin: 40px auto; padding: 24px; line-height: 1.55; }
  h1 { margin: 0; font-size: 28px; color: #0F766E; }
  .role { font-size: 15px; font-weight: 600; color: #14B8A6; margin-top: 4px; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #0F766E; border-bottom: 1.5px solid #CCFBF1; padding-bottom: 4px; margin-top: 24px; }
  .item { margin-bottom: 12px; }
  .item-title { font-weight: 700; color: #0D1B1A; }
  .meta { color: #677C79; font-size: 13px; }
  ul { margin: 6px 0 0 18px; }
</style>
</head>
<body>
  <h1>${escapeHtml(liveData.profile.name)}</h1>
  <div class="role">${escapeHtml(liveData.profile.role)}</div>
  <p>${escapeHtml(liveData.profile.aboutBio)}</p>
  <h2>Experience &amp; Education</h2>
  ${expEduHtml}
  <h2>Technical Skills</h2>
  <ul>${groupedSkillsHtml}</ul>
  <h2>Featured Projects</h2>
  ${projHtml}
  <h2>Certifications</h2>
  <ul>${certHtml}</ul>
</body>
</html>`;

      const fileSlug = String(liveData.profile.name || 'Portfolio')
        .trim()
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'Portfolio';
      const blob = new Blob([resumeHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileSlug}_Resume.html`;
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
     8. Back to Top
     ------------------------------------------------------------------------ */
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
