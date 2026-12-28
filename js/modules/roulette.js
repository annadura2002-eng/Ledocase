App.spin = (reel, box, winner, done) => {
  const WIN = 50, STEP = 128;
  const items = Array.from({ length: 58 }, (_, i) => i === WIN ? winner : App.roll(box));
  reel.innerHTML = `<div class="strip">${items.map(s => `<div class="item" style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}${s.name}</div>`).join('')}</div><div class="pin"></div>`;
  reel.hidden = false;
  reel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const strip = reel.firstChild, mid = reel.clientWidth / 2;
  const end = mid - (WIN * STEP + 60) + (Math.random() - .5) * 90;
  const start = performance.now(), time = 7000;
  let last;
  const frame = now => {
    if (!reel.isConnected) return done();
    const t = Math.min((now - start) / time, 1), x = end * (1 - Math.pow(1 - t, 4));
    strip.style.transform = `translateX(${x}px)`;
    const el = strip.children[Math.floor((mid - x) / STEP)];
    if (el !== last) { last?.classList.remove('hit'); el?.classList.add('hit'); last = el; }
    t < 1 ? requestAnimationFrame(frame) : setTimeout(done, 600);
  };
  requestAnimationFrame(frame);
};
