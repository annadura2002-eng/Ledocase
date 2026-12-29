(() => {
  App.art.coin = () => '<img src="assets/coin.png" alt="BC">';
  const logo = () => document.getElementById('logo').innerHTML = '<span class="brand">Black <em>Case</em></span>';
  const decorate = App.decorate;
  App.decorate = () => { decorate(); logo(); };

  // лента: свои дропы плюс случайные скины для движения
  const real = [];
  // в ленту предмет попадает только после анимации, чтобы не раскрывать приз заранее
  App.announce = list => real.push(...list);
  const random = () => App.roll(App.cases[Math.floor(Math.random() * App.cases.length)]);
  const drop = s => `<div style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}${s.name}</div>`;
  setInterval(() => {
    const r = document.querySelector('.ribbon');
    if (!r || document.hidden) return;
    r.insertAdjacentHTML('afterbegin', drop(real.shift() || random()));
    if (r.children.length > 14) r.lastChild.remove();
  }, 2000);

  const docs = {
    privacy: ['Политика конфиденциальности', 'Сайт не просит регистрацию и не собирает персональные данные. Баланс и инвентарь хранятся только в вашем браузере. Данные, введённые в демо-окне оплаты, не отправляются и не сохраняются. Шрифты загружаются с Google Fonts, поэтому Google получает ваш IP-адрес.'],
    terms: ['Пользовательское соглашение', 'Black Case — неофициальная фанатская игра, не связанная с Black Russia. BC и скины виртуальные, не имеют денежной ценности, их нельзя вывести или обменять на деньги. Пополнение работает в демо-режиме, деньги не списываются.'],
    rules: ['Правила и шансы', 'Шанс каждого предмета указан на странице кейса: чем дороже предмет относительно цены кейса, тем он реже. Апгрейд: не выше 75%. Контракт: от 0.3 до 3 сумм вклада. В баттле все скины получает участник с большей суммой. Соперники — боты. Лента дропов декоративная и содержит случайные скины.']
  };
  App.views.doc = (view, id) => view.innerHTML = `<h1 class="doc">${docs[id][0]}</h1><div class="panel"><p>${docs[id][1]}</p></div><br><button data-go="home">На главную</button>`;
  App.views.home = view => {
    view.innerHTML = `<div class="ribbon">${Array.from({ length: 14 }, () => drop(random())).join('')}</div>
      <div class="banner"><div><h1>Black Case</h1><button data-go="cases">Выбрать кейс</button></div></div>
      <footer>${Object.entries(docs).map(([id, d]) => `<button data-go="doc" data-arg="${id}">${d[0]}</button>`).join('')}</footer>`;
  };
})();
