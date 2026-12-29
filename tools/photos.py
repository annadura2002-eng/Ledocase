"""Обработка фото: вырезает фон, убирает рябь от съёмки экрана, обрезает и сжимает.
Оригиналы лежат в assets/cases и assets/items, готовые файлы пишутся в assets/ready."""
import hashlib, json, re, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

try:
    from pillow_heif import register_heif_opener  # фото с iPhone (.heic)
    register_heif_opener()
except ImportError:
    pass

ROOT = Path(__file__).resolve().parent.parent
READY = ROOT / 'assets' / 'ready'
TYPES = {'.png', '.jpg', '.jpeg', '.webp', '.heic'}
SIZES = {'cases': (600, 540), 'items': (480, 345)}
VERSION = '1'  # увеличьте, чтобы переобработать все фото


def green_mask(rgb):
    r, g, b = (rgb[..., i].astype(np.int16) for i in range(3))
    return g - np.maximum(r, b)


def on_green(rgb):
    g = green_mask(rgb)
    return sum(g[y, x] > 80 for y in (0, -1) for x in (0, -1)) >= 3


def cut_green(rgb):
    alpha = np.clip((90 - green_mask(rgb)) / 55 * 255, 0, 255).astype(np.uint8)
    edge = cv2.erode(alpha, np.ones((7, 7), np.uint8)) < 250
    out = rgb.copy()
    out[..., 1] = np.where(edge, np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2])), rgb[..., 1])
    return np.dstack([out, alpha])


session = None


def cut_any(rgb):
    """Любой фон: нейросеть rembg. Возвращает None, если она не установлена."""
    global session
    try:
        from rembg import new_session, remove
    except ImportError:
        return None
    session = session or new_session('isnet-general-use')
    return np.array(remove(Image.fromarray(rgb), session=session, post_process_mask=True).convert('RGBA'))


def remove_moire(y):
    """Убирает регулярную сетку пикселей: гасит одиночные пики в спектре яркости."""
    h, w = y.shape
    pad = 32
    big = np.pad(y.astype(np.float32), pad, mode='reflect')
    spec = np.fft.fftshift(np.fft.fft2(big))
    mag = np.log1p(np.abs(spec)).astype(np.float32)
    # пик ярче соседей и по горизонтали, и по вертикали (прямые края дают линию, а не точку)
    excess = np.minimum(mag - cv2.blur(mag, (21, 1)), mag - cv2.blur(mag, (1, 21)))
    yy, xx = np.indices(mag.shape)
    far = np.hypot((yy - mag.shape[0] / 2) / mag.shape[0], (xx - mag.shape[1] / 2) / mag.shape[1]) > 0.08
    peaks = ((excess > 1.8) & far).astype(np.uint8)
    keep = 1 - cv2.GaussianBlur(cv2.dilate(peaks, np.ones((5, 5), np.uint8)).astype(np.float32), (5, 5), 0)
    clean = np.fft.ifft2(np.fft.ifftshift(spec * keep)).real[pad:pad + h, pad:pad + w]
    return np.clip(clean, 0, 255).astype(np.uint8)


def enhance(rgb):
    k = min(1.0, 1200 / max(rgb.shape[:2]))
    if k < 1:
        rgb = cv2.resize(rgb, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    y, cr, cb = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb))
    cr, cb = (cv2.GaussianBlur(cv2.medianBlur(c, 5), (0, 0), 2) for c in (cr, cb))  # цветные разводы
    y = cv2.fastNlMeansDenoising(remove_moire(y), None, 5, 7, 21)  # зерно
    return cv2.cvtColor(cv2.merge([y, cr, cb]), cv2.COLOR_YCrCb2RGB)


def fit(rgba, size):
    W, H = size
    ys, xs = np.where(rgba[..., 3] > 127)
    if len(xs):
        rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = rgba.shape[:2]
    z = min(W * .95 / w, H * .95 / h)
    nw, nh = max(1, round(w * z)), max(1, round(h * z))
    # уменьшаем с предумноженной прозрачностью, чтобы не было каймы
    a = rgba[..., 3:].astype(np.float32) / 255
    pre = np.dstack([rgba[..., :3] * a, a * 255]).astype(np.float32)
    pre = cv2.resize(pre, (nw, nh), interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_LANCZOS4)
    pre = np.clip(pre, 0, 255)
    alpha = pre[..., 3]
    rgb = np.clip(pre[..., :3] / np.maximum(alpha[..., None] / 255, 1e-3), 0, 255)
    rgb = np.clip(rgb * 1.5 - cv2.GaussianBlur(rgb, (0, 0), 1.2) * .5, 0, 255)  # резкость
    out = np.zeros((H, W, 4), np.uint8)
    x, y = (W - nw) // 2, (H - nh) // 2
    out[y:y + nh, x:x + nw] = np.dstack([rgb, alpha]).astype(np.uint8)
    return out


def process(src, kind):
    """Возвращает (картинка, удалось ли обработать полностью)."""
    img = ImageOps.exif_transpose(Image.open(src)).convert('RGBA')
    rgba = np.array(img)
    done = True
    if (rgba[..., 3] < 250).mean() < 0.01:  # прозрачности нет, значит есть фон
        rgb = rgba[..., :3]
        if on_green(rgb):
            rgba = cut_green(rgb)
        else:
            if kind == 'items':
                rgb = enhance(rgb)
            cut = cut_any(rgb)
            # если нейросеть стёрла почти всё, лучше оставить фото с фоном
            if cut is not None and (cut[..., 3] > 127).mean() > 0.02:
                rgba = cut
            else:
                done = cut is not None
                rgba = np.dstack([rgb, np.full(rgb.shape[:2], 255, np.uint8)])
                print(f'  ! {src.name}: фон не вырезан')
    return fit(rgba, SIZES[kind]), done


def main():
    cache_file = READY / 'cache.json'
    cache = json.loads(cache_file.read_text()) if cache_file.exists() else {}
    fresh, photos, errors = {}, {}, 0
    for kind in SIZES:
        out_dir = READY / kind
        out_dir.mkdir(parents=True, exist_ok=True)
        sources = {}
        for src in sorted((ROOT / 'assets' / kind).iterdir()):
            if src.suffix.lower() in TYPES:
                sources[src.stem.lower()] = src
        for name, src in sources.items():
            out = out_dir / f'{name}.png'
            key = f'{kind}/{name}'
            digest = hashlib.sha1(VERSION.encode() + src.read_bytes()).hexdigest()
            if cache.get(key) != digest or not out.exists():
                print(f'{src.relative_to(ROOT)}')
                try:
                    result, done = process(src, kind)
                    Image.fromarray(result).quantize(256, method=Image.Quantize.FASTOCTREE).save(out, 'PNG', optimize=True)
                except Exception as e:  # одно битое фото не должно останавливать остальные
                    print(f'  ! {src.name}: {e}')
                    errors += 1
                    continue
            else:
                done = True
            if done:
                fresh[key] = digest
            photos[name] = f'assets/ready/{kind}/{name}.png?v={digest[:8]}'
        for old in [*out_dir.glob('*.png'), *out_dir.glob('*.webp')]:
            if old.stem not in sources or old.suffix == '.webp':
                old.unlink()

    cache_file.write_text(json.dumps(fresh, indent=1, sort_keys=True) + '\n')
    (ROOT / 'js' / 'modules' / 'photos.js').write_text(
        '// Создаётся скриптом tools/photos.py, руками не менять\n'
        f'App.photos = {json.dumps(photos, indent=1, sort_keys=True)};\n', encoding='utf-8')

    table = (ROOT / 'js' / 'modules' / 'items.js').read_text(encoding='utf-8')
    items = re.findall(r'\["([a-z]\d{3})",\s*"((?:[^"\\]|\\.)*)"', table)
    missing = [f'{i}\t{n}' for i, n in items if i not in photos]
    (READY / 'missing.txt').write_text(f'Без фото: {len(missing)} из {len(items)}\n' + '\n'.join(missing) + '\n', encoding='utf-8')
    unknown = [n for n in photos if re.fullmatch(r'[a-z]\d{3}', n) is None and (READY / 'items' / f'{n}.png').exists()]
    if unknown:
        print('Имя файла не похоже на ID предмета:', ', '.join(unknown))
    print(f'Готово: {len(photos)} фото, без фото {len(missing)} предметов, ошибок {errors}')


if __name__ == '__main__':
    sys.exit(main())
