App.decorate();
(() => {
  const loader = document.getElementById('loader');
  const bar = loader.querySelector('i'), label = loader.querySelector('b');
  App.loadImages(part => {
    const percent = Math.round(part * 100);
    bar.style.width = `${percent}%`;
    label.textContent = `Загрузка ${percent}%`;
  }, () => {
    // сайт рисуется только когда картинки уже готовы
    App.store.refresh();
    App.bindNavigation();
    App.go('home');
    loader.remove();
  });
})();
