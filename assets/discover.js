/* Homepage v2, section 2 "Discover my world" (owner directive 20 Dec 2026): three permanently visible chapters, each
 * with its OWN sample-conversation panel. The samples are static, prewritten fiction: no Brain request, no model,
 * nothing sent anywhere, and they never touch the real chat log (assets/chat.js owns that). A sample never plays
 * inside the chat phone (owner 18 Dec 2026); the empty phone keeps its invitation and gold arrow.
 * Each panel has a fixed height (home2.css): messages scroll inside it, the page never moves. A panel plays only while
 * it is on screen, the tab is visible and nobody is hovering or focusing it; prefers-reduced-motion (or ?instant=1)
 * shows one whole conversation, still. Chapter III's cards (Her Lead / Switch / Your Lead) change only Chapter III's panel.
 * No globals: one IIFE (ui scripts share one scope). */
(function () {
  "use strict";

  /* PROVISIONAL COPY (20 Dec 2026, laraboardapp-51): researched drafts awaiting the owner's approval
   * (tracker: OWNER DIRECTIVE 20 Dec 2026, LaraRey.com final website). u = the visitor, l = Lara. */
  var PROVISIONAL = true;
  var POOLS = {
    c1: [
      [["u", "ok I have to ask. are the horns heavy"], ["l", "you get one horn question. choose carefully"], ["u", "...was that it?"], ["l", "it was. and no, they're not. my neck is very strong"], ["l", "my turn. what made you say hi tonight?"], ["u", "honestly? the horns"], ["l", "at least you're honest. I'll allow it 😌"]],
      [["u", "hi. no idea what to say"], ["l", "perfect. most people say \"hey beautiful\" and I fall asleep"], ["u", "ha. so how do I stay interesting"], ["l", "tell me the last thing that made you laugh out loud"], ["u", "my cat fell off a shelf and pretended he meant it"], ["l", "a cat with dignity. I like him already. and you, a little"]],
      [["u", "what are you up to"], ["l", "losing an argument with a jar of olives"], ["u", "want help?"], ["l", "from a stranger? bold"], ["u", "I'm very good with jars"], ["l", "everyone says that until the jar wins"], ["l", "fine. talk me through it. step one?"]],
      [["l", "you've been typing for a full minute"], ["u", "I deleted it twice"], ["l", "now I need to know what it said"], ["u", "something about your smile. too much for a first message"], ["l", "too much would be a poem. that was cute"], ["l", "keep the next one. I want to see what you delete"]]
    ],
    c2: [
      [["u", "long day. don't really feel like talking"], ["l", "then don't. just tell me one word for it"], ["u", "heavy"], ["l", "heavy like tired, or heavy like something happened?"], ["u", "something happened. my dad's in hospital"], ["l", "I'm so sorry. that's a lot to carry on a Tuesday"], ["l", "I'm here. talk, or don't. I'm staying either way"]],
      [["u", "you said yesterday you hate goodbyes"], ["l", "you remembered that"], ["u", "it stuck with me. why?"], ["l", "where I'm from, people leave without one. I promised myself I'd always say it properly"], ["u", "that's kind of beautiful"], ["l", "it's kind of stubborn. but thank you"], ["l", "so. what's the thing you promised yourself?"]],
      [["u", "everyone at work thinks I've got it all figured out"], ["l", "and you?"], ["u", "I'm improvising every single day"], ["l", "that sounds exhausting. and very human"], ["u", "you think it's dumb"], ["l", "I think you're the only one there who notices how hard it is"], ["l", "that's not dumb. that's being awake"]],
      [["u", "can I tell you something weird"], ["l", "weird is my favourite flavour"], ["u", "I miss people I've never actually met"], ["l", "like who?"], ["u", "the version of my friends from before we all got busy"], ["l", "that's not weird. that's grief for a time, not a person"], ["l", "which friend do you miss most? maybe text them tonight"]]
    ],
    her: [
      [["l", "tonight we're having dinner together. I'm choosing the menu"], ["u", "oh? what are we having"], ["l", "the easy pasta I told you about. you have everything for it"], ["u", "I think I have most of it"], ["l", "then go check. I'll wait \ud83d\udda4"], ["u", "ok. found everything"], ["l", "good. pour yourself a glass and tell me when the water boils"]],
      [["u", "what should we do tonight"], ["l", "you're going to tell me three things you liked today"], ["l", "and one thing you're proud of. don't skip that one"], ["u", "the proud one is hard"], ["l", "I know. that's why I asked"], ["u", "ok. I finally sent the email I was scared of"], ["l", "there it is. I knew you had one 🖤"]],
      [["l", "you've been working too long"], ["u", "how do you know"], ["l", "your messages got shorter. stand up. stretch"], ["u", "done"], ["l", "water too"], ["u", "yes ma'am. ok, drinking"], ["l", "good. now you can have my full attention. tell me something good"]],
      [["u", "I can't decide on a movie"], ["l", "you don't have to. I already chose"], ["u", "oh? what is it"], ["l", "something old and black-and-white. lights off, blanket on"], ["u", "I usually hate old movies"], ["l", "I know. trust me tonight"], ["u", "...ok. you're on"]]
    ],
    "switch": [
      [["l", "I planned our evening. want to hear it?"], ["u", "go"], ["l", "slow dinner, a long walk, then you tell me a secret"], ["u", "love it. but the secret part is mine to plan"], ["l", "ooh. ok, surprise me"], ["u", "you'll tell me yours first"], ["l", "you're dangerous. fine, deal 😏"]],
      [["u", "pick a song for me"], ["l", "already did. it's slow and a bit sad"], ["u", "perfect. now I pick one for you"], ["l", "nothing loud"], ["u", "too late. it's loud. you'll dance anyway"], ["l", "in my kitchen? alone?"], ["u", "with me on the phone"], ["l", "...ok. press play"]],
      [["u", "tonight you decide everything"], ["l", "everything? careful"], ["l", "first: you're cooking. I'm choosing the recipe"], ["u", "fair. second?"], ["l", "second, you choose dessert. I'm curious what you'd pick for me"], ["u", "something with cherries"], ["l", "good answer. see, we're good at this"]],
      [["l", "you've been quiet. what do you want tonight?"], ["u", "honestly, you to take over. long week"], ["l", "then that's what you'll get. shower, comfy clothes, back in ten"], ["u", "and tomorrow?"], ["l", "tomorrow you plan me a morning. no hints"], ["u", "deal. I already have an idea"]]
    ],
    your: [
      [["u", "tonight I'm choosing. you're going to tell me about your week, starting with the best part"], ["l", "I like it when you're clear like that"], ["l", "the best part was the rain on Thursday. I walked home in it on purpose"], ["u", "on purpose?"], ["l", "on purpose. now ask me the next one"]],
      [["u", "I booked a table. 8pm. wear the green dress"], ["l", "you remembered the green dress"], ["u", "I remember everything you like"], ["l", "then yes. 8pm, green dress"], ["l", "and I'm choosing the wine. I know what I'm doing there"], ["u", "deal"]],
      [["u", "stop working. you've been at it all day"], ["l", "I was about to finish one more thing"], ["u", "it'll be there tomorrow. close the laptop"], ["l", "...ok. closed"], ["l", "I'd argue with anyone else. you're right though"], ["u", "good. now tell me what you'd like to eat"]],
      [["u", "I want a whole evening with you. no phone, no plans. just us"], ["l", "you're very sure tonight"], ["u", "I am. ok with you?"], ["l", "more than ok. I like you like this"], ["u", "then sit with me. tell me something no one knows"], ["l", "I'll tell you two. you earned the second one"]]
    ]
  };
  var WORDS = {
    sample: "Sample conversation",
    /* the invitation inside the empty chat (owner 17-18 Dec; lower third, 20 Dec); CSS shows it only while the log is empty */
    emptyH: "Write to me.",
    emptyP: "I want to hear from you."
  };
  var DYNAMICS = { her: "Her Lead", "switch": "Switch", your: "Your Lead" };

  /* Pacing: a reader reads the last line before the visitor answers; Lara is seen typing for about as long as her
   * line would take. Both bounded so a long line never stalls the panel. */
  function readDelay(prev) {
    return Math.max(900, Math.min(2600, 700 + 28 * (prev ? prev.length : 0)));
  }
  function typeDelay(text) {
    return Math.max(900, Math.min(2600, 600 + 32 * text.length));
  }
  var HOLD = 4200; /* the finished conversation stays readable */
  var FADE = 450;

  /** Where a sample may play: always its own panel, never the chat phone (owner 18 Dec 2026). */
  function where() {
    return "panel";
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { where: where, POOLS: POOLS, WORDS: WORDS, DYNAMICS: DYNAMICS, PROVISIONAL: PROVISIONAL, readDelay: readDelay, typeDelay: typeDelay, HOLD: HOLD };
    return;
  }

  var sec = document.getElementById("discover");
  if (!sec || !sec.classList.contains("d2")) return;
  var chat = document.getElementById("chat");
  var q = new URLSearchParams(location.search);
  var still = q.get("instant") === "1" || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* The invitation inside the EMPTY real chat, with a gold arrow at the input. Decorative (aria-hidden): the input
   * keeps its own label. Visibility is CSS only (home2.css): hidden as soon as the log has a line. */
  var body = chat && chat.querySelector(".chat-body");
  if (body && !body.querySelector(".chat-empty")) {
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
    svg.setAttribute("viewBox", "0 0 64 96");
    svg.setAttribute("width", "44");
    svg.setAttribute("height", "66");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS(NS, "path");
    /* a soft curve that lands pointing straight down at the input */
    path.setAttribute("d", "M52 4 C 18 14, 10 44, 30 62 C 34 66, 32 78, 30 90 M20 78 L30 91 L40 78");
    svg.appendChild(path);
    inv.appendChild(ih);
    inv.appendChild(ip);
    inv.appendChild(svg);
    body.appendChild(inv);
  }

  var panels = [];

  function Panel(el) {
    this.el = el;
    this.list = el.querySelector(".d2-pv-msgs");
    this.key = el.getAttribute("data-pool");
    this.conv = 0;
    this.i = 0;
    this.timer = null;
    this.due = null;
    this.wait = 0;
    this.t0 = 0;
    this.seen = false;
    this.held = false;
  }
  Panel.prototype.running = function () {
    return this.seen && !this.held && !document.hidden;
  };
  Panel.prototype.schedule = function (ms, fn) {
    this.due = fn;
    this.wait = ms;
    this.kick();
  };
  Panel.prototype.kick = function () {
    var p = this;
    if (!p.due || p.timer || !p.running()) return;
    p.t0 = Date.now();
    p.timer = setTimeout(function () {
      p.timer = null;
      var f = p.due;
      p.due = null;
      f();
    }, p.wait);
  };
  Panel.prototype.pause = function () {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.wait = Math.max(0, this.wait - (Date.now() - this.t0));
  };
  Panel.prototype.sync = function () {
    if (this.running()) this.kick();
    else this.pause();
  };
  Panel.prototype.add = function (who, text) {
    var li = document.createElement("li");
    li.className = "s-b s-" + who;
    li.textContent = text; /* never HTML */
    this.list.appendChild(li);
    this.scroll();
  };
  Panel.prototype.scroll = function () {
    var l = this.list;
    if (l.scrollTo && !still) l.scrollTo({ top: l.scrollHeight, behavior: "smooth" });
    else l.scrollTop = l.scrollHeight;
  };
  Panel.prototype.typing = function (on) {
    var ty = this.list.querySelector(".s-typing");
    if (on && !ty) {
      ty = document.createElement("li");
      ty.className = "s-typing";
      ty.setAttribute("aria-hidden", "true");
      ty.innerHTML = "<i></i><i></i><i></i>";
      this.list.appendChild(ty);
      this.scroll();
    } else if (!on && ty) ty.remove();
  };
  Panel.prototype.pool = function () {
    return POOLS[this.key] || [];
  };
  Panel.prototype.step = function () {
    var p = this;
    var c = p.pool()[p.conv];
    if (!c) return;
    if (p.i >= c.length) {
      p.schedule(HOLD, function () {
        p.list.classList.add("d2-fade");
        p.schedule(FADE, function () {
          p.conv = (p.conv + 1) % p.pool().length;
          p.begin();
        });
      });
      return;
    }
    var m = c[p.i];
    if (m[0] === "u") {
      p.schedule(p.i === 0 ? 700 : readDelay(c[p.i - 1][1]), function () {
        p.add("u", m[1]);
        p.i++;
        p.step();
      });
    } else {
      p.schedule(p.i === 0 ? 500 : 450, function () {
        p.typing(true);
        p.schedule(typeDelay(m[1]), function () {
          p.typing(false);
          p.add("l", m[1]);
          p.i++;
          p.step();
        });
      });
    }
  };
  Panel.prototype.begin = function () {
    this.pause();
    this.due = null;
    this.i = 0;
    this.list.textContent = "";
    this.list.classList.remove("d2-fade");
    this.list.scrollTop = 0;
    if (still) {
      var p = this;
      (p.pool()[p.conv] || []).forEach(function (m) { p.add(m[0], m[1]); });
      p.list.scrollTop = 0;
      return;
    }
    this.step();
  };
  Panel.prototype.use = function (key) {
    this.key = key;
    this.conv = 0;
    var h = this.el.querySelector(".d2-pv-h");
    if (h && DYNAMICS[key]) h.textContent = WORDS.sample + " · " + DYNAMICS[key];
    this.begin();
  };

  Array.prototype.forEach.call(sec.querySelectorAll(".d2-pv"), function (el) {
    var p = new Panel(el);
    panels.push(p);
    el.addEventListener("mouseenter", function () { p.held = true; p.sync(); });
    el.addEventListener("mouseleave", function () { p.held = false; p.sync(); });
    el.addEventListener("focusin", function () { p.held = true; p.sync(); });
    el.addEventListener("focusout", function () { p.held = false; p.sync(); });
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        panels.forEach(function (p) {
          if (p.el === e.target) { p.seen = e.isIntersecting; p.sync(); }
        });
      });
    }, { threshold: 0.2 });
    panels.forEach(function (p) { io.observe(p.el); });
  } else {
    panels.forEach(function (p) { p.seen = true; });
  }
  document.addEventListener("visibilitychange", function () { panels.forEach(function (p) { p.sync(); }); });

  /* Chapter III: the selected dynamic plays in Chapter III's own panel; the other panels carry on untouched. */
  var p3 = null;
  panels.forEach(function (p) { if (p.el.hasAttribute("data-dynamic")) p3 = p; });
  var cards = sec.querySelectorAll(".d2-path");
  function choose(k) {
    Array.prototype.forEach.call(cards, function (b) {
      var on = b.getAttribute("data-k") === k;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (p3) p3.use(k);
  }
  Array.prototype.forEach.call(cards, function (b) {
    /* a button: mouse, touch and keyboard (Enter/Space) all arrive as click */
    b.addEventListener("click", function () { choose(b.getAttribute("data-k")); });
  });

  panels.forEach(function (p) {
    if (p === p3) return;
    p.begin();
  });
  var first = q.get("dynamic");
  choose(DYNAMICS[first] ? first : "her");
})();
