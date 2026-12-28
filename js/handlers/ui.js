(() => {
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelector('nav').innerHTML = [
    ['home', 'Главная', 'M12 3L2 12h3v9h5v-6h4v6h5v-9h3z'],
    ['cases', 'Кейсы', 'M3 10Q3 4 12 4t9 6zM3 12h7v3h4v-3h7v9H3z'],
    ['inventory', 'Инвентарь', 'M9 3h6v4h6v14H3V7h6zm2 2v2h2V5z']
  ].map(([go, name, d]) => `<button data-go="${go}">${icon(d)}${name}</button>`).join('');

  const colors = ['#ff4d6d', '#ffd23f', '#4dffb4', '#4db8ff'];
  document.getElementById('garland').innerHTML = Array.from({ length: 30 }, (_, i) => {
    const c = colors[i % 4];
    return `<svg viewBox="0 0 42 28" style="--c:${c}"><path d="M0 2Q21 12 42 2" fill="none" stroke="#173d2c" stroke-width="2"/><rect x="17" y="6" width="8" height="5" fill="#2f5d48"/><path d="M21 11C30 14 27 26 21 27C15 26 12 14 21 11Z" fill="${c}"/><ellipse cx="18" cy="17" rx="2" ry="4" fill="#fff" opacity=".7"/></svg>`;
  }).join('');

  const tree = (x, s) => `<path transform="translate(${x} 200) scale(${s})" d="M0-110L24-70H12L36-35H20L46 0H-46L-20-35H-36L-12-70H-24Z" fill="#0f3f48" stroke="#e8f7ff" stroke-width="4"/>`;
  const scene = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101d55"/><stop offset="1" stop-color="#7b3f8f"/></linearGradient></defs>
    <rect width="400" height="250" fill="url(#sky)"/><circle cx="330" cy="45" r="24" fill="#fff4c4"/>${tree(45, 1)}${tree(105, .65)}${tree(355, 1.1)}
    <path d="M150 200V125L215 80L280 125V200Z" fill="#8a3b45"/><path d="M138 130L215 72L292 130L283 138L215 91L147 138Z" fill="#fff"/>
    <path d="M168 142h28v28h-28zM234 142h28v28h-28z" fill="#ffcf5c" stroke="#5a2430" stroke-width="4"/><path d="M0 200Q100 170 200 200T400 190V250H0Z" fill="#cfe6ff"/></svg>`;

  App.views.home = view => {
    const top = App.cases.slice(-8).map(b => App.skinsOf(b)[9]);
    const art = App.images.banner ? `<img src="${App.images.banner}" alt="">` : scene;
    view.innerHTML = `<div class="ribbon">${top.map(s => `<div style="--a:${App.rarities[s.rarity].color}">${App.art.skin(s)}${s.name}</div>`).join('')}</div>
      <div class="banner">${art}<div><h1>Зимние кейсы</h1><button data-go="cases">Выбрать кейс</button></div></div>` +
      App.categories.map(c => `<h2>${c.name}</h2><div class="grid">${App.cases.filter(b => b.cat === c.id).map(b => `<div class="card seen" tabindex="0" data-case="${b.id}" style="--a:${b.colors[0]}66">${App.art.chest(b)}<b>${b.name}</b>${App.money(b.price)}</div>`).join('')}</div>`).join('');
  };
  App.loadImages(() => {
    if (document.querySelector('nav .on')?.dataset.go === 'home') App.views.home(document.getElementById('view'));
  });
})();
