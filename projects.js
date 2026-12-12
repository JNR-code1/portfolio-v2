(function () {
  var profileWrap = document.getElementById('profile-filter');
  var profileBtn = document.getElementById('profile-filter-btn');
  var profileMenu = document.getElementById('profile-filter-menu');
  var filterLabel = document.getElementById('active-filter-label');
  var options = Array.prototype.slice.call(document.querySelectorAll('.profile-option'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('.shelf[data-row]'));
  var searchInput = document.getElementById('project-search');
  var resetBtn = document.getElementById('reset-filters');
  var emptyState = document.getElementById('empty-state');

  var modal = document.getElementById('project-modal');
  var modalImg = document.getElementById('modal-img');
  var modalCategory = document.getElementById('modal-category');
  var modalStatus = document.getElementById('modal-status');
  var modalTitle = document.getElementById('modal-title');
  var modalTools = document.getElementById('modal-tools');
  var modalDesc = document.getElementById('modal-desc');
  var modalGallery = document.getElementById('modal-gallery');
  var modalContribs = document.getElementById('modal-contribs');
  var modalPdfLink = document.getElementById('modal-pdf-link');
  var modalDocumentPreview = document.getElementById('modal-document-preview');
  var modalMedia = document.querySelector('.modal__media');

  var activeFilter = 'all';
  var lockedFilter = null;
  var shelfState = {};
  var activeProjectFilters = {};

  function setMenuOpen(open) {
    if (!profileMenu || !profileBtn || lockedFilter) return;
    profileMenu.hidden = !open;
    profileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function layoutCoverflow(row, resetCenter) {
    var rowKey = row.getAttribute('data-shelf-id') || row.getAttribute('data-row');
    var visible = Array.prototype.slice.call(row.querySelectorAll('.cover-card')).filter(function (c) {
      return !c.hidden;
    });
    var n = visible.length;
    if (!n) return;

    if (resetCenter || typeof shelfState[rowKey] !== 'number' || shelfState[rowKey] >= n) {
      var initialIndex = parseInt(row.getAttribute('data-initial-index'), 10);
      shelfState[rowKey] = Number.isFinite(initialIndex)
        ? Math.min(initialIndex, n - 1)
        : Math.floor(n / 2);
    }
    var active = shelfState[rowKey];

    visible.forEach(function (card, idx) {
      var diff = idx - active;
      if (n > 3) {
        if (diff > n / 2) diff -= n;
        if (diff < -n / 2) diff += n;
      }
      var offset = Math.abs(diff) <= 2 ? String(diff) : 'far';
      card.setAttribute('data-offset', offset);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyFilters() {
    var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var totalVisible = 0;

    rows.forEach(function (row) {
      var rowCat = row.getAttribute('data-row');
      var rowAllowed = activeFilter === 'all' || rowCat === activeFilter;
      var rowCards = Array.prototype.slice.call(row.querySelectorAll('.cover-card'));
      var gridCards = Array.prototype.slice.call(row.querySelectorAll('.shelf__grid .project-card'));
      var rowKey = row.getAttribute('data-shelf-id') || rowCat;
      var projectTypeFilter = activeProjectFilters[rowKey] || 'all';
      var rowVisible = 0;

      rowCards.forEach(function (card, idx) {
        var text = (card.textContent + ' ' + (card.getAttribute('data-search') || '')).toLowerCase();
        var projectTypes = (card.getAttribute('data-project-types') || '').split(/\s+/);
        var typeAllowed = projectTypeFilter === 'all' || projectTypes.indexOf(projectTypeFilter) !== -1;
        var show = rowAllowed && typeAllowed && (!query || text.indexOf(query) !== -1);
        card.hidden = !show;
        if (gridCards[idx]) gridCards[idx].hidden = !show;
        if (show) {
          rowVisible += 1;
          totalVisible += 1;
        }
      });

      var countEl = row.querySelector('.shelf__count');
      if (countEl) countEl.textContent = rowVisible + (rowVisible === 1 ? ' Project' : ' Projects');
      row.hidden = !rowAllowed || rowVisible === 0;
      if (!row.hidden) layoutCoverflow(row, true);
    });

    if (emptyState) emptyState.hidden = totalVisible > 0;
  }

  function setFilter(nextFilter) {
    activeFilter = nextFilter || 'all';
    options.forEach(function (opt) {
      var match = opt.getAttribute('data-filter') === activeFilter;
      opt.classList.toggle('is-active', match);
      opt.setAttribute('aria-selected', match ? 'true' : 'false');
      if (match && filterLabel) filterLabel.textContent = opt.textContent.trim();
    });
    applyFilters();
  }

  function setProjectTypeFilter(row, nextFilter) {
    var rowKey = row.getAttribute('data-shelf-id') || row.getAttribute('data-row');
    var filterWrap = row.querySelector('.shelf-filter');
    if (!filterWrap) return;
    activeProjectFilters[rowKey] = nextFilter || 'all';
    filterWrap.querySelectorAll('[data-project-filter]').forEach(function (option) {
      var active = option.getAttribute('data-project-filter') === activeProjectFilters[rowKey];
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-checked', active ? 'true' : 'false');
      if (active) {
        var label = filterWrap.querySelector('.shelf-filter-label');
        if (label) label.textContent = option.textContent.trim();
      }
    });
    var menu = filterWrap.querySelector('.shelf-filter-menu');
    var button = filterWrap.querySelector('.shelf-filter-btn');
    if (menu) menu.hidden = true;
    if (button) button.setAttribute('aria-expanded', 'false');
    applyFilters();
  }

  rows.forEach(function (row) {
    var filterWrap = row.querySelector('.shelf-filter');
    if (!filterWrap) return;
    activeProjectFilters[row.getAttribute('data-shelf-id') || row.getAttribute('data-row')] = 'all';
    var button = filterWrap.querySelector('.shelf-filter-btn');
    var menu = filterWrap.querySelector('.shelf-filter-menu');
    if (!button || !menu) return;

    button.addEventListener('click', function () {
      var open = menu.hidden;
      document.querySelectorAll('.shelf-filter-menu').forEach(function (otherMenu) {
        otherMenu.hidden = true;
      });
      document.querySelectorAll('.shelf-filter-btn').forEach(function (otherButton) {
        otherButton.setAttribute('aria-expanded', 'false');
      });
      menu.hidden = !open;
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    menu.querySelectorAll('[data-project-filter]').forEach(function (option) {
      option.addEventListener('click', function () {
        setProjectTypeFilter(row, option.getAttribute('data-project-filter'));
      });
    });
  });

  function openModal(data) {
    if (!modal || !data) return;
    var hasPdf = !!data.pdf;
    var hasVideo = !!data.video;
    var hasEmbeddedMedia = hasPdf || hasVideo;
    var pdfPage = parseInt(data.pdfPage, 10) || 1;
    if (modalImg) {
      if (data.image && !hasEmbeddedMedia) {
        modalImg.style.display = '';
        modalImg.src = data.image;
        modalImg.alt = data.title || 'Project preview';
      } else {
        modalImg.style.display = 'none';
      }
    }
    if (modalDocumentPreview) {
      modalDocumentPreview.hidden = !hasEmbeddedMedia;
      if (hasPdf) modalDocumentPreview.src = data.pdf + '#page=' + pdfPage;
      else if (hasVideo) modalDocumentPreview.src = data.video;
      else modalDocumentPreview.removeAttribute('src');
      modalDocumentPreview.title = (data.title || 'Project') + (hasVideo ? ' video player' : ' document preview');
    }
    if (modalMedia) {
      modalMedia.classList.toggle('modal__media--document', hasPdf);
      modalMedia.classList.toggle('modal__media--video', hasVideo);
    }
    if (modalCategory) modalCategory.textContent = (data.category || '').replace(/\s*•\s*Featured$/, '');
    if (modalStatus) modalStatus.textContent = data.status || data.year || 'Showcase';
    if (modalTitle) modalTitle.textContent = data.title || '';
    if (modalTools) modalTools.textContent = data.tools || data.meta || '';
    if (modalDesc) modalDesc.textContent = data.desc || '';
    if (modalPdfLink) {
      modalPdfLink.hidden = !hasEmbeddedMedia;
      if (hasVideo) {
        modalPdfLink.href = data.videoLink || data.video;
        modalPdfLink.textContent = 'Watch video in Google Drive';
      } else if (hasPdf) {
        modalPdfLink.href = data.pdf + '#page=' + pdfPage;
        modalPdfLink.textContent = 'Open artwork PDF';
      }
    }

    if (modalGallery) {
      if (data.gallery && data.gallery.length > 1) {
        modalGallery.hidden = false;
        modalGallery.innerHTML = '';
        data.gallery.forEach(function (shot, idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'modal__shot' + (idx === 0 ? ' is-active' : '');
          btn.textContent = shot.label;
          btn.addEventListener('click', function () {
            if (modalImg) {
              modalImg.style.display = '';
              modalImg.src = shot.src;
              modalImg.alt = shot.label;
            }
            modalGallery.querySelectorAll('.modal__shot').forEach(function (b) {
              b.classList.toggle('is-active', b === btn);
            });
          });
          modalGallery.appendChild(btn);
        });
      } else {
        modalGallery.hidden = true;
        modalGallery.innerHTML = '';
      }
    }

    if (modalContribs) {
      var listItems = (data.contributions || []).slice();
      if (data.results && data.results.length) {
        data.results.forEach(function (res) {
          listItems.push('Result: ' + res);
        });
      }
      if (listItems.length) {
        modalContribs.hidden = false;
        modalContribs.innerHTML = '';
        listItems.forEach(function (text) {
          var li = document.createElement('li');
          li.textContent = text;
          modalContribs.appendChild(li);
        });
      } else {
        modalContribs.hidden = true;
        modalContribs.innerHTML = '';
      }
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (modal) modal.hidden = true;
    document.body.style.overflow = '';
  }

  // Coverflow & Expandable Grid interactions per shelf
  rows.forEach(function (row) {
    var rowKey = row.getAttribute('data-shelf-id') || row.getAttribute('data-row');
    var arrows = Array.prototype.slice.call(row.querySelectorAll('.shelf-arrow'));
    var coverflowWrap = row.querySelector('.coverflow-stage');
    var stageEl = row.querySelector('.coverflow');
    var gridEl = row.querySelector('.shelf__grid');
    var expandBtn = row.querySelector('.shelf-expand-btn');
    var touchStartX = 0;

    if (gridEl && expandBtn) {
      var sourceCards = Array.prototype.slice.call(row.querySelectorAll('.cover-card'));
      gridEl.innerHTML = sourceCards.map(function (card, idx) {
        var data = null;
        try { data = JSON.parse(card.getAttribute('data-project')); } catch (e) {}
        if (!data) return '';
        var caseNum = 'CASE // ' + String(idx + 1).padStart(3, '0');
        var categoryLabel = (data.category || 'PROJECT').toUpperCase();
        var pdfPage = parseInt(data.pdfPage, 10) || 1;
        var previewMarkup = data.pdf
          ? '<iframe src="' + escapeHtml(data.pdf + '#page=' + pdfPage + '&toolbar=0&navpanes=0&scrollbar=0') + '" title="' + escapeHtml(data.title) + ' preview" class="cover-card__pdf" loading="lazy" tabindex="-1"></iframe>'
          : '<img src="' + escapeHtml(data.image) + '" alt="' + escapeHtml(data.title) + '" class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />';
        var toolsText = (data.tools || '').replace(/\s*•\s*/g, ', ');
        return (
          '<article data-card-index="' + idx + '" class="tech-card project-card cursor-pointer group">' +
            '<div>' +
              '<div class="project-card__preview relative bg-white dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800 overflow-hidden">' +
                previewMarkup +
                '<div class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm border border-gray-200 dark:border-zinc-700 font-mono text-[10px] font-bold uppercase text-obsidian dark:text-white">' + escapeHtml(caseNum) + '</div>' +
                '<div class="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-obsidian dark:bg-white text-white dark:text-obsidian font-mono text-[10px] font-bold uppercase">' + escapeHtml(categoryLabel) + '</div>' +
              '</div>' +
              '<div class="p-6">' +
                '<h3 class="font-display font-bold text-2xl uppercase tracking-tight group-hover:underline underline-offset-4 text-obsidian dark:text-white">' + escapeHtml(data.title) + '</h3>' +
                '<p class="mt-2.5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">' + escapeHtml(data.desc) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between gap-3 font-mono text-[11px] text-techgray">' +
              '<span class="truncate">' + escapeHtml(toolsText) + '</span>' +
              '<span class="font-bold text-obsidian dark:text-white whitespace-nowrap shrink-0 group-hover:translate-x-1 transition-transform">INSPECT &rarr;</span>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      gridEl.addEventListener('click', function (e) {
        var gridCard = e.target.closest('[data-card-index]');
        if (!gridCard) return;
        var idx = parseInt(gridCard.getAttribute('data-card-index'), 10);
        var srcCard = sourceCards[idx];
        if (!srcCard) return;
        try {
          openModal(JSON.parse(srcCard.getAttribute('data-project')));
        } catch (err) {}
      });

      expandBtn.addEventListener('click', function () {
        var isExpanded = row.classList.toggle('is-expanded');
        if (coverflowWrap) coverflowWrap.hidden = isExpanded;
        gridEl.hidden = !isExpanded;
        expandBtn.textContent = isExpanded ? 'CLOSE' : 'EXPAND';
        expandBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        if (!isExpanded) layoutCoverflow(row, false);
      });
    }

    arrows.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var visible = Array.prototype.slice.call(row.querySelectorAll('.cover-card')).filter(function (c) {
          return !c.hidden;
        });
        if (!visible.length) return;
        var dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
        var current = typeof shelfState[rowKey] === 'number' ? shelfState[rowKey] : 0;
        shelfState[rowKey] = (current + dir + visible.length) % visible.length;
        layoutCoverflow(row, false);
      });
    });

    row.querySelectorAll('.cover-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var visible = Array.prototype.slice.call(row.querySelectorAll('.cover-card')).filter(function (c) {
          return !c.hidden;
        });
        var idx = visible.indexOf(card);
        if (idx === -1) return;

        if (card.getAttribute('data-offset') !== '0') {
          shelfState[rowKey] = idx;
          layoutCoverflow(row, false);
          return;
        }
        try {
          openModal(JSON.parse(card.getAttribute('data-project')));
        } catch (e) {}
      });
    });

    if (stageEl) {
      stageEl.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      stageEl.addEventListener('touchend', function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) < 36) return;
        var visible = Array.prototype.slice.call(row.querySelectorAll('.cover-card')).filter(function (c) {
          return !c.hidden;
        });
        if (!visible.length) return;
        var dir = dx < 0 ? 1 : -1;
        var current = typeof shelfState[rowKey] === 'number' ? shelfState[rowKey] : 0;
        shelfState[rowKey] = (current + dir + visible.length) % visible.length;
        layoutCoverflow(row, false);
      }, { passive: true });
    }
  });

  if (profileBtn) {
    profileBtn.addEventListener('click', function () {
      setMenuOpen(profileMenu.hidden);
    });
  }

  options.forEach(function (opt) {
    opt.addEventListener('click', function () {
      setFilter(opt.getAttribute('data-filter'));
      setMenuOpen(false);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      setFilter(lockedFilter || 'all');
    });
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-close-modal]')).forEach(function (el) {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('click', function (e) {
    if (profileWrap && !profileWrap.contains(e.target)) setMenuOpen(false);
    document.querySelectorAll('.shelf-filter').forEach(function (filterWrap) {
      if (filterWrap.contains(e.target)) return;
      var menu = filterWrap.querySelector('.shelf-filter-menu');
      var button = filterWrap.querySelector('.shelf-filter-btn');
      if (menu) menu.hidden = true;
      if (button) button.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      document.querySelectorAll('.shelf-filter-menu').forEach(function (menu) { menu.hidden = true; });
      document.querySelectorAll('.shelf-filter-btn').forEach(function (button) { button.setAttribute('aria-expanded', 'false'); });
      closeModal();
    }
  });

  if (window.URLSearchParams) {
    var param = new URLSearchParams(window.location.search).get('filter');
    if (param === 'web' || param === 'video' || param === 'graphics') {
      lockedFilter = param;
      document.body.classList.add('is-single-category');
      if (profileBtn) {
        profileBtn.disabled = true;
        profileBtn.removeAttribute('aria-haspopup');
      }
      if (profileMenu) profileMenu.hidden = true;
      var titles = { web: 'Web Dev', video: 'Video Editing', graphics: 'Graphics' };
      document.title = titles[lockedFilter] + ' Projects | Jean Ramirez';
      setFilter(lockedFilter);
      var categoryRows = rows.filter(function (row) {
        return row.getAttribute('data-row') === lockedFilter;
      });
      categoryRows.forEach(function (categoryRow) {
        var categoryCoverflow = categoryRow.querySelector('.coverflow-stage');
        var categoryGrid = categoryRow.querySelector('.shelf__grid');
        var categoryExpandBtn = categoryRow.querySelector('.shelf-expand-btn');
        if (categoryCoverflow && categoryGrid && categoryExpandBtn) {
          categoryRow.classList.add('is-expanded');
          categoryCoverflow.hidden = true;
          categoryGrid.hidden = false;
          categoryExpandBtn.setAttribute('aria-expanded', 'true');
        }
      });
      return;
    }
  }
  applyFilters();
})();

// Footer year
(function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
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
