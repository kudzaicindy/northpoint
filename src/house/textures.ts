import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/** Small deterministic PRNG so the model looks the same on every load. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIZE = 512;

function make(draw: (ctx: CanvasRenderingContext2D, size: number) => void): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  draw(ctx, SIZE);
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Fine per-pixel grain laid over whatever is already on the canvas. */
function grain(ctx: CanvasRenderingContext2D, size: number, amount: number, rand: () => number): void {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    d[i] = Math.min(255, Math.max(0, d[i]! + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1]! + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2]! + n));
  }
  ctx.putImageData(img, 0, 0);
}

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number): number => Math.min(255, Math.max(0, Math.round(v + amount)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

/** Timber boards running horizontally, each with its own tone and grain. */
export function planks(base: string, rows: number, seed: number, gap = 'rgba(30,18,8,.55)'): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    const h = size / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rand() * size * 0.5;
      while (x < size) {
        const len = size * (0.5 + rand() * 0.5);
        ctx.fillStyle = shade(base, (rand() - 0.5) * 34);
        ctx.fillRect(x, r * h, len, h);
        // grain streaks
        for (let g = 0; g < 14; g++) {
          ctx.strokeStyle = `rgba(60,36,14,${0.05 + rand() * 0.09})`;
          ctx.lineWidth = 0.6 + rand() * 1.2;
          const y = r * h + rand() * h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 4, x + len * 0.7, y + (rand() - 0.5) * 4, x + len, y);
          ctx.stroke();
        }
        ctx.fillStyle = gap; // butt joint
        ctx.fillRect(x, r * h, 1.5, h);
        x += len;
      }
      ctx.fillStyle = gap; // board edge
      ctx.fillRect(0, r * h, size, 1.5);
    }
    grain(ctx, size, 10, rand);
  });
}

/** Large-format tiles with grout lines. */
export function tiles(base: string, count: number, seed: number, grout = '#b9b6ae'): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    const s = size / count;
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const g = ctx.createLinearGradient(x * s, y * s, (x + 1) * s, (y + 1) * s);
        const t = (rand() - 0.5) * 12;
        g.addColorStop(0, shade(base, t + 6));
        g.addColorStop(1, shade(base, t - 6));
        ctx.fillStyle = g;
        ctx.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
      }
    }
    grain(ctx, size, 8, rand);
  });
}

/** Poured concrete: mottled grey with fine speckle. */
export function concrete(base: string, seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '40,40,40'},${0.03 + rand() * 0.05})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 14 + rand() * 50, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; // control joints
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);
    grain(ctx, size, 16, rand);
  });
}

/** Mown lawn: patches of tone with fine blade streaks. */
export function grass(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#7c9d58';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '130,175,80' : '70,120,50'},${0.07 + rand() * 0.1})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 20 + rand() * 70, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 2600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(160,205,100,.35)' : 'rgba(45,90,35,.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 3, y - 3 - rand() * 5);
      ctx.stroke();
    }
    grain(ctx, size, 14, rand);
  });
}

/** Soft off-white plaster with faint trowel marks. */
export function plaster(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(120,105,85,${0.012 + rand() * 0.02})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 30 + rand() * 90, 0, Math.PI * 2);
      ctx.fill();
    }
    grain(ctx, size, 10, rand);
  });
}

/** Woven rug: border, field and a soft pattern. */
export function rug(field: string, border: string, seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = border;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = field;
    ctx.fillRect(34, 34, size - 68, size - 68);
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, size - 104, size - 104);
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.1 + rand() * 0.12})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(size / 2, 90 + i * 12);
      ctx.lineTo(size - 90 - i * 12, size / 2);
      ctx.lineTo(size / 2, size - 90 - i * 12);
      ctx.lineTo(90 + i * 12, size / 2);
      ctx.closePath();
      ctx.stroke();
    }
    grain(ctx, size, 28, rand);
  });
}

/** Tarmac: dark, slightly mottled, no joints. */
export function asphalt(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#3c3e42';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${0.01 + rand() * 0.014})`;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 60 + rand() * 120, 0, Math.PI * 2);
      ctx.fill();
    }
    grain(ctx, size, 46, rand);
  });
}

/** Rough bark with vertical fissures. */
export function bark(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#5b4631';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 260; i++) {
      const x = rand() * size;
      ctx.strokeStyle = `rgba(${rand() > 0.4 ? '25,16,8' : '150,120,85'},${0.18 + rand() * 0.3})`;
      ctx.lineWidth = 1 + rand() * 3;
      ctx.beginPath();
      ctx.moveTo(x, rand() * size);
      ctx.bezierCurveTo(x + 6, rand() * size, x - 6, rand() * size, x + (rand() - 0.5) * 8, rand() * size);
      ctx.stroke();
    }
    grain(ctx, size, 22, rand);
  });
}

/** Dense leaf cover for clipped hedges. */
export function leaves(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#27441f';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 3200; i++) {
      const t = rand();
      ctx.fillStyle = t < 0.3 ? '#1a3016' : t < 0.7 ? '#3d6a2e' : '#6a9a45';
      ctx.beginPath();
      ctx.ellipse(rand() * size, rand() * size, 3 + rand() * 5, 2 + rand() * 3, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    grain(ctx, size, 16, rand);
  });
}

/** Interlocking hexagonal paving, as in the car park. Seamless: 12 columns x 10 rows. */
export function pavers(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    const cols = 12;
    const rows = 10;
    const radius = size / (cols * 1.5);
    const rowStep = size / rows;
    const k = rowStep / (Math.sqrt(3) * radius); // squash vertically so the tile repeats exactly
    ctx.fillStyle = '#6e7176';
    ctx.fillRect(0, 0, size, size);
    for (let c = -1; c <= cols; c++) {
      for (let r = -1; r <= rows; r++) {
        const cx = c * 1.5 * radius;
        const cy = r * rowStep + (((c % 2) + 2) % 2 ? rowStep / 2 : 0);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = cx + (radius - 1.4) * Math.cos(a);
          const py = cy + (radius - 1.4) * k * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const v = 150 + (rand() - 0.5) * 26;
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
        ctx.fill();
      }
    }
    grain(ctx, size, 14, rand);
  });
}

/** Stacked stone cladding blocks (Arlington pier, etc.). */
export function stone(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#8a8e94';
    ctx.fillRect(0, 0, size, size);
    const rows = 10;
    const h = size / rows;
    for (let r = 0; r < rows; r++) {
      let x = r % 2 ? -h * 0.4 : 0;
      while (x < size) {
        const w = h * (1.4 + rand() * 1.1);
        const tone = 120 + rand() * 50;
        ctx.fillStyle = `rgb(${tone},${tone + 2},${tone + 6})`;
        ctx.fillRect(x + 1, r * h + 1, w - 2, h - 2);
        ctx.strokeStyle = 'rgba(40,42,46,.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1, r * h + 1, w - 2, h - 2);
        x += w;
      }
    }
    grain(ctx, size, 18, rand);
  });
}

/** Interlocking cobble driveway (light / mid / charcoal diamonds). */
export function cobble(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#6e7278';
    ctx.fillRect(0, 0, size, size);
    const step = size / 16;
    for (let y = -1; y < 18; y++) {
      for (let x = -1; x < 18; x++) {
        const cx = x * step + (y % 2 ? step / 2 : 0);
        const cy = y * step;
        const v = rand();
        const c = v < 0.33 ? 210 : v < 0.66 ? 150 : 70;
        ctx.fillStyle = `rgb(${c},${c + 2},${c + 4})`;
        ctx.beginPath();
        ctx.moveTo(cx, cy - step * 0.42);
        ctx.lineTo(cx + step * 0.42, cy);
        ctx.lineTo(cx, cy + step * 0.42);
        ctx.lineTo(cx - step * 0.42, cy);
        ctx.closePath();
        ctx.fill();
      }
    }
    grain(ctx, size, 12, rand);
  });
}

/** Dark grey marble with pale veins, used for the feature piers. */
export function marble(seed: number): CanvasTexture {
  return make((ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = '#4b4f55';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 46; i++) {
      ctx.strokeStyle = `rgba(235,235,240,${0.08 + rand() * 0.3})`;
      ctx.lineWidth = 0.6 + rand() * 2.4;
      ctx.beginPath();
      const x = rand() * size;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (rand() - 0.5) * 200, size * 0.3, x + (rand() - 0.5) * 220, size * 0.7, x + (rand() - 0.5) * 120, size);
      ctx.stroke();
    }
    grain(ctx, size, 12, rand);
  });
}
