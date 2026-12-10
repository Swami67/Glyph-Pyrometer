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

export function updatePlayer(state, dt) {
  const player = state.player;
  const moveDir = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);

  if (moveDir !== 0) {
    player.facing = moveDir;
    const accel = player.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;
    player.vx += moveDir * accel * dt;
    if (Math.abs(player.vx) > PHYSICS.moveSpeed) {
      player.vx = Math.sign(player.vx) * PHYSICS.moveSpeed;
    }
  } else {
    const decel = player.grounded ? PHYSICS.groundFriction : PHYSICS.airDrag;
    if (Math.abs(player.vx) <= decel * dt) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * decel * dt;
    }
  }

  // Apply active desert wind force unless sheltered behind a monolith pillar
  const activeWindDir = state.wind && state.wind.phase === 'gust' ? state.wind.direction : 0;
  player.sheltered = isPlayerSheltered(player, state.pillars, activeWindDir);
  if (activeWindDir !== 0 && !player.sheltered) {
    player.vx += activeWindDir * state.wind.pushForce * dt;
    const maxWindSpeed = PHYSICS.moveSpeed * 1.35;
    if (Math.abs(player.vx) > maxWindSpeed) {
      player.vx = Math.sign(player.vx) * maxWindSpeed;
    }
  }

  if (player.grounded) {
    player.coyoteTimer = PHYSICS.coyoteTime;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (player.jumpBufferTimer > 0) {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = PHYSICS.jumpVelocity;
    player.grounded = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    audio.playJump();
  }

  // Variable jump height when releasing jump early
  if (!state.keys.jumpHeld && player.vy < -220) {
    player.vy += PHYSICS.gravity * 1.15 * dt;
  }

  player.vy = Math.min(PHYSICS.maxFallSpeed, player.vy + PHYSICS.gravity * dt);

  const prevBottom = player.y + player.h;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  resolvePlatformCollisions(player, state.platforms, prevBottom);

  if (player.grounded && Math.abs(player.vx) > 20) {
    player.runCycle += dt * 11;
  } else {
    player.runCycle = 0;
  }
  if (player.etchPulse > 0) {
    player.etchPulse = Math.max(0, player.etchPulse - dt);
  }
}
