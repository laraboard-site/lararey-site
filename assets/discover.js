/* Homepage v2, section 2 (owner 15 Dec 2026; G:/lb-build/track-a/PLAN.md §8): the Discover map's animated SAMPLE
 * conversations. They are examples, never history: they play in their own labelled element and never write the
 * real chat log (assets/chat.js owns that). While the visitor has no conversation, the sample plays inside the phone
 * over the empty chat. Once a conversation exists, or the visitor is writing, or full screen is on, samples play in
 * a card under the map instead. Hovering or tapping a chapter can therefore never overwrite a real conversation.
 * No globals: one IIFE (ui scripts share one scope). Wording from transcript 13 (9 Dec 2026); the three paths carry the reviewed Chapter III
 * dialogues (G:/lb-build/track-a/chapter3/DIALOGUES.md, owner authorization 16 Dec). */
(function () {
  "use strict";

  var SAMPLES = {
    c1: { l: "Chapter I \u00b7 First Encounter", m: [["u", "What are you doing today?"], ["l", "I found a little record store today. You should see what I bought."]] },
    c2: { l: "Chapter II \u00b7 Beyond Small Talk", m: [["u", "Tell me something unexpected about yourself."], ["l", "I have a rebellious side. It makes for some interesting stories."]] },
    c3: { l: "Chapter III \u00b7 A Bolder Side", m: [["u", "Shall we try a different kind of story?"], ["l", "Let's make it a little more adventurous."]] },
    her: { l: "Her Lead", m: [["u", "home. as promised"], ["l", "good. right on time"], ["u", "ok can I tell you about the record now"], ["l", "\"ok can I\"? try that again"], ["u", "may I tell you about the record I found?"], ["l", "much better. kettle on first, then sit"], ["u", "done. sitting"], ["l", "good. now tell me properly. every detail 🖤"]] },
    "switch": { l: "Switch", m: [["u", "last night was all you"], ["l", "I know. I loved it"], ["l", "your turn tonight. trade?"], ["u", "really? ok. rule one: tonight you tell me the story you keep dodging"], ["l", "fair. you'll get it. all of it"], ["u", "and no changing the subject halfway"], ["l", "deal"], ["l", "tomorrow the reins come back to me though 😏"]] },
    your: { l: "Your Lead", m: [["l", "may I pick tonight's story?"], ["u", "not tonight. tonight I'm choosing, remember?"], ["l", "right. I remember"], ["l", "technically I only asked 😇"], ["u", "nice try. you can ask again tomorrow"], ["l", "fine. your call. I'm listening"], ["u", "tell me the best thing that happened to you today. then the worst. only if you want to"], ["l", "yes. best first… and slowly, like you asked"]] }
  };
  var WORDS = {
    sample: "Sample conversation",
    sampleOf: "Sample conversation \u00b7 ",
    foot: "Only an example. Write below to start your own.",
    footSample: "Only an example.",
    hint: "Hover a chapter or a path to see a sample conversation.",
    hintTouch: "Tap a chapter or a path to see a sample conversation.",
    /* phones: the invitation inside the empty chat (owner 17 Dec); shown by CSS only while the window is empty */
    emptyH: "Write to me.",
    emptyP: "I want to hear from you."
  };

  /** Where a sample may play: inside the phone only while there is no real conversation to cover. */
  function where(o) {
    if (!o.hasChat || o.narrow) return "card"; /* a phone: the chat is a screen away, so the sample plays beside the tap */
    return o.logCount === 0 && !o.writing && !o.full ? "phone" : "card";
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { where: where, SAMPLES: SAMPLES, WORDS: WORDS };
    return;
  }

  var sec = document.getElementById("discover");
  if (!sec || !sec.classList.contains("d2")) return;
  /* the live chat, or (while it is off) the sample-only phone: same frame, no input */
  var chat = document.getElementById("chat") || document.getElementById("samples");
  var log = chat && chat.querySelector(".chat-log");
  var input = chat && chat.querySelector("#chat-input");
  var layer = chat && chat.querySelector(".chat-sample");
  var card = sec.querySelector(".d2-card");
  var hint = sec.querySelector(".d2-hint");
  var q = new URLSearchParams(location.search);
  var instant = q.get("instant") === "1" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var focused = false;
  var cur = null;
  var timers = [];

  /* "Tap" on touch screens and at the phone breakpoint (a narrow window is used like a phone) */
  if (hint) hint.textContent = window.matchMedia && (matchMedia("(hover: none)").matches || matchMedia("(max-width: 899px)").matches) ? WORDS.hintTouch : WORDS.hint;
  if (layer) {
    /* with no chat on the page there is nothing to write below: the plain example label */
    layer.querySelector(".chat-sample-foot").textContent = input ? WORDS.foot : WORDS.footSample;
  }
  /* Phones (owner 17 Dec): while the chat window is empty, a large invitation with a gold arrow at the input.
   * Decorative (aria-hidden): the input keeps its own label. Its visibility is CSS only (home2.css, max-width 899px):
   * hidden as soon as the log has a line (a new message or a restored conversation) or a sample plays inside. */
  var body = chat && chat.querySelector(".chat-body");
  if (body && input && !body.querySelector(".chat-empty")) {
    var inv = document.createElement("div");
    inv.className = "chat-empty";
    inv.setAttribute("aria-hidden", "true");
    var ih = document.createElement("p");
    ih.className = "chat-empty-h";
    ih.textContent = WORDS.emptyH;
    var ip = document.createElement("p");
    ip.className = "chat-empty-p";
    ip.textContent = WORDS.emptyP;
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "chat-empty-arrow");
    svg.setAttribute("viewBox", "0 0 40 88");
    svg.setAttribute("width", "30");
    svg.setAttribute("height", "66");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M20 2 C 26 24, 14 46, 20 82 M8 68 L20 84 L32 68");
    svg.appendChild(path);
    inv.appendChild(ih);
    inv.appendChild(ip);
    inv.appendChild(svg);
    body.appendChild(inv);
  }

  function state() {
    return {
      hasChat: !!(chat && log && layer),
      logCount: log ? log.children.length : 0,
      writing: focused || !!(input && input.value.trim()),
      full: !!(chat && chat.classList.contains("chat-full")),
      narrow: !!(window.matchMedia && matchMedia("(max-width: 899px)").matches)
    };
  }

  function sync() {
    var t = where(state());
    if (layer) layer.hidden = t !== "phone";
    if (chat) chat.classList.toggle("chat-sampling", t === "phone");
    if (t === "phone") card.hidden = true;
    return t;
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function play(k, force) {
    if (!SAMPLES[k] || (k === cur && !force)) return;
    cur = k;
    stop();
    Array.prototype.forEach.call(sec.querySelectorAll("[data-k]"), function (e) {
      e.classList.toggle("on", e.getAttribute("data-k") === k);
    });
    var s = SAMPLES[k];
    var t = sync();
    var box, head;
    if (t === "phone") {
      box = layer.querySelector(".chat-sample-msgs");
      head = layer.querySelector(".chat-sample-h");
      head.textContent = WORDS.sampleOf + s.l;
    } else {
      box = card.querySelector(".d2-card-msgs");
      head = card.querySelector(".d2-card-h");
      head.textContent = WORDS.sampleOf + s.l;
      /* on a phone the card sits right under the list that was tapped (chapters or paths) */
      var list = sec.querySelector('[data-k="' + k + '"]').closest("ol");
      if (state().narrow && list && list.nextElementSibling !== card) list.parentNode.insertBefore(card, list.nextSibling);
      else if (!state().narrow && card.previousElementSibling !== sec.querySelector(".d2-paths")) sec.querySelector(".d2-paths").after(card);
      card.hidden = false;
    }
    box.textContent = "";
    function add(who, text) {
      var li = document.createElement("li");
      li.className = "s-b s-" + who;
      li.textContent = text; /* never HTML */
      box.appendChild(li);
      box.scrollTop = box.scrollHeight;
    }
    if (instant) {
      s.m.forEach(function (m) { add(m[0], m[1]); });
      return;
    }
    var at = 250;
    s.m.forEach(function (m) {
      if (m[0] === "l") {
        timers.push(setTimeout(function () {
          var ty = document.createElement("li");
          ty.className = "s-typing";
          ty.innerHTML = "<i></i><i></i><i></i>";
          box.appendChild(ty);
        }, at));
        at += 1100;
        timers.push(setTimeout(function () {
          var ty = box.querySelector(".s-typing");
          if (ty) ty.remove();
          add("l", m[1]);
        }, at));
      } else {
        timers.push(setTimeout(function () { add("u", m[1]); }, at));
      }
      at += 700;
    });
  }

  Array.prototype.forEach.call(sec.querySelectorAll("[data-k]"), function (e) {
    var k = e.getAttribute("data-k");
    e.addEventListener("mouseenter", function () { play(k); });
    e.addEventListener("focus", function () { play(k); });
    e.addEventListener("click", function () { play(k, true); });
  });

  /* The visitor's own conversation always wins: writing, a message in the log or full screen moves samples out. */
  if (input) {
    input.addEventListener("focus", function () { focused = true; sync(); });
    input.addEventListener("blur", function () { focused = false; sync(); });
    input.addEventListener("input", sync);
  }
  if (log && window.MutationObserver) new MutationObserver(sync).observe(log, { childList: true });
  if (chat && window.MutationObserver) new MutationObserver(sync).observe(chat, { attributes: true, attributeFilter: ["class"] });

  var cta = sec.querySelector(".d2-cta");
  if (cta && input) cta.addEventListener("click", function () { setTimeout(function () { input.focus(); }, 300); });

  /* chat.js runs first (both deferred, chat.js earlier in the head), so a restored conversation is already in the log. */
  if (state().narrow && !q.get("state")) sync(); /* a phone starts with the plain chat; a tap shows a sample */
  else play(q.get("state") || "c1", true);
})();
