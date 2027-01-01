(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const film = el('film');
  const start = document.querySelector('.start');
  const error = document.querySelector('.problem');
  const tabs = [el('chapters-tab'), el('map-tab')];
  const entries = [...document.querySelectorAll('[data-at]')];
  let route = [];
  let distance = [];
  let loadingRoute = false;
  const times = entries.map(link => Number(link.dataset.at));
  const path = pts => 'M' + pts.map(([x,y]) => x + ' ' + y).join('L');
  const nameAt = n => entries[n].querySelector('span').textContent;
  const list = el('chapters');
  const navigation = list.closest('aside');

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

  // Only scroll the list. Track our own writes so momentum and scrollbar
  // drags interrupt the animation, but the animation never interrupts itself.
  let selected = -1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let followFrame = 0;
  let followTarget = 0;
  let lastTop = list.scrollTop;
  let resumeTimer = 0;
  let dragging = false;
  let touching = false;
  let lastY = 0;
  function stopFollowing() {
    cancelAnimationFrame(followFrame);
    followFrame = 0;
  }
  function allowFollowing() {
    clearTimeout(resumeTimer);
    resumeTimer = 0;
  }
  function browseList() {
    stopFollowing();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      resumeTimer = 0;
      if (!film.paused && !film.ended) showCurrent(selected);
    }, 4000);
  }
  list.addEventListener('scroll', () => {
    if (list.hidden || Math.abs(list.scrollTop - lastTop) < .5) return;
    lastTop = list.scrollTop;
    browseList();
  }, {passive:true});
  list.addEventListener('wheel', browseList, {passive:true});
  list.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    dragging = true;
    browseList();
  });
  for (const evt of ['pointerup','pointercancel','blur']) {
    window.addEventListener(evt, () => {
      if (!dragging) return;
      dragging = false;
      browseList();
    });
  }
  list.addEventListener('touchstart', e => {
    browseList();
    touching = true;
    lastY = e.touches[0].clientY;
  }, {passive:true});
  const chainGuard = !CSS.supports('overscroll-behavior-y', 'contain');
  list.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    const atTop = list.scrollTop <= 0 && y > lastY;
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1 && y < lastY;
    if (chainGuard && e.cancelable && (atTop || atBottom)) e.preventDefault();
    lastY = y;
  }, {passive:!chainGuard});
  for (const evt of ['touchend','touchcancel']) {
    list.addEventListener(evt, e => {
      touching = e.touches.length > 0;
      browseList();
    }, {passive:true});
  }
  function showCurrent(index, instant = false) {
    if (index < 0 || resumeTimer || touching || dragging || list.hidden || !list.clientHeight) return;
    const pane = list.getBoundingClientRect();
    const row = entries[index].getBoundingClientRect();
    const from = list.scrollTop;
    const centered = from + (row.top + row.bottom - pane.top - pane.bottom) / 2;
    const to = Math.max(0, Math.min(list.scrollHeight - list.clientHeight, centered));
    if (!instant && followFrame && Math.abs(to - followTarget) < 1) return;
    stopFollowing();
    lastTop = from;
    if (Math.abs(to - from) < .75) return;
    function place(top) {
      list.scrollTop = top;
      lastTop = list.scrollTop;
    }
    if (instant || reducedMotion.matches) return place(to);
    followTarget = to;
    const startTime = performance.now();
    function step(now) {
      if (list.hidden) return stopFollowing();
      if (Math.abs(list.scrollTop - lastTop) >= .5) return browseList();
      const t = Math.min(1, Math.max(0, (now - startTime) / 300));
      place(from + (to - from) * (1 - (1 - t) ** 3));
      followFrame = t < 1 ? requestAnimationFrame(step) : 0;
    }
    followFrame = requestAnimationFrame(step);
  }
  if (window.ResizeObserver) {
    new ResizeObserver(() => showCurrent(selected, true)).observe(list);
  }
  let frameKey = -1;
  let anim = 0;
  let initiated = false;
  let requested = 0;
  function update(force = false) {
    const t = position();
    let index = 0;
    while (index + 1 < times.length && t + .001 >= times[index + 1]) index++;
    if (index !== selected || force) {
      entries.forEach((a,i) => {
        if (i === index) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      el('here').textContent = nameAt(index);
      if (index !== selected) showCurrent(index, selected < 0);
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
    if (active) loadMap();
    tabs.forEach((tab,i) => {
      el(tab.getAttribute('aria-controls')).hidden = active !== i;
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
    });
    update(true);
    if (active) stopFollowing();
    else showCurrent(selected, true);
    tick();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => {
      selectTab(i);
      tab.focus({preventScroll:true});
    };
    tab.onkeydown = e => {
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const next = e.key === 'End' ? 1 : 0;
        tabs[next].focus({preventScroll:true});
        selectTab(next);
      }
    };
  });
  // Start both map requests only when someone approaches or opens the map.
  const baseMap = document.querySelector('.plan image');
  baseMap.addEventListener('error', () => baseMap.removeAttribute('href'));
  function loadMap() {
    if (!baseMap.hasAttribute('href')) baseMap.setAttribute('href', baseMap.dataset.src);
    if (route.length || loadingRoute) return;
    loadingRoute = true;
    const script = document.createElement('script');
    script.src = 'route.js';
    script.onerror = () => {
      loadingRoute = false;
      script.remove();
    };
    script.onload = () => {
      loadingRoute = false;
      if (!window.flightPath || !window.flightDistance) return;
      route = window.flightPath;
      distance = window.flightDistance;
      drawRoute();
      if (!el('map').hidden) update(true);
    };
    document.head.appendChild(script);
  }
  tabs[1].addEventListener('pointerenter', loadMap);
  tabs[1].addEventListener('focus', loadMap);

  function drawRoute() {
    el('pin').removeAttribute('visibility');
    el('position').hidden = false;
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
  }

  // The poster and this probe share a single request. Keep the original PNG
  // for link previews and for browsers that cannot decode the WebP.
  const cover = new Image();
  cover.onerror = () => { film.poster = 'linggong-road.png'; };
  cover.src = film.poster;

  // Keep idle visits media-free. Warm the native player only on intent.
  function primeVideo() {
    if (initiated || film.preload !== 'none') return;
    if (navigator.connection && navigator.connection.saveData) return;
    film.preload = 'metadata';
  }
  start.querySelector('.play').addEventListener('pointerenter', primeVideo);
  start.addEventListener('focus', primeVideo);
  start.addEventListener('pointerdown', primeVideo);

  // One media element, no secondary request until the viewer chooses it.
  const hd = film.getAttribute('src');
  const tip = el('quality-tip');
  const reason = el('quality-reason');
  const change = el('change-stream');
  const alternate = el('alternate');
  let low = false;
  let pendingTime = null;
  let waitingSince = null;
  let lastStall = -Infinity;
  let rebuffering = false;
  let quietUntil = 0;
  let waitTimer = 0;
  let hideTimer = 0;

  function position() {
    return pendingTime ?? (initiated ? film.currentTime : requested);
  }
  function seek(t) {
    pendingTime = film.readyState ? null : t;
    film.currentTime = t;
  }
  film.addEventListener('loadedmetadata', () => {
    if (pendingTime === null) return;
    if (Math.abs(film.currentTime - pendingTime) > .01) film.currentTime = pendingTime;
    if (!film.paused || !film.seeking) pendingTime = null;
  });
  film.addEventListener('seeked', () => {
    // WebKit can finish the first paused seek at zero after a source change.
    if (pendingTime === null || !film.readyState || film.seeking) return;
    const t = pendingTime;
    pendingTime = null;
    if (film.paused && Math.abs(film.currentTime - t) > .1) film.currentTime = t;
  });

  // Native fullscreen puts the video in the top layer. Use a manual popover
  // there when supported, keeping the inline layout and native controls intact.
  function placeTip() {
    if (!tip.showPopover) return;
    if (document.fullscreenElement === film && !tip.hidden) {
      tip.setAttribute('popover','manual');
      if (!tip.matches(':popover-open')) tip.showPopover();
    } else {
      if (tip.matches(':popover-open')) tip.hidePopover();
      tip.removeAttribute('popover');
    }
  }
  document.addEventListener('fullscreenchange', placeTip);
  // In video-only fullscreen Chromium paints the popover but can deliver its
  // clicks to the video. Handle just the two visible hit targets in that case.
  film.addEventListener('click', e => {
    if (document.fullscreenElement !== film || tip.hidden || !tip.hasAttribute('popover')) return;
    for (const button of tip.querySelectorAll('button')) {
      const r = button.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom) continue;
      e.preventDefault();
      e.stopPropagation();
      button.click();
      return;
    }
  }, true);
  function hideTip() {
    clearTimeout(hideTimer);
    tip.hidden = true;
    placeTip();
  }
  function showTip(message) {
    if (!initiated || !error.hidden || film.ended || !start.hidden) return;
    clearTimeout(hideTimer);
    reason.textContent = message;
    tip.hidden = false;
    placeTip();
  }
  function stopWaiting() {
    clearTimeout(waitTimer);
    waitingSince = null;
  }
  function watchBuffer() {
    if (low || film.paused || film.ended || film.error || waitingSince !== null) return;
    if (film.readyState >= 3 && !film.seeking) return;
    // Count only interruptions to continuous playback as repeated stalls.
    // A slow startup or chapter jump still gets the 2.5 s loading prompt.
    rebuffering = !film.seeking && film.played.length > 0;
    waitingSince = performance.now();
    waitTimer = setTimeout(() => {
      if (!low && !film.paused && film.readyState < 3 && performance.now() >= quietUntil) {
        showTip('加载较慢');
      }
    }, 2500);
  }
  for (const event of ['play','waiting','stalled']) film.addEventListener(event,watchBuffer);
  film.addEventListener('seeking', () => {
    watchBuffer();
    rebuffering = false;
  });
  film.addEventListener('playing', () => {
    const now = performance.now();
    if (rebuffering && !low && !film.paused && waitingSince !== null && now - waitingSince >= 700) {
      if (now - lastStall < 20000 && now >= quietUntil && tip.hidden) showTip('播放卡顿');
      lastStall = now;
    }
    stopWaiting();
    if (!tip.hidden && reason.textContent) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!tip.matches(':focus-within')) hideTip();
      }, 6000);
    }
  });
  film.addEventListener('pause', () => {
    stopWaiting();
    if (film.paused && !film.error) showTip('');
  });
  film.addEventListener('play', () => { if (!reason.textContent) hideTip(); });
  film.addEventListener('ended', () => { stopWaiting(); hideTip(); });
  el('dismiss-tip').onclick = () => {
    quietUntil = performance.now() + 45000;
    hideTip();
    focusFilm();
  };

  function switchSource() {
    const retrying = !error.hidden;
    const at = retrying ? requested : position();
    const resume = retrying || !film.paused;
    const rate = film.playbackRate;
    hideTip();
    stopWaiting();
    lastStall = -Infinity;
    quietUntil = 0;
    low = !low;
    change.textContent = alternate.textContent = low ? '切回 1080p' : '切换到 720p';
    requested = at;
    pendingTime = at;
    error.hidden = true;
    film.controls = true;
    film.preload = 'auto';
    film.src = low ? film.dataset.sdSrc : hd;
    film.load();
    film.playbackRate = rate;
    // Keep play() inside the click gesture. A paused change waits for metadata.
    if (resume) play(at);
    else { showTip(''); update(true); }
    focusFilm();
  }
  change.onclick = alternate.onclick = switchSource;

  function failed() {
    requested = position();
    stopWaiting();
    hideTip();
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
    if (Math.abs(position() - requested) > .01 || film.ended || !film.readyState) seek(requested);
    const promise = film.play();
    if (promise) promise.catch(reason => {
      if (reason.name === 'AbortError') return;
      if (reason.name === 'NotAllowedError') {
        stopWaiting();
        hideTip();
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
    allowFollowing();
    history.replaceState(null,'','#t=' + t);
    play(t);
    focusFilm();
    showCurrent(selected);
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
    showCurrent(selected);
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
    if (film.ended) allowFollowing();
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
    const key = e.code === 'Space' ? ' ' : e.key;
    const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
    if (!arrow && key !== ' ' && key !== 'Enter') return;
    const inNavigation = arrow && navigation.contains(e.target);
    if (!inNavigation && e.target !== document.body && (e.target !== film || nativeControls)) return;
    if (!error.hidden || (!start.hidden && arrow && !inNavigation)) return;
    // Capture handled shortcuts before the native video controls act on them.
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && (key === ' ' || key === 'Enter')) return;
    if (key === 'Enter' && (start.hidden || document.fullscreenElement || film.webkitDisplayingFullscreen)) {
      toggleFullscreen();
    } else if (!start.hidden && !arrow) {
      start.click();
    } else if (key === ' ') {
      if (film.paused) play(position());
      else film.pause();
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const end = Number.isFinite(film.duration) ? film.duration : 131.6;
      const next = (start.hidden ? position() : requested) + (key === 'ArrowLeft' ? -5 : 5);
      const target = Math.max(0, Math.min(end, next));
      if (!start.hidden) requested = target;
      seek(target);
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
  window.addEventListener('hashchange', () => { allowFollowing(); play(hashTime()); });
  update(true);
  if (requested || document.referrer.startsWith('https://github.com/')) play(requested);
})();
