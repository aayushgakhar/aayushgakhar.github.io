// Interactive simulations for the "systems" section. Each one runs only while on screen,
// and plays itself until the visitor takes over the controls.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Pt = [number, number]; // percent of the stage

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

function fly(stage: HTMLElement, from: Pt, to: Pt, colour = 'var(--acc)', ms = 420): Promise<void> {
  if (reduce) return sleep(ms);
  const el = document.createElement('i');
  el.className = 'pkt';
  el.style.setProperty('--c', colour);
  stage.append(el);
  const anim = el.animate(
    [
      { left: `${from[0]}%`, top: `${from[1]}%` },
      { left: `${to[0]}%`, top: `${to[1]}%` },
    ],
    { duration: ms, easing: 'linear' },
  );
  const done = (): void => el.remove();
  return anim.finished.then(done, done);
}

function flash(el: Element | null, cls = 'hit'): void {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

interface Sim {
  tick: () => void;
  every: number;
  auto?: () => void;
  autoEvery?: number;
}

// Runs a sim's tick while the card is visible; `auto` drives it until the visitor interacts.
function run(root: HTMLElement, sim: Sim): { touched: () => void } {
  let timer = 0;
  let autoTimer = 0;
  let hands = false;

  const stop = (): void => {
    clearInterval(timer);
    clearInterval(autoTimer);
    timer = autoTimer = 0;
  };
  const start = (): void => {
    if (timer) return;
    timer = window.setInterval(sim.tick, sim.every);
    if (sim.auto && !hands && !reduce) autoTimer = window.setInterval(sim.auto, sim.autoEvery ?? 5000);
  };

  new IntersectionObserver(
    ([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()),
    { threshold: 0.25 },
  ).observe(root);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });

  return {
    touched: () => {
      hands = true;
      clearInterval(autoTimer);
      autoTimer = 0;
    },
  };
}

const q = <T extends HTMLElement = HTMLElement>(root: HTMLElement, sel: string): T => root.querySelector<T>(sel)!;

function circuitBreaker(root: HTMLElement): void {
  const stage = q(root, '.stage');
  const breaker = q(root, '[data-node="breaker"]');
  const service = q(root, '[data-node="service"]');
  const stateEl = q(root, '[data-state]');
  const button = q<HTMLButtonElement>(root, 'button');
  const okEl = q(root, '[data-ok]');
  const failEl = q(root, '[data-fail]');
  const fastEl = q(root, '[data-fast]');

  const CLIENT: Pt = [10, 50];
  const BREAKER: Pt = [48, 50];
  const SERVICE: Pt = [88, 50];

  let healthy = true;
  let state: 'closed' | 'open' | 'half-open' = 'closed';
  let failures = 0;
  let openUntil = 0;
  let probing = false;
  const counts = { ok: 0, fail: 0, fast: 0 };

  const setState = (next: typeof state): void => {
    state = next;
    stateEl.textContent = next;
    root.dataset.breaker = next;
    flash(breaker);
  };

  const render = (): void => {
    okEl.textContent = String(counts.ok);
    failEl.textContent = String(counts.fail);
    fastEl.textContent = String(counts.fast);
  };

  const setHealthy = (value: boolean): void => {
    healthy = value;
    service.classList.toggle('down', !value);
    button.textContent = value ? 'Kill the downstream service' : 'Bring it back';
    button.classList.toggle('danger', value);
  };

  async function request(): Promise<void> {
    await fly(stage, CLIENT, BREAKER, 'var(--text)', 300);

    if (state === 'open') {
      if (performance.now() < openUntil) {
        counts.fast++;
        render();
        await fly(stage, BREAKER, CLIENT, 'var(--warn)', 220);
        return;
      }
      setState('half-open');
    }
    if (state === 'half-open') {
      // Only one probe is let through; everything else still fails fast.
      if (probing) {
        counts.fast++;
        render();
        await fly(stage, BREAKER, CLIENT, 'var(--warn)', 220);
        return;
      }
      probing = true;
    }

    const wasProbe = state === 'half-open';
    await fly(stage, BREAKER, SERVICE, 'var(--text)', 320);

    if (healthy) {
      flash(service);
      await fly(stage, SERVICE, CLIENT, 'var(--acc)', 520);
      counts.ok++;
      failures = 0;
      if (wasProbe) {
        probing = false;
        setState('closed');
      }
    } else {
      await sleep(650); // the call hangs until it times out
      await fly(stage, SERVICE, BREAKER, 'var(--bad)', 320);
      counts.fail++;
      failures++;
      if (wasProbe) probing = false;
      if (wasProbe || (state === 'closed' && failures >= 3)) {
        openUntil = performance.now() + 3200;
        setState('open');
      }
    }
    render();
  }

  const sim = run(root, {
    every: 520,
    tick: () => void request(),
    autoEvery: 5200,
    auto: () => setHealthy(!healthy),
  });

  button.addEventListener('click', () => {
    sim.touched();
    setHealthy(!healthy);
  });
  setHealthy(true);
  setState('closed');
}

function configCache(root: HTMLElement): void {
  const stage = q(root, '.stage');
  const tiles = [...root.querySelectorAll<HTMLElement>('.tile')];
  const versionEl = q(root, '[data-version]');
  const syncEl = q(root, '[data-sync]');
  const button = q<HTMLButtonElement>(root, 'button');
  const s3 = q(root, '[data-node="s3"]');
  const kafka = q(root, '[data-node="kafka"]');

  const ADMIN: Pt = [9, 50];
  const S3: Pt = [30, 22];
  const KAFKA: Pt = [30, 78];

  let version = 41;
  let busy = false;

  const centre = (el: HTMLElement): Pt => {
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return [((r.left + r.width / 2 - s.left) / s.width) * 100, ((r.top + r.height / 2 - s.top) / s.height) * 100];
  };

  async function push(): Promise<void> {
    if (busy) return;
    busy = true;
    version++;
    let synced = 0;
    versionEl.textContent = `v${version}`;
    syncEl.textContent = `0/${tiles.length}`;
    for (const t of tiles) t.classList.add('stale');

    await Promise.all([fly(stage, ADMIN, S3, 'var(--acc2)', 380), fly(stage, ADMIN, KAFKA, 'var(--acc2)', 380)]);
    flash(s3);
    flash(kafka);

    await Promise.all(
      tiles.map(async (tile, i) => {
        await sleep(i * 38);
        await fly(stage, KAFKA, centre(tile), 'var(--acc)', 420);
        tile.classList.remove('stale');
        flash(tile);
        syncEl.textContent = `${++synced}/${tiles.length}`;
      }),
    );
    busy = false;
  }

  const sim = run(root, { every: 4200, tick: () => void push() });
  button.addEventListener('click', () => {
    sim.touched();
    void push();
  });
  versionEl.textContent = `v${version}`;
  syncEl.textContent = `${tiles.length}/${tiles.length}`;
}

function redisResolver(root: HTMLElement): void {
  const stage = q(root, '.stage');
  const button = q<HTMLButtonElement>(root, 'button');
  const servedEl = q(root, '[data-served]');
  const activeEl = q(root, '[data-active]');
  const resolver = q(root, '[data-node="resolver"]');

  const SERVICES: Pt[] = [
    [10, 18],
    [10, 50],
    [10, 82],
  ];
  const RESOLVER: Pt = [47, 50];
  const CLUSTERS: Record<'a' | 'b', Pt> = { a: [88, 24], b: [88, 76] };

  let active: 'a' | 'b' = 'a';
  let served = 0;

  const setActive = (next: 'a' | 'b'): void => {
    active = next;
    root.dataset.cluster = next;
    activeEl.textContent = `cluster-${next}`;
    button.textContent = `Switch to cluster-${next === 'a' ? 'b' : 'a'}`;
    flash(resolver);
  };

  async function request(): Promise<void> {
    const from = SERVICES[Math.floor(Math.random() * SERVICES.length)];
    await fly(stage, from, RESOLVER, 'var(--text)', 340);
    // The cluster is resolved at call time, so in-flight requests follow a switch.
    const target = active;
    await fly(stage, RESOLVER, CLUSTERS[target], target === 'a' ? 'var(--acc)' : 'var(--acc2)', 380);
    flash(root.querySelector(`[data-node="cluster-${target}"]`));
    servedEl.textContent = String(++served);
  }

  const sim = run(root, {
    every: 260,
    tick: () => void request(),
    autoEvery: 4600,
    auto: () => setActive(active === 'a' ? 'b' : 'a'),
  });
  button.addEventListener('click', () => {
    sim.touched();
    setActive(active === 'a' ? 'b' : 'a');
  });
  setActive('a');
}

function jobScheduler(root: HTMLElement): void {
  const cells = [...root.querySelectorAll<HTMLElement>('.job')];
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-every]')];
  const cronEl = q(root, '[data-cron]');
  const firedEl = q(root, '[data-fired]');

  let every = Number(chips[0].dataset.every);
  let fired = 0;
  const due = cells.map(() => performance.now() + Math.random() * every);

  const setEvery = (ms: number): void => {
    every = ms;
    const now = performance.now();
    for (let i = 0; i < due.length; i++) due[i] = now + Math.random() * ms;
    for (const chip of chips) chip.classList.toggle('on', Number(chip.dataset.every) === ms);
    cronEl.textContent = `*/${ms / 1000} * * * * *`;
    flash(cronEl);
  };

  const sim = run(root, {
    every: 80,
    tick: () => {
      const now = performance.now();
      for (let i = 0; i < cells.length; i++) {
        if (now < due[i]) continue;
        due[i] = now + every * (0.85 + Math.random() * 0.3);
        flash(cells[i]);
        fired++;
      }
      firedEl.textContent = String(fired);
    },
    autoEvery: 4200,
    auto: () => {
      const i = chips.findIndex((c) => c.classList.contains('on'));
      setEvery(Number(chips[(i + 1) % chips.length].dataset.every));
    },
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      sim.touched();
      setEvery(Number(chip.dataset.every));
    });
  }
  setEvery(every);
}

const sims: Record<string, (root: HTMLElement) => void> = {
  breaker: circuitBreaker,
  cache: configCache,
  redis: redisResolver,
  scheduler: jobScheduler,
};

export function initSystems(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-sim]')) {
    sims[root.dataset.sim ?? '']?.(root);
  }
}
