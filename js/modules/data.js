window.App = {};
App.rarities = [
  { name: 'Обычный', color: '#8b95a8', hue: 220 },
  { name: 'Редкий', color: '#3f7bff', hue: 215 },
  { name: 'Эпический', color: '#a64dff', hue: 275 },
  { name: 'Легендарный', color: '#ff2f45', hue: 352 },
  { name: 'Элитный', color: '#ffb52e', hue: 40 }
];
App.categories = [
  { id: 'frost', name: 'Новичок в городе', price: 100, colors: ['#6b7890', '#1b2130'], cases: ['Вокзал', 'Первая зарплата', 'Двор', 'Гаражи'] },
  { id: 'fest', name: 'Уличные', price: 250, colors: ['#ff3b4f', '#4a0612'], cases: ['Район', 'Ночной рынок', 'Стритрейсер', 'Новогодний двор'] },
  { id: 'north', name: 'Бизнес', price: 500, colors: ['#4d8dff', '#101c52'], cases: ['Таксопарк', 'Автосалон', 'Бизнесмен', 'Депутат'] },
  { id: 'city', name: 'Города и районы', price: 200, colors: ['#35c2b0', '#08302f'], cases: ['Арзамас', 'Южный', 'Батырево', 'Лыткарино'] },
  { id: 'job', name: 'Работы', price: 350, colors: ['#ff9a3d', '#4a2104'], cases: ['Дальнобойщик', 'Таксист', 'Автомеханик', 'Шахтёр'] },
  { id: 'gov', name: 'Фракции', price: 750, colors: ['#5aa8ff', '#0a2a5c'], cases: ['ГИБДД', 'ФСБ', 'Армия', 'Больница'] },
  { id: 'gang', name: 'ОПГ', price: 1000, colors: ['#c04dff', '#2a0845'], cases: ['Арзамасская ОПГ', 'Батыревская ОПГ', 'Лыткаринская ОПГ', 'Смотрящий'] },
  { id: 'royal', name: 'Элита', price: 1500, colors: ['#ffd56b', '#6e3a08'], cases: ['Рублёвка', 'Авторитет', 'Миллионер', 'Губернатор'] }
];
App.cases = App.categories.flatMap(c => c.cases.map((name, i) => ({
  id: c.id + i, cat: c.id, name, colors: c.colors, price: c.price + i * c.price / 5, seed: i
})));
// Предметы и составы кейсов лежат в items.js
const shapeOf = { car: 'car', moto: 'moto', boat: 'boat', suit: 'suit', acc: 'acc', vip: 'vip' };
const built = {};
App.skinsOf = box => built[box.id] || (built[box.id] = (() => {
  const byId = App.byId || (App.byId = Object.fromEntries(App.items.map(x => [x[0], x])));
  return App.drops[box.id].map(([id, rarity, chance]) => {
    const [, name, kind, price] = byId[id];
    return { id, name, rarity, chance, price, shape: shapeOf[kind], hue: App.rarities[rarity].hue };
  });
})());
// чем дороже предмет в кейсе, тем меньше его шанс; возвращается копия
App.roll = box => {
  const list = App.skinsOf(box);
  let x = Math.random() * list.reduce((t, s) => t + s.chance, 0);
  return { ...(list.find(s => (x -= s.chance) < 0) || list[0]) };
};
App.percent = n => `${n >= 1 ? +n.toFixed(2) : +n.toPrecision(2)}%`;
