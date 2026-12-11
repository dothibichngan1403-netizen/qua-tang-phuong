(function () {
  'use strict';

  const TOTAL_PAGES = 6;
  let currentPage = 1;
  let baseFontSize = 18;
  let isPlaying = false;

  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicLabel = document.getElementById('musicLabel');

  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');

  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  const pages = document.querySelectorAll('.loc-page');
  const dotBtns = document.querySelectorAll('.loc-dot-btn');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const copyToast = document.getElementById('copyToast');

  // Khởi tạo cỡ chữ đã lưu (nếu có)
  try {
    const savedSize = parseInt(localStorage.getItem('phuong_font_size'), 10);
    if (savedSize >= 15 && savedSize <= 24) {
      baseFontSize = savedSize;
      document.documentElement.style.setProperty('--base-size', baseFontSize + 'px');
    }
  } catch (e) {}

  function setFontSize(nextSize) {
    baseFontSize = Math.max(15, Math.min(24, nextSize));
    document.documentElement.style.setProperty('--base-size', baseFontSize + 'px');
    try {
      localStorage.setItem('phuong_font_size', String(baseFontSize));
    } catch (e) {}
  }

  if (fontDecBtn) fontDecBtn.addEventListener('click', () => setFontSize(baseFontSize - 1));
  if (fontIncBtn) fontIncBtn.addEventListener('click', () => setFontSize(baseFontSize + 1));

  // Điều khiển nhạc nền "Tay Trái Chỉ Trăng"
  function updateMusicUI(playing) {
    isPlaying = playing;
    if (!musicToggleBtn || !musicLabel) return;
    if (playing) {
      musicToggleBtn.classList.add('is-playing');
      musicLabel.textContent = 'Đang phát: Tay Trái Chỉ Trăng';
    } else {
      musicToggleBtn.classList.remove('is-playing');
      musicLabel.textContent = 'Bật nhạc nền';
    }
  }

  function playMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.72;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      playMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  // Mở thiệp & tự động phát nhạc
  if (openGiftBtn && welcomeOverlay) {
    openGiftBtn.addEventListener('click', () => {
      welcomeOverlay.classList.add('is-hidden');
      playMusic();
    });
  }

  // Chuyển trang 6 Trang Lộc
  function goToPage(pageNum) {
    const target = Math.max(1, Math.min(TOTAL_PAGES, pageNum));
    currentPage = target;

    pages.forEach((p) => {
      const idx = parseInt(p.getAttribute('data-page'), 10);
      p.classList.toggle('is-active', idx === currentPage);
    });

    dotBtns.forEach((d) => {
      const idx = parseInt(d.getAttribute('data-target'), 10);
      d.classList.toggle('is-active', idx === currentPage);
      d.setAttribute('aria-current', idx === currentPage ? 'page' : 'false');
    });

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === TOTAL_PAGES;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = parseInt(btn.getAttribute('data-target'), 10);
      if (target) goToPage(target);
    });
  });

  // Phím mũi tên trái/phải
  document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // Vuốt cảm ứng trên điện thoại
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (lightbox && lightbox.classList.contains('is-open')) return;
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) return;
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // Lightbox cho Trang 4
  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Khoảnh khắc kỷ niệm Phương';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
  }

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const cap = item.querySelector('.gallery-cap');
      if (img) openLightbox(img.src, cap ? cap.textContent : img.alt);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Sao chép nhanh số điện thoại 0902.65.2225
  function showToast(msg) {
    if (!copyToast) return;
    copyToast.textContent = msg;
    copyToast.classList.add('is-visible');
    setTimeout(() => copyToast.classList.remove('is-visible'), 2600);
  }

  document.querySelectorAll('[data-copy-phone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const phone = '0902.65.2225';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phone).then(() => {
          showToast('Đã sao chép số điện thoại: ' + phone);
        }).catch(() => {
          showToast('Số điện thoại: ' + phone);
        });
      } else {
        showToast('Số điện thoại: ' + phone);
      }
    });
  });

  goToPage(1);
})();
