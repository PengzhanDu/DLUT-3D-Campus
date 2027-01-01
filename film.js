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

  // A single video element keeps the audio, volume and keyboard focus intact.
  const screen = el('screen');
  const bar = el('transport');
  const settings = el('settings');
  const options = el('options');
  const qualityButton = el('quality-button');
  const timeline = el('timeline');
  const volume = el('volume');
  const sources = {1080:film.getAttribute('src'), 720:film.dataset.sdSrc};
  let quality = '1080';
  let pendingTime = null;
  let hold = null;
  let idleTimer = 0;

  // Suggest a downgrade only during one uninterrupted 1080p wait. The menu
  // remains available independently of this one-way suggestion.
  const tip = el('quality-tip');
  const lower = el('lower');
  const waitLimit = 3500;
  let blockedSince = null;
  let slowTimer = 0;
  let dismissed = false;
  function hideSuggestion() {
    tip.hidden = true;
    lower.hidden = true;
    screen.classList.remove('suggesting');
  }
  function clearWait() {
    clearTimeout(slowTimer);
    blockedSince = null;
    dismissed = false;
    hideSuggestion();
  }
  function checkWait() {
    clearTimeout(slowTimer);
    if (quality !== '1080' || dismissed) return;
    const failed = !error.hidden;
    if (!failed && (!initiated || film.paused || film.ended || film.readyState >= 3)) return clearWait();
    const now = performance.now();
    if (blockedSince === null) blockedSince = now;
    const remaining = waitLimit - (now - blockedSince);
    if (remaining > 0) {
      slowTimer = setTimeout(checkWait, Math.ceil(remaining));
      return;
    }
    if (failed) {
      lower.hidden = false;
    } else if (settings.hidden) {
      tip.hidden = false;
      screen.classList.add('suggesting');
      reveal();
    }
  }
  for (const event of ['play','waiting','stalled','seeking']) film.addEventListener(event,checkWait);
  for (const event of ['playing','canplay','ended']) film.addEventListener(event,clearWait);
  film.addEventListener('pause', () => {
    if (film.paused && !film.error) clearWait();
  });
  film.addEventListener('timeupdate', () => {
    if (blockedSince !== null && !film.error && film.readyState >= 3 && !film.seeking) clearWait();
  });
  function dismissSuggestion() {
    clearTimeout(slowTimer);
    dismissed = true;
    hideSuggestion();
  }
  el('dismiss-tip').onclick = () => {
    dismissSuggestion();
    focusFilm();
    reveal();
  };
  el('change-stream').onclick = () => {
    changeQuality('720');
    focusFilm();
  };

  function position() {
    return pendingTime ?? (initiated ? film.currentTime : requested);
  }
  function seek(t) {
    clearWait();
    pendingTime = film.readyState ? null : t;
    film.currentTime = t;
    renderTime();
  }
  film.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null) {
      const t = pendingTime;
      if (Math.abs(film.currentTime - t) > .01) film.currentTime = t;
      if (!film.paused || !film.seeking) pendingTime = null;
    }
    renderTime();
  });
  film.addEventListener('seeked', () => {
    // Some mobile engines report the first paused seek complete at time zero.
    // Verify it once before releasing the old frame. A user seek always wins.
    if (pendingTime === null || !film.readyState || film.seeking) return;
    const t = pendingTime;
    pendingTime = null;
    if (film.paused && Math.abs(film.currentTime - t) > .1) film.currentTime = t;
  });
  function releaseFrame() {
    if (hold) hold.remove();
    hold = null;
    screen.classList.remove('buffering');
  }
  function changeQuality(next) {
    if (next === quality) return;
    clearWait();
    const at = position();
    const playing = !film.paused && !film.ended;
    const rate = film.playbackRate;
    // Keep the last good frame visible during a network seek, without fetching the other source in advance.
    if (!hold && film.readyState >= 2 && film.videoWidth && !film.seeking && !film.error) {
      const still = document.createElement('canvas');
      still.className = 'hold-frame';
      still.setAttribute('aria-hidden','true');
      still.width = film.videoWidth;
      still.height = film.videoHeight;
      try {
        still.getContext('2d').drawImage(film,0,0);
        film.after(still);
        hold = still;
      } catch { /* A protected video surface may not support snapshots. */ }
    }
    quality = next;
    el('quality-value').textContent = next + 'p';
    qualityButton.setAttribute('aria-label', '清晰度，当前 ' + next + 'p');
    for (const button of el('quality').querySelectorAll('[data-quality]')) {
      button.setAttribute('aria-pressed', String(button.dataset.quality === next));
    }
    requested = at;
    error.hidden = true;
    pendingTime = at;
    film.preload = 'auto';
    film.src = sources[next];
    film.load();
    film.playbackRate = rate;
    screen.classList.add('buffering');
    // A paused WebKit player can discard seeks issued before loadedmetadata.
    if (playing) play(at);
    else { bar.hidden = false; renderTime(); }
  }
  for (const event of ['loadeddata','seeked','canplay','playing']) {
    film.addEventListener(event, () => {
      if (!film.seeking && film.readyState >= 2 && pendingTime === null) releaseFrame();
    });
  }
  film.addEventListener('waiting', () => {
    if (!film.paused && !film.error) screen.classList.add('buffering');
  });

  function label(button, text) {
    button.setAttribute('aria-label',text);
    button.title = text;
  }
  function formatTime(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
  }
  function renderTime() {
    const t = position();
    const duration = Number.isFinite(film.duration) ? film.duration : 131.64;
    const clock = formatTime(t) + ' / ' + formatTime(duration);
    if (el('clock').textContent !== clock) {
      el('elapsed').textContent = formatTime(t);
      el('duration').textContent = ' / ' + formatTime(duration);
      timeline.setAttribute('aria-valuetext',clock);
    }
    timeline.max = duration;
    timeline.value = t;
    let loaded = t;
    for (let i = 0; i < film.buffered.length; i++) {
      if (film.buffered.start(i) <= t && film.buffered.end(i) > t) loaded = film.buffered.end(i);
    }
    timeline.style.setProperty('--fill', t / duration * 100 + '%');
    timeline.style.setProperty('--loaded', loaded / duration * 100 + '%');
  }
  timeline.addEventListener('input', () => { seek(timeline.valueAsNumber); update(); });
  for (const name of ['timeupdate','progress','seeked','emptied']) film.addEventListener(name,renderTime);
  function renderVolume() {
    const silent = film.muted || !film.volume;
    el('mute').classList.toggle('silent', silent);
    label(el('mute'),silent ? '取消静音' : '静音');
    volume.value = silent ? 0 : Math.round(film.volume * 100);
    volume.style.setProperty('--fill', volume.value + '%');
  }
  el('mute').onclick = () => {
    if (!film.volume) { film.volume = .5; film.muted = false; }
    else film.muted = !film.muted;
  };
  volume.oninput = () => {
    film.volume = volume.valueAsNumber / 100;
    film.muted = false;
  };
  film.addEventListener('volumechange',renderVolume);
  renderVolume();

  function reveal() {
    clearTimeout(idleTimer);
    screen.classList.remove('idle');
    if (film.paused || !settings.hidden || !tip.hidden || bar.hidden) return;
    idleTimer = setTimeout(() => {
      if (!film.paused && settings.hidden && !bar.querySelector(':focus-visible,:active')) {
        screen.classList.add('idle');
      }
    }, 2600);
  }
  function renderState() {
    el('toggle').classList.toggle('running', !film.paused);
    label(el('toggle'), film.paused ? '播放' : '暂停');
    if (film.paused && !hold) screen.classList.remove('buffering');
    reveal();
  }
  for (const event of ['play','playing','pause']) film.addEventListener(event,renderState);
  screen.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') reveal(); });
  bar.addEventListener('focusin',reveal);
  bar.addEventListener('focusout',reveal);
  bar.addEventListener('pointerup',reveal);
  function togglePlay() {
    if (film.paused) play(position());
    else film.pause();
  }
  el('toggle').onclick = togglePlay;
  let touch = false;
  film.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
  film.addEventListener('click', () => {
    if (!settings.hidden) return closeSettings();
    if (touch && !film.paused && tip.hidden) {
      if (screen.classList.contains('idle')) reveal();
      else screen.classList.add('idle');
    } else togglePlay();
  });
  film.addEventListener('dblclick', () => { if (!touch) toggleFullscreen(); });
  el('fullscreen').onclick = toggleFullscreen;
  function renderFullscreen() {
    const full = !!(document.fullscreenElement || film.webkitDisplayingFullscreen || document.body.classList.contains('page-full'));
    el('fullscreen').classList.toggle('expanded',full);
    label(el('fullscreen'),full ? '退出全屏' : '全屏');
    reveal();
  }
  document.addEventListener('fullscreenchange',renderFullscreen);
  film.addEventListener('webkitendfullscreen',renderFullscreen);
  renderFullscreen();
  // Pointer activation should leave Space and arrow keys with the movie.
  for (const button of bar.querySelectorAll('.control-line button:not([aria-controls])')) {
    button.addEventListener('click', e => { if (e.detail) focusFilm(); });
  }
  for (const input of [timeline,volume]) input.addEventListener('pointerup',focusFilm);

  function openPanel(id, focus) {
    const picking = id === 'quality';
    for (const panel of settings.children) panel.hidden = panel.id !== id;
    if (!tip.hidden) dismissSuggestion();
    settings.dataset.view = id;
    settings.setAttribute('aria-label', picking ? '清晰度' : '播放设置');
    settings.hidden = false;
    screen.classList.add('menu-open');
    options.setAttribute('aria-expanded', String(!picking));
    qualityButton.setAttribute('aria-expanded', String(picking));
    settings.scrollTop = 0;
    if (focus) {
      const panel = el(id);
      (panel.querySelector('[aria-pressed=true]') || panel.querySelector('button')).focus();
    }
    reveal();
  }
  function closeSettings() {
    settings.hidden = true;
    screen.classList.remove('menu-open');
    options.setAttribute('aria-expanded','false');
    qualityButton.setAttribute('aria-expanded','false');
    reveal();
  }
  function toggleMenu(button, id, event) {
    if (button.getAttribute('aria-expanded') === 'true') {
      closeSettings();
      if (event.detail) focusFilm();
    } else openPanel(id, !event.detail);
  }
  qualityButton.onclick = e => toggleMenu(qualityButton, 'quality', e);
  options.onclick = e => toggleMenu(options, 'preferences', e);
  document.addEventListener('pointerdown', e => {
    if (settings.hidden || e.target === film || settings.contains(e.target)) return;
    if (!options.contains(e.target) && !qualityButton.contains(e.target)) closeSettings();
  });
  document.addEventListener('focusin', e => {
    if (!settings.hidden && !bar.contains(e.target) && e.target !== film) closeSettings();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!settings.hidden) {
      e.preventDefault();
      const owner = settings.dataset.view === 'quality' ? qualityButton : options;
      closeSettings();
      owner.focus({preventScroll:true});
    } else if (document.body.classList.contains('page-full')) {
      e.preventDefault();
      toggleFullscreen();
    }
  });
  el('quality').addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const buttons = [...el('quality').querySelectorAll('button')];
    buttons[(buttons.indexOf(e.target) + 1) % buttons.length].focus({preventScroll:true});
  });
  for (const rate of [.25,.5,.75,1,1.25,1.5,1.75,2]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.rate = rate;
    button.textContent = rate === 1 ? '正常' : rate + '×';
    el('speed').append(button);
  }
  function renderRate() {
    const rate = film.playbackRate;
    el('speed-value').textContent = rate === 1 ? '正常' : rate + '×';
    for (const button of el('speed').querySelectorAll('[data-rate]')) {
      button.setAttribute('aria-pressed',String(Number(button.dataset.rate) === rate));
    }
  }
  film.addEventListener('ratechange',renderRate);
  renderRate();
  el('pip').hidden = !(document.pictureInPictureEnabled && film.requestPictureInPicture);
  film.addEventListener('enterpictureinpicture', () => { el('pip').firstChild.nodeValue = '退出画中画'; });
  film.addEventListener('leavepictureinpicture', () => { el('pip').firstChild.nodeValue = '画中画'; });
  settings.addEventListener('click', e => {
    const item = e.target.closest('button,a');
    if (!item) return;
    if (item.dataset.panel) return openPanel(item.dataset.panel,!e.detail);
    if (item.classList.contains('back')) return openPanel('preferences',!e.detail);
    closeSettings();
    if (item.dataset.quality) changeQuality(item.dataset.quality);
    if (item.dataset.rate) film.playbackRate = Number(item.dataset.rate);
    if (item.id === 'pip') {
      const change = document.pictureInPictureElement ? document.exitPictureInPicture() : film.requestPictureInPicture();
      change.catch(() => {});
    }
    focusFilm();
  });

  function failed() {
    requested = position();
    releaseFrame();
    closeSettings();
    bar.hidden = true;
    start.hidden = true;
    hideSuggestion();
    error.hidden = false;
    checkWait();
  }
  function play(t) {
    if (!error.hidden) clearWait();
    requested = Math.max(0, Math.min(131.6,t));
    error.hidden = true;
    start.classList.remove('replay');
    start.setAttribute('aria-label','播放《凌工路二号》');
    start.hidden = true;
    bar.hidden = false;
    closeSettings();
    initiated = true;
    if (Math.abs(position() - requested) > .01 || film.ended || !film.readyState) seek(requested);
    const promise = film.play();
    if (promise) promise.catch(reason => {
      if (reason.name === 'AbortError') return;
      if (reason.name === 'NotAllowedError') {
        clearWait();
        start.hidden = false;
        bar.hidden = true;
        releaseFrame();
        initiated = false;
        update(true);
      } else failed();
    });
    update(true);
  }
  function focusFilm() {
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
    closeSettings();
    bar.hidden = true;
    releaseFrame();
    start.hidden = false;
    history.replaceState(null,'',location.pathname);
  });
  lower.onclick = () => { changeQuality('720'); play(requested); focusFilm(); };
  el('retry').onclick = () => { film.load(); play(requested); focusFilm(); };
  start.onclick = () => {
    if (film.ended) allowFollowing();
    play(requested);
    focusFilm();
  };
  async function toggleFullscreen() {
    closeSettings();
    const page = document.body.classList;
    if (page.contains('page-full')) {
      page.remove('page-full');
    } else if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else if (film.webkitDisplayingFullscreen && film.webkitExitFullscreen) {
      film.webkitExitFullscreen();
    } else {
      try {
        if (screen.requestFullscreen && document.fullscreenEnabled !== false) {
          await screen.requestFullscreen();
        } else {
          page.add('page-full');
        }
      } catch {
        page.add('page-full');
      }
    }
    fitViewport();
    renderFullscreen();
    focusFilm();
  }
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const key = e.code === 'Space' ? ' ' : e.key;
    const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
    if (!arrow && key !== ' ' && key !== 'Enter') return;
    const inNavigation = arrow && navigation.contains(e.target);
    if (!inNavigation && e.target !== document.body && e.target !== film) return;
    if (!error.hidden || (!start.hidden && arrow && !inNavigation)) return;
    reveal();
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && (key === ' ' || key === 'Enter')) return;
    if (key === 'Enter' && (start.hidden || document.fullscreenElement || film.webkitDisplayingFullscreen || document.body.classList.contains('page-full'))) {
      toggleFullscreen();
    } else if (!start.hidden && !arrow) {
      start.click();
    } else if (key === ' ') {
      togglePlay();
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
  film.playsInline = true;
  start.hidden = false;
  requested = hashTime();
  window.addEventListener('hashchange', () => { allowFollowing(); play(hashTime()); });
  update(true);
  if (requested || document.referrer.startsWith('https://github.com/')) play(requested);
})();
