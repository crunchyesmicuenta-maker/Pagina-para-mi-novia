(() => {
  const starfield = document.getElementById('starfield');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lluvia lenta, estable y en una sola dirección: de arriba a abajo y hacia la derecha.
  if (starfield && !prefersReducedMotion) {
    const totalStars = 30;
    for (let i = 0; i < totalStars; i += 1) {
      const star = document.createElement('i');
      star.className = 'shooting-star';
      star.style.left = `${-8 + Math.random() * 108}%`;
      star.style.top = `${-22 + Math.random() * 28}%`;
      star.style.setProperty('--tail', `${70 + Math.random() * 190}px`);
      star.style.setProperty('--duration', `${10 + Math.random() * 8}s`);
      star.style.setProperty('--delay', `${-Math.random() * 16}s`);
      starfield.appendChild(star);
    }
  }

  const intro = document.getElementById('intro');
  const enterButton = document.getElementById('enterButton');
  const closeIntro = () => {
    if (!intro) return;
    intro.classList.add('is-hidden');
    document.body.classList.add('is-entered');
  };
  enterButton?.addEventListener('click', closeIntro);
  intro?.addEventListener('click', (event) => {
    if (event.target === intro) closeIntro();
  });
  window.setTimeout(closeIntro, 7500);

  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // 8 de diciembre de 2026, 18:00 en Paraguay (15:00 en Honduras).
  const metAt = new Date('2026-12-08T18:00:00-03:00');
  const elapsed = document.getElementById('elapsed');
  const pyClock = document.getElementById('pyClock');
  const hnClock = document.getElementById('hnClock');
  const pad = (value) => String(value).padStart(2, '0');
  const clock = (zone, locale) => new Intl.DateTimeFormat(locale, {
    timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date());

  const updateTime = () => {
    const now = new Date();
    let seconds = Math.max(0, Math.floor((now - metAt) / 1000));
    const days = Math.floor(seconds / 86400);
    seconds %= 86400;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    if (elapsed) elapsed.textContent = `${String(days).padStart(2, '0')}d · ${pad(hours)}h · ${pad(minutes)}m · ${pad(remainder)}s`;
    if (pyClock) pyClock.textContent = clock('America/Asuncion', 'es-PY');
    if (hnClock) hnClock.textContent = clock('America/Tegucigalpa', 'es-HN');
  };
  updateTime();
  window.setInterval(updateTime, 1000);
})();
