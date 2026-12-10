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

export function spawnWindStreak(state, dir, canvasWidth, canvasHeight) {
  const startX = dir > 0 ? -20 : canvasWidth + 20;
  state.particles.push({
    x: startX,
    y: 95 + Math.random() * (canvasHeight - 135),
    vx: dir * (580 + Math.random() * 280),
    vy: (Math.random() - 0.5) * 30,
    size: 16 + Math.random() * 26,
    color: 'rgba(243, 200, 138, 0.45)',
    life: 1.5,
    maxLife: 1.5,
    kind: 'streak',
  });
}

export function spawnCoreShards(state, x, y, color = '#fca5a5') {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 190;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 80,
      size: 4 + Math.random() * 4,
      color,
      life: 0.9,
      maxLife: 0.9,
      kind: 'shard',
    });
  }
}

export function renderParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'streak') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.sign(p.vx) * p.size, p.y);
      ctx.stroke();
    } else if (p.kind === 'shard') {
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 8);
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
