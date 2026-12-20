/* Homepage v2, section 2 "Discover my world" (owner directive 20 Dec 2026): three permanently visible chapters, each
 * with its OWN sample-conversation panel. The samples are static, prewritten fiction: no Brain request, no model,
 * nothing sent anywhere, and they never touch the real chat log (assets/chat.js owns that). A sample never plays
 * inside the chat phone (owner 18 Dec 2026); the empty phone keeps its invitation and gold arrow.
 * Each panel has a fixed height (home2.css): messages scroll inside it, the page never moves.
 * ONE panel plays at a time (owner 20 Dec 2026); the others show a whole conversation, still. A panel takes the turn
 * when it comes into view, and hands it on when its conversation ends. Playback pauses while a panel is hovered or has
 * keyboard focus, while the visitor uses the real chat, in a hidden tab, and with the pause button on every panel.
 * prefers-reduced-motion (or ?instant=1) shows whole conversations, still, with no button. Chapter III's cards (Her Lead
 * / Switch / Your Lead) change only Chapter III's panel and give it the turn.
 * No globals: one IIFE (ui scripts share one scope). */
(function () {
  "use strict";

  /* OWNER-APPROVED COPY (20 Dec 2026, final approval in chat; tracker: LaraRey.com sample conversations).
   * Change a line only with the owner's approval. u = the visitor, l = Lara. */
  var POOLS = {
    c1: [
      [["u", "ok I have to ask. are the horns heavy"], ["l", "you get one horn question. choose carefully"], ["u", "...was that it?"], ["l", "it was. and no, they're not. my neck is very strong"], ["l", "my turn. what made you say hi tonight?"], ["u", "honestly? the horns"], ["l", "at least you're honest. I'll allow it 😌"]],
      [["u", "hi. no idea what to say"], ["l", "perfect. most people say \"hey beautiful\" and I fall asleep"], ["u", "ha. so how do I stay interesting"], ["l", "tell me the last thing that made you laugh out loud"], ["u", "my cat fell off a shelf and pretended he meant it"], ["l", "a cat with dignity. I like him already. and you, a little"]],
      [["u", "what are you up to"], ["l", "losing an argument with a jar of olives"], ["u", "want help?"], ["l", "from a stranger? bold"], ["u", "I'm very good with jars"], ["l", "everyone says that until the jar wins"], ["l", "fine. talk me through it. step one?"]],
      [["l", "you've been typing for a full minute"], ["u", "I deleted it twice"], ["l", "now I need to know what it said"], ["u", "something about your smile. too much for a first message"], ["l", "too much would be a poem. that was cute"], ["l", "keep the next one. I want to see what you delete"]]
    ],
    c2: [
      [["u", "you're distracting me from work again"], ["l", "good. what were you supposed to be doing?"], ["u", "a report. it's due tomorrow"], ["l", "and instead you're here with me. I'm flattered"], ["u", "don't be. you're just more interesting than spreadsheets"], ["l", "careful. that's the nicest thing anyone's said to me all day \ud83d\ude0f"], ["l", "finish it fast. then come back and say something even nicer"]],
      [["u", "I tried the place you told me about"], ["l", "and? was it as good as I promised?"], ["u", "better. I couldn't stop"], ["l", "I know the feeling. some things you just keep coming back for"], ["u", "are we still talking about the dumplings?"], ["l", "were we ever? \ud83d\ude07"]],
      [["u", "I saw your new photo"], ["l", "and?"], ["u", "and I forgot what I was going to say"], ["l", "that's my favourite review so far"], ["l", "try again. I want to hear you find the words"], ["u", "you look like trouble. the kind I'd happily sign up for"], ["l", "sign-ups are open. no waiting list for you \ud83d\udda4"]],
      [["u", "you're still up?"], ["l", "couldn't sleep. someone kept me thinking"], ["u", "anyone I know?"], ["l", "maybe. asks too many questions, terrible at saying goodnight"], ["u", "sounds awful. you should block them"], ["l", "I tried. my thumb refused"], ["u", "...good thumb"], ["l", "very good thumb. now tell me why you're still up \ud83d\ude0f"]]
    ],
    her: [
      [["l", "make that pasta I told you about. open a bottle of wine"], ["u", "red or white?"], ["l", "red. the one you've been saving"], ["u", "I was saving it for something special"], ["l", "you are. light a candle and send me a picture of the table"], ["u", "done. candle too"], ["l", "look at you. I'm keeping you \ud83d\udda4"]],
      [["l", "saturday, seven. wear the dark blue shirt"], ["u", "how do you know I have a dark blue shirt?"], ["l", "you wore it in a photo once. I remember what I like"], ["u", "ok. where are we going?"], ["l", "somewhere with a view. you'll see when you get there"], ["u", "not even a hint?"], ["l", "no hints. just be on time and bring that smile from the photo"]],
      [["l", "you went quiet. come back to me"], ["u", "sorry. I was overthinking what to say to you"], ["l", "don't overthink with me. say the first thing"], ["u", "the first thing is that I missed you today"], ["l", "better. now the second thing"], ["u", "the second thing is a little bolder"], ["l", "that's the one I want. go on \ud83d\ude0f"]],
      [["l", "put on the song I sent you last week"], ["u", "the slow one?"], ["l", "that one. lights low. close your eyes for the chorus"], ["u", "ok... that's actually beautiful"], ["l", "I know. that's how I think of you when it's quiet"], ["u", "you can't just say things like that"], ["l", "I just did. play it again"]]
    ],
    "switch": [
      [["l", "close your eyes. picture us on a balcony, late, the city lights below"], ["u", "ok. I'm there"], ["l", "I'm leaning on the railing. you're behind me. don't say anything yet"], ["u", "...turn around"], ["l", "oh?"], ["u", "look at me, not the city. I've waited all night for this"], ["l", "...ok. I'm looking \ud83d\udda4"]],
      [["u", "imagine I'm taking you dancing. somewhere small, a live band"], ["l", "I'm imagining. what am I wearing?"], ["u", "something red. you're in my arms, we're moving slowly"], ["l", "you're stepping on my feet \ud83d\ude0f"], ["u", "...I did say I can't dance"], ["l", "then stop counting. hand on my waist. follow me"], ["u", "following"], ["l", "see? now we're dancing"]],
      [["l", "imagine a weekend away. a cabin, snow, a fireplace"], ["l", "I'm making tea. you're on the sofa, watching me"], ["u", "no. I'm getting up and taking the cups out of your hands"], ["l", "hey..."], ["u", "and pulling you to the window. it's snowing harder. look"], ["l", "...that's better than tea"], ["u", "I know. stay right here with me"], ["l", "I'm not going anywhere \ud83d\udda4"]],
      [["u", "I'm going to compliment you until you blush"], ["l", "good luck. I don't blush"], ["u", "your laugh is my favourite sound"], ["l", "nice. try harder"], ["u", "you're the first thing I think about in the morning"], ["l", "...ok, that one landed"], ["l", "now hold still. I've been saving a few for you"], ["u", "wait, I wasn't ready"], ["l", "too late \ud83d\ude0f first one: you're cute when you try this hard"]]
    ],
    your: [
      [["u", "keep friday evening free. bring a jacket"], ["l", "it's free. and the jacket's already by the door"], ["u", "good. something warm underneath too"], ["l", "warm clothes and a jacket... somewhere outside. I love this already"], ["u", "and no guessing"], ["l", "no guessing. you have me so curious \ud83d\udda4"]],
      [["u", "the green dress tonight. for me"], ["l", "you remembered the green dress"], ["u", "I remember everything about you"], ["l", "then green it is. I'll be ready at eight"], ["u", "seven thirty. I can't wait that long"], ["l", "seven thirty. you make me feel so wanted \ud83d\udda4"]],
      [["u", "come here, I want to show you something"], ["l", "show me"], ["u", "the sky from my window tonight. I took this for you"], ["l", "oh... look at those colours"], ["u", "next weekend I'm taking you up there to see it for real"], ["l", "yes. I'll hold your hand the whole way up"]],
      [["u", "no phones tonight. just us and that playlist"], ["l", "I'd love that more than you know"], ["u", "tell me about the first time you noticed me"], ["l", "you made a joke I pretended not to laugh at"], ["u", "pretended?"], ["l", "badly. I've been laughing at your jokes ever since"], ["u", "keep going. I want the whole story"], ["l", "all of it. I love it when you ask like that \ud83d\udda4"]]
    ]
  };
  var WORDS = {
    sample: "Sample conversation",
    play: "Play sample conversation",
    pause: "Pause sample conversation",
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
  var CHAT_REST = 15000; /* the samples stay still this long after the visitor last did something in the real chat */
  var ENTER = 0.59; /* a panel is in view once about 60 % of it shows ... */
  var LEAVE = 0.2; /* ... and stays so until less than 20 % does */

  /** Who plays next when `from` has finished: the next panel in view, in page order; null = `from` plays on. */
  function nextTurn(seen, from) {
    for (var n = 1; n < seen.length; n++) {
      var k = (from + n) % seen.length;
      if (seen[k]) return k;
    }
    return null;
  }

  /** Where a sample may play: always its own panel, never the chat phone (owner 18 Dec 2026). */
  function where() {
    return "panel";
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { where: where, POOLS: POOLS, WORDS: WORDS, DYNAMICS: DYNAMICS, readDelay: readDelay, typeDelay: typeDelay, HOLD: HOLD, nextTurn: nextTurn };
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
    this.over = false; /* a mouse is on it */
    this.focused = false; /* keyboard focus is in it */
    this.started = false; /* its current conversation has been played */
    this.btn = null;
  }
  Panel.prototype.running = function () {
    return active === this && !blocked();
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
  /** Its button says pause: it has the turn and only a passing hover or focus may be holding it. */
  Panel.prototype.mine = function () {
    return active === this && !stopped && !chatInUse();
  };
  Panel.prototype.sync = function () {
    var on = this.running();
    if (on) this.kick();
    else this.pause();
    this.el.classList.toggle("d2-paused", !on);
    if (this.btn) {
      var mine = this.mine();
      this.btn.setAttribute("aria-label", mine ? WORDS.pause : WORDS.play);
      this.btn.setAttribute("title", mine ? WORDS.pause : WORDS.play);
      this.btn.classList.toggle("is-playing", mine);
    }
  };
  Panel.prototype.put = function (who, text) {
    var li = document.createElement("li");
    li.className = "s-b s-" + who;
    li.textContent = text; /* never HTML */
    this.list.appendChild(li);
  };
  Panel.prototype.add = function (who, text) {
    this.put(who, text);
    this.scroll();
  };
  Panel.prototype.scroll = function () {
    var l = this.list;
    if (l.scrollTo) l.scrollTo({ top: l.scrollHeight, behavior: "smooth" });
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
      p.schedule(HOLD, function () { over(p); });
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
  /** Clears the panel and plays its conversation from the first line. */
  Panel.prototype.begin = function () {
    this.i = 0;
    this.started = true;
    this.list.textContent = "";
    this.list.classList.remove("d2-fade", "d2-still");
    this.list.scrollTop = 0;
    this.step();
  };
  /** The next conversation (the first one if it has not played yet), after `wait` ms. */
  Panel.prototype.next = function (wait) {
    var p = this;
    var go = function () {
      if (p.started) p.conv = (p.conv + 1) % p.pool().length;
      p.begin();
    };
    p.schedule(wait, function () {
      p.list.classList.add("d2-fade");
      p.schedule(FADE, go);
    });
  };
  /** Still: whatever has not been said yet is simply there, so the panel always holds a whole conversation. */
  Panel.prototype.rest = function () {
    this.pause();
    this.due = null;
    this.typing(false);
    var c = this.pool()[this.conv] || [];
    this.list.classList.add("d2-still");
    this.list.classList.remove("d2-fade");
    for (; this.i < c.length; this.i++) this.put(c[this.i][0], c[this.i][1]);
  };
  /** A whole conversation from the top, still. */
  Panel.prototype.show = function (key) {
    this.key = key;
    this.conv = 0;
    this.i = 0;
    this.started = false;
    this.list.textContent = "";
    this.rest();
    this.list.scrollTop = 0;
    var h = this.el.querySelector(".d2-pv-h");
    if (h && DYNAMICS[key]) h.textContent = WORDS.sample + " \u00b7 " + DYNAMICS[key];
  };

  /* ---------- whose turn it is ---------- */
  var active = null; /* the one panel that may animate */
  var p3 = null; /* Chapter III's panel */
  var chosen = false; /* a Chapter III card was pressed: its panel keeps the turn while it is in view */
  var stopped = false; /* the visitor pressed pause: nothing plays until they press play or a card */
  var asked = false; /* play was pressed on a hovered or focused panel: that hover does not hold it back */
  var chatAt = 0; /* when the visitor last used the real chat */
  var chatTimer = null;

  function chatInUse() {
    if (!chat) return false;
    return chat.classList.contains("chat-full") || chat.contains(document.activeElement) || Date.now() - chatAt < CHAT_REST;
  }
  function blocked() {
    return stopped || document.hidden || chatInUse() || (!asked && panels.some(function (p) { return p.over || p.focused; }));
  }
  function syncAll() {
    if (!blocked() && !(active && active.seen)) turn(chosen && p3.seen ? p3 : panels.filter(function (p) { return p.seen; })[0] || null);
    panels.forEach(function (p) { p.sync(); });
  }
  function turn(p) {
    if (active === p) return;
    var was = active;
    active = p;
    if (was) was.rest();
    if (p) p.next(p.started ? 700 : 0);
  }
  function over(p) {
    var k = chosen && p === p3 ? null : nextTurn(panels.map(function (x) { return x.seen; }), panels.indexOf(p));
    if (k === null) p.next(0);
    else turn(panels[k]);
    syncAll();
  }
  function usedChat() {
    chatAt = Date.now();
    clearTimeout(chatTimer);
    chatTimer = setTimeout(syncAll, CHAT_REST + 50);
    syncAll();
  }

  Array.prototype.forEach.call(sec.querySelectorAll(".d2-pv"), function (el) {
    var p = new Panel(el);
    panels.push(p);
    if (el.hasAttribute("data-dynamic")) p3 = p;
    if (still) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "d2-pv-btn";
    el.appendChild(b);
    p.btn = b;
    b.addEventListener("click", function () {
      if (p.mine()) {
        stopped = true;
        asked = false;
      } else {
        stopped = false;
        asked = true;
        chatAt = 0;
        chosen = p === p3;
        p.seen = true; /* pressed, so it is on screen, even if less than 60 % of it is */
        turn(p);
      }
      syncAll();
    });
    /* a touch leaves no hover behind, so only a real mouse counts; a tapped button is not keyboard focus */
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { p.over = true; syncAll(); } });
    el.addEventListener("pointerleave", function () { p.over = false; asked = false; syncAll(); });
    el.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) { p.focused = true; syncAll(); } });
    el.addEventListener("focusout", function () { if (p.focused) asked = false; p.focused = false; syncAll(); });
  });

  if (!still) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        var came = [];
        es.forEach(function (e) {
          panels.forEach(function (p) {
            if (p.el !== e.target) return;
            if (!p.seen && e.intersectionRatio >= ENTER) { p.seen = true; came.push(p); }
            else if (p.seen && e.intersectionRatio < LEAVE) {
              p.seen = false;
              if (p === p3) chosen = false;
              if (p === active && !stopped) turn(null);
            }
          });
        });
        if (came.length && !blocked()) {
          if (came.indexOf(p3) >= 0 && chosen) turn(p3);
          else if (!(chosen && p3.seen)) turn(came[0]);
        }
        syncAll();
      }, { threshold: [0, LEAVE, 0.6, 1] });
      panels.forEach(function (p) { io.observe(p.el); });
    } else {
      panels.forEach(function (p) { p.seen = true; });
    }
    document.addEventListener("visibilitychange", syncAll);
    if (chat) {
      /* using the chat: focus in it, a click, a key, its log scrolling, a new line in it, or full screen */
      ["focusin", "focusout", "click", "keydown"].forEach(function (n) { chat.addEventListener(n, usedChat); });
      var log = chat.querySelector(".chat-log");
      if (log) {
        log.addEventListener("scroll", usedChat, { passive: true });
        if (window.MutationObserver) new MutationObserver(usedChat).observe(log, { childList: true });
      }
      if (window.MutationObserver) new MutationObserver(syncAll).observe(chat, { attributes: true, attributeFilter: ["class"] });
    }
  }

  /* Chapter III: the selected dynamic shows in Chapter III's own panel and, when the visitor chose it, plays there first. */
  var cards = sec.querySelectorAll(".d2-path");
  function choose(k, byVisitor) {
    Array.prototype.forEach.call(cards, function (b) {
      var on = b.getAttribute("data-k") === k;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (!p3) return;
    p3.show(k);
    if (!byVisitor || still) return;
    chosen = true;
    stopped = false;
    chatAt = 0;
    if (p3.seen) {
      if (active === p3) p3.next(0);
      else turn(p3);
    }
    syncAll();
  }
  Array.prototype.forEach.call(cards, function (b) {
    /* a button: mouse, touch and keyboard (Enter/Space) all arrive as click */
    b.addEventListener("click", function () { choose(b.getAttribute("data-k"), true); });
  });

  panels.forEach(function (p) {
    if (p !== p3) p.show(p.key);
  });
  var first = q.get("dynamic");
  choose(DYNAMICS[first] ? first : "her", false);
  syncAll();
})();
