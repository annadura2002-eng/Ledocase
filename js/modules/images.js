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

  const keep = []; // держим картинки в памяти, чтобы браузер не грузил их повторно
  // скачивает и декодирует все картинки до показа сайта
  App.loadImages = (progress, done) => {
    const files = Object.entries(Object.assign(Object.fromEntries(
      // фото, которые робот ещё не обработал, берём из оригиналов
      '22 23 24 25 26 29 30 31 32 33 38 42 52 53 54 55 59 60 227 228 229'.split(' ').map(n => { const id = 's' + n.padStart(3, '0'); return [id, `assets/items/${id}.png`]; })), App.photos)).concat([['', 'assets/bear.jpg']]);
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
      img.onload = () => (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => next(true));
      img.onerror = () => next(false);
      img.src = src;
      keep.push(img);
    });
  };
})();
