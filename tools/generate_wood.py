import numpy as np
from PIL import Image, ImageFilter
import sys, os

def smooth(w, h, gy, gx, rng):
    # Smooth value noise: a small random lattice expanded with bicubic interpolation.
    small = (rng.random((gy, gx)) * 255).astype(np.float32)
    img = Image.fromarray(small, mode='F').resize((w, h), Image.Resampling.BICUBIC)
    return np.asarray(img, dtype=np.float32) / 255.0

def wood(w, h, seed=7):
    rng = np.random.default_rng(seed)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, w, dtype=np.float32)[None, :]

    warp_slow = smooth(w, h, 3, 2, rng)
    warp_mid = smooth(w, h, 7, 3, rng)
    broad = smooth(w, h, 6, 2, rng)
    fibres = smooth(w, h, 220, 5, rng)
    fine = smooth(w, h, 420, 10, rng)
    pores = smooth(w, h, 680, 34, rng)

    # Long cathedral-like rings gently bent along the board.
    ycoord = yy * 21.0 + (warp_slow - 0.5) * 6.5 + (warp_mid - 0.5) * 2.3 + np.sin(xx * 2.1 + seed) * 0.55
    rings = 0.5 + 0.5 * np.sin(ycoord * 2.0 + broad * 3.2)
    rings = rings ** 1.3

    # Streaks stretched along the grain direction.
    streak = (0.52 * fibres + 0.28 * fine + 0.2 * broad)
    # Occasional darker pore lines.
    porous = np.clip((pores - 0.6) * 2.3, 0, 1)

    v = 0.50 * rings + 0.40 * streak + 0.10 * fine
    v = (v - np.percentile(v, 2)) / (np.percentile(v, 98) - np.percentile(v, 2) + 1e-6)
    v = np.clip(v, 0, 1)
    v = v + 0.13 * (broad - 0.5) - 0.16 * porous
    v = np.clip(v, 0, 1)

    # Rich walnut palette, from deep umber to honey-coloured late wood.
    stops = np.array([0.0, 0.2, 0.42, 0.63, 0.82, 1.0], dtype=np.float32)
    colours = np.array([
        [34, 16, 9],
        [60, 29, 15],
        [92, 48, 25],
        [126, 72, 38],
        [160, 99, 56],
        [194, 135, 84],
    ], dtype=np.float32)
    out = np.zeros((h, w, 3), dtype=np.float32)
    for c in range(3):
        out[:, :, c] = np.interp(v, stops, colours[:, c])
    # A soft, silky sheen running along the grain.
    sheen = (0.5 + 0.5 * np.sin(ycoord * 1.25 + 0.8)) * smooth(w, h, 3, 3, rng)
    out += (sheen[:, :, None] - 0.15) * np.array([18, 12, 7], dtype=np.float32)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGB')

if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    a = wood(1200, 760, seed=19)
    a.save(os.path.join(out, 'walnut-horizontal.webp'), 'WEBP', quality=86, method=6)
    a.rotate(90, expand=True).save(os.path.join(out, 'walnut-vertical.webp'), 'WEBP', quality=86, method=6)
    print('written:', out)
