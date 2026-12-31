// Loaded first by every HTML5 game's own page (games/<id>/index.html has
// <script src="/game-frame.js"> before the game's scripts). Those games run in
// a frame inside play.html, and this lets the game page reach them:
//   - Volume and mute: every sound the game sends to the speakers goes
//     through one gain node, which play.html turns up and down with
//     window.clubSetVolume(0..1). Starts at the level play.html has set.
//   - No links out: window.open does nothing, like Ruffle's openUrlMode "deny".
//   - Cloud saves: whatever the game keeps in localStorage is stored under
//     "<site>/games/<id>/" + its own name (e.g. "example.com/games/
//     stickman-hook/STICKMANHOOK_currentLevel"). The game still sees only its
//     own names. That's the same shape as Ruffle's Flash saves, so saves.js
//     uploads them, brings them back for the student on any computer, and
//     wipes them from the browser on log-out, with no list of keys per game.
//     Covers localStorage.getItem / setItem / removeItem / key / length /
//     clear; a game that reads and writes localStorage.someName directly
//     isn't covered.
//   - Cloud saves for Unity, Godot and other Emscripten games, which keep
//     their files in IndexedDB rather than localStorage: see clubFileSaves
//     at the bottom.
(function () {
  try { namespaceStorage(); } catch (e) { console.warn("game saves not namespaced:", e); }

  function namespaceStorage() {
    var space = location.hostname + location.pathname.replace(/[^\/]*$/, "");
    if (!/\/games\/[^\/]+\/$/.test(space)) return; // only games/<id>/ pages
    var S = Storage.prototype;
    var getItem = S.getItem, setItem = S.setItem, removeItem = S.removeItem, key = S.key, clear = S.clear;
    var realLength = Object.getOwnPropertyDescriptor(S, "length").get;
    var local = window.localStorage;
    function mine(store) { return store === local; } // sessionStorage stays as is
    function ownNames(store) {
      var names = [];
      for (var i = 0, n = realLength.call(store); i < n; i++) {
        var k = key.call(store, i);
        if (k && k.indexOf(space) === 0) names.push(k.slice(space.length));
      }
      return names;
    }
    S.getItem = function (k) { return getItem.call(this, mine(this) ? space + k : k); };
    S.setItem = function (k, v) { return setItem.call(this, mine(this) ? space + k : k, v); };
    S.removeItem = function (k) { return removeItem.call(this, mine(this) ? space + k : k); };
    S.key = function (i) {
      if (!mine(this)) return key.call(this, i);
      var names = ownNames(this);
      return i >= 0 && i < names.length ? names[i] : null;
    };
    S.clear = function () {
      var store = this;
      if (!mine(store)) return clear.call(store);
      ownNames(store).forEach(function (k) { removeItem.call(store, space + k); });
    };
    Object.defineProperty(S, "length", {
      configurable: true,
      get: function () { return mine(this) ? ownNames(this).length : realLength.call(this); }
    });
  }
})();

(function () {
  var gains = [];
  var level = 1;
  try {
    if (window.parent !== window && typeof window.parent.clubVolume === "number") {
      level = window.parent.clubVolume;
    }
  } catch (e) {}

  if (window.AudioNode && window.AudioDestinationNode) {
    var connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
      var args = Array.prototype.slice.call(arguments);
      if (dest instanceof AudioDestinationNode) {
        var ctx = dest.context, gain = ctx.__clubVolume;
        if (!gain) {
          gain = ctx.__clubVolume = ctx.createGain();
          gain.gain.value = level;
          connect.call(gain, dest);
          gains.push(gain);
        }
        if (this !== gain) args[0] = gain;
      }
      return connect.apply(this, args);
    };
  }

  window.clubSetVolume = function (v) {
    level = v;
    gains.forEach(function (g) { g.gain.value = v; });
  };

  window.open = function (url) {
    console.info("Link from the game blocked:", url);
    return null;
  };
})();

// window.clubFileSaves(["/idbfs"]) -> Promise. For games built with
// Emscripten (Unity, Godot, ...), which save files through its IDBFS: one
// IndexedDB database per mounted folder, named after it ("/idbfs" for
// Unity, "/userfs" for Godot), files in its "FILE_DATA" store.
//   - Before the game starts (the game's page waits for the promise), the
//     databases are made to match the copy kept in localStorage under
//     "__files" (so "<site>/games/<id>/__files", like any other HTML5 save,
//     which saves.js syncs with the account). No copy, e.g. because another
//     student logged in and saves.js wiped theirs: the databases are
//     emptied, so nobody plays on someone else's progress.
//   - While the game runs, the databases are copied back into "__files"
//     every few seconds and when the tab is hidden, whenever they changed.
// Only the named databases are touched (never e.g. Unity's download cache).
(function () {
  var KEY = "__files";
  var STORE = "FILE_DATA", VERSION = 21; // Emscripten's IDBFS
  var LIMIT = 400 * 1024; // the server takes saves up to 512 KB each

  function open(name) {
    return new Promise(function (ok, fail) {
      var req;
      try { req = indexedDB.open(name, VERSION); } catch (e) { return fail(e); }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE).createIndex("timestamp", "timestamp", { unique: false });
        }
      };
      req.onsuccess = function () { ok(req.result); };
      req.onerror = function (e) {
        // Already at a newer version: open it as it is.
        if (req.error && req.error.name === "VersionError") {
          e.preventDefault();
          var again = indexedDB.open(name);
          again.onsuccess = function () { ok(again.result); };
          again.onerror = function () { fail(again.error); };
        } else fail(req.error);
      };
    });
  }

  function toBase64(bytes) {
    var s = "";
    for (var i = 0; i < bytes.length; i += 0x8000) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(s);
  }
  function fromBase64(text) {
    var s = atob(text), bytes = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes;
  }

  // { path: [time, mode, base64 contents or null for a folder] }
  function read(name) {
    return open(name).then(function (db) {
      return new Promise(function (ok, fail) {
        if (!db.objectStoreNames.contains(STORE)) { db.close(); return ok({}); }
        var files = {};
        var tx = db.transaction(STORE, "readonly");
        var cur = tx.objectStore(STORE).openCursor();
        cur.onsuccess = function () {
          var c = cur.result;
          if (!c) return;
          var v = c.value || {};
          var t = v.timestamp instanceof Date ? v.timestamp.getTime() : Number(v.timestamp) || 0;
          var data = v.contents ? toBase64(new Uint8Array(v.contents.buffer || v.contents,
                                                          v.contents.byteOffset || 0,
                                                          v.contents.byteLength)) : null;
          files[String(c.key)] = [t, v.mode, data];
          c.continue();
        };
        tx.oncomplete = function () { db.close(); ok(files); };
        tx.onerror = function () { db.close(); fail(tx.error); };
      });
    });
  }

  function write(name, files) {
    return open(name).then(function (db) {
      return new Promise(function (ok, fail) {
        var tx = db.transaction(STORE, "readwrite");
        var store = tx.objectStore(STORE);
        store.clear();
        Object.keys(files || {}).forEach(function (path) {
          var f = files[path], entry = { timestamp: new Date(f[0]), mode: f[1] };
          if (f[2] !== null && f[2] !== undefined) entry.contents = fromBase64(f[2]);
          store.put(entry, path);
        });
        tx.oncomplete = function () { db.close(); ok(); };
        tx.onerror = function () { db.close(); fail(tx.error); };
      });
    });
  }

  window.clubFileSaves = function (names) {
    if (!window.indexedDB) return Promise.resolve();
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    var last = saved ? JSON.stringify(saved) : null;

    function copyBack() {
      return Promise.all(names.map(read)).then(function (all) {
        var now = {}, any = false;
        names.forEach(function (n, i) {
          if (Object.keys(all[i]).length) { now[n] = all[i]; any = true; }
        });
        var text = any ? JSON.stringify(now) : null;
        if (text === last) return;
        if (text && text.length > LIMIT) { console.warn("game save too big to keep:", text.length); return; }
        if (text) localStorage.setItem(KEY, text); else localStorage.removeItem(KEY);
        last = text;
      }).catch(function (e) { console.warn("game save not copied:", e); });
    }

    return Promise.all(names.map(function (n) {
      return write(n, saved && saved[n]);
    })).catch(function (e) {
      console.warn("game save not restored:", e);
    }).then(function () {
      setInterval(copyBack, 4000);
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") copyBack();
      });
      window.addEventListener("pagehide", copyBack);
    });
  };
})();
