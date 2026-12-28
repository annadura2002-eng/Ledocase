(() => {
  const $ = s => document.querySelector(s);
  const rar = s => App.rarities[s.rarity];
  const sum = a => a.reduce((t, x) => t + x.price, 0);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const allSkins = () => App.cases.flatMap(App.skinsOf).sort((a, b) => a.price - b.price);
  const tile = (s, attr = '') => `<button class="pick" ${attr} style="--a:${rar(s).color}">${App.art.skin(s)}<b>${s.name}</b>${App.money(s.price)}</button>`;
  const empty = title => `<h1>${title}</h1><p>В инвентаре пусто. Сначала откройте кейс.</p><br><button data-go="cases">Выбрать кейс</button>`;
  // убрать предмет без выплаты монет
  const take = x => { App.store.sell(x.uid); App.store.pay(x.price); };
  const result = (title, items) => {
    const m = $('#modal');
    m.style.setProperty('--a', items.length ? rar(items[0]).color : '#666');
    m.innerHTML = `<div class="rays"></div><div class="win"><h2>${title}</h2>
      <div class="drops ${items.length === 1 ? 'one' : ''}">${items.map(s => `<div style="--a:${rar(s).color}">${App.art.skin(s)}<b>${s.name}</b>${App.money(s.price)}</div>`).join('')}</div>
      <button>Закрыть</button></div>`;
    m.hidden = false;
    m.querySelector('button').onclick = () => m.hidden = true;
  };

  App.views.battle = view => {
    view.innerHTML = `<h1>Кейс-баттл</h1>
      <div class="panel form">
        <label>Кейс<select id="box">${App.cases.map(c => `<option value="${c.id}">${c.name}, ${c.price}</option>`).join('')}</select></label>
        <label>Раунды<select id="rounds"><option>1</option><option selected>3</option><option>5</option></select></label>
        <label>Соперники<select id="bots"><option value="1">1 бот</option><option value="3">3 бота</option></select></label>
        <button id="start">Начать баттл</button><p id="note" role="status"></p>
      </div><div id="arena"></div>`;
    $('#start').onclick = async () => {
      const box = App.cases.find(c => c.id === $('#box').value);
      const rounds = +$('#rounds').value;
      const names = ['Вы', 'Бот Саня', 'Бот Диман', 'Бот Артур'].slice(0, 1 + +$('#bots').value);
      if (!App.store.pay(box.price * rounds)) { $('#note').textContent = 'Не хватает монет. Пополните баланс вверху.'; return; }
      // исход решается сразу, чтобы уход со страницы ничего не ломал
      const drops = names.map(() => Array.from({ length: rounds }, () => App.roll(box)));
      const totals = drops.map(sum), best = Math.max(...totals);
      const tied = totals.flatMap((t, i) => t === best ? [i] : []);
      const winner = tied[Math.floor(Math.random() * tied.length)];
      if (winner === 0) drops.flat().forEach(x => App.store.give({ ...x }));
      const arena = $('#arena'), btn = $('#start');
      btn.disabled = true;
      arena.innerHTML = `<p class="round"></p><div class="players">${names.map(n => `<div class="player"><div class="row"><b>${n}</b><span class="total">0</span></div><div class="reels multi"><div class="reel"></div></div><div class="got"></div></div>`).join('')}</div>`;
      const players = [...arena.querySelectorAll('.player')];
      arena.scrollIntoView({ behavior: 'smooth' });
      for (let r = 0; r < rounds; r++) {
        if (!arena.isConnected) return;
        arena.querySelector('.round').textContent = `Раунд ${r + 1} из ${rounds}`;
        await Promise.all(players.map((p, i) => new Promise(done => App.spin(p.querySelector('.reel'), box, drops[i][r], true, done))));
        players.forEach((p, i) => {
          p.querySelector('.total').innerHTML = App.money(sum(drops[i].slice(0, r + 1)));
          p.querySelector('.got').insertAdjacentHTML('beforeend', `<i style="--a:${rar(drops[i][r]).color}">${App.art.skin(drops[i][r])}</i>`);
        });
        await sleep(400);
      }
      if (!arena.isConnected) return;
      players.forEach((p, i) => p.classList.add(i === winner ? 'winner' : 'loser'));
      btn.disabled = false;
      await sleep(900);
      if (arena.isConnected) result(winner === 0 ? 'Победа! Всё ваше' : `Победил ${names[winner]}`, winner === 0 ? drops.flat() : []);
    };
  };

  App.views.upgrade = view => {
    const inv = App.store.get().items;
    if (!inv.length) return view.innerHTML = empty('Апгрейд');
    let item, target, mult = 2, busy = false;
    view.innerHTML = `<h1>Апгрейд</h1><div class="split">
      <div class="panel center"><div class="wheel"><div class="needle"></div><div class="hub">0%</div></div>
        <div class="opts">${[1.5, 2, 5, 10].map(m => `<button data-m="${m}">x${m}</button>`).join('')}</div>
        <div id="goal"></div><button id="up" disabled>Улучшить</button></div>
      <div class="panel"><h2>Что ставим</h2><div class="picks">${inv.map((s, i) => tile(s, `data-i="${i}"`)).join('')}</div></div></div>`;
    const needle = view.querySelector('.needle'), wheel = view.querySelector('.wheel');
    const chance = () => Math.min(75, 95 * item.price / target.price);
    const update = () => {
      view.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === mult));
      target = item && allSkins().find(s => s.price >= item.price * mult);
      const c = target ? chance() : 0;
      wheel.style.setProperty('--p', c + '%');
      view.querySelector('.hub').textContent = c.toFixed(1) + '%';
      view.querySelector('#goal').innerHTML = target ? tile(target) : item ? '<p>Для такого множителя нет предмета.</p>' : '<p>Выберите предмет.</p>';
      view.querySelector('#up').disabled = !target;
    };
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (busy) return; mult = +b.dataset.m; update(); });
    view.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      if (busy) return;
      item = inv.find(x => x === items[+b.dataset.i]);
      view.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', x === b));
      update();
    });
    const items = [...inv];
    view.querySelector('#up').onclick = async () => {
      busy = true;
      view.querySelector('#up').disabled = true;
      const roll = Math.random(), win = roll * 100 < chance(), prize = { ...target };
      take(item);
      if (win) App.store.give(prize);
      needle.style.transition = 'none'; needle.style.transform = 'rotate(0deg)'; needle.offsetWidth;
      needle.style.transition = ''; needle.style.transform = `rotate(${1800 + roll * 360}deg)`;
      await sleep(4300);
      if (!wheel.isConnected) return;
      result(win ? 'Апгрейд прошёл' : 'Не повезло', win ? [prize] : []);
      App.go('upgrade');
    };
    update();
  };

  App.views.contract = view => {
    const inv = [...App.store.get().items];
    if (inv.length < 3) return view.innerHTML = empty('Контракт') + '<p>Нужно минимум 3 предмета.</p>';
    const chosen = new Set();
    let busy = false;
    view.innerHTML = `<h1>Контракт</h1><p>Обменяйте от 3 до 10 предметов на один. Он может стоить от 0.3 до 3 сумм вклада.</p>
      <div class="split"><div class="panel center"><div class="forge"></div><p id="info"></p><button id="sign">Подписать контракт</button></div>
      <div class="panel"><div class="picks">${inv.map((s, i) => tile(s, `data-i="${i}"`)).join('')}</div></div></div>`;
    const forge = view.querySelector('.forge'), btn = view.querySelector('#sign');
    const update = () => {
      const list = [...chosen].map(i => inv[i]);
      forge.innerHTML = list.map((s, i) => `<i style="--a:${rar(s).color};--d:${i * 360 / list.length}deg">${App.art.skin(s)}</i>`).join('');
      view.querySelector('#info').innerHTML = `Выбрано ${list.length} из 10, на сумму ${App.money(sum(list))}`;
      btn.disabled = list.length < 3;
    };
    view.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (busy || (!chosen.has(i) && chosen.size >= 10)) return;
      chosen.has(i) ? chosen.delete(i) : chosen.add(i);
      b.classList.toggle('on', chosen.has(i));
      update();
    });
    btn.onclick = async () => {
      busy = btn.disabled = true;
      const list = [...chosen].map(i => inv[i]);
      const value = sum(list) * (.3 + Math.random() ** 3 * 2.7);
      const prize = { ...allSkins().reduce((a, b) => Math.abs(b.price - value) < Math.abs(a.price - value) ? b : a) };
      list.forEach(take);
      App.store.give(prize);
      forge.classList.add('run');
      await sleep(2400);
      if (!forge.isConnected) return;
      result('Контракт выполнен', [prize]);
      App.go('contract');
    };
    update();
  };

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelector('nav').insertAdjacentHTML('beforeend', [
    ['battle', 'Баттлы', 'M3 3l8 8-2 2-6-6zM21 3l-8 8 2 2 6-6zM5 19l5-5 2 2-5 5zM19 19l-5-5-2 2 5 5z'],
    ['upgrade', 'Апгрейд', 'M12 3l8 9h-5v9H9v-9H4z'],
    ['contract', 'Контракт', 'M5 2h10l4 4v16H5zm3 8h8V8H8zm0 4h8v-2H8zm0 4h5v-2H8z']
  ].map(([go, name, d]) => `<button data-go="${go}">${icon(d)}${name}</button>`).join(''));
})();
