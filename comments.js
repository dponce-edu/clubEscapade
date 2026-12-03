// Ratings, comments and log-in on the game page.
// Talks to server/app.py at /api/. If the API isn't there (for example on
// GitHub Pages, which only serves files) the section stays hidden.
//
// The comment list checks the server every 10 seconds while the page is
// showing, so a comment that's deleted, or hidden because someone reported
// it, disappears from everyone's screen without a reload (and new ones
// appear).
(function () {
  var section = document.getElementById("community");
  var gameId = new URLSearchParams(location.search).get("game");
  if (!section || !gameId) return;

  var el = {
    stars: document.getElementById("stars"),
    summary: document.getElementById("rating-summary"),
    account: document.getElementById("account"),
    form: document.getElementById("comment-form"),
    body: document.getElementById("comment-body"),
    count: document.getElementById("comment-count"),
    msg: document.getElementById("community-msg"),
    list: document.getElementById("comments")
  };
  var state = { user: null, rating: null, comments: [] };

  // ---- talking to the server

  function api(method, path, body) {
    var opts = { method: method, credentials: "same-origin", headers: {} };
    if (method !== "GET") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body || {});
    }
    return fetch(path, opts).then(function (res) {
      var type = res.headers.get("Content-Type") || "";
      if (type.indexOf("application/json") === -1) {
        throw { offline: true, message: "The comments server isn't reachable." };
      }
      return res.json().then(function (data) {
        if (!res.ok) throw { status: res.status, message: data.error || "Something went wrong." };
        return data;
      });
    }, function () {
      throw { offline: true, message: "Couldn't reach the server. Check your connection." };
    });
  }

  function say(text) { el.msg.textContent = text || ""; }
  function fail(err) { say(err && err.message ? err.message : "Something went wrong."); }

  // ---- rating

  function renderRating() {
    var r = state.rating;
    var mine = r && r.mine;
    el.stars.replaceChildren();
    for (var i = 1; i <= 5; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "★";
      b.className = mine && i <= mine ? "on" : "";
      b.setAttribute("aria-label", "Rate " + i + " star" + (i > 1 ? "s" : ""));
      b.setAttribute("aria-pressed", String(mine === i));
      b.dataset.stars = i;
      el.stars.appendChild(b);
    }
    // Short, to fit the game window's bottom bar: "4.2 avg (12)".
    el.summary.textContent = r && r.count
      ? r.avg.toFixed(1) + " avg (" + r.count + ")"
      : "No ratings yet";
    el.summary.title = r && r.count
      ? "Average " + r.avg.toFixed(1) + " from " + r.count + " rating" + (r.count === 1 ? "" : "s") +
        (mine ? ". You gave it " + mine + "." : ".")
      : "No ratings yet.";
  }

  el.stars.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (!state.user) { say("Log in below to rate this game."); return; }
    api("PUT", "/api/games/" + gameId + "/rating", { stars: Number(b.dataset.stars) })
      .then(function (data) {
        state.rating = data.rating; renderRating(); say("");
        revealIfEarned(data);
      }, fail);
  });

  // Some hidden games are revealed by your 10th comment, 50th rating, etc.
  // The server says so in "earned"; play.html shows the pop-up and goes there.
  function revealIfEarned(data) {
    var found = data && data.earned && data.earned[0];
    if (found && window.revealHiddenGame) window.revealHiddenGame(found);
  }

  // ---- account

  function renderAccount() {
    el.account.replaceChildren();
    if (state.user) {
      // Log out lives in the top-right corner (account.js).
      var p = document.createElement("p");
      p.className = "muted";
      if (state.user.canComment === false) {
        // Below the commenting grade (server/app.py COMMENT_MIN_GRADE):
        // they can read and report, but there's no form.
        p.textContent = "Commenting opens up in grade " + state.user.commentGrade +
          ". You can still read the comments.";
        el.account.append(p);
        el.form.hidden = true;
        return;
      }
      p.append("Commenting as ");
      var b = document.createElement("strong");
      b.textContent = state.user.name;
      p.append(b);
      el.account.append(p);
      el.form.hidden = false;
      return;
    }
    // Logged out while on this page (e.g. the session ran out): send them to
    // the PIN log-in page, which brings them back here afterwards.
    el.form.hidden = true;
    var p = document.createElement("p");
    var a = document.createElement("a");
    a.href = "login.html?next=" + encodeURIComponent(location.pathname + location.search);
    a.textContent = "Log in";
    p.append(a, " to rate and comment.");
    el.account.append(p);
  }

  function setUser(user) {
    state.user = user;
    renderAccount();
    renderRating();
    renderComments();
  }

  // ---- comments

  function ago(seconds) {
    var s = Math.max(0, Date.now() / 1000 - seconds);
    if (s < 60) return "just now";
    var units = [[86400 * 365, "year"], [86400 * 30, "month"], [86400, "day"], [3600, "hour"], [60, "minute"]];
    for (var i = 0; i < units.length; i++) {
      var n = Math.floor(s / units[i][0]);
      if (n >= 1) return n + " " + units[i][1] + (n > 1 ? "s" : "") + " ago";
    }
    return "just now";
  }

  function renderComments() {
    el.list.replaceChildren();
    if (!state.comments.length) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No comments yet. Be the first!";
      el.list.append(empty);
      return;
    }
    state.comments.forEach(function (c) {
      var li = document.createElement("li");
      var meta = document.createElement("p");
      meta.className = "meta";
      var who = document.createElement("strong");
      who.textContent = c.user;
      var when = document.createElement("time");
      when.dateTime = new Date(c.created * 1000).toISOString();
      when.title = new Date(c.created * 1000).toLocaleString();
      when.textContent = ago(c.created);
      meta.append(who, " · ", when);
      if (c.canDelete) {
        var del = document.createElement("button");
        del.type = "button";
        del.className = "link";
        del.textContent = "Delete";
        del.addEventListener("click", function () { confirmDelete(c, del); });
        meta.append(" · ", del);
      }
      if (c.reported) {
        meta.append(" · Reported");
      } else if (c.canReport) {
        var rep = document.createElement("button");
        rep.type = "button";
        rep.className = "link";
        rep.textContent = "Report";
        rep.addEventListener("click", function () { confirmReport(c, rep); });
        meta.append(" · ", rep);
      }
      if (c.reports) { // only sent to admins
        var flag = document.createElement("span");
        flag.className = "flagged";
        flag.textContent = "⚑ " + c.reports + " report" + (c.reports === 1 ? "" : "s");
        meta.append(" · ", flag);
      }
      // Reported and waiting for a teacher. Only its author and admins get
      // these; everyone else doesn't see the comment at all.
      if (c.hidden) {
        li.className = "pending";
        var note = document.createElement("span");
        note.className = "flagged";
        note.textContent = state.user && state.user.admin
          ? "Hidden from students until reviewed"
          : "Hidden until a teacher reviews it";
        meta.append(" · ", note);
      }
      var body = document.createElement("p");
      body.className = "body";
      body.textContent = c.body; // plain text only, never HTML
      li.append(meta, body);
      el.list.append(li);
    });
  }

  // Two-step delete: first click asks, second click within 4 seconds deletes.
  function confirmDelete(comment, button) {
    if (button.dataset.armed) {
      api("DELETE", "/api/comments/" + comment.id).then(function () {
        state.comments = state.comments.filter(function (c) { return c.id !== comment.id; });
        renderComments();
        say("Comment deleted.");
      }, fail);
      return;
    }
    button.dataset.armed = "1";
    button.textContent = "Really delete?";
    setTimeout(function () {
      if (!button.isConnected) return;
      delete button.dataset.armed;
      button.textContent = "Delete";
    }, 4000);
  }

  // Same two-step pattern as delete, so a stray click doesn't report anyone.
  function confirmReport(comment, button) {
    if (button.dataset.armed) {
      button.disabled = true;
      api("POST", "/api/comments/" + comment.id + "/report").then(function (data) {
        if (data.hidden && !(state.user && state.user.admin)) {
          state.comments = state.comments.filter(function (c) { return c.id !== comment.id; });
          say("Thanks. It's hidden until a teacher takes a look.");
        } else {
          comment.reported = true;
          say("Thanks. A teacher will take a look.");
        }
        renderComments();
      }, function (err) {
        button.disabled = false;
        fail(err);
      });
      return;
    }
    button.dataset.armed = "1";
    button.textContent = "Report this comment?";
    setTimeout(function () {
      if (!button.isConnected || button.disabled) return;
      delete button.dataset.armed;
      button.textContent = "Report";
    }, 4000);
  }

  // ---- comment rules: shown while the comment form has focus

  var rules = document.getElementById("comment-rules");
  var side = rules && rules.parentElement;
  var RULES_GAP = 24;  // px between the box and the comments column (1.5rem in styles.css)
  var RULES_EDGE = 16; // px from the window's left edge
  function placeRules() {
    // Wide screens: line its top up with the comment box, and fill all the
    // room from the window's left edge to the comments column. (Narrow
    // screens ignore both; the box sits in the page above the form.)
    var sideBox = side.getBoundingClientRect();
    var top = el.body.getBoundingClientRect().top - sideBox.top;
    rules.style.top = Math.max(0, top) + "px";
    rules.style.width = Math.max(240, sideBox.left - RULES_GAP - RULES_EDGE) + "px";
  }
  if (rules) {
    el.form.addEventListener("focusin", function () {
      rules.hidden = false;
      placeRules();
    });
    el.form.addEventListener("focusout", function (e) {
      if (!el.form.contains(e.relatedTarget)) rules.hidden = true;
    });
    // The comments scroll under it: keep it beside the box.
    section.addEventListener("scroll", function () { if (!rules.hidden) placeRules(); });
    window.addEventListener("resize", function () { if (!rules.hidden) placeRules(); });
  }

  function updateCount() {
    el.count.textContent = el.body.value.length + " / 1000";
  }
  el.body.addEventListener("input", updateCount);

  el.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = el.body.value.trim();
    if (!text) return;
    var post = el.form.querySelector("button[type=submit]");
    post.disabled = true;
    api("POST", "/api/games/" + gameId + "/comments", { body: text }).then(function (data) {
      state.comments.unshift(data.comment);
      el.body.value = "";
      updateCount();
      renderComments();
      say("Comment posted.");
      revealIfEarned(data);
    }, fail).then(function () { post.disabled = false; });
  });

  // ---- start

  function refresh() {
    return api("GET", "/api/games/" + gameId).then(function (data) {
      state.rating = data.rating;
      state.comments = data.comments;
      renderRating();
      renderComments();
    });
  }

  // Every 10 seconds: fetch the comments again and redraw only if something
  // changed. Skipped while the tab is in the background, and while a
  // "Really delete?" / "Report this comment?" button is waiting for its
  // second click, so a redraw doesn't undo it.
  var CHECK_EVERY = 10000;
  function sameComments(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  function checkComments() {
    if (document.visibilityState === "hidden") return;
    if (el.list.querySelector("[data-armed]")) return;
    api("GET", "/api/games/" + gameId).then(function (data) {
      if (el.list.querySelector("[data-armed]")) return;
      if (sameComments(data.comments, state.comments)) return;
      state.comments = data.comments;
      renderComments();
    }, function () {}); // server blip: try again next time
  }

  Promise.all([api("GET", "/api/me"), refresh()]).then(function (results) {
    state.user = results[0].user;
    renderAccount();
    renderRating();
    renderComments();
    updateCount();
    section.hidden = false;
    var bar = document.getElementById("rating-bar");
    if (bar) bar.hidden = false;
    setInterval(checkComments, CHECK_EVERY);
    document.addEventListener("visibilitychange", checkComments);
  }, function () {
    // No API here (or unknown game): leave the section hidden.
  });
})();
