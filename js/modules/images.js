// Если в assets лежит картинка, она заменяет нарисованную
(() => {
  App.images = {};
  const draw = App.art.chest;
  const lights = ['#ff4d6d', '#ffd23f', '#4dffb4', '#4db8ff'];
  const extra = `${Array.from({ length: 9 }, (_, i) => `<circle cx="${36 + i * 16}" cy="${86 + (i % 2) * 6}" r="4" fill="${lights[i % 4]}" stroke="#fff" stroke-width="1"/>`).join('')}
    <path d="M30 80L36 104L42 80L52 96L58 80M142 80L150 100L156 80L162 110L170 80" fill="#d5f4ff" opacity=".9"/>
    <path d="M10 170Q30 144 58 162Q96 148 122 164Q166 142 192 170Q100 182 10 170Z" fill="#eef8ff"/>`;
  App.art.chest = box => App.images[box.id]
    ? `<svg viewBox="0 0 200 180"><image href="${App.images[box.id]}" width="200" height="180"/></svg>`
    : draw(box).replace(/<\/svg>$/, extra + '</svg>');
  App.loadImages = done => {
    const files = App.cases.map(c => [c.id, `assets/cases/${c.id}.png`]).concat([['banner', 'assets/banner.jpg']]);
    files.forEach(([id, src]) => {
      const img = new Image();
      img.onload = () => { App.images[id] = src; done(); };
      img.src = src;
    });
  };
})();
