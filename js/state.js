/**
 * Central mutable game state store for G1266: Glyph Pyrometer.
 */
export function createInitialState() {
  return {
    levelIndex: 0,
    levelId: 1,
    levelTitle: '',
    status: 'playing', // 'playing' | 'paused' | 'won' | 'lost'
    loseReason: '',
    elapsed: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    flashAlpha: 0,
    flashColor: '#ef4444',
    muted: false,

    player: null,
    platforms: [],
    pillars: [],
    rails: [],
    slots: [],
    nodes: [],
    kilns: [],
    wind: null,
    particles: [],

    selectedNodeId: null,
    hoveredNodeId: null,
    hoveredSlotId: null,
    draggingNodeId: null,
    dragPointer: { x: 0, y: 0 },
    toastMessage: '',
    toastTimer: 0,

    keys: {
      left: false,
      right: false,
      jumpHeld: false,
    },
  };
}

export function showToast(state, message, duration = 2.0) {
  state.toastMessage = message;
  state.toastTimer = duration;
}

export function triggerShake(state, intensity = 7, duration = 0.25) {
  state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
  state.shakeTime = Math.max(state.shakeTime, duration);
}

export function triggerFlash(state, color = '#ef4444', alpha = 0.35) {
  state.flashColor = color;
  state.flashAlpha = Math.max(state.flashAlpha, alpha);
}
