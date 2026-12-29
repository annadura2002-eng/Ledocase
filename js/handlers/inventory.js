App.views.inventory = view => {
  const items = App.store.get().items;
  view.innerHTML = `<h1>Инвентарь</h1>` + (items.length
    ? `<div class="grid">${items.map(s => `<div class="card rar seen" style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}<b>${s.name}</b><small>${App.rarities[s.rarity].name}</small><button data-sell="${s.uid}">Продать за ${s.price} BC</button></div>`).join('')}</div>`
    : `<p>Пока пусто. Откройте первый кейс.</p><br><button data-go="cases">Выбрать кейс</button>`);
};
