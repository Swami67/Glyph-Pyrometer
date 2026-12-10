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
  }
}
