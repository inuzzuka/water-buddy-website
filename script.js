/* ==========================================================
   WaterBuddy landing page

   >>> LAUNCH DAY: set PLAY_STORE_LIVE to true. <<<
   Every "Coming soon" button turns into a real Google Play link.
   ========================================================== */
const PLAY_STORE_LIVE = false;
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.inucode.waterbuddy";

document.documentElement.classList.add("js");

/* ---------- Google Play buttons ---------- */
if (PLAY_STORE_LIVE) {
  document.querySelectorAll(".js-play").forEach((el) => {
    el.href = PLAY_STORE_URL;
    el.target = "_blank";
    el.rel = "noopener";
    el.removeAttribute("aria-disabled");
  });
  document.querySelectorAll(".js-play-small").forEach((el) => (el.textContent = "Get it on"));
  document.querySelectorAll(".pill--nav.js-play").forEach((el) => (el.textContent = "Get the app"));
  document.querySelectorAll(".tag--pink").forEach((el) => {
    if (el.textContent.trim() === "Coming soon to Android") el.textContent = "Now on Android";
  });
} else {
  // Not live yet: a tap on a store button gives a playful wiggle instead of navigating.
  document.querySelectorAll(".play-badge.js-play").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      el.animate(
        [
          { transform: "rotate(0)" },
          { transform: "rotate(-3deg)" },
          { transform: "rotate(3deg)" },
          { transform: "rotate(-2deg)" },
          { transform: "rotate(0)" },
        ],
        { duration: 420, easing: "ease-out" }
      );
    });
  });
}

/* ---------- Sticky nav shadow ---------- */
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll(".reveal, .scene");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- Tap Buddy: he jiggles like jelly ---------- */
const buddyBtn = document.querySelector(".js-buddy");
if (buddyBtn) {
  const img = buddyBtn.querySelector("img");
  new Image().src = img.dataset.tap; // preload
  let timer;
  buddyBtn.addEventListener("click", () => {
    clearTimeout(timer);
    img.src = img.dataset.tap + "?t=" + Date.now(); // restart the animation
    timer = setTimeout(() => (img.src = img.dataset.idle), 1400);
  });
}

/* ---------- Buddy's reactions carousel ---------- */
// A centred carousel: the Buddy in the middle is the active one. While
// scrolling, each card gets --d = its distance from the centre in cards, which
// the CSS turns into size and opacity, so the effect follows your finger.
const moods = document.querySelector(".moods");
if (moods) {
  const originals = [...moods.querySelectorAll(".mood")];
  const N = originals.length;
  const prev = document.querySelector(".js-moods-prev");
  const next = document.querySelector(".js-moods-next");
  const dotsBox = document.querySelector(".js-moods-dots");
  const START = 2; // open on "Happy dance"
  let active = -1;

  // Endless loop: a copy of all the Buddies sits before and after the real
  // ones. Whenever the row comes to rest on a copy, it jumps without animating
  // to the identical real card, so there is never an end in either direction.
  const makeCopy = (c) => {
    const copy = c.cloneNode(true);
    copy.classList.add("is-clone");
    return copy;
  };
  moods.prepend(...originals.map(makeCopy));
  moods.append(...originals.map(makeCopy));
  const cards = [...moods.querySelectorAll(".mood")]; // copies, real ones, copies
  const imgs = cards.map((c) => c.querySelector("img"));

  const dots = originals.map((card, i) => {
    const name = card.querySelector("strong").textContent;
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", name);
    // go the short way round to that Buddy
    dot.addEventListener("click", () => {
      let delta = i - (active % N);
      if (delta > N / 2) delta -= N;
      if (delta < -N / 2) delta += N;
      goTo(active + delta);
    });
    dotsBox.appendChild(dot);
    return dot;
  });

  // scroll position that puts card i in the middle
  const leftFor = (i) => cards[i].offsetLeft - (moods.clientWidth - cards[i].offsetWidth) / 2;

  function goTo(i, smooth = true) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    moods.scrollTo({ left: leftFor(i), behavior: smooth ? "smooth" : "auto" });
  }

  function update() {
    const centre = moods.scrollLeft + moods.clientWidth / 2;
    const step = cards[0].offsetWidth + parseFloat(getComputedStyle(moods).columnGap || 0);
    let best = 0, bestD = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - centre) / step;
      card.style.setProperty("--d", d.toFixed(3));
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== active) {
      active = best;
      // Only the middle Buddy moves; the rest show a still frame (and CSS greys them).
      cards.forEach((c, i) => {
        const on = i === active;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-hidden", on ? "false" : "true");
        const img = imgs[i];
        if (!img.dataset.still) img.dataset.still = img.getAttribute("src");
        const want = on ? img.dataset.anim : img.dataset.still;
        if (img.getAttribute("src") !== want) img.setAttribute("src", want);
      });
      dots.forEach((d, i) => d.setAttribute("aria-selected", i === active % N ? "true" : "false"));
    }
  }

  // once the row is at rest on a copy, swap to the same real Buddy in place
  function wrap() {
    if (dragging) return;
    if (active < N || active >= 2 * N) {
      const offset = moods.scrollLeft - leftFor(active);
      const twin = active < N ? active + N : active - N;
      moods.scrollTo({ left: leftFor(twin) + offset, behavior: "auto" });
      update();
    }
  }

  let ticking = false, settle;
  moods.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = setTimeout(wrap, 140); // fallback where there's no scrollend event
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  moods.addEventListener("scrollend", () => { clearTimeout(settle); wrap(); });

  prev.addEventListener("click", () => goTo(active - 1));
  next.addEventListener("click", () => goTo(active + 1));
  moods.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
  });

  // Click and drag with a mouse (touch already swipes natively). A drag that
  // barely moved counts as a click: clicking a side Buddy brings it to the middle.
  let startX = 0, startScroll = 0, dragging = false, moved = false;
  moods.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    dragging = true; moved = false;
    startX = e.clientX;
    startScroll = moods.scrollLeft;
    moods.setPointerCapture(e.pointerId);
  });
  moods.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) { moved = true; moods.classList.add("is-dragging"); }
    if (moved) moods.scrollLeft = startScroll - dx;
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    moods.classList.remove("is-dragging");
    if (moved) {
      // settle on whichever Buddy ended up closest to the middle
      update();
      goTo(active);
    } else if (e && e.type === "pointerup") {
      const card = document.elementFromPoint(e.clientX, e.clientY)?.closest(".mood");
      if (card) goTo(cards.indexOf(card));
    }
  };
  moods.addEventListener("pointerup", endDrag);
  moods.addEventListener("pointercancel", endDrag);
  // touch / keyboard: tapping a side Buddy centres it
  moods.addEventListener("click", (e) => {
    const card = e.target.closest(".mood");
    if (card && !card.classList.contains("is-active")) goTo(cards.indexOf(card));
  });

  window.addEventListener("resize", () => goTo(active, false));
  goTo(N + START, false);
  update();
}

/* ---------- Day & night wipe ---------- */
// --pos is where dark mode starts across the screen: 100 = all light, 0 = all dark.
const dayNight = document.querySelector(".daynight");
if (dayNight) {
  const range = dayNight.querySelector(".js-dn-range");
  const buttons = [...document.querySelectorAll(".js-dn")];
  let introTimers = [];

  const setPos = (v, animate) => {
    dayNight.classList.toggle("is-instant", !animate);
    dayNight.style.setProperty("--pos", v + "%");
    range.value = v;
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === "day" ? v > 50 : v <= 50)));
  };
  const stopIntro = () => { introTimers.forEach(clearTimeout); introTimers = []; };

  range.addEventListener("input", () => { stopIntro(); setPos(Number(range.value), false); });
  buttons.forEach((b) => b.addEventListener("click", () => {
    stopIntro();
    setPos(b.dataset.mode === "day" ? 100 : 0, true);
  }));
  setPos(50, false);

  // First time it's on screen, sweep the divider once so it's clear it moves.
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      [[78, 500], [24, 1400], [50, 2300]].forEach(([v, t]) =>
        introTimers.push(setTimeout(() => setPos(v, true), t)));
    }, { threshold: 0.6 });
    io.observe(dayNight);
  }
}

/* ---------- Drinks strip: never runs out ---------- */
// The track scrolls left by exactly one list, then starts over. It needs
// enough copies that, at the end of that scroll, drinks still reach the right
// edge of the screen; two copies aren't enough on wide screens.
const track = document.querySelector(".marquee__track");
if (track) {
  const first = track.querySelector(".marquee__list");
  const SPEED = 50; // px per second
  const fillTrack = () => {
    const listWidth = first.getBoundingClientRect().width;
    if (!listWidth) return;
    while (track.children.length * listWidth < window.innerWidth + listWidth) {
      const copy = first.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      track.appendChild(copy);
    }
    track.style.setProperty("--marquee-shift", listWidth + "px");
    track.style.setProperty("--marquee-duration", listWidth / SPEED + "s");
  };
  fillTrack();
  window.addEventListener("resize", fillTrack);
  // the web font changes the pills' width once it loads
  if (document.fonts) document.fonts.ready.then(fillTrack);
}

/* ---------- Footer year ---------- */
document.querySelectorAll(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));
