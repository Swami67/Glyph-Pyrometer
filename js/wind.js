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

export function renderWind(ctx, state) {
  const wind = state.wind;
  if (!wind || !wind.enabled) return;

  if (wind.phase === 'telegraph') {
    ctx.save();
    const pulse = 0.35 + Math.abs(Math.sin(state.elapsed * 9)) * 0.4;
    const edgeX = wind.direction > 0 ? 0 : CANVAS_WIDTH - 46;
    const grad = ctx.createLinearGradient(edgeX, 0, edgeX + 46, 0);
    if (wind.direction > 0) {
      grad.addColorStop(0, `rgba(251, 191, 36, ${pulse})`);
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    } else {
      grad.addColorStop(0, 'rgba(251, 191, 36, 0)');
      grad.addColorStop(1, `rgba(251, 191, 36, ${pulse})`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(edgeX, HUD_HEIGHT, 46, CANVAS_HEIGHT - HUD_HEIGHT);

    ctx.fillStyle = `rgba(254, 240, 138, ${0.7 + pulse * 0.3})`;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    const arrow = wind.direction > 0 ? '>>> WIND INCOMING >>>' : '<<< WIND INCOMING <<<';
    ctx.fillText(arrow, CANVAS_WIDTH * 0.5, HUD_HEIGHT + 24);
    ctx.restore();
  }

  if (wind.phase === 'gust') {
    ctx.save();
    ctx.fillStyle = 'rgba(217, 150, 72, 0.12)';
    ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT);

    ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    const label =
      wind.direction > 0
        ? 'ERODING DESERT WIND >> SHELTER BEHIND PILLARS'
        : '<< ERODING DESERT WIND SHELTER BEHIND PILLARS';
    ctx.fillText(label, CANVAS_WIDTH * 0.5, HUD_HEIGHT + 24);
    ctx.restore();
  }
}
