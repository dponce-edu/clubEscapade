// Loaded first by every HTML5 game's own page (games/<id>/index.html has
// <script src="/game-frame.js"> before the game's scripts). Those games run in
// a frame inside play.html, and this lets the game page reach them:
//   - Volume and mute: every sound the game sends to the speakers goes
//     through one gain node, which play.html turns up and down with
//     window.clubSetVolume(0..1). Starts at the level play.html has set.
//   - No links out: window.open does nothing, like Ruffle's openUrlMode "deny".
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
