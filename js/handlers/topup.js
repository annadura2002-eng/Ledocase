// Демо-пополнение: реквизиты не запрашиваются и никуда не отправляются
(() => {
  const open = () => {
    const m = document.getElementById('modal');
    let sum = 1000, way = 'СБП';
    m.style.setProperty('--a', '#e3132c');
    m.innerHTML = `<div class="win pay"><h2>Пополнение</h2><p class="demo">Демо-режим. Деньги не списываются.</p>
      <div>${[500, 1000, 5000].map(v => `<button data-sum="${v}">${v}</button>`).join('')}</div>
      <div>${['СБП', 'Карта РФ'].map(v => `<button data-way="${v}">${v}</button>`).join('')}</div>
      <button id="paygo"></button><button id="payclose">Закрыть</button></div>`;
    m.hidden = false;
    const update = () => {
      m.querySelectorAll('[data-sum]').forEach(b => b.classList.toggle('on', +b.dataset.sum === sum));
      m.querySelectorAll('[data-way]').forEach(b => b.classList.toggle('on', b.dataset.way === way));
      m.querySelector('#paygo').textContent = `Получить ${sum} монет (${way}, демо)`;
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
