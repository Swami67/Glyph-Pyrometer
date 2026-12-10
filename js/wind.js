import { CANVAS_HEIGHT, CANVAS_WIDTH, FILAMENT_ORDER, HUD_HEIGHT, WIND_CONFIG } from './config.js';
import { audio } from './audio.js';
import { spawnBurst, spawnWindStreak } from './particles.js';
import { showToast } from './state.js';

export function createWindState(level) {
  const schedule = level.windSchedule || {};
  return {
    enabled: Boolean(level.windEnabled),
    phase: 'calm', // 'calm' | 'telegraph' | 'gust'
    timer: schedule.calmDuration || WIND_CONFIG.calmDuration,
    calmDuration: schedule.calmDuration || WIND_CONFIG.calmDuration,
    telegraphDuration: schedule.telegraphDuration || WIND_CONFIG.telegraphDuration,
    gustDuration: schedule.gustDuration || WIND_CONFIG.gustDuration,
    direction: 1, // 1 = Eastward (West->East), -1 = Westward (East->West)
    pushForce: WIND_CONFIG.pushForce,
    streakTimer: 0,
    erosionTimer: 0,
    gustCount: 0,
  };
}

export function updateWind(state, dt) {
  const wind = state.wind;
  if (!wind || !wind.enabled || state.status !== 'playing') return;

  wind.timer -= dt;
  if (wind.phase === 'calm' && wind.timer <= 0) {
    wind.phase = 'telegraph';
    wind.timer = wind.telegraphDuration;
    wind.direction = wind.gustCount % 2 === 0 ? 1 : -1;
    audio.playWindWarn();
    showToast(
      state,
      `Eroding Wind Incoming (${wind.direction > 0 ? 'WEST -> EAST' : 'EAST -> WEST'})!`,
      1.6,
    );
  } else if (wind.phase === 'telegraph' && wind.timer <= 0) {
    wind.phase = 'gust';
    wind.timer = wind.gustDuration;
    wind.erosionTimer = 1.25;
    wind.gustCount += 1;
    audio.playWindGust();
  } else if (wind.phase === 'gust' && wind.timer <= 0) {
    wind.phase = 'calm';
    wind.timer = wind.calmDuration;
  }

  if (wind.phase === 'gust') {
    wind.streakTimer += dt;
    if (wind.streakTimer >= 0.045) {
      wind.streakTimer = 0;
      spawnWindStreak(state, wind.direction, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    wind.erosionTimer -= dt;
    if (wind.erosionTimer <= 0) {
      wind.erosionTimer = WIND_CONFIG.erosionInterval;
      erodeWindwardFilament(state, wind.direction);
    }
  }
}

function erodeWindwardFilament(state, direction) {
  const lockedSlots = new Set(state.kilns.filter((k) => k.regulated).map((k) => k.slotId));
  const exposed = state.nodes.filter((n) => !lockedSlots.has(n.slotId));
  if (exposed.length === 0) return;

  exposed.sort((a, b) => (direction > 0 ? a.x - b.x : b.x - a.x));
  const target = exposed[0];
  const idx = FILAMENT_ORDER.indexOf(target.filament);
  target.filament = FILAMENT_ORDER[(idx + 1) % FILAMENT_ORDER.length];
  target.erodedTimer = 0.85;
  spawnBurst(state, target.x, target.y, '#fcd34d', 12, 130, 0.45);
  showToast(state, `Desert Wind eroded ${target.label}'s glyph!`, 1.4);
}
