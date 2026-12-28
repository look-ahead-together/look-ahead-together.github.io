/* The top of the page: the method on a real recording. Above the clip stand one shared Brain and one policy per robot, as in
   the paper's Figure 1(c). The clip (made by make-look-ahead.py) stops every 0.4 s and shows in blue where the team is 0.4 s later.
   Look ahead together: every robot's view goes up, the Brain lights, its guidance comes down.
   Act locally: each robot's own policy lights and the robots move. All of it is a function of the clip's time. */
(function () {
  'use strict';
  const { Line, E, make, clamp } = window.FigureMotion;
  // seconds of the clip, printed by make-look-ahead.py: [look, act, end]; 'run': the recording goes on without stops; 'end': the episode is over
  const BEATS = [[0.5, 1.9, 2.7], [2.7, 3.65, 4.45], [4.45, 5.35, 6.15], [6.15, 7.05, 7.85], ['run', 7.85], [9.85, 10.95, 11.75], [11.75, 12.7, 13.5], [13.5, 14.4, 14.9], ['end', 14.9]];
  const ROBOTS = [[18, '#9327e5', '#efe4fc'], [44, '#087fff', '#e4f3ff'], [79, '#ff510d', '#fff0df']];   // where each arm stands in the clip (% of its width) and its colours in Figure 1

  const phase = (t) => {
    let b = null; for (const q of BEATS) if (t >= (typeof q[0] === 'string' ? q[1] : q[0])) b = q;
    if (!b || b[0] === 'end') return { say: [0, 0], brain: 0, act: 0, up: -1, down: -1, tag: 0 };
    if (b[0] === 'run') { const v = ((t - b[1]) % .4) / .4; return { say: [.7, .7], brain: 0, act: 0, up: v / .44, down: (v - .5) / .44, tag: 0 }; }     // nothing to stop for: the same loop at its real pace
    if (t >= b[1]) { const w = (t - b[1]) / (b[2] - b[1]); return { say: [0, 1], brain: 0, act: 1, up: -1, down: -1, tag: +(w < .7) }; }
    const u = (t - b[0]) / (b[1] - b[0]); return { say: [1, 0], brain: clamp((u - .2) / .12), act: 0, up: u / .32, down: (u - .66) / .34, tag: +(u > .4) };
  };

  function build(host) {
    host.innerHTML = '<div class="la-top" aria-hidden="true"><svg></svg><span class="la-brain"><svg viewBox="0 0 26 20" width="26" height="20"><path d="M4 4 13 10M4 10h9M4 16l9-6M13 10l9-5M13 10l9 5"/><circle cx="4" cy="4" r="2.6"/><circle cx="4" cy="10" r="2.6"/><circle cx="4" cy="16" r="2.6"/><circle cx="13" cy="10" r="3.4"/><circle cx="22" cy="5" r="2.6"/><circle cx="22" cy="15" r="2.6"/></svg>Shared Brain</span>' +
      ROBOTS.map(([x, c]) => `<span class="la-pol" style="left:${x}%;--c:${c}">Own policy</span>`).join('') + '</div><div class="la-scr"></div>' +
      '<div class="la-ph" aria-hidden="true"><span>Look ahead together</span><span>Act locally</span></div>';
    const top = host.querySelector('.la-top'), svg = top.querySelector('svg'), brain = top.querySelector('.la-brain'), pols = [...top.querySelectorAll('.la-pol')], [look, act] = host.querySelectorAll('.la-ph span'), screen = host.querySelector('.la-scr');
    const wires = ROBOTS.map(() => make('path', { class: 'la-wire' }, svg)), token = ([, c, f]) => make('rect', { x: -6, y: -6, width: 12, height: 12, rx: 3.4, fill: f, stroke: c, 'stroke-width': 2 }, svg), ups = ROBOTS.map(token), downs = ROBOTS.map(() => token([0, '#087fff', '#087fff']));
    let lines = [], last = 0;
    // the outer wires leave the Brain at its sides, the middle one under it
    const place = () => {
      const W = top.clientWidth, H = top.clientHeight, l = brain.offsetLeft - brain.offsetWidth / 2, r = l + brain.offsetWidth, mid = brain.offsetHeight / 2; if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      lines = ROBOTS.map(([x], i) => { const c = W * x / 100, end = pols[i].offsetTop + 2; return new Line(c > l && c < r ? [[c, mid * 2], [c, end]] : [[c < l ? l : r, mid], [c, mid], [c, end]]); });
      wires.forEach((w, i) => w.setAttribute('d', lines[i].cut(0, 1))); paint(last);
    };
    const put = (n, line, u) => { n.style.display = u > 0 && u < 1 && line ? '' : 'none'; if (u > 0 && u < 1 && line) { const p = line.at(E.io(u)); n.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); } };
    const paint = (t) => {
      last = t; const p = phase(t); ups.forEach((n, i) => put(n, lines[i], p.up < 0 ? -1 : 1 - p.up)); downs.forEach((n, i) => put(n, lines[i], p.down));
      brain.style.setProperty('--on', p.brain.toFixed(2)); pols.forEach((n) => n.style.setProperty('--on', p.act)); look.style.setProperty('--on', p.say[0]); act.style.setProperty('--on', p.say[1]); host.dataset.tag = p.tag;
    };
    new ResizeObserver(place).observe(top); place(); return { screen, paint };
  }
  window.LookAhead = { build, BEATS };
})();
