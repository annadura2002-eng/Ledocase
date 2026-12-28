(() => {
  const card = b => `<div class="card" tabindex="0" data-case="${b.id}" style="--a:${b.colors[0]}88">${App.art.chest(b)}<b>${b.name}</b>${App.money(b.price)}</div>`;
  const reveal = root => {
    const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .15 });
    root.querySelectorAll('.card').forEach(el => io.observe(el));
  };
  const list = (view, cat) => {
    const cats = App.categories.filter(c => !cat || c.id === cat);
    view.innerHTML = `<div class="tabs"><button data-cat="">Все</button>${App.categories.map(c => `<button data-cat="${c.id}">${c.name}</button>`).join('')}</div>` +
      cats.map(c => `<h2>${c.name}</h2><div class="grid">${App.cases.filter(b => b.cat === c.id).map(card).join('')}</div>`).join('');
    view.querySelectorAll('[data-cat]').forEach(btn => btn.onclick = () => list(view, btn.dataset.cat));
    reveal(view);
  };

  const showWin = item => {
    const m = document.getElementById('modal'), r = App.rarities[item.rarity];
    const sparks = Array.from({ length: 50 }, () => `<i class="spark" style="--x:${Math.random() * 600 - 300}px;--y:${Math.random() * 700 - 350}px"></i>`).join('');
    m.style.setProperty('--a', r.color);
    m.innerHTML = `<div class="rays"></div>${sparks}<div class="win">${App.art.skin(item)}<h2>${item.name}</h2><p>${r.name}</p><button id="sell">Продать за ${item.price}</button><button id="keep">В инвентарь</button></div>`;
    m.hidden = false;
    m.querySelector('#keep').onclick = () => m.hidden = true;
    m.querySelector('#sell').onclick = () => { App.store.sell(item.uid); m.hidden = true; };
  };

  const page = (view, id) => {
    const box = App.cases.find(b => b.id === id);
    view.innerHTML = `<div class="stage"><h1>${box.name}</h1>${App.art.chest(box)}<div class="reel" hidden></div>
      <button id="open">Открыть за ${box.price}</button><p id="note" role="status"></p></div>
      <h2>Что внутри</h2><div class="grid">${App.skinsOf(box).map(s => {
        const r = App.rarities[s.rarity];
        const chance = r.chance / App.skinsOf(box).filter(x => x.rarity === s.rarity).length;
        return `<div class="card rar" style="--a:${r.color}">${App.art.skin(s)}<b>${s.name}</b><small>${r.name}, шанс ${+chance.toFixed(1)}%</small>${App.money(s.price)}</div>`;
      }).join('')}</div>`;
    reveal(view);
    const stage = view.querySelector('.stage'), btn = view.querySelector('#open');
    btn.onclick = () => {
      if (!App.store.pay(box.price)) { view.querySelector('#note').textContent = 'Не хватает монет. Нажмите «+1000» вверху.'; return; }
      btn.disabled = true;
      view.querySelector('#note').textContent = '';
      view.querySelector('.reel').hidden = true;
      stage.classList.remove('open');
      stage.classList.add('shake');
      const item = App.roll(box);
      App.store.give(item);
      setTimeout(() => {
        stage.classList.replace('shake', 'open');
        setTimeout(() => App.spin(view.querySelector('.reel'), box, item, () => {
          btn.disabled = false;
          if (stage.isConnected) showWin(item);
        }), 800);
      }, 1100);
    };
  };
  App.views = { cases: list, case: page };
})();
