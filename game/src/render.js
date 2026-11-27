// All art is drawn in code on a 2D canvas: no image files, no network.
// Autumn palette, stage by stage; the HUD is drawn on the canvas itself,
// so every screenshot carries the score, distance, feathers and timer.
import {
  VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, GOAL_M, PHYSICS, stageAt,
} from './config.js';
import { distanceM, knifeIsDown } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawSky(ctx, w) {
  const stage = stageAt(distanceM(w));
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Low autumn sun, sinking as the run goes on.
  const sink = Math.min(1, distanceM(w) / GOAL_M) * 120;
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110 + sink, 46, 46);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 1080, 110 + sink, 70, 70);
  // Clouds drift with the run.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - w.distancePx * 0.08) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 52, 18);
    ellipse(ctx, cx + 34, cy + 6, 38, 14);
  }
}

function drawHills(ctx, w) {
  const stage = stageAt(distanceM(w));
  ctx.fillStyle = stage.id === 'kitchen' ? '#7a4630' : '#8a6a35';
  for (let i = 0; i < 5; i += 1) {
    const hx = ((i * 420 - w.distancePx * 0.25) % (VIEW_W + 500) + VIEW_W + 500) % (VIEW_W + 500) - 250;
    ctx.beginPath();
    ctx.moveTo(hx - 260, GROUND_Y);
    ctx.quadraticCurveTo(hx, GROUND_Y - 150, hx + 260, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBackdrops(ctx, w) {
  const stage = stageAt(distanceM(w));
  const off = w.distancePx * 0.5;
  if (stage.id === 'farmyard') {
    // Red barn, sliding past.
    const bx = ((900 - off) % (VIEW_W + 600) + VIEW_W + 600) % (VIEW_W + 600) - 300;
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(bx, GROUND_Y - 190, 220, 190);
    ctx.fillStyle = '#7e2a20';
    ctx.beginPath();
    ctx.moveTo(bx - 14, GROUND_Y - 190);
    ctx.lineTo(bx + 110, GROUND_Y - 260);
    ctx.lineTo(bx + 234, GROUND_Y - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(bx + 88, GROUND_Y - 110, 44, 110);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 88, GROUND_Y - 110);
    ctx.lineTo(bx + 132, GROUND_Y);
    ctx.moveTo(bx + 132, GROUND_Y - 110);
    ctx.lineTo(bx + 88, GROUND_Y);
    ctx.stroke();
  } else if (stage.id === 'cornfield') {
    // Corn rows on the horizon.
    ctx.fillStyle = '#c98f2e';
    for (let i = 0; i < 26; i += 1) {
      const cx = ((i * 97 - off) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.fillRect(cx, GROUND_Y - 120, 10, 120);
      ctx.fillStyle = '#e0aa3e';
      ellipse(ctx, cx + 5, GROUND_Y - 128, 16, 10);
      ctx.fillStyle = '#c98f2e';
    }
  } else if (stage.id === 'kitchen') {
    // Kitchen wall, window, and the oven's glow at the back.
    ctx.fillStyle = '#93512e';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 6; i += 1) {
      const wx = 90 + i * 210;
      ctx.fillRect(wx, 90, 120, 150);
      ctx.strokeStyle = '#7a3d22';
      ctx.lineWidth = 8;
      ctx.strokeRect(wx, 90, 120, 150);
      ctx.beginPath();
      ctx.moveTo(wx + 60, 90);
      ctx.lineTo(wx + 60, 240);
      ctx.moveTo(wx, 165);
      ctx.lineTo(wx + 120, 165);
      ctx.stroke();
    }
    const glow = 0.25 + 0.1 * Math.sin(w.time * 2);
    ctx.fillStyle = `rgba(255, 120, 30, ${glow})`;
    ctx.fillRect(0, GROUND_Y - 260, VIEW_W, 260);
    // Shelf with jars and a pumpkin, under the windows.
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(120, 300, 420, 12);
    ctx.fillStyle = '#c98f2e';
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(150 + i * 100, 262, 34, 38);
      ctx.fillStyle = '#e8b06a';
      ctx.fillRect(150 + i * 100, 262, 34, 8);
      ctx.fillStyle = '#c98f2e';
    }
    ctx.fillStyle = '#e07b1f';
    ellipse(ctx, 520, 282, 22, 18);
    // Hanging copper pans.
    ctx.fillStyle = '#b06a2e';
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, 700 + i * 70, 330, 24, 24);
      ctx.fillStyle = '#8a4f1f';
      ellipse(ctx, 700 + i * 70, 330, 15, 15);
      ctx.fillStyle = '#b06a2e';
    }
    // The oven itself, right side, door glowing: the thing Biscuit is escaping.
    ctx.fillStyle = '#3a3a3a';
    rr(ctx, 1020, 380, 220, 240, 10);
    ctx.fill();
    ctx.fillStyle = '#222';
    rr(ctx, 1040, 400, 180, 130, 8);
    ctx.fill();
    const doorGlow = 0.6 + 0.25 * Math.sin(w.time * 3);
    ctx.fillStyle = `rgba(255, 110, 20, ${doorGlow})`;
    rr(ctx, 1052, 412, 156, 106, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(1060, 420, 140, 8);
    ctx.fillRect(1060, 500, 140, 8);
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(1120, 330, 20, 50);
  } else {
    // Forest gate ahead: dark pines.
    ctx.fillStyle = '#3d5230';
    for (let i = 0; i < 14; i += 1) {
      const tx = ((i * 150 - off) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
      ctx.beginPath();
      ctx.moveTo(tx - 42, GROUND_Y);
      ctx.lineTo(tx, GROUND_Y - 210);
      ctx.lineTo(tx + 42, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 6, GROUND_Y - 30, 12, 30);
    }
  }
}

function drawGround(ctx, w) {
  const stage = stageAt(distanceM(w));
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  // Scrolling ground marks.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  const off = w.distancePx % 90;
  for (let x = -off; x < VIEW_W; x += 90) {
    ctx.fillRect(x, GROUND_Y + 34, 44, 5);
  }
  if (stage.id === 'kitchen') {
    // Checkered kitchen floor.
    for (let x = 0; x < VIEW_W; x += 64) {
      for (let y = GROUND_Y + 10; y < VIEW_H; y += 64) {
        if (((x / 64) + ((y - GROUND_Y - 10) / 64)) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.fillRect(x, y, 64, 64);
        }
      }
    }
  }
}

function drawHaystack(ctx, h) {
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.moveTo(h.x - 10, GROUND_Y);
  ctx.quadraticCurveTo(h.x + h.w / 2, GROUND_Y - 110, h.x + h.w + 10, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a67c22';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(h.x + 12 + i * 20, GROUND_Y - 8);
    ctx.quadraticCurveTo(h.x + 18 + i * 20, GROUND_Y - 55, h.x + 30 + i * 18, GROUND_Y - 88);
    ctx.stroke();
  }
  // Pitchfork stuck in the top, marking the hide.
  ctx.strokeStyle = '#6b4a1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 2, GROUND_Y - 92);
  ctx.lineTo(h.x + h.w / 2 + 14, GROUND_Y - 128);
  ctx.stroke();
}

function drawObstacle(ctx, ob, time) {
  const y = GROUND_Y;
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(ob.x, y - ob.h, 8, ob.h);
    ctx.fillRect(ob.x + ob.w - 8, y - ob.h, 8, ob.h);
    ctx.fillStyle = '#96683c';
    ctx.fillRect(ob.x - 6, y - ob.h + 8, ob.w + 12, 10);
    ctx.fillRect(ob.x - 6, y - ob.h + 34, ob.w + 12, 10);
  } else if (ob.kind === 'pumpkin') {
    ctx.fillStyle = '#e07b1f';
    ellipse(ctx, ob.x + ob.w / 2, y - 26, 32, 27);
    ctx.fillStyle = '#c85f10';
    ellipse(ctx, ob.x + ob.w / 2 - 12, y - 26, 10, 24);
    ellipse(ctx, ob.x + ob.w / 2 + 12, y - 26, 10, 24);
    ctx.fillStyle = '#3f7a2e';
    ctx.fillRect(ob.x + ob.w / 2 - 3, y - 58, 6, 12);
    ctx.fillStyle = '#2a2a2a';
    ellipse(ctx, ob.x + ob.w / 2 - 11, y - 30, 3.5, 5);
    ellipse(ctx, ob.x + ob.w / 2 + 11, y - 30, 3.5, 5);
  } else if (ob.kind === 'bale') {
    ctx.fillStyle = '#c99b3f';
    rr(ctx, ob.x, y - ob.h, ob.w, ob.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#8a6a24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ob.x + 6, y - ob.h + 22);
    ctx.lineTo(ob.x + ob.w - 6, y - ob.h + 22);
    ctx.moveTo(ob.x + 6, y - ob.h + 48);
    ctx.lineTo(ob.x + ob.w - 6, y - ob.h + 48);
    ctx.stroke();
  } else if (ob.kind === 'cornwall') {
    ctx.fillStyle = '#3f7a2e';
    for (let i = 0; i < 3; i += 1) {
      const sx = ob.x + 4 + i * 10;
      ctx.fillRect(sx, y - ob.h, 5, ob.h);
    }
    ctx.fillStyle = '#e8c832';
    ellipse(ctx, ob.x + 8, y - ob.h - 6, 7, 14);
    ellipse(ctx, ob.x + 22, y - ob.h - 2, 7, 14);
  } else if (ob.kind === 'knife') {
    // Rope from above, blade swinging down at neck height.
    const down = knifeIsDown(ob, time);
    const sway = Math.sin(time * 2.2 + ob.phase) * 14;
    const bladeY = down ? y - 78 : y - 210;
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ob.x + 15 + sway, 0);
    ctx.lineTo(ob.x + 15, bladeY);
    ctx.stroke();
    ctx.fillStyle = '#8a6d3b';
    ctx.fillRect(ob.x + 8, bladeY - 26, 14, 26);
    ctx.fillStyle = '#d7dde3';
    ctx.beginPath();
    ctx.moveTo(ob.x, bladeY);
    ctx.lineTo(ob.x + 30, bladeY);
    ctx.lineTo(ob.x + 15, bladeY + 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9aa4ad';
    ctx.beginPath();
    ctx.moveTo(ob.x + 4, bladeY);
    ctx.lineTo(ob.x + 26, bladeY);
    ctx.lineTo(ob.x + 15, bladeY + 38);
    ctx.closePath();
    ctx.fill();
    if (down) {
      text(ctx, 'DUCK!', ob.x + 15, bladeY - 40, 'bold 20px system-ui, sans-serif', '#fff', 'center');
    }
  } else if (ob.kind === 'grate') {
    // Oven grate: glowing bars in the floor.
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(ob.x, y - 8, ob.w, 12);
    const glow = 0.55 + 0.25 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255, 90, 20, ${glow})`;
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(ob.x + 8 + i * 20, y - 6, 10, 8);
    }
  } else if (ob.kind === 'pin') {
    ctx.fillStyle = '#c8a06a';
    rr(ctx, ob.x, y - 30, ob.w, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#a67c44';
    ellipse(ctx, ob.x + 4, y - 17, 8, 13);
    ellipse(ctx, ob.x + ob.w - 4, y - 17, 8, 13);
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = '#5d4126';
    ellipse(ctx, ob.x + ob.w / 2, y - 4, ob.w / 2, 9);
    ctx.fillStyle = '#6e4f30';
    ellipse(ctx, ob.x + ob.w / 2 - 20, y - 5, 26, 6);
    ellipse(ctx, ob.x + ob.w / 2 + 24, y - 5, 20, 5);
  }
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.x * 0.01) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f2c230';
    rr(ctx, p.x, p.y + bob, p.w, p.h, 14);
    ctx.fill();
    ctx.fillStyle = '#d9a41f';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(p.x + 7 + i * 10, p.y + bob + 6, 3, p.h - 12);
    ctx.fillStyle = '#3f7a2e';
    ctx.beginPath();
    ctx.moveTo(p.x + 4, p.y + p.h + bob);
    ctx.lineTo(p.x + p.w - 4, p.y + p.h + bob);
    ctx.lineTo(p.x + p.w / 2, p.y + p.h + 12 + bob);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#b06a2e';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + p.h);
    ctx.lineTo(p.x + p.w, p.y + p.h);
    ctx.lineTo(p.x + p.w / 2, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b06a';
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + p.h - 4);
    ctx.lineTo(p.x + p.w - 6, p.y + p.h - 4);
    ctx.lineTo(p.x + p.w / 2, p.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, p.x + p.w / 2, p.y + 8, 7, 5);
  } else {
    // Golden feather: +1 decoy.
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.moveTo(p.x + 15, p.y + bob);
    ctx.quadraticCurveTo(p.x + 32, p.y + 18 + bob, p.x + 15, p.y + 40 + bob);
    ctx.quadraticCurveTo(p.x - 2, p.y + 18 + bob, p.x + 15, p.y + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 15, p.y + 4 + bob);
    ctx.lineTo(p.x + 15, p.y + 38 + bob);
    ctx.stroke();
  }
}

export function drawTurkey(ctx, w) {
  const t = w.turkey;
  const x = TURKEY_X;
  const legSwing = Math.sin(t.runCycle) * 10;
  const bob = t.grounded ? Math.abs(Math.sin(t.runCycle)) * 3 : 0;
  const top = t.y - bob;
  const blink = t.invulnerable > 0 && Math.floor(w.time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  if (t.hidden) {
    // Only the tail fan pokes out of the haystack.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 28, GROUND_Y - 58);
      ctx.rotate(i * 0.32);
      ellipse(ctx, 0, -26, 9, 26);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    return;
  }

  // Tail fan.
  const tailColors = ['#8a5a2b', '#c97b2e', '#8a5a2b', '#c97b2e', '#8a5a2b'];
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x - 6, top + 26);
    ctx.rotate(-0.5 + (i + 2) * 0.32);
    ctx.fillStyle = tailColors[i + 2];
    ellipse(ctx, 0, -30, 10, 30);
    ctx.fillStyle = '#e8b06a';
    ellipse(ctx, 0, -44, 4, 8);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, x + 28, top + 34, 30, 26);
  ctx.fillStyle = '#96602e';
  ellipse(ctx, x + 28, top + 30, 24, 20);
  // Wing.
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, x + 22, top + 36, 16, 10);
  // Head, beak, wattle.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, x + 52, top + 8, 13, 12);
  ctx.fillStyle = '#e8a020';
  ctx.beginPath();
  ctx.moveTo(x + 62, top + 6);
  ctx.lineTo(x + 76, top + 10);
  ctx.lineTo(x + 62, top + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ellipse(ctx, x + 56, top + 20, 4, 8);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + 56, top + 4, 2.5, 2.5);
  // Legs: mid-stride on the ground, tucked up while airborne.
  ctx.strokeStyle = '#e8a020';
  ctx.lineWidth = 4;
  const legEndY = t.grounded ? GROUND_Y : top + 62;
  const swing = t.grounded ? legSwing : 6;
  ctx.beginPath();
  ctx.moveTo(x + 20, top + 56);
  ctx.lineTo(x + 20 + swing, legEndY);
  ctx.moveTo(x + 36, top + 56);
  ctx.lineTo(x + 36 - swing, legEndY);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, w) {
  const f = w.farmer;
  const x = TURKEY_X - f.gap * 4.5;
  if (x < -90) return; // too far back to see
  const bob = Math.abs(Math.sin(f.bobCycle)) * 4;
  const y = GROUND_Y - bob;
  const running = f.state !== 'investigate' && f.state !== 'search';
  // Pitchfork.
  ctx.strokeStyle = '#6b4a1f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 58, y - 150);
  ctx.lineTo(x + 58, y - 10);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 58 + i * 10, y - 150);
    ctx.lineTo(x + 58 + i * 10, y - 128);
    ctx.stroke();
  }
  // Legs.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  const swing = running ? Math.sin(f.bobCycle) * 12 : 0;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 62);
  ctx.lineTo(x + 24 + swing, y);
  ctx.moveTo(x + 40, y - 62);
  ctx.lineTo(x + 40 - swing, y);
  ctx.stroke();
  // Overalls + plaid shirt.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(x + 10, y - 118, 52, 58);
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(x + 10, y - 118, 52, 26);
  ctx.fillStyle = '#d8c8a8';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 16 + i * 16, y - 116, 3, 22);
  // Arms reaching forward.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 58, y - 108);
  ctx.lineTo(x + 72, y - 78);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, x + 36, y - 132, 16, 15);
  ctx.fillStyle = '#d9a83c';
  ellipse(ctx, x + 36, y - 142, 26, 6);
  ctx.fillRect(x + 20, y - 158, 32, 16);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + 42, y - 134, 2.5, 2.5);
  // Angry brows.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 140);
  ctx.lineTo(x + 48, y - 136);
  ctx.stroke();
  // Alert bubble.
  if (f.alert) {
    ctx.fillStyle = '#fff';
    ellipse(ctx, x + 36, y - 190, 18, 18);
    text(ctx, f.alert, x + 36, y - 183, 'bold 24px system-ui, sans-serif', f.alert === '!' ? '#c0392b' : '#2e7d32', 'center');
  }
  if (f.enraged) {
    text(ctx, 'DINNER TIME!', x + 36, y - 216, 'bold 18px system-ui, sans-serif', '#c0392b', 'center');
  }
}

function drawParticles(ctx, w) {
  for (const p of w.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, w) {
  const dm = Math.floor(distanceM(w));
  // Top bar.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  rr(ctx, 16, 12, VIEW_W - 32, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${w.score.toLocaleString('en-US')}`, 36, 40, 'bold 24px system-ui, sans-serif', '#ffd94a');
  text(ctx, `${dm} m / ${GOAL_M} m`, 300, 40, 'bold 24px system-ui, sans-serif', '#fff');
  // Distance progress.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 300, 50, 260, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7ed957';
  rr(ctx, 300, 50, Math.max(8, 260 * (dm / GOAL_M)), 10, 5);
  ctx.fill();
  // Feathers (lives).
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < w.feathers ? '#ffd94a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(620 + i * 34, 26);
    ctx.quadraticCurveTo(636 + i * 34, 40, 620 + i * 34, 58);
    ctx.quadraticCurveTo(604 + i * 34, 40, 620 + i * 34, 26);
    ctx.closePath();
    ctx.fill();
  }
  // Oven timer.
  const mins = Math.floor(w.timer / 60);
  const secs = Math.floor(w.timer % 60);
  const timerColor = w.timer < 30 ? '#ff6b4a' : '#fff';
  text(ctx, `OVEN ${mins}:${String(secs).padStart(2, '0')}`, 760, 40, 'bold 24px system-ui, sans-serif', timerColor);
  // Decoys.
  text(ctx, `GOBBLE x${w.decoys}`, 940, 40, 'bold 24px system-ui, sans-serif', '#8fd8ff');
  text(ctx, stageAt(dm).name, 1244, 40, 'bold 24px system-ui, sans-serif', '#ffb347', 'right');
  // Farmer gap bar (bottom left).
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  rr(ctx, 16, VIEW_H - 52, 300, 36, 10);
  ctx.fill();
  text(ctx, 'FARMER', 30, VIEW_H - 28, 'bold 16px system-ui, sans-serif', '#ff9a8a');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 110, VIEW_H - 42, 180, 12, 6);
  ctx.fill();
  const gapFrac = Math.max(0, Math.min(1, w.farmer.gap / 90));
  ctx.fillStyle = gapFrac > 0.5 ? '#7ed957' : gapFrac > 0.25 ? '#ffd94a' : '#ff6b4a';
  rr(ctx, 110, VIEW_H - 42, 180 * gapFrac, 12, 6);
  ctx.fill();
  // Context prompts.
  if (!w.over) {
    if (w.haystacks.some((h) => Math.abs(h.x - TURKEY_X) < 110) && w.turkey.grounded && !w.turkey.hidden) {
      text(ctx, 'HIDE!  press E', TURKEY_X + 30, GROUND_Y - 120, 'bold 22px system-ui, sans-serif', '#fff', 'center');
    }
    if (w.turkey.hidden) {
      text(ctx, 'HIDDEN… the farmer runs past!', 640, 200, 'bold 26px system-ui, sans-serif', '#fff', 'center');
    }
  }
}

export function drawWorld(ctx, w) {
  drawSky(ctx, w);
  drawHills(ctx, w);
  drawBackdrops(ctx, w);
  drawGround(ctx, w);
  for (const h of w.haystacks) drawHaystack(ctx, h);
  for (const ob of w.obstacles) drawObstacle(ctx, ob, w.time);
  for (const p of w.pickups) if (!p.taken) drawPickup(ctx, p, w.time);
  drawFarmer(ctx, w);
  drawTurkey(ctx, w);
  drawParticles(ctx, w);
  drawHud(ctx, w);
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.82)';
  rr(ctx, 340, 130, 600, 440, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  rr(ctx, 340, 130, 600, 440, 18);
  ctx.stroke();
  text(ctx, title, 640, 200, 'bold 44px system-ui, sans-serif', accent, 'center');
  lines.forEach((ln, i) => {
    text(ctx, ln.text, 640, 258 + i * 40, ln.bold ? 'bold 24px system-ui, sans-serif' : '22px system-ui, sans-serif', ln.color || '#fff', 'center');
  });
}

export function drawTitle(ctx, w) {
  drawWorld(ctx, w);
  // Dim the demo run behind the panel.
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 'GOBBLE DASH', [
    { text: "Biscuit's Last Thanksgiving", bold: true, color: '#ffd94a' },
    { text: 'Run 1600 m to the forest gate before dinner.', color: '#fff' },
    { text: 'SPACE jump  •  DOWN duck the carving knife', color: '#fff' },
    { text: 'G gobble decoy  •  E hide in a haystack  •  M mute', color: '#fff' },
    { text: 'Farmer Bram is right behind you. Do not get caught.', color: '#ffb347' },
    { text: '— press SPACE or click to run —', bold: true, color: '#7ed957' },
  ], '#ffd94a');
}

export function drawCaught(ctx, w) {
  drawWorld(ctx, w);
  ctx.fillStyle = 'rgba(60, 8, 4, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 'CAUGHT!', [
    { text: 'Farmer Bram got Biscuit.', bold: true, color: '#ff9a8a' },
    { text: 'Thanksgiving dinner is served.', bold: true, color: '#ff9a8a' },
    { text: `Distance: ${Math.floor(distanceM(w))} m  •  Score: ${w.score.toLocaleString('en-US')}`, color: '#fff' },
    { text: `Corn: ${w.corn}  •  Stumbles: ${w.stumbled}`, color: '#fff' },
    { text: '— press R or click to run again —', bold: true, color: '#7ed957' },
  ], '#ff6b4a');
}

export function drawEscaped(ctx, w) {
  drawWorld(ctx, w);
  ctx.fillStyle = 'rgba(10, 40, 10, 0.4)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 'ESCAPED!', [
    { text: 'Biscuit reached the forest gate.', bold: true, color: '#7ed957' },
    { text: 'Dinner is cancelled.', bold: true, color: '#7ed957' },
    { text: `Grade ${w.grade || 'A'}  •  Score: ${w.score.toLocaleString('en-US')}`, color: '#ffd94a' },
    { text: `Time bonus: +${w.timeBonus}  •  Corn: ${w.corn}  •  Stumbles: ${w.stumbled}`, color: '#fff' },
    { text: w.stumbled === 0 ? 'Ghost run — never stumbled once!' : 'The forest is safe. For now.', color: '#fff' },
    { text: '— press R or click to run again —', bold: true, color: '#7ed957' },
  ], '#7ed957');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED — press P to run on', 640, 360, 'bold 40px system-ui, sans-serif', '#fff', 'center');
}
