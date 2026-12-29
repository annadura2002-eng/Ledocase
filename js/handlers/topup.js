// Демо-пополнение: реквизиты не запрашиваются и никуда не отправляются
(() => {
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ways = [
    ['СБП', 'Система быстрых платежей', 'M13 2L4 14h6l-1 8 10-13h-7z'],
    ['Карта РФ', 'Банковская карта', 'M2 6a2 2 0 012-2h16a2 2 0 012 2v2H2zm0 5h20v7a2 2 0 01-2 2H4a2 2 0 01-2-2zm3 4v2h6v-2z']
  ];
  const open = () => {
    const m = document.getElementById('modal');
    let sum = 1000, way = 'СБП';
    m.style.setProperty('--a', '#e3132c');
    m.innerHTML = `<div class="win pay sheet" role="dialog" aria-label="Пополнение баланса">
      <h2>Пополнение</h2><p class="demo">Демо: настоящие деньги не списываются</p>
      <div class="sums">${[500, 1000, 5000, 10000].map(v => `<button data-sum="${v}">${App.money(v)}</button>`).join('')}</div>
      <input id="amount" type="number" inputmode="numeric" min="10" max="1000000" value="1000" aria-label="Своя сумма">
      <div class="ways">${ways.map(([n, sub, d]) => `<button data-way="${n}">${icon(d)}<span><b>${n}</b><small>${sub}</small></span><i></i></button>`).join('')}</div>
      <div id="banks">${['Сбер', 'Т-Банк', 'Альфа', 'ВТБ', 'Райффайзен', 'Озон Банк'].map((n, i) => `<button class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div id="card"><input inputmode="numeric" maxlength="19" autocomplete="off" placeholder="Номер карты (можно не вводить)"><small>Демо-поле: не вводите настоящую карту. Номер никуда не отправляется и не сохраняется.</small></div>
      <button id="paygo"></button><button id="payclose">Закрыть</button></div>`;
    m.hidden = false;
    const amount = m.querySelector('#amount');
    const update = () => {
      m.querySelectorAll('[data-sum]').forEach(b => b.classList.toggle('on', +b.dataset.sum === sum));
      m.querySelectorAll('[data-way]').forEach(b => b.classList.toggle('on', b.dataset.way === way));
      m.querySelector('#banks').hidden = way !== 'СБП';
      m.querySelector('#card').hidden = way === 'СБП';
      const ok = sum >= 10 && sum <= 1000000;
      m.querySelector('#paygo').disabled = !ok;
      m.querySelector('#paygo').textContent = ok ? `Оплатить (демо), получить ${sum.toLocaleString('ru')} BC` : 'От 10 до 1 000 000 BC';
    };
    amount.oninput = () => { sum = Math.floor(+amount.value || 0); update(); };
    m.querySelectorAll('[data-sum]').forEach(b => b.onclick = () => { sum = +b.dataset.sum; amount.value = sum; update(); });
    m.querySelectorAll('[data-way]').forEach(b => b.onclick = () => { way = b.dataset.way; update(); });
    m.querySelectorAll('#banks button').forEach(b => b.onclick = () => m.querySelectorAll('#banks button').forEach(x => x.classList.toggle('on', x === b)));
    m.querySelector('#paygo').onclick = () => { App.store.add(sum); m.hidden = true; };
    m.querySelector('#payclose').onclick = () => m.hidden = true;
    update();
  };
  const bind = App.bindNavigation;
  App.bindNavigation = () => { bind(); document.getElementById('bonus').onclick = open; };
})();
