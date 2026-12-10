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
