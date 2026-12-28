/* A wall of recordings, one per task. Each goes round by itself: it rests on its last frame, then starts again. One button
   pauses them all, and a click on one opens it large with the browser's own controls. Files are fetched only when the reader
   comes near, and only what is in view plays. With motion off the wall rests on the last frames and Play still plays.
   It shows which tasks there are; two episodes that are to be compared belong in paired-rollouts.js, beside their finding.
   This file knows no paper; it is kept in skills/project-page/templates/rollout-wall.js, its CSS in references/rollout-videos.md. */
(function () {
  'use strict';
  const GROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"/></svg>';

  /* cfg: clips [{ name, sub, src, first, last, label (the clip in words) }…], bar (the element its Pause button goes in),
          hold (ms a finished clip rests), motion (false: rests finished) */
  function mount(host, cfg) {
    const { clips, hold = 1800 } = cfg;
    host.innerHTML = `<div class="wl">${clips.map((c) => `<button type="button" class="wl-one" aria-label="${c.name}, ${c.sub}. ${c.label} Open it large."><span class="wl-scr"><video muted playsinline preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true" poster="${cfg.motion ? c.first : c.last}"></video>${GROW}</span><span class="wl-nm"><b>${c.name}</b> <span>${c.sub}</span></span></button>`).join('')}</div>` +
      '<dialog class="wl-big"><div class="wl-top"><p class="wl-nm"></p><button type="button" class="tbtn">Close</button></div><video controls muted playsinline loop></video></dialog>';
    cfg.bar.innerHTML = '<button type="button" class="tbtn"></button>';
    const tiles = [...host.querySelectorAll('.wl-one')], vids = tiles.map((e) => e.querySelector('video')), big = host.querySelector('dialog'), film = big.querySelector('video'), play = cfg.bar.firstElementChild;
    vids.concat(film).forEach((v) => { v.muted = true; });          // the attribute alone does not mute a video made by innerHTML in every browser
    const seen = new Set(), rest = []; let on = !!cfg.motion, loaded = false;

    const load = () => { if (loaded) return; loaded = true; vids.forEach((v, i) => { v.preload = 'auto'; v.src = clips[i].src; }); };
    const start = (v) => { const p = v.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') go(false); }); };   // a browser that will not start a video by itself: the reader's Play does
    const run = (i) => {
      const v = vids[i]; clearTimeout(rest[i]); if (!on || big.open || !seen.has(i)) { v.pause(); return; }
      load(); if (v.ended) rest[i] = setTimeout(() => start(v), hold); else start(v);                                        // play() on a finished clip begins it again
    };
    const all = () => vids.forEach((v, i) => run(i));
    const go = (yes) => { on = yes; play.textContent = on ? 'Pause' : 'Play'; all(); };
    const open = (i) => {
      const c = clips[i]; big.querySelector('.wl-nm').innerHTML = `<b>${c.name}</b> <span>${c.sub}</span>`; film.setAttribute('aria-label', c.label); film.poster = c.first; film.src = c.src;
      if (!big.open) big.showModal(); all(); film.play().catch(() => {});                                                   // the wall stands still behind it
    };

    tiles.forEach((e, i) => { e.addEventListener('click', () => open(i)); vids[i].addEventListener('ended', () => run(i)); });
    big.querySelector('.tbtn').addEventListener('click', () => big.close());
    big.addEventListener('click', (e) => { if (e.target === big) big.close(); });                                            // beside the clip
    big.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); all(); });
    play.addEventListener('click', () => go(!on));
    new IntersectionObserver((es) => { if (on && es[es.length - 1].isIntersecting) load(); }, { rootMargin: '700px 0px' }).observe(host);
    const io = new IntersectionObserver((es) => es.forEach((e) => { const i = tiles.indexOf(e.target); if (e.isIntersecting) seen.add(i); else seen.delete(i); run(i); }), { threshold: .35 }); tiles.forEach((e) => io.observe(e));
    go(on);
    return { wall: true, vids, big, film, open, go, get t() { return vids.reduce((a, v) => a + v.currentTime, 0); }, get on() { return on; } };
  }

  window.RolloutWall = { mount };
})();
