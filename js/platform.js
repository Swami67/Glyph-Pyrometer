import { CANVAS_WIDTH, PALETTE } from './config.js';

/**
 * Resolves player collision against ground, one-way sandstone ledges, and screen bounds.
 */
export function resolvePlatformCollisions(player, platforms, prevBottom) {
  player.grounded = false;

  if (player.x < 12) {
    player.x = 12;
    player.vx = Math.max(0, player.vx);
  }
  if (player.x + player.w > CANVAS_WIDTH - 12) {
    player.x = CANVAS_WIDTH - 12 - player.w;
    player.vx = Math.min(0, player.vx);
  }

  for (const plat of platforms) {
    const overlapsX = player.x + player.w > plat.x + 4 && player.x < plat.x + plat.w - 4;
    if (!overlapsX) continue;

    if (plat.kind === 'ground') {
      if (player.y + player.h >= plat.y && player.vy >= 0) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
      continue;
    }

    // One-way elevated sandstone monolith ledges
    if (player.vy >= 0 && prevBottom <= plat.y + 8 && player.y + player.h >= plat.y) {
      player.y = plat.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }
}

export function isPlayerSheltered(player, pillars, windDir) {
  if (!windDir) return false;
  const pCenterY = player.y + player.h * 0.5;
  for (const pillar of pillars) {
    const verticalMatch = pCenterY >= pillar.y - 6 && pCenterY <= pillar.y + pillar.h + 4;
    if (!verticalMatch) continue;
    // Leeward side of pillar blocks the wind
    if (windDir > 0 && player.x >= pillar.x && player.x <= pillar.x + pillar.w + 46) {
      return true;
    }
    if (windDir < 0 && player.x + player.w <= pillar.x + pillar.w && player.x + player.w >= pillar.x - 46) {
      return true;
    }
  }
  return false;
}

export function renderPlatforms(ctx, platforms) {
  for (const plat of platforms) {
    ctx.save();
    const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
    if (plat.kind === 'ground') {
      grad.addColorStop(0, '#9c6f44');
      grad.addColorStop(0.22, '#734b2a');
      grad.addColorStop(1, '#3b2414');
    } else if (plat.kind === 'obelisk') {
      grad.addColorStop(0, '#d8aa79');
      grad.addColorStop(1, '#784e2c');
    } else {
      grad.addColorStop(0, '#be8c5a');
      grad.addColorStop(1, '#684426');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

    // Top chiseled edge
    ctx.fillStyle = 'rgba(255, 224, 178, 0.28)';
    ctx.fillRect(plat.x, plat.y, plat.w, 3);

    // Carved block seams
    ctx.strokeStyle = 'rgba(42, 24, 12, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
    for (let sx = plat.x + 48; sx < plat.x + plat.w - 16; sx += 52) {
      ctx.beginPath();
      ctx.moveTo(sx, plat.y + 2);
      ctx.lineTo(sx, plat.y + Math.min(plat.h - 2, 18));
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderPillars(ctx, pillars, shelteredActive) {
  for (const pillar of pillars) {
    ctx.save();
    const grad = ctx.createLinearGradient(pillar.x, pillar.y, pillar.x + pillar.w, pillar.y);
    grad.addColorStop(0, '#a8794c');
    grad.addColorStop(0.5, '#d4a373');
    grad.addColorStop(1, '#6b4729');
    ctx.fillStyle = grad;
    ctx.fillRect(pillar.x, pillar.y, pillar.w, pillar.h);

    // Cap & base plinth
    ctx.fillStyle = PALETTE.sandstoneDark;
    ctx.fillRect(pillar.x - 4, pillar.y, pillar.w + 8, 7);
    ctx.fillRect(pillar.x - 3, pillar.y + pillar.h - 6, pillar.w + 6, 6);

    // Windbreak rune strip
    ctx.fillStyle = shelteredActive ? '#38bdf8' : 'rgba(251, 191, 36, 0.45)';
    ctx.fillRect(pillar.x + pillar.w * 0.5 - 2, pillar.y + 14, 4, pillar.h - 28);
    ctx.restore();
  }
}
