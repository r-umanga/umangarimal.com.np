// Tilted Elliptical Constellation Ring (modeled on cipher.tv).
// Responsive across desktop, ultrawide, iPad/tablet, and mobile aspect ratios.
// Idle: full-color frames rotating gracefully on solid matte obsidian.
// Hover: pauses rotation, spotlights hovered card in full color while dimming/desaturating all others,
// and cipher-scrambles bottom bar index + photo caption.

export function initOrbit({grid, photos, onOpen}) {
  const cards = [...grid.children];
  const stage = grid.closest('.constellation');
  const indexEl = stage ? stage.querySelector('[data-orbit-index]') : null;
  const labelEl = stage ? stage.querySelector('[data-orbit-label]') : null;

  const total = photos.length;
  const mobileMQ = matchMedia('(max-width:700px)');
  const tabletMQ = matchMedia('(max-width:1050px)');

  function targetSlotCount() {
    if (mobileMQ.matches) return 10;
    if (tabletMQ.matches) return 12;
    return 14;
  }

  let SLOTS = targetSlotCount();

  const IDLE_INDEX = `${String(total).padStart(2, '0')} FRAMES · ARCHIVE`;
  const IDLE_LABEL = 'CONSTELLATION';
  const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/•∆§';

  let currentAngle = 0;
  const autoSpeed = 0.0022;
  let hoveredPhotoIdx = -1;
  const cardHoverWeight = new Float32Array(cards.length);

  let drag = null;
  let raf = 0;
  let lastTime = 0;
  let visible = true;
  let modal = false;
  let suppressClickUntil = 0;

  let slotPhotos = [];
  let photoHead = 0;
  let lastRotStep = 0;

  function resetSlots() {
    SLOTS = targetSlotCount();
    slotPhotos = [];
    for (let s = 0; s < SLOTS; s++) {
      slotPhotos.push(s % total);
    }
    photoHead = SLOTS % total;
    lastRotStep = Math.floor(currentAngle / ((2 * Math.PI) / SLOTS));
    slotPhotos.forEach(ensureImageLoaded);
  }

  function ensureImageLoaded(index) {
    if (index < 0 || index >= cards.length) return;
    const img = cards[index].querySelector('img');
    if (img && img.dataset.src) {
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
  }

  const scrambleState = new WeakMap();
  function scrambleTo(el, targetText) {
    if (!el) return;
    const upperTarget = String(targetText || '').toUpperCase();
    const prev = scrambleState.get(el);
    if (prev && prev.target === upperTarget) return;
    if (prev && prev.raf) cancelAnimationFrame(prev.raf);

    const startTime = performance.now();
    const duration = 300;
    const state = { target: upperTarget, raf: 0 };
    scrambleState.set(el, state);

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const lockedCount = Math.floor(t * upperTarget.length);
      let out = '';
      for (let i = 0; i < upperTarget.length; i++) {
        const ch = upperTarget[i];
        if (ch === ' ' || ch === '·' || ch === '—') {
          out += ch;
        } else if (i < lockedCount || t >= 1) {
          out += ch;
        } else {
          out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        }
      }
      el.textContent = out;
      if (t < 1) {
        state.raf = requestAnimationFrame(frame);
      } else {
        el.textContent = upperTarget;
        state.raf = 0;
      }
    }
    state.raf = requestAnimationFrame(frame);
  }

  function setFooterForPhoto(photoIdx) {
    if (photoIdx < 0 || !photos[photoIdx]) {
      grid.classList.remove('has-hover');
      scrambleTo(indexEl, IDLE_INDEX);
      scrambleTo(labelEl, IDLE_LABEL);
    } else {
      grid.classList.add('has-hover');
      scrambleTo(indexEl, String(photoIdx + 1).padStart(3, '0'));
      scrambleTo(labelEl, photos[photoIdx].title || `FRAME ${photoIdx + 1}`);
    }
  }

  function updateSlots(delta) {
    currentAngle += delta;
    const unit = (2 * Math.PI) / SLOTS;
    const rotStep = Math.floor(currentAngle / unit);
    if (rotStep !== lastRotStep) {
      const stepDiff = rotStep - lastRotStep;
      lastRotStep = rotStep;
      if (stepDiff > 0) {
        for (let i = 0; i < Math.min(stepDiff, SLOTS); i++) {
          const backSlot = ((Math.round((0.5 * Math.PI - currentAngle) / unit) % SLOTS) + SLOTS) % SLOTS;
          const nextPhoto = photoHead % total;
          if (!slotPhotos.includes(nextPhoto)) {
            slotPhotos[backSlot] = nextPhoto;
            ensureImageLoaded(nextPhoto);
          }
          photoHead = (photoHead + 1) % total;
        }
      } else if (stepDiff < 0) {
        for (let i = 0; i < Math.min(-stepDiff, SLOTS); i++) {
          const backSlot = ((Math.round((0.5 * Math.PI - currentAngle) / unit) % SLOTS) + SLOTS) % SLOTS;
          photoHead = (photoHead - 1 + total) % total;
          const prevPhoto = photoHead;
          if (!slotPhotos.includes(prevPhoto)) {
            slotPhotos[backSlot] = prevPhoto;
            ensureImageLoaded(prevPhoto);
          }
        }
      }
    }
  }

  function draw() {
    const w = grid.clientWidth || 1000;
    const h = grid.clientHeight || 640;

    // Cipher.tv-calibrated proportional constellation ring:
    // Driven by unified box S = min(w * k, h) so 1366x768, 1920x1080, 2560x1440,
    // tablets, and small mobile displays keep the exact tilted overlapping halo shape.
    const sample = cards[slotPhotos[0]];
    const S = mobileMQ.matches ? Math.min(w * 0.88, h) : tabletMQ.matches ? Math.min(w * 0.78, h) : Math.min(w * 0.72, h);
    const cardW = (sample && sample.offsetWidth) || Math.round(S * 0.305);
    const cardH = (sample && sample.offsetHeight) || Math.round(cardW * 0.63);

    const activeSet = new Set(slotPhotos);
    cards.forEach((card, idx) => {
      if (!activeSet.has(idx)) {
        card.hidden = true;
        card.style.display = 'none';
        card.classList.remove('is-hovered');
      }
    });

    const hoverZoom = mobileMQ.matches ? 0.22 : 0.26;
    const safeX = cardW * 0.5 * (1.08 + hoverZoom * 0.7);
    const safeY = cardH * 0.5 * (1.08 + hoverZoom * 0.7);
    const tiltFactor = mobileMQ.matches ? -0.14 : tabletMQ.matches ? -0.17 : -0.22;

    const maxRx = Math.max(68, w * 0.5 - safeX);
    const desiredRx = mobileMQ.matches
      ? w * 0.35
      : tabletMQ.matches
        ? S * 0.395
        : S * 0.405;
    const rx = Math.min(maxRx, desiredRx);

    const tiltDrop = rx * Math.abs(tiltFactor) * 0.52;
    const maxRy = Math.max(76, h * 0.5 - safeY - tiltDrop);
    const desiredRy = mobileMQ.matches
      ? Math.max(rx * 0.90, h * 0.265)
      : tabletMQ.matches
        ? S * 0.305
        : S * 0.295;
    const ry = Math.min(maxRy, desiredRy);

    for (let s = 0; s < SLOTS; s++) {
      const photoIdx = slotPhotos[s];
      const card = cards[photoIdx];
      if (!card) continue;

      const angle = currentAngle + (s * (2 * Math.PI / SLOTS));
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const x = cosA * rx;
      const y = sinA * ry + cosA * rx * tiltFactor;

      const depth = (sinA + 1) * 0.5;
      const baseScale = mobileMQ.matches ? (0.86 + depth * 0.20) : (0.88 + depth * 0.20);
      const zBase = Math.round(20 + depth * 90 + (s % 2));

      const isHovered = (photoIdx === hoveredPhotoIdx);
      const targetHover = isHovered ? 1 : 0;
      cardHoverWeight[photoIdx] += (targetHover - cardHoverWeight[photoIdx]) * 0.22;
      const hw = cardHoverWeight[photoIdx];

      const finalScale = baseScale * (1 + hw * hoverZoom);
      const finalZ = isHovered ? 400 : (hw > 0.05 ? Math.round(250 + hw * 140) : zBase);

      card.hidden = false;
      card.style.display = 'block';
      card.classList.toggle('is-hovered', isHovered);
      card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${finalScale.toFixed(3)})`;
      card.style.zIndex = finalZ;
    }
  }

  function allowed() {
    return visible && !document.hidden && !modal;
  }

  function tick(now) {
    raf = 0;
    if (!allowed()) return;
    const dt = Math.min(now - (lastTime || now - 16.67), 40);
    lastTime = now;

    if (!drag && hoveredPhotoIdx < 0) {
      updateSlots(autoSpeed * (dt / 16.67));
    }

    draw();

    let settling = false;
    for (let i = 0; i < cardHoverWeight.length; i++) {
      if (cardHoverWeight[i] > 0.005 && cardHoverWeight[i] < 0.995) {
        settling = true;
        break;
      }
    }
    if (allowed() && (hoveredPhotoIdx < 0 || settling || drag)) {
      raf = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (allowed() && !raf) {
      lastTime = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function sync() {
    modal = !!document.querySelector('dialog[open]');
    if (!allowed() && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      wake();
    }
  }

  cards.forEach((card, index) => {
    const button = card.querySelector('button');
    if (button) {
      button.addEventListener('click', e => {
        if (Date.now() < suppressClickUntil) {
          e.preventDefault();
          return;
        }
        onOpen(index);
      });
    }

    card.addEventListener('pointerenter', () => {
      if (drag && drag.moved) return;
      hoveredPhotoIdx = index;
      setFooterForPhoto(index);
      wake();
    });
    card.addEventListener('pointerleave', () => {
      if (hoveredPhotoIdx === index) {
        hoveredPhotoIdx = -1;
        setFooterForPhoto(-1);
        wake();
      }
    });
  });

  grid.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = {
      id: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      moved: false
    };
  });

  grid.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.lastX;
    const totalDx = e.clientX - drag.startX;

    if (!drag.moved && Math.abs(totalDx) > 8) {
      drag.moved = true;
      hoveredPhotoIdx = -1;
      setFooterForPhoto(-1);
      grid.setPointerCapture(e.pointerId);
      grid.classList.add('dragging');
    }

    if (drag.moved) {
      drag.lastX = e.clientX;
      const width = grid.clientWidth || 1000;
      const deltaAngle = (dx / width) * Math.PI * 1.4;
      updateSlots(-deltaAngle);
      draw();
      wake();
    }
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {
      suppressClickUntil = Date.now() + 320;
      if (grid.hasPointerCapture(drag.id)) {
        grid.releasePointerCapture(drag.id);
      }
      grid.classList.remove('dragging');
    }
    drag = null;
    wake();
  }

  grid.addEventListener('pointerup', endDrag);
  grid.addEventListener('pointercancel', endDrag);

  grid.addEventListener('keydown', e => {
    const unit = (2 * Math.PI) / SLOTS;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateSlots(-unit);
      draw();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateSlots(unit);
      draw();
    }
  });

  const prevBtn = stage ? stage.querySelector('[data-orbit-prev]') : null;
  const nextBtn = stage ? stage.querySelector('[data-orbit-next]') : null;

  prevBtn?.addEventListener('click', () => {
    const unit = (2 * Math.PI) / SLOTS;
    updateSlots(unit);
    draw();
  });
  nextBtn?.addEventListener('click', () => {
    const unit = (2 * Math.PI) / SLOTS;
    updateSlots(-unit);
    draw();
  });

  if ('IntersectionObserver' in globalThis && stage) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.05 });
    observer.observe(stage);
  }

  const onBreakpoint = () => {
    if (targetSlotCount() !== SLOTS) resetSlots();
    draw();
  };
  mobileMQ.addEventListener('change', onBreakpoint);
  tabletMQ.addEventListener('change', onBreakpoint);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', () => draw(), { passive: true });
  if ('ResizeObserver' in globalThis) {
    new ResizeObserver(() => draw()).observe(grid);
  }

  resetSlots();
  draw();
  wake();

  return {
    filter: () => { draw(); }
  };
}
