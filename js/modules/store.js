(() => {
  let state = { balance: 3000, items: [] };
  try { state = JSON.parse(localStorage.getItem('ledocase')) || state; } catch {}
  const save = () => {
    try { localStorage.setItem('ledocase', JSON.stringify(state)); } catch {}
    document.getElementById('balance').innerHTML = App.money(state.balance);
  };
  App.money = n => `<span class="coin">${App.art.coin()}${n.toLocaleString('ru')}</span>`;
  App.store = {
    get: () => state,
    refresh: save,
    pay(n) { if (state.balance < n) return false; state.balance -= n; save(); return true; },
    add(n) { state.balance += n; save(); },
    give(item) { item.uid = Date.now() + Math.random(); state.items.unshift(item); save(); },
    sell(uid) {
      const i = state.items.findIndex(x => x.uid === uid);
      if (i < 0) return;
      state.balance += state.items.splice(i, 1)[0].price;
      save();
    }
  };
})();
