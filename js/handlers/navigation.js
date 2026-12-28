App.views.home = view => {
  view.innerHTML = `<div class="hero">${App.art.chest(App.cases[13])}<h1>Зимние кейсы</h1>
    <p>16 кейсов, 4 коллекции и праздничные скины. Игра на виртуальные монеты, без настоящих денег.</p>
    <button data-go="cases">Выбрать кейс</button></div>
    <h2>Коллекции</h2><div class="grid">${App.categories.map(c => `<div class="card seen" tabindex="0" data-go="cases" data-arg="${c.id}" style="--a:${c.colors[0]}88">${App.art.chest(App.cases.find(b => b.cat === c.id))}<b>${c.name}</b>от ${App.money(c.price)}</div>`).join('')}</div>`;
};
App.go = (name, arg) => {
  const view = document.getElementById('view');
  App.views[name](view, arg);
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === name));
  scrollTo(0, 0);
};
App.bindNavigation = () => {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-go],[data-case],[data-sell]');
    if (!el) return;
    if (el.dataset.sell) { App.store.sell(+el.dataset.sell); App.go('inventory'); }
    else if (el.dataset.case) App.go('case', el.dataset.case);
    else App.go(el.dataset.go, el.dataset.arg);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('card')) e.target.click(); });
  document.getElementById('bonus').onclick = () => App.store.add(1000);
};
