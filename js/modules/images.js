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

  App.loadImages = done => {
    const items = [...new Set(App.cases.flatMap(App.skinsOf).map(App.skinKey))];
    const files = App.cases.map(c => [c.id, `assets/cases/${c.id}.png`])
      .concat(items.map(k => [k, `assets/items/${k}.png`]), [['banner', 'assets/banner.jpg']]);
    let timer;
    files.forEach(([id, src]) => {
      const img = new Image();
      img.onload = () => {
        App.images[id] = src;
        clearTimeout(timer);
        timer = setTimeout(done, 100);
      };
      img.src = src;
    });
  };
})();
