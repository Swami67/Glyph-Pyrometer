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
