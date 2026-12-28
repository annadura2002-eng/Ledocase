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
    m.innerHTML = `<div class="win pay" role="dialog" aria-label="Пополнение баланса">
      <h2>Пополнение</h2><p class="demo">Демо-режим: деньги не списываются</p>
      <div class="sums">${[500, 1000, 5000, 10000].map(v => `<button data-sum="${v}">${App.money(v)}</button>`).join('')}</div>
      <div class="ways">${ways.map(([n, sub, d]) => `<button data-way="${n}">${icon(d)}<span><b>${n}</b><small>${sub}</small></span><i></i></button>`).join('')}</div>
      <button id="paygo"></button><button id="payclose">Закрыть</button></div>`;
    m.hidden = false;
    const update = () => {
      m.querySelectorAll('[data-sum]').forEach(b => b.classList.toggle('on', +b.dataset.sum === sum));
      m.querySelectorAll('[data-way]').forEach(b => b.classList.toggle('on', b.dataset.way === way));
      m.querySelector('#paygo').textContent = `Получить ${sum.toLocaleString('ru')} монет (демо)`;
    };
    m.querySelectorAll('[data-sum]').forEach(b => b.onclick = () => { sum = +b.dataset.sum; update(); });
    m.querySelectorAll('[data-way]').forEach(b => b.onclick = () => { way = b.dataset.way; update(); });
    m.querySelector('#paygo').onclick = () => { App.store.add(sum); m.hidden = true; };
    m.querySelector('#payclose').onclick = () => m.hidden = true;
    update();
  };
  const bind = App.bindNavigation;
  App.bindNavigation = () => { bind(); document.getElementById('bonus').onclick = open; };
})();
