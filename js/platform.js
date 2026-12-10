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
