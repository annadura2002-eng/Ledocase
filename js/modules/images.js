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
      const seen = new Uint8Array(w * h), stack = [];
      const push = p => { if (!seen[p]) { seen[p] = 1; stack.push(p); } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      // идём от краёв внутрь, пока цвет похож на фон
      while (stack.length) {
        const p = stack.pop(), i = p * 4;
        if (Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2])) > 22) continue;
        d[i + 3] = 0;
        const x = p % w;
        if (x > 0) push(p - 1);
        if (x < w - 1) push(p + 1);
        if (p >= w) push(p - w);
        if (p < w * (h - 1)) push(p + w);
      }
      ctx.putImageData(data, 0, 0);
      c.toBlob(blob => done(blob && URL.createObjectURL(blob)));
    } catch { done(); }
  };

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
        if (!/^s\d{3}$/.test(id)) return next(true);
        cutDark(img, url => { if (url) src = url; next(true); });
      });
      img.onerror = () => next(false);
      img.src = src;
      keep.push(img);
    });
  };
})();
