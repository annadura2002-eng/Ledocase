(() => {
  let order = 'new';
  const sorts = { new: 'Новые', price: 'Дорогие', cheap: 'Дешёвые' };
  const coins = n => App.money(n);

  App.views.inventory = view => {
    const items = [...App.store.get().items];
    if (!items.length) {
      view.innerHTML = '<h1>Инвентарь</h1><div class="panel center"><p>Пока пусто. Откройте первый кейс.</p><br><button data-go="cases">Выбрать кейс</button></div>';
      return;
    }
    const total = items.reduce((t, s) => t + s.price, 0);
    if (order === 'price') items.sort((a, b) => b.price - a.price);
    if (order === 'cheap') items.sort((a, b) => a.price - b.price);

    view.innerHTML = `<h1>Инвентарь</h1>
      <div class="inv-head"><div><small>Предметов: ${items.length}</small>${coins(total)}</div>
      <button id="sellall">Продать всё за ${total.toLocaleString('ru')} BC</button></div>
      <div class="inv-sort">${Object.entries(sorts).map(([id, name]) => `<button data-sort="${id}" class="${id === order ? 'on' : ''}">${name}</button>`).join('')}</div>
      <div class="inv-grid">${items.map(s => {
        const r = App.rarities[s.rarity];
        return `<div class="inv-item" style="--a:${r.color}"><small>${r.name}</small>${App.art.skin(s)}<b>${s.name}</b>${coins(s.price)}<button data-sell="${s.uid}">Продать</button></div>`;
      }).join('')}</div>`;

    view.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { order = b.dataset.sort; App.views.inventory(view); });
    // продажа всего только со второго нажатия, чтобы не потерять предметы случайно
    const all = view.querySelector('#sellall');
    let sure = false;
    all.onclick = () => {
      if (!sure) {
        sure = true;
        all.textContent = `Точно? Получите ${total.toLocaleString('ru')} BC`;
        return;
      }
      items.forEach(x => App.store.sell(x.uid));
      App.views.inventory(view);
    };
  };
})();
