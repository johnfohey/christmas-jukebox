/* Christmas Jukebox — plays the MP3 files in music/ with ONE <audio> element. */
(function () {
  'use strict';

  var ALBUMS = window.ALBUMS || [];
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    gift: $('gift'), inside: $('inside'), status: $('status'), audio: $('audio'),
    nowTitle: $('nowTitle'), nowArtist: $('nowArtist'),
    timeCur: $('timeCur'), timeDur: $('timeDur'), progress: $('progress'), fill: $('progressFill'),
    prev: $('btnPrev'), play: $('btnPlay'), pause: $('btnPause'), next: $('btnNext'),
    albumRow: $('albumRow'), albumTitle: $('albumTitle'), albumArtist: $('albumArtist'), songList: $('songList'),
    vinyl: $('vinyl'), disc: $('disc'), label: $('vinylLabel'), arm: $('tonearm'), led: $('powerLed'),
    tapHint: $('tapHint')
  };
  var audio = el.audio;           // THE one player

  var selected = 0;      // album shown in the list
  var loadedAlbum = -1;  // album of the song in the player
  var current = -1;      // song index in loadedAlbum
  var waiting = false;   // buffering
  var dragging = false;

  // small read-only view for testing
  window.jukebox = {
    get album() { return loadedAlbum; }, get index() { return current; }, get selected() { return selected; },
    get playing() { return !audio.paused && !waiting; },
    get spinning() { return el.disc.classList.contains('spinning'); },
    get armOn() { return el.arm.classList.contains('on'); },
    audio: audio
  };

  // ---------- helpers ----------
  function fmt(t) {
    t = Math.max(0, Math.floor(t || 0));
    var m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function coverSrc(a) { return a.coverFile ? a.coverFile : 'https://i.ytimg.com/vi/' + a.cover + '/hqdefault.jpg'; }
  function coverClass(a) { return a.coverFile ? ' square' : (a.coverWide ? ' wide' : ''); }
  function songUrl(a, t) { return 'music/' + encodeURIComponent(a.folder) + '/' + encodeURIComponent(t.file); }
  function trackArtist(a, t) { return t.artist || a.artist; }
  function setStatus(txt) { el.status.textContent = txt; }

  // ---------- album row and song list ----------
  function buildAlbums() {
    ALBUMS.forEach(function (a, i) {
      var b = document.createElement('button');
      b.className = 'album';
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', i === selected ? 'true' : 'false');
      b.setAttribute('aria-label', a.title + ' by ' + a.artist);
      var c = document.createElement('span');
      c.className = 'cover' + coverClass(a);
      var img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.src = coverSrc(a);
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
      b.innerHTML =
        '<span class="song-num"></span><span class="song-text"><span class="song-title"></span>' +
        '<span class="song-artist"></span></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      b.querySelector('.song-num').textContent = i + 1;
      b.querySelector('.song-title').textContent = t.title;
      var art = trackArtist(a, t), artEl = b.querySelector('.song-artist');
      if (art !== a.artist) artEl.textContent = art; else artEl.remove();
      b.addEventListener('click', function () { playSong(selected, i); });
      li.appendChild(b);
      el.songList.appendChild(li);
    });
    markCurrent();
  }

  function markCurrent() {
    var btns = el.songList.querySelectorAll('.song');
    var isPlaying = !audio.paused && !waiting;
    for (var i = 0; i < btns.length; i++) {
      var on = selected === loadedAlbum && i === current;
      btns[i].classList.toggle('current', on);
      btns[i].classList.toggle('playing', on && isPlaying);
      if (on) btns[i].setAttribute('aria-current', 'true'); else btns[i].removeAttribute('aria-current');
    }
  }

  // ---------- turntable ----------
  function putRecord(albumIdx, animate) {
    var a = ALBUMS[albumIdx];
    var swap = function () {
      el.label.innerHTML = '';
      el.label.className = 'vinyl-label' + coverClass(a);
      el.label.style.setProperty('--lbl', a.label || '#c8102e');
      var img = document.createElement('img');
      img.alt = '';
      img.src = coverSrc(a);
      el.label.appendChild(img);
      el.vinyl.classList.remove('off');
    };
    if (!animate) { swap(); return; }
    el.vinyl.classList.add('off');
    setTimeout(swap, 450);
  }

  function setVisuals() {
    var playing = !audio.paused && !waiting;
    el.disc.classList.toggle('spinning', playing);      // spins only while sound plays
    el.arm.classList.toggle('on', !audio.paused);       // needle down while playing or loading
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
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.title, artist: trackArtist(a, t), album: a.title,
          artwork: [{ src: new URL(coverSrc(a), location.href).href, sizes: '400x400', type: 'image/jpeg' }]
        });
      } catch (e) {}
    }
  }

  // ---------- actions ----------
  function playSong(albumIdx, i) {
    var a = ALBUMS[albumIdx];
    if (i < 0 || i >= a.tracks.length) return;
    loadedAlbum = albumIdx;
    current = i;
    el.tapHint.hidden = true;
    audio.src = songUrl(a, a.tracks[i]);
    el.fill.style.width = '0%';
    el.timeCur.textContent = '0:00';
    el.timeDur.textContent = '0:00';
    updateNow();
    startPlayback();
  }

  function startPlayback() {
    var p = audio.play();
    if (p && p.catch) p.catch(function (err) {
      if (err && err.name === 'NotAllowedError') { el.tapHint.hidden = false; setStatus('Tap Play to start'); }
    });
    setVisuals();
  }

  function doPlay() {
    if (loadedAlbum === selected && current >= 0 && !audio.ended) startPlayback();
    else playSong(selected, 0);
  }
  function doPause() { audio.pause(); }
  function doNext() {
    if (loadedAlbum < 0) { playSong(selected, 0); return; }
    if (current < ALBUMS[loadedAlbum].tracks.length - 1) playSong(loadedAlbum, current + 1);
  }
  function doPrev() {
    if (loadedAlbum < 0) { playSong(selected, 0); return; }
    if (audio.currentTime > 3 || current === 0) { audio.currentTime = 0; if (audio.paused) startPlayback(); }
    else playSong(loadedAlbum, current - 1);
  }

  function selectAlbum(i) {
    if (i === selected) return;
    selected = i;
    var kids = el.albumRow.children;
    for (var k = 0; k < kids.length; k++) kids[k].setAttribute('aria-selected', k === i ? 'true' : 'false');
    kids[i].scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    // Changing the record stops the one that is playing.
    if (loadedAlbum >= 0 && loadedAlbum !== i && !audio.paused) audio.pause();
    putRecord(i, true);
    renderSongs();
  }

  // ---------- audio events ----------
  audio.addEventListener('playing', function () { waiting = false; setStatus('Now playing'); el.tapHint.hidden = true; setVisuals(); });
  audio.addEventListener('play', setVisuals);
  audio.addEventListener('waiting', function () { waiting = true; setStatus('Dropping the needle…'); setVisuals(); });
  audio.addEventListener('pause', function () { waiting = false; if (!audio.ended) setStatus('Paused'); setVisuals(); });
  audio.addEventListener('ended', function () {
    waiting = false;
    var n = ALBUMS[loadedAlbum].tracks.length;
    if (current < n - 1) playSong(loadedAlbum, current + 1);
    else { setStatus('That was the last song — pick another album'); setVisuals(); }
  });
  audio.addEventListener('error', function () {
    if (loadedAlbum < 0 || !audio.getAttribute('src')) return;
    setStatus('That song could not play — skipping');
    var n = ALBUMS[loadedAlbum].tracks.length;
    if (current < n - 1) setTimeout(function () { playSong(loadedAlbum, current + 1); }, 800);
  });
  audio.addEventListener('loadedmetadata', tick);
  audio.addEventListener('timeupdate', tick);

  function tick() {
    if (dragging) return;
    var cur = audio.currentTime || 0, dur = isFinite(audio.duration) ? audio.duration : 0;
    el.timeCur.textContent = fmt(cur);
    el.timeDur.textContent = fmt(dur);
    var pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    el.fill.style.width = pct + '%';
    el.progress.setAttribute('aria-valuenow', Math.round(pct));
  }

  // ---------- seeking ----------
  function seekFromEvent(ev) {
    if (loadedAlbum < 0 || !isFinite(audio.duration)) return;
    var r = el.progress.getBoundingClientRect();
    var f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    el.fill.style.width = (f * 100) + '%';
    audio.currentTime = f * audio.duration;
  }
  el.progress.addEventListener('pointerdown', function (e) { dragging = true; seekFromEvent(e); dragging = false; });
  el.progress.addEventListener('keydown', function (e) {
    if (loadedAlbum < 0) return;
    if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
    if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
  });
  el.progress.tabIndex = 0;

  // ---------- controls ----------
  el.play.addEventListener('click', doPlay);
  el.pause.addEventListener('click', doPause);
  el.next.addEventListener('click', doNext);
  el.prev.addEventListener('click', doPrev);

  // lock screen / headphone controls
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', doPlay);
      navigator.mediaSession.setActionHandler('pause', doPause);
      navigator.mediaSession.setActionHandler('nexttrack', doNext);
      navigator.mediaSession.setActionHandler('previoustrack', doPrev);
    } catch (e) {}
  }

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
  setVisuals();
})();
