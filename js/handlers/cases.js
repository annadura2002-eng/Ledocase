(() => {
  let count = 1, fast = false;
  const card = b => `<div class="card" tabindex="0" data-case="${b.id}" style="--a:${b.colors[0]}88">${App.art.chest(b)}<b>${b.name}</b>${App.money(b.price)}</div>`;
  const reveal = root => {
    const io = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .15 });
    root.querySelectorAll('.card').forEach(el => io.observe(el));
  };
  const list = (view, cat) => {
    const cats = App.categories.filter(c => !cat || c.id === cat);
    view.innerHTML = `<div class="tabs"><button data-cat="">Все</button>${App.categories.map(c => `<button data-cat="${c.id}">${c.name}</button>`).join('')}</div>` +
      cats.map(c => `<h2>${c.name}</h2><div class="grid">${App.cases.filter(b => b.cat === c.id).map(card).join('')}</div>`).join('');
    view.querySelectorAll('[data-cat]').forEach(btn => btn.onclick = () => list(view, btn.dataset.cat));
    reveal(view);
  };

  const showWin = items => {
    const m = document.getElementById('modal');
    const best = items.reduce((a, b) => b.rarity > a.rarity ? b : a);
    const total = items.reduce((s, x) => s + x.price, 0);
    const sparks = Array.from({ length: 40 }, () => `<i class="spark" style="--x:${Math.random() * 600 - 300}px;--y:${Math.random() * 700 - 350}px"></i>`).join('');
    m.style.setProperty('--a', App.rarities[best.rarity].color);
    m.innerHTML = `<div class="rays"></div>${sparks}<div class="win">
      <div class="drops ${items.length === 1 ? 'one' : ''}">${items.map(s => `<div style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}<b>${s.name}</b><small>${App.rarities[s.rarity].name}</small></div>`).join('')}</div>
      <button id="sell">Продать ${items.length > 1 ? 'все ' : ''}за ${total}</button><button id="keep">В инвентарь</button></div>`;
    m.hidden = false;
    m.querySelector('#keep').onclick = () => m.hidden = true;
    m.querySelector('#sell').onclick = () => { items.forEach(x => App.store.sell(x.uid)); m.hidden = true; };
  };

  const page = (view, id) => {
    const box = App.cases.find(b => b.id === id);
    const skins = App.skinsOf(box);
    view.innerHTML = `<div class="stage"><h1>${box.name}</h1>${App.art.chest(box)}<div class="reels"></div>
      <div class="opts">${[1, 2, 3, 4, 5, 10].map(n => `<button data-n="${n}">x${n}</button>`).join('')}</div>
      <label class="fast"><input type="checkbox" id="fast" ${fast ? 'checked' : ''}> Быстрая прокрутка</label>
      <button id="open"></button><p id="note" role="status"></p></div>
      <h2>Что внутри</h2><div class="grid">${skins.map(s => {
        const r = App.rarities[s.rarity];
        const chance = r.chance / skins.filter(x => x.rarity === s.rarity).length;
        return `<div class="card rar" style="--a:${r.color}">${App.art.skin(s)}<b>${s.name}</b><small>${r.name}, шанс ${+chance.toFixed(1)}%</small>${App.money(s.price)}</div>`;
      }).join('')}</div>`;
    reveal(view);
    const $ = s => view.querySelector(s);
    const stage = $('.stage'), btn = $('#open'), reels = $('.reels');
    const controls = view.querySelectorAll('[data-n], #fast, #open');
    const update = () => {
      btn.textContent = `Открыть ${count} за ${(box.price * count).toLocaleString('ru')}`;
      view.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === count));
    };
    view.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { count = +b.dataset.n; update(); });
    $('#fast').onchange = e => fast = e.target.checked;
    update();
    btn.onclick = () => {
      if (!App.store.pay(box.price * count)) { $('#note').textContent = 'Не хватает монет. Нажмите «+1000» вверху.'; return; }
      controls.forEach(c => c.disabled = true);
      $('#note').textContent = '';
      reels.innerHTML = '';
      stage.classList.remove('open');
      stage.classList.add('shake');
      const items = Array.from({ length: count }, () => App.roll(box));
      items.forEach(App.store.give);
      setTimeout(() => {
        stage.classList.replace('shake', 'open');
        setTimeout(() => {
          reels.classList.toggle('multi', items.length > 1);
          reels.innerHTML = items.map(() => '<div class="reel"></div>').join('');
          let left = items.length;
          items.forEach((item, i) => App.spin(reels.children[i], box, item, fast, () => {
            if (--left) return;
            controls.forEach(c => c.disabled = false);
            if (stage.isConnected) showWin(items);
          }));
          reels.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, fast ? 200 : 800);
      }, fast ? 250 : 1100);
    };
  };
  App.views = { cases: list, case: page };
})();
