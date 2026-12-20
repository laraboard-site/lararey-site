/* Lara web chat (Track A, owner 15 Dec 2026; G:/lb-build/track-a/PLAN.md).
 * ONE component in every state: anonymous visitors write at once; verifying an email happens INSIDE the
 * conversation (Lara Brain reads the address and the code from what they type, as on Instagram and
 * Messenger), so the conversation never resets, navigates or changes shape; full screen is the same
 * element with a class, so nothing is lost going in or out. The page talks only to the relay; every
 * reply is Lara Brain's. No globals: one IIFE (ui scripts share one scope). */
(function () {
  "use strict";

  var KEY = "lr_chat";
  var DEFAULT_TTL_S = 86400;
  /* Wording waits for the owner / ChatGPT (PLAN.md §6, item 9): plain placeholders, no claims. */
  var WORDS = {
    label: "Your message to me",
    /* the empty window already says "Write to me." (phones 17 Dec; desktop too, owner 18 Dec 2026) */
    placeholder: "Your message\u2026",
    placeholderPhone: "Your message\u2026",
    send: "Send",
    full: "Full screen",
    back: "Back to the page",
    here: "here",
    away: "away for a little while \u2014 I'll read this when I'm back",
    typing: "typing\u2026",
    failed: "Not sent. Try once more in a moment.",
    slow: "One moment \u2014 too many messages at once.",
    offline: "not available yet"
  };

  /* ---------- pure logic (unit-tested under Node) ---------- */
  function loadSession(raw, nowMs) {
    var s;
    try { s = JSON.parse(raw || "null"); } catch (e) { return null; }
    if (!s || typeof s.sid !== "string" || typeof s.token !== "string") return null;
    var ttl = (s.ttlS > 0 ? s.ttlS : DEFAULT_TTL_S) * 1000;
    if (!(s.lastAt > 0) || nowMs - s.lastAt > ttl) return null; /* the relay has deleted it too */
    if (!Array.isArray(s.log)) s.log = [];
    if (!(s.after >= 0)) s.after = 0;
    return s;
  }

  /** Lara's bubbles after `after`, each shown once (a repeated poll or push never doubles one). */
  function merge(session, bubbles) {
    var added = [];
    for (var i = 0; i < (bubbles || []).length; i++) {
      var b = bubbles[i];
      if (!(b.seq > session.after)) continue;
      session.after = b.seq;
      session.log.push({ who: "lara", text: String(b.text), seq: b.seq });
      added.push(b);
    }
    return added;
  }

  /** How long until the next poll: quick while someone is there, slow when the tab is hidden, none when idle. */
  function nextDelay(o) {
    if (!o.hasSession) return null;
    if (o.idleMs > 30 * 60 * 1000) return null;
    if (o.hidden) return 15000;
    return o.idleMs > 5 * 60 * 1000 ? 8000 : 2500;
  }

  function clientId() {
    var a = new Uint8Array(12);
    (globalThis.crypto || {}).getRandomValues ? globalThis.crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { loadSession: loadSession, merge: merge, nextDelay: nextDelay, clientId: clientId, WORDS: WORDS, KEY: KEY };
    return;
  }

  /* ---------- the page ---------- */
  var root = document.getElementById("chat");
  if (!root) return;
  var relay = root.getAttribute("data-relay");
  var sitekey = root.getAttribute("data-sitekey");
  var log = root.querySelector(".chat-log");
  var form = root.querySelector(".chat-form");
  var input = root.querySelector("#chat-input");
  var status = root.querySelector(".chat-status");
  var fullBtn = root.querySelector(".chat-full-btn");
  root.querySelector(".chat-label").textContent = WORDS.label;
  root.querySelector(".chat-send").textContent = WORDS.send;
  var phoneQ = root.classList.contains("chat-phone") && window.matchMedia ? matchMedia("(max-width: 899px)") : null;
  function setPlaceholder() {
    input.setAttribute("placeholder", phoneQ && phoneQ.matches ? WORDS.placeholderPhone : WORDS.placeholder);
  }
  setPlaceholder();
  if (phoneQ && phoneQ.addEventListener) phoneQ.addEventListener("change", setPlaceholder);
  fullBtn.textContent = WORDS.full;

  /* The chat backend is off (production until the web chat's end-to-end verification, owner 18 Dec 2026): the same
   * interface, with sending DISABLED. Nothing is stored, nothing is fetched, no message ever leaves the page. */
  if (root.hasAttribute("data-offline") || !relay) {
    root.classList.add("chat-offline");
    input.disabled = true;
    root.querySelector(".chat-send").disabled = true;
    status.textContent = WORDS.offline;
    form.addEventListener("submit", function (ev) { ev.preventDefault(); });
    fullBtn.addEventListener("click", function () {
      var on = !root.classList.contains("chat-full");
      root.classList.toggle("chat-full", on);
      document.documentElement.classList.toggle("chat-full-page", on);
      fullBtn.setAttribute("aria-pressed", on ? "true" : "false");
      fullBtn.textContent = on ? WORDS.back : WORDS.full;
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && root.classList.contains("chat-full")) fullBtn.click(); });
    return;
  }

  var session = loadSession(store("get"), Date.now());
  if (!session) store("remove");
  var lastActive = Date.now();
  var timer = null;
  var online = null;
  var problem = false; /* "Not sent" stays beside her name until the next message or answer */
  var counted = {};

  function store(op, v) {
    try {
      if (op === "get") return localStorage.getItem(KEY);
      if (op === "set") localStorage.setItem(KEY, v);
      if (op === "remove") localStorage.removeItem(KEY);
    } catch (e) { /* private mode: the conversation still works for this page */ }
    return null;
  }
  function save() { if (session) store("set", JSON.stringify(session)); }
  function count(name) {
    if (counted[name]) return;
    counted[name] = true;
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* counting never breaks the chat */ }
  }

  function bubble(who, text, pending) {
    var li = document.createElement("li");
    li.className = "chat-b chat-" + who + (pending ? " chat-pending" : "");
    li.textContent = text; /* never HTML */
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
    return li;
  }
  function render() {
    log.textContent = "";
    if (session) session.log.forEach(function (m) { bubble(m.who, m.text); });
  }
  function setStatus(text, cls) {
    status.textContent = text;
    root.classList.toggle("chat-away", cls === "away");
    problem = cls === "error";
  }
  /* Both dots (this one and the one beside the invitation) show whether Lara can answer NOW, as the relay knows it
   * from Lara Brain: lit = yes, dim = no or not known (owner, 20 Dec 2026). */
  var live = document.querySelector(".d2-live");
  function lights(v) {
    online = v;
    root.classList.toggle("chat-here", v === true);
    if (live) live.classList.toggle("is-on", v === true);
  }
  function showOnline(v, typing) {
    lights(v);
    if (v === null) return setStatus("", "");
    if (typing && v) setStatus(WORDS.typing, "typing");
    else if (v) setStatus(session ? WORDS.here : "", "here"); /* nothing beside her name before a conversation, as approved */
    else setStatus(WORDS.away, "away");
  }

  /* Before anyone writes (and once the conversation's own polling has stopped) the page asks the relay, only while the
   * chat or its invitation is in view. The request carries no message and no id. */
  var STATUS_MS = 30000;
  var inView = false;
  var asking = false;
  var askedAt = 0;
  function ask() {
    if (asking || timer || !inView || document.hidden || Date.now() - askedAt < 2000) return;
    asking = true;
    askedAt = Date.now();
    var seen = function (v) { if (!timer) (problem ? lights : showOnline)(v); };
    api("/v1/status", { cache: "no-store" }).then(function (b) { seen(b.ok ? !!b.brainOnline : null); })
      .catch(function () { seen(null); })
      .then(function () { asking = false; });
  }

  function api(path, opts) {
    return fetch(relay + path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (b) { b._status = r.status; return b; });
    });
  }

  var challenge = null;
  function human() {
    if (!sitekey) return Promise.resolve("");
    if (challenge) return challenge;
    challenge = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = function () {
        var box = document.createElement("div");
        box.className = "chat-check";
        form.appendChild(box);
        // owner 17 Dec: the check is invisible unless Cloudflare needs the visitor (interaction-only);
        // the box takes no room until then and folds away again after it, the token is still verified by the relay
        var done = function () {
          box.classList.remove("is-open");
          try { window.turnstile.remove(id); } catch (x) { /* already gone */ }
          if (box.parentNode) box.parentNode.removeChild(box);
        };
        var id = window.turnstile.render(box, {
          sitekey: sitekey,
          appearance: "interaction-only",
          "before-interactive-callback": function () { box.classList.add("is-open"); },
          "after-interactive-callback": function () { box.classList.remove("is-open"); },
          callback: function (t) { challenge = null; done(); resolve(t); },
          "error-callback": function () { challenge = null; done(); reject(new Error("check")); }
        });
      };
      s.onerror = function () { challenge = null; reject(new Error("check")); };
      document.head.appendChild(s);
    });
    return challenge;
  }

  function start() {
    return human().then(function (t) {
      return api("/v1/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turnstile: t }) });
    }).then(function (b) {
      if (!b.ok) throw new Error(b.error || "session");
      session = { sid: b.sid, token: b.token, ttlS: b.ttlS, after: 0, log: [], lastAt: Date.now() };
      save();
      showOnline(!!b.brainOnline);
      count("chat-started");
    });
  }

  function send(text) {
    var cid = clientId();
    var li = bubble("me", text, true);
    var go = function () {
      return api("/v1/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: session.sid, token: session.token, text: text, cid: cid }) });
    };
    var first = !session;
    (session ? Promise.resolve() : start()).then(go).then(function (b) {
      if (b._status === 401) { /* expired at the relay: one new conversation, the same message */
        session = null;
        store("remove");
        return start().then(go);
      }
      return b;
    }).then(function (b) {
      if (!b.ok) throw new Error(b._status === 429 ? "slow" : "failed");
      li.classList.remove("chat-pending");
      session.log.push({ who: "me", text: text, cid: cid });
      session.lastAt = Date.now();
      save();
      showOnline(!!b.brainOnline);
      count(first ? "chat-first-message" : "chat-message");
      schedule(0);
    }).catch(function (e) {
      li.classList.add("chat-failed");
      li.setAttribute("title", e.message === "slow" ? WORDS.slow : WORDS.failed);
      setStatus(e.message === "slow" ? WORDS.slow : WORDS.failed, "error");
    });
  }

  function poll() {
    timer = null;
    if (!session) return;
    api("/v1/poll?sid=" + encodeURIComponent(session.sid) + "&after=" + session.after, { headers: { "X-Chat-Token": session.token } }).then(function (b) {
      if (b._status === 401) { session = null; store("remove"); render(); return; }
      if (!b.ok) { if (b._status !== 429) showOnline(null); return; }
      var added = merge(session, b.bubbles);
      added.forEach(function (x) { bubble("lara", String(x.text)); });
      if (added.length) { session.lastAt = Date.now(); save(); }
      showOnline(!!b.brainOnline, !!b.typing);
    }).catch(function () { showOnline(null); /* not reachable: not known; the next poll tries again */ }).then(function () { schedule(); });
  }

  function schedule(ms) {
    if (timer) clearTimeout(timer);
    timer = null;
    if (!session) return; /* nothing to poll: the status request keeps the dots true */
    var d = ms === 0 ? 0 : nextDelay({ hasSession: !!session, idleMs: Date.now() - lastActive, hidden: document.hidden });
    if (d === null || d === undefined) return;
    timer = setTimeout(poll, d);
  }

  function setFull(on) {
    root.classList.toggle("chat-full", on);
    document.documentElement.classList.toggle("chat-full-page", on);
    fullBtn.setAttribute("aria-pressed", on ? "true" : "false");
    fullBtn.textContent = on ? WORDS.back : WORDS.full;
    if (on) count("chat-full-screen");
    log.scrollTop = log.scrollHeight;
    input.focus();
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    lastActive = Date.now();
    send(text.slice(0, 1000));
  });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); }
  });
  input.addEventListener("focus", function () { lastActive = Date.now(); count("chat-open"); if (session && !timer) schedule(0); });
  fullBtn.addEventListener("click", function () { setFull(!root.classList.contains("chat-full")); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && root.classList.contains("chat-full")) setFull(false); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { lastActive = Date.now(); schedule(0); ask(); } });

  render();
  if (session) { showOnline(online); schedule(0); }
  if ("IntersectionObserver" in window) {
    var views = [];
    var eye = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        views = views.filter(function (t) { return t !== e.target; });
        if (e.isIntersecting) views.push(e.target);
      });
      inView = views.length > 0;
      ask();
    });
    eye.observe(root);
    if (live) eye.observe(live);
  } else inView = true;
  ask();
  setInterval(ask, STATUS_MS);
})();
