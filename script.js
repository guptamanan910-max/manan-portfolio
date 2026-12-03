(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const header = document.querySelector('.site-header');
  const glow = document.querySelector('.cursor-glow');
  const cursor = document.querySelector('.cursor');
  const progressBar = document.querySelector('.scroll-progress i');
  const loader = document.querySelector('.loader');
  const loaderBar = document.querySelector('.loader-bar i');
  const loaderCount = document.querySelector('.loader-count');

  // Loader
  const boot = () => {
    let progress = 0;
    const timer = setInterval(() => {
      progress = Math.min(progress + (reduceMotion ? 20 : 4 + Math.random() * 8), 100);
      if (loaderBar) loaderBar.style.width = `${progress}%`;
      if (loaderCount) loaderCount.textContent = `${Math.round(progress)}%`;
      if (progress >= 100) {
        clearInterval(timer);
        document.body.classList.remove('is-loading');
        requestAnimationFrame(() => document.body.classList.add('is-ready'));
        if (loader) loader.setAttribute('aria-hidden', 'true');
      }
    }, reduceMotion ? 40 : 70);
  };
  boot();

  // Nav
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll chrome
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progressBar) progressBar.style.width = `${ratio * 100}%`;
    header?.classList.toggle('scrolled', window.scrollY > 16);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...(nav?.querySelectorAll('a[href^="#"]') || [])];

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

  // Reveal + counters + meters
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('.counter').forEach(animateCounter);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('.reveal').forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 8, 5) * 0.05}s`;
    observer.observe(el);
  });

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = 'true';
    const target = Number(el.dataset.target || '0');
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Typed roles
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
        setTimeout(typeLoop, 68);
        return;
      }
      if (!deleting && charIndex === word.length) {
        deleting = true;
        setTimeout(typeLoop, 1400);
        return;
      }
      if (deleting && charIndex > 0) {
        charIndex -= 1;
        setTimeout(typeLoop, 34);
        return;
      }
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(typeLoop, 260);
    };
    typeLoop();
  } else if (typed) {
    const words = JSON.parse(typed.dataset.words || '[]');
    typed.textContent = words[0] || 'Associate Tech Lead';
  }

  // Custom cursor + glow
  if (finePointer && !reduceMotion && cursor) {
    document.body.classList.add('has-custom-cursor');
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let ringX = x;
    let ringY = y;

    window.addEventListener('pointermove', (event) => {
      x = event.clientX;
      y = event.clientY;
      cursor.querySelector('.cursor-dot').style.left = `${x}px`;
      cursor.querySelector('.cursor-dot').style.top = `${y}px`;
      if (glow) {
        glow.style.left = `${x}px`;
        glow.style.top = `${y}px`;
      }
    }, { passive: true });

    const renderCursor = () => {
      ringX += (x - ringX) * 0.18;
      ringY += (y - ringY) * 0.18;
      const ring = cursor.querySelector('.cursor-ring');
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursor);
    };
    renderCursor();

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        cursor.classList.add(`is-${el.dataset.cursor}`);
      });
      el.addEventListener('pointerleave', () => {
        cursor.classList.remove(`is-${el.dataset.cursor}`);
      });
    });
  }

  // Magnetic buttons
  document.querySelectorAll('.magnetic').forEach((el) => {
    if (reduceMotion || !finePointer) return;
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

  // Tilt + spotlight
  document.querySelectorAll('[data-tilt], .spotlight-card').forEach((card) => {
    if (reduceMotion || !finePointer) return;

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * 100;
      const py = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--spot-x', `${px}%`);
      card.style.setProperty('--spot-y', `${py}%`);

      if (card.hasAttribute('data-tilt')) {
        const rotateX = (0.5 - py / 100) * 8;
        const rotateY = (px / 100 - 0.5) * 10;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
      card.style.setProperty('--spot-x', '50%');
      card.style.setProperty('--spot-y', '50%');
    });
  });

  // Parallax chips / card
  if (!reduceMotion && finePointer) {
    const parallaxNodes = [...document.querySelectorAll('[data-parallax]')];
    window.addEventListener('pointermove', (event) => {
      const mx = (event.clientX / window.innerWidth - 0.5) * 2;
      const my = (event.clientY / window.innerHeight - 0.5) * 2;
      parallaxNodes.forEach((node) => {
        const depth = Number(node.dataset.parallax || 0.1);
        node.style.translate = `${mx * depth * 28}px ${my * depth * 22}px`;
      });
    }, { passive: true });
  }

  // Collage hover stagger polish
  document.querySelectorAll('.collage-tile').forEach((tile) => {
    tile.addEventListener('pointerenter', () => tile.classList.add('is-hot'));
    tile.addEventListener('pointerleave', () => tile.classList.remove('is-hot'));
  });

  // Particle field
  const canvas = document.getElementById('particle-field');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * DPR;
      canvas.height = height * DPR;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const count = Math.floor((width * height) / 22000);
      particles = Array.from({ length: Math.max(28, Math.min(count, 70)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.4,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.45 + 0.15
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94, 234, 212, ${p.a})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.12 * (1 - dist / 120)})`;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
  }
})();
