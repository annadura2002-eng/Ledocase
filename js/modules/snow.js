App.snow = () => {
  const c = document.getElementById('snow'), ctx = c.getContext('2d');
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const flakes = Array.from({ length: 110 }, (_, i) => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight, big: i < 16,
    r: i < 16 ? 5 + Math.random() * 6 : 1 + Math.random() * 2.2, a: Math.random() * 6
  }));
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = ctx.fillStyle = 'rgba(235,248,255,.8)';
    for (const f of flakes) {
      f.a += .012; f.y += .25 + f.r * .12; f.x += Math.sin(f.a) * .5;
      if (f.y > c.height + 12) { f.y = -12; f.x = Math.random() * c.width; }
      ctx.beginPath();
      if (f.big) {
        for (let k = 0; k < 6; k++) {
          const t = f.a / 2 + k * Math.PI / 3, x = Math.cos(t), y = Math.sin(t);
          ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + x * f.r, f.y + y * f.r);
          const mx = f.x + x * f.r * .55, my = f.y + y * f.r * .55;
          for (const s of [-.8, .8]) { ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(t + s) * f.r * .35, my + Math.sin(t + s) * f.r * .35); }
        }
        ctx.stroke();
      } else { ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    }
    requestAnimationFrame(draw);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
};
