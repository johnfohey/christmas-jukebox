/* Christmas Jukebox
   One YT.Player object, created once. Every control calls that same object. */
(function () {
  'use strict';

  var ALBUMS = window.ALBUMS || [];
  var YT_STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  var MAX_API_TRIES = 3;

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    gift: $('gift'), inside: $('inside'), status: $('status'),
    nowTitle: $('nowTitle'), nowArtist: $('nowArtist'),
    timeCur: $('timeCur'), timeDur: $('timeDur'), progress: $('progress'), fill: $('progressFill'),
    prev: $('btnPrev'), play: $('btnPlay'), pause: $('btnPause'), next: $('btnNext'),
    albumRow: $('albumRow'), albumTitle: $('albumTitle'), albumArtist: $('albumArtist'), songList: $('songList'),
    vinyl: $('vinyl'), disc: $('disc'), label: $('vinylLabel'), arm: $('tonearm'), led: $('powerLed'),
    tapHint: $('tapHint'), failBox: $('failBox'), retry: $('btnRetry')
  };

  // ---------- state ----------
  var player = null;          // THE one YT.Player
  var playerReady = false;    // true only after onReady fired
  var apiTries = 0, apiTimer = null, readyTimer = null;
  var selected = 0;           // album shown in the list
  var loadedAlbum = -1;       // album whose playlist is in the player
  var current = -1;           // index of current song in loadedAlbum
  var ytState = YT_STATE.UNSTARTED;
  var startWatch = null, endedWatch = null;
  var dragging = false;
  var adNoticeShown = false;

  // expose a small read-only view for testing
  window.jukebox = {
    get ready() { return playerReady; },
    get state() { return ytState; },
    get album() { return loadedAlbum; },
    get selected() { return selected; },
    get index() { return current; },
    get spinning() { return el.disc.classList.contains('spinning'); },
    get armOn() { return el.arm.classList.contains('on'); },
    player: function () { return player; }
  };

  // ---------- helpers ----------
  function fmt(t) {
    t = Math.max(0, Math.floor(t || 0));
    var m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function thumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
  function trackArtist(album, t) { return t.artist || album.artist; }
  function setStatus(txt) { el.status.textContent = txt; }

  // ---------- build the album row and song list ----------
  function buildAlbums() {
    ALBUMS.forEach(function (a, i) {
      var b = document.createElement('button');
      b.className = 'album';
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', i === selected ? 'true' : 'false');
      b.setAttribute('aria-label', a.title + ' by ' + a.artist);
      var c = document.createElement('span');
      c.className = 'cover' + (a.coverWide ? ' wide' : '');
      var img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.src = thumb(a.cover);
      c.appendChild(img);
      var n = document.createElement('span');
      n.className = 'album-name';
      n.textContent = a.title;
      b.appendChild(c);
      b.appendChild(n);
      b.addEventListener('click', function () { selectAlbum(i); });
      el.albumRow.appendChild(b);
    });
  }

  function renderSongs() {
    var a = ALBUMS[selected];
    el.albumTitle.textContent = a.title;
    el.albumArtist.textContent = a.artist + ' · ' + a.tracks.length + ' songs';
    el.songList.innerHTML = '';
    a.tracks.forEach(function (t, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'song';
      b.disabled = !playerReady;
      b.dataset.index = i;
      b.innerHTML =
        '<span class="song-num"></span><span class="song-text"><span class="song-title"></span>' +
        '<span class="song-artist"></span></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      b.querySelector('.song-num').textContent = i + 1;
      b.querySelector('.song-title').textContent = t.title;
      var art = trackArtist(a, t);
      var artEl = b.querySelector('.song-artist');
      if (art !== a.artist) artEl.textContent = art; else artEl.remove();
      b.addEventListener('click', function () { playSong(selected, i); });
      li.appendChild(b);
      el.songList.appendChild(li);
    });
    markCurrent();
  }

  function markCurrent() {
    var btns = el.songList.querySelectorAll('.song');
    var isPlaying = ytState === YT_STATE.PLAYING;
    for (var i = 0; i < btns.length; i++) {
      var on = selected === loadedAlbum && i === current;
      btns[i].classList.toggle('current', on);
      btns[i].classList.toggle('playing', on && isPlaying);
      if (on) btns[i].setAttribute('aria-current', 'true'); else btns[i].removeAttribute('aria-current');
    }
  }

  // ---------- turntable visuals ----------
  function putRecord(albumIdx, animate) {
    var a = ALBUMS[albumIdx];
    var swap = function () {
      el.label.innerHTML = '';
      el.label.className = 'vinyl-label' + (a.coverWide ? ' wide' : '');
      el.label.style.setProperty('--lbl', a.label || '#c8102e');
      var img = document.createElement('img');
      img.alt = '';
      img.src = thumb(a.cover);
      el.label.appendChild(img);
      el.vinyl.classList.remove('off');
    };
    if (!animate) { swap(); return; }
    el.vinyl.classList.add('off');
    setTimeout(swap, 450);
  }

  function setVisuals() {
    var playing = ytState === YT_STATE.PLAYING;
    var armOver = playing || ytState === YT_STATE.BUFFERING;
    el.disc.classList.toggle('spinning', playing);       // spins ONLY while PLAYING
    el.arm.classList.toggle('on', armOver);
    el.led.classList.toggle('on', playing);
    markCurrent();
  }

  function updateNow() {
    if (loadedAlbum < 0 || current < 0) {
      el.nowTitle.textContent = 'Pick a song';
      el.nowArtist.innerHTML = '&nbsp;';
      return;
    }
    var a = ALBUMS[loadedAlbum], t = a.tracks[current];
    el.nowTitle.textContent = t.title;
    el.nowArtist.textContent = trackArtist(a, t) + ' — ' + a.title;
  }

  function setControlsEnabled(on) {
    [el.prev, el.play, el.pause, el.next].forEach(function (b) { b.disabled = !on; });
    var btns = el.songList.querySelectorAll('.song');
    for (var i = 0; i < btns.length; i++) btns[i].disabled = !on;
    el.progress.tabIndex = on ? 0 : -1;
  }

  // ---------- actions (all on the ONE player) ----------
  function playSong(albumIdx, i) {
    if (!playerReady) return;
    var a = ALBUMS[albumIdx];
    if (i < 0 || i >= a.tracks.length) return;
    el.tapHint.hidden = true;
    if (loadedAlbum === albumIdx) {
      player.playVideoAt(i);
    } else {
      player.loadPlaylist(a.tracks.map(function (t) { return t.id; }), i, 0);
      loadedAlbum = albumIdx;
    }
    current = i;
    player.unMute();
    if (player.getVolume && player.getVolume() < 20) player.setVolume(100);
    updateNow();
    markCurrent();
    watchStart();
  }

  // If the player does not start within a few seconds, nudge it once,
  // then ask for one tap on the video (some phones require it).
  function watchStart() {
    clearTimeout(startWatch);
    var nudged = false;
    var check = function () {
      if (ytState === YT_STATE.PLAYING || ytState === YT_STATE.BUFFERING) return;
      // An ad is playing when the state is "unstarted" but time moves: just wait.
      var adRunning = ytState === YT_STATE.UNSTARTED && (player.getCurrentTime() || 0) > 0;
      if (adRunning) { startWatch = setTimeout(check, 3000); return; }
      if (!nudged) {
        nudged = true;
        try { player.playVideo(); } catch (e) {}
        startWatch = setTimeout(check, 4000);
      } else {
        el.tapHint.hidden = false;
      }
    };
    startWatch = setTimeout(check, 3000);
  }

  function doPlay() {
    if (!playerReady) return;
    if (loadedAlbum === selected && current >= 0 && ytState !== YT_STATE.ENDED) {
      player.playVideo();          // resume the song that is loaded
      watchStart();
    } else {
      playSong(selected, 0);       // nothing of this album loaded yet: start its first song
    }
  }

  function doPause() {
    if (!playerReady) return;
    player.pauseVideo();
  }

  function doNext() {
    if (!playerReady) return;
    if (loadedAlbum < 0) { playSong(selected, 0); return; }
    var n = ALBUMS[loadedAlbum].tracks.length;
    if (current < n - 1) playSong(loadedAlbum, current + 1);
  }

  function doPrev() {
    if (!playerReady) return;
    if (loadedAlbum < 0) { playSong(selected, 0); return; }
    var t = songTime();
    if (t > 3 || current === 0) { player.seekTo(0, true); if (ytState !== YT_STATE.PLAYING) player.playVideo(); }
    else playSong(loadedAlbum, current - 1);
  }

  function selectAlbum(i) {
    if (i === selected) return;
    var wasLoadedPlaying = loadedAlbum >= 0 && loadedAlbum !== i &&
      (ytState === YT_STATE.PLAYING || ytState === YT_STATE.BUFFERING);
    selected = i;
    var kids = el.albumRow.children;
    for (var k = 0; k < kids.length; k++) kids[k].setAttribute('aria-selected', k === i ? 'true' : 'false');
    kids[i].scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    // Changing the record stops the one that is playing.
    if (wasLoadedPlaying && playerReady) player.pauseVideo();
    putRecord(i, true);
    renderSongs();
  }

  // ---------- progress ----------
  function tick() {
    if (playerReady && loadedAlbum >= 0 && !dragging && player.getCurrentTime) {
      // While YouTube plays an ad the state is "unstarted" and the time is the ad's time.
      syncCurrent();
      var inAd = ytState === YT_STATE.UNSTARTED && (player.getCurrentTime() || 0) > 0;
      if (inAd && !adNoticeShown) { adNoticeShown = true; setStatus('YouTube ad — tap Skip in the video when it appears'); }
      var cur = inAd ? 0 : (player.getCurrentTime() || 0), dur = player.getDuration() || 0;
      el.timeCur.textContent = fmt(cur);
      el.timeDur.textContent = fmt(dur);
      var pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
      el.fill.style.width = pct + '%';
      el.progress.setAttribute('aria-valuenow', Math.round(pct));
    }
  }
  setInterval(tick, 250);

  function seekFromEvent(ev) {
    if (!playerReady || loadedAlbum < 0) return;
    var r = el.progress.getBoundingClientRect();
    var x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
    var f = Math.max(0, Math.min(1, x / r.width));
    var dur = player.getDuration() || 0;
    if (dur > 0) {
      el.fill.style.width = (f * 100) + '%';
      player.seekTo(f * dur, true);
    }
  }
  el.progress.addEventListener('pointerdown', function (e) { dragging = true; seekFromEvent(e); });
  window.addEventListener('pointerup', function () { dragging = false; });
  el.progress.addEventListener('keydown', function (e) {
    if (!playerReady || loadedAlbum < 0) return;
    var t = player.getCurrentTime() || 0;
    if (e.key === 'ArrowRight') player.seekTo(t + 5, true);
    if (e.key === 'ArrowLeft') player.seekTo(Math.max(0, t - 5), true);
  });

  // ---------- YouTube events ----------
  function onReady() {
    clearTimeout(readyTimer);
    playerReady = true;
    el.failBox.hidden = true;
    setControlsEnabled(true);
    setStatus('Ready — tap a song');
    setVisuals();
  }

  // Find the current song by its video ID. (During a YouTube ad the playlist index is not reliable.)
  function syncCurrent() {
    if (loadedAlbum < 0 || !player.getVideoData) return;
    var vid = player.getVideoData().video_id || '';
    var tracks = ALBUMS[loadedAlbum].tracks;
    for (var k = 0; k < tracks.length; k++) {
      if (tracks[k].id === vid) {
        if (k !== current) { current = k; updateNow(); markCurrent(); }
        return;
      }
    }
  }

  function songTime() {
    // the song's own time; 0 while an ad plays
    return (ytState === YT_STATE.PLAYING || ytState === YT_STATE.PAUSED || ytState === YT_STATE.BUFFERING)
      ? (player.getCurrentTime() || 0) : 0;
  }

  function onStateChange(e) {
    ytState = e.data;
    syncCurrent();
    clearTimeout(endedWatch);
    switch (ytState) {
      case YT_STATE.PLAYING:
        el.tapHint.hidden = true;
        clearTimeout(startWatch);
        setStatus('Now playing');
        break;
      case YT_STATE.PAUSED:
        setStatus('Paused');
        break;
      case YT_STATE.BUFFERING:
        setStatus('Dropping the needle…');
        break;
      case YT_STATE.ENDED:
        // YouTube moves to the next song of the playlist by itself.
        // If it has not done so shortly, move on ourselves.
        var endedAt = current;
        endedWatch = setTimeout(function () {
          if (ytState !== YT_STATE.ENDED || current !== endedAt) return;
          var n = loadedAlbum >= 0 ? ALBUMS[loadedAlbum].tracks.length : 0;
          if (endedAt < n - 1) playSong(loadedAlbum, endedAt + 1);
          else setStatus('That was the last song — pick another album');
        }, 1200);
        break;
      case YT_STATE.UNSTARTED:
        adNoticeShown = false;
        if (loadedAlbum >= 0) setStatus('Starting… YouTube may play a short ad first');
        break;
      default:
        break;
    }
    setVisuals();
  }

  function onError(e) {
    // 2 bad id, 5 html5 error, 100 removed, 101/150 embedding blocked: skip ahead.
    var a = loadedAlbum >= 0 ? ALBUMS[loadedAlbum] : null;
    setStatus('That song could not play — skipping');
    if (a && current < a.tracks.length - 1) {
      setTimeout(function () { playSong(loadedAlbum, current + 1); }, 800);
    }
  }

  function createPlayer() {
    if (player) return;                       // created once, never again
    player = new YT.Player('ytPlayer', {
      width: '100%',
      height: '100%',
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1, origin: location.origin },
      events: { onReady: onReady, onStateChange: onStateChange, onError: onError }
    });
    readyTimer = setTimeout(function () {
      if (!playerReady) showFail();
    }, 20000);
  }

  // ---------- load the IFrame API, with up to 3 tries ----------
  window.onYouTubeIframeAPIReady = function () {
    clearTimeout(apiTimer);
    createPlayer();
  };

  function loadApi() {
    if (window.YT && window.YT.Player) { createPlayer(); return; }
    apiTries++;
    setStatus(apiTries > 1 ? 'Trying again (' + apiTries + ' of ' + MAX_API_TRIES + ')…' : 'Warming up the record player…');
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    var failed = false;
    var fail = function () {
      if (failed || (window.YT && window.YT.Player)) return;
      failed = true;
      clearTimeout(apiTimer);
      if (s.parentNode) s.parentNode.removeChild(s);
      // A half-loaded YT object blocks a new load (iframe_api checks YT.loading), so clear it.
      try { delete window.YT; delete window.YTConfig; } catch (e) { window.YT = undefined; }
      if (apiTries < MAX_API_TRIES) setTimeout(loadApi, 1500 * apiTries);
      else showFail();
    };
    s.onerror = fail;
    apiTimer = setTimeout(fail, 12000);
    document.head.appendChild(s);
  }

  function showFail() {
    playerReady = false;
    setControlsEnabled(false);
    setStatus('Not connected');
    el.failBox.hidden = false;
  }
  el.retry.addEventListener('click', function () { location.reload(); });

  // ---------- wire controls ----------
  el.play.addEventListener('click', doPlay);
  el.pause.addEventListener('click', doPause);
  el.next.addEventListener('click', doNext);
  el.prev.addEventListener('click', doPrev);

  // ---------- the gift ----------
  var opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    el.gift.classList.add('opening');
    el.inside.setAttribute('aria-hidden', 'false');
    document.body.classList.remove('is-wrapped');
    el.inside.classList.add('shown');
    setTimeout(function () { el.gift.classList.add('gone'); }, 1700);
    setTimeout(function () { putRecord(selected, false); }, 1200);
  }
  el.gift.addEventListener('click', openGift);
  el.gift.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); }
  });

  // ---------- start ----------
  buildAlbums();
  renderSongs();
  setControlsEnabled(false);
  // Load YouTube after first paint so the gift shows at once.
  if (document.readyState === 'complete') loadApi();
  else window.addEventListener('load', loadApi);
})();
