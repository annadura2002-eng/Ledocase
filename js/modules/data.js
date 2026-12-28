window.App = {};
App.rarities = [
  { name: 'Обычный', color: '#8b95a8', chance: 55, mult: 0.4 },
  { name: 'Редкий', color: '#3f7bff', chance: 28, mult: 0.8 },
  { name: 'Эпический', color: '#a64dff', chance: 12, mult: 1.6 },
  { name: 'Легендарный', color: '#ff2f45', chance: 4, mult: 4 },
  { name: 'Элитный', color: '#ffb52e', chance: 1, mult: 15 }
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
App.shapes = [
  ['car', ['Приора', 'Девятка', 'Камри', 'Гелендваген']], ['moto', ['Мотоцикл', 'Эндуро', 'Спортбайк']],
  ['suit', ['Спортивный костюм', 'Пуховик', 'Деловой костюм']], ['plate', ['Номер А777АА', 'Номер О001ОО', 'Номер К555КК']],
  ['watch', ['Часы', 'Золотые часы']], ['house', ['Квартира', 'Коттедж', 'Особняк']]
];
App.patterns = ['Чёрный мат', 'Хром', 'Красный металлик', 'Камуфляж', 'Неон', 'Золото', 'Карбон', 'Зимний'];
const pools = [['suit', 'plate'], ['watch', 'suit'], ['moto', 'watch'], ['car', 'moto'], ['house', 'car']];
App.skinsOf = box => [0, 0, 0, 1, 1, 1, 2, 2, 3, 4].map((r, i) => {
  const n = App.cases.indexOf(box) * 7 + i * 5;
  const shape = pools[r][(n + i) % 2];
  const names = App.shapes.find(s => s[0] === shape)[1];
  return { shape, rarity: r, hue: (n * 37) % 360, name: `${names[n % names.length]} «${App.patterns[(n + i) % 8]}»`, price: Math.round(box.price * App.rarities[r].mult) };
});
App.roll = box => {
  let x = Math.random() * 100;
  const r = App.rarities.findIndex(q => (x -= q.chance) < 0);
  const pool = App.skinsOf(box).filter(s => s.rarity === r);
  return pool[Math.floor(Math.random() * pool.length)];
};
