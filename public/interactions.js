// Small framework-independent interaction utilities; exported for testing.
// Measure from the fixed avatar frame, never from the moving character.
export function duckAmount(x, y, rect, radius = 110) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  const proximity = Math.max(0, Math.min(1, 1 - Math.hypot(dx, dy) / radius));
  return proximity * proximity * (3 - 2 * proximity);
}

// Bound the iris centre in an elliptical range. The eye mask clips the iris at the eyelids.
export function gazeOffset(x, y, centerX, centerY, maxX, maxY) {
  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.hypot(dx, dy);
  if (!distance) return { x: 0, y: 0 };
  const intensity = Math.min(1, distance / 100);
  return { x: dx / distance * Math.max(0, maxX) * intensity,
           y: dy / distance * Math.max(0, maxY) * intensity };
}

export function setupInteractiveName(button, motionPreference) {
  // Stable letter slots reserve the original text width at every font size;
  // only the visual glyph changes shape, so hover does not move the hit target.
  for (const line of button.querySelectorAll('.name-line')) {
    const text = line.textContent;
    const words = text.split(/\s+/).filter(Boolean);
    const contents = [];
    let index = 0;
    const letterCount = [...text.replace(/\s/g, '')].length;
    words.forEach((word, wordIndex) => {
      if (wordIndex) contents.push(document.createTextNode(' '));
      const wordElement = document.createElement('span');
      wordElement.className = 'name-word';
      for (const character of [...word]) {
        const letter = document.createElement('span');
        letter.className = 'name-letter';
        letter.dataset.char = character;
        letter.dataset.active = 'false';
        letter.style.setProperty('--letter-progress', (100 * index++ / Math.max(1, letterCount - 1)).toFixed(1) + '%');
        const glyph = document.createElement('span');
        glyph.className = 'name-glyph';
        glyph.textContent = character;
        letter.append(glyph);
        wordElement.append(letter);
      }
      contents.push(wordElement);
    });
    line.replaceChildren(...contents);
    line.classList.add('name-line--interactive');
  }
  const effects = new WeakMap();
  const timers = new WeakMap();
  function resetLetter(letter) {
    clearTimeout(timers.get(letter));
    timers.delete(letter);
    letter.dataset.active = 'false';
    const glyph = letter.querySelector('.name-glyph');
    if (motionPreference.matches || typeof glyph.animate !== 'function') return;
    const current = getComputedStyle(glyph).transform;
    effects.get(letter)?.cancel();
    effects.set(letter, glyph.animate(
      [{ transform: current === 'none' ? 'none' : current }, { transform: 'none' }],
      { duration: 190, easing: 'ease-out' }
    ));
  }
  function activateLetter(letter, temporary = false) {
    clearTimeout(timers.get(letter));
    letter.dataset.active = 'true';
    const glyph = letter.querySelector('.name-glyph');
    effects.get(letter)?.cancel();
    if (!motionPreference.matches && typeof glyph.animate === 'function') {
      effects.set(letter, glyph.animate([
        { transform: 'none' },
        { transform: 'translateY(-0.12em) scale(.79,1.28) skew(-5deg)' , offset: .25 },
        { transform: 'translateY(0.05em) scale(1.15,.87) skew(3deg)', offset: .52 },
        { transform: 'translateY(-0.03em) scale(.96,1.07)', offset: .77 },
        { transform: 'none' }
      ], { duration: 600, easing: 'cubic-bezier(.22,.61,.36,1)' }));
    }
    // Touch and keyboard users receive a short effect that resets automatically.
    if (temporary) timers.set(letter, setTimeout(() => resetLetter(letter), 650));
  }
  bindNameInteractions(button, activateLetter, resetLetter);
}

export function bindNameInteractions(button, activateLetter, resetLetter) {
  const letters = [...button.querySelectorAll('.name-letter')];
  for (const letter of letters) {
    letter.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 0)) {
        activateLetter(letter, false);
      }
    });
    letter.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') resetLetter(letter);
    });
  }
  let lastPointerType = '';
  button.addEventListener('pointerdown', event => { lastPointerType = event.pointerType; });
  button.addEventListener('click', event => {
    const pointerType = event.pointerType || lastPointerType;
    lastPointerType = '';
    if (event.detail === 0) {
      letters.forEach(letter => activateLetter(letter, true));
      return;
    }
    if (pointerType !== 'touch') return;
    const letter = event.target.closest('.name-letter');
    if (letter) activateLetter(letter, true);
    else letters.forEach(item => activateLetter(item, true));
  });
}

export function setupDeveloperAvatars(nav, footer, template, motionPreference) {
  nav.replaceChildren(template.content.cloneNode(true));
  footer.replaceChildren(template.content.cloneNode(true));
  const eyes = [...footer.querySelectorAll('.avatar-eye')];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let point = null;
  let frame = 0;
  const reset = () => {
    nav.style.setProperty('--duck', '0');
    eyes.forEach(eye => {
      eye.style.setProperty('--eye-x', '0px');
      eye.style.setProperty('--eye-y', '0px');
    });
  };
  const update = () => {
    frame = 0;
    if (!point || motionPreference.matches || !finePointer.matches) { reset(); return; }
    const navRect = nav.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    // Use a stable frame and viewport coordinates, so the pointer proximity
    // remains correct while the user scrolls.
    const { x, y } = point;
    nav.style.setProperty('--duck', duckAmount(x, y, navRect, 85).toFixed(3));
    if (footerRect.bottom < 0 || footerRect.top > window.innerHeight) return;
    eyes.forEach(eye => {
      const rect = eye.getBoundingClientRect();
      const offset = gazeOffset(x, y, rect.left + rect.width / 2, rect.top + rect.height / 2,
        rect.width * .255, rect.height * .31);
      eye.style.setProperty('--eye-x', offset.x.toFixed(2) + 'px');
      eye.style.setProperty('--eye-y', offset.y.toFixed(2) + 'px');
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const leave = () => { point = null; schedule(); };
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    point = { x: event.clientX, y: event.clientY };
    schedule();
  }, {passive:true});
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) leave(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  window.addEventListener('blur', leave);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  motionPreference.addEventListener?.('change', schedule);
  finePointer.addEventListener?.('change', schedule);
}
