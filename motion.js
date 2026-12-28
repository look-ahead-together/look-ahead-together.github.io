/* When each element of the paper's Figures 1 and 2 moves. The elements are in figures.js (converted from teaser.drawio and
   method.drawio, ids kept), the verbs in figure-motion.js; times are ms.
   Where a finished figure differs from the paper's: a white edge under two labels that a line crosses (halo); on a phone
   its panels stand under one another (arrange); and Figure 2's camera views are one demonstration of Take Photo, each
   robot's own camera now and 8 steps (0.4 s) later (make-views.py). The paper draws the future ones from other cameras. */
(function () {
  'use strict';
  const { E, Node, make, mix } = window.FigureMotion;

  /* ================= Figure 1: three ways to control a robot team, on one clock ================= */
  function teaser(F) {
    const INK = [['#e4f3ff', '#087fff'], ['#fff0df', '#ff510d'], ['#efe4fc', '#9327e5']], K = 'J8SvlxsRRA2HeVBFirkO-', W = 'jaSXCHCJWPVqjdi45Dfz-', GREY = '#7890a8', BLUE = '#087fff';
    const tok = (i) => F.token(INK[i][0], INK[i][1], 20);
    F.split(2, (x) => (x < 1180.5 ? 0 : 1)); F.divider = F.n('12'); F.halo('134', 7);   // (a) and (b) are one piece, (c) the other: a phone puts (c) under them
    // every setting starts from the same three camera views
    [[['29', '30', '31'], ['33', '34', '35'], ['37', '38', '39']], [['41', '42', '43'], ['45', '46', '47'], ['49', '50', '51']], [['53', '54', '55'], ['57', '58', '59'], ['61', '62', '63']]]
      .forEach((panel) => panel.forEach(([img, frame, tag], i) => { F.pop([img, frame], 80 + 130 * i, { from: .86 }); F.pop(tag, 240 + 130 * i); }));

    // (a) each robot on its own: three separate lines, each at its own pace
    const a = [['67', '66', '68', '69'], ['72', '71', '73', '74'], ['77', '76', '78', '79']], late = [0, 420, 210];
    a.forEach(([w1, box, w2, act], i) => { const t = 900 + late[i]; F.draw(w1, t, 520); F.along(tok(i), F.path(w1), t, 520); F.wake(box, t + 460); F.ping(box, t + 500, GREY); F.draw(w2, t + 860, 380); F.pop(act, t + 1200); });
    // (b) every view into one policy, one output for all
    F.draw('80', 900, 420, { meet: .5 + .0065 }); F.draw('82', 900, 760);
    const jx = 876.5, lane = 23, into = [[[682.5, 299], [682.5, 341], [jx - lane, 341], [jx - lane, 415]], [[jx, 299], [jx, 415]], [[1067, 299], [1067, 341], [jx + lane, 341], [jx + lane, 415]]];   // three views, side by side into one box
    into.forEach((p, i) => F.along(tok(i), p, 900, 760)); F.wake('81', 1600); F.ping('81', 1650, GREY, { rx: 14 }); F.draw('83', 2150, 420); F.type('84', 2520, 420);
    // (c) every view into the shared Brain, which looks ahead and then guides each robot's own policy
    F.into(1);
    F.draw('86', 900, 420, { meet: .283 }); F.draw('87', 900, 220); F.draw('88', 1220, 320);
    const up = [1319.5, 1546.5, 1772].map((x, i) => [[x, 298], [x, 324], [1430 + lane * (i - 1), 324], [1430 + lane * (i - 1), 364]]);
    up.forEach((p, i) => F.along(tok(i), p, 900, 680)); F.wake(['85', '89'], 1520); F.ping('85', 1570, BLUE, { rx: 16 });
    ['94', '96', '97', '98', '95', '90', '91', '92', '93', '99'].forEach((id, i) => F.draw(id, 1720 + 40 * i, 260)); ['100', '101', '102'].forEach((id) => F.draw(id, 2140, 360));
    F.pop(['103', '104', '105'], 2100, { gap: 110 }); F.pop(['107', '108'], 2560, { gap: 130, from: .2 });
    const cloud = F.n(K + '151'); cloud.ox = 1690; cloud.oy = 420; F.pop(K + '151', 2800, { from: .2, ms: 520 }); F.fade(K + '152', 3060); F.fade('109', 3180, { ms: 500, y: 8 }); F.bump([K + '151'], 3500, .035, 700);
    const down = [W + '143', W + '159', W + '158'], cPol = [['112', '113'], ['118', '119'], ['124', '125']], cAct = [['115', '116'], ['121', '122'], ['127', '128']];
    down.forEach((id, i) => { F.draw(id, 3950, 460); F.along(tok(i), F.path(id), 3950, 460); F.wake(cPol[i], 4340); F.ping(cPol[i][0], 4380, INK[i][1], { rx: 14 }); F.fade(['114', '120', '126'][i], 4560); F.draw(cAct[i][0], 5000, 380); F.pop(cAct[i][1], 5320); });
    F.draw('132', 4700, 260); F.n('133').rev = true; F.draw('133', 4700, 260); F.type('134', 4700, 420);
    // what each one gives and costs
    F.fade(['20', '137'], 2750, { y: 12 }); F.pop(K + '142', 2950, { from: .3 }); F.fade(['21', '138'], 3300, { y: 12 }); F.pop(K + '141', 3500, { from: .3 }); F.fade(['22', '141'], 5650, { y: 12 }); F.pop(K + '143', 5850, { from: .3 });
    F.end = 6500;

    F.loopFrom(5200, 900).into(0);
    a.forEach(([w1, box, w2, act], i) => [0, 2600].forEach((r) => { const t = r + 60 + [0, 1100, 520][i]; F.along(tok(i), F.path(w1), t, 700); F.bump(box, t + 660, .035); F.ping(box, t + 660, GREY); F.along(tok(i), F.path(w2), t + 1000, 480); F.bump(act, t + 1440, .14); }));
    const g3 = make('g', {}); INK.forEach((c, i) => make('rect', { x: -31 + 21 * i, y: -10, width: 20, height: 20, rx: 5.6, fill: c[0], stroke: c[1], 'stroke-width': 2 }, g3)); const trio = F.own(g3); trio.cx = trio.cy = 0;   // three actions, glued together
    [0, 2600].forEach((r) => { into.forEach((p, i) => F.along(tok(i), p, r + 60, 900)); F.bump('81', r + 920, .02); F.ping('81', r + 920, GREY, { rx: 14 }); F.along(trio, F.path('83'), r + 1400, 560); F.bump('84', r + 1920, .07); });
    F.into(1); up.forEach((p, i) => F.along(tok(i), p, 60, 900)); F.bump(['85', '89'], 920, .012); F.ping('85', 920, BLUE, { rx: 16 }); ['103', '104', '105'].forEach((id, i) => F.bump(id, 980 + 110 * i, .35)); F.bump('107', 1330, .4); F.bump('108', 1450, .3); F.bump([K + '151'], 1600, .04, 800); F.bump('109', 1600, .05, 800);
    down.forEach((id, i) => { F.along(tok(i), F.path(id), 2500, 560); F.bump(cPol[i], 3040, .03); F.ping(cPol[i][0], 3040, INK[i][1], { rx: 14 }); F.along(tok(i), F.path(cAct[i][0]), 3420, 420); F.bump(cAct[i][1], 3800, .14); });
    F.arrange = (phone) => { const k = 1166 / 700; F.svg.setAttribute('viewBox', phone ? `0 0 1166 ${Math.round(816 + 792 * k)}` : '0 0 1906 792'); F.divider.g.style.display = phone ? 'none' : ''; if (phone) F.parts[1].setAttribute('transform', `translate(${(-1202 * k).toFixed(1)} 816)scale(${k.toFixed(4)})`); else F.parts[1].removeAttribute('transform'); };
  }

  /* ================= Figure 2: the Brain learns to look ahead, is frozen, and guides each robot's own Expert ================= */
  function method(F) {
    const V = (n) => 'v-' + String(n).padStart(4, '0'), D = (n) => 'edge-' + String(n).padStart(4, '0');
    F.split(3, (x) => (x < 960 ? 0 : x > 1015 ? 1 : 2));             // (a) training, (b) the robots, and what stands between them: a phone puts (b) under (a)
    const X = 'XSTO20O-uELIhFgDqUIW-', U = 'uEJ0t-WKavB2ljkN4Hpt-', W = 'Vwvm9jHDAOIJhRBp2U3A-', Q = 'FRcUJwMCBpnxkpx5h7d1-', Z = 'ZYF3FHgF_q3Fkdg1wdjg-', H = '4DI7vHeMYyRHU23NDEPy-';
    const INK = '#263445', RED = '#c9333c', ICE = '#6fbdf0', GREEN = '#6fa86a', BLUE = '#6c94cf', span = (a, n) => Array.from({ length: n }, (_, k) => V(a + k));
    const pad = (n) => String(n).padStart(4, '0');
    // the figure numbers its cells per robot with a fixed step
    const R = [0, 1, 2].map((i) => ({
      view: X + [3, 1, 2][i], tag: [V(15 + 3 * i), V(16 + 3 * i)], qLab: V(55 + 3 * i), q: [V(56 + 3 * i), V(57 + 3 * i)], qIn: D(109 + i),
      h: [0, 1, 2, 3].map((k) => [V(77 + 9 * i + 2 * k), V(78 + 9 * i + 2 * k)]), out: D(165 + 7 * i), gLab: V(160 + 7 * i), g: span(161 + 7 * i, 4), dots: Z + (2 + i),
      pIn: D(188 + 9 * i), proj: [V(181 + 9 * i), [V(182), W + 6, W + 4][i], W + [3, 7, 5][i]], pFire: U + [10, 9, 8][i], pOut: D(212 + 6 * i), fLab: V(208 + 6 * i), f: span(209 + 6 * i, 3),
      fut: X + [10, 9, 8][i], futTag: [V(39 + 3 * i), V(40 + 3 * i)], tIn: D(134 + i), feat: span(137 + 7 * i, 6), tOut: D(143 + 7 * i), tLab: V(226 + 6 * i), t: span(227 + 6 * i, 3), tWire: D(230 + 6 * i), upP: D(245 + i), upT: D(248 + i),
      view2: X + [13, 14, 15][i], tag2: [V(260 + 3 * i), V(261 + 3 * i)], bIn: D(299 + i), bOut: D(310 + 75 * i), GLab: V(305 + 75 * i), G: span(306 + 75 * i, 4), gWire: D(354 + 75 * i),
      loc: [V(312 + 75 * i), V(313 + 75 * i), V(314 + 75 * i)], locIn: ['instruction-icon-' + pad(315 + 75 * i), X + (17 + i), 'robot-icon-' + pad(323 + 75 * i)], locGrip: Q + [8, 10, 11][i], locOut: D(355 + 75 * i),
      ex: [V(343 + 75 * i), [V(344), H + 5, H + 3][i], H + [2, 6, 4][i]], exFire: Q + (2 + i), ad: [V(350 + 75 * i), V(351 + 75 * i)], dit: [V(352 + 75 * i), V(353 + 75 * i)], aOut: D(356 + 75 * i), aLab: V(357 + 75 * i), arm: 'robot-icon-' + pad(358 + 75 * i), grip: Q + (5 + i), b: 359 + 75 * i,
    }));
    R.forEach((r) => { r.ink = F.paint(r.q[0]); });
    const FILM = 32;                                                // a strip runs from now (0) to 0.4 s later (32)
    R.forEach((r, i) => { const src = `media/view-r${i + 1}.jpg`; [r.view, r.view2, r.locIn[1]].forEach((id) => F.reel(id, src, FILM + 1)); F.reel(r.fut, src, FILM + 1, FILM); });
    const each = (fn) => R.forEach(fn), mid = (id) => { const n = F.n(id); return [n.cx, n.cy]; };
    const token = (i, s) => F.token(R[i].ink[0], R[i].ink[1], s || 15), note = () => F.token('#ffffff', INK, 15);
    const fires = [U + 6, U + 7]; const marks = [];

    /* the arms: three links on three joints, as drawn; an action swings them and they come back to the paper's pose */
    const arms = R.map((r, i) => {
      const c = (k) => mid(V(r.b + k)), J = [c(8), c(10), c(12)], el = (id) => { const g = F.n(id).g; let w = g.querySelector(':scope > .turn'); if (!w) { w = make('g', { class: 'turn' }); while (g.firstChild) w.appendChild(g.firstChild); g.appendChild(w); } return w; };
      const sets = [[D(r.b), D(r.b + 1), V(r.b + 10), V(r.b + 11)], [D(r.b + 2), D(r.b + 3), V(r.b + 12), V(r.b + 13)], [D(r.b + 4), D(r.b + 5), V(r.b + 14), V(r.b + 15), r.grip]].map((s) => s.map(el));
      return (a) => { let m = ''; sets.forEach((s, k) => { m += `rotate(${(a[k]).toFixed(2)} ${J[k][0].toFixed(1)} ${J[k][1].toFixed(1)})`; const v = a.some((x) => Math.abs(x) > .01) ? m : ''; s.forEach((e) => (v ? e.setAttribute('transform', v) : e.removeAttribute('transform'))); }); };
    });
    const act = (i, u) => { const e = Math.sin(Math.PI * u), w = Math.sin(2 * Math.PI * u); arms[i]([-14 * e, 23 * e + 7 * w, -20 * e + 13 * w]); };
    R.forEach((r) => { const a = F.n(r.arm), g = F.n(r.grip); g.ox = a.ox; g.oy = a.oy; const l = F.n(r.locIn[2]), h = F.n(r.locGrip); h.ox = l.ox; h.oy = l.oy; });

    /* labels stay on top of what passes them */
    F.into(1).raise([].concat(...R.map((r) => [r.GLab, r.ex[1], r.ex[2], r.ad[1]]))).into(0).raise(V(66), true).halo(V(254), 7);
    /* guidance on its way to the adapters: along the wire, smaller as it enters the Expert */
    const guide = (at, ms) => each((r) => { const p = F.path(r.gWire).p, e = p[p.length - 1], ad = F.n(r.ad[0]); r.G.forEach((id, k) => { const c = F.copy(id), m = mid(id), t = at + 80 * k; F.along(c, [m, [m[0], p[0][1] + 3], [p[1][0], p[0][1] + 3], e, [e[0], ad.cy]], t, ms); F.seg(c, 's', t, ms * .25, 1, .72, E.soft); F.seg(c, 's', t + ms * .6, ms * .3, .72, .5, E.soft); }); });

    /* ---- 1. look ahead together: every view and the instruction into one Brain ---- */
    marks.push(0);
    F.wake([V(12), V(13), U + 4], 60);
    each((r, i) => { F.pop(r.view, 200 + 130 * i, { from: .86 }); F.pop(r.tag, 330 + 130 * i); });
    F.pop('instruction-icon-0023', 620); F.fade([V(30), U + 5], 680); F.type(V(31), 780, 620);
    F.wake([V(48), V(49)], 1150); each((r, i) => { F.fade(r.qLab, 1250 + 110 * i); F.pop(r.q, 1290 + 110 * i, { gap: 60 }); }); F.pop(U + 6, 1600);
    F.draw(D(107), 1500, 400); [0, 1, 2].forEach((i) => F.along(token(i), F.path(D(107)), 1560 + 130 * i, 460)); F.along(note(), F.path(D(107)), 1950, 460);
    F.wake([V(65), V(66), V(72), V(73), V(75)], 1850); F.ping(V(65), 1950, BLUE, { rx: 16 }); F.pop(U + 7, 2050);
    each((r) => F.draw(r.qIn, 1950, 220));
    // the queries sink through the Brain, block by block, and their states are kept at four depths
    const ROW = 400, r0 = 2100; F.draw(D(74), r0 + 80, ROW * 4 - 120, { e: E.lin });
    for (let k = 0; k < 4; k++) { const at = r0 + ROW * k; each((r) => r.h[k].forEach((id, j) => F.from(id, k ? r.h[k - 1][j] : r.q[j], at, 330))); F.fade(V(103 + k), at + 230); }
    // the four depths, one after the other, become this robot's guidance
    const g0 = r0 + ROW * 4 + 40;
    each((r) => { F.draw(r.out, g0, 380); F.fade(r.gLab, g0 + 120); r.g.forEach((id, k) => { const p = F.path(r.out).p, a = mid(r.h[k][0]), b = mid(r.h[k][1]); F.along(id, [[(a[0] + b[0]) / 2, a[1]], ...p, mid(id)], g0 + 60 + 120 * k, 760, { fade: false }); }); F.fade(r.dots, g0 + 1080); });
    const p0 = g0 + 1180;
    each((r) => { F.draw(r.pIn, p0, 200); F.wake(r.proj, p0 + 120); F.pop(r.pFire, p0 + 260); F.ping(r.proj[0], p0 + 260, '#d9a06a', { rx: 6 }); F.draw(r.pOut, p0 + 480, 220); F.fade(r.fLab, p0 + 600); r.f.forEach((id, k) => { F.seg(id, 'op', p0 + 640 + 70 * k, 200, 0, .3, E.lin); F.seg(id, 'y', p0 + 640 + 70 * k, 420, -40, 0, E.out); }); });

    /* ---- 2. match the future: the same cameras H steps later, through a frozen 3D teacher, set the target ---- */
    const t2 = p0 + 1350; marks.push(t2);
    F.outline(V(33)); F.draw(V(33), t2, 900); F.pop([V(34), V(35)], t2 + 160); F.wake([V(36), V(37), U + 11], t2 + 200);
    // the three views cross over together and time runs with them: they leave as they are now and arrive as they are 0.4 s later, the very pictures that stay there
    const go = t2 + 820, GO = 2000, there = go + GO, over = (a, b, dy) => Array.from({ length: 25 }, (_, k) => [mix(a[0], b[0], k / 24), mix(a[1], b[1], k / 24) + dy - 30 * Math.sin(Math.PI * k / 24)]);
    each((r, i) => { const c = F.copy(r.view); F.along(c, over(mid(r.view), mid(r.fut), 0), go, GO, { e: E.soft, out: false }); F.seg(c, 's', go, GO, 1, F.n(r.fut).w / c.w, E.soft); F.bump(c, go, .1, GO); F.fn(go, GO, (u) => F.show(c, FILM * E.soft(u))); F.seg(c, 'op', there + 40, 160, 1, 0, E.soft); F.seg(r.fut, 'op', there - 20, 20, 0, 1, E.lin); F.pop(r.futTag, there + 60 + 60 * i); });
    { const g = make('g', {}); make('rect', { x: -36, y: -13, width: 72, height: 26, rx: 7, fill: '#087fff' }, g); const say = make('text', { x: 0, y: 6.5, 'text-anchor': 'middle', fill: '#fff', style: 'font: 700 18px var(--font-display, sans-serif)' }, g), clock = F.own(g), a = mid(R[1].view), b = mid(R[1].fut); clock.cx = clock.cy = clock.ox = clock.oy = 0;
      F.along(clock, over(a, b, -25), go, GO, { e: E.soft, seen: true }); F.seg(clock, 'op', t2 + 420, 160, 0, 1, E.lin); F.seg(clock, 's', t2 + 420, 380, .6, 1, E.back); F.fn(go, GO, (u) => { const s = Math.round(4 * E.soft(u)) / 10; say.textContent = s ? `+${s.toFixed(1)} s` : 'now'; }); F.seg(clock, 'op', there + 1500, 400, 1, 0, E.soft); }
    const t2b = there + 380;
    each((r) => F.draw(r.tIn, t2b, 180)); F.wake([V(112), V(113), V(114)], t2b + 80); F.pop('vcbLPhpJNIIqPQYP6rtW-1', t2b + 160, { from: .8, ms: 600 }); F.pop(U + 12, t2b + 460); F.ping(V(112), t2b + 180, '#7d8794', { rx: 8 });
    each((r) => { F.draw(r.tOut, t2b + 720, 180); F.pop(r.feat, t2b + 820, { gap: 36 }); }); F.fade(V(158), t2b + 920);
    const t2c = t2b + 1300;
    each((r) => { F.draw(r.tWire, t2c, 460); r.t.forEach((id, k) => { const a = mid(r.feat[3 + k]), x = F.n(r.tWire).line().path.p[0][0]; F.along(id, [a, [x + 23 * (k - 1), 560], [x + 23 * (k - 1), 640], mid(id)], t2c + 40 + 50 * k, 640, { fade: false }); }); F.fade(r.tLab, t2c + 520); });
    // the loss pulls the prediction toward the target; only the parts with a flame move
    const t2d = t2c + 1000, reach = 460; F.pop(V(251), t2d, { from: .4 }); F.n(D(243)).rev = true; F.draw([D(243), D(244)], t2d + 160, reach, { e: E.lin }); F.type(V(252), t2d + 300, 600);
    each((r, i) => { const L = F.path(D(243)).p, xr = F.path(r.upP).p[0][0]; F.draw(r.upP, t2d + 160 + reach * (L[1][0] - xr) / (L[1][0] - L[0][0]) * .92, 200); const M = F.path(D(244)).p, xt = F.path(r.upT).p[0][0]; F.draw(r.upT, t2d + 160 + reach * (xt - M[0][0]) / (M[1][0] - M[0][0]) * .92, 200); });
    const pull = (at, from, to) => { F.bump(V(251), at, .12); each((r) => { const u = F.path(r.upP).p; F.along(F.dot(RED, 5), [[545, 753], [u[0][0], 753], u[1]], at + 60, 480, { e: E.io }); if (to) r.f.forEach((id) => F.seg(id, 'op', at + 480, 220, from, to, E.lin)); F.bump(r.f, at + 480, .16); F.bump(r.pFire, at + 640, .3); }); F.bump(U + 7, at + 760, .3); F.bump(U + 6, at + 880, .3); };
    const t2e = t2d + 860; pull(t2e, .3, .5); pull(t2e + 560, .5, .75); pull(t2e + 1120, .75, 1);
    each((r) => { [r.f, r.t].forEach((set) => F.bump(set, t2e + 1760, .16)); });

    /* ---- 3. freeze and guide: the trained Brain moves over, frozen, and works from the current views alone ---- */
    const t3 = t2e + 2250; marks.push(t3);
    const arrow = F.n(Q + 12); arrow.ox = arrow.x; F.seg(Q + 12, 'op', t3, 200, 0, 1, E.lin); F.seg(Q + 12, 'sx', t3, 420, .2, 1); F.type(V(254), t3 + 80, 420);
    const A = F.n(V(65)), B = F.n(V(277)), FLY = 1000, f0 = t3 + 160;
    F.low = { x: 0, y: 0, k: 1 }; const land = ([x, y]) => [F.low.x + x * F.low.k, F.low.y + y * F.low.k];   // where a point of (b) is on this screen (F.arrange)
    F.aloft(() => {                                                // the box itself changes shape on the way; its title and its flame go with it
      const box = F.copy(V(277)), br = box.g.querySelector('rect'), name = F.copy(V(278)), fire = F.copy(U + 7), set = (k, v) => br.setAttribute(k, v.toFixed(1));
      const arc = (a, b, e) => [mix(a[0], b[0], e), mix(a[1], b[1], e) - (F.low.k === 1 ? 34 : 0) * Math.sin(Math.PI * e)];
      const carry = (n, a, b, e) => { const p = arc(mid(a), land(mid(b)), e); n.g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})scale(${mix(1, F.low.k, e).toFixed(3)})translate(${-n.cx} ${-n.cy})`); };
      F.fn(f0, FLY, (u) => { const e = E.io(u), p = arc([A.x, A.y], land([B.x, B.y]), e); set('x', p[0]); set('y', p[1]); set('width', mix(A.w, B.w * F.low.k, e)); set('height', mix(A.h, B.h * F.low.k, e)); carry(name, V(66), V(278), e); carry(fire, U + 7, U + 19, e); });
      [box, name, fire].forEach((n) => F.seg(n, 'op', f0, 1, 0, 1, E.lin)); [box, name].forEach((n) => F.seg(n, 'op', f0 + FLY + 20, 1, 1, 0, E.lin)); F.seg(fire, 'op', f0 + FLY, 260, 1, 0, E.lin);
    });
    const train = new Node(F.parts[0]); F.extra.push(train); F.seg(train, 'op', f0 + 500, 700, 1, .3, E.soft); F.into(1);   // from here on the training half steps back
    F.seg(V(277), 'op', f0 + FLY, 1, 0, 1, E.lin); F.seg(V(278), 'op', f0 + FLY, 1, 0, 1, E.lin);
    F.pop(U + 19, f0 + FLY + 120, { from: .3, ms: 520 }); F.seg(U + 19, 'r', f0 + FLY + 120, 620, -120, 0); F.type(V(298), f0 + FLY + 240, 300); F.ping(V(277), f0 + FLY + 80, ICE, { rx: 8, w: 8, ms: 900 });
    const t3b = f0 + FLY + 520;
    F.wake([V(257), V(258)], t3b); each((r, i) => { F.pop(r.view2, t3b + 100 + 90 * i, { from: .86 }); F.pop(r.tag2, t3b + 180 + 90 * i); }); F.pop('instruction-icon-0268', t3b + 400); F.fade([V(275), W + 9], t3b + 450);
    F.draw([D(299), D(300), D(301), D(302)], t3b + 640, 180); F.ping(V(277), t3b + 860, BLUE, { rx: 8 });
    const t3c = t3b + 1080; each((r) => { F.draw(r.bOut, t3c, 200); F.fade(r.GLab, t3c + 100); r.G.forEach((id, k) => { F.seg(id, 'op', t3c + 140 + 60 * k, 140, 0, 1, E.lin); F.seg(id, 'y', t3c + 140 + 60 * k, 380, -46, 0, E.back); }); });

    /* ---- 4. act locally: each Expert starts as a pretrained single-robot policy and listens through adapters ---- */
    const t4 = t3c + 820; marks.push(t4);
    each((r, i) => { F.wake(r.ex, t4 + 90 * i); F.wake(r.dit, t4 + 60 + 90 * i); }); F.draw(D(528), t4 + 80, 520); F.type(V(529), t4 + 160, 620);
    const t4b = t4 + 820; each((r, i) => { const at = t4b + 90 * i; F.fade(r.ad, at, { ms: 320, y: -10 }); F.pop(r.exFire, at + 160); F.wake(r.loc, at + 200); F.pop(r.locIn, at + 300, { gap: 70 }); F.pop(r.locGrip, at + 440); F.draw(r.locOut, at + 560, 180); });
    const t4c = t4b + 720; guide(t4c + 40, 860); each((r) => { F.draw(r.gWire, t4c, 420); F.ping(r.ad[0], t4c + 900, GREEN, { rx: 6 }); F.ping(r.dit[0], t4c + 1180, '#8f99a6', { rx: 6 }); F.draw(r.aOut, t4c + 1400, 180); F.pop(r.aLab, t4c + 1520); F.pop([r.arm, r.grip], t4c + 1520); });
    const move = (at, ms) => arms.forEach((_, i) => F.fn(at + 60 * i, ms, (u) => act(i, u)));
    move(t4c + 1900, 1300); F.pop(V(530), t4c + 2500, { from: .4 }); F.draw(D(531), t4c + 2620, 380); each((r) => F.bump(r.exFire, t4c + 2980, .3));

    /* ---- 5. inside the adapter: cross-attention to the guidance, added through a layer that starts at zero ---- */
    const t5 = t4c + 3300; marks.push(t5);
    F.draw(D(577), t5, 520); { const n = F.n(V(576)), r = n.g.querySelector('rect'); F.seg(V(576), 'op', t5 + 440, 120, 0, 1, E.lin); F.fn(t5 + 440, 480, (u) => { const e = E.out(u); r.setAttribute('width', mix(40, n.w, e)); }); }
    F.fade([V(578), V(579)], t5 + 560, { x: -14 }); F.fade(V(580), t5 + 760);
    const t5b = t5 + 900; F.fade([V(581), V(590)], t5b); [0, 1, 2, 3].forEach((k) => F.pop([V(582 + 2 * k), V(583 + 2 * k)], t5b + 60 + 90 * k)); F.fade([W + 1, V(604)], t5b + 360);
    const t5c = t5b + 700, cross = [V(591), V(592)], zero = [V(593), V(594)], plus = [V(595), V(596)], g = R[0].ink;
    F.draw(D(598), t5c, 340); F.fade(V(599), t5c + 80); F.along(F.token(g[0], g[1], 15), F.path(D(598)), t5c, 420); F.draw(D(605), t5c, 340); F.fade(V(606), t5c + 160); F.along(note(), F.path(D(605)), t5c, 420);
    [...cross, ...zero].forEach((id) => F.seg(id, 'op', t5 + 760, 300, 0, .16, E.soft)); F.wake(cross, t5c + 320); F.ping(V(591), t5c + 380, GREEN, { rx: 6 }); F.draw(D(600), t5c + 700, 200); F.wake(zero, t5c + 840); F.ping(V(593), t5c + 880, '#7d8794', { rx: 6 });
    F.draw(D(607), t5c + 700, 800); F.along(note(), F.path(D(607)), t5c + 700, 820); F.draw(D(601), t5c + 1240, 180); F.pop(plus, t5c + 1420); F.draw(D(602), t5c + 1680, 220); F.pop(V(597), t5c + 1860, { from: .5 });
    F.end = t5c + 2900; F.marks = marks; F.seg(train, 'op', F.end - 700, 700, .3, 1, E.soft);   // finished: the paper's figure again

    // a phone: (b) under (a), and "Train, then freeze" points down from the one to the other
    const wrap = (id) => { const w = make('g', {}, F.parts[2]); w.appendChild(F.n(id).g); return w; }, down = wrap(Q + 12), said = wrap(V(254)), rule = F.n(D(1)).g, dn = mid(Q + 12), sd = mid(V(254));
    F.arrange = (phone) => {
      const w = 898, k = w / 870, top = 896, x = 66 + w / 2 - 34, y = 852, place = (g, m) => (phone ? g.setAttribute('transform', m) : g.removeAttribute('transform'));
      F.low = phone ? { x: 66 - 1014 * k, y: top, k } : { x: 0, y: 0, k: 1 }; F.svg.setAttribute('viewBox', phone ? `66 0 ${w} ${Math.round(top + 828 * k)}` : '66 0 1816 828');
      place(F.parts[1], `translate(${F.low.x.toFixed(1)} ${top})scale(${k.toFixed(4)})`); place(down, `translate(${x} ${y})rotate(90)translate(${-dn[0]} ${-dn[1]})`); place(said, `translate(${(x + 66 - sd[0]).toFixed(1)} ${(y - sd[1]).toFixed(1)})`); rule.style.display = phone ? 'none' : '';
    };

    /* ---- after the build: one training pass on the left, then one control step on the right ---- */
    F.loopFrom(9800, 1800).into(0);
    [0, 1, 2].forEach((i) => F.along(token(i), F.path(D(107)), 100 + 130 * i, 520)); each((r) => F.bump(r.q, 200, .2)); F.ping(V(65), 700, BLUE, { rx: 16 });
    for (let k = 0; k < 4; k++) each((r) => F.bump(r.h[k], 720 + 260 * k, .22, 360));
    each((r, i) => { [0, 1, 2, 3].forEach((k) => F.along(token(i, 13), F.path(r.out), 1700 + 110 * k, 560)); F.bump(r.g, 2360, .16); F.bump(r.proj, 2640, .04); F.bump(r.f, 2960, .18); F.along(token(i, 13), F.path(r.tWire), 2100, 760); F.bump(r.t, 2960, .18); }); pull(3200);
    const b0 = 4900; F.into(1); [0, 1, 2].forEach((i) => F.along(token(i, 13), F.path(R[i].bIn), b0, 300)); F.along(F.token('#ffffff', INK, 13), F.path(D(302)), b0, 300); F.ping(V(277), b0 + 300, BLUE, { rx: 8 }); F.bump(U + 19, b0 + 300, .2);
    each((r) => { F.bump(r.G, b0 + 620, .2); F.ping(r.ad[0], b0 + 1780, GREEN, { rx: 6 }); F.ping(r.dit[0], b0 + 2080, '#8f99a6', { rx: 6 }); });
    guide(b0 + 860, 940); const c0 = b0 + 1800; F.along(F.token(g[0], g[1], 15), F.path(D(598)), c0, 460); F.along(note(), F.path(D(605)), c0, 460); F.bump(cross, c0 + 420, .05); F.along(F.token(g[0], g[1], 13), F.path(D(600)), c0 + 720, 320); F.along(note(), F.path(D(607)), c0 + 520, 900); F.bump(zero, c0 + 1000, .05); F.along(F.token(g[0], g[1], 11), F.path(D(601)), c0 + 1180, 260); F.bump(plus, c0 + 1420, .2); F.along(note(), F.path(D(602)), c0 + 1560, 340); F.bump(V(597), c0 + 1880, .16);
    move(b0 + 2500, 1500);
  }

  window.PaperMotion = { teaser, method };
})();
