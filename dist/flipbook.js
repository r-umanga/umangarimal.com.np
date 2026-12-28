// Interactive 3D Drag & Animated Page-Turn Photobook (#photo-book)
// Supports real-time pointer/touch drag peeling in 3D, button/keyboard flips,
// 3D cover swing, closing colophon, and click-to-lightbox inspection.

export function initFlipbook({ photos, onOpen }) {
  const dialog = document.querySelector('#photo-book');
  if (!dialog) return;

  const stage = dialog.querySelector('.album-stage');
  const spread = dialog.querySelector('.album-spread');
  const label = dialog.querySelector('[data-album-count]');
  const cover = dialog.querySelector('[data-album-cover]');
  const prev = dialog.querySelector('[data-album-prev]');
  const next = dialog.querySelector('[data-album-next]');
  const edgePrev = dialog.querySelector('[data-album-edge-prev]');
  const edgeNext = dialog.querySelector('[data-album-edge-next]');
  const closeBtn = dialog.querySelector('[data-album-close]');
  const toCoverBtn = dialog.querySelector('[data-album-tocover]');
  const chapterButtons = [...dialog.querySelectorAll('[data-album-chapter]')];

  let activeChapter = 'all';
  let activePhotos = photos;
  const compact = matchMedia('(max-width:760px)');
  let stride = compact.matches ? 1 : 2;
  let page = 0;
  let covered = true;
  let busy = false;
  let animFrame = 0;
  let suppressClickUntil = 0;
  let activeTurn = null;
  let activeDrag = null;
  let lastFocus = null;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function maxStartPage() {
    return Math.max(0, Math.floor((Math.max(1, activePhotos.length) - 1) / stride) * stride);
  }

  function preloadAround(idx) {
    for (let offset = 0; offset < 4; offset++) {
      const p = activePhotos[idx + offset];
      if (!p) continue;
      const pre = new Image();
      pre.src = p.src || p.thumb;
    }
  }

  function makeColophonPage(number) {
    const leaf = document.createElement('div');
    leaf.className = 'album-page album-page--colophon';
    leaf.dataset.page = number;
    leaf.dataset.side = 'right';
    const chapterLabel = activeChapter === 'all' ? 'Creative gallery.' : `${activeChapter[0].toUpperCase()}${activeChapter.slice(1)} chapter.`;
    leaf.innerHTML = `
      <span class="album-running-head" aria-hidden="true">MONOGRAPH VOL. 01 · END</span>
      <div class="album-colophon-inner">
        <span class="meta">${activeChapter === 'all' ? 'END OF ARCHIVE' : 'END OF CHAPTER'}</span>
        <h3>${chapterLabel.replace('.', '')}<em>.</em></h3>
        <p>${activePhotos.length} archival frames photographed across Kathmandu &amp; Nepal on Canon EOS 850D (18–55mm &amp; 55–250mm).</p>
        <div class="album-colophon-sig">Umanga Rimal</div>
        <button type="button" class="album-colophon-reset" data-colophon-cover>Return to cover ↺</button>
      </div>
      <span class="album-folio">${String(number + 1).padStart(2, '0')}</span>
    `;
    return leaf;
  }

  function makePage(number, sideOverride) {
    const side = sideOverride || (number % 2 ? 'right' : 'left');
    if (number >= activePhotos.length) {
      return makeColophonPage(number);
    }

    const photo = activePhotos[number];
    const leaf = document.createElement('div');
    leaf.className = 'album-page album-page-single';
    leaf.dataset.page = number;
    leaf.dataset.side = side;

    const running = document.createElement('span');
    running.className = 'album-running-head';
    running.textContent = side === 'right' ? 'UMANGA RIMAL · KATHMANDU' : 'LIFE, OBSERVED · VOL. 01';
    running.setAttribute('aria-hidden', 'true');
    leaf.append(running);

    const figure = document.createElement('figure');
    const button = document.createElement('button');
    const frame = document.createElement('span');
    const img = new Image();
    const zoomTag = document.createElement('span');
    const caption = document.createElement('figcaption');

    button.type = 'button';
    button.className = 'album-photo';
    button.dataset.photoIndex = number;
    button.setAttribute('aria-label', `Inspect plate ${number + 1}: ${photo.title}`);

    frame.className = 'album-photo-mat';
    img.src = photo.src || photo.thumb;
    img.alt = photo.alt || photo.title;
    img.width = photo.width || photo.thumbWidth || 1080;
    img.height = photo.height || photo.thumbHeight || 1350;
    img.decoding = 'async';
    img.loading = 'eager';
    img.draggable = false;

    zoomTag.className = 'album-zoom-pill';
    zoomTag.setAttribute('aria-hidden', 'true');
    zoomTag.textContent = 'Inspect ↗';

    frame.append(img, zoomTag);
    button.append(frame);

    const numStr = String(number + 1).padStart(2, '0');
    const lensStr = photo.note || (photo.lens === 'tele-55-250' ? 'EF-S 55–250mm' : 'EF-S 18–55mm');
    caption.innerHTML = `<strong>${numStr} — ${photo.title}</strong><span>${photo.categoryLabel || photo.category} · ${lensStr}</span>`;

    figure.append(button, caption);
    leaf.append(figure);

    const folio = document.createElement('span');
    folio.className = 'album-folio';
    folio.textContent = numStr;
    leaf.append(folio);
    return leaf;
  }

  function currentPages(basePage = page) {
    if (stride === 1) {
      return [makePage(basePage, 'right')];
    }
    return [makePage(basePage, 'left'), makePage(basePage + 1, 'right')];
  }

  function controls() {
    const maxStart = maxStartPage();
    if (prev) prev.disabled = busy || covered || page === 0;
    if (next) {
      next.disabled = busy || (!covered && page >= maxStart);
      next.textContent = covered ? 'Open book →' : 'Next →';
    }
    if (toCoverBtn) toCoverBtn.disabled = busy || covered;
    if (edgePrev) edgePrev.disabled = prev ? prev.disabled : true;
    if (edgeNext) edgeNext.disabled = next ? next.disabled : true;

    if (label) {
      const count = activePhotos.length;
      if (covered) {
        const ch = activeChapter === 'all' ? 'COLLECTOR MONOGRAPH' : `${activeChapter.toUpperCase()} CHAPTER`;
        label.textContent = `${count} PLATES · ${ch}`;
      } else if (stride === 1) {
        label.textContent = `PLATE ${String(page + 1).padStart(2, '0')} / ${count}`;
      } else {
        const rightNum = Math.min(page + 2, count);
        const range = rightNum > page + 1
          ? `${String(page + 1).padStart(2, '0')}–${String(rightNum).padStart(2, '0')}`
          : String(page + 1).padStart(2, '0');
        label.textContent = `PLATES ${range} / ${count}`;
      }
    }
    if (stage) stage.setAttribute('aria-busy', String(busy));
  }

  function clearTurnDom() {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = 0;
    }
    if (activeTurn) {
      activeTurn.sheet?.remove();
      activeTurn.shadow?.remove();
      activeTurn = null;
    }
    stage?.classList.remove('album-dragging');
  }

  function render() {
    if (!spread) return;
    clearTurnDom();
    spread.replaceChildren(...currentPages());
    spread.inert = covered;
    preloadAround(page + stride);
    controls();
  }

  // ---- Interactive 3D Cover Swing ----
  function setCoverProgress(p) {
    if (!cover) return;
    const t = clamp(p, 0, 1);
    const angle = -t * 155;
    cover.style.transformOrigin = 'left center';
    cover.style.transform = `translateX(-50%) rotateY(${angle.toFixed(2)}deg)`;
    cover.style.opacity = String(t > 0.65 ? clamp(1 - (t - 0.65) / 0.35, 0, 1) : 1);
    if (spread) spread.style.opacity = String(clamp(t * 1.4, 0, 1));
  }

  function animateCoverTo(target, startP = 0, duration = 420) {
    if (busy && animFrame) cancelAnimationFrame(animFrame);
    busy = true;
    dialog.classList.add('album-opening');
    if (spread) {
      spread.inert = false;
      spread.style.opacity = String(startP);
    }
    controls();

    const startTime = performance.now();
    function step(now) {
      const elapsed = clamp((now - startTime) / duration, 0, 1);
      const eased = easeOutCubic(elapsed);
      const val = startP + (target - startP) * eased;
      setCoverProgress(val);
      if (elapsed < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        animFrame = 0;
        busy = false;
        dialog.classList.remove('album-opening', 'album-dragging-cover');
        if (spread) spread.style.opacity = '';
        if (target >= 0.99) {
          covered = false;
          if (cover) {
            cover.hidden = true;
            cover.style.transform = '';
            cover.style.opacity = '';
          }
          dialog.classList.remove('album-covered');
          render();
          spread.querySelector('button')?.focus();
        } else {
          covered = true;
          if (cover) {
            cover.hidden = false;
            cover.style.transform = '';
            cover.style.opacity = '1';
          }
          dialog.classList.add('album-covered');
          render();
        }
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  function openCover() {
    if (!covered || busy) return;
    animateCoverTo(1, 0, 440);
  }

  function closeToCover() {
    if (covered || busy) return;
    busy = true;
    covered = true;
    page = 0;
    if (cover) {
      cover.hidden = false;
      cover.style.opacity = '0';
      cover.style.transform = 'translateX(-50%) rotateY(-120deg)';
    }
    dialog.classList.add('album-covered', 'album-opening');
    controls();

    const startTime = performance.now();
    function step(now) {
      const elapsed = clamp((now - startTime) / 380, 0, 1);
      const val = 1 - easeOutCubic(elapsed);
      setCoverProgress(val);
      if (elapsed < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        animFrame = 0;
        busy = false;
        dialog.classList.remove('album-opening');
        if (cover) {
          cover.style.transform = '';
          cover.style.opacity = '1';
        }
        if (spread) spread.style.opacity = '';
        render();
        cover?.focus();
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  // ---- Real 3D Flipping Page Sheet Engine ----
  function beginPageTurn(direction) {
    if (covered || busy) return null;
    const dest = clamp(page + direction * stride, 0, maxStartPage());
    if (dest === page) return null;

    busy = true;
    controls();

    // Update underlying spread to reveal destination halves underneath the turning sheet
    if (stride === 2) {
      if (direction > 0) {
        // Flipping right -> left: left base stays page, right base reveals dest+1
        spread.replaceChildren(makePage(page, 'left'), makePage(dest + 1, 'right'));
      } else {
        // Flipping left -> right: left base reveals dest, right base stays page+1
        spread.replaceChildren(makePage(dest, 'left'), makePage(page + 1, 'right'));
      }
    } else {
      // Single-page mobile: Next peels current off dest; Prev lays dest back onto current
      spread.replaceChildren(makePage(direction > 0 ? dest : page, 'right'));
    }

    const sheet = document.createElement('div');
    sheet.className = `album-turn-sheet ${direction > 0 ? 'is-next' : 'is-prev'} ${stride === 1 ? 'is-single' : ''}`;

    const frontFace = document.createElement('div');
    frontFace.className = 'album-face album-face-front';

    const backFace = document.createElement('div');
    backFace.className = 'album-face album-face-back';

    if (stride === 2) {
      if (direction > 0) {
        frontFace.append(makePage(page + 1, 'right'));
        backFace.append(makePage(dest, 'left'));
      } else {
        frontFace.append(makePage(page, 'left'));
        backFace.append(makePage(dest + 1, 'right'));
      }
    } else {
      frontFace.append(makePage(direction > 0 ? page : dest, 'right'));
    }

    const sheen = document.createElement('div');
    sheen.className = 'album-face-sheen';
    frontFace.append(sheen);

    const backSheen = document.createElement('div');
    backSheen.className = 'album-face-sheen';
    backFace.append(backSheen);

    sheet.append(frontFace, backFace);

    const shadow = document.createElement('div');
    shadow.className = `album-turn-shadow ${direction > 0 ? 'shadow-next' : 'shadow-prev'}`;

    stage.append(shadow, sheet);
    preloadAround(dest + stride);

    activeTurn = { direction, dest, sheet, shadow, sheen, backSheen, progress: 0 };
    return activeTurn;
  }

  function applyTurnProgress(turnState, p) {
    if (!turnState) return;
    const t = clamp(p, 0, 1);
    turnState.progress = t;

    if (stride === 1) {
      // Single mobile page sweeps open/closed cleanly in 3D from left spine
      const angle = turnState.direction > 0 ? -t * 108 : -(1 - t) * 108;
      const op = turnState.direction > 0
        ? clamp(1 - Math.max(0, t - 0.55) / 0.45, 0, 1)
        : clamp(t / 0.35, 0, 1);
      turnState.sheet.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      turnState.sheet.style.opacity = op.toFixed(3);
      turnState.shadow.style.opacity = String(Math.sin(t * Math.PI) * 0.48);
      return;
    }

    const angle = turnState.direction > 0 ? -t * 180 : t * 180;
    const arcLift = Math.sin(t * Math.PI);
    turnState.sheet.style.transform = `translateZ(${(arcLift * 14).toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`;
    turnState.shadow.style.opacity = (arcLift * 0.52).toFixed(3);
    turnState.sheen.style.opacity = (arcLift * 0.45).toFixed(3);
    turnState.backSheen.style.opacity = (arcLift * 0.38).toFixed(3);
  }

  function finishTurn(turnState, commit, duration = 420) {
    if (!turnState) return;
    const startP = turnState.progress;
    const targetP = commit ? 1 : 0;
    const startTime = performance.now();

    function step(now) {
      const elapsed = clamp((now - startTime) / duration, 0, 1);
      const val = startP + (targetP - startP) * easeOutCubic(elapsed);
      applyTurnProgress(turnState, val);
      if (elapsed < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        animFrame = 0;
        const targetDest = commit ? turnState.dest : page;
        clearTurnDom();
        page = targetDest;
        busy = false;
        render();
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  function turn(direction) {
    if (busy) return;
    if (covered) {
      if (direction > 0) openCover();
      return;
    }
    const ts = beginPageTurn(direction);
    if (!ts) return;
    finishTurn(ts, true, 460);
  }

  // ---- Interactive Pointer / Touch Drag-to-Flip ----
  stage?.addEventListener('pointerdown', e => {
    if (e.button !== 0 || busy) return;
    if (e.target.closest('.album-edge, [data-colophon-cover]')) return;

    activeDrag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      moved: false,
      mode: covered ? 'cover' : 'pending',
      turnState: null,
      progress: 0,
    };
  });

  stage?.addEventListener('pointermove', e => {
    if (!activeDrag || e.pointerId !== activeDrag.id) return;
    const dx = e.clientX - activeDrag.startX;
    const dy = e.clientY - activeDrag.startY;
    const now = performance.now();
    const dt = Math.max(8, now - activeDrag.lastTime);
    activeDrag.vx = (e.clientX - activeDrag.lastX) / dt;
    activeDrag.lastX = e.clientX;
    activeDrag.lastTime = now;

    if (!activeDrag.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dy) > Math.abs(dx) * 1.4) return;
      activeDrag.moved = true;
      suppressClickUntil = Date.now() + 350;
      stage.classList.add('album-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch {}
    }

    const stageW = stage.clientWidth || 700;
    if (activeDrag.mode === 'cover') {
      dialog.classList.add('album-dragging-cover');
      if (spread) spread.inert = false;
      const p = clamp(-dx / (stageW * 0.42), 0, 1);
      activeDrag.progress = p;
      setCoverProgress(p);
      return;
    }

    // Decide flip direction cleanly once user drags left (next) or right (prev)
    if (!activeDrag.turnState) {
      const dir = dx < 0 ? 1 : -1;
      const ts = beginPageTurn(dir);
      if (!ts) {
        activeDrag = null;
        stage.classList.remove('album-dragging');
        return;
      }
      activeDrag.turnState = ts;
    }

    const travel = stride === 1 ? stageW * 0.6 : stageW * 0.46;
    const raw = activeDrag.turnState.direction > 0 ? -dx / travel : dx / travel;
    const p = clamp(raw, 0, 1);
    activeDrag.progress = p;
    applyTurnProgress(activeDrag.turnState, p);
  });

  function endDrag(e) {
    if (!activeDrag || e.pointerId !== activeDrag.id) return;
    const dragSnap = activeDrag;
    activeDrag = null;
    stage?.classList.remove('album-dragging');
    try {
      if (stage?.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    } catch {}

    if (!dragSnap.moved) return;

    if (dragSnap.mode === 'cover') {
      const commitCover = dragSnap.progress > 0.24 || dragSnap.vx < -0.35;
      animateCoverTo(commitCover ? 1 : 0, dragSnap.progress, 320);
      return;
    }

    if (dragSnap.turnState) {
      const fastFlick = dragSnap.turnState.direction > 0 ? dragSnap.vx < -0.35 : dragSnap.vx > 0.35;
      const commitTurn = dragSnap.progress > 0.28 || fastFlick;
      finishTurn(dragSnap.turnState, commitTurn, 320);
    }
  }

  stage?.addEventListener('pointerup', endDrag);
  stage?.addEventListener('pointercancel', endDrag);

  cover?.addEventListener('click', e => {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      return;
    }
    openCover();
  });

  toCoverBtn?.addEventListener('click', closeToCover);
  prev?.addEventListener('click', () => turn(-1));
  next?.addEventListener('click', () => turn(1));
  edgePrev?.addEventListener('click', () => turn(-1));
  edgeNext?.addEventListener('click', () => turn(1));

  stage?.addEventListener('click', e => {
    if (Date.now() < suppressClickUntil || covered || busy) return;
    if (e.target.closest('[data-colophon-cover]')) {
      closeToCover();
      return;
    }
    const button = e.target.closest('[data-photo-index]');
    if (button) {
      onOpen(Number(button.dataset.photoIndex), activePhotos);
    }
  });

  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        dialog.close();
      }
    }
  });

  dialog.addEventListener('close', () => {
    clearTurnDom();
    activeDrag = null;
    busy = false;
    dialog.classList.remove('album-opening', 'album-dragging-cover');
    document.body.classList.toggle('modal-open', !!document.querySelector('dialog[open]'));
    lastFocus?.focus();
  });

  compact.addEventListener('change', () => {
    stride = compact.matches ? 1 : 2;
    page = Math.floor(page / stride) * stride;
    if (dialog.open) render();
  });

  function selectChapter(chapter, openIfCovered = true) {
    activeChapter = chapter || 'all';
    activePhotos = activeChapter === 'all' ? photos : photos.filter(p => p.category === activeChapter);
    if (!activePhotos.length) {
      activeChapter = 'all';
      activePhotos = photos;
    }
    chapterButtons.forEach(btn => {
      const selected = btn.dataset.albumChapter === activeChapter;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    page = 0;
    if (covered && openIfCovered) {
      render();
      openCover();
    } else {
      render();
    }
  }

  chapterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (busy) return;
      selectChapter(btn.dataset.albumChapter, true);
    });
  });

  const openBookModal = () => {
    lastFocus = document.activeElement;
    clearTurnDom();
    activeChapter = 'all';
    activePhotos = photos;
    chapterButtons.forEach(btn => {
      const selected = btn.dataset.albumChapter === 'all';
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
    page = 0;
    covered = true;
    busy = false;
    stride = compact.matches ? 1 : 2;
    if (cover) {
      cover.hidden = false;
      cover.style.transform = '';
      cover.style.opacity = '1';
    }
    if (spread) spread.style.opacity = '';
    dialog.classList.remove('album-opening', 'album-dragging-cover');
    dialog.classList.add('album-covered');
    render();
    dialog.showModal();
    document.body.classList.add('modal-open');
    cover?.focus();
  };

  document.querySelectorAll('[data-open-book]').forEach(trigger => {
    trigger.addEventListener('click', openBookModal);
  });

  return { turn };
}
