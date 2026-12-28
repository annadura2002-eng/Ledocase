// Картинки из папки assets заменяют нарисованные
(() => {
  App.images = {};
  const chest = App.art.chest, skin = App.art.skin;
  App.art.chest = box => App.images[box.id]
    ? `<svg viewBox="0 0 200 180"><image href="${App.images[box.id]}" width="200" height="180"/></svg>`
    : chest(box);
  App.art.skin = s => App.images[s.shape]
    ? `<svg viewBox="0 0 160 115"><image href="${App.images[s.shape]}" width="160" height="115" style="filter:hue-rotate(${s.hue}deg)"/></svg>`
    : skin(s);
  App.loadImages = done => {
    const files = App.cases.map(c => [c.id, `assets/cases/${c.id}.png`])
      .concat(App.shapes.map(([id]) => [id, `assets/items/${id}.png`]), [['banner', 'assets/banner.jpg']]);
    files.forEach(([id, src]) => {
      const img = new Image();
      img.onload = () => { App.images[id] = src; done(); };
      img.src = src;
    });
  };
})();
