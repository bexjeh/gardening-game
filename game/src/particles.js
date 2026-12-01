// Bloomhaven — particles, floating text and screen shake. Every action in
// the garden answers with something visible: a puff of soil, a spray of
// water, a pop of leaves, a little tremble on harvest.
export class Particles {
  constructor() {
    this.list = [];
    this.floats = [];
    this.shake = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  /** Add one particle. `kind` picks its look: soil, water, leaf, sparkle, petal, coin. */
  add(x, y, vx, vy, life, size, colour, kind, gravity = 0) {
    if (this.list.length > 420) return;
    this.list.push({ x, y, vx, vy, life, maxLife: life, size, colour, kind: kind || 'dot', gravity });
  }

  burst(x, y, kind, n, colour) {
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * 90;
      const life = 0.4 + Math.random() * 0.5;
      this.add(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, life, 2 + Math.random() * 3, colour, kind, kind === 'soil' ? 320 : 140);
    }
  }

  soilPuff(x, y) { this.burst(x, y, 'soil', 12, '#6b4a2f'); }
  waterSpray(x, y) {
    for (let i = 0; i < 16; i += 1) {
      this.add(x + (Math.random() - 0.5) * 26, y, (Math.random() - 0.5) * 60, 60 + Math.random() * 120, 0.5 + Math.random() * 0.3, 2 + Math.random() * 2, '#7ec8f0', 'water', 260);
    }
  }
  leafPop(x, y, colour) { this.burst(x, y, 'leaf', 10, colour); }
  sparkle(x, y) {
    for (let i = 0; i < 8; i += 1) {
      const a = Math.random() * Math.PI * 2;
      this.add(x + Math.cos(a) * 14, y + Math.sin(a) * 10, Math.cos(a) * 12, -22 - Math.random() * 18, 0.7, 2.5, '#ffe066', 'sparkle', -30);
    }
  }
  coinPop(x, y) {
    for (let i = 0; i < 6; i += 1) {
      this.add(x, y, (Math.random() - 0.5) * 90, -70 - Math.random() * 60, 0.7, 3.5, '#ffd23e', 'coin', 300);
    }
  }

  /** Floating "+1 Tomato" style text that rises and fades. */
  floatText(x, y, text, colour) {
    if (this.floats.length > 24) this.floats.shift();
    this.floats.push({ x, y, text, colour: colour || '#ffffff', life: 1.1 });
  }

  addShake(amount) { this.shake = Math.max(this.shake, amount); }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i -= 1) {
      const p = this.list[i];
      p.life -= dt;
      if (p.life <= 0) { this.list.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = this.floats.length - 1; i >= 0; i -= 1) {
      const f = this.floats[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 26);
      const s = this.shake;
      this.shakeX = (Math.random() - 0.5) * s;
      this.shakeY = (Math.random() - 0.5) * s;
    } else {
      this.shakeX = 0; this.shakeY = 0;
    }
  }

  draw(ctx) {
    for (const p of this.list) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.colour;
      if (p.kind === 'leaf' || p.kind === 'coin') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 6);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      } else if (p.kind === 'sparkle') {
        ctx.fillRect(p.x - p.size / 2, p.y - 0.5, p.size, 1);
        ctx.fillRect(p.x - 0.5, p.y - p.size / 2, 1, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const f of this.floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(40,30,10,0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
