// Name + link list live in the same aside so they scroll together.
(() => {
  const nav = document.querySelector("aside.site-nav");
  const brand = document.querySelector("a.site-nav__brand");
  if (nav && brand && brand.parentElement !== nav) {
    nav.prepend(brand);
  }
})();

// Homepage: side nav in Works; top bar only in the footer (hidden on the island).
(() => {
  const nav = document.querySelector("aside.site-nav");
  const main = document.querySelector("main");
  if (!nav || !main) return;

  if (document.body.classList.contains("page-home")) {
    const works = document.getElementById("works");
    if (!works) return;

    document.getElementById("site-home-lower")?.remove();

    const shell = document.querySelector(".site-shell");
    if (shell) {
      const parent = shell.parentNode;
      while (shell.firstChild) parent.insertBefore(shell.firstChild, shell);
      shell.remove();
    }

    if (!document.getElementById("site-home-works-band")) {
      const band = document.createElement("div");
      band.className = "site-home__works-band";
      band.id = "site-home-works-band";
      works.parentNode.insertBefore(band, works);
      band.append(nav, works);
    }

    const topNav = document.querySelector(".site-top-nav");
    const band = document.getElementById("site-home-works-band") || works;
    const island = document.getElementById("island");
    if (band && topNav) {
      const TOP_NAV_HEIGHT_FALLBACK = 83;
      let navMode = null;

      const measureTopNavHeight = () => topNav.offsetHeight || TOP_NAV_HEIGHT_FALLBACK;

      const syncHomeNavHeight = (showTopNav) => {
        document.documentElement.style.setProperty(
          "--nav-height",
          showTopNav ? `${measureTopNavHeight()}px` : "0px",
        );
      };

      const readHomeNavMode = () => {
        const bandRect = band.getBoundingClientRect();
        const stickTop = 24;
        if (bandRect.bottom > stickTop && bandRect.top < window.innerHeight) {
          return "works";
        }

        if (island) {
          const islandRect = island.getBoundingClientRect();
          if (islandRect.bottom > 0 && islandRect.top < window.innerHeight) {
            return "island";
          }
        }

        return "footer";
      };

      const setHomeNavMode = (nextMode) => {
        if (navMode === nextMode) return;
        navMode = nextMode;

        const showTopNav = nextMode === "footer";
        topNav.hidden = !showTopNav;
        topNav.setAttribute("aria-hidden", showTopNav ? "false" : "true");

        document.body.classList.toggle("home-in-works", nextMode === "works");
        document.body.classList.toggle("home-in-island", nextMode === "island");
        document.body.classList.toggle("home-off-works", nextMode === "footer");
        syncHomeNavHeight(showTopNav);

        window.dispatchEvent(
          new CustomEvent("home-nav-mode", {
            detail: { inWorks: nextMode === "works", mode: nextMode },
          }),
        );
      };

      const updateHomeNavMode = () => setHomeNavMode(readHomeNavMode());

      const observe = (el) => {
        if (!el || typeof IntersectionObserver === "undefined") return;
        new IntersectionObserver(updateHomeNavMode, {
          root: null,
          threshold: [0, 0.001, 0.01, 0.1, 1],
        }).observe(el);
      };

      observe(band);
      observe(island);
      observe(document.querySelector(".site-footer"));

      let modeRaf = 0;
      const onModeScroll = () => {
        if (modeRaf) return;
        modeRaf = requestAnimationFrame(() => {
          modeRaf = 0;
          updateHomeNavMode();
        });
      };

      setHomeNavMode(readHomeNavMode());
      window.addEventListener("scroll", onModeScroll, { passive: true });
      window.addEventListener("resize", updateHomeNavMode, { passive: true });
    }
    return;
  }

  if (!nav.parentElement?.classList.contains("site-shell")) {
    const shell = document.createElement("div");
    shell.className = "site-shell";
    nav.before(shell);
    shell.append(nav, main);
  }
})();

// Footer stays full viewport width (not only the site-shell main column).
(() => {
  const footer = document.querySelector("footer.site-footer");
  if (!footer) return;

  const shell = document.querySelector(".site-shell");
  if (shell?.contains(footer)) {
    shell.after(footer);
    return;
  }

  const main = document.querySelector("main");
  if (main?.contains(footer)) {
    main.after(footer);
  }
})();

(() => {
  const nav = document.querySelector("aside.site-nav");
  const brand = document.querySelector(".site-nav__brand");
  const topNav = document.querySelector(".site-top-nav");
  const isHome = document.body.classList.contains("page-home");

  const syncSiteNav = () => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    document.documentElement.style.setProperty("--site-nav-width", "0px");

    const inWorks = isHome && document.body.classList.contains("home-in-works");
    const inIsland = isHome && document.body.classList.contains("home-in-island");
    const offWorks = isHome && document.body.classList.contains("home-off-works");

    if (offWorks && topNav) {
      const h = topNav.offsetHeight || 83;
      document.documentElement.style.setProperty("--nav-height", `${h}px`);
      return;
    }

    if ((inWorks || inIsland) && topNav) {
      document.documentElement.style.setProperty("--nav-height", "0px");
    }

    if (inWorks && nav) {
      const brandBand = brand ? brand.offsetHeight + (mobile ? 16 : 18) : 0;
      document.documentElement.style.setProperty(
        "--nav-height",
        mobile ? `${nav.offsetHeight + brandBand}px` : "0px",
      );
      document.documentElement.style.setProperty(
        "--home-site-nav-half",
        `${nav.offsetHeight / 2}px`,
      );
      return;
    }

    if (nav) {
      document.documentElement.style.setProperty(
        "--nav-height",
        mobile ? `${nav.offsetHeight}px` : "0px",
      );
    }
  };

  syncSiteNav();
  window.addEventListener("resize", syncSiteNav, { passive: true });
  window.addEventListener("home-nav-mode", syncSiteNav);

  if (typeof ResizeObserver !== "undefined") {
    if (nav) new ResizeObserver(syncSiteNav).observe(nav);
    if (topNav) new ResizeObserver(syncSiteNav).observe(topNav);
  }
})();

const playBtn = document.querySelector(".audio-player__play");
const player = document.querySelector(".audio-player");
const playerWrap = document.querySelector(".audio-player-wrap");
const tt = document.querySelector(".tt");
const platter = document.querySelector(".tt__platter");
const audio = document.querySelector(".audio-player__audio");
const timeEl = document.querySelector(".audio-player__time");
const progressFill = document.querySelector(".audio-player__progress-fill");
const volumeRoot = document.querySelector(".audio-player__volume");
const volumeBtn = document.querySelector(".audio-player__volume-btn");
const volumeSlider = document.querySelector(".audio-player__volume-slider");

const playIcon =
  '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 2 L12 7 L3 12 Z"/></svg>';
const pauseIcon =
  '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="0.5"/><rect x="8.5" y="1" width="3.5" height="12" rx="0.5"/></svg>';

let vuFrame = null;
let savedVolume = 0.75;
let hasStartedAudio = false;
let wantsToPlay = true;
let playbackSession = 0;

function updatePlaybackUi() {
  tt?.classList.toggle("is-playing", wantsToPlay);
  player?.classList.toggle("is-playing", wantsToPlay);
  updatePlayButton(wantsToPlay);

  if (wantsToPlay) startVu();
  else stopVu();
}

async function startPlayback({ keepVisualOnFail = false } = {}) {
  if (!audio) return false;

  const session = ++playbackSession;
  wantsToPlay = true;
  updatePlaybackUi();

  try {
    await audio.play();

    if (session !== playbackSession || !wantsToPlay) {
      audio.pause();
      return false;
    }

    hasStartedAudio = true;
    return true;
  } catch {
    if (session === playbackSession && !keepVisualOnFail) {
      wantsToPlay = false;
      updatePlaybackUi();
    }
    return false;
  }
}

function stopPlayback() {
  if (!audio) return;

  playbackSession += 1;
  wantsToPlay = false;
  audio.pause();
  updatePlaybackUi();
}

async function togglePlaying(event) {
  event?.stopPropagation();

  if (!audio) {
    wantsToPlay = !wantsToPlay;
    updatePlaybackUi();
    return;
  }

  if (wantsToPlay) {
    stopPlayback();
    return;
  }

  await startPlayback();
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function updateTimeDisplay() {
  if (!audio || !timeEl) return;

  timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
}

function updateProgress() {
  if (!audio || !progressFill || !audio.duration) return;

  progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
}

function updateVolumeUi({ syncSlider = true } = {}) {
  if (!audio || !playerWrap || !volumeBtn || !volumeSlider) return;

  const isMuted = audio.muted || audio.volume === 0;
  playerWrap.classList.toggle("is-muted", isMuted);
  volumeBtn.setAttribute("aria-label", isMuted ? "Unmute" : "Mute");
  volumeBtn.setAttribute("aria-pressed", String(isMuted));

  if (syncSlider) {
    volumeSlider.value = String(isMuted ? 0 : audio.volume);
  }
}

function setVolumeLevel(level) {
  if (!audio || !volumeSlider) return;

  const clamped = Math.min(1, Math.max(0, level));

  if (clamped === 0) {
    if (audio.volume > 0) savedVolume = audio.volume;
    audio.volume = 0;
    audio.muted = true;
    volumeSlider.value = "0";
  } else {
    audio.muted = false;
    audio.volume = clamped;
    savedVolume = clamped;
    volumeSlider.value = String(clamped);
  }

  updateVolumeUi({ syncSlider: false });
}

function updatePlayButton(isPlaying) {
  if (!playBtn) return;
  playBtn.innerHTML = isPlaying ? pauseIcon : playIcon;
  playBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  platter?.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
}

function startVu() {
  const vu = document.querySelector(".tt__vu");
  if (!vu) return;

  const tick = () => {
    if (!tt?.classList.contains("is-playing")) return;

    [...vu.children].forEach((bar, i) => {
      const base = 25 + 55 * Math.abs(Math.sin(Date.now() / 260 + i * 0.7));
      bar.style.height = `${base}%`;
    });

    vuFrame = requestAnimationFrame(tick);
  };

  tick();
}

function stopVu() {
  if (vuFrame) cancelAnimationFrame(vuFrame);
  vuFrame = null;

  const vu = document.querySelector(".tt__vu");
  if (vu) [...vu.children].forEach((bar) => (bar.style.height = "18%"));
}

function toggleMute() {
  if (!audio || !volumeSlider) return;

  if (audio.muted || audio.volume === 0) {
    setVolumeLevel(savedVolume || 0.75);
  } else {
    setVolumeLevel(0);
  }
}

if (playBtn) {
  playBtn.addEventListener("click", togglePlaying);
}

if (platter) {
  platter.addEventListener("click", togglePlaying);
}

if (volumeBtn) {
  volumeBtn.addEventListener("click", toggleMute);
}

function openVolumePopover() {
  volumeRoot?.classList.add("is-open");
}

function closeVolumePopover() {
  volumeRoot?.classList.remove("is-open");
  volumeSlider?.blur();
}

if (volumeRoot) {
  volumeRoot.addEventListener("mouseenter", openVolumePopover);
  volumeRoot.addEventListener("mouseleave", closeVolumePopover);
}

if (volumeSlider && audio) {
  setVolumeLevel(Number(volumeSlider.value));

  volumeSlider.addEventListener("input", () => {
    setVolumeLevel(Number(volumeSlider.value));
  });

  volumeSlider.addEventListener("pointerdown", () => {
    openVolumePopover();
  });

  volumeSlider.addEventListener("pointerup", () => {
    requestAnimationFrame(() => {
      if (!volumeRoot?.matches(":hover")) closeVolumePopover();
    });
  });
}

if (audio) {
  audio.addEventListener("loadedmetadata", () => {
    updateTimeDisplay();
    updateProgress();
  });

  audio.addEventListener("timeupdate", () => {
    updateTimeDisplay();
    updateProgress();
  });

  audio.addEventListener("play", () => {
    hasStartedAudio = true;
  });

  updatePlaybackUi();
  updateVolumeUi();

  const heroLeft = document.querySelector(".hero__left");
  if (!heroLeft?.hidden) {
    startPlayback({ keepVisualOnFail: true });
  }
}

const cursor = document.querySelector(".hero__cursor");
const interactiveZs = document.querySelectorAll(".accent-z--interactive");
const heroAccentZ = document.querySelector(".hero__title .accent-z--interactive");
const navAccentZ = document.querySelector(".site-nav__brand .accent-z--interactive");
const restingAccentZ = heroAccentZ || navAccentZ;

function bounceZ(element) {
  element.classList.remove("is-bouncing");
  void element.offsetWidth;
  element.classList.add("is-bouncing");
}

interactiveZs.forEach((accentZ) => {
  accentZ.addEventListener("click", (event) => {
    event.preventDefault();
    bounceZ(accentZ);
  });

  accentZ.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      bounceZ(accentZ);
    }
  });

  accentZ.addEventListener("animationend", (event) => {
    if (event.animationName === "z-bounce") {
      accentZ.classList.remove("is-bouncing");
    }
  });
});

function initHeroTitleWave() {
  const title = document.querySelector(".hero__title");
  if (!title) return;

  const textNodes = [];
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.parentElement?.closest(".name-z-wrap")) {
        return NodeFilter.FILTER_REJECT;
      }

      return node.textContent.length ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });

  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  let letterIndex = 0;

  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();

    [...node.textContent].forEach((char) => {
      if (char === " ") {
        fragment.appendChild(document.createTextNode(" "));
        return;
      }

      if (/\s/.test(char)) return;

      const span = document.createElement("span");
      span.className = "hero__title-letter";
      span.dataset.index = String(letterIndex);
      span.textContent = char;
      fragment.appendChild(span);
      letterIndex += 1;
    });

    node.parentNode.replaceChild(fragment, node);
  });

  const letters = [...title.querySelectorAll(".hero__title-letter")];

  letters.forEach((letter) => {
    letter.addEventListener("mouseenter", () => {
      const hoveredIndex = Number(letter.dataset.index);

      letters.forEach((target) => {
        const distance = Math.abs(Number(target.dataset.index) - hoveredIndex);
        target.style.animationDelay = `${distance * 0.055}s`;
        target.classList.remove("is-waving");
        void target.offsetWidth;
        target.classList.add("is-waving");
      });
    });

    letter.addEventListener("animationend", (event) => {
      if (event.animationName === "hero-letter-wave") {
        letter.classList.remove("is-waving");
      }
    });
  });
}

if (!document.body.classList.contains("page-home")) {
  initHeroTitleWave();
}

if (cursor) {
  let hasPointer = false;
  let rafId = 0;
  let nextX = 0;
  let nextY = 0;

  function placeAt(x, y) {
    cursor.style.transform = `translate(${x}px, ${y}px)`;
  }

  function schedulePlace(x, y) {
    nextX = x;
    nextY = y;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      placeAt(nextX, nextY);
    });
  }

  function followPointer(x, y) {
    if (x == null || y == null) return;
    hasPointer = true;
    schedulePlace(x, y);
    cursor.classList.add("is-visible");
  }

  function positionOnZ() {
    if (hasPointer || !restingAccentZ) return;

    const zRect = restingAccentZ.getBoundingClientRect();
    placeAt(zRect.right - 2, zRect.top + zRect.height * 0.72);
    cursor.classList.add("is-visible");
  }

  function onPointerEvent(event) {
    followPointer(event.clientX, event.clientY);
  }

  function onTouchEvent(event) {
    const point = event.touches?.[0] ?? event.changedTouches?.[0];
    if (!point) return;
    followPointer(point.clientX, point.clientY);
  }

  function onMouseLeave() {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cursor.classList.remove("is-visible");
    }
  }

  window.addEventListener("pointerdown", onPointerEvent, { passive: true });
  window.addEventListener("pointermove", onPointerEvent, { passive: true });
  // Fallback for browsers without Pointer Events
  window.addEventListener("touchstart", onTouchEvent, { passive: true });
  window.addEventListener("touchmove", onTouchEvent, { passive: true });
  document.documentElement.addEventListener("mouseleave", onMouseLeave);

  window.addEventListener("resize", positionOnZ);
  window.addEventListener("load", positionOnZ);
  positionOnZ();
}

const dotsRoot = document.querySelector(".tt__dots");
const faderSlotsRoot = document.querySelector(".tt__fader-slots");
const fadersRoot = document.querySelector(".tt__faders");
const chipsRoot = document.querySelector(".tt__dock-chips");
const groovesRoot = document.querySelector(".tt__grooves");
const vuRoot = document.querySelector(".tt__vu");

if (dotsRoot) {
  for (let c = 0; c < 13; c++) {
    for (let r = 0; r < 15; r++) {
      const dot = document.createElement("span");
      dot.className = "tt__dot";
      dot.style.left = `${(3.363 + c * 3.606).toFixed(3)}px`;
      dot.style.top = `${(7.5 + r * 3.606).toFixed(3)}px`;
      dotsRoot.appendChild(dot);
    }
  }
}

if (faderSlotsRoot) {
  for (let i = 0; i < 3; i++) {
    const slot = document.createElement("span");
    slot.className = "tt__fader-slot";
    faderSlotsRoot.appendChild(slot);
  }
}

if (fadersRoot) {
  const FADER_SLOT_TOP = 5;
  const FADER_SLOT_HEIGHT = 28;
  const FADER_MIN_TOP = FADER_SLOT_TOP + (34 / 300) * FADER_SLOT_HEIGHT;
  const FADER_MAX_CAP_TOP = FADER_SLOT_TOP + (180 / 300) * FADER_SLOT_HEIGHT;

  const faders = [
    {
      trackLeft: "4.088px",
      capLeft: "3.173px",
      capTop: FADER_SLOT_TOP + (40 / 300) * FADER_SLOT_HEIGHT,
      grad:
        "linear-gradient(180deg, rgb(26,25,30) 17.5%, rgb(73,113,255) 27.37%, rgb(99,73,255) 94.79%)",
    },
    {
      trackLeft: "11.755px",
      capLeft: "10.84px",
      capTop: FADER_SLOT_TOP + (96 / 300) * FADER_SLOT_HEIGHT,
      grad:
        "linear-gradient(180deg, rgb(26,25,30) 37.53%, rgb(255,73,73) 47.23%, rgb(224,33,21) 100%)",
    },
    {
      trackLeft: "19.422px",
      capLeft: "18.507px",
      capTop: FADER_SLOT_TOP + (128 / 300) * FADER_SLOT_HEIGHT,
      grad:
        "linear-gradient(180deg, rgb(26,25,30) 58.23%, rgb(42,216,112) 66.27%, rgb(0,200,104) 100%)",
    },
  ];

  function bindFaderCapDrag(cap) {
    cap.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      cap.classList.add("is-dragging");

      const startY = event.clientY;
      const startTop = parseFloat(cap.style.top);

      function onMove(moveEvent) {
        let nextTop = startTop + (moveEvent.clientY - startY);
        nextTop = Math.max(FADER_MIN_TOP, Math.min(FADER_MAX_CAP_TOP, nextTop));
        cap.style.top = `${nextTop}px`;
      }

      function onUp() {
        cap.classList.remove("is-dragging");
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  faders.forEach((fader) => {
    const track = document.createElement("span");
    track.className = "tt__fader-track";
    track.style.left = fader.trackLeft;
    track.style.top = `${FADER_MIN_TOP}px`;
    track.style.background = fader.grad;
    fadersRoot.appendChild(track);

    const cap = document.createElement("span");
    cap.className = "tt__fader-cap";
    cap.style.left = fader.capLeft;
    cap.style.top = `${fader.capTop}px`;
    bindFaderCapDrag(cap);
    fadersRoot.appendChild(cap);
  });
}

if (chipsRoot) {
  const ledStates = [false, true, true, true, true, true];

  ledStates.forEach((isOn) => {
    const el = document.createElement("span");
    el.className = `tt__chip tt__chip--${isOn ? "on" : "off"}`;
    el.dataset.on = String(isOn);
    el.addEventListener("click", () => {
      const nextOn = el.dataset.on !== "true";
      el.dataset.on = String(nextOn);
      el.classList.toggle("tt__chip--on", nextOn);
      el.classList.toggle("tt__chip--off", !nextOn);
    });
    chipsRoot.appendChild(el);
  });
}

const transportPlayBtn = document.querySelector(".tt__transport-btn--play");
const transportStopBtn = document.querySelector(".tt__transport-btn--stop");

if (transportPlayBtn) {
  transportPlayBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!wantsToPlay) startPlayback();
  });
}

if (transportStopBtn) {
  transportStopBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    stopPlayback();
  });
}

if (groovesRoot) {
  const platterScale = 100 / 585.6;

  for (let d = 200; d <= 576; d += 15) {
    const groove = document.createElement("span");
    const size = d * platterScale;
    groove.className = "tt__groove";
    groove.style.width = `${size}px`;
    groove.style.height = `${size}px`;
    groovesRoot.appendChild(groove);
  }
}

if (vuRoot) {
  for (let i = 0; i < 14; i++) {
    const bar = document.createElement("span");
    bar.className = "tt__vu-bar";
    vuRoot.appendChild(bar);
  }
}

const deckTicksRoot = document.querySelector(".tt__deck-ticks");

if (deckTicksRoot) {
  const tickCount = 29;
  const startAngle = -152;
  const endAngle = -28;

  for (let i = 0; i < tickCount; i++) {
    const tick = document.createElement("span");
    const angle = startAngle + (i / (tickCount - 1)) * (endAngle - startAngle);
    tick.className = "tt__deck-tick";
    if (i % 4 === 0) tick.classList.add("tt__deck-tick--major");
    tick.style.transform = `rotate(${angle}deg)`;
    deckTicksRoot.appendChild(tick);
  }
}

const cordPath = document.querySelector(".tt__cord-path");

if (cordPath) {
  const leftX = 25.84;
  const rightX = 56.971 + 161.058 / 3;
  const plugY = 33.2;
  const steps = 52;
  const parts = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = leftX + (rightX - leftX) * t;
    const arc = -13.5 * Math.sin(Math.PI * t);
    const jitter =
      Math.sin(i * 3.17) * 1.35 +
      Math.cos(i * 5.23) * 0.95 +
      Math.sin(i * 8.11) * 0.55 +
      Math.cos(i * 11.7) * 0.35;
    const y = plugY + arc + jitter;
    parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  cordPath.setAttribute("d", parts.join(" "));
}

// Page skeleton loader. Featured Works is the homepage hero, so nothing covers it.
(() => {
  if (document.body.classList.contains("page-home")) {
    const openWorks = () => location.hash === "#works";

    const scrollToFeaturedWorks = () => {
      if (!openWorks()) return;
      const works = document.getElementById("works");
      if (!works) return;
      works.scrollIntoView({ block: "start" });
    };

    document.getElementById("page-loader")?.remove();
    document.body.classList.remove("is-loading", "welcome-open");
    document.body.style.top = "";
    document.body.classList.add("is-ready");
    document.getElementById("welcome-panel")?.classList.remove("is-open");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!openWorks()) {
      window.scrollTo(0, 0);
    }
    window.addEventListener(
      "pageshow",
      () => {
        document.body.classList.remove("welcome-open");
        document.body.style.top = "";
        document.getElementById("welcome-panel")?.classList.remove("is-open");
        if (openWorks()) {
          requestAnimationFrame(() => scrollToFeaturedWorks());
        } else {
          window.scrollTo(0, 0);
        }
        requestAnimationFrame(() => window.__island?.resize());
      },
      { passive: true },
    );
  window.addEventListener("load", () => {
      if (openWorks()) scrollToFeaturedWorks();
      else window.scrollTo(0, 0);
    }, { once: true, passive: true });
    window.addEventListener("hashchange", scrollToFeaturedWorks);
    const worksNavSelector =
      '.site-nav__links a[href="#works"], .site-nav__links a[href*="#works"], .site-top-nav__links a[href="#works"], .site-top-nav__links a[href*="#works"]';
    document.querySelectorAll(worksNavSelector).forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        history.pushState(null, "", "#works");
        scrollToFeaturedWorks();
      });
    });
    return;
  }

  const loader = document.getElementById("page-loader");
  if (!loader) {
    document.body.classList.remove("is-loading");
    return;
  }

  let dismissed = false;
  const entrance = loader.querySelector(".page-loader__entrance");

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
    loader.classList.add("is-done");
    loader.setAttribute("aria-busy", "false");

    const cleanup = () => {
      loader.remove();
    };

    loader.addEventListener("transitionend", cleanup, { once: true });
    window.setTimeout(cleanup, 500);
  };

  if (entrance) {
    entrance.remove();
    dismiss();
    return;
  }

  const isCaseStudy = document.body.classList.contains("page-case-study");
  const minDelay = new Promise((resolve) =>
    window.setTimeout(resolve, isCaseStudy ? 600 : 2200),
  );
  const fontsReady = document.fonts?.ready ?? Promise.resolve();

  const reveal = () => {
    Promise.all([minDelay, fontsReady]).then(dismiss);
  };

  if (document.readyState === "complete") {
    reveal();
  } else {
    window.addEventListener("load", reveal, { once: true });
  }

  window.setTimeout(dismiss, isCaseStudy ? 1400 : 3500);
})();

if (document.body.classList.contains("page-case-study")) {
  document.querySelectorAll(".case-study__back").forEach((back) => {
    back.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      const href = back.getAttribute("href");
      if (!href) return;

      document.getElementById("page-loader")?.remove();
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");

      try {
        window.location.assign(new URL(href, window.location.href).href);
      } catch {
        window.location.assign(href);
      }

      event.preventDefault();
    });
  });
}

// Case study sidebar — scroll-spy + dot marker on active TOC link
const caseStudyNav = document.querySelector(".case-study__nav");
const caseStudyToc = document.querySelector(".case-study__toc");

if (caseStudyNav && caseStudyToc) {
  const tocLinks = [...caseStudyToc.querySelectorAll('a[href^="#"]')];

  let activeId = null;
  let ticking = false;

  const setActive = (id) => {
    activeId = id;
    tocLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const sectionEntries = tocLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      if (!id) return null;
      const el = document.getElementById(id);
      return el ? { id, el } : null;
    })
    .filter(Boolean);

  const navOffset = () => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--nav-height");
    const navHeight = Number.parseFloat(raw) || 83;
    const isMobileNav = window.matchMedia("(max-width: 767px)").matches;
    return navHeight + (isMobileNav ? 56 : 32);
  };

  const updateActiveFromScroll = () => {
    ticking = false;
    if (!sectionEntries.length) return;

    const line = navOffset() + 32;
    let currentId = sectionEntries[0].id;

    for (const { id, el } of sectionEntries) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= line) currentId = id;
    }

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (nearBottom) {
      currentId = sectionEntries[sectionEntries.length - 1].id;
    }

    if (currentId !== activeId) setActive(currentId);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateActiveFromScroll);
  };

  tocLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href")?.slice(1);
      if (id) setActive(id);
    });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  const hashId = location.hash?.slice(1);
  if (hashId && sectionEntries.some((s) => s.id === hashId)) {
    setActive(hashId);
  } else {
    updateActiveFromScroll();
  }
}

// Case study iteration pill switcher
document.querySelectorAll("[data-case-study-pills]").forEach((root) => {
  const tabs = [...root.querySelectorAll("[data-pill]")];
  const panels = [...root.querySelectorAll("[data-pill-panel]")];

  const activate = (id) => {
    tabs.forEach((tab) => {
      const selected = tab.dataset.pill === id;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.pillPanel !== id;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activate(tab.dataset.pill);
      tab.blur();
    });

    tab.addEventListener("keydown", (event) => {
      const index = tabs.indexOf(tab);
      let next = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = tabs.length - 1;
      }
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      activate(tabs[next].dataset.pill);
    });
  });

  const initial =
    tabs.find((tab) => tab.classList.contains("is-active"))?.dataset.pill ||
    tabs[0]?.dataset.pill;
  if (initial) activate(initial);
});

// Case study analysis-item accordions — multiple can be open;
// unified card when all closed, split cards when any are open.
document.querySelectorAll("[data-case-study-accordions]").forEach((group) => {
  const items = [...group.querySelectorAll("details.case-study__accordion")];

  const syncSplit = () => {
    group.classList.toggle(
      "is-split",
      items.some((item) => item.open)
    );
  };

  items.forEach((item) => {
    const summary = item.querySelector("summary");
    if (!summary) return;

    // Prevent focus ring on pointer click; keyboard focus still works via Tab/Enter.
    summary.addEventListener("mousedown", (event) => {
      if (event.detail > 0) event.preventDefault();
    });

    item.addEventListener("toggle", () => {
      syncSplit();
      if (document.activeElement === summary) summary.blur();
    });
  });

  syncSplit();
});

// Custom button accordions (avoids native <summary> focus outline).
// Multiple can be open at once.
document.querySelectorAll("[data-case-study-disclosures]").forEach((group) => {
  const items = [...group.querySelectorAll(".case-study__accordion")];

  const syncSplit = () => {
    group.classList.toggle(
      "is-split",
      items.some((item) => item.classList.contains("is-open"))
    );
  };

  const setOpen = (item, open) => {
    const summary = item.querySelector(".case-study__accordion-summary");
    const body = item.querySelector(".case-study__accordion-body");
    item.classList.toggle("is-open", open);
    if (summary) summary.setAttribute("aria-expanded", open ? "true" : "false");
    if (body) body.hidden = !open;
  };

  items.forEach((item) => {
    const summary = item.querySelector(".case-study__accordion-summary");
    if (!summary) return;

    summary.addEventListener("mousedown", (event) => {
      if (event.detail > 0) event.preventDefault();
    });

    summary.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      setOpen(item, willOpen);
      syncSplit();
      summary.blur();

      if (willOpen) {
        // Wait a frame so the opened panel lays out before scrolling.
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        requestAnimationFrame(() => {
          item.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start",
          });
        });
      }
    });
  });

  syncSplit();
});

// Case study arch — scroll-linked title/panel motion (after load enter)
(() => {
  const arch = document.querySelector(".case-arch");
  if (!arch) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const rect = arch.getBoundingClientRect();
    const height = Math.max(arch.offsetHeight, 1);
    // 0 at top of page / arch fully visible; 1 once mostly scrolled past
    const progress = Math.min(1, Math.max(0, -rect.top / (height * 0.7)));
    arch.style.setProperty("--arch-scroll", progress.toFixed(4));
    arch.classList.toggle("is-scrolling", progress > 0.01);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  if (document.body.classList.contains("is-ready")) {
    update();
  } else {
    const readyObserver = new MutationObserver(() => {
      if (!document.body.classList.contains("is-ready")) return;
      readyObserver.disconnect();
      window.setTimeout(update, 1400);
    });
    readyObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
})();

// Beem home widget embed — match frame height to scaled prototype content
(() => {
  const embeds = Array.from(document.querySelectorAll("[data-beem-proto-embed]"));
  if (!embeds.length) return;

  const applyHeight = (embed, height) => {
    // Grow with prototype content (e.g. expand-all accordion) — no viewport cap.
    const next = `${Math.ceil(height)}px`;
    embed.style.height = next;
    embed.style.minHeight = next;
    embed.style.maxHeight = "none";
    embed.style.aspectRatio = "unset";
  };

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || data.type !== "beem-proto-size" || typeof data.height !== "number") return;
    if (!Number.isFinite(data.height) || data.height <= 0) return;

    embeds.forEach((embed) => {
      const frame = embed.querySelector("iframe");
      if (!frame || frame.contentWindow !== event.source) return;
      applyHeight(embed, data.height);
    });
  });

  // Ask already-loaded frames to re-report size (e.g. after bfcache / late listeners)
  embeds.forEach((embed) => {
    const frame = embed.querySelector("iframe");
    if (!frame) return;
    frame.addEventListener("load", () => {
      try {
        frame.contentWindow?.postMessage({ type: "beem-proto-request-size" }, "*");
      } catch {
        /* ignore */
      }
    });
  });
})();

// Case study image carousels (e.g. fund-flow default → hover → click)
document.querySelectorAll("[data-case-study-carousel]").forEach((root) => {
  const slides = [...root.querySelectorAll(".case-study__carousel-slide")];
  if (slides.length < 2) return;

  const labelEl = root.querySelector("[data-carousel-label]");
  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const dotsWrap = root.querySelector("[data-carousel-dots]");
  const syncTextEls = root.hasAttribute("data-carousel-sync-text")
    ? [...root.parentElement.querySelectorAll("[data-carousel-text]")]
    : [];
  let index = Math.max(
    0,
    slides.findIndex((slide) => slide.classList.contains("is-active"))
  );

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "case-study__carousel-dot";
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dotsWrap?.appendChild(dot);
    return dot;
  });

  const goTo = (nextIndex) => {
    index = Math.max(0, Math.min(slides.length - 1, nextIndex));
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("is-active", active);
      slide.hidden = !active;
    });
    syncTextEls.forEach((textEl, i) => {
      const active = i === index;
      textEl.classList.toggle("is-active", active);
      textEl.hidden = !active;
    });
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });
    if (labelEl) {
      labelEl.textContent = slides[index].dataset.label || `Slide ${index + 1}`;
    }
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === slides.length - 1;
  };

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    }
  });

  goTo(index);
});

/* Hero award: peel off as the next section scrolls past it */
(() => {
  if (!document.body.classList.contains("page-home")) return;

  const wrap = document.querySelector(".works__award .hero__award-wrap");
  if (!wrap) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cover =
    document.querySelector(".works__roles") ||
    document.querySelector(".works__list") ||
    document.querySelector("#works");

  const syncAwardPeel = () => {
    if (reduceMotion.matches) {
      wrap.style.setProperty("--peel", "0");
      return;
    }

    const rect = wrap.getBoundingClientRect();
    const coverTop = cover ? cover.getBoundingClientRect().top : window.innerHeight;
    const start = rect.bottom;
    const end = rect.top;
    const span = Math.max(1, start - end);
    const peel = Math.min(1, Math.max(0, (start - coverTop) / span));
    wrap.style.setProperty("--peel", peel.toFixed(4));
  };

  let awardScrollRaf = 0;
  const onAwardScroll = () => {
    if (awardScrollRaf) return;
    awardScrollRaf = requestAnimationFrame(() => {
      awardScrollRaf = 0;
      syncAwardPeel();
    });
  };
  syncAwardPeel();
  window.addEventListener("scroll", onAwardScroll, { passive: true });
  window.addEventListener("resize", syncAwardPeel, { passive: true });
  reduceMotion.addEventListener("change", syncAwardPeel);
})();

/* Looping product demos: autoplay muted loops; covers always run; others play in view */
(() => {
  const DEMO_VIDEO_SELECTOR =
    ".works__shot--video video, .works__cover-video, .folder__cover-video, .case-study__hero-video video, .case-study__product-demo video";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointer = window.matchMedia("(hover: none) and (pointer: coarse)");

  const isLoopingCover = (video) =>
    video.classList.contains("works__cover-video") || video.classList.contains("folder__cover-video");

  const isSectionHero = (video) => Boolean(video.closest(".case-study__hero-video--section"));

  const isAlwaysLoop = (video) => isLoopingCover(video) || isSectionHero(video);

  const playVideo = (video) => {
    if (reduceMotion.matches && !isLoopingCover(video)) {
      video.pause();
      return;
    }
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.controls = false;
    video.setAttribute("muted", "");
    video.setAttribute("loop", "");
    video.setAttribute("autoplay", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.removeAttribute("controls");
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  };

  const wireVideo = (video) => {
    if (video.dataset.demoVideoWired === "1") return;
    video.dataset.demoVideoWired = "1";
    const retry = () => playVideo(video);
    const onPlaying = () => {
      video.removeAttribute("poster");
      video.classList.add("is-playing");
    };
    video.addEventListener("loadeddata", retry);
    video.addEventListener("loadedmetadata", retry);
    video.addEventListener("canplay", retry);
    video.addEventListener("canplaythrough", retry);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("timeupdate", () => {
      if (video.currentTime > 0.05) onPlaying();
    });
    video.addEventListener("stalled", retry);
    video.addEventListener("waiting", retry);
    video.addEventListener("ended", () => {
      if (reduceMotion.matches && !isLoopingCover(video)) return;
      video.currentTime = 0;
      playVideo(video);
    });
  };

  const queryDemoVideos = () => document.querySelectorAll(DEMO_VIDEO_SELECTOR);

  const kickCoverVideos = () => {
    document.querySelectorAll(".works__cover-video, .folder__cover-video").forEach((video) => {
      wireVideo(video);
      playVideo(video);
    });
  };

  const kickAllDemoVideos = () => {
    queryDemoVideos().forEach((video) => {
      wireVideo(video);
      playVideo(video);
    });
  };

  const isInViewport = (video) => {
    const rect = video.getBoundingClientRect();
    const h = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    return h > 0 && h / Math.max(rect.height, 1) >= 0.15;
  };

  const syncReduceMotion = () => {
    queryDemoVideos().forEach((video) => {
      if (reduceMotion.matches && !isLoopingCover(video)) {
        video.pause();
        return;
      }
      if (isAlwaysLoop(video) || isInViewport(video)) {
        playVideo(video);
      }
    });
  };

  const bootstrap = () => {
    const videos = queryDemoVideos();
    if (!videos.length) return;

    videos.forEach(wireVideo);
    kickCoverVideos();

    const kickSectionHeros = () => {
      document.querySelectorAll(".case-study__hero-video--section video").forEach((video) => {
        wireVideo(video);
        playVideo(video);
      });
    };

    const heroVideos = document.querySelectorAll(".case-study__hero-video video");
    if (heroVideos.length) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      const jumpToOverview = location.hash === "#overview";
      if (jumpToOverview) {
        const overview = document.getElementById("overview");
        if (overview) {
          requestAnimationFrame(() => {
            overview.scrollIntoView({ block: "start" });
            kickSectionHeros();
          });
        }
      } else if (!location.hash) {
        window.scrollTo(0, 0);
      }
      const kickHeros = () => kickSectionHeros();
      heroVideos.forEach((heroVideo) => {
        if (heroVideo.readyState >= 2) playVideo(heroVideo);
        else heroVideo.addEventListener("loadeddata", () => playVideo(heroVideo), { once: true });
      });
      document.body.addEventListener(
        "transitionend",
        (event) => {
          if (event.target?.id === "page-loader" || event.target?.classList?.contains("page-loader")) {
            kickHeros();
          }
        },
        { passive: true },
      );
      window.addEventListener(
        "hashchange",
        () => {
          if (location.hash === "#overview") kickSectionHeros();
        },
        { passive: true },
      );
    }

    const sectionHeroVideos = [...videos].filter(isSectionHero);
    const scrollVideos = [...videos].filter((v) => !isAlwaysLoop(v));

    if ("IntersectionObserver" in window && sectionHeroVideos.length) {
      const heroMargin = coarsePointer.matches ? "0px 0px 35% 0px" : "0px 0px 20% 0px";
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) playVideo(video);
            else if (entry.intersectionRatio <= 0) video.pause();
          });
        },
        { threshold: [0, 0.05, 0.12, 0.25], rootMargin: heroMargin },
      );
      sectionHeroVideos.forEach((video) => heroObserver.observe(video));
    }

    if ("IntersectionObserver" in window && scrollVideos.length) {
      const rootMargin = coarsePointer.matches ? "0px 0px 15% 0px" : "0px";
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) playVideo(video);
            else video.pause();
          });
        },
        { threshold: coarsePointer.matches ? [0, 0.08, 0.2] : [0, 0.15, 0.35], rootMargin },
      );
      scrollVideos.forEach((video) => observer.observe(video));
    } else if (scrollVideos.length) {
      scrollVideos.forEach(playVideo);
    }

    kickSectionHeros();
  };

  bootstrap();

  window.addEventListener(
    "load",
    () => {
      kickCoverVideos();
      kickAllDemoVideos();
    },
    { once: true },
  );

  const worksSection = document.getElementById("works");
  if (worksSection && "MutationObserver" in window) {
    const worksVideoObserver = new MutationObserver(() => kickCoverVideos());
    worksVideoObserver.observe(worksSection, { childList: true, subtree: true });
  }

  if (document.body.classList.contains("is-ready")) {
    kickCoverVideos();
  } else {
    const readyObserver = new MutationObserver(() => {
      if (!document.body.classList.contains("is-ready")) return;
      readyObserver.disconnect();
      kickAllDemoVideos();
    });
    readyObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    kickCoverVideos();
    queryDemoVideos().forEach((video) => {
      if (isLoopingCover(video)) return;
      if (isSectionHero(video) && isInViewport(video)) {
        playVideo(video);
        return;
      }
      if (isInViewport(video)) playVideo(video);
    });
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) kickAllDemoVideos();
  });

  const unlockOnTouch = () => kickCoverVideos();
  let touchUnlockTick = 0;
  document.addEventListener(
    "touchstart",
    () => {
      unlockOnTouch();
      if (touchUnlockTick < 4) {
        touchUnlockTick += 1;
        window.setTimeout(unlockOnTouch, 80 * touchUnlockTick);
      }
    },
    { passive: true },
  );

  document.querySelectorAll(".works__item--has-cover-video .works__card-stage").forEach((stage) => {
    const item = stage.closest(".works__item--has-cover-video");
    const href = item?.dataset?.worksHref;
    const cover = stage.querySelector(".works__cover-video, .folder__cover-video");
    const playCover = () => {
      if (!cover) return;
      wireVideo(cover);
      playVideo(cover);
    };
    if (cover && coarsePointer.matches) {
      stage.addEventListener("touchstart", playCover, { passive: true });
    }
    if (!href) return;
    const go = () => {
      window.location.assign(href);
    };
    stage.addEventListener("click", (event) => {
      if (event.target.closest(".works__card-link--title")) return;
      playCover();
      go();
    });
    stage.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        playCover();
        go();
      }
    });
  });

  if (coarsePointer.matches) {
    if ("IntersectionObserver" in window) {
      const coverObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (!entry.isIntersecting || entry.intersectionRatio < 0.12) return;
            wireVideo(video);
            playVideo(video);
          });
        },
        { threshold: [0, 0.12, 0.25, 0.45], rootMargin: "0px 0px 8% 0px" },
      );
      document.querySelectorAll(".works__cover-video, .folder__cover-video").forEach((video) => {
        coverObserver.observe(video);
      });
    }

    let scrollKick = 0;
    window.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(scrollKick);
        scrollKick = window.setTimeout(kickCoverVideos, 100);
      },
      { passive: true },
    );
    let coverWatch = 0;
    const watchCovers = () => {
      if (document.hidden) return;
      document.querySelectorAll(".works__cover-video, .folder__cover-video").forEach((video) => {
        wireVideo(video);
        if (video.paused || video.currentTime === 0) playVideo(video);
      });
      document.querySelectorAll(".case-study__hero-video--section video").forEach((video) => {
        if (isInViewport(video)) playVideo(video);
      });
      coverWatch = window.setTimeout(watchCovers, 900);
    };
    watchCovers();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        kickCoverVideos();
        document.querySelectorAll(".case-study__hero-video--section video").forEach((video) => {
          if (isInViewport(video)) playVideo(video);
        });
      }
    });
  }

  reduceMotion.addEventListener("change", syncReduceMotion);
})();

/* Venue clicks open one page: Welcome Centre is About, Café is Contact, Gallery is Works. */
(() => {
  const panel = document.getElementById("welcome-panel");
  if (!panel || !document.body.classList.contains("page-home")) return;

  const pages = panel.querySelector(".welcome-panel__pages");
  const scroll = panel.querySelector(".welcome-panel__scroll");
  const closeBtn = panel.querySelector(".welcome-panel__close");
  const hero = document.querySelector(".hero.hero--island");
  const venuePage = {
    "grand-salon": "about",
    "la-douceur": "works",
    "blue-bookshop": "contact",
  };
  const labels = { about: "About", contact: "Contact", works: "Works" };
  const hrefs = { about: "about.html", contact: "contact.html", works: "#works" };
  const built = new Map();
  let shown = null;
  let pageScrollAtOpen = 0;

  const ABOUT_PANEL_CHARS = 100;

  const patchAboutPanel = (root) => {
    const cap = root.querySelector(".about-page__award-caption");
    if (cap) {
      cap.textContent = cap.textContent.replace(/,?\s*York University\s*/gi, "").trim();
    }
    root.querySelectorAll(".about-page__award-figure img").forEach((img) => {
      if (img.alt) img.alt = img.alt.replace(/,?\s*York University\s*/gi, "");
    });
    const body = root.querySelector(".about-page__body");
    const paragraphs = body ? [...body.querySelectorAll("p")] : [];
    paragraphs.forEach((p, i) => {
      if (i > 0) {
        p.remove();
        return;
      }
      const text = p.textContent.trim().replace(/\s+/g, " ");
      if (text.length > ABOUT_PANEL_CHARS) {
        p.textContent = `${text.slice(0, ABOUT_PANEL_CHARS).trimEnd()}...`;
      }
    });
    const actions = root.querySelector(".about-page__actions");
    const primary = actions?.querySelector(".about-page__link--primary");
    const secondary = actions?.querySelector(
      ".about-page__link:not(.about-page__link--primary)",
    );
    if (primary) {
      primary.textContent = "Read more";
      primary.href = "about.html";
      primary.removeAttribute("target");
      primary.removeAttribute("rel");
    }
    if (secondary) {
      secondary.textContent = "LinkedIn";
      secondary.href = "https://www.linkedin.com/in/rebeccaempowers/";
      secondary.target = "_blank";
      secondary.rel = "noopener noreferrer";
    }
    if (actions && primary && secondary) {
      actions.replaceChildren(primary, secondary);
    }
    return root;
  };

  const snapScroll = (top) => {
    window.scrollTo({ top, left: 0, behavior: "instant" });
  };

  const syncBelowHero = () => {
    const open = document.body.classList.contains("welcome-open");
    if (!open || !hero) {
      document.body.classList.remove("welcome-below-hero");
      return;
    }
    const heroClearing =
      hero.getBoundingClientRect().bottom < window.innerHeight - 8;
    document.body.classList.toggle("welcome-below-hero", window.scrollY > 8 || heroClearing);
  };

  const CLOSE_MS = 760;

  const setOpen = (open) => {
    if (open) {
      pageScrollAtOpen = window.scrollY;
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      document.body.classList.add("welcome-open");
      syncBelowHero();
      closeBtn.focus();
      window.dispatchEvent(new CustomEvent("welcome-panel-change", { detail: { open: true } }));
      requestAnimationFrame(() => window.__island?.resize());
      return;
    }

    scroll.scrollTop = 0;
    snapScroll(pageScrollAtOpen);
    // Keep .is-open so the panel stays pinned to the hero's right edge while the island widens.
    document.body.classList.add("welcome-closing");

    let finished = false;
    const finishClose = () => {
      if (finished) return;
      finished = true;
      panel.style.transition = "none";
      if (hero) hero.style.transition = "none";
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      document.body.classList.remove("welcome-open", "welcome-closing", "welcome-below-hero");
      snapScroll(pageScrollAtOpen);
      requestAnimationFrame(() => {
        panel.style.transition = "";
        if (hero) hero.style.transition = "";
        window.dispatchEvent(new CustomEvent("welcome-panel-change", { detail: { open: false } }));
        window.__island?.resize();
      });
    };

    const onHeroTransitionEnd = (event) => {
      if (event.target !== hero || event.propertyName !== "width") return;
      finishClose();
    };
    hero?.addEventListener("transitionend", onHeroTransitionEnd, { once: true });
    window.setTimeout(finishClose, CLOSE_MS);
  };

  const fetchSection = async (url, selector) => {
    const html = await fetch(url).then((response) => {
      if (!response.ok) throw new Error(response.statusText);
      return response.text();
    });
    const node = new DOMParser().parseFromString(html, "text/html").querySelector(selector);
    if (!node) throw new Error("missing page");
    return node;
  };

  const uniquifyIds = (root) => {
    const owned = [...root.querySelectorAll("[id]")];
    const map = new Map(owned.map((el) => [el.id, `panel-${el.id}`]));
    owned.forEach((el) => {
      el.id = map.get(el.id);
    });
    root.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (!attr.value.includes("#")) return;
        const next = attr.value.replace(/#([\w-]+)/g, (match, id) => (map.has(id) ? `#${map.get(id)}` : match));
        if (next !== attr.value) attr.value = next;
      });
    });
  };

  const buildWorks = () => {
    const featured = document.querySelector("main > .works");
    if (!featured) throw new Error("missing works");
    const wrap = document.createElement("div");
    wrap.className = "welcome-panel__works";
    const copy = featured.cloneNode(true);
    uniquifyIds(copy);
    wrap.append(copy);
    return wrap;
  };

  const ensure = async (key) => {
    if (built.has(key)) return built.get(key);
    let node;
    if (key === "about") {
      node = patchAboutPanel(await fetchSection("about.html?v=about-cta1", ".about-page"));
    }
    else if (key === "contact") {
      node = await fetchSection("contact.html", ".contact-page");
      const calendar = node.querySelector("#booking-calendar");
      const iframe = node.querySelector("#booking-iframe");
      if (calendar && iframe && !iframe.src.replace(/about:blank$/, "")) calendar.classList.add("is-fallback");
    } else node = buildWorks();
    built.set(key, node);
    return node;
  };

  const showError = (key) => {
    const note = document.createElement("p");
    note.className = "welcome-panel__error";
    const link = document.createElement("a");
    link.href = hrefs[key];
    link.textContent = labels[key];
    note.append(`${labels[key]} couldn’t be opened. `, link);
    pages.replaceChildren(note);
  };

  const show = async (key) => {
    setOpen(true);
    panel.setAttribute("aria-label", labels[key]);
    if (shown === key && built.has(key) && pages.contains(built.get(key))) {
      scroll.scrollTop = 0;
      return;
    }
    shown = key;
    try {
      const node = await ensure(key);
      if (shown !== key) return;
      pages.replaceChildren(node);
      scroll.scrollTop = 0;
    } catch (error) {
      built.delete(key);
      if (shown !== key) return;
      showError(key);
    }
  };

  window.addEventListener("island-venue", (event) => {
    const key = venuePage[event.detail?.id];
    if (key) show(key);
  });
  closeBtn.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    },
    true,
  );
  panel.addEventListener("click", (event) => {
    if (event.target === closeBtn || closeBtn.contains(event.target)) return;
    event.stopPropagation();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) setOpen(false);
  });

  // Wheel on the panel scrolls panel content only; the island forwards wheel on the left to the page.
  panel.addEventListener(
    "wheel",
    (event) => {
      if (!panel.classList.contains("is-open")) return;
      event.preventDefault();
      event.stopPropagation();
      scroll.scrollTop += event.deltaY;
    },
    { passive: false, capture: true },
  );

  window.addEventListener("scroll", syncBelowHero, { passive: true });
  window.addEventListener("resize", syncBelowHero, { passive: true });
})();

