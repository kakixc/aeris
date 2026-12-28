(() => {
  const hero = document.querySelector(".hero");
  const flight = hero.querySelector(".flight");
  const canvas = document.querySelector("#plane");
  const ctx = canvas.getContext("2d");
  const layers = ["sky", "range", "meadow", "grass"].map((name) => hero.querySelector("." + name));
  const panel = document.querySelector(".workspace");
  const trail = document.querySelector(".trail");
  const toggle = document.querySelector("#motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width:740px), (max-aspect-ratio:4/5)");
  let enabled = !reduced.matches;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    frame = 0;
  let progress = 0,
    targetProgress = 0;
  let launch = enabled && scrollY < 10 ? 1 : 0;
  let startTime;

  // Project folded paper from local coordinates. Z points toward the viewer.
  function draw(bank, yaw, pitch) {
    const cos = Math.cos,
      sin = Math.sin;
    function project(u, v, w) {
      const by = cos(bank) * v + sin(bank) * w;
      const bz = cos(bank) * w - sin(bank) * v;
      const bx = cos(yaw) * u + sin(yaw) * bz;
      const z = cos(yaw) * bz - sin(yaw) * u;
      const scale = 745 / (1 - z / 4.8);
      return [
        666 + scale * (bx * cos(pitch) - by * sin(pitch)),
        360 + scale * (bx * sin(pitch) + by * cos(pitch)),
      ];
    }
    const nose = project(0.77, 0, 0);
    const far = project(-0.42, -0.01, -0.58);
    const back = project(-0.37, 0, -0.045);
    const base = project(-0.38, 0.235, 0.01);
    const near = project(-0.37, 0, 0.065);
    const wing = project(-0.42, -0.012, 0.62);
    const point = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const tint = Math.round(28 * Math.sin(bank - 0.8));
    ctx.setTransform(canvas.width / 1200, 0, 0, canvas.height / 800, 0, 0);
    ctx.clearRect(0, 0, 1200, 800);
    function face(points, from, to, colors) {
      const gradient = ctx.createLinearGradient(...from, ...to);
      colors.forEach(([stop, color]) => gradient.addColorStop(stop, color));
      ctx.beginPath();
      points.forEach((p) => ctx.lineTo(...p));
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }
    // A second paper edge, shadows inside the spine and light across the two wings.
    const edge = (p) => [p[0], p[1] + 4];
    const spine = point(back, near, 0.58);
    face([nose, edge(far), edge(back)], far, nose, [
      [0, "#aebfdf"],
      [1, "#fafcff"],
    ]);
    face([nose, far, back], far, point(back, nose, 0.32), [
      [0, "#fffef9"],
      [0.47, "#f5f7fc"],
      [0.93, "#c6d6ef"],
      [1, "#b2c5e2"],
    ]);
    face([nose, back, base], back, base, [
      [0, "#8ba4cf"],
      [0.7, "#435f9b"],
      [1, "#b1c9ed"],
    ]);
    face([nose, back, spine], back, spine, [
      [0, "#7091c6"],
      [1, "#36538a"],
    ]);
    face([nose, base, near], base, point(near, nose, 0.22), [
      [0, "#e1ebff"],
      [0.56, "#9bafd2"],
      [1, "#728cbb"],
    ]);
    face([nose, edge(near), edge(wing)], near, wing, [
      [0, "#93a8cb"],
      [1, "#d7e2f6"],
    ]);
    face([nose, near, wing], near, point(wing, nose, 0.19), [
      [0, "#c7d7f0"],
      [0.016, "#f8faff"],
      [0.028, "#e1e9fa"],
      [0.46, "rgb(" + (237 + tint) + "," + (242 + tint) + ",253)"],
      [1, "#fffef9"],
    ]);
    // The folded-over leading edge catches the sun at a different angle.
    const crease = point(wing, near, 0.16);
    face([nose, crease, wing], crease, wing, [
      [0, "#dde6f694"],
      [0.06, "#ffffffff"],
      [1, "#e4edfb"],
    ]);
    face([nose, far, point(far, back, 0.14)], far, back, [
      [0, "#ffffff"],
      [0.15, "#e7edf890"],
    ]);
    // Printed Aeris symbol follows the plane of the wing.
    const logo = (a, b) => project(-0.309 + a * 0.0027, -0.009, 0.344 + b * 0.0033 - a * 0.0013);
    ctx.fillStyle = "#2053ac";
    for (const shape of [
      [
        [0, 33],
        [20, 3],
        [27, 3],
        [13, 33],
      ],
      [
        [16, 33],
        [28, 6],
        [31, 17],
        [24, 33],
      ],
      [
        [27, 33],
        [32, 21],
        [41, 33],
      ],
    ]) {
      ctx.beginPath();
      shape.forEach(([a, b]) => ctx.lineTo(...logo(a, b)));
      ctx.closePath();
      ctx.fill();
    }
  }

  function render(now) {
    frame = 0;
    if (launch) {
      startTime ??= now;
      launch = Math.pow(Math.max(0, 1 - (now - startTime) / 1450), 3);
    }
    x += (targetX - x) * 0.095;
    y += (targetY - y) * 0.095;
    progress += (targetProgress - progress) * 0.18;
    const mobile = narrow.matches;
    const drift = mobile ? 10 : 24;
    const depth = progress * hero.offsetHeight;
    const reveal = enabled ? Math.max(0, 1 - progress * 1.35) : 0;
    panel.style.transform = reveal
      ? "rotateX(" + reveal * 14 + "deg) translateY(" + reveal * 44 + "px)"
      : "none";
    trail.style.transform = mobile ? "none" : "translate(" + -x * 16 + "px," + -y * 18 + "px)";
    const opening = [0, 14, 30, 68];
    layers.forEach((layer, i) => {
      const dx = -x * [3, 9, 17, 30][i];
      const dy = -y * [2, 4, 6, 9][i] + depth * [0.32, 0.21, 0.115, 0.025][i] + opening[i] * launch;
      layer.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
    });
    const mx = x * drift + progress * (mobile ? 116 : 280) - launch * (mobile ? 28 : 64);
    const my = y * drift - progress * (mobile ? 36 : 88) + launch * 104;
    flight.style.transform =
      "translate3d(" + mx + "px," + my + "px,0) scale(" + (1 - 0.56 * launch + 0.24 * progress) + ")";
    draw(
      0.69 + y * 0.19 + x * 0.055 - progress * 0.25 + launch * 0.24,
      0.57 - x * 0.14 + launch * 0.12,
      -0.435 + y * 0.09 - progress * 0.23 + launch * 0.14,
    );
    if (
      launch ||
      Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(targetProgress - progress) > 0.0005
    )
      request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function scroll() {
    targetProgress = enabled ? Math.max(0, Math.min(1, scrollY / hero.offsetHeight)) : 0;
    if (targetProgress !== progress && (targetProgress < 1 || progress < 0.999)) request();
  }
  function resize() {
    const width = Math.min(1800, Math.round(flight.clientWidth * Math.max(1.5, devicePixelRatio)));
    canvas.width = width;
    canvas.height = Math.round(width / 1.5);
    scroll();
    request();
  }
  function setMotion(value) {
    enabled = value;
    document.documentElement.classList.toggle("still", !enabled);
    toggle.setAttribute("aria-checked", String(enabled));
    if (!enabled) x = y = targetX = targetY = progress = launch = 0;
    scroll();
    request();
  }
  hero.addEventListener("pointermove", (event) => {
    if (!enabled || event.pointerType === "touch") return;
    targetX = (event.clientX / hero.clientWidth) * 2 - 1;
    targetY = ((event.clientY + scrollY) / hero.offsetHeight) * 2 - 1;
    request();
  });
  hero.addEventListener("pointerleave", () => {
    targetX = targetY = 0;
    request();
  });
  toggle.addEventListener("click", () => setMotion(!enabled));
  reduced.addEventListener("change", () => setMotion(!reduced.matches));
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize);
  setMotion(enabled);
  resize();
})();
