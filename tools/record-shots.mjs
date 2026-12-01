// Records staged screenshot scenes as drawing commands by running the game's own renderer
// against a canvas stand-in. Run: node tools/record-shots.mjs > tools/shots-data.json
import { readFileSync } from 'node:fs';
import { drawGame } from '../game/src/render.js';
import { stageShot } from '../game/src/shots.js';

function multiply(m, n) {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}
function apply(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
function styleValue(v) { return typeof v === 'string' ? v : '#000000'; }

function createRecorder(commands) {
  const stack = [];
  let matrix = [1, 0, 0, 1, 0, 0];
  let path = [];
  const ctx = {
    fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, globalAlpha: 1,
    font: '10px Arial', textAlign: 'left', textBaseline: 'alphabetic',
    save() { stack.push({ matrix: [...matrix], fillStyle: ctx.fillStyle, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth, globalAlpha: ctx.globalAlpha, font: ctx.font, textAlign: ctx.textAlign }); },
    restore() { const s = stack.pop(); if (!s) return; matrix = s.matrix; ctx.fillStyle = s.fillStyle; ctx.strokeStyle = s.strokeStyle; ctx.lineWidth = s.lineWidth; ctx.globalAlpha = s.globalAlpha; ctx.font = s.font; ctx.textAlign = s.textAlign; },
    translate(x, y) { matrix = multiply(matrix, [1, 0, 0, 1, x, y]); },
    rotate(a) { const c = Math.cos(a); const s = Math.sin(a); matrix = multiply(matrix, [c, s, -s, c, 0, 0]); },
    scale(x, y) { matrix = multiply(matrix, [x, 0, 0, y, 0, 0]); },
    beginPath() { path = []; },
    moveTo(x, y) { path.push({ points: [apply(matrix, x, y)], closed: false }); },
    lineTo(x, y) { if (!path.length) path.push({ points: [], closed: false }); path[path.length - 1].points.push(apply(matrix, x, y)); },
    closePath() { if (path.length) path[path.length - 1].closed = true; },
    rect(x, y, w, h) { path.push({ points: [apply(matrix, x, y), apply(matrix, x + w, y), apply(matrix, x + w, y + h), apply(matrix, x, y + h)], closed: true }); },
    arc(x, y, r, start, end) {
      const points = []; const segments = 40;
      for (let i = 0; i <= segments; i += 1) { const a = start + ((end - start) * i) / segments; points.push(apply(matrix, x + Math.cos(a) * r, y + Math.sin(a) * r)); }
      if (Math.abs(end - start) >= Math.PI * 2 - 0.01 || !path.length) path.push({ points, closed: Math.abs(end - start) >= Math.PI * 2 - 0.01 });
      else path[path.length - 1].points.push(...points);
    },
    ellipse(x, y, rx, ry, rot, start, end) {
      const points = []; const segments = 40;
      const c = Math.cos(rot); const s = Math.sin(rot);
      for (let i = 0; i <= segments; i += 1) {
        const a = start + ((end - start) * i) / segments;
        const ex = Math.cos(a) * rx; const ey = Math.sin(a) * ry;
        points.push(apply(matrix, x + ex * c - ey * s, y + ex * s + ey * c));
      }
      if (Math.abs(end - start) >= Math.PI * 2 - 0.01 || !path.length) path.push({ points, closed: Math.abs(end - start) >= Math.PI * 2 - 0.01 });
      else path[path.length - 1].points.push(...points);
    },
    fill() { for (const sub of path) if (sub.points.length >= 3) commands.push({ type: 'poly', points: sub.points, fill: styleValue(ctx.fillStyle), alpha: ctx.globalAlpha }); },
    stroke() {
      const scale = Math.sqrt(matrix[0] * matrix[0] + matrix[1] * matrix[1]) || 1;
      for (const sub of path) if (sub.points.length >= 2) commands.push({ type: 'lines', points: sub.points, stroke: styleValue(ctx.strokeStyle), width: ctx.lineWidth * scale, closed: sub.closed, alpha: ctx.globalAlpha });
    },
    fillRect(x, y, w, h) {
      commands.push({ type: 'poly', points: [apply(matrix, x, y), apply(matrix, x + w, y), apply(matrix, x + w, y + h), apply(matrix, x, y + h)], fill: styleValue(ctx.fillStyle), alpha: ctx.globalAlpha });
    },
    fillText(value, x, y) {
      const size = Number((ctx.font.match(/(\d+(?:\.\d+)?)px/) || [])[1]) || 16;
      const [tx, ty] = apply(matrix, x, y);
      commands.push({ type: 'text', text: String(value), x: tx, y: ty, size, bold: ctx.font.includes('bold'), fill: styleValue(ctx.fillStyle), align: ctx.textAlign, alpha: ctx.globalAlpha });
    },
    measureText(value) { return { width: String(value).length * 8 }; },
  };
  return ctx;
}

const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
const out = [];
for (const shot of shots) {
  const params = new URLSearchParams(shot.query.replace(/^\?/, ''));
  const world = stageShot(params.get('shot'), Number(params.get('seed') || 20261201));
  const commands = [];
  drawGame(createRecorder(commands), world);
  out.push({ name: shot.name, commands });
  console.error(`${shot.name}: ${commands.length} commands`);
}
process.stdout.write(JSON.stringify(out));
