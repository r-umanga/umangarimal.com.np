import { initBookingModal, initSiteNavigation } from '../personal.js?v=cosmic2026aa';

document.documentElement.classList.add('js-motion');

// Minimal custom cursor matching homepage feel
const cursor = document.querySelector('.custom-cursor');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (cursor && finePointer) {
  document.documentElement.classList.add('cursor-enabled');
  const label = cursor.querySelector('span');
  window.addEventListener('pointermove', (e) => {
    cursor.classList.add('tracking');
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    const hit = e.target.closest('a, button');
    if (hit) {
      cursor.classList.add('engaged');
      if (label) {
        if (hit.hasAttribute('download')) label.textContent = 'PDF';
        else if (hit.dataset.openBookingModal !== undefined) label.textContent = 'BOOK';
        else label.textContent = '';
      }
    } else {
      cursor.classList.remove('engaged');
      if (label) label.textContent = '';
    }
  }, { passive: true });
  window.addEventListener('pointerdown', () => cursor.classList.add('pressed'), { passive: true });
  window.addEventListener('pointerup', () => cursor.classList.remove('pressed'), { passive: true });
  document.addEventListener('mouseleave', () => cursor.classList.remove('tracking'));
}

// Smooth intersection reveal
const reveals = [...document.querySelectorAll('.reveal')];
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  for (const el of reveals) io.observe(el);
  // Reveal immediately visible elements on first paint
  requestAnimationFrame(() => {
    for (const el of reveals) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96) el.classList.add('visible');
    }
  });
} else {
  for (const el of reveals) el.classList.add('visible');
}

// Wire shared interactive booking modal and navigation drawer
initBookingModal();
initSiteNavigation();
