import { CHARGES, FILAMENTS, FILAMENT_ORDER, PHYSICS } from './config.js';
import { audio } from './audio.js';
import { spawnBurst } from './particles.js';
import { showToast, triggerFlash, triggerShake } from './state.js';

export function createPyrometerNetwork(level) {
  const rails = level.rails.map((r) => ({ ...r, slotIds: [...r.slotIds], overloadFlash: 0 }));
  const slots = level.slots.map((s) => ({ ...s, neighbors: [...s.neighbors] }));
  const slotMap = new Map(slots.map((s) => [s.id, s]));

  const nodes = level.nodes.map((n) => {
    const slot = slotMap.get(n.slotId);
    return {
      ...n,
      railId: slot.railId,
      x: slot.x,
      y: slot.y,
      targetX: slot.x,
      targetY: slot.y,
      erodedTimer: 0,
      pulse: 0,
    };
  });

  return { rails, slots, nodes };
}

export function getSlotById(state, slotId) {
  return state.slots.find((s) => s.id === slotId) || null;
}

export function getRailById(state, railId) {
  return state.rails.find((r) => r.id === railId) || null;
}

export function getNodeAtSlot(state, slotId) {
  return state.nodes.find((n) => n.slotId === slotId) || null;
}

export function isPlayerNearNode(player, node) {
  const px = player.x + player.w * 0.5;
  const py = player.y + player.h * 0.5;
  return Math.hypot(px - node.x, py - node.y) <= PHYSICS.interactRange;
}

export function getNearestReachableNode(state) {
  let best = null;
  let bestDist = Infinity;
  const px = state.player.x + state.player.w * 0.5;
  const py = state.player.y + state.player.h * 0.5;
  for (const node of state.nodes) {
    const d = Math.hypot(px - node.x, py - node.y);
    if (d <= PHYSICS.interactRange && d < bestDist) {
      best = node;
      bestDist = d;
    }
  }
  return best;
}

export function cycleNodeFilament(state, nodeId) {
  const node = state.nodes.find((n) => n.id === nodeId);
  if (!node) return false;

  const idx = FILAMENT_ORDER.indexOf(node.filament);
  const nextIdx = (idx + 1) % FILAMENT_ORDER.length;
  node.filament = FILAMENT_ORDER[nextIdx];
  node.erodedTimer = 0;
  node.pulse = 0.35;
  state.player.etchPulse = 0.25;

  const fil = FILAMENTS[node.filament];
  spawnBurst(state, node.x, node.y, fil.color, 14, 145, 0.45);
  audio.playEtch(nextIdx);
  showToast(state, `${node.label} etched to ${fil.label}`, 1.2);
  return true;
}

export function drawFilamentGlyph(ctx, glyph, x, y, radius, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.translate(x, y);

  if (glyph === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.8, 0);
    ctx.lineTo(0, radius);
    ctx.lineTo(-radius * 0.8, 0);
    ctx.closePath();
    ctx.stroke();
  } else if (glyph === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.85, -Math.PI * 0.75, Math.PI * 0.75, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.2, 0, radius * 0.45, -Math.PI * 0.6, Math.PI * 0.6, false);
    ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * radius * 0.85;
      const py = Math.sin(a) * radius * 0.85;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function moveNodeToSlot(state, nodeId, targetSlotId) {
  const node = state.nodes.find((n) => n.id === nodeId);
  const currentSlot = node ? getSlotById(state, node.slotId) : null;
  const targetSlot = getSlotById(state, targetSlotId);
  if (!node || !currentSlot || !targetSlot) return false;
  if (currentSlot.id === targetSlot.id) return false;

  if (!currentSlot.neighbors.includes(targetSlot.id)) {
    showToast(state, 'Move nodes along linked rail channels!', 1.4);
    return false;
  }

  if (getNodeAtSlot(state, targetSlot.id)) {
    showToast(state, 'Slot already holds a node!', 1.2);
    return false;
  }

  node.slotId = targetSlot.id;
  node.railId = targetSlot.railId;
  node.targetX = targetSlot.x;
  node.targetY = targetSlot.y;
  node.pulse = 0.3;
  state.player.etchPulse = 0.2;

  spawnBurst(state, targetSlot.x, targetSlot.y, CHARGES[node.charge].color, 10, 110, 0.35);
  audio.playSlide();
  return true;
}

export function shiftNodeHorizontally(state, nodeId, dir) {
  const node = state.nodes.find((n) => n.id === nodeId);
  const currentSlot = node ? getSlotById(state, node.slotId) : null;
  if (!node || !currentSlot) return false;

  const candidates = currentSlot.neighbors
    .map((id) => getSlotById(state, id))
    .filter((s) => s && !getNodeAtSlot(state, s.id) && Math.sign(s.x - currentSlot.x) === dir)
    .sort((a, b) => Math.abs(a.x - currentSlot.x) - Math.abs(b.x - currentSlot.x));

  if (candidates.length === 0) return false;
  return moveNodeToSlot(state, nodeId, candidates[0].id);
}

export function transferNodeBetweenRails(state, nodeId) {
  const node = state.nodes.find((n) => n.id === nodeId);
  const currentSlot = node ? getSlotById(state, node.slotId) : null;
  if (!node || !currentSlot) return false;

  const railLinks = currentSlot.neighbors
    .map((id) => getSlotById(state, id))
    .filter((s) => s && s.railId !== currentSlot.railId && !getNodeAtSlot(state, s.id));

  if (railLinks.length > 0) {
    return moveNodeToSlot(state, nodeId, railLinks[0].id);
  }

  const fallback = currentSlot.neighbors
    .map((id) => getSlotById(state, id))
    .filter((s) => s && !getNodeAtSlot(state, s.id));

  if (fallback.length > 0) {
    return moveNodeToSlot(state, nodeId, fallback[0].id);
  }

  showToast(state, 'No open linked rail slot!', 1.2);
  return false;
}

export function updatePyrometer(state, dt) {
  for (const node of state.nodes) {
    const lerp = Math.min(1, dt * 14);
    node.x += (node.targetX - node.x) * lerp;
    node.y += (node.targetY - node.y) * lerp;
    if (node.pulse > 0) node.pulse = Math.max(0, node.pulse - dt);
    if (node.erodedTimer > 0) node.erodedTimer = Math.max(0, node.erodedTimer - dt);
  }
  for (const rail of state.rails) {
    if (rail.overloadFlash > 0) {
      rail.overloadFlash = Math.max(0, rail.overloadFlash - dt);
    }
  }
}

export function wouldCauseSameChargeConflict(state, node, targetSlot) {
  if (!node || !targetSlot) return false;
  return state.nodes.some(
    (other) => other.id !== node.id && other.railId === targetSlot.railId && other.charge === node.charge,
  );
}

export function getRailChargeCounts(state, railId) {
  let positive = 0;
  let negative = 0;
  for (const node of state.nodes) {
    if (node.railId === railId) {
      if (node.charge === 'positive') positive += 1;
      else negative += 1;
    }
  }
  return { positive, negative };
}

export function checkSameChargeRailCollision(state) {
  if (state.status !== 'playing') return false;
  for (const rail of state.rails) {
    const { positive, negative } = getRailChargeCounts(state, rail.id);
    if (positive >= 2 || negative >= 2) {
      const chargeType = positive >= 2 ? 'SOLAR (+)' : 'LUNAR (-)';
      rail.overloadFlash = 1.5;
      state.status = 'lost';
      state.loseReason = `Rail Short-Circuit on ${rail.label}: two ${chargeType} nodes touched the same rail!`;
      const railNodes = state.nodes.filter((n) => n.railId === rail.id);
      for (const n of railNodes) {
        spawnBurst(state, n.x, n.y, '#ef4444', 20, 210, 0.7);
      }
      audio.playOverload();
      triggerShake(state, 12, 0.45);
      triggerFlash(state, '#ef4444', 0.5);
      return true;
    }
  }
  return false;
}
