(function () {
  "use strict";

  const CONTENT = window.PARTY_CONTENT;
  if (!CONTENT) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Color palette for balloons, candles, and confetti
  const PASTEL_MAP = {
    peach: { fill: "#FFD6BA", stroke: "#E8996D" },
    sky: { fill: "#BEE7F8", stroke: "#6EBBE0" },
    mint: { fill: "#C6F3DF", stroke: "#69C99F" },
    lemon: { fill: "#FFF1A8", stroke: "#E2BE43" },
    lavender: { fill: "#E2D4FF", stroke: "#A88AEB" }
  };

  const CONFETTI_COLORS = [
    "#FFBFA0",
    "#8CD3F2",
    "#93E3C1",
    "#FFE570",
    "#CDB5FF",
    "#FF9EBB"
  ];

  // App state
  const state = {
    partyOpened: false,
    isMuted: false,
    hasMusic: false,
    poppedBalloons: new Set(),
    blownCandles: new Set(),
    openedWishes: new Set(),
    lastFocusedEl: null
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  // --------------------------------------------------------------------------
  //  Original Cute Cupcake Mascot SVG (No existing characters, zero hearts)
  // --------------------------------------------------------------------------
  function buildMascotSVG(mood) {
    const isParty = mood === "party";
    const isCheer = mood === "cheer";
    const isWave = mood === "wave";
    const isDance = mood === "dance";

    const hatSVG = isParty
      ? `<g>
           <polygon points="50,2 34,26 66,26" fill="#FFF1A8" stroke="#6E5568" stroke-width="3" stroke-linejoin="round"/>
           <line x1="42" y1="15" x2="58" y2="15" stroke="#FFAE82" stroke-width="3" stroke-linecap="round"/>
           <circle cx="50" cy="3" r="4.5" fill="#BEE7F8" stroke="#6E5568" stroke-width="2.5"/>
         </g>`
      : `<circle cx="50" cy="18" r="6" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.8"/>`;

    const leftArm = isWave || isCheer || isParty || isDance
      ? `<path class="cupcake-arm-left" d="M24 62 Q10 48 16 38" fill="none" stroke="#6E5568" stroke-width="4" stroke-linecap="round"/>`
      : `<path class="cupcake-arm-left" d="M24 64 Q13 68 15 76" fill="none" stroke="#6E5568" stroke-width="4" stroke-linecap="round"/>`;

    const rightArm = isCheer || isParty || isDance
      ? `<path class="cupcake-arm-right" d="M76 62 Q90 48 84 38" fill="none" stroke="#6E5568" stroke-width="4" stroke-linecap="round"/>`
      : `<path class="cupcake-arm-right" d="M76 64 Q87 68 85 76" fill="none" stroke="#6E5568" stroke-width="4" stroke-linecap="round"/>`;

    const mouth = isCheer || isParty || isDance
      ? `<path d="M43 52 Q50 61 57 52 Z" fill="#FF9E8A" stroke="#6E5568" stroke-width="2.5" stroke-linejoin="round"/>`
      : `<path d="M44 52 Q50 58 56 52" fill="none" stroke="#6E5568" stroke-width="3" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        ${leftArm}
        ${rightArm}
        <!-- Cupcake wrapper -->
        <path d="M26 58 L74 58 L67 88 Q50 92 33 88 Z" fill="#E2D4FF" stroke="#6E5568" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="39" y1="60" x2="42" y2="88" stroke="#BD9FFF" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="50" y1="60" x2="50" y2="89" stroke="#BD9FFF" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="61" y1="60" x2="58" y2="88" stroke="#BD9FFF" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Frosting cloud -->
        <path d="M22 57 C18 44 28 34 36 35 C38 24 62 24 64 35 C72 34 82 44 78 57 C74 63 65 62 60 59 C54 63 46 63 40 59 C35 62 26 63 22 57 Z" fill="#C6F3DF" stroke="#6E5568" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Sprinkles -->
        <rect x="34" y="34" width="7" height="3" rx="1.5" transform="rotate(-20 34 34)" fill="#FFF1A8"/>
        <rect x="58" y="31" width="7" height="3" rx="1.5" transform="rotate(24 58 31)" fill="#FFD6BA"/>
        <rect x="66" y="42" width="6" height="3" rx="1.5" transform="rotate(-15 66 42)" fill="#BEE7F8"/>
        <!-- Top cherry / party hat -->
        ${hatSVG}
        <!-- Cute kawaii eyes & cheeks -->
        <circle cx="40" cy="46" r="3.6" fill="#4A3745"/>
        <circle cx="60" cy="46" r="3.6" fill="#4A3745"/>
        <circle cx="38.8" cy="44.7" r="1.2" fill="#FFFFFF"/>
        <circle cx="58.8" cy="44.7" r="1.2" fill="#FFFFFF"/>
        <ellipse cx="33" cy="51" rx="4" ry="2.4" fill="#FFB8A2" opacity="0.8"/>
        <ellipse cx="67" cy="51" rx="4" ry="2.4" fill="#FFB8A2" opacity="0.8"/>
        ${mouth}
      </svg>
    `;
  }

  function renderAllMascots() {
    document.querySelectorAll(".mascot-avatar").forEach((el) => {
      const mood = el.dataset.mascot || "happy";
      el.innerHTML = buildMascotSVG(mood);
    });
  }

  // --------------------------------------------------------------------------
  //  Animated GIF-Style Moments (SVG/CSS built-in, auto-uses /gifs if present)
  // --------------------------------------------------------------------------
  function buildFloatingBalloonsHTML() {
    const balloons = [
      { cls: "mini-balloon-1", fill: "#FFD6BA" },
      { cls: "mini-balloon-2", fill: "#C6F3DF" },
      { cls: "mini-balloon-3", fill: "#E2D4FF" }
    ];
    return balloons
      .map(
        (b) => `
        <svg class="mini-balloon-float ${b.cls}" viewBox="0 0 40 60" fill="none">
          <ellipse cx="20" cy="18" rx="13" ry="16" fill="${b.fill}" stroke="#6E5568" stroke-width="2.4"/>
          <path d="M14 10c2-3 4-4 6-4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
          <polygon points="20,34 17,38 23,38" fill="${b.fill}" stroke="#6E5568" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M20 38 Q16 46 21 52 Q23 55 19 59" stroke="#6E5568" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `
      )
      .join("");
  }

  function buildClappingStarSVG() {
    return `
      <svg class="clapping-star-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path d="M50 8 L61 32 L88 35 L68 53 L73 80 L50 67 L27 80 L32 53 L12 35 L39 32 Z" fill="#FFF1A8" stroke="#6E5568" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Happy eyes & cheeks -->
        <circle cx="42" cy="44" r="3" fill="#4A3745"/>
        <circle cx="58" cy="44" r="3" fill="#4A3745"/>
        <ellipse cx="36" cy="49" rx="3.8" ry="2.2" fill="#FFB8A2" opacity="0.85"/>
        <ellipse cx="64" cy="49" rx="3.8" ry="2.2" fill="#FFB8A2" opacity="0.85"/>
        <path d="M44 50 Q50 56 56 50" fill="none" stroke="#6E5568" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Clapping hands -->
        <g class="star-hand-left">
          <path d="M26 56 L38 58" stroke="#6E5568" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="41" cy="58" r="6" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.6"/>
        </g>
        <g class="star-hand-right">
          <path d="M74 56 L62 58" stroke="#6E5568" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="59" cy="58" r="6" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.6"/>
        </g>
        <!-- Clap sparkles -->
        <g class="star-clap-sparks">
          <line x1="50" y1="48" x2="50" y2="41" stroke="#E8996D" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="44" y1="51" x2="39" y2="46" stroke="#78C5E6" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="56" y1="51" x2="61" y2="46" stroke="#71CFA6" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function buildPartyPopperSVG() {
    return `
      <svg class="party-popper-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <!-- Popper cone -->
        <polygon points="18,82 36,36 64,64" fill="#FFD6BA" stroke="#6E5568" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="28" y1="58" x2="50" y2="72" stroke="#BEE7F8" stroke-width="5" stroke-linecap="round"/>
        <line x1="33" y1="46" x2="57" y2="68" stroke="#FFF1A8" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="50" cy="50" rx="19" ry="7" transform="rotate(45 50 50)" fill="#E2D4FF" stroke="#6E5568" stroke-width="2.8"/>
        <!-- Bursting streamers & confetti -->
        <g class="popper-burst">
          <path d="M56 40 Q66 24 78 22" stroke="#78C5E6" stroke-width="3.5" stroke-linecap="round" fill="none"/>
          <path d="M62 48 Q78 44 88 52" stroke="#71CFA6" stroke-width="3.5" stroke-linecap="round" fill="none"/>
          <path d="M50 32 Q50 18 60 10" stroke="#F4A476" stroke-width="3.5" stroke-linecap="round" fill="none"/>
          <circle cx="82" cy="34" r="4" fill="#FFF1A8" stroke="#6E5568" stroke-width="2"/>
          <circle cx="72" cy="14" r="3.5" fill="#E2D4FF" stroke="#6E5568" stroke-width="2"/>
          <path d="M84 62l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5 2.5-5Z" fill="#FFD6BA" stroke="#6E5568" stroke-width="1.6" stroke-linejoin="round"/>
        </g>
      </svg>
    `;
  }

  function buildCuteKittenSVG(variantIndex) {
    const themes = [
      { hat: "#BEE7F8", stripe: "#FFF1A8", bow: "#FFAE82", fur: "#FFFDF9", ear: "#FFD6BA" },
      { hat: "#E2D4FF", stripe: "#C6F3DF", bow: "#FF9EBB", fur: "#FFF9F3", ear: "#FFD6BA" },
      { hat: "#C6F3DF", stripe: "#FFF1A8", bow: "#B398F2", fur: "#FFFDF9", ear: "#FFD6BA" },
      { hat: "#FFF1A8", stripe: "#FFD6BA", bow: "#78C5E6", fur: "#FFF9F3", ear: "#FFD6BA" }
    ];
    const t = themes[variantIndex % themes.length];

    return `
      <svg class="kitten-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <!-- Graceful curling tail -->
        <path class="kitten-tail" d="M68 78 Q86 74 84 58 Q83 50 77 52" stroke="#6E5568" stroke-width="6.5" stroke-linecap="round" fill="none"/>
        <path class="kitten-tail" d="M68 78 Q86 74 84 58 Q83 50 77 52" stroke="${t.fur}" stroke-width="3.2" stroke-linecap="round" fill="none"/>

        <!-- Body -->
        <ellipse cx="50" cy="72" rx="20" ry="18" fill="${t.fur}" stroke="#6E5568" stroke-width="2.8"/>

        <!-- Collar & little bow 🎀 -->
        <path d="M36 60 Q50 65 64 60" stroke="${t.bow}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M50 63 L42 58 L42 68 Z" fill="${t.bow}" stroke="#6E5568" stroke-width="2" stroke-linejoin="round"/>
        <path d="M50 63 L58 58 L58 68 Z" fill="${t.bow}" stroke="#6E5568" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="50" cy="63" r="2.6" fill="#FFFDF7" stroke="#6E5568" stroke-width="1.8"/>

        <!-- Dainty paws -->
        <ellipse class="kitten-paw-l" cx="41" cy="87" rx="5.5" ry="4" fill="${t.fur}" stroke="#6E5568" stroke-width="2.4"/>
        <ellipse class="kitten-paw-r" cx="59" cy="87" rx="5.5" ry="4" fill="${t.fur}" stroke="#6E5568" stroke-width="2.4"/>

        <!-- Head group with ears, party hat & sweet face -->
        <g class="kitten-head">
          <!-- Left & Right Ears -->
          <path d="M30 40 L26 22 L42 32 Z" fill="${t.fur}" stroke="#6E5568" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M30 36 L28 26 L38 32 Z" fill="${t.ear}"/>
          <path d="M70 40 L74 22 L58 32 Z" fill="${t.fur}" stroke="#6E5568" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M70 36 L72 26 L62 32 Z" fill="${t.ear}"/>

          <!-- Head -->
          <ellipse cx="50" cy="46" rx="22" ry="18" fill="${t.fur}" stroke="#6E5568" stroke-width="2.8"/>

          <!-- Little Party Hat -->
          <polygon points="50,6 40,29 60,29" fill="${t.hat}" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="44" y1="20" x2="56" y2="20" stroke="${t.stripe}" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="50" cy="6" r="3.6" fill="#FFF1A8" stroke="#6E5568" stroke-width="2"/>

          <!-- Tiny bow near ear -->
          <path d="M65 29 L60 25 L61 32 Z" fill="${t.bow}" stroke="#6E5568" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M65 29 L71 27 L69 33 Z" fill="${t.bow}" stroke="#6E5568" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="65" cy="29.5" r="1.8" fill="#FFFDF7" stroke="#6E5568" stroke-width="1.4"/>

          <!-- Sweet expressive eyes, rosy cheeks & gentle smile -->
          <circle cx="41" cy="45" r="3" fill="#4A3745"/>
          <circle cx="59" cy="45" r="3" fill="#4A3745"/>
          <circle cx="40" cy="43.8" r="1" fill="#FFFFFF"/>
          <circle cx="58" cy="43.8" r="1" fill="#FFFFFF"/>
          <ellipse cx="35" cy="49.5" rx="3.5" ry="2" fill="#FFB8A2" opacity="0.8"/>
          <ellipse cx="65" cy="49.5" rx="3.5" ry="2" fill="#FFB8A2" opacity="0.8"/>
          <polygon points="50,48 48,50.5 52,50.5" fill="#FF9E8A"/>
          <path d="M46 52 Q48 54.5 50 52 Q52 54.5 54 52" fill="none" stroke="#6E5568" stroke-width="2" stroke-linecap="round"/>

          <!-- Delicate whiskers -->
          <line x1="25" y1="46" x2="32" y2="47" stroke="#6E5568" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
          <line x1="25" y1="50" x2="32" y2="50" stroke="#6E5568" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
          <line x1="68" y1="47" x2="75" y2="46" stroke="#6E5568" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
          <line x1="68" y1="50" x2="75" y2="50" stroke="#6E5568" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
        </g>
      </svg>
    `;
  }

  function buildTrioKittensSVG() {
    return `
      <svg class="trio-svg-fallback" viewBox="0 0 240 130" fill="none" aria-hidden="true">
        <!-- Left calico kitten -->
        <g class="kitten-svg" style="transform-origin: 50px 110px;">
          <path d="M36 52 L32 36 L46 44 Z" fill="#FFFDF9" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M64 52 L68 36 L54 44 Z" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="50" cy="88" rx="17" ry="22" fill="#FFFDF9" stroke="#6E5568" stroke-width="2.4"/>
          <ellipse cx="50" cy="58" rx="18" ry="15" fill="#FFFDF9" stroke="#6E5568" stroke-width="2.4"/>
          <circle cx="43" cy="57" r="2.5" fill="#4A3745"/><circle cx="57" cy="57" r="2.5" fill="#4A3745"/>
          <path d="M46 63 Q50 66 54 63" stroke="#6E5568" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="30" cy="82" rx="6" ry="4" fill="#FFFDF9" stroke="#6E5568" stroke-width="2.2"/>
          <ellipse cx="70" cy="82" rx="6" ry="4" fill="#FFFDF9" stroke="#6E5568" stroke-width="2.2"/>
        </g>
        <!-- Middle orange kitten with cowboy hat -->
        <g class="kitten-svg" style="transform-origin: 120px 110px; animation-delay: 0.3s;">
          <ellipse cx="120" cy="90" rx="19" ry="23" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4"/>
          <ellipse cx="120" cy="58" rx="19" ry="15" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4"/>
          <!-- Cowboy hat -->
          <ellipse cx="120" cy="43" rx="28" ry="6" fill="#A67B65" stroke="#6E5568" stroke-width="2.4"/>
          <path d="M104 42 L109 24 Q120 20 131 24 L136 42 Z" fill="#8C624D" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="113" cy="57" r="2.5" fill="#4A3745"/><circle cx="127" cy="57" r="2.5" fill="#4A3745"/>
          <path d="M116 63 Q120 66 124 63" stroke="#6E5568" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="98" cy="82" rx="6" ry="4" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.2"/>
          <ellipse cx="142" cy="82" rx="6" ry="4" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.2"/>
        </g>
        <!-- Right cream-point kitten -->
        <g class="kitten-svg" style="transform-origin: 190px 110px; animation-delay: 0.6s;">
          <path d="M176 52 L172 36 L186 44 Z" fill="#D5C7BE" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M204 52 L208 36 L194 44 Z" fill="#D5C7BE" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="190" cy="88" rx="17" ry="22" fill="#F9EFE8" stroke="#6E5568" stroke-width="2.4"/>
          <ellipse cx="190" cy="58" rx="18" ry="15" fill="#F9EFE8" stroke="#6E5568" stroke-width="2.4"/>
          <ellipse cx="190" cy="60" rx="8" ry="6" fill="#B59F94" opacity="0.55"/>
          <circle cx="183" cy="57" r="2.5" fill="#4A3745"/><circle cx="197" cy="57" r="2.5" fill="#4A3745"/>
          <path d="M186 63 Q190 66 194 63" stroke="#6E5568" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="170" cy="82" rx="6" ry="4" fill="#B59F94" stroke="#6E5568" stroke-width="2.2"/>
          <ellipse cx="210" cy="82" rx="6" ry="4" fill="#B59F94" stroke="#6E5568" stroke-width="2.2"/>
        </g>
      </svg>
    `;
  }

  function renderAnimatedMoments() {
    document.querySelectorAll(".floating-balloons-slot").forEach((el) => {
      el.innerHTML = buildFloatingBalloonsHTML();
    });
    document.querySelectorAll(".clapping-star-slot").forEach((el) => {
      el.innerHTML = buildClappingStarSVG();
    });
    document.querySelectorAll(".party-popper-slot").forEach((el) => {
      el.innerHTML = buildPartyPopperSVG();
    });
    document.querySelectorAll("[data-cat]").forEach((el) => {
      const idx = Number(el.dataset.cat) || 0;
      el.innerHTML = buildCuteKittenSVG(idx);
    });
    document.querySelectorAll("[data-trio-cat]").forEach((el) => {
      el.innerHTML = buildTrioKittensSVG();
    });
    setupLazyGifSlots();
  }

  function loadSlotMedia(slot) {
    if (!CONTENT.gifs || slot.dataset.gifLoaded === "1") return;
    slot.dataset.gifLoaded = "1";

    // 1. Solo cat slot: prefer transparent WebP, fallback to round-framed GIF
    if (slot.dataset.soloCat) {
      const webpSrc = CONTENT.gifs.catSoloWebp;
      const gifSrc = CONTENT.gifs.catSoloGif;

      const trySoloGif = () => {
        if (!gifSrc) return;
        const probe = new Image();
        probe.onload = () => {
          if (probe.naturalWidth > 0) {
            const img = document.createElement("img");
            img.className = "custom-gif";
            img.loading = "lazy";
            img.decoding = "async";
            img.src = gifSrc;
            img.alt = "Dancing kitten";
            slot.classList.add("cat-round-frame");
            slot.classList.remove("cat-solo-transparent");
            slot.replaceChildren(img);
          }
        };
        probe.src = gifSrc;
      };

      if (webpSrc) {
        const probe = new Image();
        probe.onload = () => {
          if (probe.naturalWidth > 0) {
            const img = document.createElement("img");
            img.className = "custom-gif";
            img.loading = "lazy";
            img.decoding = "async";
            img.src = webpSrc;
            img.alt = "Dancing kitten";
            slot.classList.remove("cat-round-frame");
            slot.classList.add("cat-solo-transparent");
            slot.replaceChildren(img);
          }
        };
        probe.onerror = trySoloGif;
        probe.src = webpSrc;
      } else {
        trySoloGif();
      }
      return;
    }

    // 2. Trio cat polaroid on finale screen
    if (slot.dataset.trioCat) {
      const trioSrc = CONTENT.gifs.catTrioGif;
      if (!trioSrc) return;
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0) {
          const img = document.createElement("img");
          img.className = "trio-polaroid-img";
          img.loading = "lazy";
          img.decoding = "async";
          img.src = trioSrc;
          img.alt = "Three dancing kittens, one wearing a cowboy hat";
          slot.replaceChildren(img);
        }
      };
      probe.src = trioSrc;
      return;
    }

    // 3. Other optional GIF slots
    const key = slot.dataset.gif;
    const altLabels = {
      dancingCupcake: "Dancing cupcake mascot",
      clappingStar: "Clapping star",
      floatingBalloons: "Floating balloons",
      partyPopper: "Party popper",
      catWishes: "Sweet dancing kitten by the wish jar"
    };
    const fallbackAliases = {
      catWishes: ["gifs/cat3.gif"]
    };
    const candidates = [CONTENT.gifs[key], ...(fallbackAliases[key] || [])].filter(Boolean);
    if (candidates.length === 0) return;

    const tryLoad = (idx) => {
      if (idx >= candidates.length) return;
      const src = candidates[idx];
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0) {
          const img = document.createElement("img");
          img.className = "custom-gif";
          img.loading = "lazy";
          img.decoding = "async";
          img.src = src;
          img.alt = altLabels[key] || "";
          slot.replaceChildren(img);
        }
      };
      probe.onerror = () => tryLoad(idx + 1);
      probe.src = src;
    };

    tryLoad(0);
  }

  function setupLazyGifSlots() {
    if (!CONTENT.gifs) return;
    const slots = document.querySelectorAll("[data-gif], [data-solo-cat], [data-trio-cat]");

    if (!("IntersectionObserver" in window)) {
      slots.forEach(loadSlotMedia);
      return;
    }

    const gifObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadSlotMedia(entry.target);
            gifObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "250px 0px" }
    );

    slots.forEach((slot) => gifObserver.observe(slot));
  }

  // --------------------------------------------------------------------------
  //  Tiny Paw Prints on Tap
  // --------------------------------------------------------------------------
  let pawFlip = false;

  function initTapPaws() {
    const pawColors = ["#FFAE82", "#B398F2", "#78C5E6", "#71CFA6"];
    let colorIdx = 0;

    document.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      if (e.clientX === 0 && e.clientY === 0) return;

      pawFlip = !pawFlip;
      const tilt = pawFlip ? -16 : 16;
      const fill = pawColors[colorIdx++ % pawColors.length];

      const paw = document.createElement("span");
      paw.className = "tap-paw";
      paw.setAttribute("aria-hidden", "true");
      paw.style.left = `${e.clientX}px`;
      paw.style.top = `${e.clientY}px`;
      paw.style.setProperty("--paw-rot", `${tilt}deg`);
      paw.innerHTML = `
        <svg viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="20" rx="6.5" ry="5.5" fill="${fill}" stroke="#6E5568" stroke-width="1.8"/>
          <circle cx="8.5" cy="12.5" r="2.6" fill="${fill}" stroke="#6E5568" stroke-width="1.6"/>
          <circle cx="13.5" cy="9" r="2.6" fill="${fill}" stroke="#6E5568" stroke-width="1.6"/>
          <circle cx="19" cy="9" r="2.6" fill="${fill}" stroke="#6E5568" stroke-width="1.6"/>
          <circle cx="24" cy="12.5" r="2.6" fill="${fill}" stroke="#6E5568" stroke-width="1.6"/>
        </svg>
      `;

      document.body.appendChild(paw);
      setTimeout(() => {
        paw.remove();
      }, prefersReducedMotion ? 320 : 820);
    });
  }

  // --------------------------------------------------------------------------
  //  Custom Pastel Doodle Icons (for Wish Notes & Office Awards)
  // --------------------------------------------------------------------------
  function getDoodleSVG(kind) {
    switch (kind) {
      case "star":
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M18 4l4 9 9.5 1-7 6.5 2 9.5-8.5-4.8L9.5 30l2-9.5-7-6.5L14 13l4-9Z" fill="#FFF1A8" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
      case "crown":
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M5 26L8 11l7 6 3-8 3 8 7-6 3 15H5Z" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/><rect x="6" y="26" width="24" height="4" rx="2" fill="#FFF1A8" stroke="#6E5568" stroke-width="2"/></svg>`;
      case "cupcake":
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M9 19h18l-2.5 11h-13L9 19Z" fill="#E2D4FF" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 19c0-5 4-8 7-7 1-4 7-4 8 0 3-1 7 2 7 7H7Z" fill="#C6F3DF" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/><circle cx="18" cy="7" r="2.5" fill="#FFD6BA" stroke="#6E5568" stroke-width="2"/></svg>`;
      case "rocket":
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M18 4c6 5 8 12 7 19H11c-1-7 1-14 7-19Z" fill="#BEE7F8" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 19l-5 5 5 1m14-6l5 5-5 1" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.2" stroke-linejoin="round"/><circle cx="18" cy="14" r="3" fill="#FFFDF7" stroke="#6E5568" stroke-width="2"/><path d="M15 24l3 7 3-7" fill="#FFF1A8" stroke="#6E5568" stroke-width="2" stroke-linejoin="round"/></svg>`;
      case "laptop":
        return `<svg viewBox="0 0 36 36" fill="none"><rect x="7" y="8" width="22" height="15" rx="3" fill="#C6F3DF" stroke="#6E5568" stroke-width="2.4"/><path d="M4 25h28l-2 4H6l-2-4Z" fill="#BEE7F8" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 14l-2 2 2 2m8-4l2 2-2 2" stroke="#6E5568" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      case "balloon":
        return `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="14" rx="9" ry="11" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4"/><path d="M18 25c-1 3 2 5 0 8" stroke="#6E5568" stroke-width="2" stroke-linecap="round"/><path d="M14 10c1-2 3-3 4-3" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></svg>`;
      case "trophy":
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M10 7h16v8a8 8 0 0 1-16 0V7Z" fill="#FFF1A8" stroke="#6E5568" stroke-width="2.4"/><path d="M10 10H6a3 3 0 0 0 0 6h4m16-6h4a3 3 0 0 1 0 6h-4" stroke="#6E5568" stroke-width="2.2"/><path d="M18 23v6m-6 2h12" stroke="#6E5568" stroke-width="2.4" stroke-linecap="round"/></svg>`;
      case "cookie":
        return `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#FFD6BA" stroke="#6E5568" stroke-width="2.4"/><circle cx="14" cy="14" r="1.8" fill="#6E5568"/><circle cx="22" cy="13" r="1.6" fill="#6E5568"/><circle cx="16" cy="22" r="1.8" fill="#6E5568"/><circle cx="23" cy="21" r="1.5" fill="#6E5568"/></svg>`;
      case "sparkles":
      default:
        return `<svg viewBox="0 0 36 36" fill="none"><path d="M18 5l2.5 7.5L28 15l-7.5 2.5L18 25l-2.5-7.5L8 15l7.5-2.5L18 5Z" fill="#C6F3DF" stroke="#6E5568" stroke-width="2.2" stroke-linejoin="round"/><path d="M27 22l1.2 3.2L31.5 26.5l-3.3 1.3L27 31l-1.2-3.2-3.3-1.3 3.3-1.3L27 22Z" fill="#FFF1A8" stroke="#6E5568" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    }
  }

  // --------------------------------------------------------------------------
  //  Confetti Engine (Canvas, respects prefers-reduced-motion)
  // --------------------------------------------------------------------------
  const confetti = {
    canvas: $("confetti-canvas"),
    ctx: null,
    particles: [],
    rafId: null,

    init() {
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      if (this.ctx) {
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    },

    burst(options = {}) {
      if (prefersReducedMotion || !this.ctx) return;

      const count = options.count || 64;
      const originX = options.x !== undefined ? options.x : window.innerWidth / 2;
      const originY = options.y !== undefined ? options.y : window.innerHeight * 0.35;
      const spread = options.spread || 10;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * spread;
        this.particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.2,
          size: 6 + Math.random() * 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 12,
          life: 1,
          decay: 0.01 + Math.random() * 0.01,
          shape: i % 3 === 0 ? "circle" : "rect"
        });
      }

      if (!this.rafId) {
        this.loop();
      }
    },

    loop() {
      const ctx = this.ctx;
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.985;
        p.rotation += p.rotSpeed;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > height + 30) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(() => this.loop());
      } else {
        this.rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    }
  };

  function burstFromElement(el, count) {
    if (!el) {
      confetti.burst({ count });
      return;
    }
    const rect = el.getBoundingClientRect();
    confetti.burst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: count || 30,
      spread: 7
    });
  }

  // --------------------------------------------------------------------------
  //  Music & Web Audio SFX Controller (fade-in, ducking, mute-all)
  // --------------------------------------------------------------------------
  const MUSIC_BASE_VOLUME = 0.22;
  const MUSIC_DUCK_VOLUME = 0.06;

  let bgAudio = null;
  let musicFadeRaf = null;
  let duckTimeout = null;

  let audioCtx = null;
  let sfxMasterGain = null;
  let noiseBuffer = null;

  function initAudio() {
    if (CONTENT.musicSrc) {
      bgAudio = new Audio(CONTENT.musicSrc);
      bgAudio.loop = true;
      bgAudio.preload = "metadata";
      bgAudio.volume = 0;

      bgAudio.addEventListener("canplaythrough", () => {
        state.hasMusic = true;
      });

      bgAudio.addEventListener("loadedmetadata", () => {
        state.hasMusic = true;
      });

      bgAudio.addEventListener("error", () => {
        state.hasMusic = false;
      });
    }

    updateMuteButton();
  }

  function ensureAudioContext() {
    if (state.isMuted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      sfxMasterGain = audioCtx.createGain();
      sfxMasterGain.gain.value = state.isMuted ? 0 : 1;
      sfxMasterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function animateMusicVolume(targetVolume, durationMs) {
    if (!bgAudio) return;
    if (musicFadeRaf) {
      cancelAnimationFrame(musicFadeRaf);
      musicFadeRaf = null;
    }

    const startVolume = bgAudio.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    if (durationMs <= 0 || Math.abs(clampedTarget - startVolume) < 0.002) {
      bgAudio.volume = clampedTarget;
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - progress, 2);
      bgAudio.volume = startVolume + (clampedTarget - startVolume) * eased;
      if (progress < 1) {
        musicFadeRaf = requestAnimationFrame(step);
      } else {
        bgAudio.volume = clampedTarget;
        musicFadeRaf = null;
      }
    };
    musicFadeRaf = requestAnimationFrame(step);
  }

  function startMusicWithFadeIn(durationMs = 1800) {
    if (!bgAudio || state.isMuted) return;
    bgAudio.volume = 0;
    const playPromise = bgAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (!state.isMuted) {
            animateMusicVolume(MUSIC_BASE_VOLUME, durationMs);
          }
        })
        .catch(() => {
          // Silently ignore missing music.mp3 or autoplay block
        });
    } else {
      animateMusicVolume(MUSIC_BASE_VOLUME, durationMs);
    }
  }

  function duckMusic(durationMs = 340) {
    if (!bgAudio || bgAudio.paused || state.isMuted || !state.partyOpened) return;
    if (duckTimeout) {
      clearTimeout(duckTimeout);
      duckTimeout = null;
    }

    animateMusicVolume(MUSIC_DUCK_VOLUME, 100);
    duckTimeout = setTimeout(() => {
      duckTimeout = null;
      if (!state.isMuted && state.partyOpened && bgAudio && !bgAudio.paused) {
        animateMusicVolume(MUSIC_BASE_VOLUME, 420);
      }
    }, durationMs);
  }

  const sfx = {
    pop() {
      const ctx = ensureAudioContext();
      if (!ctx || !sfxMasterGain || state.isMuted) return;
      duckMusic(240);

      const now = ctx.currentTime;
      // Bubble pop pitch drop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.085);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      osc.connect(gain);
      gain.connect(sfxMasterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    },

    puff() {
      const ctx = ensureAudioContext();
      if (!ctx || !sfxMasterGain || state.isMuted) return;
      duckMusic(340);

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.2;
      filter.frequency.setValueAtTime(1050, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + 0.24);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(sfxMasterGain);
      src.start(now);
      src.stop(now + 0.27);
    },

    chime() {
      const ctx = ensureAudioContext();
      if (!ctx || !sfxMasterGain || state.isMuted) return;
      duckMusic(520);

      const now = ctx.currentTime;
      const notes = [1046.5, 1318.5, 1567.98, 1975.53]; // C6 E6 G6 B6 sparkle
      notes.forEach((freq, i) => {
        const start = now + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

        osc.connect(gain);
        gain.connect(sfxMasterGain);
        osc.start(start);
        osc.stop(start + 0.44);
      });
    },

    meow() {
      const ctx = ensureAudioContext();
      if (!ctx || !sfxMasterGain || state.isMuted) return;
      duckMusic(380);

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.linearRampToValueAtTime(820, now + 0.085);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.28);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1650, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxMasterGain);
      osc.start(now);
      osc.stop(now + 0.32);
    }
  };

  function updateMuteButton() {
    const btn = $("music-toggle");
    const icon = $("music-icon");
    const label = $("music-label");
    if (!btn || !icon || !label) return;

    btn.setAttribute("aria-pressed", String(state.isMuted));
    btn.classList.toggle("is-muted", state.isMuted);
    icon.textContent = state.isMuted ? "🔇" : "🔊";
    label.textContent = state.isMuted ? "Muted" : "Sound On";
  }

  // --------------------------------------------------------------------------
  //  Stage 1: Intro & Gift Box
  // --------------------------------------------------------------------------
  function renderIntro() {
    $("intro-mascot-line").textContent = CONTENT.intro.mascotGreeting;
    $("intro-teaser").textContent = CONTENT.intro.teaser;
    $("intro-tap-hint").textContent = CONTENT.intro.tapHint;

    const giftBtn = $("gift-box-btn");
    giftBtn.addEventListener("click", () => {
      if (!state.partyOpened) {
        state.partyOpened = true;
        giftBtn.classList.add("is-opened");
        $("intro-tap-hint").textContent = "Surprise unlocked! Scroll down ↓";

        const partyEl = $("party-content");
        partyEl.classList.remove("is-hidden");
        partyEl.setAttribute("aria-hidden", "false");

        startMusicWithFadeIn(1800);
        burstFromElement(giftBtn, 90);

        setTimeout(() => {
          $("stage-banner").scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }, 420);
      } else {
        burstFromElement(giftBtn, 50);
      }
    });
  }

  // --------------------------------------------------------------------------
  //  Stage 2: Bouncing Headline & Poppable Balloons
  // --------------------------------------------------------------------------
  function renderBannerAndBalloons() {
    const headlineEl = $("bouncing-headline");
    headlineEl.innerHTML = "";

    let charIdx = 0;
    const words = CONTENT.banner.headline.split(" ");
    words.forEach((word) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "bounce-word";
      for (const ch of word) {
        const charSpan = document.createElement("span");
        charSpan.className = "bounce-char";
        charSpan.style.setProperty("--char-index", String(charIdx++));
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
      }
      headlineEl.appendChild(wordSpan);
    });

    $("banner-subtitle").textContent = CONTENT.banner.subtitle;
    $("banner-mascot-line").textContent = CONTENT.banner.mascotLine;

    buildBalloonsGrid();
  }

  function buildBalloonsGrid() {
    const grid = $("balloons-grid");
    grid.innerHTML = "";

    CONTENT.compliments.forEach((item, index) => {
      const slot = document.createElement("div");
      slot.className = "balloon-slot";
      slot.setAttribute("role", "listitem");

      const palette = PASTEL_MAP[item.color] || PASTEL_MAP.peach;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "balloon-btn";
      btn.style.setProperty("--balloon-index", String(index));
      btn.setAttribute("aria-label", `Pop balloon ${index + 1}`);
      btn.innerHTML = `
        <svg class="balloon-svg" viewBox="0 0 80 115" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="40" rx="28" ry="34" fill="${palette.fill}" stroke="#6E5568" stroke-width="3.2"/>
          <path d="M26 22c3-6 8-9 12-10" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
          <polygon points="40,74 34,82 46,82" fill="${palette.fill}" stroke="#6E5568" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M40 82 Q33 93 41 100 Q46 106 38 113" stroke="#6E5568" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        </svg>
      `;

      btn.addEventListener("click", () => {
        if (state.poppedBalloons.has(index)) return;
        state.poppedBalloons.add(index);
        sfx.pop();
        burstFromElement(btn, 36);

        const card = document.createElement("div");
        card.className = `compliment-card tone-${item.color}`;
        card.innerHTML = `
          <span class="compliment-pop-badge">Pop!</span>
          <div>${escapeHTML(item.text)}</div>
        `;
        slot.replaceChildren(card);
        updateBalloonProgress();
      });

      slot.appendChild(btn);
      grid.appendChild(slot);
    });

    updateBalloonProgress();
  }

  function updateBalloonProgress() {
    const total = CONTENT.compliments.length;
    const popped = state.poppedBalloons.size;
    const status = $("balloon-progress");
    if (popped === 0) {
      status.textContent = `${total} balloons waiting to pop!`;
    } else if (popped < total) {
      status.textContent = `${popped} of ${total} popped — keep going!`;
    } else {
      status.textContent = `All ${total} popped! Every single word is true.`;
    }
  }

  // --------------------------------------------------------------------------
  //  Stage 3: Cake & Candles
  // --------------------------------------------------------------------------
  function renderCakeSection() {
    $("cake-heading").textContent = CONTENT.cake.heading;
    $("cake-instruction").textContent = CONTENT.cake.instruction;
    $("cake-mascot-line").textContent = CONTENT.cake.mascotBefore;
    $("cake-wish-prompt").textContent = CONTENT.cake.wishPrompt;
    $("cake-wish-subtext").textContent = CONTENT.cake.wishSubtext;
    $("relight-btn").textContent = CONTENT.cake.relightLabel;

    buildCandles();

    $("relight-btn").addEventListener("click", () => {
      state.blownCandles.clear();
      $("wish-celebration").classList.add("is-hidden");
      $("cake-mascot-line").textContent = CONTENT.cake.mascotBefore;
      buildCandles();
    });
  }

  function buildCandles() {
    const row = $("candles-row");
    row.innerHTML = "";
    const stripeColors = ["var(--sky)", "var(--peach)", "var(--mint)", "var(--lavender)", "var(--lemon)"];
    const count = CONTENT.cake.candleCount || 5;

    for (let i = 0; i < count; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle-btn";
      btn.style.setProperty("--candle-stripe", stripeColors[i % stripeColors.length]);
      btn.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      btn.innerHTML = `
        <span class="candle-smoke" aria-hidden="true">poof!</span>
        <span class="candle-flame" aria-hidden="true"></span>
        <span class="candle-wick" aria-hidden="true"></span>
        <span class="candle-stick" aria-hidden="true"></span>
      `;

      btn.addEventListener("click", () => {
        if (state.blownCandles.has(i)) return;
        state.blownCandles.add(i);
        sfx.puff();
        btn.classList.add("is-out");
        btn.setAttribute("aria-label", `Candle ${i + 1} blown out`);

        if (state.blownCandles.size === count) {
          $("wish-celebration").classList.remove("is-hidden");
          $("cake-mascot-line").textContent = CONTENT.cake.mascotAfter;
          burstFromElement($("wish-celebration"), 75);
        }
      });

      row.appendChild(btn);
    }
  }

  // --------------------------------------------------------------------------
  //  Stage 4: Photo Wall (Polaroids with tape, no stretching or face cropping)
  // --------------------------------------------------------------------------
  function renderPhotoWall() {
    $("photos-heading").textContent = CONTENT.photoWall.heading;
    $("photos-subtitle").textContent = CONTENT.photoWall.subtitle;
    $("photos-mascot-line").textContent = CONTENT.photoWall.mascotLine;

    const grid = $("photo-grid");
    grid.innerHTML = "";

    CONTENT.photos.forEach((photo, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", `${photo.tilt || 0}deg`);
      card.setAttribute("aria-label", `Enlarge photo: ${photo.caption || `Photo ${index + 1}`}`);

      const tape = document.createElement("span");
      tape.className = `washi-tape tone-${photo.tapeColor || "mint"}`;
      tape.setAttribute("aria-hidden", "true");

      const wrap = document.createElement("div");
      wrap.className = "polaroid-photo-wrap";

      const img = document.createElement("img");
      img.className = "polaroid-img";
      img.src = photo.src;
      img.alt = photo.caption || `Siya and friends photo ${index + 1}`;
      img.loading = "lazy";

      let missing = false;
      img.addEventListener("error", () => {
        if (missing) return;
        missing = true;
        wrap.innerHTML = buildPhotoPlaceholderHTML(photo.src);
      });

      wrap.appendChild(img);

      const cap = document.createElement("p");
      cap.className = "polaroid-caption";
      cap.textContent = photo.caption || "";

      card.append(tape, wrap, cap);

      card.addEventListener("click", () => {
        openPhotoModal(photo, missing, card);
      });

      grid.appendChild(card);
    });
  }

  function buildPhotoPlaceholderHTML(srcPath) {
    const fileName = (srcPath || "photo.jpg").split("/").pop();
    return `
      <div class="polaroid-placeholder">
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="12" width="36" height="26" rx="6" fill="#FFFFFF" stroke="#6E5568" stroke-width="2.6"/>
          <path d="M16 12l3-4h10l3 4" fill="#FFF1A8" stroke="#6E5568" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="24" cy="25" r="7" fill="#BEE7F8" stroke="#6E5568" stroke-width="2.4"/>
          <circle cx="35" cy="18" r="2" fill="#FFD6BA"/>
        </svg>
        <span>Add ${escapeHTML(fileName)} to /photos</span>
      </div>
    `;
  }

  function openPhotoModal(photo, isMissing, triggerEl) {
    const frame = $("photo-modal-frame");
    const caption = $("photo-modal-caption");

    if (isMissing) {
      frame.innerHTML = buildPhotoPlaceholderHTML(photo.src);
    } else {
      frame.innerHTML = "";
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "Birthday photo";
      img.addEventListener("error", () => {
        frame.innerHTML = buildPhotoPlaceholderHTML(photo.src);
      });
      frame.appendChild(img);
    }

    caption.textContent = photo.caption || "";
    openModal("photo-modal", triggerEl);
  }

  // --------------------------------------------------------------------------
  //  Stage 5: Wish Jar
  // --------------------------------------------------------------------------
  function renderWishJar() {
    $("wishes-heading").textContent = CONTENT.wishJar.heading;
    $("wishes-subtitle").textContent = CONTENT.wishJar.subtitle;
    $("wishes-mascot-line").textContent = CONTENT.wishJar.mascotLine;

    buildWishNotes();
  }

  function buildWishNotes() {
    const grid = $("wish-notes-grid");
    grid.innerHTML = "";

    CONTENT.wishes.forEach((wish, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `folded-note-btn tone-${wish.color}`;
      btn.dataset.wishIndex = String(index);
      btn.setAttribute("aria-label", `Open wish from ${wish.name}, ${wish.role}`);

      const tapLabel = wish.emoji ? `${wish.emoji} Tap to open` : "Tap to open";
      btn.innerHTML = `
        <span class="note-doodle-badge" aria-hidden="true">${getDoodleSVG(wish.doodle)}</span>
        <span class="note-sender">${escapeHTML(wish.name)}</span>
        <span class="note-role">${escapeHTML(wish.role)}</span>
        <span class="note-tap-pill">${tapLabel}</span>
      `;

      btn.addEventListener("click", () => {
        state.openedWishes.add(index);
        sfx.chime();
        btn.classList.add("is-opened");
        const pill = btn.querySelector(".note-tap-pill");
        if (pill) pill.textContent = "Opened ✓";
        updateWishProgress();
        openWishModal(wish, btn);
      });

      grid.appendChild(btn);
    });

    updateWishProgress();
  }

  function updateWishProgress() {
    const total = CONTENT.wishes.length;
    const opened = state.openedWishes.size;
    const status = $("wish-progress");
    if (opened === 0) {
      status.textContent = `${total} folded notes waiting inside the jar.`;
    } else if (opened < total) {
      status.textContent = `${opened} of ${total} wishes opened!`;
    } else {
      status.textContent = `All ${total} wishes read — your crew loves having you around!`;
    }
  }

  function openWishModal(wish, triggerEl) {
    const card = $("wish-modal-card");
    card.className = `modal-card modal-wish-card tone-${wish.color}`;
    $("wish-modal-doodle").innerHTML = getDoodleSVG(wish.doodle);
    $("wish-modal-text").textContent = `"${wish.message}"`;
    $("wish-modal-author").textContent = `— ${wish.name}`;
    $("wish-modal-role").textContent = wish.role;
    openModal("wish-modal", triggerEl);
  }

  // --------------------------------------------------------------------------
  //  Stage 6: Funny Office Awards
  // --------------------------------------------------------------------------
  function renderAwards() {
    $("awards-heading").textContent = CONTENT.awardsSection.heading;
    $("awards-subtitle").textContent = CONTENT.awardsSection.subtitle;
    $("awards-mascot-line").textContent = CONTENT.awardsSection.mascotLine;

    const grid = $("awards-grid");
    grid.innerHTML = "";

    CONTENT.awards.forEach((award) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `award-card tone-${award.color}`;
      card.setAttribute("aria-label", `Celebrate award: ${award.title}`);

      card.innerHTML = `
        <span class="award-icon-wrap" aria-hidden="true">${getDoodleSVG(award.badge)}</span>
        <span>
          <h3 class="award-title">${escapeHTML(award.title)}</h3>
          <p class="award-note">${escapeHTML(award.note)}</p>
        </span>
      `;

      card.addEventListener("click", () => {
        card.classList.remove("is-cheered");
        void card.offsetWidth;
        card.classList.add("is-cheered");
        burstFromElement(card, 34);
      });

      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  //  Stage 7: Finale & Replay
  // --------------------------------------------------------------------------
  let finaleObserver = null;

  function renderFinale() {
    $("finale-mascot-line").textContent = CONTENT.finale.mascotLine;
    $("trio-polaroid-caption").textContent = CONTENT.trioPolaroidCaption || "";

    const msgContainer = $("finale-message");
    msgContainer.innerHTML = "";
    const lines = CONTENT.finale.paragraphs || [];
    lines.forEach((line, idx) => {
      const p = document.createElement("p");
      p.className = "finale-line";
      if (idx === 0) p.classList.add("finale-line-greeting");
      if (idx === lines.length - 2) p.classList.add("finale-line-closing");
      if (idx === lines.length - 1) p.classList.add("finale-line-signoff");
      p.textContent = line;
      msgContainer.appendChild(p);
    });

    $("more-confetti-btn").textContent = CONTENT.finale.confettiButton;
    $("replay-btn").textContent = CONTENT.finale.replayButton;

    $("more-confetti-btn").addEventListener("click", (e) => {
      burstFromElement(e.currentTarget, 85);
    });

    $("replay-btn").addEventListener("click", replayParty);

    setupFinaleReveal();
  }

  function setupFinaleReveal() {
    const card = $("finale-card");
    if (!card) return;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      card.classList.add("is-revealed");
      return;
    }

    if (finaleObserver) {
      finaleObserver.disconnect();
    }

    finaleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            card.classList.add("is-revealed");
            finaleObserver.disconnect();
          }
        });
      },
      { threshold: 0.08 }
    );

    finaleObserver.observe(card);
  }

  function replayParty() {
    closeAllModals();

    state.partyOpened = false;
    state.poppedBalloons.clear();
    state.blownCandles.clear();
    state.openedWishes.clear();

    if (duckTimeout) {
      clearTimeout(duckTimeout);
      duckTimeout = null;
    }
    if (musicFadeRaf) {
      cancelAnimationFrame(musicFadeRaf);
      musicFadeRaf = null;
    }

    if (bgAudio) {
      bgAudio.pause();
      bgAudio.currentTime = 0;
      bgAudio.volume = 0;
    }

    const giftBtn = $("gift-box-btn");
    giftBtn.classList.remove("is-opened");
    $("intro-tap-hint").textContent = CONTENT.intro.tapHint;

    const partyEl = $("party-content");
    partyEl.classList.add("is-hidden");
    partyEl.setAttribute("aria-hidden", "true");

    // Reset interactive stages for the next reveal
    buildBalloonsGrid();
    $("wish-celebration").classList.add("is-hidden");
    $("cake-mascot-line").textContent = CONTENT.cake.mascotBefore;
    buildCandles();
    buildWishNotes();

    const finaleCard = $("finale-card");
    if (finaleCard && !prefersReducedMotion) {
      finaleCard.classList.remove("is-revealed");
      setupFinaleReveal();
    }

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  // --------------------------------------------------------------------------
  //  Modal Management
  // --------------------------------------------------------------------------
  function openModal(modalId, triggerEl) {
    state.lastFocusedEl = triggerEl || document.activeElement;
    const modal = $(modalId);
    if (!modal) return;
    modal.classList.remove("is-hidden");
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".modal-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.classList.contains("is-hidden")) return;
    modal.classList.add("is-hidden");
    document.body.style.overflow = "";
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
      state.lastFocusedEl = null;
    }
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach((m) => closeModal(m));
  }

  function bindModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal($(btn.dataset.closeModal));
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
      }
    });
  }

  // --------------------------------------------------------------------------
  //  Utilities
  // --------------------------------------------------------------------------
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function bindCatMeows() {
    const catTargets = document.querySelectorAll(".cat-frame, #trio-polaroid");
    catTargets.forEach((el) => {
      const triggerMeow = () => {
        sfx.meow();
        el.classList.remove("cat-meowed");
        void el.offsetWidth;
        el.classList.add("cat-meowed");
      };

      el.addEventListener("click", triggerMeow);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerMeow();
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  //  Boot
  // --------------------------------------------------------------------------
  function init() {
    confetti.init();
    initAudio();
    renderAllMascots();
    renderAnimatedMoments();
    initTapPaws();
    bindCatMeows();
    renderIntro();
    renderBannerAndBalloons();
    renderCakeSection();
    renderPhotoWall();
    renderWishJar();
    renderAwards();
    renderFinale();
    bindModals();

    $("music-toggle").addEventListener("click", () => {
      state.isMuted = !state.isMuted;
      updateMuteButton();

      if (state.isMuted) {
        if (duckTimeout) {
          clearTimeout(duckTimeout);
          duckTimeout = null;
        }
        if (musicFadeRaf) {
          cancelAnimationFrame(musicFadeRaf);
          musicFadeRaf = null;
        }
        if (bgAudio) {
          bgAudio.pause();
          bgAudio.volume = 0;
        }
        if (sfxMasterGain && audioCtx) {
          sfxMasterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        }
      } else {
        if (sfxMasterGain && audioCtx) {
          sfxMasterGain.gain.setValueAtTime(1, audioCtx.currentTime);
        }
        if (bgAudio && state.partyOpened) {
          startMusicWithFadeIn(900);
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
