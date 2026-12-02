// The account box in the top-right corner of every logged-in page:
// "Sparkle99 · Admin tools · Log out". Without the server (e.g. GitHub Pages)
// nothing shows.
//
// window.siteLogout() is the one way to log out, used by the box and anywhere
// else. It closes a running game first (Ruffle writes its saves as it shuts
// down), uploads and clears this person's game saves (saves.js), then ends the
// session and goes to the log-in page.
(function () {
  function logout() {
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
      location.href = "login.html";
    });
  }
  window.siteLogout = logout;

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

  function show(user) {
    var box = document.createElement("div");
    box.className = "corner-account";

    var name = document.createElement("strong");
    name.textContent = user.name;
    name.title = "Logged in as " + user.name;
    box.append(name);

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

  fetch("/api/me", { credentials: "same-origin" }).then(function (res) {
    var type = res.headers.get("Content-Type") || "";
    return res.ok && type.indexOf("application/json") !== -1 ? res.json() : null;
  }).then(function (data) {
    if (data && data.user) { show(data.user); watchSession(); }
  }).catch(function () {});
})();
