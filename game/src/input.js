// Keyboard + mouse input. Jump, duck, decoy, hide, pause, mute.
// Mouse: click a menu button, or click the field during play for a gobble decoy.
export function createInput() {
  return {
    jumpHeld: false,
    jumpPressed: false, // consumed by the game loop each step
    duckHeld: false,
    decoyPressed: false,
    hidePressed: false,
    anyPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    clickX: null,
    clickY: null,
  };
}

const KEYMAP = {
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  KeyG: 'decoy', KeyE: 'hide',
  KeyP: 'pause', Escape: 'pause',
  KeyM: 'mute', KeyR: 'restart', Enter: 'restart',
};

export function attachInput(input, target, onClick) {
  function down(e) {
    const action = KEYMAP[e.code];
    if (!action) return;
    if (action === 'jump' || action === 'restart') e.preventDefault();
    input.anyPressed = true;
    if (action === 'jump') { input.jumpHeld = true; input.jumpPressed = true; }
    if (action === 'duck') input.duckHeld = true;
    if (action === 'decoy') input.decoyPressed = true;
    if (action === 'hide') input.hidePressed = true;
    if (action === 'pause') input.pausePressed = true;
    if (action === 'mute') input.mutePressed = true;
    if (action === 'restart') input.restartPressed = true;
  }
  function up(e) {
    const action = KEYMAP[e.code];
    if (!action) return;
    if (action === 'jump') input.jumpHeld = false;
    if (action === 'duck') input.duckHeld = false;
  }
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  return { down, up };
}

export function attachMouse(input, canvas, onClick) {
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.clickX = ((e.clientX - r.left) / r.width) * 1280;
    input.clickY = ((e.clientY - r.top) / r.height) * 720;
    input.anyPressed = true;
    if (onClick) onClick(input.clickX, input.clickY);
  });
}

export function endStepInput(input) {
  input.jumpPressed = false;
  input.decoyPressed = false;
  input.hidePressed = false;
  input.pausePressed = false;
  input.mutePressed = false;
  input.restartPressed = false;
  input.anyPressed = false;
  input.clickDecoy = false;
  input.clickX = null;
  input.clickY = null;
}
