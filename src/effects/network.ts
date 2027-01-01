// Hero background: a drifting service mesh with packets hopping between nodes.

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pulse: number;
}

interface Packet {
  from: number;
  to: number;
  t: number;
  speed: number;
  violet: boolean;
  hops: number;
}

const LINK = 165;

export function initNetwork(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -9999, y: -9999 };
  let w = 0;
  let h = 0;
  let nodes: Node[] = [];
  let packets: Packet[] = [];
  let neighbours: number[][] = [];
  let visible = true;
  let raf = 0;
  let last = 0;
  let INK = '';
  let ACC = '';
  let VIOLET = '';

  // Canvas can't use CSS variables, so read them again whenever the theme changes.
  function readColours(): void {
    const css = getComputedStyle(document.documentElement);
    INK = css.getPropertyValue('--ink-rgb');
    ACC = css.getPropertyValue('--acc-rgb');
    VIOLET = css.getPropertyValue('--acc2-rgb');
  }

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(Math.min(95, Math.max(26, (w * h) / 15000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() < 0.14 ? 3.2 : 1.6,
      pulse: 0,
    }));
    packets = [];
  }

  function spawn(from: number, hops = 0): void {
    const options = neighbours[from];
    if (!options || options.length === 0 || packets.length > 70) return;
    const to = options[Math.floor(Math.random() * options.length)];
    packets.push({ from, to, t: 0, speed: 0.9 + Math.random() * 0.9, violet: Math.random() < 0.3, hops });
  }

  function frame(now: number): void {
    const dt = Math.min(40, now - last || 16) / 16.67;
    last = now;
    ctx!.clearRect(0, 0, w, h);

    for (const n of nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < -20) n.x = w + 20;
      else if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20;
      else if (n.y > h + 20) n.y = -20;
      n.pulse *= 0.93;
    }

    neighbours = nodes.map(() => []);
    ctx!.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        neighbours[i].push(j);
        neighbours[j].push(i);
        ctx!.strokeStyle = `rgba(${INK}, ${0.11 * (1 - d / LINK)})`;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }

      // Nodes near the cursor light up and start sending traffic.
      const dp = Math.hypot(a.x - pointer.x, a.y - pointer.y);
      if (dp < 210) {
        const k = 1 - dp / 210;
        ctx!.strokeStyle = `rgba(${ACC}, ${0.5 * k})`;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(pointer.x, pointer.y);
        ctx!.stroke();
        a.pulse = Math.max(a.pulse, k * 0.8);
        if (Math.random() < 0.035 * k) spawn(i);
      }
    }

    if (Math.random() < 0.09 * dt) spawn(Math.floor(Math.random() * nodes.length));

    for (const n of nodes) {
      ctx!.fillStyle = `rgba(${ACC}, ${0.28 + n.pulse * 0.72})`;
      ctx!.beginPath();
      ctx!.arc(n.x, n.y, n.r + n.pulse * 3, 0, Math.PI * 2);
      ctx!.fill();
      if (n.pulse > 0.05) {
        ctx!.strokeStyle = `rgba(${ACC}, ${n.pulse * 0.5})`;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r + (1 - n.pulse) * 18, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    const next: Packet[] = [];
    for (const p of packets) {
      const a = nodes[p.from];
      const b = nodes[p.to];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > LINK * 1.8) continue;
      p.t += (p.speed * 2.4 * dt) / Math.max(d, 1);
      if (p.t >= 1) {
        b.pulse = 1;
        if (p.hops < 4 && Math.random() < 0.7) spawn(p.to, p.hops + 1);
        continue;
      }
      const colour = p.violet ? VIOLET : ACC;
      const x = a.x + (b.x - a.x) * p.t;
      const y = a.y + (b.y - a.y) * p.t;
      const tail = Math.max(0, p.t - 0.22);
      const grad = ctx!.createLinearGradient(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail, x, y);
      grad.addColorStop(0, `rgba(${colour}, 0)`);
      grad.addColorStop(1, `rgba(${colour}, 0.9)`);
      ctx!.strokeStyle = grad;
      ctx!.lineWidth = 1.6;
      ctx!.beginPath();
      ctx!.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail);
      ctx!.lineTo(x, y);
      ctx!.stroke();
      ctx!.fillStyle = `rgba(${colour}, 1)`;
      ctx!.beginPath();
      ctx!.arc(x, y, 2, 0, Math.PI * 2);
      ctx!.fill();
      next.push(p);
    }
    packets = next;

    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }

  function start(): void {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  readColours();
  resize();
  start();

  new MutationObserver(() => {
    readColours();
    if (reduce) start();
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });

  new ResizeObserver(() => {
    resize();
    if (reduce) start();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !document.hidden;
    if (visible && !reduce) start();
  }).observe(canvas);

  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible && !reduce) start();
  });

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });
  window.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -9999;
  });
}
