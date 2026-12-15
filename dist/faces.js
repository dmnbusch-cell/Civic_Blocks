// Illustrated advisors use a still portrait. The original animated canvas
// doubles as an offline fallback if a portrait cannot be decoded.
// Each face blinks, breathes, and talks while a new line is showing.
// Respects prefers-reduced-motion: one static frame, no loop.
// A mounted face stops itself when its canvas leaves the document.

const ADVISOR_FACES = {
  mara: { skin: "#d7a07a", hair: "#8a8f96", hairStyle: "bob", shirt: "#5b7a99", glasses: "round", blinkOffset: 0 },
  dana: { skin: "#935f49", hair: "#2e2a26", hairStyle: "curly", shirt: "#c96951", blinkOffset: 0.7 },
  theo: { skin: "#815742", hair: "#1f1c1a", hairStyle: "crop", beard: true, shirt: "#dd955e", glasses: "rect", blinkOffset: 1.4 },
  rosa: { skin: "#ca8d69", hair: "#6e6258", hairStyle: "bun", earrings: true, shirt: "#7e9e78", blinkOffset: 2.1 },
  sam: { skin: "#d7a07a", hair: "#9a938a", hairStyle: "sidepart", mustache: true, tie: true, shirt: "#9a92bb", blinkOffset: 2.8 }
};

const FACE_INK = "#303555";
const FACE_PAPER = "#f6e6bf";
const FACE_GOLD = "#eac170";

function faceFeatures(id) {
  return ADVISOR_FACES[id] || ADVISOR_FACES.sam;
}

function paintAdvisorFace(ctx, id, t, speaking) {
  const f = faceFeatures(id);
  const W = 120, H = 120;
  const blinkPhase = ((t || 0) + f.blinkOffset) % 3.4;
  const blinking = blinkPhase < 0.13;
  const bob = Math.sin((t || 0) * 1.2) * 1.2;
  const mouthOpen = speaking ? 0.5 + 0.5 * Math.sin((t || 0) * 9) : 0;
  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Backdrop disc.
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = f.shirt;
  ctx.beginPath(); ctx.arc(60, 60, 56, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = f.shirt;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(60, 60, 56, 0, Math.PI * 2); ctx.stroke();
  // Shoulders.
  ctx.fillStyle = f.shirt;
  ctx.beginPath();
  ctx.moveTo(22, 120); ctx.lineTo(30, 98); ctx.quadraticCurveTo(60, 88, 90, 98); ctx.lineTo(98, 120); ctx.closePath(); ctx.fill();
  if (f.tie) {
    ctx.fillStyle = FACE_INK;
    ctx.beginPath(); ctx.moveTo(60, 96); ctx.lineTo(55, 104); ctx.lineTo(60, 118); ctx.lineTo(65, 104); ctx.closePath(); ctx.fill();
  }
  // Head group (bobs gently).
  ctx.save();
  ctx.translate(0, bob);
  // Neck and ears.
  ctx.fillStyle = f.skin;
  ctx.fillRect(53, 80, 14, 16);
  ctx.beginPath(); ctx.arc(36, 58, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(84, 58, 4, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.beginPath(); ctx.ellipse(60, 58, 24, 28, 0, 0, Math.PI * 2); ctx.fill();
  // Hair.
  ctx.fillStyle = f.hair;
  if (f.hairStyle === "bob") {
    ctx.beginPath(); ctx.ellipse(60, 40, 26, 20, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(34, 38, 7, 26); ctx.fillRect(79, 38, 7, 26);
  } else if (f.hairStyle === "curly") {
    [[40, 36], [50, 28], [60, 25], [70, 28], [80, 36], [36, 46], [84, 46]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    });
  } else if (f.hairStyle === "crop") {
    ctx.beginPath(); ctx.ellipse(60, 38, 24, 13, 0, Math.PI, 0); ctx.fill();
  } else if (f.hairStyle === "bun") {
    ctx.beginPath(); ctx.ellipse(60, 40, 25, 16, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(60, 24, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cfc8bd"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(48, 32); ctx.lineTo(56, 28); ctx.moveTo(72, 32); ctx.lineTo(64, 28); ctx.stroke();
  } else { // sidepart
    ctx.beginPath(); ctx.ellipse(60, 38, 24, 13, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(60, 30); ctx.lineTo(60, 38); ctx.closePath(); ctx.fill();
  }
  // Beard: jaw beard with a skin patch cleared for the mouth, so the
  // mouth reads as ink on skin, not ink lost in the beard.
  if (f.beard) {
    ctx.fillStyle = f.hair;
    ctx.beginPath(); ctx.ellipse(60, 74, 18, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = f.skin;
    ctx.beginPath(); ctx.ellipse(60, 76, 10, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Eyebrows.
  ctx.strokeStyle = f.hair; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(44, 48); ctx.lineTo(54, 47); ctx.moveTo(66, 47); ctx.lineTo(76, 48); ctx.stroke();
  // Eyes (blink collapses them to a line).
  ctx.fillStyle = FACE_INK;
  if (blinking) {
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(46, 56); ctx.lineTo(54, 56); ctx.moveTo(66, 56); ctx.lineTo(74, 56); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(50, 56, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(70, 56, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Glasses.
  if (f.glasses === "round") {
    ctx.strokeStyle = FACE_INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(50, 56, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(70, 56, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(57, 56); ctx.lineTo(63, 56); ctx.stroke();
  } else if (f.glasses === "rect") {
    ctx.strokeStyle = FACE_INK; ctx.lineWidth = 1.6;
    ctx.strokeRect(43, 49, 14, 13);
    ctx.strokeRect(63, 49, 14, 13);
    ctx.beginPath(); ctx.moveTo(57, 55); ctx.lineTo(63, 55); ctx.stroke();
  }
  // Nose.
  ctx.strokeStyle = FACE_INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(60, 60); ctx.lineTo(58, 68); ctx.stroke();
  // Mustache.
  if (f.mustache) {
    ctx.fillStyle = f.hair;
    ctx.beginPath(); ctx.ellipse(55, 71, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(65, 71, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Mouth: open and moving while speaking, a smile otherwise.
  ctx.strokeStyle = FACE_INK;
  if (mouthOpen > 0.05) {
    ctx.fillStyle = FACE_INK;
    ctx.beginPath(); ctx.ellipse(60, 76, 4.5, 1.5 + 3.5 * mouthOpen, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(54, 75); ctx.quadraticCurveTo(60, 79, 66, 75); ctx.stroke();
  }
  // Earrings.
  if (f.earrings) {
    ctx.fillStyle = FACE_GOLD;
    ctx.beginPath(); ctx.arc(36, 64, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(84, 64, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function faceReducedMotion() {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return true; }
}

const faceControllers = new WeakMap();

function mountAdvisorFace(canvas, advisorId) {
  if (!canvas || typeof canvas.getContext !== "function") return null;
  const old = faceControllers.get(canvas);
  if (old) old.dispose();
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = canvas.clientWidth || 96;
  canvas.width = Math.max(1, Math.round(size * dpr));
  canvas.height = Math.max(1, Math.round(size * dpr));
  const controller = {
    id: advisorId,
    speakUntil: 0,
    raf: 0,
    disposed: false,
    resize: null,
    speak() { this.speakUntil = performance.now() + 1600; },
    dispose() {
      this.disposed = true;
      if (this.raf) cancelAnimationFrame(this.raf);
      if (this.resize) this.resize.disconnect();
    }
  };
  const draw = (now) => {
    if (controller.disposed || !canvas.isConnected) { controller.dispose(); return; }
    const t = now / 1000;
    ctx.setTransform(canvas.width / 120, 0, 0, canvas.height / 120, 0, 0);
    paintAdvisorFace(ctx, advisorId, t, now < controller.speakUntil);
    if (faceReducedMotion()) return;
    controller.raf = requestAnimationFrame(draw);
  };
  if (faceReducedMotion()) {
    ctx.setTransform(canvas.width / 120, 0, 0, canvas.height / 120, 0, 0);
    paintAdvisorFace(ctx, advisorId, 0, false);
  } else {
    controller.raf = requestAnimationFrame(draw);
    if (typeof ResizeObserver !== "undefined") {
      controller.resize = new ResizeObserver(() => {
        const next = canvas.clientWidth || 96;
        canvas.width = Math.max(1, Math.round(next * dpr));
        canvas.height = Math.max(1, Math.round(next * dpr));
      });
      controller.resize.observe(canvas);
    }
  }
  faceControllers.set(canvas, controller);
  return controller;
}

function mountAdvisorPortraits(root) {
  if (!root || typeof root.querySelectorAll !== "function") return;
  root.querySelectorAll("img.advisor-face").forEach((image) => {
    function fallback() {
      if (!image.isConnected) return;
      const canvas = document.createElement("canvas");
      canvas.className = image.className;
      canvas.dataset.advisor = image.dataset.advisor;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", image.alt);
      image.replaceWith(canvas);
      mountAdvisorFace(canvas, canvas.dataset.advisor)?.speak();
    }
    image.onerror = fallback;
    if (image.complete && !image.naturalWidth) fallback();
  });
}

function advisorFaceHTML(id, size, name) {
  const advisorId = Object.hasOwn(ADVISOR_FACES, id) ? id : "sam";
  return '<img class="advisor-face" data-advisor="' + advisorId + '" width="' + size + '" height="' + size +
    '" src="art/advisors/' + advisorId + '.webp" alt="Portrait of ' + name + '">';
}

if (typeof window !== "undefined") {
  window.AdvisorFaces = {
    features: faceFeatures,
    paint: paintAdvisorFace,
    mount: mountAdvisorFace,
    mountAll: mountAdvisorPortraits,
    html: advisorFaceHTML
  };
}
