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
