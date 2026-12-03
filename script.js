(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const header = document.querySelector('.site-header');
  const glow = document.querySelector('.cursor-glow');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];

  const setActiveNav = () => {
    const offset = window.scrollY + 120;
    let current = sections[0]?.id;

    sections.forEach((section) => {
      if (section.offsetTop <= offset) current = section.id;
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', setActiveNav, { passive: true });
  setActiveNav();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');

      entry.target.querySelectorAll('.skill-meter i').forEach((bar) => {
        bar.style.width = getComputedStyle(bar).getPropertyValue('--w');
      });

      entry.target.querySelectorAll('.counter').forEach(animateCounter);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 6, 4) * 0.06}s`;
    observer.observe(el);
  });

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = 'true';
    const target = Number(el.dataset.target || '0');
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  const typed = document.querySelector('.typed');
  if (typed && !reduceMotion) {
    const words = JSON.parse(typed.dataset.words || '[]');
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const typeLoop = () => {
      const word = words[wordIndex] || '';
      typed.textContent = word.slice(0, charIndex);

      if (!deleting && charIndex < word.length) {
        charIndex += 1;
        setTimeout(typeLoop, 70);
        return;
      }

      if (!deleting && charIndex === word.length) {
        deleting = true;
        setTimeout(typeLoop, 1400);
        return;
      }

      if (deleting && charIndex > 0) {
        charIndex -= 1;
        setTimeout(typeLoop, 36);
        return;
      }

      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(typeLoop, 280);
    };

    typeLoop();
  } else if (typed) {
    const words = JSON.parse(typed.dataset.words || '[]');
    typed.textContent = words[0] || 'Associate Tech Lead';
  }

  if (glow && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let currentX = x;
    let currentY = y;

    window.addEventListener('pointermove', (event) => {
      x = event.clientX;
      y = event.clientY;
    }, { passive: true });

    const renderGlow = () => {
      currentX += (x - currentX) * 0.12;
      currentY += (y - currentY) * 0.12;
      glow.style.left = `${currentX}px`;
      glow.style.top = `${currentY}px`;
      requestAnimationFrame(renderGlow);
    };

    renderGlow();
  }

  document.querySelectorAll('.magnetic').forEach((el) => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;

    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const offsetX = event.clientX - rect.left - rect.width / 2;
      const offsetY = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${offsetX * 0.18}px, ${offsetY * 0.22}px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateX = (0.5 - y) * 8;
      const rotateY = (x - 0.5) * 10;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
})();
