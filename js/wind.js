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
