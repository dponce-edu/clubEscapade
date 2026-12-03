// The account box in the top-right corner of every logged-in page:
// "Sparkle99 · ⚙ · Admin tools · Log out". Without the server (e.g. GitHub
// Pages) nothing shows.
//
// The gear opens Settings: change screen name (what everyone sees, once
// every 14 days; the log-in username never changes) and change PIN.
//
// window.siteLogout() is the one way to log out, used by the box and anywhere
// else. It closes a running game first (Ruffle writes its saves as it shuts
// down), uploads and clears this person's game saves (saves.js), then ends the
// session and goes to the log-in page.
//
// Idle log-out: after 10 minutes with no mouse, keyboard or touch (in any of
// this person's tabs, games included), a "Still there?" box warns for the last
// minute, then they're logged out the normal way. The server enforces it too
// (IDLE_SECONDS in server/app.py), so a computer that was shut or asleep
// comes back logged out.
(function () {
  function logout(where) {
    var game = document.querySelector("ruffle-player");
    if (game) game.remove();
    var saves = window.cloudSaves ? window.cloudSaves.logout() : Promise.resolve();
    return saves.catch(function () {}).then(function () {
      return fetch("/api/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      });
    }).catch(function () {}).then(function () {
      location.href = where || "login.html";
    });
  }
  window.siteLogout = function () { return logout(); };

  // Logged out from elsewhere: a timeout, a ban, "Log out a class", a PIN
  // reset, or Log out in another tab. The server already ended the session,
  // so close the game at once and go to the log-in page, which explains a
  // timeout if they try to log back in. Their saves stay in this browser; a
  // different student logging in here wipes them first (saves.js).
  var CHECK_EVERY = 5000; // milliseconds
  var kicked = false;
  function kick() {
    if (kicked) return;
    kicked = true;
    var game = document.querySelector("ruffle-player");
    if (game) game.remove();
    location.replace("login.html?ended=1&next=" +
                     encodeURIComponent(location.pathname + location.search));
  }
  // Only a clear "nobody's logged in" from the server counts: no answer
  // (server restarting, wifi blip) leaves the page alone.
  function checkSession() {
    if (kicked || document.visibilityState === "hidden") return;
    fetch("/api/me", { credentials: "same-origin", cache: "no-store" }).then(function (res) {
      var type = res.headers.get("Content-Type") || "";
      return res.ok && type.indexOf("application/json") !== -1 ? res.json() : null;
    }).then(function (data) {
      if (data && data.user === null) kick();
    }).catch(function () {});
  }
  function watchSession() {
    setInterval(checkSession, CHECK_EVERY);
    // Coming back to a tab that sat in the background: check right away.
    document.addEventListener("visibilitychange", checkSession);
  }

  // ---- idle log-out

  var IDLE = 600;            // seconds; the server sends its own value in /api/me
  var WARN = 60;             // seconds of warning before logging out
  var BEAT_EVERY = 60000;    // tell the server about activity at most this often
  var LAST_KEY = "ce-last-activity"; // shared by this person's tabs
  var lastLocal = Date.now();
  var lastBeat = 0;
  var idleDone = false;
  var warning = null;

  function beat() {
    lastBeat = Date.now();
    fetch("/api/activity", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).catch(function () {});
  }

  function activity() {
    if (idleDone) return;
    lastLocal = Date.now();
    try { localStorage.setItem(LAST_KEY, String(lastLocal)); } catch (e) {}
    if (warning) { warning.close(); }
    if (lastLocal - lastBeat > BEAT_EVERY) beat();
  }

  // The latest activity in any of this person's tabs.
  function lastActivity() {
    var shared = 0;
    try { shared = Number(localStorage.getItem(LAST_KEY)) || 0; } catch (e) {}
    return Math.max(lastLocal, shared);
  }

  function showWarning(secondsLeft) {
    if (!warning) {
      warning = document.createElement("dialog");
      warning.className = "settings idle-warning";
      var title = document.createElement("p");
      title.className = "settings-title";
      title.textContent = "Still there?";
      var text = document.createElement("p");
      text.className = "idle-text";
      var stay = document.createElement("button");
      stay.type = "button";
      stay.textContent = "I'm still here";
      stay.addEventListener("click", activity);
      warning.append(title, text, stay);
      warning.addEventListener("close", function () { warning.remove(); warning = null; });
      document.body.append(warning);
      warning.showModal();
      stay.focus();
    }
    warning.querySelector(".idle-text").textContent =
      "Nothing has happened for a while, so you'll be logged out in " +
      secondsLeft + " second" + (secondsLeft === 1 ? "" : "s") + ".";
  }

  function checkIdle() {
    if (idleDone) return;
    var idle = (Date.now() - lastActivity()) / 1000;
    if (idle >= IDLE) {
      idleDone = true;
      if (warning) warning.close();
      logout("login.html?idle=1&next=" + encodeURIComponent(location.pathname + location.search));
    } else if (idle >= IDLE - WARN) {
      showWarning(Math.ceil(IDLE - idle));
    }
  }

  function watchIdle(seconds) {
    if (seconds > WARN) IDLE = seconds;
    ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"].forEach(function (type) {
      document.addEventListener(type, activity, { capture: true, passive: true });
    });
    activity(); // opening a page counts
    setInterval(checkIdle, 1000);
    document.addEventListener("visibilitychange", checkIdle);
  }

  function show(user) {
    var box = document.createElement("div");
    box.className = "corner-account";

    var name = document.createElement("strong");
    name.textContent = user.name;
    name.title = "Logged in as " + user.name;
    box.append(name);

    var gear = document.createElement("button");
    gear.type = "button";
    gear.className = "link gear";
    gear.textContent = "\u2699"; // ⚙
    gear.title = "Settings";
    gear.setAttribute("aria-label", "Settings");
    gear.addEventListener("click", function () { openSettings(user, name); });
    box.append(" · ", gear);

    if (user.admin && !/\/admin\.html$/.test(location.pathname)) {
      var admin = document.createElement("a");
      admin.href = "admin.html";
      admin.textContent = "Admin tools";
      box.append(" · ", admin);
    }

    var out = document.createElement("button");
    out.type = "button";
    out.className = "link";
    out.textContent = "Log out";
    out.addEventListener("click", function () {
      out.disabled = true;
      out.textContent = "Logging out…";
      logout();
    });
    box.append(" · ", out);

    (document.querySelector(".site-bar") || document.body).append(box);
    document.body.classList.add("has-corner-account");
  }

  // ---- Settings pop-up (the gear)

  function el(tag, props, kids) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === "text") e.textContent = props[k];
      else if (k === "className") e.className = props[k];
      else e.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (k) { e.append(k); });
    return e;
  }

  function post(url, body) {
    return fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
        return data;
      });
    }, function () {
      throw new Error("Couldn't reach the server. Try again.");
    });
  }

  function dayText(ts) {
    return new Date(ts * 1000).toLocaleDateString(undefined,
      { weekday: "long", month: "long", day: "numeric" });
  }

  function pinField(id, label, complete) {
    var input = el("input", {
      id: id, type: "password", inputmode: "numeric", pattern: "[0-9]{6}",
      maxlength: String(PIN_LEN), autocomplete: complete, required: "", className: "pin-input"
    });
    input.addEventListener("input", function () {
      input.value = input.value.replace(/\D/g, "").slice(0, PIN_LEN);
    });
    return [el("label", { "for": id, text: label }), input];
  }

  var PIN_LEN = 6; // keep in step with PIN_LENGTH in server/app.py
  var dialog = null;

  function openSettings(user, nameEl) {
    if (dialog) dialog.remove();
    dialog = el("dialog", { className: "settings", "aria-labelledby": "settings-title" });
    var title = el("p", { id: "settings-title", className: "settings-title", text: "Settings" });
    var body = el("div", { className: "settings-body" });
    var msg = el("p", { className: "settings-msg", role: "status", "aria-live": "polite" });
    dialog.append(title, body, msg);
    document.body.append(dialog);
    dialog.addEventListener("close", function () { dialog.remove(); dialog = null; });

    function say(text, good) {
      msg.textContent = text || "";
      msg.classList.toggle("good", !!good);
    }

    function menu(note) {
      title.textContent = "Settings";
      say(note, true);
      var nameBtn = el("button", { type: "button", text: "Change screen name" });
      var pinBtn = el("button", { type: "button", text: "Change PIN" });
      var close = el("button", { type: "button", className: "quiet", text: "Close" });
      nameBtn.addEventListener("click", nameView);
      pinBtn.addEventListener("click", pinView);
      close.addEventListener("click", function () { dialog.close(); });
      body.replaceChildren(el("div", { className: "settings-menu" }, [nameBtn, pinBtn, close]));
      nameBtn.focus();
    }

    function backButton() {
      var back = el("button", { type: "button", className: "quiet", text: "Back" });
      back.addEventListener("click", function () { menu(); });
      return back;
    }

    function busy(form, on) {
      form.querySelectorAll("button, input").forEach(function (b) { b.disabled = on; });
    }

    function nameView() {
      title.textContent = "Change screen name";
      say("");
      var waitUntil = user.nameChangeAfter;
      if (waitUntil && waitUntil * 1000 > Date.now()) {
        body.replaceChildren(el("div", { className: "pin-login" }, [
          el("p", { className: "hint", text: "You can only change your screen name once every 14 days." }),
          el("p", { className: "hint" }, ["You can change it again on ",
            el("strong", { text: dayText(waitUntil) }), "."]),
          backButton()
        ]));
        return;
      }
      var input = el("input", {
        id: "settings-name", type: "text", autocomplete: "off", autocapitalize: "off",
        spellcheck: "false", maxlength: "20", required: ""
      });
      input.value = user.name;
      var save = el("button", { type: "submit", text: "Save" });
      var form = el("form", { className: "pin-login", novalidate: "" }, [
        el("label", { "for": "settings-name", text: "New screen name" }),
        input,
        el("p", { className: "hint", text: "This is the name everyone else sees. 3–20 letters, numbers, - or _." }),
        el("p", { className: "hint" }, ["You still log in with ",
          el("strong", { text: user.username }), ". After you change it, you have to wait ",
          el("strong", { text: "14 days" }), " to change it again."]),
        save,
        backButton()
      ]);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = input.value.trim();
        if (!/^[A-Za-z0-9_-]{3,20}$/.test(name)) {
          say("Screen names are 3–20 letters, numbers, - or _ (no spaces).");
          input.focus();
          return;
        }
        if (name === user.name) { say("That's already your screen name."); input.focus(); return; }
        busy(form, true);
        say("Saving…");
        post("/api/me/screen-name", { screenName: name }).then(function (data) {
          user.name = data.user.name;
          user.nameChangeAfter = data.user.nameChangeAfter;
          nameEl.textContent = user.name;
          nameEl.title = "Logged in as " + user.name;
          menu("Your screen name is now " + user.name + ".");
        }, function (err) {
          busy(form, false);
          say(err.message);
          input.select();
        });
      });
      body.replaceChildren(form);
      input.select();
    }

    function pinView() {
      title.textContent = "Change PIN";
      say("");
      var current = pinField("settings-pin-current", "Current PIN", "current-password");
      var fresh = pinField("settings-pin-new", "New PIN", "new-password");
      var again = pinField("settings-pin-again", "New PIN again", "new-password");
      var form = el("form", { className: "pin-login", novalidate: "" }, [].concat(
        current, fresh, again,
        [el("p", { className: "hint", text: "Logs you out on every other computer. This one stays logged in." }),
         el("button", { type: "submit", text: "Save" }),
         backButton()]));
      var c = current[1], f = fresh[1], a = again[1];
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (c.value.length !== PIN_LEN) { say("Enter your current " + PIN_LEN + "-digit PIN."); c.focus(); return; }
        if (f.value.length !== PIN_LEN) { say("Your new PIN needs to be " + PIN_LEN + " digits."); f.focus(); return; }
        if (f.value !== a.value) { say("The new PINs don't match."); a.value = ""; a.focus(); return; }
        busy(form, true);
        say("Saving…");
        post("/api/me/pin", { current: c.value, pin: f.value }).then(function () {
          menu("Your PIN is changed. Use the new one next time you log in.");
        }, function (err) {
          busy(form, false);
          say(err.message);
          if (/current/i.test(err.message)) { c.value = ""; c.focus(); }
          else { f.value = ""; a.value = ""; f.focus(); }
        });
      });
      body.replaceChildren(form);
      c.focus();
    }

    menu();
    dialog.showModal();
  }

  fetch("/api/me", { credentials: "same-origin" }).then(function (res) {
    var type = res.headers.get("Content-Type") || "";
    return res.ok && type.indexOf("application/json") !== -1 ? res.json() : null;
  }).then(function (data) {
    if (data && data.user) { show(data.user); watchSession(); watchIdle(data.idleSeconds); }
  }).catch(function () {});
})();
