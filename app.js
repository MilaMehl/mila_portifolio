(() => {
  'use strict';

  const email = 'milafmehl@gmail.com';
  const titles = {
    home: 'HOME.EXE',
    research: 'RESEARCH.DIR',
    dev: 'DEV.APP',
    art: 'ART_GAMES.PNG',
    credentials: 'CREDENTIALS.SYS',
    contact: 'CONTACT.TXT'
  };
  const icons = {
    home: '✳',
    research: '⌕',
    dev: '</>',
    art: '▧',
    credentials: '▤',
    contact: '✉'
  };
  const windowEl = document.getElementById('portfolio-window');
  const windowContent = document.getElementById('window-content');
  const titleEl = document.getElementById('window-title');
  const statusPage = document.getElementById('status-page');
  const taskbarApp = document.querySelector('.taskbar__app');
  const copyButton = document.getElementById('copy-email');
  const copyFeedback = document.getElementById('copy-feedback');
  let activePage = 'home';
  let language = document.documentElement.lang === 'en' ? 'en' : 'pt';
  let pageSwitchTimer = 0;
  let copyFeedbackTimer = 0;
  let copyFeedbackState = '';

  function renderCopyFeedback() {
    const messages = {
      copied: { pt: 'Copiado!', en: 'Copied!' },
      error: { pt: 'Não foi possível copiar o e-mail.', en: 'Could not copy the email.' }
    };
    const message = messages[copyFeedbackState];
    copyFeedback.textContent = message ? message[language] : '';
    copyFeedback.classList.toggle('is-copied', copyFeedbackState === 'copied');
    copyFeedback.classList.toggle('is-error', copyFeedbackState === 'error');
  }

  function renderLanguage() {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
    document.title = language === 'pt' ? 'MILA.exe | Portfólio' : 'MILA.exe | Portfolio';
    document.querySelector('meta[name="description"]').content = language === 'pt'
      ? 'Portfólio de Camila Fumagalli Mehl Lima, estudante de Ciência da Computação com foco em Astrofísica.'
      : 'Portfolio of Camila Fumagalli Mehl Lima, Computer Science student focused on Astrophysics.';

    document.querySelectorAll('[data-pt][data-en]').forEach((element) => {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-aria-pt][data-aria-en]').forEach((element) => {
      element.setAttribute('aria-label', element.dataset[`aria${language === 'pt' ? 'Pt' : 'En'}`]);
    });
    document.querySelectorAll('[data-alt-pt][data-alt-en]').forEach((image) => {
      image.alt = image.dataset[`alt${language === 'pt' ? 'Pt' : 'En'}`];
    });

    document.querySelector('.lang-pt').classList.toggle('is-current', language === 'pt');
    document.querySelector('.lang-en').classList.toggle('is-current', language === 'en');
    renderCopyFeedback();
    updateClock();
  }

  function markActiveApp(page) {
    document.querySelectorAll('[data-open]').forEach((button) => {
      const isActive = button.dataset.open === page;
      button.classList.toggle('is-selected', button.classList.contains('desktop-icon') && isActive);
      button.classList.toggle('is-active', button.classList.contains('sidebar-link') && isActive);
      if (button.classList.contains('sidebar-link') || button.classList.contains('desktop-icon')) {
        if (isActive) {
          button.setAttribute('aria-current', 'page');
        } else {
          button.removeAttribute('aria-current');
        }
      }
    });

    titleEl.textContent = titles[page];
    statusPage.textContent = titles[page];
    taskbarApp.dataset.open = page;
    taskbarApp.querySelector('span').textContent = icons[page];
    taskbarApp.setAttribute('aria-label', titles[page]);
    taskbarApp.classList.add('is-active');
    taskbarApp.setAttribute('aria-current', 'page');
  }

  function activatePage(page) {
    if (!Object.prototype.hasOwnProperty.call(titles, page)) return;

    const changed = page !== activePage;
    activePage = page;
    markActiveApp(page);
    windowEl.classList.remove('is-minimized');
    windowEl.classList.add('is-open');
    windowEl.setAttribute('aria-hidden', 'false');

    if (changed) {
      window.clearTimeout(pageSwitchTimer);
      windowContent.classList.add('is-switching');
      pageSwitchTimer = window.setTimeout(() => {
        document.querySelectorAll('.app-page').forEach((section) => {
          const isActive = section.dataset.page === activePage;
          section.classList.toggle('is-visible', isActive);
          section.hidden = !isActive;
        });
        windowContent.scrollTop = 0;
        windowContent.classList.remove('is-switching');
      }, 120);
    }
  }

  function applyFilter(filterBar, selectedFilter) {
    const page = filterBar.closest('.app-page');
    const cards = page.querySelectorAll('.project-card, .art-card');
    let visibleCount = 0;

    filterBar.querySelectorAll('.filter-button').forEach((button) => {
      const isSelected = button.dataset.filter === selectedFilter;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });

    cards.forEach((card) => {
      const categories = card.dataset.artCategories
        ? card.dataset.artCategories.split(/\s+/)
        : [card.dataset.category];
      const isVisible = selectedFilter === 'all' || categories.includes(selectedFilter);
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    const emptyState = page.querySelector('.empty-state');
    if (emptyState) emptyState.hidden = visibleCount > 0;
  }

  function copyUsingFallback() {
    const temporaryInput = document.createElement('textarea');
    temporaryInput.value = email;
    temporaryInput.setAttribute('readonly', '');
    temporaryInput.style.position = 'fixed';
    temporaryInput.style.opacity = '0';
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } finally {
      temporaryInput.parentNode.removeChild(temporaryInput);
    }
    if (!copied) throw new Error('Clipboard copy was not available.');
  }

  function showCopyFeedback(state) {
    copyFeedbackState = state;
    renderCopyFeedback();
    window.clearTimeout(copyFeedbackTimer);
    if (state) {
      copyFeedbackTimer = window.setTimeout(() => {
        copyFeedbackState = '';
        renderCopyFeedback();
      }, 2400);
    }
  }

  async function copyEmail() {
    copyButton.disabled = true;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
        } catch {
          copyUsingFallback();
        }
      } else {
        copyUsingFallback();
      }
      showCopyFeedback('copied');
    } catch {
      showCopyFeedback('error');
    } finally {
      copyButton.disabled = false;
    }
  }

  function setupReactiveWallpaper() {
    const hasTouchInput = navigator.maxTouchPoints > 0
      || window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (hasTouchInput) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let frame = 0;

    function animateGlow() {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      document.documentElement.style.setProperty('--mx', `${currentX.toFixed(1)}px`);
      document.documentElement.style.setProperty('--my', `${currentY.toFixed(1)}px`);

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        frame = window.requestAnimationFrame(animateGlow);
      } else {
        frame = 0;
      }
    }

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(animateGlow);
    }, { passive: true });

    window.addEventListener('resize', () => {
      targetX = window.innerWidth / 2;
      targetY = window.innerHeight / 2;
      if (!frame) frame = window.requestAnimationFrame(animateGlow);
    }, { passive: true });
  }

  function updateClock() {
    const now = new Date();
    const locale = language === 'pt' ? 'pt-BR' : 'en-US';
    document.getElementById('clock-time').textContent = now.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit'
    });
    document.getElementById('clock-date').textContent = now.toLocaleDateString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  function initializeImageFallbacks() {
    const avatarImage = document.querySelector('.avatar-image');
    const avatarFallback = document.querySelector('.avatar-fallback');
    const updateAvatar = () => {
      const loaded = avatarImage.complete && avatarImage.naturalWidth > 0;
      avatarImage.classList.toggle('is-loaded', loaded);
      avatarFallback.hidden = loaded;
    };
    avatarImage.addEventListener('load', updateAvatar);
    avatarImage.addEventListener('error', updateAvatar);
    avatarImage.hidden = false;
    if (avatarImage.complete) updateAvatar();

    document.querySelectorAll('.art-media').forEach((media) => {
      const images = Array.from(media.querySelectorAll('.art-image'));
      const updateMedia = () => {
        const loadedImages = images.filter((image) => image.complete && image.naturalWidth > 0);
        images.forEach((image) => {
          image.classList.toggle('is-loaded', image.complete && image.naturalWidth > 0);
        });
        media.classList.toggle('has-image', loadedImages.length > 0);
      };
      images.forEach((image) => {
        image.addEventListener('load', updateMedia);
        image.addEventListener('error', updateMedia);
        image.hidden = false;
      });
      if (images.some((image) => image.complete)) updateMedia();
    });
  }

  document.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-open]');
    if (openButton) {
      activatePage(openButton.dataset.open);
      return;
    }

    const filterButton = event.target.closest('.filter-button');
    if (filterButton) {
      applyFilter(filterButton.closest('.filter-bar'), filterButton.dataset.filter);
      return;
    }

    const windowAction = event.target.closest('[data-window-action]');
    if (windowAction) {
      const action = windowAction.dataset.windowAction;
      if (action === 'minimize') {
        windowEl.classList.add('is-minimized');
        windowEl.setAttribute('aria-hidden', 'true');
      } else if (action === 'restore') {
        windowEl.classList.remove('is-minimized');
        windowEl.classList.toggle('is-restored');
        windowEl.classList.add('is-open');
        windowEl.setAttribute('aria-hidden', 'false');
      } else {
        activatePage('home');
      }
      return;
    }

    if (event.target.closest('#language-toggle')) {
      language = language === 'pt' ? 'en' : 'pt';
      renderLanguage();
      return;
    }

    if (event.target.closest('#copy-email')) {
      copyEmail();
    }
  });

  renderLanguage();
  markActiveApp(activePage);
  document.querySelectorAll('.filter-bar').forEach((filterBar) => {
    const selectedButton = filterBar.querySelector('.filter-button.is-selected');
    if (selectedButton) applyFilter(filterBar, selectedButton.dataset.filter);
  });
  initializeImageFallbacks();
  updateClock();
  window.setInterval(updateClock, 1000);
  setupReactiveWallpaper();
})();
