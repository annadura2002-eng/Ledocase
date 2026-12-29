(() => {
  const $ = s => document.querySelector(s);
  const rar = s => App.rarities[s.rarity];
  const sum = a => a.reduce((t, x) => t + x.price, 0);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let all;
  const allSkins = () => all || (all = App.cases.flatMap(App.skinsOf).sort((a, b) => a.price - b.price));
  const tile = (s, attr = '') => `<button class="pick" ${attr} style="--a:${rar(s).color}">${App.art.skin(s)}<b>${s.name}</b>${App.money(s.price)}</button>`;
  const empty = title => `<h1>${title}</h1><p>В инвентаре пусто. Сначала откройте кейс.</p><br><button data-go="cases">Выбрать кейс</button>`;
  // убрать предмет без выплаты монет
  const take = x => { App.store.sell(x.uid); App.store.pay(x.price); };
  const modal = html => { const m = $('#modal'); m.innerHTML = `<div class="win sheet">${html}</div>`; m.hidden = false; return m; };
  // ломающаяся дощечка с призом
  const reveal = (view, title, prize, back) => {
    view.innerHTML = `<div class="reveal"><h1>${title}</h1><div class="box">${prize ? `<div class="prize" style="--a:${rar(prize).color}">${App.art.skin(prize)}<b>${prize.name}</b>${App.money(prize.price)}</div>` : '<div class="prize">Пусто</div>'}<i class="plank l"></i><i class="plank r"></i></div><button>Продолжить</button></div>`;
    view.querySelector('button').onclick = () => App.go(back);
    scrollTo(0, 0);
  };

  const BOTS = 'Саня Диман Артур Макс Лёха Кирилл Тимур Рустам Влад Никита Егор Марат Глеб Паша Ильдар Денис Костя Роман Арсен Жека'.split(' ');
  // процент побед каждого бота (только для вида, на исход не влияет)
  const RATES = [33.47, 33.12, 33.89, 33.05, 33.64, 33.28, 33.91, 33.53, 33.76, 33.19, 33.82, 33.36, 33.68, 33.09, 33.95, 33.41, 33.23, 33.57, 33.73, 33.31];
  // фото бота: assets/bots/bot0.png ... bot19.png, без фото видна первая буква
  const face = i => `<em style="--h:${i * 47}">${BOTS[i][0]}<img src="assets/bots/bot${i}.png" alt="" onerror="this.remove()"></em>`;
  const picked = {}, foes = new Set([0]);
  let quickUp = false;
  const hero = (t, text, facts) => `<div class="hero"><h1>${t}</h1><p>${text}</p><ul>${facts.map(f => `<li>${f}</li>`).join('')}</ul></div>`;
  App.views.battle = view => {
    const list = () => App.cases.flatMap(c => Array(picked[c.id] || 0).fill(c));
    view.innerHTML = `${hero('Кейс-баттл', 'Одинаковые кейсы, победитель забирает всё', ['До 4 соперников', 'До 10 раундов'])}<div id="lobby"></div><div class="panel form"><div id="chosen" class="chips"></div>
      <button id="cases">Выбрать кейсы</button><button id="foes"></button><button id="start"></button><p id="note" role="status"></p></div><div id="arena"></div>`;
    const update = () => {
      const l = list();
      $('#chosen').innerHTML = l.length ? l.map(c => `<i>${App.art.chest(c)}${App.money(c.price)}</i>`).join('') : 'Кейсы не выбраны';
      $('#foes').textContent = `Соперники: ${[...foes].map(i => BOTS[i]).join(', ') || 'нет'}`;
      $('#start').innerHTML = `Начать баттл ${App.money(sum(l))}`;
      $('#lobby').innerHTML = `<div class="seat">${'<em>Я</em>'}<b>Вы</b></div>` + [...foes].map(i => `<div class="seat">${face(i)}<b>${BOTS[i]}</b><small>${RATES[i].toFixed(2)}%</small></div>`).join('');
      $('#start').disabled = !l.length || !foes.size;
    };
    const total = () => Object.values(picked).reduce((a, b) => a + b, 0);
    $('#cases').onclick = () => {
      const m = modal(`<h2>Кейсы <span id="n"></span></h2><div class="shop">${App.cases.map(c => `<div data-id="${c.id}">${App.art.chest(c)}<b>${c.name}</b>${App.money(c.price)}<p><button data-d="-1">−</button><span></span><button data-d="1">+</button></p></div>`).join('')}</div><button id="ok">Готово</button>`);
      const draw = () => {
        m.querySelector('#n').textContent = `${total()}/10`;
        m.querySelectorAll('[data-id]').forEach(e => { const n = picked[e.dataset.id] || 0; e.querySelector('span').textContent = n; e.classList.toggle('on', n > 0); });
      };
      m.querySelectorAll('[data-id]').forEach(e => e.onclick = ev => {
        const d = +(ev.target.closest('[data-d]')?.dataset.d || 1), id = e.dataset.id;
        if (d > 0 && total() >= 10) return;
        picked[id] = Math.max(0, (picked[id] || 0) + d); draw();
      });
      m.querySelector('#ok').onclick = () => { m.hidden = true; update(); };
      draw();
    };
    $('#foes').onclick = () => {
      const m = modal(`<h2>Соперники, до 4</h2><div class="shop bots">${BOTS.map((n, i) => `<button data-i="${i}" class="${foes.has(i) ? 'on' : ''}">${face(i)}${n}<small>Побед: ${RATES[i].toFixed(2)}%</small></button>`).join('')}</div><button id="ok">Готово</button>`);
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (foes.has(i)) foes.delete(i); else if (foes.size < 4) foes.add(i);
        b.classList.toggle('on', foes.has(i));
      });
      m.querySelector('#ok').onclick = () => { m.hidden = true; update(); };
    };
    $('#start').onclick = async () => {
      const boxes = list(), ids = [...foes], names = ['Вы', ...ids.map(i => BOTS[i])];
      if (!App.store.pay(sum(boxes))) { $('#note').textContent = 'Не хватает LC. Пополните баланс вверху.'; return; }
      const drops = names.map(() => boxes.map(App.roll));
      const totals = drops.map(sum), best = Math.max(...totals);
      const tied = totals.flatMap((t, i) => t === best ? [i] : []);
      const winner = tied[Math.floor(Math.random() * tied.length)];
      if (!winner) drops.flat().forEach(x => App.store.give({ ...x }));
      const arena = $('#arena');
      view.querySelectorAll('.form button').forEach(b => b.disabled = true);
      arena.innerHTML = `<div class="count"></div><div class="players">${names.map((n, p) => `<div class="player"><div class="row"><b class="who">${p ? face(ids[p - 1]) : ''}${n}${p ? `<small>${RATES[ids[p - 1]].toFixed(2)}%</small>` : ''}</b><span class="total"></span></div><div class="reels multi"><div class="reel"></div></div><div class="got"></div></div>`).join('')}</div>`;
      const count = arena.querySelector('.count'), players = [...arena.querySelectorAll('.player')];
      arena.scrollIntoView({ behavior: 'smooth' });
      for (const t of ['3', '2', '1', 'Старт']) { count.innerHTML = `<b>${t}</b>`; await sleep(850); }
      for (let r = 0; r < boxes.length; r++) {
        if (!arena.isConnected) return;
        count.textContent = `${boxes[r].name}: ${r + 1} из ${boxes.length}`;
        await Promise.all(players.map((p, i) => new Promise(done => App.spin(p.querySelector('.reel'), boxes[r], drops[i][r], 4000, done))));
        const top = Math.max(...drops.map(d => d[r].price));
        players.forEach((p, i) => {
          const x = drops[i][r];
          if (x.price === top) p.querySelector('.hit')?.classList.add('green');
          p.querySelector('.total').innerHTML = App.money(sum(drops[i].slice(0, r + 1)));
          p.querySelector('.got').insertAdjacentHTML('beforeend', `<i style="--a:${rar(x).color}">${App.art.skin(x)}</i>`);
        });
        await sleep(1500);
      }
      if (!arena.isConnected) return;
      if (!winner) App.announce(drops.flat());
      players.forEach((p, i) => {
        p.classList.add(i === winner ? 'winner' : 'loser');
        p.querySelector('.reels').innerHTML = i === winner ? `<div class="end"><em class="crown">👑</em><b>Выигрыш</b>${App.money(sum(drops.flat()))}</div>` : '<div class="end"><b>Проигрыш</b></div>';
      });
      view.querySelectorAll('.form button').forEach(b => b.disabled = false);
    };
    update();
  };

  App.views.upgrade = view => {
    const inv = [...App.store.get().items], chosen = new Set();
    let mult = 2, busy = false, target, stake = 0, extra = 0;
    view.innerHTML = `${hero('Апгрейд', 'Поставьте скины или баланс и заберите предмет дороже', ['Шанс до 75%', 'До 10 скинов'])}<div class="split"><div class="panel center"><div class="wheel"><div class="needle"></div><div class="hub"></div></div>
      <div class="opts">${[1.5, 2, 5, 10].map(m => `<button data-m="${m}">x${m}</button>`).join('')}</div>
      <div id="goal"></div><label>Добавить с баланса, LC<input id="extra" type="number" inputmode="numeric" min="0" placeholder="0"></label>
      <p id="info"></p><label class="fast"><input type="checkbox" id="quick" ${quickUp ? 'checked' : ''}>⚡ Быстрый апгрейд</label><button id="up">Улучшить</button></div>
      <div class="panel"><h2>Скины, до 10</h2><div class="picks">${inv.map((s, i) => tile(s, `data-i="${i}"`)).join('') || '<p>Скинов нет, можно поставить баланс.</p>'}</div></div></div>`;
    const needle = view.querySelector('.needle'), wheel = view.querySelector('.wheel');
    const chance = () => Math.min(75, 95 * stake / target.price);
    const update = () => {
      extra = Math.min(App.store.get().balance, Math.max(0, Math.floor(+$('#extra').value || 0)));
      stake = sum([...chosen].map(i => inv[i])) + extra;
      target = stake >= 10 ? allSkins().find(s => s.price >= stake * mult) : null;
      const c = target ? chance() : 0;
      wheel.style.setProperty('--p', c + '%');
      view.querySelector('.hub').textContent = c.toFixed(1) + '%';
      view.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === mult));
      $('#goal').innerHTML = target ? tile(target) : `<p>${stake < 10 ? 'Ставка от 10 LC' : 'Нет такого дорогого скина, уменьшите ставку или множитель'}</p>`;
      $('#info').innerHTML = `Ставка ${App.money(stake)}`;
      $('#up').disabled = !target;
    };
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (!busy) { mult = +b.dataset.m; update(); } });
    view.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (busy || (!chosen.has(i) && chosen.size >= 10)) return;
      chosen.has(i) ? chosen.delete(i) : chosen.add(i);
      b.classList.toggle('on', chosen.has(i)); update();
    });
    $('#extra').oninput = update;
    $('#quick').onchange = e => quickUp = e.target.checked;
    $('#up').onclick = async () => {
      update();
      if (!target || (extra && !App.store.pay(extra))) return;
      busy = true; $('#up').disabled = $('#extra').disabled = true;
      const roll = Math.random(), win = roll * 100 < chance(), prize = { ...target }, ms = quickUp ? 900 : 5000;
      [...chosen].forEach(i => take(inv[i]));
      if (win) App.store.give(prize);
      needle.style.transition = `transform ${ms}ms cubic-bezier(.12,.7,.1,1)`;
      needle.style.transform = `rotate(${(quickUp ? 720 : 2160) + roll * 360}deg)`;
      await sleep(ms + 500);
      if (win) App.announce([prize]);
      if (!wheel.isConnected) return;
      const hub = view.querySelector('.hub'), btn = $('#up');
      hub.textContent = win ? 'Вы выиграли' : 'Упс.. Вы проиграли';
      wheel.classList.add(win ? 'won' : 'lost');
      btn.textContent = 'Ещё раз'; btn.disabled = false;
      btn.onclick = () => App.go('upgrade');
    };
    update();
  };

  App.views.contract = view => {
    const inv = [...App.store.get().items];
    if (inv.length < 3) return view.innerHTML = empty('Контракт') + '<p>Нужно минимум 3 предмета.</p>';
    const chosen = new Set();
    let busy = false;
    view.innerHTML = `${hero('Контракт', 'Обменяйте несколько предметов на один', ['От 3 до 10 предметов', 'Приз: 0.3–3 суммы вклада'])}
      <div class="split"><div class="panel center"><div class="forge"></div><p id="info"></p><button id="sign">Подписать контракт</button></div>
      <div class="panel"><div class="picks">${inv.map((s, i) => tile(s, `data-i="${i}"`)).join('')}</div></div></div>`;
    const forge = view.querySelector('.forge'), btn = view.querySelector('#sign');
    const update = () => {
      const list = [...chosen].map(i => inv[i]);
      forge.innerHTML = list.map((s, i) => `<i style="--a:${rar(s).color};--d:${i * 360 / list.length}deg">${App.art.skin(s)}</i>`).join('');
      view.querySelector('#info').innerHTML = `Выбрано ${list.length} из 10, на сумму ${App.money(sum(list))}` + (list.length > 2 ? `<br><small>Приз примерно от ${App.money(Math.round(sum(list) * .3))} до ${App.money(sum(list) * 3)}</small>` : '');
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
      App.announce([prize]);
      if (!forge.isConnected) return;
      reveal(view, 'Контракт выполнен', prize, 'contract');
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
