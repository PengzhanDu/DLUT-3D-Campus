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
  const list = el('chapters');
  const menu = el('more');
  const nav = menu.closest('nav');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) closeMenu();
  });
  el('actions').addEventListener('click', closeMenu);
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      menu.focus({preventScroll:true});
    }
  });

  // Some in-app browsers report the maximum screen height for 100vh.
  const viewport = window.visualViewport;
  function fitViewport() {
    if (document.fullscreenElement || film.webkitDisplayingFullscreen) return;
    if (viewport && Math.abs(viewport.scale - 1) > .01) return;
    const h = Math.floor((viewport && viewport.height) || innerHeight);
    if (h) document.documentElement.style.setProperty('--page-height', h + 'px');
  }
  window.addEventListener('resize', fitViewport);
  window.addEventListener('pageshow', fitViewport);
  document.addEventListener('fullscreenchange', fitViewport);
  film.addEventListener('webkitendfullscreen', fitViewport);
  if (viewport) viewport.addEventListener('resize', fitViewport);
  fitViewport();

  // Never move the page or the player to show the next chapter.
  // Respect manual list browsing until the viewer explicitly chooses a place.
  let browsing = false;
  let touching = false;
  let lastY = 0;
  list.addEventListener('wheel', () => { browsing = true; }, {passive:true});
  list.addEventListener('touchstart', e => {
    touching = true;
    lastY = e.touches[0].clientY;
  }, {passive:true});
  const chainGuard = !CSS.supports('overscroll-behavior-y', 'contain');
  list.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    browsing = true;
    const y = e.touches[0].clientY;
    const atTop = list.scrollTop <= 0 && y > lastY;
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1 && y < lastY;
    if (chainGuard && e.cancelable && (atTop || atBottom)) e.preventDefault();
    lastY = y;
  }, {passive:!chainGuard});
  for (const evt of ['touchend','touchcancel']) {
    list.addEventListener(evt, () => { touching = false; }, {passive:true});
  }
  function showCurrent(index) {
    if (browsing || touching || list.hidden) return;
    const pane = list.getBoundingClientRect();
    const row = entries[index].getBoundingClientRect();
    if (row.bottom > pane.bottom + 1) list.scrollTop += row.bottom - pane.bottom + 1;
    if (row.top < pane.top - 1) list.scrollTop -= pane.top - row.top + 1;
  }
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
      if (index !== selected) showCurrent(index);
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
    if (!active) showCurrent(selected);
    tick();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => selectTab(i);
    tab.onkeydown = e => {
      if (['ArrowLeft','ArrowRight','End','Home'].includes(e.key)) {
        e.preventDefault();
        const next = e.key === 'End' ? 1 : e.key === 'Home' ? 0 : 1 - i;
        tabs[next].focus({preventScroll:true});
        selectTab(next);
      }
    };
  });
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
    start.classList.remove('replay');
    start.setAttribute('aria-label','播放《凌工路二号》');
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
  // Selecting a stop hands the keyboard back to the movie. Tabbing into
  // the browser's media controls must still allow native button activation.
  let nativeControls = false;
  function focusFilm() {
    nativeControls = false;
    film.focus({preventScroll:true});
  }
  function go(t) {
    browsing = false;
    history.replaceState(null,'','#t=' + t);
    play(t);
    focusFilm();
  }
  entries.forEach((link,i) => {
    // Also expose each stop to Tab in WebKit's controls-only navigation mode.
    link.tabIndex = 0;
    link.addEventListener('click',e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(times[i]);
    });
  });
  film.addEventListener('error', failed);
  film.addEventListener('timeupdate', () => update());
  film.addEventListener('seeked', () => {
    update(true);
    showCurrent(selected);
  });
  film.addEventListener('playing', () => {
    document.body.classList.add('playing');
    tick();
  });
  for (const event of ['pause', 'waiting', 'ended', 'error']) {
    film.addEventListener(event, () => {
      document.body.classList.remove('playing');
      cancelAnimationFrame(anim);
      update(true);
    });
  }
  film.addEventListener('ended',() => {
    requested = 0;
    start.classList.add('replay');
    start.setAttribute('aria-label','重新播放《凌工路二号》');
    film.controls = false;
    start.hidden = false;
    history.replaceState(null,'',location.pathname);
  });
  el('retry').onclick = () => { film.load(); play(requested); focusFilm(); };
  start.onclick = () => {
    if (film.ended) browsing = false;
    play(requested);
    focusFilm();
  };
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen();
      else if (film.requestFullscreen && document.fullscreenEnabled !== false) await film.requestFullscreen();
      else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
    } catch {
      // The host may block fullscreen. Keep inline playback uninterrupted.
    }
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      nativeControls = true;
      return;
    }
    if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.target !== document.body && (e.target !== film || nativeControls)) return;
    const key = e.code === 'Space' ? ' ' : e.key;
    if (![' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return;
    if (!error.hidden || (!start.hidden && key !== ' ' && key !== 'Enter')) return;
    // Capture handled shortcuts before the native video controls act on them.
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && (key === ' ' || key === 'Enter')) return;
    if (key === 'Enter' && (start.hidden || document.fullscreenElement || film.webkitDisplayingFullscreen)) {
      toggleFullscreen();
    } else if (!start.hidden) {
      start.click();
    } else if (key === ' ') {
      if (film.paused) play(film.currentTime);
      else film.pause();
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      browsing = false;
      const end = Number.isFinite(film.duration) ? film.duration : 131.6;
      const next = film.currentTime + (key === 'ArrowLeft' ? -5 : 5);
      film.currentTime = Math.max(0, Math.min(end, next));
      update();
    } else {
      const percent = Math.round(film.volume * 100) + (key === 'ArrowUp' ? 5 : -5);
      film.volume = Math.max(0, Math.min(100, percent)) / 100;
      if (key === 'ArrowUp') film.muted = false;
    }
  }, true);
  function hashTime() {
    const match = location.hash.match(/^#t=(\d+(?:\.\d+)?)$/);
    return match ? Math.min(131.6, Number(match[1])) : 0;
  }
  film.controls = false;
  start.hidden = false;
  requested = hashTime();
  window.addEventListener('hashchange', () => { browsing = false; play(hashTime()); });
  update(true);
  if (requested || document.referrer.startsWith('https://github.com/')) play(requested);
})();
