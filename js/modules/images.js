// Готовые картинки (assets/ready) заменяют нарисованные. Список в photos.js
(() => {
  App.images = {};
  App.skinKey = s => s.id;

  const chest = App.art.chest, skin = App.art.skin;
  const picture = (w, h, src) => `<svg viewBox="0 0 ${w} ${h}"><image href="${src}" width="${w}" height="${h}"/></svg>`;
  App.art.chest = box => App.images[box.id] ? picture(200, 180, App.images[box.id]) : chest(box);
  App.art.skin = s => {
    const src = App.images[App.skinKey(s)];
    return src ? picture(160, 115, src) : skin(s);
  };

  // убирает тёмный фон у фото предметов, которые робот ещё не обработал
  const cutDark = (img, done) => {
    try {
      const k = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      const w = c.width = Math.round(img.naturalWidth * k), h = c.height = Math.round(img.naturalHeight * k);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h), d = data.data;
      const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(p => p * 4);
      // фон уже прозрачный или он не тёмный: оставляем как есть
      const dark = corners.filter(i => d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) < 60);
      if (dark.length < 3) return done();
      const bg = [0, 1, 2].map(n => dark.reduce((t, i) => t + d[i + n], 0) / dark.length);
      // похож ли пиксель на фон (чем меньше число, тем осторожнее обрезка)
      const TOL = 12;
      const like = new Uint8Array(w * h);
      for (let p = 0; p < w * h; p++) {
        const i = p * 4;
        like[p] = Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2])) <= TOL ? 1 : 0;
      }
      // широкий фон: весь квадрат 7x7 вокруг пикселя похож на фон.
      // Так заливка не протекает внутрь предмета через узкие тёмные щели
      const R = 3;
      const wide = p => {
        const x = p % w, y = (p - x) / w;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && !like[ny * w + nx]) return false;
        }
        return true;
      };
      const near = p => {
        const x = p % w;
        return [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w].filter(n => n >= 0 && n < w * h);
      };
      const seen = new Uint8Array(w * h), stack = [], cut = [];
      const push = p => { if (!seen[p] && wide(p)) { seen[p] = 1; stack.push(p); cut.push(p); } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (stack.length) near(stack.pop()).forEach(push);
      // возвращаемся к контуру предмета на те же несколько пикселей
      let edge = cut.slice();
      for (let k = 0; k < R; k++) {
        const next = [];
        edge.forEach(p => near(p).forEach(n => { if (!seen[n] && like[n]) { seen[n] = 1; next.push(n); cut.push(n); } }));
        edge = next;
      }
      cut.forEach(p => d[p * 4 + 3] = 0);
      ctx.putImageData(data, 0, 0);
      c.toBlob(blob => done(blob && URL.createObjectURL(blob)));
    } catch { done(); }
  };

  // эти фото не обрезаем: фон сливается с фигурой, и обрезка задевает персонажа
  const NO_CUT = 's022 s023 s024 s025 s026 s032 s033 s052 s054 s055'.split(' ');

  const keep = []; // держим картинки в памяти, чтобы браузер не грузил их повторно
  // скачивает и декодирует все картинки до показа сайта
  App.loadImages = (progress, done) => {
    const files = Object.entries(Object.assign(Object.fromEntries(
      // фото, которые робот ещё не обработал, берём из оригиналов
      '22 23 24 25 26 29 30 31 32 33 38 42 52 53 54 55 59 60 227 228 229'.split(' ').map(n => { const id = 's' + n.padStart(3, '0'); return [id, `assets/items/${id}.png`]; })), App.photos)).concat([['', 'assets/bear.png'], ['', 'assets/coin.png']]);
    let left = files.length, finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      done();
    };
    // при очень плохой сети не держим игрока на заставке вечно
    const timer = setTimeout(finish, 30000);
    files.forEach(([id, src]) => {
      const img = new Image();
      const next = ok => {
        if (ok && id) App.images[id] = src;
        progress(1 - --left / files.length);
        if (!left) finish();
      };
      img.onload = () => (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
        if (!/^s\d{3}$/.test(id) || NO_CUT.includes(id)) return next(true);
        cutDark(img, url => { if (url) src = url; next(true); });
      });
      img.onerror = () => next(false);
      img.src = src;
      keep.push(img);
    });
  };
})();
