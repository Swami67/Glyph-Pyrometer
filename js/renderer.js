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

function renderMonolithObelisks(ctx, state) {
  ctx.save();
  const obelisks = [
    { x: 185, y: 170, w: 34, h: 414 },
    { x: 543, y: 145, w: 34, h: 439 },
    { x: 900, y: 170, w: 34, h: 414 },
  ];

  for (const ob of obelisks) {
    ctx.fillStyle = 'rgba(65, 38, 22, 0.72)';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    ctx.beginPath();
    ctx.moveTo(ob.x, ob.y);
    ctx.lineTo(ob.x + ob.w * 0.5, ob.y - 26);
    ctx.lineTo(ob.x + ob.w, ob.y);
    ctx.closePath();
    ctx.fill();

    // Etched glowing vertical runes
    ctx.fillStyle = `rgba(245, 158, 11, ${0.18 + Math.sin(state.elapsed * 2 + ob.x) * 0.08})`;
    for (let ry = ob.y + 24; ry < ob.y + ob.h - 40; ry += 32) {
      ctx.fillRect(ob.x + ob.w * 0.5 - 3, ry, 6, 14);
    }
  }
  ctx.restore();
}

function renderPlayerTetherAndDrag(ctx, state) {
  const nearest = getNearestReachableNode(state);
  if (nearest && state.status === 'playing') {
    const px = state.player.x + state.player.w * 0.5;
    const py = state.player.y + state.player.h * 0.4;
    ctx.save();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(nearest.x, nearest.y);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[E] ETCH  [Q] SHIFT RAIL', nearest.x, nearest.y - 32);
    ctx.restore();
  }

  if (state.draggingNodeId) {
    const dragNode = state.nodes.find((n) => n.id === state.draggingNodeId);
    if (dragNode) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(dragNode.x, dragNode.y);
      ctx.lineTo(state.dragPointer.x, state.dragPointer.y);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function renderScene(ctx, state) {
  ctx.save();
  if (state.shakeTime > 0) {
    const dx = (Math.random() - 0.5) * state.shakeIntensity * 2;
    const dy = (Math.random() - 0.5) * state.shakeIntensity * 2;
    ctx.translate(dx, dy);
  }

  renderBackdrop(ctx, state);
  renderMonolithObelisks(ctx, state);
  renderPlatforms(ctx, state.platforms);
  renderPillars(ctx, state.pillars, state.player.sheltered);
  renderKilns(ctx, state);
  renderPyrometer(ctx, state);
  renderPlayer(ctx, state.player, state.elapsed);
  renderPlayerTetherAndDrag(ctx, state);
  renderWind(ctx, state);
  renderParticles(ctx, state);

  // Thermal danger edge pulse when any unregulated core exceeds danger threshold
  const maxHeat = state.kilns.reduce((m, k) => (k.regulated ? m : Math.max(m, k.heat)), 0);
  if (maxHeat >= 72 && state.status === 'playing') {
    const pulse = 0.08 + Math.abs(Math.sin(state.elapsed * 7)) * 0.14;
    ctx.strokeStyle = `rgba(239, 68, 68, ${pulse * 3.2})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, HUD_HEIGHT + 4, CANVAS_WIDTH - 8, CANVAS_HEIGHT - HUD_HEIGHT - 8);
  }

  if (state.flashAlpha > 0) {
    ctx.fillStyle = state.flashColor;
    ctx.globalAlpha = state.flashAlpha;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
  renderHud(ctx, state);
  renderOverlay(ctx, state);
}

function renderOverlay(ctx, state) {
  if (state.status === 'playing') return;

  ctx.save();
  ctx.fillStyle = 'rgba(12, 8, 5, 0.72)';
  ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT);

  const boxW = 540;
  const boxH = 210;
  const bx = (CANVAS_WIDTH - boxW) * 0.5;
  const by = (CANVAS_HEIGHT - boxH) * 0.5 + 24;

  ctx.fillStyle = '#24170f';
  ctx.strokeStyle =
    state.status === 'won' ? '#34d399' : state.status === 'lost' ? '#ef4444' : '#f59e0b';
  ctx.lineWidth = 3;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeRect(bx, by, boxW, boxH);

  ctx.textAlign = 'center';
  if (state.status === 'paused') {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px "Segoe UI", sans-serif';
    ctx.fillText('COURT PAUSED', CANVAS_WIDTH * 0.5, by + 62);
    ctx.fillStyle = '#e7d5bc';
    ctx.font = '15px "Segoe UI", sans-serif';
    ctx.fillText('Press [P] to resume or [R] to restart stage.', CANVAS_WIDTH * 0.5, by + 114);
  } else if (state.status === 'won') {
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 28px "Segoe UI", sans-serif';
    const headline = state.levelId === 1 ? 'COURT 1 REGULATED!' : 'ALL MONOLITH KILNS STABILIZED!';
    ctx.fillText(headline, CANVAS_WIDTH * 0.5, by + 58);
    ctx.fillStyle = '#e7d5bc';
    ctx.font = '15px "Segoe UI", sans-serif';
    ctx.fillText(`Completed in ${state.elapsed.toFixed(1)}s with zero melted cores.`, CANVAS_WIDTH * 0.5, by + 100);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 14px monospace';
    const nextHint =
      state.levelId === 1
        ? 'Press [Enter] / Click for Level 2   |   [R] Replay'
        : 'Press [R] to Replay   |   Switch Level Above';
    ctx.fillText(nextHint, CANVAS_WIDTH * 0.5, by + 154);
  } else {
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 28px "Segoe UI", sans-serif';
    ctx.fillText('PYROMETER FAILURE', CANVAS_WIDTH * 0.5, by + 56);
    ctx.fillStyle = '#fecaca';
    ctx.font = '15px "Segoe UI", sans-serif';
    ctx.fillText(state.loseReason || 'A fragile core melted.', CANVAS_WIDTH * 0.5, by + 104);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('Press [R] or Click Canvas for Instant Restart', CANVAS_WIDTH * 0.5, by + 154);
  }
  ctx.restore();
}
