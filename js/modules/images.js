// Картинки из папки assets заменяют нарисованные
(() => {
  App.images = {};
  const models = {
    'Приора': 'priora', 'Девятка': 'devyatka', 'Камри': 'camry', 'Гелендваген': 'gelik',
    'Мотоцикл': 'motocikl', 'Эндуро': 'enduro', 'Спортбайк': 'sportbike',
    'Спортивный костюм': 'sportkostum', 'Пуховик': 'puhovik', 'Деловой костюм': 'delovoy',
    'Номер А777АА': 'nomer777', 'Номер О001ОО': 'nomer001', 'Номер К555КК': 'nomer555',
    'Часы': 'chasy', 'Золотые часы': 'gold_chasy',
    'Квартира': 'kvartira', 'Коттедж': 'kottedzh', 'Особняк': 'osobnyak'
  };
  const patterns = {
    'Чёрный мат': 'mat', 'Хром': 'hrom', 'Красный металлик': 'red', 'Камуфляж': 'camo',
    'Неон': 'neon', 'Золото': 'gold', 'Карбон': 'carbon', 'Зимний': 'winter'
  };
  // «Приора «Хром»» → priora_hrom
  App.skinKey = s => {
    const [, model, pattern] = s.name.match(/^(.+) «(.+)»$/) || [];
    return `${models[model]}_${patterns[pattern]}`;
  };

  const chest = App.art.chest, skin = App.art.skin;
  const picture = (w, h, src) => `<svg viewBox="0 0 ${w} ${h}"><image href="${src}" width="${w}" height="${h}"/></svg>`;
  App.art.chest = box => App.images[box.id] ? picture(200, 180, App.images[box.id]) : chest(box);
  App.art.skin = s => {
    const src = App.images[App.skinKey(s)];
    return src ? picture(160, 115, src) : skin(s);
  };

  // если по краям фото зелёный фон, вырезает его и обрезает пустые поля
  const cut = (img, W, H) => new Promise(resolve => {
    try {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const w = Math.round(img.width * k), h = Math.round(img.height * k);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h), p = data.data;
      const green = i => p[i + 1] - Math.max(p[i], p[i + 2]);
      const corners = [0, w - 1, w * (h - 1), w * h - 1].map(n => n * 4);
      if (corners.filter(i => p[i + 3] > 200 && green(i) > 80).length < 3) return resolve(img.src);

      const alpha = new Uint8ClampedArray(w * h);
      for (let n = 0; n < w * h; n++) alpha[n] = Math.min(p[n * 4 + 3], (90 - green(n * 4)) / 55 * 255);
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = y * w + x, i = n * 4;
        // убираем зелёный отсвет по краям предмета
        const edge = [-3, 0, 3].some(dy => [-3, 0, 3].some(dx => alpha[(y + dy) * w + x + dx] < 250));
        if (edge) p[i + 1] = Math.min(p[i + 1], Math.max(p[i], p[i + 2]));
        p[i + 3] = alpha[n];
        if (alpha[n] > 127) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      }
      if (x1 <= x0 || y1 <= y0) return resolve(img.src);
      ctx.putImageData(data, 0, 0);

      const out = document.createElement('canvas');
      out.width = W; out.height = H;
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, z = Math.min(W * .95 / bw, H * .95 / bh);
      out.getContext('2d').drawImage(c, x0, y0, bw, bh, (W - bw * z) / 2, (H - bh * z) / 2, bw * z, bh * z);
      out.toBlob(blob => resolve(blob ? URL.createObjectURL(blob) : img.src));
    } catch {
      resolve(img.src); // при открытии файлом (file://) браузер не даёт менять фото
    }
  });

  App.loadImages = done => {
    const items = [...new Set(App.cases.flatMap(App.skinsOf).map(App.skinKey))];
    const files = App.cases.map(c => [c.id, `assets/cases/${c.id}`, 800, 720])
      .concat(items.map(k => [k, `assets/items/${k}`, 800, 575]), [['banner', 'assets/banner']]);
    let timer;
    // подходит любой формат: сначала ищется png, потом jpg, jpeg, webp
    const load = ([id, path, W, H], exts = ['png', 'jpg', 'jpeg', 'webp']) => {
      if (!exts.length) return;
      const img = new Image();
      img.onload = async () => {
        App.images[id] = W ? await cut(img, W, H) : img.src;
        clearTimeout(timer);
        timer = setTimeout(done, 100);
      };
      img.onerror = () => load([id, path, W, H], exts.slice(1));
      img.src = `${path}.${exts[0]}`;
    };
    files.forEach(f => load(f));
  };
})();
