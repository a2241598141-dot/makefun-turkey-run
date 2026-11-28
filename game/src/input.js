// Gobble Getaway — keyboard and mouse input.
// Keyboard: Space / ArrowUp / W jump, ArrowDown / S duck, P or Escape pause,
// Enter start or restart, M mute. Mouse: click the canvas to jump, on-screen
// JUMP and DUCK buttons for mouse-only play, buttons on the overlays.
export function bindInput(els, actions) {
  const onKey = (e) => {
    if (e.repeat) return;
    const k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      actions.jump();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      e.preventDefault();
      actions.duck(true);
    } else if (k === 'Enter') {
      actions.confirm();
    } else if (k === 'p' || k === 'P' || k === 'Escape') {
      actions.pause();
    } else if (k === 'm' || k === 'M') {
      actions.mute();
    }
  };
  const onKeyUp = (e) => {
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') actions.duck(false);
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);

  // Click / tap the canvas: jump. (Buttons stop propagation so they don't.)
  els.canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    actions.jump();
  });

  const hold = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      down();
    });
    if (up) {
      el.addEventListener('pointerup', (e) => {
        e.preventDefault();
        up();
      });
      el.addEventListener('pointerleave', up);
    }
  };
  hold(els.jumpBtn, () => actions.jump());
  hold(els.duckBtn, () => actions.duck(true), () => actions.duck(false));
}
