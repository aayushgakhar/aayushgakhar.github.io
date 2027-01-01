// Page-wide effects: reveals, counters, text scramble, cursor glow, tilt, magnetic links.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

function onceVisible(els: Iterable<Element>, run: (el: HTMLElement) => void, threshold = 0.2): void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold, rootMargin: '0px 0px -6% 0px' },
  );
  for (const el of els) io.observe(el);
}

function reveals(): void {
  onceVisible(document.querySelectorAll('[data-reveal]'), (el) => el.classList.add('in'), 0.12);
}

function counters(): void {
  onceVisible(document.querySelectorAll('[data-count]'), (el) => {
    const to = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals ?? 0);
    if (reduce) {
      el.textContent = to.toFixed(decimals);
      return;
    }
    const started = performance.now();
    const duration = 1600;
    const tick = (now: number): void => {
      // A frame can be stamped slightly before "started", so clamp both ends.
      const p = Math.max(0, Math.min(1, (now - started) / duration));
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.6);
}

const GLYPHS = '01<>/\\[]{}=+*#$%&_';

function scramble(el: HTMLElement, text = el.dataset.text ?? el.textContent ?? ''): void {
  el.dataset.text = text;
  if (reduce) {
    el.textContent = text;
    return;
  }
  const started = performance.now();
  const duration = 500 + text.length * 22;
  const tick = (now: number): void => {
    const p = Math.max(0, Math.min(1, (now - started) / duration));
    const settled = Math.floor(p * text.length);
    let out = text.slice(0, settled);
    for (let i = settled; i < text.length; i++) {
      out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function scrambles(): void {
  onceVisible(document.querySelectorAll('[data-scramble]'), (el) => scramble(el), 0.5);
}

function cursorGlow(): void {
  const glow = document.querySelector<HTMLElement>('.cursor-glow');
  if (!glow || !finePointer || reduce) return;
  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let tx = x;
  let ty = y;
  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    glow.classList.add('on');
  });
  const loop = (): void => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
}

function tilt(): void {
  if (!finePointer || reduce) return;
  for (const card of document.querySelectorAll<HTMLElement>('[data-tilt]')) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', `${(0.5 - py) * 9}deg`);
      card.style.setProperty('--ry', `${(px - 0.5) * 11}deg`);
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }
}

// Cards with a spotlight that follows the pointer.
function spotlights(): void {
  if (!finePointer) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-spot]')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }
}

function magnetic(): void {
  if (!finePointer || reduce) return;
  for (const el of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }
}

function scrollDriven(): void {
  const bar = document.querySelector<HTMLElement>('.progress');
  const timeline = document.querySelector<HTMLElement>('.timeline');
  const marquee = document.querySelector<HTMLElement>('.marquee');
  const nav = document.querySelector<HTMLElement>('.nav');
  let lastY = scrollY;
  let skew = 0;
  let queued = false;

  const update = (): void => {
    queued = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty('--p', String(max > 0 ? y / max : 0));
    nav?.classList.toggle('scrolled', y > 40);

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = (innerHeight * 0.62 - r.top) / r.height;
      timeline.style.setProperty('--p', String(Math.min(1, Math.max(0, p))));
    }

    if (marquee && !reduce) {
      skew += (Math.max(-9, Math.min(9, (y - lastY) * 0.16)) - skew) * 0.35;
      marquee.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
    }
    lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  window.addEventListener('resize', update);
  update();

  // Let the marquee settle back to straight once scrolling stops.
  if (marquee && !reduce) {
    setInterval(() => {
      if (Math.abs(skew) < 0.05) return;
      skew *= 0.7;
      marquee.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
    }, 60);
  }
}

function activeSection(): void {
  const links = new Map<string, HTMLElement>();
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]')) {
    links.set(a.hash.slice(1), a);
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const [id, a] of links) a.classList.toggle('active', id === entry.target.id);
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  for (const id of links.keys()) {
    const section = document.getElementById(id);
    if (section) io.observe(section);
  }
}

function clock(): void {
  const el = document.querySelector<HTMLElement>('[data-clock]');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const tick = (): void => {
    el.textContent = `${fmt.format(new Date())} IST`;
  };
  tick();
  setInterval(tick, 1000);
}

export function initFx(): void {
  reveals();
  counters();
  scrambles();
  cursorGlow();
  tilt();
  spotlights();
  magnetic();
  scrollDriven();
  activeSection();
  clock();
}
