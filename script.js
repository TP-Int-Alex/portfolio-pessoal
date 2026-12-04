const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, save = true) {
  const isLight = theme === 'light';
  document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
  if (themeToggle) {
    const label = isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
    themeToggle.setAttribute('aria-pressed', String(isLight));
  }
  if (themeColor) themeColor.setAttribute('content', isLight ? '#f5f7fb' : '#0b1020');
  if (save) {
    try { localStorage.setItem('alex-theme', isLight ? 'light' : 'dark'); } catch { /* Storage may be unavailable for local files. */ }
  }
}

let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('alex-theme') || 'dark'; } catch { /* Keep the dark default. */ }
applyTheme(savedTheme, false);
themeToggle?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(nextTheme);
});

function closeMenu() {
  if (!toggle || !nav) return;
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
}

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const progress = document.querySelector('.scroll-progress span');
const backToTop = document.querySelector('.back-to-top');
let scrollFrame = 0;
function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
  if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 560);
  scrollFrame = 0;
}
window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
}, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();

const navLinks = [...document.querySelectorAll('.nav a')];
const sections = [...document.querySelectorAll('main section[id], #formacao')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));
}

const revealItems = document.querySelectorAll(
  '.hero-copy, .hero-art, .hero-stack, .section-heading, .about-intro, .about-panel, .timeline-item, .competency-card, .education-row, .project-card, .project-hint, .contact-lead, .contact-box, .contact-grand-cta, .footer > *'
);
if (!reducedMotion && 'IntersectionObserver' in window) {
  revealItems.forEach((item, index) => {
    item.classList.add('reveal-item');
    item.style.transitionDelay = `${(index % 4) * 70}ms`;
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const profileCard = document.querySelector('.profile-card');
const lanyardRig = document.querySelector('.lanyard-rig');
const badgeFlip = document.querySelector('.badge-flip');
const badgeFront = document.querySelector('.profile-front');
const badgeBack = document.querySelector('.profile-back');
if (profileCard && badgeFlip) {
  badgeFlip.addEventListener('click', () => {
    const flipped = profileCard.classList.toggle('is-flipped');
    badgeFlip.setAttribute('aria-pressed', String(flipped));
    badgeFlip.innerHTML = flipped ? '<span>↻</span> Voltar à frente' : '<span>↻</span> Girar crachá';
    badgeFront?.setAttribute('aria-hidden', String(flipped));
    badgeBack?.setAttribute('aria-hidden', String(!flipped));
  });
  if (lanyardRig && finePointer && !reducedMotion) {
    lanyardRig.addEventListener('pointermove', (event) => {
      const bounds = lanyardRig.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      lanyardRig.style.setProperty('--lanyard-angle', `${Math.max(-14, Math.min(14, x * 24 + y * 3))}deg`);
    }, { passive: true });
    lanyardRig.addEventListener('pointerleave', () => {
      lanyardRig.style.setProperty('--lanyard-angle', '0deg');
    }, { passive: true });
  }
}
