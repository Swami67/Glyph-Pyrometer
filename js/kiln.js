import { FILAMENTS, THERMAL } from './config.js';
import { audio } from './audio.js';
import { spawnBurst, spawnCoreShards, spawnEmber } from './particles.js';
import { showToast, triggerFlash, triggerShake } from './state.js';
import { drawFilamentGlyph, getNodeAtSlot, getSlotById } from './pyrometer.js';

export function createKilns(level) {
  return level.kilns.map((k) => ({
    ...k,
    heat: k.initialHeat,
    regulation: 0,
    regulated: false,
    linkState: 'unlinked', // 'unlinked' | 'mismatched' | 'matched' | 'regulated'
    emberTimer: 0,
  }));
}

export function updateKilns(state, dt) {
  if (state.status !== 'playing') return;

  const windGust = state.wind && state.wind.phase === 'gust';

  for (const kiln of state.kilns) {
    if (kiln.regulated) {
      kiln.linkState = 'regulated';
      kiln.heat = Math.max(0, kiln.heat - THERMAL.coolingRate * 1.5 * dt);
      continue;
    }

    const linkedNode = getNodeAtSlot(state, kiln.slotId);
    if (!linkedNode) {
      kiln.linkState = 'unlinked';
      const windExtra = windGust ? THERMAL.windHeatPenalty : 0;
      kiln.heat = Math.min(THERMAL.maxHeat, kiln.heat + (kiln.heatRate + windExtra) * dt);
    } else if (linkedNode.filament === kiln.targetFilament) {
      kiln.linkState = 'matched';
      kiln.heat = Math.max(0, kiln.heat - THERMAL.coolingRate * dt);
      kiln.regulation = Math.min(THERMAL.regulationTarget, kiln.regulation + THERMAL.regulationRate * dt);
      if (kiln.regulation >= THERMAL.regulationTarget) {
        kiln.regulated = true;
        kiln.linkState = 'regulated';
        spawnBurst(state, kiln.x + kiln.w * 0.5, kiln.y + kiln.h * 0.5, FILAMENTS[kiln.targetFilament].color, 22, 180, 0.7);
        audio.playRegulate();
        showToast(state, `${kiln.label} Regulated!`, 1.6);
      }
    } else {
      kiln.linkState = 'mismatched';
      const windExtra = windGust ? THERMAL.windHeatPenalty : 0;
      kiln.heat = Math.min(
        THERMAL.maxHeat,
        kiln.heat + (kiln.heatRate + THERMAL.mismatchHeatBonus + windExtra) * dt,
      );
    }

    kiln.emberTimer += dt;
    if (kiln.emberTimer > (kiln.heat > THERMAL.dangerThreshold ? 0.14 : 0.36)) {
      kiln.emberTimer = 0;
      const emberColor = kiln.linkState === 'matched' ? FILAMENTS[kiln.targetFilament].color : '#fb7185';
      spawnEmber(state, kiln.x + kiln.w * 0.5, kiln.y + 8, emberColor);
    }
  }
}

export function evaluateKilnWinLose(state) {
  if (state.status !== 'playing') return;

  for (const kiln of state.kilns) {
    if (kiln.heat >= THERMAL.maxHeat) {
      state.status = 'lost';
      state.loseReason = `Fragile Core Melted inside ${kiln.label}!`;
      spawnCoreShards(state, kiln.x + kiln.w * 0.5, kiln.y + kiln.h * 0.5, '#fb7185');
      audio.playMeltdown();
      triggerShake(state, 13, 0.45);
      triggerFlash(state, '#f97316', 0.48);
      return;
    }
  }

  if (state.kilns.length > 0 && state.kilns.every((k) => k.regulated)) {
    state.status = 'won';
    audio.playVictory();
    triggerFlash(state, '#34d399', 0.3);
  }
}

export function renderKilns(ctx, state) {
  const time = state.elapsed;

  for (const kiln of state.kilns) {
    const targetFil = FILAMENTS[kiln.targetFilament];
    const slot = getSlotById(state, kiln.slotId);
    const cx = kiln.x + kiln.w * 0.5;
    const cy = kiln.y + kiln.h * 0.5;

    // Conduit beam from linked slot to kiln
    if (slot) {
      ctx.save();
      ctx.strokeStyle =
        kiln.linkState === 'matched' || kiln.linkState === 'regulated'
          ? targetFil.color
          : kiln.linkState === 'mismatched'
            ? '#ef4444'
            : 'rgba(180, 130, 80, 0.35)';
      ctx.lineWidth = kiln.linkState === 'matched' || kiln.linkState === 'regulated' ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(slot.x, slot.y);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    // Kiln sandstone housing
    ctx.fillStyle = '#3b2416';
    ctx.strokeStyle = kiln.regulated ? '#34d399' : kiln.heat > THERMAL.dangerThreshold ? '#ef4444' : '#9a683a';
    ctx.lineWidth = 2.5;
    ctx.fillRect(kiln.x, kiln.y, kiln.w, kiln.h);
    ctx.strokeRect(kiln.x, kiln.y, kiln.w, kiln.h);

    // Top pediment
    ctx.fillStyle = '#5c3822';
    ctx.fillRect(kiln.x - 4, kiln.y - 6, kiln.w + 8, 8);

    // Fragile core crystal inside furnace aperture
    const heatRatio = kiln.heat / THERMAL.maxHeat;
    const pulse = kiln.heat > THERMAL.dangerThreshold ? Math.sin(time * 16) * 2.5 : 0;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 15 + pulse * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = kiln.regulated
      ? 'rgba(52, 211, 153, 0.25)'
      : `rgba(${Math.round(120 + heatRatio * 135)}, ${Math.round(170 - heatRatio * 140)}, 60, 0.32)`;
    ctx.fill();

    // Target glyph crest above core
    drawFilamentGlyph(ctx, targetFil.glyph, cx, cy + 4, 10, targetFil.color);

    // Core fracture lines at high heat
    if (heatRatio > 0.55 && !kiln.regulated) {
      ctx.strokeStyle = heatRatio > 0.8 ? '#fecaca' : '#fca5a5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 4);
      ctx.lineTo(cx - 1, cy + 3);
      ctx.lineTo(cx - 6, cy + 12);
      ctx.stroke();
    }

    // Mini Heat & Regulation bars below kiln
    const barW = kiln.w;
    ctx.fillStyle = '#140c07';
    ctx.fillRect(kiln.x, kiln.y + kiln.h + 4, barW, 5);
    ctx.fillStyle = heatRatio > 0.72 ? '#ef4444' : '#f97316';
    ctx.fillRect(kiln.x, kiln.y + kiln.h + 4, barW * heatRatio, 5);

    ctx.fillStyle = '#140c07';
    ctx.fillRect(kiln.x, kiln.y + kiln.h + 11, barW, 5);
    ctx.fillStyle = kiln.regulated ? '#34d399' : targetFil.color;
    ctx.fillRect(kiln.x, kiln.y + kiln.h + 11, barW * (kiln.regulation / THERMAL.regulationTarget), 5);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(kiln.regulated ? 'LOCKED' : `${Math.round(kiln.heat)}% HEAT`, cx, kiln.y - 12);
    ctx.restore();
  }
}
