/* ==========================================================================
   Riya Buddhdev Portfolio — Admin Dashboard CRUD Controller
   ========================================================================== */

(async () => {
  'use strict';

  const store = (/** @type {any} */ (window)).PortfolioStore;
  if (!store || !store.isAdminAuthenticated()) {
    window.location.replace('admin-login.html');
    return;
  }

  /** @type {Record<string, any>} */
  let portfolioData = store.loadPortfolioData();

  /* ------------------------------------------------------------------------
     Theme & Session Controls
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('dash-theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  /** @param {boolean} isDark */
  function syncThemeUi(isDark) {
    if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
    if (themeMeta instanceof HTMLMetaElement) {
      themeMeta.content = isDark ? '#081010' : '#F4F7F6';
    }
  }

  syncThemeUi(document.documentElement.getAttribute('data-theme') === 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
      syncThemeUi(nextDark);
      try {
        localStorage.setItem('riya_theme', nextDark ? 'dark' : 'light');
      } catch {
        // Ignore storage restrictions
      }
    });
  }

  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      store.logoutAdmin();
      window.location.href = 'admin-login.html';
    });
  }

  /* ------------------------------------------------------------------------
     Toast & Tab Switching
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('admin-toast');
  let toastTimer = 0;

  /** @param {string} message */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  const tabBtns = document.querySelectorAll('[data-admin-tab]');
  const panels = document.querySelectorAll('.admin-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-admin-tab');
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      panels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `panel-${tab}`);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Shared Utilities & Stats Sync
     ------------------------------------------------------------------------ */
  /** @param {unknown} text */
  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** @param {unknown} value */
  function parseCsv(value) {
    return String(value || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  /** @param {unknown} value */
  function parseLines(value) {
    return String(value || '')
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  /**
   * @param {string} id
   * @param {string | undefined} value
   */
  function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      el.value = value ?? '';
    }
  }

  /** @param {string} id */
  function getInputValue(id) {
    const el = document.getElementById(id);
    return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
      ? el.value.trim()
      : '';
  }

  const MAX_UPLOAD_FILE_SIZE = 12 * 1024 * 1024;
  const MAX_IMAGE_DATA_URL_LENGTH = 300000;

  /** @param {File} file */
  function encodeImageForStorage(file) {
    return new Promise((resolve, reject) => {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        reject(new Error('Choose a PNG, JPG, or WebP image.'));
        return;
      }
      if (file.size > MAX_UPLOAD_FILE_SIZE) {
        reject(new Error('Image files must be 12 MB or smaller.'));
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        try {
          if (!image.naturalWidth || !image.naturalHeight) {
            throw new Error('The selected file has invalid image dimensions.');
          }
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) throw new Error('The browser could not prepare the image.');

          const maxEdges = [1600, 1200, 900, 700];
          const qualityLevels = [0.82, 0.68, 0.54, 0.4];
          for (const maxEdge of maxEdges) {
            const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            context.drawImage(image, 0, 0, canvas.width, canvas.height);

            for (const quality of qualityLevels) {
              const dataUrl = canvas.toDataURL('image/webp', quality);
              if (!dataUrl.startsWith('data:image/webp;')) {
                throw new Error('This browser does not support WebP image uploads.');
              }
              if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) {
                resolve(dataUrl);
                return;
              }
            }
          }
          throw new Error('This image is still too large after compression. Choose a smaller image.');
        } catch (error) {
          reject(error instanceof Error ? error : new Error('The browser could not process this image.'));
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('The selected file could not be opened as an image.'));
      };
      image.src = objectUrl;
    });
  }

  /**
   * @param {string} valueInputId
   * @param {string} previewId
   * @param {string} emptyId
   * @param {string} selectId
   * @param {string} defaultSrc
   */
  function syncImageControlUi(valueInputId, previewId, emptyId, selectId, defaultSrc) {
    const valueInput = document.getElementById(valueInputId);
    const preview = document.getElementById(previewId);
    const emptyEl = document.getElementById(emptyId);
    const selectEl = document.getElementById(selectId);

    const activeSrc =
      valueInput instanceof HTMLInputElement ? (valueInput.value || defaultSrc) : defaultSrc;

    if (preview instanceof HTMLImageElement) {
      if (activeSrc) {
        preview.src = activeSrc;
        preview.style.display = 'block';
      } else {
        preview.removeAttribute('src');
        preview.style.display = 'none';
      }
    }
    if (emptyEl) {
      emptyEl.style.display = activeSrc ? 'none' : 'inline-flex';
    }
    if (selectEl instanceof HTMLSelectElement) {
      const hasPreset = Array.from(selectEl.options).some(
        (opt) => opt.value !== '__custom__' && opt.value === activeSrc
      );
      selectEl.value = hasPreset ? activeSrc : '__custom__';
    }
  }

  /**
   * @param {{
   *   fileInputId: string,
   *   dropzoneId: string,
   *   selectId: string,
   *   uploadButtonId: string,
   *   updateButtonId: string,
   *   deleteButtonId: string,
   *   valueInputId: string,
   *   previewId: string,
   *   emptyId: string,
   *   defaultSrc: string,
   *   successMessage: string,
   *   onApply?: (nextValue: string, action: 'update' | 'delete') => void
   * }} options
   */
  function setupImageUploader(options) {
    const fileInput = document.getElementById(options.fileInputId);
    const dropzone = document.getElementById(options.dropzoneId);
    const selectEl = document.getElementById(options.selectId);
    const uploadButton = document.getElementById(options.uploadButtonId);
    const updateButton = document.getElementById(options.updateButtonId);
    const deleteButton = document.getElementById(options.deleteButtonId);
    const valueInput = document.getElementById(options.valueInputId);
    if (!(fileInput instanceof HTMLInputElement) || !(valueInput instanceof HTMLInputElement)) {
      return;
    }

    const refreshUi = () =>
      syncImageControlUi(
        options.valueInputId,
        options.previewId,
        options.emptyId,
        options.selectId,
        options.defaultSrc
      );

    /** @param {File} file */
    const handleFile = async (file) => {
      try {
        valueInput.value = await encodeImageForStorage(file);
        refreshUi();
        showToast(options.successMessage);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unexpected image processing error.';
        showToast(`Image upload failed: ${message}`);
      } finally {
        fileInput.value = '';
      }
    };

    if (uploadButton) {
      uploadButton.addEventListener('click', () => fileInput.click());
    }

    if (dropzone) {
      dropzone.addEventListener('click', () => fileInput.click());
      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone.addEventListener(evt, (event) => {
          event.preventDefault();
          dropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach((evt) => {
        dropzone.addEventListener(evt, (event) => {
          event.preventDefault();
          dropzone.classList.remove('is-dragover');
        });
      });
      dropzone.addEventListener('drop', (event) => {
        const dragEvent = /** @type {DragEvent} */ (event);
        const file = dragEvent.dataTransfer && dragEvent.dataTransfer.files[0];
        if (file) handleFile(file);
      });
    }

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (file) handleFile(file);
    });

    if (selectEl instanceof HTMLSelectElement) {
      selectEl.addEventListener('change', () => {
        if (selectEl.value === '__custom__') return;
        valueInput.value = selectEl.value;
        refreshUi();
      });
    }

    if (updateButton) {
      updateButton.addEventListener('click', () => {
        if (options.onApply) {
          options.onApply(valueInput.value, 'update');
        } else {
          refreshUi();
          showToast('Image ready. Submit the form to save changes.');
        }
      });
    }

    if (deleteButton) {
      deleteButton.addEventListener('click', () => {
        valueInput.value = options.defaultSrc;
        refreshUi();
        if (options.onApply) {
          options.onApply(valueInput.value, 'delete');
        } else {
          showToast(options.defaultSrc ? 'Image reset to default.' : 'Image removed.');
        }
      });
    }
  }

  setupImageUploader({
    fileInputId: 'prof-portrait-file',
    dropzoneId: 'prof-portrait-dropzone',
    selectId: 'prof-portrait-select',
    uploadButtonId: 'prof-portrait-upload-btn',
    updateButtonId: 'prof-portrait-update-btn',
    deleteButtonId: 'prof-portrait-delete-btn',
    valueInputId: 'prof-portrait-image',
    previewId: 'prof-portrait-preview',
    emptyId: 'prof-portrait-empty',
    defaultSrc: 'images/riya-portrait.jpg',
    successMessage: 'Portrait loaded. Click Update or Save Profile & Hero to apply.',
    onApply: (nextValue, action) => {
      portfolioData.profile = { ...portfolioData.profile, portraitImage: nextValue };
      commitChange(action === 'delete' ? 'Portrait reset to default.' : 'Portrait image updated.');
    },
  });

  setupImageUploader({
    fileInputId: 'proj-image-file',
    dropzoneId: 'proj-image-dropzone',
    selectId: 'proj-image-select',
    uploadButtonId: 'proj-image-upload-btn',
    updateButtonId: 'proj-image-update-btn',
    deleteButtonId: 'proj-image-delete-btn',
    valueInputId: 'proj-image',
    previewId: 'proj-image-preview',
    emptyId: 'proj-image-empty',
    defaultSrc: 'images/project-taskflow.jpg',
    successMessage: 'Project image loaded. Click Update or Save Project to apply.',
    onApply: (nextValue, action) => {
      const editingId = getInputValue('proj-id');
      if (!editingId) {
        showToast(action === 'delete' ? 'Project image reset in form.' : 'Project image selected. Click Insert Project to save.');
        return;
      }
      const list = portfolioData.projects || [];
      const idx = list.findIndex((/** @type {any} */ item) => item.id === editingId);
      if (idx >= 0) {
        list[idx] = { ...list[idx], image: nextValue };
        commitChange(action === 'delete' ? 'Project image reset to default.' : 'Project image updated.');
      }
    },
  });

  setupImageUploader({
    fileInputId: 'cert-image-file',
    dropzoneId: 'cert-image-dropzone',
    selectId: 'cert-image-select',
    uploadButtonId: 'cert-image-upload-btn',
    updateButtonId: 'cert-image-update-btn',
    deleteButtonId: 'cert-image-delete-btn',
    valueInputId: 'cert-image',
    previewId: 'cert-image-preview',
    emptyId: 'cert-image-empty',
    defaultSrc: '',
    successMessage: 'Certificate image loaded. Click Update or Save Certificate to apply.',
    onApply: (nextValue, action) => {
      const editingId = getInputValue('cert-id');
      if (!editingId) {
        showToast(action === 'delete' ? 'Certificate image cleared.' : 'Certificate image selected. Click Insert Certificate to save.');
        return;
      }
      const list = portfolioData.certificates || [];
      const idx = list.findIndex((/** @type {any} */ item) => item.id === editingId);
      if (idx >= 0) {
        list[idx] = { ...list[idx], image: nextValue };
        commitChange(action === 'delete' ? 'Certificate image deleted.' : 'Certificate image updated.');
      }
    },
  });

  function updateCounters() {
    const keys = ['projects', 'skills', 'experiences', 'educations', 'certificates'];
    keys.forEach((key) => {
      const count = Array.isArray(portfolioData[key]) ? portfolioData[key].length : 0;
      const navCount = document.getElementById(`nav-count-${key}`);
      const statEl = document.getElementById(`stat-${key}`);
      if (navCount) navCount.textContent = String(count);
      if (statEl) statEl.textContent = String(count);
    });
  }

  /** @param {string} message */
  async function commitChange(message) {
    try {
      await store.savePortfolioData(portfolioData);
      updateCounters();
      renderAllCollections();
      showToast(message);
    } catch (error) {
      portfolioData = store.loadPortfolioData();
      populateProfileForm();
      populateAboutForm();
      populateContactForm();
      updateCounters();
      renderAllCollections();
      showToast(error instanceof Error ? `Save failed: ${error.message}` : 'Save failed.');
    }
  }

  /* ------------------------------------------------------------------------
     1. Profile & Hero Update Form
     ------------------------------------------------------------------------ */
  const profileForm = document.getElementById('profile-form');

  function populateProfileForm() {
    const p = portfolioData.profile;
    setInputValue('prof-name', p.name);
    setInputValue('prof-role', p.role);
    setInputValue('prof-status', p.statusBadge);
    setInputValue('prof-availability', p.availabilityText);
    setInputValue('prof-hero-line1', p.heroTitleLine1);
    setInputValue('prof-hero-highlight', p.heroTitleHighlight);
    setInputValue('prof-hero-desc', p.heroDescription);
    setInputValue('prof-portrait-image', p.portraitImage);
    syncImageControlUi(
      'prof-portrait-image',
      'prof-portrait-preview',
      'prof-portrait-empty',
      'prof-portrait-select',
      'images/riya-portrait.jpg'
    );
    setInputValue('prof-portrait-alt', p.portraitAlt);
    setInputValue('prof-hero-window-label', p.heroWindowLabel);
    setInputValue('prof-hero-window-badge', p.heroWindowBadge);
    setInputValue('prof-hero-image-caption', p.heroImageCaption);
    setInputValue('prof-builds-stat', p.buildsStat);
    setInputValue('prof-builds-label', p.buildsLabel);
    setInputValue('prof-years-stat', p.yearsStat);
    setInputValue('prof-years-label', p.yearsLabel);
    setInputValue('prof-hero-project-cta', p.heroProjectsCta);
    setInputValue('prof-hero-contact-cta', p.heroContactCta);
    setInputValue('prof-hero-resume-cta', p.heroResumeCta);
    setInputValue('prof-hero-socials-label', p.heroSocialsLabel);
    setInputValue('prof-hero-email-label', p.heroEmailLabel);
    setInputValue('prof-linkedin-url', p.linkedinUrl);
    setInputValue('prof-github-url', p.githubUrl);
  }

  function populateAboutForm() {
    const p = portfolioData.profile;
    setInputValue('prof-about-eyebrow', p.aboutEyebrow);
    setInputValue('prof-about-heading', p.aboutHeading);
    setInputValue('prof-about-heading-highlight', p.aboutHeadingHighlight);
    setInputValue('prof-about-bio', p.aboutBio);
    setInputValue('prof-about-quote', p.aboutQuote);
    setInputValue('prof-about-frame-index', p.aboutFrameIndex);
    setInputValue('prof-about-frame-tagline', p.aboutFrameTagline);
    setInputValue('prof-about-traits', Array.isArray(p.aboutTraits) ? p.aboutTraits.join(', ') : '');
    setInputValue('prof-about-cta', p.aboutCtaLabel);
  }

  function populateContactForm() {
    const p = portfolioData.profile;
    setInputValue('prof-contact-eyebrow', p.contactEyebrow);
    setInputValue('prof-contact-topic-label', p.contactTopicLabel);
    setInputValue('prof-contact-heading', p.contactHeading);
    setInputValue('prof-contact-heading-highlight', p.contactHeadingHighlight);
    setInputValue('prof-contact-intro', p.contactIntro);
    setInputValue('prof-contact-direct-title', p.contactDirectTitle);
    setInputValue('prof-contact-direct-intro', p.contactDirectIntro);
    setInputValue('prof-contact-email-value', p.contactEmailValue);
    setInputValue('prof-contact-phone-value', p.contactPhoneValue);
    setInputValue('prof-contact-linkedin-value', p.contactLinkedinValue);
    setInputValue('prof-contact-github-value', p.contactGithubValue);
    setInputValue('prof-contact-location-value', p.contactLocationValue);
    setInputValue('prof-contact-form-title', p.contactFormTitle);
    setInputValue('prof-contact-form-intro', p.contactFormIntro);
    setInputValue('prof-contact-topics', Array.isArray(p.contactTopics) ? p.contactTopics.join('\n') : '');
    setInputValue('prof-contact-name-label', p.contactNameLabel);
    setInputValue('prof-contact-name-placeholder', p.contactNamePlaceholder);
    setInputValue('prof-contact-email-label', p.contactEmailFieldLabel);
    setInputValue('prof-contact-email-placeholder', p.contactEmailPlaceholder);
    setInputValue('prof-contact-message-label', p.contactMessageLabel);
    setInputValue('prof-contact-message-placeholder', p.contactMessagePlaceholder);
    setInputValue('prof-contact-submit-label', p.contactSubmitLabel);
  }

  if (profileForm instanceof HTMLFormElement) {
    profileForm.addEventListener('submit', (event) => {
      event.preventDefault();
      portfolioData.profile = {
        ...portfolioData.profile,
        name: getInputValue('prof-name'),
        role: getInputValue('prof-role'),
        statusBadge: getInputValue('prof-status'),
        availabilityText: getInputValue('prof-availability'),
        heroTitleLine1: getInputValue('prof-hero-line1'),
        heroTitleHighlight: getInputValue('prof-hero-highlight'),
        heroDescription: getInputValue('prof-hero-desc'),
        portraitImage: getInputValue('prof-portrait-image'),
        portraitAlt: getInputValue('prof-portrait-alt'),
        heroWindowLabel: getInputValue('prof-hero-window-label'),
        heroWindowBadge: getInputValue('prof-hero-window-badge'),
        heroImageCaption: getInputValue('prof-hero-image-caption'),
        buildsStat: getInputValue('prof-builds-stat'),
        buildsLabel: getInputValue('prof-builds-label'),
        yearsStat: getInputValue('prof-years-stat'),
        yearsLabel: getInputValue('prof-years-label'),
        heroProjectsCta: getInputValue('prof-hero-project-cta'),
        heroContactCta: getInputValue('prof-hero-contact-cta'),
        heroResumeCta: getInputValue('prof-hero-resume-cta'),
        heroSocialsLabel: getInputValue('prof-hero-socials-label'),
        heroEmailLabel: getInputValue('prof-hero-email-label'),
        linkedinUrl: getInputValue('prof-linkedin-url'),
        githubUrl: getInputValue('prof-github-url'),
      };
      commitChange('Profile and hero details updated.');
    });
  }

  const aboutForm = document.getElementById('about-form');
  if (aboutForm instanceof HTMLFormElement) {
    aboutForm.addEventListener('submit', (event) => {
      event.preventDefault();
      portfolioData.profile = {
        ...portfolioData.profile,
        aboutEyebrow: getInputValue('prof-about-eyebrow'),
        aboutHeading: getInputValue('prof-about-heading'),
        aboutHeadingHighlight: getInputValue('prof-about-heading-highlight'),
        aboutBio: getInputValue('prof-about-bio'),
        aboutQuote: getInputValue('prof-about-quote'),
        aboutFrameIndex: getInputValue('prof-about-frame-index'),
        aboutFrameTagline: getInputValue('prof-about-frame-tagline'),
        aboutTraits: parseCsv(getInputValue('prof-about-traits')),
        aboutCtaLabel: getInputValue('prof-about-cta'),
      };
      commitChange('About section updated.');
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm instanceof HTMLFormElement) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      portfolioData.profile = {
        ...portfolioData.profile,
        contactEyebrow: getInputValue('prof-contact-eyebrow'),
        contactTopicLabel: getInputValue('prof-contact-topic-label'),
        contactHeading: getInputValue('prof-contact-heading'),
        contactHeadingHighlight: getInputValue('prof-contact-heading-highlight'),
        contactIntro: getInputValue('prof-contact-intro'),
        contactDirectTitle: getInputValue('prof-contact-direct-title'),
        contactDirectIntro: getInputValue('prof-contact-direct-intro'),
        contactEmailValue: getInputValue('prof-contact-email-value'),
        contactPhoneValue: getInputValue('prof-contact-phone-value'),
        contactLinkedinValue: getInputValue('prof-contact-linkedin-value'),
        contactGithubValue: getInputValue('prof-contact-github-value'),
        contactLocationValue: getInputValue('prof-contact-location-value'),
        contactFormTitle: getInputValue('prof-contact-form-title'),
        contactFormIntro: getInputValue('prof-contact-form-intro'),
        contactTopics: parseLines(getInputValue('prof-contact-topics')),
        contactNameLabel: getInputValue('prof-contact-name-label'),
        contactNamePlaceholder: getInputValue('prof-contact-name-placeholder'),
        contactEmailFieldLabel: getInputValue('prof-contact-email-label'),
        contactEmailPlaceholder: getInputValue('prof-contact-email-placeholder'),
        contactMessageLabel: getInputValue('prof-contact-message-label'),
        contactMessagePlaceholder: getInputValue('prof-contact-message-placeholder'),
        contactSubmitLabel: getInputValue('prof-contact-submit-label'),
      };
      commitChange('Contact section updated.');
    });
  }

  /* ------------------------------------------------------------------------
     2. Reusable CRUD Controller for Array Collections
     ------------------------------------------------------------------------ */
  /** @type {Record<string, string>} */
  const SKILL_CATEGORY_LABELS = {
    programming: 'Programming',
    web: 'Web Development',
    database: 'Database',
    tools: 'Tools & Design',
    professional: 'Professional',
  };

  /**
   * @typedef {Object} CollectionConfig
   * @property {string} dataKey
   * @property {string} entityLabel
   * @property {string} formId
   * @property {string} idInputId
   * @property {string} submitBtnId
   * @property {string} cancelBtnId
   * @property {string} listId
   * @property {string} searchId
   * @property {string} insertLabel
   * @property {string} updateLabel
   * @property {(item: Record<string, any>) => { title: string, badge: string, subtitle: string, summary: string, image?: string }} describe
   * @property {(item: Record<string, any>) => void} fillForm
   * @property {(existingId: string) => Record<string, any> | null} buildEntry
   * @property {() => void} [afterReset]
   */

  /**
   * Wires Insert, Update, Delete, Search, and Cancel Edit for a data key.
   * @param {CollectionConfig} cfg
   */
  function initCollectionManager(cfg) {
    const form = document.getElementById(cfg.formId);
    const submitBtn = document.getElementById(cfg.submitBtnId);
    const cancelBtn = document.getElementById(cfg.cancelBtnId);
    const listEl = document.getElementById(cfg.listId);
    const searchEl = document.getElementById(cfg.searchId);

    function resetFormMode() {
      if (form instanceof HTMLFormElement) form.reset();
      setInputValue(cfg.idInputId, '');
      if (cfg.afterReset) cfg.afterReset();
      if (submitBtn) submitBtn.textContent = cfg.insertLabel;
      if (cancelBtn) cancelBtn.style.display = 'none';
    }

    function renderList() {
      if (!listEl) return;
      const query = searchEl instanceof HTMLInputElement ? searchEl.value.trim().toLowerCase() : '';
      /** @type {Array<Record<string, any>>} */
      const items = portfolioData[cfg.dataKey] || [];
      const filtered = query
        ? items.filter((item) => JSON.stringify(item).toLowerCase().includes(query))
        : items;

      listEl.innerHTML = '';
      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'admin-empty-state';
        empty.textContent = query ? 'No matching records found.' : 'No entries yet. Use the form to insert one.';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((item) => {
        const meta = cfg.describe(item);
        const row = document.createElement('article');
        row.className = 'admin-record-item';
        row.innerHTML = `
          ${meta.image ? `<img class="admin-record-thumb" src="${escapeHtml(meta.image)}" alt="${escapeHtml(meta.title)} thumbnail" />` : ''}
          <div class="admin-record-main">
            <div class="admin-record-head">
              <h3 class="admin-record-title">${escapeHtml(meta.title)}</h3>
              ${meta.badge ? `<span class="admin-record-pill">${escapeHtml(meta.badge)}</span>` : ''}
            </div>
            ${meta.subtitle ? `<p class="admin-record-sub">${escapeHtml(meta.subtitle)}</p>` : ''}
            ${meta.summary ? `<p class="admin-record-desc">${escapeHtml(meta.summary)}</p>` : ''}
          </div>
          <div class="admin-record-actions">
            <button type="button" class="admin-btn-edit" data-edit-id="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="admin-btn-delete" data-delete-id="${escapeHtml(item.id)}">Delete</button>
          </div>
        `;
        listEl.appendChild(row);
      });
    }

    if (form instanceof HTMLFormElement) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const existingId = getInputValue(cfg.idInputId);
        const entry = cfg.buildEntry(existingId);
        if (!entry) return;

        /** @type {Array<Record<string, any>>} */
        const list = portfolioData[cfg.dataKey];
        const idx = existingId ? list.findIndex((item) => item.id === existingId) : -1;
        if (idx >= 0) {
          list[idx] = entry;
          resetFormMode();
          commitChange(`${cfg.entityLabel} updated.`);
        } else {
          list.push(entry);
          resetFormMode();
          commitChange(`${cfg.entityLabel} inserted.`);
        }
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', resetFormMode);
    }

    if (searchEl) {
      searchEl.addEventListener('input', renderList);
    }

    if (listEl) {
      listEl.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const editId = target.getAttribute('data-edit-id');
        if (editId) {
          /** @type {Array<Record<string, any>>} */
          const items = portfolioData[cfg.dataKey] || [];
          const item = items.find((entry) => entry.id === editId);
          if (!item) return;
          setInputValue(cfg.idInputId, item.id);
          cfg.fillForm(item);
          if (submitBtn) submitBtn.textContent = cfg.updateLabel;
          if (cancelBtn) cancelBtn.style.display = 'inline-flex';
          return;
        }

        const deleteId = target.getAttribute('data-delete-id');
        if (deleteId) {
          /** @type {Array<Record<string, any>>} */
          const items = portfolioData[cfg.dataKey] || [];
          portfolioData[cfg.dataKey] = items.filter((entry) => entry.id !== deleteId);
          if (getInputValue(cfg.idInputId) === deleteId) {
            resetFormMode();
          }
          commitChange(`${cfg.entityLabel} deleted.`);
        }
      });
    }

    return renderList;
  }

  const renderProjects = initCollectionManager({
    dataKey: 'projects',
    entityLabel: 'Project',
    formId: 'project-crud-form',
    idInputId: 'proj-id',
    submitBtnId: 'proj-submit-btn',
    cancelBtnId: 'proj-cancel-btn',
    listId: 'list-projects',
    searchId: 'search-projects',
    insertLabel: 'Insert Project',
    updateLabel: 'Update Project',
    describe: (item) => ({
      title: item.title,
      badge: (item.tech || []).join(' • '),
      subtitle: item.subtitle,
      summary: item.description,
      image: item.image,
    }),
    afterReset: () =>
      syncImageControlUi(
        'proj-image',
        'proj-image-preview',
        'proj-image-empty',
        'proj-image-select',
        'images/project-taskflow.jpg'
      ),
    fillForm: (item) => {
      setInputValue('proj-title', item.title);
      setInputValue('proj-subtitle', item.subtitle);
      setInputValue('proj-domain', item.domain);
      setInputValue('proj-image', item.image);
      syncImageControlUi(
        'proj-image',
        'proj-image-preview',
        'proj-image-empty',
        'proj-image-select',
        'images/project-taskflow.jpg'
      );
      setInputValue('proj-tech', (item.tech || []).join(', '));
      setInputValue('proj-github', item.githubUrl);
      setInputValue('proj-desc', item.description);
      setInputValue('proj-highlights', (item.highlights || []).join('\n'));
    },
    buildEntry: (existingId) => {
      const title = getInputValue('proj-title');
      if (!title) return null;
      const highlights = getInputValue('proj-highlights')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      return {
        id: existingId || store.slugify(title, 'project'),
        title,
        subtitle: getInputValue('proj-subtitle') || 'Web Application',
        domain: getInputValue('proj-domain') || `${store.slugify(title, 'app')}.app`,
        image: getInputValue('proj-image') || 'images/project-taskflow.jpg',
        imageAlt: `${title} preview`,
        description: getInputValue('proj-desc'),
        highlights,
        tech: parseCsv(getInputValue('proj-tech')),
        githubUrl: getInputValue('proj-github') || 'https://github.com',
      };
    },
  });

  const renderSkills = initCollectionManager({
    dataKey: 'skills',
    entityLabel: 'Skill',
    formId: 'skill-crud-form',
    idInputId: 'skill-id',
    submitBtnId: 'skill-submit-btn',
    cancelBtnId: 'skill-cancel-btn',
    listId: 'list-skills',
    searchId: 'search-skills',
    insertLabel: 'Insert Skill',
    updateLabel: 'Update Skill',
    describe: (item) => ({
      title: item.name,
      badge: SKILL_CATEGORY_LABELS[item.category] || item.category,
      subtitle: '',
      summary: '',
    }),
    fillForm: (item) => {
      setInputValue('skill-name', item.name);
      setInputValue('skill-category', item.category);
    },
    buildEntry: (existingId) => {
      const name = getInputValue('skill-name');
      if (!name) return null;
      return {
        id: existingId || store.slugify(`skill-${name}`, 'skill'),
        name,
        category: getInputValue('skill-category') || 'programming',
      };
    },
  });

  const renderExperiences = initCollectionManager({
    dataKey: 'experiences',
    entityLabel: 'Experience',
    formId: 'experience-crud-form',
    idInputId: 'exp-id',
    submitBtnId: 'exp-submit-btn',
    cancelBtnId: 'exp-cancel-btn',
    listId: 'list-experiences',
    searchId: 'search-experiences',
    insertLabel: 'Insert Experience',
    updateLabel: 'Update Experience',
    describe: (item) => ({
      title: item.role,
      badge: item.period,
      subtitle: item.organization,
      summary: item.description,
    }),
    fillForm: (item) => {
      setInputValue('exp-role', item.role);
      setInputValue('exp-org', item.organization);
      setInputValue('exp-period', item.period);
      setInputValue('exp-desc', item.description);
      setInputValue('exp-tags', (item.tags || []).join(', '));
    },
    buildEntry: (existingId) => {
      const role = getInputValue('exp-role');
      if (!role) return null;
      return {
        id: existingId || store.slugify(`exp-${role}`, 'exp'),
        role,
        organization: getInputValue('exp-org'),
        period: getInputValue('exp-period'),
        description: getInputValue('exp-desc'),
        tags: parseCsv(getInputValue('exp-tags')),
      };
    },
  });

  const renderEducations = initCollectionManager({
    dataKey: 'educations',
    entityLabel: 'Education',
    formId: 'education-crud-form',
    idInputId: 'edu-id',
    submitBtnId: 'edu-submit-btn',
    cancelBtnId: 'edu-cancel-btn',
    listId: 'list-educations',
    searchId: 'search-educations',
    insertLabel: 'Insert Education',
    updateLabel: 'Update Education',
    describe: (item) => ({
      title: item.degree,
      badge: item.period,
      subtitle: item.institution,
      summary: item.description,
    }),
    fillForm: (item) => {
      setInputValue('edu-degree', item.degree);
      setInputValue('edu-institution', item.institution);
      setInputValue('edu-period', item.period);
      setInputValue('edu-desc', item.description);
      setInputValue('edu-tags', (item.tags || []).join(', '));
    },
    buildEntry: (existingId) => {
      const degree = getInputValue('edu-degree');
      if (!degree) return null;
      return {
        id: existingId || store.slugify(`edu-${degree}`, 'edu'),
        degree,
        institution: getInputValue('edu-institution'),
        period: getInputValue('edu-period'),
        description: getInputValue('edu-desc'),
        tags: parseCsv(getInputValue('edu-tags')),
      };
    },
  });

  const renderCertificates = initCollectionManager({
    dataKey: 'certificates',
    entityLabel: 'Certificate',
    formId: 'certificate-crud-form',
    idInputId: 'cert-id',
    submitBtnId: 'cert-submit-btn',
    cancelBtnId: 'cert-cancel-btn',
    listId: 'list-certificates',
    searchId: 'search-certificates',
    insertLabel: 'Insert Certificate',
    updateLabel: 'Update Certificate',
    describe: (item) => ({
      title: item.title,
      badge: item.year,
      subtitle: item.organization,
      summary: item.focus,
      image: item.image || '',
    }),
    afterReset: () =>
      syncImageControlUi(
        'cert-image',
        'cert-image-preview',
        'cert-image-empty',
        'cert-image-select',
        ''
      ),
    fillForm: (item) => {
      setInputValue('cert-title', item.title);
      setInputValue('cert-org', item.organization);
      setInputValue('cert-year', item.year);
      setInputValue('cert-image', item.image || '');
      syncImageControlUi(
        'cert-image',
        'cert-image-preview',
        'cert-image-empty',
        'cert-image-select',
        ''
      );
      setInputValue('cert-focus', item.focus);
    },
    buildEntry: (existingId) => {
      const title = getInputValue('cert-title');
      if (!title) return null;
      return {
        id: existingId || store.slugify(title, 'cert'),
        title,
        organization: getInputValue('cert-org'),
        year: getInputValue('cert-year'),
        image: getInputValue('cert-image'),
        focus: getInputValue('cert-focus'),
      };
    },
  });

  function renderAllCollections() {
    renderProjects();
    renderSkills();
    renderExperiences();
    renderEducations();
    renderCertificates();
  }

  /* ------------------------------------------------------------------------
     Export JSON & Reset to Default Data
     ------------------------------------------------------------------------ */
  const exportBtn = document.getElementById('export-json-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(portfolioData, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'riya-portfolio-data.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('Exported portfolio JSON backup.');
    });
  }

  const resetBtn = document.getElementById('reset-defaults-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      try {
        portfolioData = await store.resetPortfolioData();
        populateProfileForm();
        populateAboutForm();
        populateContactForm();
        updateCounters();
        renderAllCollections();
        showToast('Portfolio restored to default entries.');
      } catch (error) {
        showToast(error instanceof Error ? `Reset failed: ${error.message}` : 'Reset failed.');
      }
    });
  }

  populateProfileForm();
  populateAboutForm();
  populateContactForm();
  updateCounters();
  renderAllCollections();
})();
