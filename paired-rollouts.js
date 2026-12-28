/* Recordings of one task on one clock. Two episodes start together at the same speed; the shorter one holds its last frame
   with its verdict until the longer one ends, then both start again. Under each one the events of that episode light up as
   they happen, and a click on an event goes back to just before it. A mark names a thing on the recording: its label stays
   where it is, a line follows the thing, and the label says what happens to it. One recording alone works the same way.
   The longest recording is the clock and the others are put back on it when they drift. Files are fetched only when the
   reader comes near. With motion off the set rests finished (last frames, verdicts, every event lit) and Play still plays.
   This file knows no paper; it is kept in skills/project-page/templates/paired-rollouts.js, its CSS in references/rollout-videos.md. */
(function () {
  'use strict';
  const secs = (v) => v.toFixed(1) + ' s';
  const place = (path, t) => { let k = 1; while (k < path.length - 1 && path[k][0] < t) k++; const a = path[k - 1], b = path[k] || a, u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };

  /* cfg: sides [{ who, sub, say (one sentence, over the recording), ours, src, first, last, dur, ok, end, label,
                   events: [[second, text, colour]…],
                   marks: [{ path: [[second, x, y]…], box: [x, y], says: [[second, text, 'ok' or 'bad']…] }…] (x, y in % of the
                   frame; the label begins at its box in the left half and ends there in the right half) }…],
          rate (1: real time), hold (ms the finished set rests), note (the line beside the clock), motion (false: rests finished),
          clock (false: no clock, no time bar and no seconds; the controls stand under it),
          times (false: the events without their seconds, for a paper that does not give them),
          bare (one clip as a moving picture: only a pause button in its corner), rest (the second a set rests at with motion off,
          its picture in `last`; without it the end), onpaint (called with the time at every step) */
  function mount(host, cfg) {
    const { sides, rate = 1, hold = 2600, note = '', bare = false, clock: timed = true, times = timed } = cfg, span = Math.max(...sides.map((s) => s.dur)), lead = sides.findIndex((s) => s.dur === span);
    const video = (s) => `<video muted playsinline preload="none" disablepictureinpicture tabindex="-1" poster="${cfg.motion ? s.first : s.last}" aria-label="${s.label}"></video>`;
    const mark = (m) => { const [x, y] = m.box, l = x < 50; return `<span class="pr-mk" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x2="${l ? x + 7 : x - 7}" y2="${y}"/></svg><i></i><b style="${l ? 'left' : 'right'}:${l ? x : 100 - x}%;top:${y}%"></b></span>`; };
    const side = (s) => `<div class="pr${s.ours ? ' ours' : ''}" data-ok="${+!!s.ok}"><p class="pr-who"><b>${s.who}</b> ${s.sub}</p>${s.say ? `<p class="pr-say">${s.say}</p>` : ''}<div class="pr-scr">${video(s)}${(s.marks || []).map(mark).join('')}<span class="pr-end">${s.end}${timed ? ' · ' + secs(s.dur) : ''}</span>` +
      (timed ? `<span class="pr-time" aria-hidden="true"><i></i>${(s.events || []).map(([at]) => `<u style="left:${(100 * at / span).toFixed(2)}%"></u>`).join('')}</span>` : '') + '</div>' +
      (s.events ? `<ol class="pr-ev">${s.events.map(([at, text, colour]) => `<li data-at="${at}"><button type="button">${colour ? `<i style="background:${colour}"></i>` : ''}${text}${times ? ` <time>${secs(at)}</time>` : ''}</button></li>`).join('')}</ol>` : '') + '</div>';
    const bar = `<div class="pair-bar">${timed ? '<span class="pair-clock"></span>' : ''}<span class="pair-note">${note}</span><span class="gap"></span><button type="button" class="tbtn"></button><button type="button" class="tbtn">Replay</button></div>`, set = `<div class="pair" data-n="${sides.length}">${sides.map(side).join('')}</div>`;
    host.innerHTML = bare ? `<div class="pr-scr">${video(sides[0])}<button type="button" class="pr-toggle"></button></div>`
      : timed ? bar + set : set + bar;
    const clock = host.querySelector('.pair-clock'), [play, replay] = host.querySelectorAll(bare ? '.pr-toggle' : '.pair-bar .tbtn');
    const els = [...host.querySelectorAll('.pr')], vids = [...host.querySelectorAll('video')], fill = els.map((e) => e.querySelector('.pr-time i')), evs = els.map((e) => [...e.querySelectorAll('.pr-ev li')]), marks = els.map((e) => [...e.querySelectorAll('.pr-mk')]);
    vids.forEach((v) => { v.muted = true; });                       // the attribute alone does not mute a video made by innerHTML in every browser
    const rest = cfg.rest != null ? cfg.rest : span;
    let t = cfg.motion ? 0 : rest, on = !!cfg.motion, seen = false, loaded = false, raf = 0, last = 0, held = 0, shown = '';

    const paint = () => {
      if (clock && secs(t) !== shown) clock.textContent = shown = secs(t);
      els.forEach((e, i) => {
        const s = sides[i], own = Math.min(t, s.dur); if (fill[i]) fill[i].style.transform = `scaleX(${(own / span).toFixed(4)})`; e.classList.toggle('done', t >= s.dur - .06);
        evs[i].forEach((li, k) => li.classList.toggle('on', t >= Math.min(s.events[k][0], s.dur - .06)));
        marks[i].forEach((n, k) => {
          const m = s.marks[k], [x, y] = place(m.path, own), l = n.querySelector('line'), d = n.querySelector('i'), b = n.querySelector('b'); let q = m.says[0]; for (const c of m.says) if (c[0] <= own) q = c;
          l.setAttribute('x1', x.toFixed(2)); l.setAttribute('y1', y.toFixed(2)); d.style.left = x + '%'; d.style.top = y + '%'; if (b.textContent !== q[1]) { b.textContent = q[1]; n.dataset.tone = q[2] || ''; }
        });
      });
      if (cfg.onpaint) cfg.onpaint(t);
    };
    const load = () => { if (loaded) return; loaded = true; vids.forEach((v, i) => { v.preload = 'auto'; v.src = sides[i].src; v.defaultPlaybackRate = v.playbackRate = rate; v.load(); }); };
    const put = (v, s) => { if (v.readyState > 0) v.currentTime = s; else v.addEventListener('loadedmetadata', () => { v.currentTime = s; }, { once: true }); };
    const start = (v) => { const p = v.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') go(false); }); };   // a browser that will not start a video by itself: the reader's Play does
    const seek = (s) => { load(); t = Math.max(0, Math.min(span, s)); held = 0; vids.forEach((v, i) => put(v, Math.min(t, sides[i].dur - .02))); paint(); };
    const tick = (now) => {
      raf = 0; if (!on || !seen) { vids.forEach((v) => v.pause()); last = 0; return; }
      const dt = Math.min(100, now - (last || now)), v = vids[lead]; last = now;
      if (t >= span) { if ((held += dt) > hold) { seek(0); vids.forEach(start); } }
      else {
        if (v.paused && !v.ended) start(v); if (v.readyState > 1 && !v.seeking) t = v.ended || v.currentTime >= span - .04 ? span : v.currentTime;
        vids.forEach((w, i) => { if (i === lead || t >= sides[i].dur - .08) return; if (!w.seeking && Math.abs(w.currentTime - t) > .1 * rate + .05) put(w, t); if (w.paused) start(w); });
      }
      paint(); raf = requestAnimationFrame(tick);
    };
    const go = (yes) => {
      on = yes; if (bare) { play.dataset.on = +on; play.setAttribute('aria-label', on ? 'Pause' : 'Play'); } else play.textContent = on ? 'Pause' : 'Play';
      if (!on) vids.forEach((v) => v.pause()); else if (seen) { load(); if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
    };
    const from = (s) => { seek(s); go(true); };
    play.addEventListener('click', () => { if (on) go(false); else if (t >= span || (!loaded && t === rest)) from(0); else { if (!loaded) seek(t); go(true); } });
    if (replay) replay.addEventListener('click', () => from(0));
    evs.forEach((list, i) => list.forEach((li, k) => li.firstElementChild.addEventListener('click', () => from(sides[i].events[k][0] - 1.2 * rate))));
    new IntersectionObserver((es) => { if (on && es[es.length - 1].isIntersecting) load(); }, { rootMargin: '700px 0px' }).observe(host);
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(on); }, { threshold: .35 }).observe(host);
    paint(); go(on);
    return { seek, go, from, vids, span, get t() { return t; }, get on() { return on; } };
  }

  window.PairedRollouts = { mount };
})();
