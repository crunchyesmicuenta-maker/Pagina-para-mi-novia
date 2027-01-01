(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Estrellas: todas comparten una trayectoria descendente hacia la derecha.
  const starfield = $('#starfield');
  if (starfield && !reducedMotion) {
    for (let index = 0; index < 30; index += 1) {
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

  // Portada de entrada.
  const intro = $('#intro');
  const closeIntro = () => { intro?.classList.add('is-hidden'); document.body.classList.add('is-entered'); };
  $('#enterButton')?.addEventListener('click', closeIntro);
  intro?.addEventListener('click', (event) => { if (event.target === intro) closeIntro(); });
  window.setTimeout(closeIntro, 7500);

  // Revelado progresivo para secciones y versos.
  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else revealItems.forEach((item) => item.classList.add('is-visible'));

  // Próxima partida: checklist persistente en el navegador.
  const planStorageKey = 'cumple-nuestra-proxima-partida-v1';
  let completedPlans = {};
  try { completedPlans = JSON.parse(localStorage.getItem(planStorageKey) || '{}'); } catch { completedPlans = {}; }
  const planInputs = $$('[data-plan]');
  const updatePlanStatus = () => {
    const total = Object.values(completedPlans).filter(Boolean).length;
    const status = $('#planStatus');
    if (status) status.textContent = `${total} plan${total === 1 ? '' : 'es'} listo${total === 1 ? '' : 's'}`;
  };
  planInputs.forEach((input) => {
    input.checked = Boolean(completedPlans[input.dataset.plan]);
    input.addEventListener('change', () => {
      completedPlans[input.dataset.plan] = input.checked;
      try { localStorage.setItem(planStorageKey, JSON.stringify(completedPlans)); } catch { /* almacenamiento opcional */ }
      updatePlanStatus();
    });
  });
  updatePlanStatus();
  $('#resetPlans')?.addEventListener('click', () => {
    completedPlans = {};
    planInputs.forEach((input) => { input.checked = false; });
    try { localStorage.removeItem(planStorageKey); } catch { /* almacenamiento opcional */ }
    updatePlanStatus();
  });
  $$('[data-plan-tab]').forEach((tab) => tab.addEventListener('click', () => {
    $$('[data-plan-tab]').forEach((item) => { item.classList.toggle('is-active', item === tab); item.setAttribute('aria-selected', item === tab ? 'true' : 'false'); });
    $$('.plan-list').forEach((panel) => { const active = panel.id === tab.dataset.planTab; panel.hidden = !active; panel.classList.toggle('is-active', active); });
  }));

  // Reproductor musical. Las URLs se reemplazan en data-src del HTML.
  const audio = $('#audioPlayer');
  const playButton = $('#playButton');
  const progressBar = $('#progressBar');
  const currentTime = $('#currentTime');
  const duration = $('#duration');
  const audioStatus = $('#audioStatus');
  const trackTitle = $('#trackTitle');
  const trackNote = $('#trackNote');
  const formatTime = (value) => { if (!Number.isFinite(value) || value < 0) return '00:00'; const mins = Math.floor(value / 60); return `${String(mins).padStart(2, '0')}:${String(Math.floor(value % 60)).padStart(2, '0')}`; };
  const setAudioStatus = (text, state = '') => { if (!audioStatus) return; audioStatus.textContent = text; audioStatus.className = `audio-status${state ? ` is-${state}` : ''}`; };
  const loadTrack = (button) => {
    if (!audio || !button) return;
    $$('.track-choice').forEach((item) => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', active ? 'true' : 'false'); });
    if (trackTitle) trackTitle.textContent = button.dataset.title || 'Canción especial';
    if (trackNote) trackNote.textContent = button.dataset.note || '';
    audio.pause();
    const source = (button.dataset.src || '').trim();
    audio.removeAttribute('src');
    audio.load();
    if (!source) { playButton.disabled = true; progressBar.disabled = true; progressBar.value = 0; setAudioStatus('Sin audio configurado'); return; }
    audio.src = source;
    audio.load();
    playButton.disabled = false; progressBar.disabled = false; setAudioStatus('Cargando audio…');
  };
  $$('.track-choice').forEach((button) => button.addEventListener('click', () => loadTrack(button)));
  loadTrack($('.track-choice.is-active') || $('.track-choice'));
  audio?.addEventListener('loadedmetadata', () => { if (duration) duration.textContent = formatTime(audio.duration); setAudioStatus('Audio listo', 'ready'); });
  audio?.addEventListener('error', () => { playButton.disabled = true; progressBar.disabled = true; setAudioStatus('No se pudo cargar el audio', 'error'); });
  audio?.addEventListener('timeupdate', () => { if (currentTime) currentTime.textContent = formatTime(audio.currentTime); if (progressBar && Number.isFinite(audio.duration)) progressBar.value = (audio.currentTime / audio.duration) * 100; });
  audio?.addEventListener('ended', () => { if (playButton) { playButton.textContent = '▶'; playButton.setAttribute('aria-label', 'Reproducir'); } });
  playButton?.addEventListener('click', async () => { if (!audio?.src) return; if (audio.paused) { try { await audio.play(); playButton.textContent = 'Ⅱ'; playButton.setAttribute('aria-label', 'Pausar'); } catch { setAudioStatus('Pulsa de nuevo para reproducir', 'error'); } } else { audio.pause(); playButton.textContent = '▶'; playButton.setAttribute('aria-label', 'Reproducir'); } });
  progressBar?.addEventListener('input', () => { if (audio && Number.isFinite(audio.duration)) audio.currentTime = (Number(progressBar.value) / 100) * audio.duration; });
  $('#lyricsToggle')?.addEventListener('click', (event) => { const panel = $('#lyricsPanel'); if (!panel) return; const show = panel.hidden; panel.hidden = !show; event.currentTarget.setAttribute('aria-expanded', show ? 'true' : 'false'); event.currentTarget.textContent = show ? 'Ocultar letra / estrofas' : 'Mostrar letra / estrofas'; });

  // Alternancia entre captura principal y recuerdos.
  $$('[data-memory-tab]').forEach((tab) => tab.addEventListener('click', () => {
    $$('[data-memory-tab]').forEach((item) => { const active = item === tab; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', active ? 'true' : 'false'); });
    $$('.memory-view').forEach((view) => { view.hidden = view.id !== tab.dataset.memoryTab; view.classList.toggle('is-active', view.id === tab.dataset.memoryTab); });
  }));

  // Imagen con estado de respaldo y lightbox para recuerdos/frases.
  const originImage = $('#originImage');
  originImage?.addEventListener('error', () => { originImage.hidden = true; const fallback = $('#imageFallback'); if (fallback) fallback.hidden = false; });
  const lightbox = $('#lightbox'); const lightboxImage = $('#lightboxImage'); const lightboxText = $('#lightboxText');
  const openLightbox = ({ image, text }) => { if (!lightbox) return; if (image) { lightboxImage.src = image; lightboxImage.hidden = false; lightboxText.hidden = true; } else { lightboxImage.hidden = true; lightboxText.textContent = text; lightboxText.hidden = false; } lightbox.showModal?.(); };
  const originFigure = $('.origin-image');
  const openOriginImage = () => { if (originImage && !originImage.hidden) openLightbox({ image: originImage.currentSrc || originImage.src }); };
  originFigure?.addEventListener('click', openOriginImage);
  originFigure?.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openOriginImage(); } });
  $$('.gallery-quote').forEach((quote) => quote.addEventListener('click', () => openLightbox({ text: quote.dataset.lightboxText || quote.textContent })));
  $('[data-close-lightbox]')?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });

  // Backstage de anécdotas: filtros y lectura ampliada.
  const anecdoteDialog = $('#anecdoteDialog');
  $$('[data-filter]').forEach((filter) => filter.addEventListener('click', () => {
    $$('[data-filter]').forEach((item) => item.classList.toggle('is-active', item === filter));
    const selected = filter.dataset.filter;
    $$('.anecdote-card').forEach((card) => card.classList.toggle('is-hidden', selected !== 'all' && card.dataset.anecdoteType !== selected));
  }));
  $$('.anecdote-card').forEach((card) => card.addEventListener('click', () => { $('#dialogTitle').textContent = card.dataset.anecdoteTitle || 'Una anécdota'; $('#dialogContext').textContent = card.dataset.anecdoteContext || 'Backstage'; $('#dialogText').textContent = card.dataset.anecdoteText || ''; anecdoteDialog?.showModal?.(); }));
  $('[data-close-dialog]')?.addEventListener('click', () => anecdoteDialog?.close());
  anecdoteDialog?.addEventListener('click', (event) => { if (event.target === anecdoteDialog) anecdoteDialog.close(); });

  // Contador con referencia UTC explícita: 18:00 Paraguay = 21:00 UTC.
  const MET_AT_UTC = '2026-12-08T21:00:00.000Z';
  const elapsed = $('#elapsed'); const pyClock = $('#pyClock'); const hnClock = $('#hnClock');
  const pad = (value) => String(value).padStart(2, '0');
  const formatClock = (zone, locale) => { try { return new Intl.DateTimeFormat(locale, { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()); } catch { return new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } };
  const metAt = new Date(MET_AT_UTC); const validDate = !Number.isNaN(metAt.getTime());
  const updateClocks = () => {
    const now = new Date();
    if (!validDate) { if (elapsed) elapsed.textContent = 'Fecha no disponible'; } else { let seconds = Math.max(0, Math.floor((now - metAt) / 1000)); const days = Math.floor(seconds / 86400); seconds %= 86400; const hours = Math.floor(seconds / 3600); seconds %= 3600; const mins = Math.floor(seconds / 60); const secs = seconds % 60; if (elapsed) elapsed.textContent = `${days}d · ${pad(hours)}h · ${pad(mins)}m · ${pad(secs)}s`; }
    if (pyClock) pyClock.textContent = formatClock('America/Asuncion', 'es-PY');
    if (hnClock) hnClock.textContent = formatClock('America/Tegucigalpa', 'es-HN');
  };
  updateClocks(); window.setInterval(updateClocks, 1000);

  // Cápsula del tiempo. Para probarla localmente: añade ?capsule-test=1 a la URL.
  const CAPSULE_TEST_MODE = new URLSearchParams(window.location.search).get('capsule-test') === '1';
  const capsuleMessages = ['Gracias por seguir eligiéndonos. Todo lo que viene todavía tiene tu nombre.', 'Si estamos leyendo esto, significa que seguimos construyendo nuestra historia. Te elegiría otra vez.'];
  const formatRemaining = (milliseconds) => { let seconds = Math.max(0, Math.floor(milliseconds / 1000)); const days = Math.floor(seconds / 86400); seconds %= 86400; const hours = Math.floor(seconds / 3600); seconds %= 3600; const mins = Math.floor(seconds / 60); return `${days}d · ${pad(hours)}h · ${pad(mins)}m`; };
  const updateCapsules = () => { $$('.capsule-card').forEach((card, index) => { const unlock = new Date(card.dataset.unlock); const unlocked = CAPSULE_TEST_MODE || (!Number.isNaN(unlock.getTime()) && Date.now() >= unlock.getTime()); const countdown = $('.capsule-countdown', card); const button = $('.capsule-button', card); if (unlocked) { card.classList.add('is-unlocked'); if (countdown) countdown.textContent = 'Desbloqueada · puedes abrirla'; if (button) { button.disabled = false; button.textContent = 'Abrir mensaje sellado'; button.onclick = () => { $('#dialogTitle').textContent = 'Un mensaje para nosotros'; $('#dialogContext').textContent = 'Cápsula abierta'; $('#dialogText').textContent = capsuleMessages[index] || capsuleMessages[0]; anecdoteDialog?.showModal?.(); }; } } else if (countdown) countdown.textContent = `Se desbloquea en ${formatRemaining(unlock.getTime() - Date.now())}`; }); };
  updateCapsules(); window.setInterval(updateCapsules, 60000);
})();
