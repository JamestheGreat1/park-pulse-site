// Render the homepage's existing particle positions and timing off the main thread.
let surface, ctx, width, height, frame, flakes;

function makeFlake({ x, top, duration, offset, size }) {
  const sprite = new OffscreenCanvas(40, 40);
  const brush = sprite.getContext("2d");
  brush.fillStyle = "rgba(255,255,255,.92)";
  brush.shadowColor = "rgba(255,255,255,.22)";
  brush.shadowBlur = 8;
  brush.beginPath();
  brush.arc(20, 20, size / 2, 0, Math.PI * 2);
  brush.fill();
  return { sprite, x, top, duration, offset, origin: size / 2 - 20 };
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);
  for (const flake of flakes) {
    const t = ((time + flake.offset) % flake.duration) / flake.duration;
    const y = height * (flake.top - .12 + 1.32 * t) + flake.origin;
    if (y < -40 || y > height) continue;
    ctx.globalAlpha = t < .1 ? .52 * t / .1 : .52 - .46 * (t - .1) / .9;
    ctx.drawImage(flake.sprite, width * flake.x - 8 + 34 * t + flake.origin, y);
  }
  frame = requestAnimationFrame(draw);
}

self.onmessage = ({ data }) => {
  if (data.canvas) {
    flakes = data.flakes.map(makeFlake);
    surface = data.canvas;
    ctx = surface.getContext("2d");
    if (!ctx) throw new Error("Snow canvas unavailable");
  }
  if (frame != null) cancelAnimationFrame(frame);
  frame = null;
  if (data.hidden) return;
  width = data.width;
  height = data.height;
  // Bound the texture cost on high-DPI and ultrawide displays.
  const scale = Math.min(1, Math.sqrt(2073600 / (width * height)));
  surface.width = Math.max(1, Math.round(width * scale));
  surface.height = Math.max(1, Math.round(height * scale));
  ctx.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0);
  draw(performance.now());
  self.postMessage("ready");
};
