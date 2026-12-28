/* A paper figure that moves. The figure is an SVG whose elements keep the ids of the draw.io cells they were drawn as
   (skills/project-page/scripts/drawio-figure.mjs); a choreography says when each element moves, in the verbs of Fig:
       F.wake(box, 1200).draw(wire, 1500, 400).along(F.token(fill, stroke), F.path(wire), 1560, 460)
   A figure is a function of one time t (ms): seek(t) sets every element from t and nothing else, so pause, replay, the
   stage buttons, the still under Reduce Motion and a screenshot of any moment are all the same call.
   After F.end the finished figure rests for a moment, then a quiet loop of tokens runs through it (loopFrom).
   This file knows no paper; it is kept in skills/project-page/templates/figure-motion.js. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, u) => a + (b - a) * u;
  const make = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const E = {
    lin: (u) => u, out: (u) => 1 - Math.pow(1 - u, 3), io: (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    back: (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2), hump: (u) => Math.sin(Math.PI * u), soft: (u) => u * u * (3 - 2 * u),
  };

  /* ---------- a polyline: lengths, a point at a fraction, a cut ---------- */
  class Line {
    constructor(pts) { this.p = pts; this.l = [0]; for (let i = 1; i < pts.length; i++) this.l.push(this.l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); this.len = this.l[pts.length - 1]; }
    static of(path) {                                               // M/L paths as they are, curves sampled
      const d = path.getAttribute('d');
      if (!/[CQASTcqast]/.test(d)) return new Line([...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]));
      const n = 24, L = path.getTotalLength(); return new Line(Array.from({ length: n + 1 }, (_, i) => { const q = path.getPointAtLength(L * i / n); return [q.x, q.y]; }));
    }
    at(u) { const s = clamp(u) * this.len; let i = 1; while (i < this.p.length - 1 && this.l[i] < s) i++; const a = this.p[i - 1], b = this.p[i], k = (s - this.l[i - 1]) / ((this.l[i] - this.l[i - 1]) || 1); return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    cut(u0, u1) { const a = this.at(u0), b = this.at(u1), s0 = u0 * this.len, s1 = u1 * this.len; let d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}`; this.p.forEach((q, i) => { if (this.l[i] > s0 && this.l[i] < s1) d += `L${q[0]} ${q[1]}`; }); return d + `L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
  }

  /* ---------- one element of the figure: channels of segments over time ---------- */
  // op opacity · x y offset · s scale · sx · b bump (added to the scale) · r rotation · p how much of a line is drawn · k how much of a label is typed · u place on a path
  const REST = { op: 1, x: 0, y: 0, s: 1, sx: 1, b: 0, r: 0, p: 1, k: 1, u: 0 };
  class Node {
    constructor(g, rest) {
      this.g = g; const b = g.getBBox(); Object.assign(this, { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2 });
      this.ox = this.cx; this.oy = this.cy;                         // the point it scales and turns about
      this.rest = Object.assign({}, REST, rest); this.main = {}; this.loop = {}; this.last = {};
    }
    line() { if (this.ln) return this; this.ln = this.g.querySelector('.ln'); this.hd = this.g.querySelector('.hd'); this.path = Line.of(this.ln); this.d0 = this.ln.getAttribute('d'); const e = this.path.at(1); this.hx = e[0]; this.hy = e[1]; this.ha = e[2]; return this; }
    value(c, t, loop, tl) {
      const segs = loop && this.loop[c] ? this.loop[c] : this.main[c]; if (!segs) return this.rest[c];
      const T = loop && this.loop[c] ? tl : t; let s = segs[0]; for (const q of segs) { if (q.t0 <= T) s = q; else break; }
      const u = clamp((T - s.t0) / (s.t1 - s.t0 || 1)), v = s.v0 + (s.v1 - s.v0) * s.e(u); if (c === 'u') this.on = s.path || this.on; return v;
    }
    apply(t, loop, tl) {
      const L = this.last, has = (c) => this.main[c] || this.loop[c]; let v = {}, moved = false;
      for (const c in REST) if (has(c)) { v[c] = this.value(c, t, loop, tl); if (v[c] !== L[c]) { L[c] = v[c]; if (c === 'op') { this.g.style.opacity = v.op >= 1 ? '' : v.op.toFixed(3); this.g.style.visibility = v.op <= 0.001 ? 'hidden' : ''; } else if (c === 'p') this.cutLine(v.p); else if (c === 'k') this.type(v.k); else moved = true; } }
      if (!moved) return;
      const g = (c) => (c in v ? v[c] : this.rest[c]); let x = g('x'), y = g('y'); if (this.on) { const q = this.on.at(g('u')); x += q[0] - this.cx; y += q[1] - this.cy; }
      const s = g('s') * (1 + g('b')), sx = s * g('sx'), r = g('r'); let m = x || y ? `translate(${x.toFixed(2)} ${y.toFixed(2)})` : '';
      if (Math.abs(s - 1) > .0005 || Math.abs(sx - 1) > .0005 || r) m += `translate(${this.ox} ${this.oy})${r ? `rotate(${r.toFixed(2)})` : ''}scale(${sx.toFixed(4)} ${s.toFixed(4)})translate(${-this.ox} ${-this.oy})`;
      if (m) this.g.setAttribute('transform', m); else this.g.removeAttribute('transform');
    }
    cutLine(p) {
      const { ln, hd, path } = this; this.g.style.display = p <= 0 ? 'none' : ''; if (p <= 0) return;
      if (p >= 1) { ln.setAttribute('d', this.d0); ln.removeAttribute('stroke-dashoffset'); if (hd) hd.removeAttribute('transform'); return; }
      if (this.meet) { ln.setAttribute('d', path.cut(0, this.meet * p) + path.cut(1 - (1 - this.meet) * p, 1)); return; }   // drawn from both ends
      if (this.rev) { ln.setAttribute('d', path.cut(1 - p, 1)); ln.setAttribute('stroke-dashoffset', ((1 - p) * path.len).toFixed(1)); return; }
      ln.setAttribute('d', path.cut(0, p)); if (hd) { const q = path.at(p); hd.setAttribute('transform', `translate(${(q[0] - this.hx).toFixed(2)} ${(q[1] - this.hy).toFixed(2)})rotate(${((q[2] - this.ha) * 180 / Math.PI).toFixed(1)} ${this.hx} ${this.hy})`); }
    }
    type(k) { if (!this.gl) { this.gl = [...this.g.querySelectorAll('.tx use')]; this.hl = [...this.g.querySelectorAll('.halo use')]; } const n = Math.round(k * this.gl.length); if (n === this.typed) return; this.typed = n; [this.gl, this.hl].forEach((a) => a.forEach((e, i) => { e.style.display = i < n ? '' : 'none'; })); }
  }

  /* ---------- the figure and the verbs the choreography is written in ---------- */
  class Fig {
    constructor(host, markup, prefix, view) {
      host.insertAdjacentHTML('beforeend', markup); this.svg = host.querySelector('svg'); this.P = prefix + '-'; this.nodes = new Map(); this.extra = []; this.fns = [];
      if (view) this.svg.setAttribute('viewBox', view); this.over = make('g', { class: 'over' }, this.svg); this.mode = 'main'; this.end = 0; this.loopAt = Infinity; this.period = 1;
    }
    /* pieces of the figure that a phone places differently; into(k): what is made from here on belongs to piece k */
    split(count, of) {
      const cells = [...this.svg.querySelectorAll(':scope > g[id]')]; this.over.remove(); this.parts = Array.from({ length: count }, () => make('g', {}, this.svg));
      cells.forEach((g) => { const b = g.getBBox(); this.parts[of(b.x + b.width / 2)].appendChild(g); }); this.overs = this.parts.map((g) => make('g', { class: 'over' }, g)); return this.into(0);
    }
    into(k) { this.over = this.overs[k]; return this; }
    raise(ids, below) { [].concat(ids).forEach((id) => { const g = this.n(id).g; if (below) this.over.before(g); else this.over.parentNode.appendChild(g); }); return this; }   // labels that tokens pass under; below: over the other cells only
    aloft(make1) { const o = this.over; if (!this.air) this.air = make('g', { class: 'air' }, this.svg); this.svg.appendChild(this.air); this.over = this.air; make1(); this.over = o; return this; }   // what flies above everything else
    halo(id, width) {                                             // a white edge under a label, so that a line behind it does not cut through the letters
      const x = this.n(id).g.querySelector('.tx'), h = x.cloneNode(true); h.setAttribute('class', 'halo');
      h.querySelectorAll('g[transform]').forEach((g) => { const k = Math.abs(+/scale\((-?[\d.]+)/.exec(g.getAttribute('transform'))[1]); for (const [a, v] of [['fill', '#fff'], ['stroke', '#fff'], ['stroke-width', (width / k).toFixed(0)], ['stroke-linejoin', 'round']]) g.setAttribute(a, v); });
      x.before(h); return this;
    }
    n(id) { if (typeof id !== 'string') return id; let n = this.nodes.get(id); if (!n) { const g = this.svg.getElementById(this.P + id); if (!g) throw new Error('no cell ' + id); this.nodes.set(id, n = new Node(g)); } return n; }
    seg(id, c, t0, dur, v0, v1, e, path) { const n = this.n(id), a = (n[this.mode][c] ??= []); a.push({ t0, t1: t0 + dur, v0, v1, e: e || E.out, path }); a.sort((p, q) => p.t0 - q.t0); if (this.mode === 'main') this.end = Math.max(this.end, t0 + dur); return n; }
    each(ids, t, stagger, fn) { [].concat(ids).forEach((id, i) => fn(id, t + i * (stagger || 0), i)); return this; }
    /* arrivals */
    pop(ids, t, o) { o = o || {}; return this.each(ids, t, o.gap, (id, at) => { this.seg(id, 'op', at, 160, 0, 1, E.lin); this.seg(id, 's', at, o.ms || 420, o.from || .7, 1, E.back); }); }
    fade(ids, t, o) { o = o || {}; return this.each(ids, t, o.gap, (id, at) => { this.seg(id, 'op', at, o.ms || 350, o.a || 0, 1, E.soft); if (o.x) this.seg(id, 'x', at, o.ms || 350, o.x, 0); if (o.y) this.seg(id, 'y', at, o.ms || 350, o.y, 0); }); }
    wake(ids, t, o) { return this.fade(ids, t, Object.assign({ a: .16, ms: 380 }, o)); }           // structure: faint from the first frame, inked when the data reaches it
    type(ids, t, ms) { return this.each(ids, t, 0, (id) => { this.seg(id, 'op', t, 1, 0, 1, E.lin); this.seg(id, 'k', t, ms || 500, 0, 1, E.lin); }); }
    draw(ids, t, ms, o) { o = o || {}; return this.each(ids, t, o.gap, (id, at) => { const n = this.n(id).line(); if (o.meet) n.meet = o.meet; if (o.rev) n.rev = true; this.seg(id, 'p', at, ms, 0, 1, o.e || E.io); }); }
    /* travel */
    from(id, src, t, ms, o) { o = o || {}; const n = this.n(id), s = this.n(src); this.seg(id, 'op', t, 90, 0, 1, E.lin); this.seg(id, 'x', t, ms, s.cx - n.cx, 0, o.e || E.io); this.seg(id, 'y', t, ms, s.cy - n.cy, 0, o.e || E.io); if (o.scale !== false) this.seg(id, 's', t, ms, Math.min(s.w / n.w, s.h / n.h) || 1, 1, o.e || E.io); return this; }
    along(id, pts, t, ms, o) { o = o || {}; const n = this.n(id), path = pts instanceof Line ? pts : new Line(pts); this.seg(id, 'u', t, ms, 0, 1, o.e || E.io, path); if (o.seen) return n; if (o.fade !== false) { this.seg(id, 'op', t, 80, 0, 1, E.lin); if (o.out !== false) this.seg(id, 'op', t + ms - 90, 120, 1, 0, E.lin); } else this.seg(id, 'op', t, 80, 0, 1, E.lin); return n; }
    path(id) { return this.n(id).line().path; }
    /* accents */
    bump(ids, t, a, ms) { return this.each(ids, t, 0, (id) => this.seg(id, 'b', t, ms || 420, 0, a || .06, E.hump)); }
    ping(id, t, color, o) { o = o || {}; const n = this.n(id), pad = o.pad || 0, g = make('g', {}, this.over), r = make('rect', { fill: 'none', stroke: color, 'stroke-width': o.w || 5 }, g), m = this.mode, ms = o.ms || 620, rx = o.rx || 12;
      g.style.visibility = 'hidden'; this.fns.push({ m, t0: t, t1: t + ms, f: (u, on) => { g.style.visibility = on ? '' : 'hidden'; if (!on) return; const e = pad + 11 * E.out(u); r.setAttribute('x', n.x - e); r.setAttribute('y', n.y - e); r.setAttribute('width', n.w + 2 * e); r.setAttribute('height', n.h + 2 * e); r.setAttribute('rx', rx + e * .7); g.style.opacity = (.55 * (1 - u)).toFixed(3); } }); if (m === 'main') this.end = Math.max(this.end, t + ms); return this; }
    fn(t0, ms, f) { this.fns.push({ m: this.mode, t0, t1: t0 + ms, f, hold: true }); if (this.mode === 'main') this.end = Math.max(this.end, t0 + ms); return this; }
    /* elements that are not in the paper's figure while it rests: tokens on their way, copies in flight */
    token(fill, stroke, size) { const s = size || 17, g = make('g', {}, this.over); make('rect', { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * .28, fill, stroke, 'stroke-width': 2 }, g); g.style.visibility = 'hidden'; const n = new Node(g, { op: 0 }); this.extra.push(n); return n; }
    dot(color, r) { const g = make('g', {}, this.over); make('circle', { r: r || 5, fill: color }, g); g.style.visibility = 'hidden'; const n = new Node(g, { op: 0 }); this.extra.push(n); return n; }
    own(g) { this.over.appendChild(g); g.style.visibility = 'hidden'; const n = new Node(g, { op: 0 }); this.extra.push(n); return n; }
    copy(id) { const src = this.n(id), g = src.g.cloneNode(true); g.removeAttribute('id'); g.removeAttribute('transform'); g.style.cssText = 'visibility:hidden'; g.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); this.over.appendChild(g); const n = new Node(g, { op: 0 }); for (const k of ['x', 'y', 'w', 'h', 'cx', 'cy']) n[k] = src[k]; n.ox = src.cx; n.oy = src.cy; n.film = src.film; this.extra.push(n); return n; }
    /* a picture that is a recording: n pictures side by side in one file, seen through the picture's own window; show(id, k) turns to picture k */
    reel(id, src, n, k) { const q = this.n(id), im = q.g.querySelector('image'); q.film = [+im.getAttribute('x'), +im.getAttribute('width')]; im.setAttribute('href', src); im.setAttribute('width', n * q.film[1]); return this.show(q, k || 0); }
    show(id, k) { const q = this.n(id); q.g.querySelector('image').setAttribute('x', (q.film[0] - Math.round(k) * q.film[1]).toFixed(2)); return this; }
    paint(id) { const r = this.n(id).g.querySelector('rect'); return [r.getAttribute('fill'), r.getAttribute('stroke')]; }
    outline(id) { const r = this.n(id).g.querySelector('rect'), a = (k) => +r.getAttribute(k), p = make('path', { class: 'ln', d: `M${a('x')} ${a('y')}L${a('x') + a('width')} ${a('y')}L${a('x') + a('width')} ${a('y') + a('height')}L${a('x')} ${a('y') + a('height')}L${a('x')} ${a('y')}` }); for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray']) if (r.hasAttribute(k)) p.setAttribute(k, r.getAttribute(k)); r.replaceWith(p); return this; }   // a box drawn as one stroke

    loopFrom(period, rest) { this.mode = 'loop'; this.period = period; this.loopAt = this.end + (rest || 1500); return this; }
    seek(t) {
      const loop = t > this.loopAt, tl = loop ? (t - this.loopAt) % this.period : 0; this.t = t;
      this.nodes.forEach((n) => n.apply(t, loop, tl)); this.extra.forEach((n) => n.apply(t, loop, tl));
      for (const f of this.fns) { const T = f.m === 'main' ? t : (loop ? tl : -1), u = (T - f.t0) / (f.t1 - f.t0); if (f.hold) { if (f.m === 'main' || loop) { const c = clamp(u); if (c !== f.u) { f.u = c; f.f(c); } } } else { const on = u >= 0 && u < 1; if (on || f.on) f.f(clamp(u), on); f.on = on; } }
    }
  }

  /* ================= on the page: plays while it is in view; stage buttons, pause, replay ================= */
  /* cfg: markup, prefix, view, build, label (for a screen reader); stages [[name, caption]…] and rest (the caption of the
     finished figure); controls (where Pause and Replay go when there is no stage bar); motion (false: it rests finished until
     the reader asks), at (a fixed time, for a screenshot), phone (a MediaQueryList), rate (how fast the build runs; the loop
     keeps its own pace). It starts when most of it is in view and pauses when most of it is gone. */
  function mount(host, cfg) {
    const stages = cfg.stages || [], btn = '<button type="button" class="tbtn">Pause</button><button type="button" class="tbtn">Replay</button>';
    host.innerHTML = (stages.length ? `<div class="fig-bar">${stages.map((s, i) => `<button type="button" class="st-step" aria-pressed="false" aria-label="${i + 1}. ${s[0]}">${i + 1}<span class="nm"> · ${s[0]}</span><i></i></button>`).join('')}<span class="gap"></span>${btn}</div><p class="st-cap"></p>` : '') + '<div class="fig-view" role="img"></div>';
    if (!stages.length) cfg.controls.innerHTML = btn;
    const view = host.querySelector('.fig-view'), [play, replay] = (stages.length ? host : cfg.controls).querySelectorAll('.tbtn'), steps = [...host.querySelectorAll('.st-step')], fill = steps.map((b) => b.lastElementChild), cap = host.querySelector('.st-cap');
    view.setAttribute('aria-label', cfg.label); const F = new Fig(view, cfg.markup, cfg.prefix, cfg.view); F.svg.setAttribute('aria-hidden', 'true'); cfg.build(F);
    const starts = (F.marks || [0]).concat([F.end]);
    let t = cfg.at != null ? cfg.at : cfg.motion ? 0 : F.end, playing = !!cfg.motion && cfg.at == null, seen = false, hands = false, raf = 0, last = 0, wait = 0, now = -1;

    // a phone sees a part of a wide figure at a time: the part where something happens, until the reader moves it
    const follow = () => {
      if (!F.follow || hands || t > F.end || view.scrollWidth < view.clientWidth + 8) return;
      let k = F.follow.length - 1; while (k > 0 && F.follow[k][0] > t) k--; const u = E.soft(clamp((t - F.follow[k][0]) / 900)), x = mix(F.follow[Math.max(0, k - 1)][1], F.follow[k][1], u);
      view.scrollLeft = (x - F.svg.viewBox.baseVal.x) * F.svg.clientWidth / F.svg.viewBox.baseVal.width - view.clientWidth / 2;
    };
    const paint = () => {
      F.seek(t); follow(); if (!stages.length) return;
      let k = stages.length - 1; while (k > 0 && starts[k] > t) k--; if (t >= F.end) k = stages.length;
      fill.forEach((f, i) => { f.style.transform = `scaleX(${clamp((t - starts[i]) / (starts[i + 1] - starts[i])).toFixed(3)})`; });
      if (k !== now) { now = k; cap.innerHTML = stages[k] ? `<b>${stages[k][0]}.</b> ${stages[k][1]}` : cfg.rest; steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); }
    };
    const tick = (at) => {
      raf = 0; if (!playing || !seen) { last = 0; return; } const dt = Math.min(64, at - (last || at)); last = at; t += dt * (t < F.end ? cfg.rate || 1 : 1);
      if (t <= F.end || (wait += dt) > 30) { wait = 0; paint(); }                          // the quiet loop repaints half as often
      raf = requestAnimationFrame(tick);
    };
    const go = (on) => { playing = on; play.textContent = on ? 'Pause' : 'Play'; if (on && seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
    const from = (at) => { hands = false; t = at; paint(); go(true); };
    play.addEventListener('click', () => { if (!playing && !cfg.motion && t === F.end) from(0); else go(!playing); });
    replay.addEventListener('click', () => from(0));
    steps.forEach((b, i) => b.addEventListener('click', () => from(starts[i])));
    ['pointerdown', 'wheel', 'touchstart'].forEach((e) => view.addEventListener(e, () => { hands = true; }, { passive: true }));
    let begun = false; const share = (e) => e.intersectionRect.height / Math.min(e.boundingClientRect.height || 1, innerHeight);   // of what a screen can show of it
    new IntersectionObserver((es) => { const k = share(es[es.length - 1]); if (k > .6) begun = true; seen = begun && k > .25; go(playing); }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(view);
    const place = () => { if (F.arrange) F.arrange(cfg.phone && cfg.phone.matches); paint(); };
    if (cfg.phone) cfg.phone.addEventListener('change', place);
    go(playing); place(); return F;
  }

  window.FigureMotion = { Fig, Node, Line, E, make, mix, clamp, mount };
})();
