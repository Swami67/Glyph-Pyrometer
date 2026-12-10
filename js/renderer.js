import { CANVAS_HEIGHT, CANVAS_WIDTH, HUD_HEIGHT, PALETTE } from './config.js';
import { renderPlatforms, renderPillars } from './platform.js';
import { renderPlayer } from './player.js';
import { getNearestReachableNode, renderPyrometer } from './pyrometer.js';
import { renderKilns } from './kiln.js';
import { renderWind } from './wind.js';
import { renderParticles } from './particles.js';
import { renderHud } from './hud.js';

export function renderBackdrop(ctx, state) {
  // Desert dusk sky gradient
  const sky = ctx.createLinearGradient(0, HUD_HEIGHT, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT);

  // Sun disc & heat halo
  const sunX = 870;
  const sunY = 175;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 175);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
  sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.25)');
  sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 175, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Distant sandstone mesas
  ctx.fillStyle = '#3a1e12';
  ctx.beginPath();
  ctx.moveTo(0, 584);
  ctx.lineTo(0, 445);
  ctx.lineTo(130, 445);
  ctx.lineTo(175, 390);
  ctx.lineTo(310, 390);
  ctx.lineTo(360, 468);
  ctx.lineTo(540, 468);
  ctx.lineTo(605, 412);
  ctx.lineTo(750, 412);
  ctx.lineTo(815, 472);
  ctx.lineTo(960, 472);
  ctx.lineTo(1015, 405);
  ctx.lineTo(1120, 405);
  ctx.lineTo(1120, 584);
  ctx.closePath();
  ctx.fill();
}
