window.App = {};
App.rarities = [
  { name: 'Обычный',     color: '#5aa9e6', chance: 55, mult: 0.4 },
  { name: 'Редкий',      color: '#4f6bff', chance: 28, mult: 0.8 },
  { name: 'Эпический',   color: '#a64dff', chance: 12, mult: 1.6 },
  { name: 'Легендарный', color: '#ff4d7d', chance: 4,  mult: 4 },
  { name: 'Реликвия',    color: '#ffb52e', chance: 1,  mult: 15 }
];
App.categories = [
  { id: 'frost',  name: 'Морозные',   price: 100, colors: ['#35d0e0', '#2451b8'], cases: ['Иней', 'Ледяной узор', 'Полярная ночь', 'Хрустальный'] },
  { id: 'fest',   name: 'Праздничные', price: 250, colors: ['#ff6b7a', '#8e1148'], cases: ['Мандариновый', 'Гирлянда', 'Бой курантов', 'Оливье'] },
  { id: 'north',  name: 'Северное сияние', price: 500, colors: ['#5ff0b0', '#5b2fb0'], cases: ['Аврора', 'Тундра', 'Белый медведь', 'Полюс'] },
  { id: 'royal',  name: 'Царские',    price: 1500, colors: ['#ffd56b', '#b0451c'], cases: ['Снежная королева', 'Мешок Деда Мороза', 'Золотая ель', 'Корона зимы'] }
];
App.cases = App.categories.flatMap(c => c.cases.map((name, i) => ({
  id: c.id + i, cat: c.id, name, colors: c.colors, price: c.price + i * c.price / 5, seed: i
})));
App.shapes = [['blade', 'Клинок'], ['blaster', 'Бластер'], ['rifle', 'Винтовка'], ['staff', 'Посох'], ['bauble', 'Шар'], ['sled', 'Сани']];
App.patterns = ['Изморозь', 'Карамель', 'Сияние', 'Хвоя', 'Вьюга', 'Фейерверк', 'Пурга', 'Рубин'];

// 10 скинов в кейсе: по 3, 3, 2, 1, 1 на редкость
App.skinsOf = box => [0, 0, 0, 1, 1, 1, 2, 2, 3, 4].map((r, i) => {
  const n = App.cases.indexOf(box) * 7 + i * 5;
  const [shape, title] = App.shapes[n % App.shapes.length];
  const pattern = App.patterns[(n + i) % App.patterns.length];
  return { shape, rarity: r, hue: (n * 37) % 360, name: `${title} «${pattern}»`, price: Math.round(box.price * App.rarities[r].mult) };
});
App.roll = box => {
  let x = Math.random() * 100;
  const r = App.rarities.findIndex(q => (x -= q.chance) < 0);
  const pool = App.skinsOf(box).filter(s => s.rarity === r);
  return pool[Math.floor(Math.random() * pool.length)];
};
