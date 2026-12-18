// Intro splash screen on page load
(function () {
  var splash = document.getElementById('intro-splash');
  if (!splash) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    splash.remove();
    return;
  }
  var dismissed = false;
  var bar = document.getElementById('intro-splash-bar');
  var percent = document.getElementById('intro-splash-percent');
  var steps = splash.querySelectorAll('[data-splash-step]');
  var started = performance.now();
  var duration = 1900;
  function updateProgress(now) {
    if (dismissed) return;
    var progress = Math.min(100, Math.round(((now - started) / duration) * 100));
    if (bar) bar.style.width = progress + '%';
    if (percent) percent.textContent = progress + '%';
    var activeStep = progress < 38 ? 0 : progress < 78 ? 1 : 2;
    steps.forEach(function (step, index) { step.classList.toggle('is-active', index === activeStep); });
    if (progress < 100) requestAnimationFrame(updateProgress);
  }
  requestAnimationFrame(updateProgress);
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add('is-done');
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 500);
  }
  setTimeout(dismiss, duration + 180);
  splash.addEventListener('click', dismiss);
})();

// Flip the profile card between its portrait and information sides
(function () {
  var card = document.getElementById('profileCardFlip');
  if (!card) return;

  function flipCard() {
    var isFlipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');
    card.setAttribute('aria-label', isFlipped ? 'Flip profile card back to portrait' : 'Flip profile card to view full details');
  }

  card.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    flipCard();
  });
  card.addEventListener('keydown', function (e) {
    if (e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flipCard();
    }
  });
})();

// Credentials section tabs
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.credential-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-credential-panel]'));
  if (!tabs.length || !panels.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var selected = tab.getAttribute('data-credential');
      tabs.forEach(function (item) {
        var isActive = item === tab;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-credential-panel') !== selected;
      });
    });
  });
})();

// Certificate image viewer with an explicit close control
(function () {
  var viewer = document.getElementById('credentialViewer');
  var image = document.getElementById('credentialViewerImage');
  var title = document.getElementById('credentialViewerTitle');
  var closeButton = document.getElementById('credentialViewerClose');
  if (!viewer || !image || !title || !closeButton) return;

  var returnFocusTo = null;

  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.body.classList.remove('credential-viewer-open');
    image.removeAttribute('src');
    if (returnFocusTo) returnFocusTo.focus();
  }

  document.querySelectorAll('.credential-card__preview, .credential-card__link').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      var card = link.closest('.credential-card');
      var cardImage = card && card.querySelector('.credential-card__preview img');
      var previewImage = cardImage ? cardImage.getAttribute('src') : link.getAttribute('href');
      if (link.classList.contains('credential-card__link') && link.getAttribute('href')) {
        previewImage = link.getAttribute('href');
      }
      image.src = previewImage;
      image.alt = cardImage ? cardImage.alt : 'Certificate preview';
      title.textContent = card && card.querySelector('h3') ? card.querySelector('h3').textContent : 'Certificate Preview';
      returnFocusTo = link;
      viewer.hidden = false;
      document.body.classList.add('credential-viewer-open');
      closeButton.focus();
    });
  });

  closeButton.addEventListener('click', closeViewer);
  viewer.addEventListener('click', function (event) {
    if (event.target === viewer) closeViewer();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeViewer();
  });
})();

// Footer year
var yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Featured Projects Grid, Filter Tabs, and Case Study Modal
(function () {
  var projectsData = [
    {
      id: 'CASE // 001',
      category: 'web-dev',
      categoryLabel: 'WEB DEV',
      isOverview: true,
      year: '2026',
      title: 'WEB DEVELOPMENT // PORTFOLIO & APPS',
      summary: 'Building functional, responsive websites and interactive web applications using semantic HTML, modern CSS, JavaScript, and API testing.',
      deliverables: 'Responsive Web App, Interactive UI System, API Workflows',
      tools: 'HTML5, CSS3, JavaScript, Java, Postman',
      image: 'assets/project-web.png',
      showcaseUrl: 'projects.html?filter=web'
    },
    {
      id: 'CASE // 002',
      category: 'video-editing',
      categoryLabel: 'VIDEO EDITING',
      isOverview: true,
      year: '2026',
      title: 'VIDEO EDITING // STORYTELLING & REELS',
      summary: 'Bringing ideas to life through digital content, visual storytelling, kinetic captions, and AI-assisted voice and motion cuts.',
      deliverables: 'Short-Form Reels, AI Avatar Promos, Highlight Cuts',
      tools: 'CapCut, Higgsfield, ElevenLabs, HeyGen, Vmake',
      image: 'assets/project-video.png',
      showcaseUrl: 'projects.html?filter=video'
    },
    {
      id: 'CASE // 003',
      category: 'graphics',
      categoryLabel: 'GRAPHIC DESIGN',
      isOverview: true,
      year: '2026',
      title: 'GRAPHIC DESIGN // BRANDING & MOCKUPS',
      summary: 'Creating eye-catching visuals, branding materials, social media graphics, and high-fidelity interface prototypes.',
      deliverables: 'Brand Posters, Social Carousels, UI Prototypes',
      tools: 'Figma, Canva',
      image: 'assets/project-graphics.png',
      showcaseUrl: 'projects.html?filter=graphics'
    },
    {
      id: 'CASE // 004',
      category: 'web-dev',
      categoryLabel: 'WEB DEV',
      isOverview: false,
      year: '2026',
      title: 'HRIS // HUMAN RESOURCE INFORMATION SYSTEM',
      summary: 'A web-based HR system with separate admin and employee portals. Built analytics, performance management with live KPI preview, employee engagement features, and JWT-authenticated admin API routes.',
      deliverables: 'Admin & Employee Portals, Analytics Dashboard, KPI & PDF Certificates, JWT API Routes',
      tools: 'React, Vite, Tailwind CSS, React Router, Axios, Recharts, jsPDF',
      image: 'assets/projects/hris/employee-performance-kpi.png',
      showcaseUrl: 'projects.html?filter=web',
      contributions: [
        'Built an analytics dashboard showing headcount, absenteeism, leave usage, overtime cost and turnover',
        'Developed performance management for goals, KPIs and evaluations, with live KPI progress preview',
        'Built the employee performance page from scratch',
        'Created announcements, feedback, surveys, and recognition with PDF certificates',
        'Built admin API routes for departments, positions, events, documents and reports, tested in Postman with JWT authentication'
      ],
      gallery: [
        { label: 'Employee KPI', src: 'assets/projects/hris/employee-performance-kpi.png' },
        { label: 'Admin Analytics', src: 'assets/projects/hris/admin-analytics.png' },
        { label: 'Update KPI Modal', src: 'assets/projects/hris/admin-performance-update-kpi.png' },
        { label: 'PDF Certificate', src: 'assets/projects/hris/employee-recognition-certificate.png' },
        { label: 'Employee Surveys', src: 'assets/projects/hris/employee-surveys.png' }
      ]
    },
    {
      id: 'CASE // 005',
      category: 'web-dev',
      categoryLabel: 'WEB DEV',
      isOverview: false,
      year: 'CAPSTONE // TEAM OF 4',
      title: 'POS & INVENTORY SYSTEM // BANELO BAKE & BREW',
      summary: 'A web and mobile system built for Banelo Bake and Brew, a small food business that tracked sales and inventory by hand. The web dashboard manages products, inventory, recipes and waste records, while the mobile app handles point of sale. Team project of four.',
      deliverables: 'Web Dashboard (Products, Inventory, Recipes & Waste), Sales Forecasting, Mobile POS App, DFDs & User Stories',
      tools: 'HTML, CSS, JavaScript, PostgreSQL',
      image: 'assets/projects/banelo/dashboard-overview.png',
      showcaseUrl: 'projects.html?filter=web',
      contributions: [
        'Worked mainly on the web dashboard for managing products, inventory, recipes and waste records',
        'Designed the user interface',
        'Contributed to the mobile ordering app',
        'Helped plan the system through data flow diagrams (DFDs) and user stories'
      ],
      results: [
        'Sales forecasting for beverages and pastries using Linear Regression, trained on 3,311 transactions across 407 days',
        'Forecasting model reached a Mean Absolute Error of 1.06 units',
        'Rated "Very Acceptable" (4.59 weighted mean) under ISO/IEC 25010:2011'
      ],
      gallery: [
        { label: 'Web Dashboard', src: 'assets/projects/banelo/dashboard-overview.png' },
        { label: 'Sales Forecast', src: 'assets/projects/banelo/sales-forecast.png' },
        { label: 'Inventory List', src: 'assets/projects/banelo/inventory-list.png' },
        { label: 'Waste Records', src: 'assets/projects/banelo/waste-tracking.png' },
        { label: 'Mobile POS', src: 'assets/projects/banelo/mobile-pos.png' }
      ]
    }
  ];

  var projectsGrid = document.getElementById('projectsGrid');
  var projectModal = document.getElementById('projectModal');
  var closeModalBtn = document.getElementById('closeModalBtn');
  var modalGallery = document.getElementById('modalGallery');
  var modalContribsWrap = document.getElementById('modalContributionsWrap');
  var modalContribs = document.getElementById('modalContributions');
  var modalResultsWrap = document.getElementById('modalResultsWrap');
  var modalResults = document.getElementById('modalResults');
  if (!projectsGrid) return;

  function openProjectModal(index) {
    var project = projectsData[index];
    if (!project || !projectModal) return;

    document.getElementById('modalCaseId').textContent = project.id;
    document.getElementById('modalCategory').textContent = project.categoryLabel;
    document.getElementById('modalYear').textContent = project.year;
    document.getElementById('modalTitle').textContent = project.title;
    document.getElementById('modalDescription').textContent = project.summary;
    document.getElementById('modalDeliverables').textContent = project.deliverables;
    document.getElementById('modalTools').textContent = project.tools;

    var modalImg = document.getElementById('modalImage');
    modalImg.src = project.image;
    modalImg.alt = project.title;

    if (modalGallery) {
      if (project.gallery && project.gallery.length > 1) {
        modalGallery.classList.remove('hidden');
        modalGallery.innerHTML = project.gallery.map(function (shot, idx) {
          var activeCls = idx === 0
            ? 'bg-obsidian dark:bg-white text-white dark:text-obsidian border-obsidian dark:border-white'
            : 'bg-surface dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-700';
          return '<button type="button" data-shot-src="' + shot.src + '" data-shot-label="' + shot.label + '" class="px-3 py-1.5 rounded-lg border font-mono text-[11px] font-semibold uppercase transition-colors ' + activeCls + '">' + shot.label + '</button>';
        }).join('');
      } else {
        modalGallery.classList.add('hidden');
        modalGallery.innerHTML = '';
      }
    }

    if (modalContribsWrap && modalContribs) {
      if (project.contributions && project.contributions.length) {
        modalContribsWrap.classList.remove('hidden');
        modalContribs.innerHTML = project.contributions.map(function (item) {
          return '<li>' + item + '</li>';
        }).join('');
      } else {
        modalContribsWrap.classList.add('hidden');
        modalContribs.innerHTML = '';
      }
    }

    if (modalResultsWrap && modalResults) {
      if (project.results && project.results.length) {
        modalResultsWrap.classList.remove('hidden');
        modalResults.innerHTML = project.results.map(function (item) {
          return '<li>' + item + '</li>';
        }).join('');
      } else {
        modalResultsWrap.classList.add('hidden');
        modalResults.innerHTML = '';
      }
    }

    var showcaseLink = document.getElementById('modalShowcaseLink');
    if (showcaseLink) showcaseLink.href = project.showcaseUrl;

    projectModal.classList.remove('hidden');
    projectModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  if (modalGallery) {
    modalGallery.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-shot-src]');
      if (!btn) return;
      var modalImg = document.getElementById('modalImage');
      if (modalImg) {
        modalImg.src = btn.getAttribute('data-shot-src');
        modalImg.alt = btn.getAttribute('data-shot-label') || 'Project screenshot';
      }
      modalGallery.querySelectorAll('[data-shot-src]').forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('bg-obsidian', active);
        b.classList.toggle('dark:bg-white', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('dark:text-obsidian', active);
        b.classList.toggle('border-obsidian', active);
        b.classList.toggle('dark:border-white', active);
        b.classList.toggle('bg-surface', !active);
        b.classList.toggle('dark:bg-zinc-800', !active);
        b.classList.toggle('text-gray-700', !active);
        b.classList.toggle('dark:text-gray-300', !active);
        b.classList.toggle('border-gray-200', !active);
        b.classList.toggle('dark:border-zinc-700', !active);
      });
    });
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.add('hidden');
    projectModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function renderProjects(filter) {
    var filtered = filter === 'all'
      ? projectsData.filter(function (item) { return item.isOverview; })
      : projectsData.filter(function (item) { return item.category === filter; });

    projectsGrid.innerHTML = filtered.map(function (project, index) {
      var dataIdx = projectsData.indexOf(project);
      var actionLabel = project.isOverview ? 'VIEW CATEGORY' : 'INSPECT';
      return (
        '<article data-project-index="' + dataIdx + '" class="tech-card project-card cursor-pointer animate-fade-up group" style="animation-delay: ' + (index * 50) + 'ms">' +
          '<div>' +
            '<div class="relative aspect-[16/10] bg-white dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800 overflow-hidden">' +
              '<img src="' + project.image + '" alt="' + project.title + '" class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />' +
              '<div class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm border border-gray-200 dark:border-zinc-700 font-mono text-[10px] font-bold uppercase">' + project.id + '</div>' +
              '<div class="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-obsidian dark:bg-white text-white dark:text-obsidian font-mono text-[10px] font-bold uppercase">' + project.categoryLabel + '</div>' +
            '</div>' +
            '<div class="p-6">' +
              '<h3 class="font-display font-bold text-2xl uppercase tracking-tight group-hover:underline underline-offset-4">' + project.title + '</h3>' +
              '<p class="mt-2.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">' + project.summary + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between gap-3 font-mono text-[11px] text-techgray">' +
            '<span class="truncate">' + project.tools + '</span>' +
            '<span class="font-bold text-obsidian dark:text-white whitespace-nowrap shrink-0 group-hover:translate-x-1 transition-transform">' + actionLabel + ' &rarr;</span>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  projectsGrid.addEventListener('click', function (e) {
    var card = e.target.closest('[data-project-index]');
    if (!card) return;
    var project = projectsData[parseInt(card.getAttribute('data-project-index'), 10)];
    if (project && project.isOverview && project.showcaseUrl) {
      window.location.assign(project.showcaseUrl);
      return;
    }
    openProjectModal(parseInt(card.getAttribute('data-project-index'), 10));
  });

  var selectedCategory = 'all';
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));

  function setActiveCategory(category) {
    selectedCategory = category || 'all';
    filterButtons.forEach(function (b) {
      var isActive = (b.getAttribute('data-filter') || 'all') === selectedCategory;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      b.classList.toggle('bg-obsidian', isActive);
      b.classList.toggle('dark:bg-white', isActive);
      b.classList.toggle('text-white', isActive);
      b.classList.toggle('dark:text-obsidian', isActive);
      b.classList.toggle('font-bold', isActive);
      b.classList.toggle('border-obsidian', isActive);
      b.classList.toggle('dark:border-white', isActive);
      b.classList.toggle('bg-surface', !isActive);
      b.classList.toggle('dark:bg-zinc-900', !isActive);
      b.classList.toggle('text-gray-700', !isActive);
      b.classList.toggle('dark:text-gray-300', !isActive);
      b.classList.toggle('border-gray-200', !isActive);
      b.classList.toggle('dark:border-zinc-800', !isActive);
    });
    renderProjects(selectedCategory);
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setActiveCategory(btn.getAttribute('data-filter') || 'all');
    });
  });

  setActiveCategory(selectedCategory);

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', function (e) {
      if (e.target === projectModal) closeProjectModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && projectModal && !projectModal.classList.contains('hidden')) {
      closeProjectModal();
    }
  });
})();

// Dark Mode (Default) / White Mode Toggle with localStorage persistence
(function () {
  var themeToggle = document.getElementById('themeToggle');
  var sunIcon = document.getElementById('sunIcon');
  var moonIcon = document.getElementById('moonIcon');

  function syncIcons(isDark) {
    if (sunIcon) sunIcon.classList.toggle('hidden', !isDark);
    if (moonIcon) moonIcon.classList.toggle('hidden', isDark);
  }

  syncIcons(document.documentElement.classList.contains('dark'));
  if (!themeToggle) return;

  themeToggle.addEventListener('click', function () {
    var isDark = document.documentElement.classList.toggle('dark');
    syncIcons(isDark);
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (e) {}
  });
})();

// Mobile Navigation Toggle
(function () {
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  if (!mobileMenuBtn || !mobileMenu) return;

  mobileMenuBtn.addEventListener('click', function () {
    mobileMenu.classList.toggle('hidden');
  });
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.add('hidden');
    });
  });
})();

// Skills filter dropdown and "See More" toggle (shows up to 2 rows by default)
(function () {
  var grid = document.getElementById('skill-grid');
  var toggle = document.getElementById('skills-toggle');
  var dropdown = document.getElementById('skill-dropdown');
  var dropdownBtn = document.getElementById('skill-dropdown-btn');
  var dropdownMenu = document.getElementById('skill-dropdown-menu');
  if (!grid || !toggle || !dropdown || !dropdownBtn || !dropdownMenu) return;

  var dropdownLabel = dropdownBtn.querySelector('.skill-dropdown__label');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.skill-card'));
  var filters = Array.prototype.slice.call(dropdownMenu.querySelectorAll('.skill-filter'));
  var moreWrap = toggle.parentElement;
  var activeFilter = 'all';
  var expanded = false;

  function setMenuOpen(open) {
    dropdownMenu.hidden = !open;
    dropdownBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function getRowLimit() {
    var cols = window.getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length;
    if (!cols) cols = window.innerWidth <= 600 ? 2 : window.innerWidth <= 960 ? 3 : 4;
    return cols * 2;
  }

  function render() {
    var limit = getRowLimit();
    var matched = 0;

    cards.forEach(function (card) {
      var matches = activeFilter === 'all' || card.getAttribute('data-category') === activeFilter;
      if (!matches) {
        card.hidden = true;
        return;
      }
      card.hidden = !expanded && matched >= limit;
      matched += 1;
    });

    var hasMore = matched > limit;
    if (moreWrap) moreWrap.hidden = !hasMore;
    toggle.textContent = expanded ? 'See Less' : 'See More';
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  dropdownBtn.addEventListener('click', function () {
    setMenuOpen(dropdownMenu.hidden);
  });

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      expanded = false;
      if (dropdownLabel) dropdownLabel.textContent = btn.textContent.trim();
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      setMenuOpen(false);
      render();
    });
  });

  document.addEventListener('click', function (e) {
    if (!dropdown.contains(e.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !dropdownMenu.hidden) {
      setMenuOpen(false);
      dropdownBtn.focus();
    }
  });

  toggle.addEventListener('click', function () {
    expanded = !expanded;
    render();
  });

  window.addEventListener('resize', render);
  render();
})();

// Submit the contact form through FormSubmit's AJAX endpoint without leaving the portfolio.
(function () {
  var contactForm = document.getElementById('contactForm');
  var fileInput = document.getElementById('projectFile');
  var fileError = document.getElementById('projectFileError');
  var status = document.getElementById('contactFormStatus');
  if (!contactForm || !fileInput || !fileError) return;

  function showStatus(message, type) {
    if (!status) return;
    status.className = type === 'success'
      ? 'rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200'
      : type === 'error'
        ? 'rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300'
        : 'rounded-xl border border-gray-200 dark:border-zinc-700 px-4 py-3 text-sm text-techgray';
    status.textContent = message;
  }

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var hasOversizedFile = Array.prototype.some.call(fileInput.files, function (file) {
      return file.size > 10 * 1024 * 1024;
    });
    fileError.classList.toggle('hidden', !hasOversizedFile);
    if (hasOversizedFile) {
      e.preventDefault();
      return;
    }

    var submitButton = contactForm.querySelector('button[type="submit"]');
    var submitLabel = submitButton && submitButton.querySelector('span');
    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = 'SENDING...';
    showStatus('Sending your message...', 'pending');

    var slowNotice = setTimeout(function () {
      showStatus('Still sending. Please wait and do not submit again.', 'pending');
    }, 8000);
    try {
      var response = await fetch('https://formsubmit.co/ajax/jeanramirez.dev@gmail.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm)
      });
      var result = await response.json();
      if (!response.ok || (result.success !== 'true' && result.success !== true)) {
        throw new Error(result.message || 'Your message could not be sent. Please try again.');
      }
      showStatus('Message sent successfully. Thanks for reaching out!', 'success');
      contactForm.reset();
      fileError.classList.add('hidden');
    } catch (error) {
      showStatus(error.message || 'Something went wrong while sending. Please try again.', 'error');
    } finally {
      clearTimeout(slowNotice);
      if (submitButton) submitButton.disabled = false;
      if (submitLabel) submitLabel.textContent = 'TRANSMIT MESSAGE';
    }
  });

  fileInput.addEventListener('change', function () {
    var hasOversizedFile = Array.prototype.some.call(fileInput.files, function (file) {
      return file.size > 10 * 1024 * 1024;
    });
    fileError.classList.toggle('hidden', !hasOversizedFile);
  });
})();
