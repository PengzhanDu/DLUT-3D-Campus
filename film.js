(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const film = el('film');
  const start = document.querySelector('.start');
  const error = document.querySelector('.problem');
  const tabs = [el('chapters-tab'), el('map-tab')];
  const entries = [...document.querySelectorAll('[data-at]')];
  const route = window.flightPath || [];
  const distance = window.flightDistance || [];
  const times = entries.map(link => Number(link.dataset.at));
  const path = pts => 'M' + pts.map(([x,y]) => x + ' ' + y).join('L');
  const nameAt = n => entries[n].querySelector('span').textContent;
  let selected = -1;
  let frameKey = -1;
  let anim = 0;
  let initiated = false;
  let requested = 0;
  function update(force = false) {
    let t = initiated ? film.currentTime : requested;
    let index = 0;
    while (index + 1 < times.length && t + .001 >= times[index + 1]) index++;
    if (index !== selected || force) {
      entries.forEach((a,i) => {
        if (i === index) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      el('here').textContent = nameAt(index);
      selected = index;
    }
    if (el('map').hidden || !route.length) return;
    const n = Math.max(0, Math.min(route.length - 1, Math.round(t * 10)));
    if (n === frameKey && !force) return;
    frameKey = n;
    el('pin').setAttribute('transform', 'translate(' + route[n].join(' ') + ')');
    el('flown').setAttribute('d', path(route.slice(0, n + 1)));
    el('position').textContent = (distance[n] / 1000).toFixed(2) + ' / 7.15 km';
  }
  function tick() {
    cancelAnimationFrame(anim);
    update();
    if (!film.paused && !film.ended && !el('map').hidden) anim = requestAnimationFrame(tick);
  }
  function selectTab(active) {
    tabs.forEach((tab,i) => {
      el(tab.getAttribute('aria-controls')).hidden = active !== i;
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
    });
    update(true);
    tick();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => selectTab(i);
    tab.onkeydown = e => {
      if (['ArrowLeft','ArrowRight','End','Home'].includes(e.key)) {
        e.preventDefault();
        const next = e.key === 'End' ? 1 : e.key === 'Home' ? 0 : 1 - i;
        tabs[next].focus();
        selectTab(next);
      }
    };
  });
  document.querySelector('.jump').onclick = () => { selectTab(0); tabs[0].focus(); };
  if (route.length) {
    const full = path(route);
    el('line').setAttribute('d',full);
    el('line-shadow').setAttribute('d',full);
    for (const t of times) {
      const [x,y] = route[Math.round(t*10)];
      const point = document.createElementNS('http://www.w3.org/2000/svg','circle');
      point.setAttribute('cx',x);
      point.setAttribute('cy',y);
      point.setAttribute('r',24);
      el('stops').appendChild(point);
    }
    const plan = document.querySelector('.plan');
    plan.addEventListener('click', e => {
      const pt = new DOMPoint(e.clientX,e.clientY).matrixTransform(plan.getScreenCTM().inverse());
      let best = Infinity;
      let frame = 0;
      for (let i = 0; i < route.length; i++) {
        const [x,y] = route[i];
        const d = (x-pt.x)**2 + (y-pt.y)**2;
        if (d < best) { best = d; frame = i; }
      }
      if (best < 150**2) go(frame / 10);
    });
  } else {
    tabs[1].hidden = true;
  }
  function failed() {
    start.hidden = true;
    error.hidden = false;
    film.controls = false;
  }
  function play(t) {
    requested = Math.max(0, Math.min(131.6,t));
    error.hidden = true;
    start.hidden = true;
    film.controls = true;
    initiated = true;
    if (Math.abs(film.currentTime - requested) > .01 || film.ended) film.currentTime = requested;
    const promise = film.play();
    if (promise) promise.catch(reason => {
      if (reason.name === 'AbortError') return;
      if (reason.name === 'NotAllowedError') {
        start.hidden = false;
        film.controls = false;
        initiated = false;
        update(true);
      } else failed();
    });
    update(true);
  }
  function go(t) {
    history.replaceState(null,'','#t=' + t);
    play(t);
    const box = el('screen').getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) el('screen').scrollIntoView({block:'start'});
  }
  entries.forEach((link,i) => {
    link.addEventListener('click',e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(times[i]);
    });
  });
  film.addEventListener('error', failed);
  film.addEventListener('timeupdate', () => update());
  film.addEventListener('seeked', () => update(true));
  film.addEventListener('playing',tick);
  film.addEventListener('pause',() => {cancelAnimationFrame(anim); update(true);});
  film.addEventListener('ended',() => {
    requested = 0;
    start.querySelector('.begin').textContent = '重新播放';
    film.controls = false;
    start.hidden = false;
    history.replaceState(null,'',location.pathname);
  });
  el('retry').onclick = () => { film.load(); play(requested); };
  start.onclick = () => play(requested);
  document.addEventListener('keydown',e => {
    if (e.code !== 'Space' || e.repeat || e.altKey || e.metaKey || e.ctrlKey ||
        e.target.closest('button,a,video,input,textarea,[contenteditable]')) return;
    e.preventDefault();
    if (!start.hidden) start.click();
    else if (!film.paused) film.pause();
    else play(film.currentTime);
  });
  function hashTime() {
    const match = location.hash.match(/^#t=(\d+(?:\.\d+)?)$/);
    return match ? Math.min(131.6, Number(match[1])) : 0;
  }
  film.controls = false;
  start.hidden = false;
  requested = hashTime();
  window.addEventListener('hashchange', () => play(hashTime()));
  update(true);
  if (requested || document.referrer.startsWith('https://github.com/')) play(requested);
})();
