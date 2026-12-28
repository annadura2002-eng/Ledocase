App.spin = (reel, box, winner, fast, done) => {
  const WIN = fast ? 18 : 40;
  const items = Array.from({ length: WIN + 6 }, (_, i) => i === WIN ? winner : App.roll(box));
  reel.innerHTML = `<div class="strip">${items.map(s => `<div class="item" style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}<span>${s.name}</span></div>`).join('')}</div><div class="pin"></div>`;
  const strip = reel.firstChild;
  const width = strip.children[0].offsetWidth, step = width + 8, mid = reel.clientWidth / 2;
  const end = mid - (WIN * step + width / 2) + (Math.random() - .5) * width * .7;
  const start = performance.now(), time = (fast > 1 ? fast : fast ? 1500 : 6500) + Math.random() * 300;
  let last;
  const frame = now => {
    if (!reel.isConnected) return done();
    const t = Math.max(0, Math.min((now - start) / time, 1));
    const x = end * (1 - Math.pow(1 - t, 4));
    strip.style.transform = `translateX(${x}px)`;
    const el = strip.children[Math.floor((mid - x) / step)];
    if (el !== last) { last?.classList.remove('hit'); el?.classList.add('hit'); last = el; }
    t < 1 ? requestAnimationFrame(frame) : setTimeout(done, fast ? 250 : 600);
  };
  requestAnimationFrame(frame);
};
