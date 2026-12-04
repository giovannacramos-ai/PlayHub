(() => {
  const slides = [...document.querySelectorAll('.feature-slide')];
  const dots = [...document.querySelectorAll('.dot')];
  const previous = document.getElementById('prevSlide');
  const next = document.getElementById('nextSlide');
  if (!slides.length) return;
  let current = 0;
  let timer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', String(active));
      dot.setAttribute('aria-label', `Ir para destaque ${i + 1}`);
    });
  }
  function stop() { if (timer) window.clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (!reducedMotion && slides.length > 1) timer = window.setInterval(() => show(current + 1), 6500);
  }
  previous?.addEventListener('click', () => { show(current - 1); start(); });
  next?.addEventListener('click', () => { show(current + 1); start(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); start(); }));
  const carousel = document.getElementById('featureCarousel');
  carousel?.addEventListener('mouseenter', stop);
  carousel?.addEventListener('mouseleave', start);
  carousel?.addEventListener('focusin', stop);
  carousel?.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  show(0); start();
})();