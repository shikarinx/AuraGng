/* =====================================================
   AURA GANG — LIQUID WEB SHOOTERS, 3D WEB & SWIPE DECK
===================================================== */

const TAU = Math.PI * 2;
const PARTICLE_COUNT = 1350;
const SVG_NS = "http://www.w3.org/2000/svg";

// 3D spiderweb particle shape
function webShape(i) {
  let r;
  let a;
  if (i % 2) {
    const j = (i - 1) / 2;
    const f = Math.floor(j / 5) / 135;
    a = f * TAU;
    r = ((j % 5) + 1) / 5 * (1 - 0.12 * Math.sin(((f * 10) % 1) * Math.PI));
  } else {
    a = (((i / 2) % 10) / 10) * TAU;
    r = Math.floor(i / 20) / 68;
  }
  return [r * Math.cos(a), r * Math.sin(a), 0.45 * r * r - 0.2];
}

document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Current copyright year
const yearEl = document.getElementById("currentYear");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Draw corner spiderwebs (page corners & offer card corners)
document.querySelectorAll(".web, .card-web").forEach((svgEl) => {
  const angles = [0, 18, 36, 54, 72, 90].map((d) => (d * Math.PI) / 180);
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  const paths = angles.map((a) => `M0 0L${pt(200, a)}`);

  for (let r = 35; r <= 180; r += 29) {
    const arcs = angles
      .slice(1)
      .map((a, idx) => `Q${pt(r * 0.86, (a + angles[idx]) / 2)} ${pt(r, a)}`)
      .join("");
    paths.push(`M${pt(r, 0)}${arcs}`);
  }

  svgEl.innerHTML = paths.map((d) => `<path pathLength="1" d="${d}"/>`).join("");
});

// Draw full concentric radial web behind hero
document.querySelectorAll(".hero-radial-web").forEach((svgEl) => {
  const spokes = 14;
  const cx = 300;
  const cy = 300;
  const maxR = 290;
  const lines = [];

  for (let s = 0; s < spokes; s += 1) {
    const a = (s / spokes) * TAU;
    lines.push(`M${cx} ${cy}L${(cx + Math.cos(a) * maxR).toFixed(1)} ${(cy + Math.sin(a) * maxR).toFixed(1)}`);
  }

  for (let r = 46; r <= maxR; r += 44) {
    let d = "";
    for (let s = 0; s <= spokes; s += 1) {
      const a = (s / spokes) * TAU;
      const x = (cx + Math.cos(a) * r).toFixed(1);
      const y = (cy + Math.sin(a) * r).toFixed(1);
      if (s === 0) {
        d += `M${x} ${y}`;
      } else {
        const midA = ((s - 0.5) / spokes) * TAU;
        const cR = r * 0.9;
        d += `Q${(cx + Math.cos(midA) * cR).toFixed(1)} ${(cy + Math.sin(midA) * cR).toFixed(1)} ${x} ${y}`;
      }
    }
    lines.push(d);
  }

  svgEl.innerHTML = lines.map((d) => `<path d="${d}"/>`).join("");
});

// Scroll-reveal observer for tip cards
const revealObserver =
  !reducedMotion && "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("seen");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      )
    : null;

document.querySelectorAll(".details-list li").forEach((el) => {
  if (revealObserver) {
    revealObserver.observe(el);
  } else {
    el.classList.add("seen");
  }
});

// Hanging spider & long scroll-linked web strand
const spiderEl = document.getElementById("hangSpider");
const threadEl = document.getElementById("spiderThread");
const webEls = document.querySelectorAll(".web");

let rotationY = 0.5;
let rotationX = -0.35;
let canvasDragging = null;

function handleScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;

  if (spiderEl && threadEl) {
    const dropPx = Math.round(48 + progress * Math.max(80, window.innerHeight - 160));
    const scaleY = Math.max(0.04, Math.min(1, (dropPx + 6) / Math.max(1, window.innerHeight)));
    spiderEl.style.transform = `translateY(${dropPx}px)`;
    threadEl.style.transform = `scaleY(${scaleY.toFixed(4)})`;
  }

  const drawAmount = reducedMotion ? 1 : 0.45 + 0.55 * progress;
  webEls.forEach((w) => w.style.setProperty("--draw", drawAmount.toFixed(3)));

  if (!reducedMotion && !canvasDragging) {
    rotationX = -0.35 + progress * 0.65;
  }
}

window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", handleScroll, { passive: true });
handleScroll();

// Interactive Web Shooters (long SVG web strands + splat burst)
const shooterLayer = document.getElementById("webShooterLayer");

function createSvgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function shootWeb(origin = "both", subtle = false) {
  if (!shooterLayer || reducedMotion) return;

  const vw = Math.max(320, window.innerWidth || 390);
  const vh = Math.max(480, window.innerHeight || 844);
  shooterLayer.setAttribute("viewBox", `0 0 ${vw} ${vh}`);

  const shots = [];
  if (origin === "left" || origin === "both") {
    shots.push({
      sx: 0,
      sy: vh * 0.86,
      tx: vw * (origin === "left" ? 0.72 : 0.62),
      ty: vh * (subtle ? 0.52 : 0.16),
    });
  }
  if (origin === "right" || origin === "both") {
    shots.push({
      sx: vw,
      sy: vh * 0.84,
      tx: vw * (origin === "right" ? 0.28 : 0.36),
      ty: vh * (subtle ? 0.48 : 0.2),
    });
  }

  shots.forEach((shot) => {
    const group = createSvgEl("g", {});
    const midX = (shot.sx + shot.tx) / 2 + (Math.random() - 0.5) * 44;
    const midY = (shot.sy + shot.ty) / 2 - 28;
    const mainD = `M${shot.sx.toFixed(1)} ${shot.sy.toFixed(1)} Q${midX.toFixed(1)} ${midY.toFixed(1)} ${shot.tx.toFixed(1)} ${shot.ty.toFixed(1)}`;

    // Crimson liquid glow strand
    group.appendChild(
      createSvgEl("path", {
        d: mainD,
        pathLength: "1",
        class: "web-shot-glow",
        "stroke-width": subtle ? "3.2" : "5.2",
      })
    );

    // Core crisp silk strand
    group.appendChild(
      createSvgEl("path", {
        d: mainD,
        pathLength: "1",
        class: "web-shot-strand",
        "stroke-width": subtle ? "1.3" : "2.1",
      })
    );

    // Secondary braided silk line
    const braidD = `M${shot.sx.toFixed(1)} ${(shot.sy + 14).toFixed(1)} Q${(midX + 18).toFixed(1)} ${(midY + 24).toFixed(1)} ${shot.tx.toFixed(1)} ${shot.ty.toFixed(1)}`;
    group.appendChild(
      createSvgEl("path", {
        d: braidD,
        pathLength: "1",
        class: "web-shot-strand",
        "stroke-width": "1",
      })
    );

    // Web burst reticle at anchor point
    if (!subtle) {
      const splat = createSvgEl("g", { class: "web-shot-splat" });
      for (let r = 14; r <= 38; r += 12) {
        splat.appendChild(
          createSvgEl("circle", {
            cx: shot.tx.toFixed(1),
            cy: shot.ty.toFixed(1),
            r: String(r),
          })
        );
      }
      for (let k = 0; k < 8; k += 1) {
        const ang = (k / 8) * TAU;
        splat.appendChild(
          createSvgEl("line", {
            x1: shot.tx.toFixed(1),
            y1: shot.ty.toFixed(1),
            x2: (shot.tx + Math.cos(ang) * 46).toFixed(1),
            y2: (shot.ty + Math.sin(ang) * 46).toFixed(1),
          })
        );
      }
      group.appendChild(splat);
    }

    shooterLayer.appendChild(group);
    window.setTimeout(() => {
      group.remove();
    }, 840);
  });
}

document.querySelectorAll("[data-web-shoot]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dir = btn.dataset.webShoot || "both";
    shootWeb(dir, false);
  });
});

// Interactive 3D particle spiderweb (home page)
const canvas = document.getElementById("particleCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (canvas && ctx) {
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => webShape(i));
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderFrame() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);

    const cosY = Math.cos(rotationY);
    const sinY = Math.sin(rotationY);
    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);
    const scale = Math.min(width, height) * 0.44;

    const projected = new Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const p = particles[i];
      const rx = p[0] * cosY + p[2] * sinY;
      const rz = -p[0] * sinY + p[2] * cosY;
      const ry = p[1] * cosX - rz * sinX;
      const depthZ = p[1] * sinX + rz * cosX;
      projected[i] = [rx, ry, depthZ];
    }

    projected.sort((a, b) => a[2] - b[2]);

    const halfW = width / 2;
    const halfH = height / 2;
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const [x, y, z] = projected[i];
      const persp = 3 / (3 - z);
      const depth = Math.max(0, Math.min(1, (z + 1.1) / 2.2));
      const radius = (0.7 + 1.9 * depth) * persp * 0.86;

      // Subtle crimson tint on deepest back particles, crisp chalk white on front
      const isBackAccent = i % 9 === 0 && depth < 0.48;
      ctx.fillStyle = isBackAccent
        ? `rgba(200, 20, 34, ${(0.35 + 0.5 * depth).toFixed(3)})`
        : `rgba(255, 244, 234, ${(0.18 + 0.82 * depth).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(halfW + x * scale * persp, halfH + y * scale * persp, radius, 0, TAU);
      ctx.fill();
    }
  }

  function animate() {
    if (!canvasDragging && !reducedMotion) {
      rotationY += 0.0052;
    }
    renderFrame();
    if (!reducedMotion) {
      window.requestAnimationFrame(animate);
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    canvasDragging = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!canvasDragging) return;
    rotationY += (e.clientX - canvasDragging[0]) * 0.01;
    rotationX -= (e.clientY - canvasDragging[1]) * 0.01;
    canvasDragging = [e.clientX, e.clientY];
    if (reducedMotion) renderFrame();
  });

  const stopCanvasDrag = () => {
    canvasDragging = null;
  };
  canvas.addEventListener("pointerup", stopCanvasDrag);
  canvas.addEventListener("pointercancel", stopCanvasDrag);

  window.addEventListener("resize", () => {
    resizeCanvas();
    if (reducedMotion) renderFrame();
  });

  resizeCanvas();
  renderFrame();
  animate();
}

// Horizontal Swiping Offer Deck
const deckViewport = document.getElementById("deckViewport");
const deckCards = deckViewport ? Array.from(deckViewport.querySelectorAll(".spidy-card")) : [];
const deckPrevBtn = document.getElementById("deckPrev");
const deckNextBtn = document.getElementById("deckNext");
const deckCounterEl = document.getElementById("deckCounter");
const deckDotsEl = document.getElementById("deckDots");

if (deckViewport && deckCards.length) {
  let activeIndex = 0;

  // Build liquid capsule indicator dots
  const dotButtons = deckCards.map((card, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "deck-dot";
    dot.setAttribute("aria-label", `Show offer ${idx + 1}`);
    dot.setAttribute("aria-current", String(idx === 0));
    dot.addEventListener("click", () => {
      goToCard(idx, idx > activeIndex ? "right" : "left");
    });
    if (deckDotsEl) deckDotsEl.appendChild(dot);
    return dot;
  });

  function updateDeckUI(idx) {
    activeIndex = Math.max(0, Math.min(deckCards.length - 1, idx));

    deckCards.forEach((card, i) => {
      card.classList.toggle("is-active", i === activeIndex);
    });

    dotButtons.forEach((dot, i) => {
      dot.setAttribute("aria-current", String(i === activeIndex));
    });

    if (deckCounterEl) {
      deckCounterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(deckCards.length).padStart(2, "0")}`;
    }

    if (deckPrevBtn) deckPrevBtn.disabled = activeIndex === 0;
    if (deckNextBtn) deckNextBtn.disabled = activeIndex === deckCards.length - 1;
  }

  function goToCard(idx, webDir) {
    const clamped = Math.max(0, Math.min(deckCards.length - 1, idx));
    const targetCard = deckCards[clamped];
    if (!targetCard) return;

    const padLeft = parseFloat(window.getComputedStyle(deckViewport).paddingLeft) || 18;
    deckViewport.scrollTo({
      left: Math.max(0, targetCard.offsetLeft - padLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });

    updateDeckUI(clamped);
    if (webDir) shootWeb(webDir, true);
  }

  // Track active card smoothly during native swipe or scroll
  let scrollRaf = null;
  deckViewport.addEventListener(
    "scroll",
    () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = null;
        const padLeft = parseFloat(window.getComputedStyle(deckViewport).paddingLeft) || 18;
        const targetX = deckViewport.scrollLeft + padLeft;
        let closestIdx = 0;
        let minDist = Infinity;

        deckCards.forEach((card, i) => {
          const dist = Math.abs(card.offsetLeft - targetX);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = i;
          }
        });
        updateDeckUI(closestIdx);
      });
    },
    { passive: true }
  );

  // Desktop mouse drag-to-swipe without accidentally opening links
  let pointerDown = false;
  let startX = 0;
  let startScrollLeft = 0;
  let dragDistance = 0;

  deckViewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    pointerDown = true;
    startX = e.clientX;
    startScrollLeft = deckViewport.scrollLeft;
    dragDistance = 0;
    deckViewport.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!pointerDown) return;
    const dx = e.clientX - startX;
    dragDistance = Math.max(dragDistance, Math.abs(dx));
    deckViewport.scrollLeft = startScrollLeft - dx;
  });

  window.addEventListener("pointerup", () => {
    if (!pointerDown) return;
    pointerDown = false;
    deckViewport.classList.remove("is-dragging");
  });

  deckViewport.addEventListener("click", (e) => {
    if (dragDistance > 8) {
      e.preventDefault();
      e.stopPropagation();
      dragDistance = 0;
    }
  });

  deckPrevBtn?.addEventListener("click", () => goToCard(activeIndex - 1, "left"));
  deckNextBtn?.addEventListener("click", () => goToCard(activeIndex + 1, "right"));

  deckViewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToCard(activeIndex + 1, "right");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToCard(activeIndex - 1, "left");
    }
  });

  updateDeckUI(0);
}

// One-tap coupon / invite code copy buttons
document.querySelectorAll("[data-copy-code]").forEach((btn) => {
  const defaultLabel = btn.textContent;
  let resetTimer = null;

  btn.addEventListener("click", async () => {
    const code = btn.dataset.copyCode || "";
    if (!code) return;

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      // Fall through to legacy copy
    }

    if (!copied) {
      try {
        const input = document.createElement("textarea");
        input.value = code;
        input.setAttribute("readonly", "");
        input.className = "sr-only";
        document.body.appendChild(input);
        input.select();
        copied = document.execCommand("copy");
        document.body.removeChild(input);
      } catch {
        copied = false;
      }
    }

    btn.textContent = copied ? "Copied!" : code;
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.textContent = defaultLabel;
    }, 2200);
  });
});

// Register service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Silent fallback when offline or restricted
    });
  });
}