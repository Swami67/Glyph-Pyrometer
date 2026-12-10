/**
 * Lightweight particle system for sparks, sandstone dust, embers, and wind streaks.
 */
export function spawnBurst(state, x, y, color, count = 12, speed = 130, life = 0.55) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const mag = speed * (0.45 + Math.random() * 0.7);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 25,
      size: 2 + Math.random() * 3,
      color,
      life,
      maxLife: life,
      kind: 'spark',
    });
  }
}

export function spawnEmber(state, x, y, color) {
  state.particles.push({
    x: x + (Math.random() - 0.5) * 26,
    y,
    vx: (Math.random() - 0.5) * 24,
    vy: -35 - Math.random() * 45,
    size: 2 + Math.random() * 2.5,
    color,
    life: 0.7 + Math.random() * 0.4,
    maxLife: 1.1,
    kind: 'ember',
  });
}

export function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'spark' || p.kind === 'shard') {
      p.vy += 260 * dt;
    }
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }
}
