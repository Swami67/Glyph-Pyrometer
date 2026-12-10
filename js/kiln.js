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
