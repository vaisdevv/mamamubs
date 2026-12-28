// All artwork is drawn locally. Coordinates use a 360-unit print width.
const ink = '#11110f',
  stock = '#fff6df',
  fire = '#ff641c';
const wall = document.body.classList.contains('edition-B');
const paper = (ctx, x, y, w, h, c) => {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
};
function randomSource(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function drawText(ctx, text, x, y, w, h, fill, face = 'Anton') {
  ctx.save();
  ctx.font =
    face === 'Anton'
      ? '100px Anton, Impact, sans-serif'
      : face === 'mono'
        ? 'bold 100px "Courier New", monospace'
        : '900 100px Arial,sans-serif';
  ctx.letterSpacing = face === 'Anton' ? '2.6px' : '1px';
  const m = ctx.measureText(text);
  ctx.fillStyle = fill;
  ctx.translate(x, y);
  ctx.scale(
    w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
    h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
  );
  ctx.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  ctx.restore();
}
function word(ctx, text, box, color, face) {
  drawText(ctx, text, ...box, color, face);
}
function turn(ctx, x, y, deg) {
  ctx.translate(x, y);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.translate(-x, -y);
}
function grit(ctx, w, h, seed = 20, heavy = 1) {
  const r = randomSource(seed);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < w * h * 0.067 * heavy; i++) {
    const x = w * r(),
      y = h * r(),
      size = r() ** 6;
    ctx.globalAlpha = 0.1 + 0.36 * r();
    paper(ctx, x, y, 0.29 + size * 1.7, 0.33 + r() * 0.8, r() > 0.5 ? ink : stock);
  }
  ctx.restore();
}
function dots(ctx, x, y, w, h, col, step = 5, reverse = false) {
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < w / step; i++)
    for (let j = 0; j < h / step; j++) {
      const dx = x + (i + (j % 2) * 0.5) * step,
        dy = y + j * step;
      const r = Math.max(0, (reverse ? (i * step) / w : 1 - (i * step) / w) * step * 0.53);
      ctx.moveTo(dx + r, dy);
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
    }
  ctx.fill();
  ctx.restore();
}
function asterisk(ctx, x, y, size, color, angle = 0) {
  ctx.save();
  turn(ctx, x, y, angle);
  for (let i = 0; i < 5; i++) {
    paper(ctx, x - size / 2, y - size * 0.068, size, size * 0.136, color);
    turn(ctx, x, y, 36);
  }
  ctx.restore();
}
function rag(ctx, x, y, w, h, seed, c) {
  const rng = randomSource(seed);
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < w; i += 1 + rng() * 4) ctx.lineTo(x + i, y + rng() * 5 + Math.sin(i / 16) * 2);
  ctx.lineTo(x + w, y + h);
  for (let i = w; i >= 0; i -= 1 + rng() * 5) ctx.lineTo(x + i, y + h - rng() * 6 - Math.cos(i / 10) * 1.7);
  ctx.closePath();
  ctx.fillStyle = c;
  ctx.fill();
}
function slug(ctx, label, x, y, w, h, bg, fg, angle) {
  ctx.save();
  turn(ctx, x + w / 2, y + h / 2, angle);
  rag(ctx, x - 5, y - 6, w + 10, h + 12, 43, bg);
  drawText(ctx, label, x + 4, y + 4, w - 8, h - 8, fg, 'mono');
  ctx.restore();
}
function seal(ctx, x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 80, size / 80);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.fillStyle = fire;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 39, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.stroke();
  asterisk(ctx, 0, -18, 13, ink);
  drawText(ctx, 'NAKAWA', -30, -9, 60, 17, ink);
  drawText(ctx, 'MUBS', -16, 13, 32, 9, ink, 'mono');
  ctx.restore();
}
const issues = ['DATA.', 'LUNCH.', 'WORK.', 'UPDATES.'];
const detail = ['Wi-Fi and data', 'Canteen prices', 'Internships and jobs', 'Campus news'];
const captions = [
  'Wi-Fi where I study',
  'Affordable mobile data',
  'Prices before I order',
  'Lunch I can afford',
  'Finding internships',
  'Job application help',
  'Wi-Fi between lectures',
  'Meals within budget',
  'Job alerts in time',
  'News from campus',
];
function strongest(answers) {
  return [0, 1, 2, 3].map((topic) => {
    const indices = categories.flatMap((t, i) => (t === topic ? [i] : []));
    const top = indices.reduce((a, b) => (answers[b] > answers[a] ? b : a));
    if (topic === 1 && indices.every((i) => answers[i] === answers[top])) return 'Lunch I can afford';
    return captions[top];
  });
}
const printTags = ['BETWEEN LECTURES', 'IN THE QUEUE', 'AFTER MUBS', 'JOURNAL'];
// Deliberately empty during private review. Never put a local host, token or answers in the image.
const publicQuizLink = null;
function block(ctx, i, top, height, personal = null, slot = i) {
  const bg = [fire, ink, stock, fire][slot],
    fg = bg === ink ? stock : ink;
  ctx.save();
  ctx.translate(0, top);
  ctx.scale(1, height / 170);
  paper(ctx, 0, 0, 360, 171, bg);
  const line = personal ? personal[i] : detail[i];
  const l = line.length * 8.2;
  // A printer's registration mark doubles as the Nakawa imprint.
  const compact = height < 150;
  const box = compact ? [10, 10, 340, 110] : [10, 10, 340, 121];
  if (i === 3) {
    box[1] = 22;
    box[3] = compact ? 94 : 98;
  }
  word(ctx, issues[i], box, fg);
  asterisk(ctx, 20, compact ? 145 : 151, 15, slot === 0 ? ink : fire, slot * 10);
  drawText(ctx, line, 35, compact ? 133 : 144, l, compact ? 22 : 14, fg, 'sans');
  if (personal) {
    for (let j = 0; j < 15; j++) paper(ctx, 285 + j * 4, 144, j % 3 === 1 ? 1 : 2.8, 14, fg);
  } else {
    const tag = printTags[i];
    const edge = 346 - tag.length * 8;
    paper(ctx, 46 + l, 151, edge - l - 56, 1, fg);
    drawText(ctx, tag, edge, 146, tag.length * 8, 10, fg, 'mono');
  }
  grit(ctx, 360, 170, 876 + slot, 0.94);
  ctx.restore();
}
function pasted(ctx, i, top, height, personal = null, slot = i) {
  const bg = [fire, stock, ink, stock][slot],
    fg = slot === 2 ? fire : ink;
  const offset = [-5.6, 4.2, -4.8, 3.1][slot];
  ctx.save();
  ctx.translate(0, top);
  ctx.scale(1, height / 170);
  turn(ctx, 180, 85, offset);
  rag(ctx, -65, -11, 490, 201, 31 + slot, slot === 2 ? stock : ink);
  rag(ctx, -65, -14, 490, 200, 41 + slot, bg);
  const box = height < 150 ? [1, 3, 358, 108] : [-2, 4, 364, 123];
  const line = personal ? personal[i] : detail[i];
  const over = slot === 1 ? fire : stock;
  if (slot === 2) {
    dots(ctx, -5, 97, 148, 64, stock, 4);
    dots(ctx, 269, 0, 120, 75, fire, 4, true);
  }
  if (slot !== 2) {
    ctx.globalAlpha = 0.78;
    word(ctx, issues[i], [box[0] + 3, box[1] + 3, box[2], box[3]], over);
    ctx.globalAlpha = 1;
  }
  word(ctx, issues[i], box, fg);
  const w = line.length * 8.45 + 16;
  slug(
    ctx,
    line,
    slot % 2 ? 17 : 343 - w,
    height < 150 ? 115 : 128,
    w,
    height < 150 ? 32 : 24,
    slot === 2 ? stock : ink,
    slot === 2 ? ink : stock,
    slot % 2 ? -6 : 5,
  );
  if (slot === 1) seal(ctx, 41, 12, 61, -19);
  grit(ctx, 360, 175, 339 + slot, 2.8);
  ctx.restore();
}
function canvasFor(canvas, h, ratio = 2) {
  canvas.width = 360 * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  return ctx;
}
function paintHeadline() {
  const tiles = document.querySelectorAll('.stack canvas');
  for (const [i, canvas] of tiles.entries()) {
    const ctx = canvasFor(canvas, 510);
    if (wall) pasted(ctx, i, 14 + i * 155, 155);
    else block(ctx, i, i * 170, 170);
  }
  document.querySelector('.stack').classList.add('printed');
}
function paintPoster(canvas, picks, personal) {
  const ctx = canvasFor(canvas, 640, 3);
  paper(ctx, 0, 0, 360, 640, wall ? ink : stock);
  if (wall) {
    dots(ctx, 0, 113, 180, 500, fire, 6);
    dots(ctx, 235, 109, 130, 500, fire, 6, true);
    ctx.save();
    turn(ctx, 180, 64, -4);
    drawText(ctx, 'MY MUBS:', 10, 19, 339, 79, fire);
    ctx.restore();
  } else {
    asterisk(ctx, 22, 22, 21, ink);
    drawText(ctx, 'NAKAWA', 44, 15, 63, 12, ink, 'mono');
    drawText(ctx, 'STUDENT PRIORITIES', 183, 15, 165, 12, ink, 'mono');
    drawText(ctx, 'MY MUBS:', 12, 43, 336, 76, ink);
  }
  if (picks.length) {
    const start = wall ? 144 : 134,
      end = wall ? 524 : 539;
    const height = picks.length === 1 ? 226 : (end - start) / picks.length;
    if (picks.length === 1) {
      const c = wall ? stock : ink;
      paper(ctx, 0, 420, 360, 112, wall ? ink : stock);
      drawText(ctx, 'MY FIRST PRIORITY', 13, 440, 247, 40, c);
      drawText(ctx, 'MUBS   /   NAKAWA', 13, 496, 188, 14, c, 'mono');
      asterisk(ctx, 308, 473, 70, fire, 4);
    }
    picks.forEach((topic, slot) => {
      if (wall) pasted(ctx, topic, start + slot * height, height, personal, slot);
      else block(ctx, topic, start + slot * height, height, personal, slot);
    });
  } else {
    paper(ctx, 0, 148, 360, 365, fire);
    drawText(ctx, 'STILL', 12, 164, 336, 146, ink);
    drawText(ctx, 'DECIDING.', 13, 326, 334, 164, ink);
  }
  paper(ctx, 0, 553, 360, 87, wall ? ink : stock);
  const fg = wall ? stock : ink;
  drawText(ctx, 'WHAT COMES FIRST FOR YOU?', 13, 566, 333, 32, fg);
  drawText(ctx, 'TAKE THE QUIZ', 14, 611, 109, 13, fg, 'mono');
  drawText(
    ctx,
    publicQuizLink || 'MUBS / NAKAWA',
    publicQuizLink ? 145 : 220,
    611,
    publicQuizLink ? 200 : 125,
    13,
    fg,
    'mono',
  );
  if (!publicQuizLink) paper(ctx, 139, 617, 66, 1.5, fg);
  grit(ctx, 360, 640, 982, 0.48);
}
