export const CANVAS_WIDTH = 1120;
export const CANVAS_HEIGHT = 640;
export const HUD_HEIGHT = 76;

export const PHYSICS = {
  gravity: 1380,
  moveSpeed: 310,
  groundAccel: 2400,
  airAccel: 1700,
  groundFriction: 2200,
  airDrag: 340,
  jumpVelocity: -575,
  coyoteTime: 0.12,
  jumpBufferTime: 0.12,
  maxFallSpeed: 780,
  playerWidth: 30,
  playerHeight: 46,
  interactRange: 105,
};

export const FILAMENTS = {
  amber: {
    id: 'amber',
    label: 'SOLAR AMBER',
    short: 'AMB',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.55)',
    core: '#fef3c7',
    glyph: 'diamond',
  },
  cyan: {
    id: 'cyan',
    label: 'MIRAGE CYAN',
    short: 'CYN',
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.55)',
    core: '#cffafe',
    glyph: 'crescent',
  },
  emerald: {
    id: 'emerald',
    label: 'OASIS EMERALD',
    short: 'EMR',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.55)',
    core: '#d1fae5',
    glyph: 'hex',
  },
};

export const FILAMENT_ORDER = ['amber', 'cyan', 'emerald'];

export const CHARGES = {
  positive: {
    id: 'positive',
    symbol: '+',
    label: 'SOLAR (+)',
    color: '#fb923c',
    ring: '#fed7aa',
  },
  negative: {
    id: 'negative',
    symbol: '-',
    label: 'LUNAR (-)',
    color: '#38bdf8',
    ring: '#bae6fd',
  },
};

export const THERMAL = {
  maxHeat: 100,
  regulationTarget: 100,
  defaultHeatRate: 5.2,
  mismatchHeatBonus: 2.8,
  coolingRate: 13.5,
  regulationRate: 15.0,
  windHeatPenalty: 3.4,
  dangerThreshold: 72,
};

export const WIND_CONFIG = {
  calmDuration: 6.5,
  telegraphDuration: 1.8,
  gustDuration: 3.4,
  pushForce: 540,
  erosionInterval: 2.3,
};

export const PALETTE = {
  skyTop: '#1c120d',
  skyMid: '#4c2614',
  skyHorizon: '#a85324',
  sunCore: '#fde68a',
  sandstoneLight: '#c89b6e',
  sandstoneMid: '#966740',
  sandstoneDark: '#573923',
  copper: '#b45309',
  danger: '#ef4444',
  safe: '#22c55e',
};
