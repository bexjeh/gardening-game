// Bloomhaven — keyboard and mouse input.
// The interact key is buffered: a press a little early still registers when
// the gardener reaches the bed, so nothing ever feels swallowed.
export const BUFFER_MS = 180;

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since the last consume
    this.interactBufferUntil = 0;
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.onKey = null; // (code) => void, for one-shot keys handled by main
    this._onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.keys.add(e.code);
        this.pressed.add(e.code);
        if (e.code === 'KeyE' || e.code === 'Space') this.interactBufferUntil = performance.now() + BUFFER_MS;
        if (this.onKey) this.onKey(e.code);
      }
    };
    this._onKeyUp = (e) => { this.keys.delete(e.code); };
    this._onMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    };
    this._onMouseDown = (e) => {
      this._onMouseMove(e);
      this.mouse.down = true;
      this.mouse.clicked = true;
    };
    this._onMouseUp = () => { this.mouse.down = false; };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /** True while any of the given codes is held. */
  held(...codes) { return codes.some((c) => this.keys.has(c)); }

  /** True once for a key pressed since the last frame; consumes it. */
  takePressed(code) {
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }

  /** True once when the buffered interact press is still fresh; consumes it. */
  takeInteract() {
    if (performance.now() <= this.interactBufferUntil) {
      this.interactBufferUntil = 0;
      return true;
    }
    return false;
  }

  /** True once for a mouse click since the last frame; consumes it. */
  takeClick() {
    if (this.mouse.clicked) { this.mouse.clicked = false; return true; }
    return false;
  }

  /** Movement vector from WASD / arrows, normalised. */
  moveVector() {
    let x = 0; let y = 0;
    if (this.held('KeyA', 'ArrowLeft')) x -= 1;
    if (this.held('KeyD', 'ArrowRight')) x += 1;
    if (this.held('KeyW', 'ArrowUp')) y -= 1;
    if (this.held('KeyS', 'ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  endFrame() { this.pressed.clear(); }
}
