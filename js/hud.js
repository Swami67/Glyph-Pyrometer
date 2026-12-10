import { CANVAS_WIDTH, CHARGES, FILAMENTS, HUD_HEIGHT, THERMAL } from './config.js';
import { isPlayerNearNode } from './pyrometer.js';

export function renderHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(22, 14, 9, 0.92)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);
  ctx.strokeStyle = '#6b4e34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_HEIGHT);
  ctx.lineTo(CANVAS_WIDTH, HUD_HEIGHT);
  ctx.stroke();

  // Stage Title & Timer
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 15px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.levelTitle, 18, 25);

  ctx.fillStyle = '#c2a988';
  ctx.font = '12px monospace';
  const regulatedCount = state.kilns.filter((k) => k.regulated).length;
  ctx.fillText(`KILNS REGULATED: ${regulatedCount}/${state.kilns.length}   TIME: ${state.elapsed.toFixed(1)}s`, 18, 48);

  // Kiln Cards
  const cardStartX = 330;
  const cardW = 166;
  state.kilns.forEach((kiln, idx) => {
    const cx = cardStartX + idx * (cardW + 12);
    const fil = FILAMENTS[kiln.targetFilament];
    ctx.fillStyle = '#241810';
    ctx.strokeStyle = kiln.regulated ? '#34d399' : kiln.heat > THERMAL.dangerThreshold ? '#ef4444' : '#573923';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx, 10, cardW, 56);
    ctx.strokeRect(cx, 10, cardW, 56);

    ctx.fillStyle = fil.color;
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`${kiln.label}: ${fil.short}`, cx + 8, 25);

    // Core Heat bar
    ctx.fillStyle = '#140c07';
    ctx.fillRect(cx + 8, 32, cardW - 16, 7);
    ctx.fillStyle = kiln.heat > THERMAL.dangerThreshold ? '#ef4444' : '#f97316';
    ctx.fillRect(cx + 8, 32, (cardW - 16) * (kiln.heat / THERMAL.maxHeat), 7);

    // Regulation bar
    ctx.fillStyle = '#140c07';
    ctx.fillRect(cx + 8, 44, cardW - 16, 7);
    ctx.fillStyle = kiln.regulated ? '#34d399' : fil.color;
    ctx.fillRect(cx + 8, 44, (cardW - 16) * (kiln.regulation / THERMAL.regulationTarget), 7);

    ctx.fillStyle = '#e7d5bc';
    ctx.font = '10px monospace';
    ctx.fillText(kiln.regulated ? 'LOCKED' : `HEAT ${Math.round(kiln.heat)}%`, cx + 8, 61);
  });

  // Wind Forecast Panel on right
  const wx = CANVAS_WIDTH - 246;
  ctx.fillStyle = '#241810';
  ctx.strokeStyle = state.wind && state.wind.phase === 'gust' ? '#f59e0b' : '#573923';
  ctx.fillRect(wx, 10, 228, 56);
  ctx.strokeRect(wx, 10, 228, 56);

  ctx.font = 'bold 11px monospace';
  if (!state.wind || !state.wind.enabled) {
    ctx.fillStyle = '#34d399';
    ctx.fillText('DESERT WIND: CALM (NO GUSTS)', wx + 10, 27);
  } else if (state.wind.phase === 'calm') {
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`WIND CALM (${state.wind.timer.toFixed(1)}s)`, wx + 10, 27);
  } else if (state.wind.phase === 'telegraph') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`GUST SOON (${state.wind.timer.toFixed(1)}s)`, wx + 10, 27);
  } else {
    ctx.fillStyle = '#f87171';
    ctx.fillText(`ERODING WIND (${state.wind.timer.toFixed(1)}s)`, wx + 10, 27);
  }

  // Selected Node & Charge Readout inside wind/status box
  const selected = state.nodes.find((n) => n.id === state.selectedNodeId) || null;
  if (selected) {
    const chg = CHARGES[selected.charge];
    const fil = FILAMENTS[selected.filament];
    const nearTag = isPlayerNearNode(state.player, selected) ? 'IN REACH' : 'CLICK/TAB';
    ctx.fillStyle = chg.color;
    ctx.font = '11px monospace';
    ctx.fillText(`${selected.id.toUpperCase()} [${chg.symbol}] ${fil.short} (${nearTag})`, wx + 10, 48);
  } else {
    ctx.fillStyle = '#c2a988';
    ctx.font = '11px monospace';
    ctx.fillText('Select node: 1-4 / Click', wx + 10, 48);
  }

  // Toast prompt banner
  if (state.toastTimer > 0 && state.toastMessage) {
    ctx.fillStyle = 'rgba(20, 12, 7, 0.86)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    const tw = Math.min(540, Math.max(240, state.toastMessage.length * 8.2 + 32));
    const tx = (CANVAS_WIDTH - tw) * 0.5;
    ctx.fillRect(tx, 108, tw, 28);
    ctx.strokeRect(tx, 108, tw, 28);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.toastMessage, CANVAS_WIDTH * 0.5, 126);
  }

  ctx.restore();
}
