/**
 * PORTFOLIO LÊ VŨ HÀ - JAVASCRIPT
 * Tương tác UI, Menu mobile, Hiệu ứng cuộn, Sao chép thông tin và Xử lý form
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Khởi tạo các phần tử DOM
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopNavLinks = document.querySelectorAll('.nav-link');
  const backToTopBtn = document.getElementById('backToTop');
  const contactForm = document.getElementById('contactForm');
  const toastContainer = document.getElementById('toastContainer');
  const copyButtons = document.querySelectorAll('[data-copy]');
  const sections = document.querySelectorAll('section[id]');
  const themeToggleBtns = [
    document.getElementById('themeToggleBtn'),
    document.getElementById('themeToggleBtnMobile')
  ].filter(Boolean);

  // --- Chức năng chuyển đổi Giao diện Sáng / Tối (Light & Dark Theme) ---
  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem('portfolio_theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const applyTheme = (theme, notify = false) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio_theme', theme);

    const isDark = theme === 'dark';
    const labelText = isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';

    themeToggleBtns.forEach(btn => {
      btn.setAttribute('title', labelText);
      btn.setAttribute('aria-label', labelText);
    });

    if (notify) {
      showToast(isDark ? 'Đã chuyển sang giao diện Tối 🌙' : 'Đã chuyển sang giao diện Sáng ☀️', 'info');
    }
  };

  // Khởi tạo theme ban đầu
  applyTheme(getPreferredTheme(), false);

  // Lắng nghe sự kiện click nút đổi theme
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme, true);
    });
  });

  // Tự động thích ứng nếu hệ điều hành đổi theme và chưa có lưu thủ công
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('portfolio_theme')) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    });
  }

  // 2. Thanh tiến trình cuộn trang & Sticky Navbar
  const handleScroll = () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    // Cập nhật thanh tiến trình cuộn
    if (scrollHeight > 0 && scrollProgress) {
      const progressPercent = (scrollTop / scrollHeight) * 100;
      scrollProgress.style.width = `${progressPercent}%`;
    }

    // Đổi style navbar khi cuộn qua 30px
    if (scrollTop > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Hiển thị nút quay về đầu trang khi cuộn > 400px
    if (scrollTop > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }

    // Tự động kích hoạt active nav link tương ứng với section đang xem
    updateActiveNav(scrollTop);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Chạy ngay khi tải trang

  // 3. Highlight Menu theo vị trí trang hiện tại
  function updateActiveNav(scrollPos) {
    const offset = 140; // Điều chỉnh khoảng cách tính toán

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - offset;
      const sectionId = current.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        desktopNavLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // 4. Bật / Tắt Menu trên Thiết bị di động (Mobile Menu)
  if (hamburgerBtn && mobileMenu) {
    const toggleMobileMenu = () => {
      const isOpen = mobileMenu.classList.contains('open');
      hamburgerBtn.classList.toggle('active', !isOpen);
      mobileMenu.classList.toggle('open', !isOpen);
      hamburgerBtn.setAttribute('aria-expanded', !isOpen);
    };

    hamburgerBtn.addEventListener('click', toggleMobileMenu);

    // Đóng menu khi click vào bất kỳ liên kết nào trong mobile menu
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('active');
        mobileMenu.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Đóng menu khi click ra ngoài vùng menu
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && mobileMenu.classList.contains('open')) {
        hamburgerBtn.classList.remove('active');
        mobileMenu.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 5. Nút bấm cuộn lên đầu trang mượt mà
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 6. Hiệu ứng hiển thị khi cuộn (Scroll Reveal via Intersection Observer)
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Không unobserve để giữ trạng thái mượt mà hoặc có thể unobserve
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback cho trình duyệt cũ
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  // 7. Chức năng sao chép thông tin nhanh (Email, Số điện thoại)
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Đã sao chép "${textToCopy}" vào bộ nhớ tạm!`, 'success');
        
        // Hiệu ứng đổi nhãn nút tạm thời
        const originalText = btn.innerHTML;
        btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> <span>Đã chép</span>`;
        setTimeout(() => {
          btn.innerHTML = originalText;
        }, 2200);
      } catch (err) {
        // Fallback copy
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          showToast(`Đã sao chép "${textToCopy}"!`, 'success');
        } catch (e) {
          showToast(`Không thể sao chép tự động. Vui lòng chọn thủ công.`, 'info');
        }
        document.body.removeChild(textarea);
      }
    });
  });

  // 8. Xử lý gửi biểu mẫu liên hệ (Contact Form Simulation)
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('submitBtn');
      const nameInput = document.getElementById('name');
      const name = nameInput ? nameInput.value.trim() : 'bạn';

      // Trạng thái đang gửi (loading)
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;">
          <line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line>
          <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
          <line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line>
          <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
        </svg>
        <span>Đang gửi thông tin...</span>
      `;

      // Giả lập độ trễ gửi mạng 900ms
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
        contactForm.reset();

        showToast(`Cảm ơn ${name}! Tin nhắn của bạn đã được gửi thành công đến Lê Vũ Hà. Tôi sẽ phản hồi sớm nhất!`, 'success');
      }, 900);
    });
  }

  // 9. Hiệu ứng gõ chữ linh hoạt ở Hero (Dynamic Typing Text)
  const typingElement = document.getElementById('typingText');
  if (typingElement) {
    const roles = [
      'Editor Video & Visual (CapCut, Canva)',
      'Vận hành Sàn Shopify & TikTok Shop',
      'Cử nhân CNTT (GPA 3.62 Giỏi)',
      'Sáng tạo Content & Tối ưu chuyển đổi'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 90;

    function typeLoop() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 35;
      } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 80;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typingSpeed = 2200; // Dừng 2.2s để người đọc xem rõ
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingSpeed = 400; // Nghỉ 0.4s trước khi gõ câu mới
      }

      setTimeout(typeLoop, typingSpeed);
    }

    typeLoop();
  }

  // 10. Xử lý Tab chuyển đổi Về tôi / Học vấn
  const aboutTabBtns = document.querySelectorAll('.about-tab-btn');
  const aboutStoryPane = document.getElementById('aboutStoryPane');
  const aboutEduPane = document.getElementById('aboutEduPane');

  if (aboutTabBtns.length > 0) {
    aboutTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        aboutTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const targetTab = btn.getAttribute('data-tab');
        if (targetTab === 'about-story') {
          if (aboutStoryPane) aboutStoryPane.classList.add('active');
          if (aboutEduPane) aboutEduPane.classList.remove('active');
        } else if (targetTab === 'about-edu') {
          if (aboutEduPane) aboutEduPane.classList.add('active');
          if (aboutStoryPane) aboutStoryPane.classList.remove('active');
        }
      });
    });
  }

  // 11. Xử lý Thu gọn / Mở rộng nhiệm vụ trong Timeline (Accordion)
  const toggleTaskBtns = document.querySelectorAll('.btn-toggle-tasks');
  toggleTaskBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.timeline-card');
      if (!card) return;
      const tasks = card.querySelector('.timeline-tasks');
      const label = btn.querySelector('.toggle-label');
      const isExpanded = btn.classList.contains('expanded');

      if (isExpanded) {
        btn.classList.remove('expanded');
        btn.setAttribute('aria-expanded', 'false');
        if (label) label.textContent = 'Chi tiết công việc';
        if (tasks) tasks.classList.remove('expanded');
      } else {
        btn.classList.add('expanded');
        btn.setAttribute('aria-expanded', 'true');
        if (label) label.textContent = 'Thu gọn';
        if (tasks) tasks.classList.add('expanded');
      }
    });
  });

  // 12. Bộ lọc danh mục kỹ năng (Skills Filter Tabs)
  const skillFilterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');

  skillFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const cardCat = card.getAttribute('data-skill-cat');
        if (filter === 'all' || cardCat === filter) {
          card.classList.remove('skill-hidden');
        } else {
          card.classList.add('skill-hidden');
        }
      });
    });
  });

  // 13. Bộ lọc Dự án & Ấn phẩm (Projects Filter Tabs)
  const projectFilterBtns = document.querySelectorAll('.project-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  projectFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      projectFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-pfilter');
      projectCards.forEach(card => {
        const cat = card.getAttribute('data-pcat');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('project-hidden');
        } else {
          card.classList.add('project-hidden');
        }
      });
    });
  });

  // 14. Lightbox Modal Xem Ảnh Phóng To
  const lightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxTriggers = document.querySelectorAll('[data-lightbox-src]');

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Xem trước thiết kế';
    if (lightboxCaption) lightboxCaption.textContent = title || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  lightboxTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const src = trigger.getAttribute('data-lightbox-src');
      const title = trigger.getAttribute('data-lightbox-title');
      if (src) openLightbox(src, title);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  // 15. Tiện ích Thông báo Toast (Toast Notification)
  function showToast(message, type = 'info') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon biểu tượng
    let iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8C6239" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    if (type === 'success') {
      iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Kích hoạt animation xuất hiện
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Tự động biến mất sau 3.8s
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3800);
  }
});
