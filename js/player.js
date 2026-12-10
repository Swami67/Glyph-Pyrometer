import { PHYSICS } from './config.js';
import { audio } from './audio.js';
import { isPlayerSheltered, resolvePlatformCollisions } from './platform.js';

export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: PHYSICS.playerWidth,
    h: PHYSICS.playerHeight,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    sheltered: false,
    runCycle: 0,
    etchPulse: 0,
  };
}

export function queuePlayerJump(player) {
  player.jumpBufferTimer = PHYSICS.jumpBufferTime;
}
