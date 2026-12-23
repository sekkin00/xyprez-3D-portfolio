import { Color, Group, MathUtils } from "three";
import { gsap } from "gsap";

export const hoverConfig = {
  scale: 1.12,
  scales: { sign: 1.06, monitor: 1.07, wall: 1.06, logo: 1.16, book: 1.16 },
  reducedPop: 0.2, // Fraction of the normal pop, without a wiggle.
  duration: 0.28, // Seconds to ease in or out.
  cycle: 0.5, // Seconds per full sway.
  angle: 2, // Degrees to either side.
  sway: 0.018,
  lift: 0.05,
  wallClearance: 0.025, // Pull forward as the object grows.
  glow: new Color(0xffca79),
  glowStrength: 0.4,
  paper: {
    scale: 1.04, cycle: 2, angle: 1, sway: 0.003, lift: 0.006, wallClearance: 0.01,
  },
};

function prepareHover(room, target, requestRender) {
  // Scale around the box center so a sign and its separate lettering move together.
  const pivot = new Group();
  target.box.getCenter(pivot.position);
  // Nest paper pivots under the board so they move with it in room mode.
  const paper = target.hotspot.action === "paper";
  const parent = paper ? target.parts[0].parent : room;
  parent.worldToLocal(pivot.position);
  parent.add(pivot);
  for (const part of target.parts) pivot.attach(part);
  const home = pivot.position.clone();
  const motion = paper ? hoverConfig.paper : hoverConfig;
  const { hoverScale = motion.scale, wallAxis } = target.hotspot;
  // Rotate parallel to the wall so the corners stay clear.
  const tiltAxis = wallAxis ?? "z";
  const swayAxis = tiltAxis === "x" ? "z" : "x";

  // Share clones within this hotspot only. Other objects keep their materials.
  const clones = new Map();
  function cloneMaterial(material) {
    if (!clones.has(material)) clones.set(material, material.clone());
    return clones.get(material);
  }
  pivot.traverse((mesh) => {
    if (!mesh.isMesh) return;
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(cloneMaterial)
      : cloneMaterial(mesh.material);
  });

  const state = { pop: 0, shake: 0, glow: 0 };
  function draw() {
    // Keep the same rhythm even if the pointer leaves and comes right back.
    const wave =
      state.shake * Math.sin((2 * Math.PI * gsap.ticker.time) / motion.cycle);
    pivot.scale.setScalar(1 + (hoverScale - 1) * state.pop);
    pivot.rotation[tiltAxis] = MathUtils.degToRad(motion.angle) * wave;
    pivot.position.copy(home);
    pivot.position.y += motion.lift * state.pop;
    pivot.position[swayAxis] += motion.sway * wave;
    if (wallAxis)
      pivot.position[wallAxis] -= motion.wallClearance * state.pop;
    for (const [original, clone] of clones) {
      clone.emissive
        ?.copy(original.emissive)
        .lerp(hoverConfig.glow, hoverConfig.glowStrength * state.glow);
    }
    requestRender();
  }

  return function animate(hovered, reduced) {
    const wiggle = hovered && !reduced;
    const pop = reduced ? hoverConfig.reducedPop : 1;
    gsap.ticker.remove(draw);
    gsap.to(state, {
      pop: hovered ? pop : 0,
      shake: wiggle ? 1 : 0,
      glow: hovered ? 1 : 0,
      duration: hoverConfig.duration,
      ease: hovered ? "power2.out" : "sine.inOut",
      overwrite: true,
      onUpdate: draw,
      onComplete() {
        // Only a fully hovered, moving object needs continuous updates.
        if (wiggle) gsap.ticker.add(draw);
      },
    });
  };
}

export function createHover(canvas, room, targets, requestRender) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const effects = new Map();
  for (const target of targets) {
    effects.set(target, prepareHover(room, target, requestRender));
  }

  let activeEffect;
  motion.addEventListener("change", () => {
    activeEffect?.(true, motion.matches);
  });

  return function setHover(target) {
    const nextEffect = effects.get(target);
    if (activeEffect === nextEffect) return;
    activeEffect?.(false, motion.matches);
    activeEffect = nextEffect;
    activeEffect?.(true, motion.matches);
    canvas.style.cursor = activeEffect ? "pointer" : "";
  };
}
