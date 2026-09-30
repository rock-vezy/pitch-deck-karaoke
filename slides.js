export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const art = (img, base) => img
  ? `<img class="art" src="${base}/${esc(img.key)}.jpg" alt="" onerror="this.remove()">`
  : '';

function chartSvg({ type, labels, values, y }) {
  const L = 70, R = 580, T = 20, B = 290;
  const max = Math.max(...values) || 1;
  const step = (R - L) / labels.length;
  const xOf = i => L + step * i + step / 2;
  const yOf = v => B - (v / max) * (B - T);
  let marks;
  if (type === 'line') {
    const pts = values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ');
    marks = `<polyline class="line" points="${pts}"/>` +
      values.map((v, i) => `<circle class="pt" cx="${xOf(i)}" cy="${yOf(v)}" r="8"/>`).join('');
  } else {
    const bw = step * 0.6;
    marks = values.map((v, i) =>
      `<rect class="bar" x="${xOf(i) - bw / 2}" y="${yOf(v)}" width="${bw}" height="${B - yOf(v)}"/>`).join('');
  }
  const xl = labels.map((l, i) => `<text class="xl" x="${xOf(i)}" y="${B + 34}">${esc(l)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 600 340">` +
    `<line class="axis" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>` +
    `<line class="axis" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/>` +
    `${marks}${xl}<text class="yl" transform="translate(30 ${(T + B) / 2}) rotate(-90)">${esc(y)}</text></svg>`;
}

const NOTE_POS = [[20, 28], [76, 22], [26, 76], [74, 72]];

const RENDER = {
  title: (s, b) => `<div class="text"><h1 class="wordart">${esc(s.headline)}</h1><p class="sub">${esc(s.sub)}</p></div>${art(s.img, b)}`,
  image: (s, b) => `<h2 class="wordart">${esc(s.headline)}</h2>${art(s.img, b)}`,
  bignumber: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="big">${esc(s.number)}</div><p class="sub">${esc(s.sub)}</p>`,
  chart: s => `<h2 class="wordart">${esc(s.headline)}</h2>${chartSvg(s.chart)}`,
  quad: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="quad">` +
    `<span class="ax x0">${esc(s.axes.x[0])}</span><span class="ax x1">${esc(s.axes.x[1])}</span>` +
    `<span class="ax y0">${esc(s.axes.y[0])}</span><span class="ax y1">${esc(s.axes.y[1])}</span>` +
    `<span class="dot" style="left:${s.dot.x * 100}%;top:${(1 - s.dot.y) * 100}%">${esc(s.dot.label)}</span></div>`,
  redstring: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="board">` +
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline class="string" points="${
      [0, 3, 1, 2, 0].map(i => NOTE_POS[i].join(',')).join(' ')}"/><line class="string" x1="${NOTE_POS[1][0]}" y1="${NOTE_POS[1][1]}" x2="${NOTE_POS[3][0]}" y2="${NOTE_POS[3][1]}"/></svg>` +
    s.notes.map((n, i) => `<span class="note" style="left:${NOTE_POS[i][0]}%;top:${NOTE_POS[i][1]}%">${esc(n)}</span>`).join('') + `</div>`,
  timeline: s => `<h2 class="wordart">${esc(s.headline)}</h2><ol class="timeline">` +
    s.points.map(p => `<li><b>${esc(p.when)}</b><span>${esc(p.what)}</span></li>`).join('') + `</ol>`,
};

export function renderSlide(slide, base = 'assets') {
  const fn = RENDER[slide.layout];
  if (!fn) throw new Error(`Unknown layout: ${slide.layout}`);
  return `<div class="slide l-${slide.layout}">${fn(slide, base)}</div>`;
}
