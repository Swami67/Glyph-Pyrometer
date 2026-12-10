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

export function renderPlayer(ctx, player, time) {
  ctx.save();
  const cx = player.x + player.w * 0.5;
  const cy = player.y + player.h * 0.5;
  ctx.translate(cx, cy);
  ctx.scale(player.facing, 1);

  const bob = player.grounded ? Math.sin(player.runCycle) * 2.2 : -1.5;

  // Flowing desert cloak
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.moveTo(-8, -8 + bob);
  ctx.lineTo(-16 - Math.sin(time * 8) * 2, 16);
  ctx.lineTo(4, 16);
  ctx.closePath();
  ctx.fill();

  // Tunic body
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-9, -8 + bob, 18, 22);

  // Brass chest harness
  ctx.fillStyle = '#fcd34d';
  ctx.fillRect(-7, -2 + bob, 14, 3);

  // Legs
  const stride = player.grounded ? Math.sin(player.runCycle) * 5 : 3;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-7 + stride * 0.5, 14, 5, 9);
  ctx.fillRect(2 - stride * 0.5, 14, 5, 9);

  // Hooded head & visor
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, -14 + bob, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(1, -17 + bob, 7, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(4, -16 + bob, 3, 3);

  // Etching stylus staff
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(8, 4 + bob);
  ctx.lineTo(15, -14 + bob);
  ctx.stroke();

  ctx.fillStyle = player.etchPulse > 0 ? '#67e8f9' : '#fef08a';
  ctx.beginPath();
  ctx.arc(15, -14 + bob, player.etchPulse > 0 ? 5.5 : 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (player.sheltered) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(player.x - 4, player.y - 4, player.w + 8, player.h + 8);
    ctx.restore();
  }
}
