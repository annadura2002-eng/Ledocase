(() => {
  let uid = 0;
  const wheel = x => `<circle cx="${x}" cy="84" r="16" fill="#111" stroke="#cfd6e4" stroke-width="5"/>`;
  const shapes = {
    car: f => `<path d="M8 80V60L34 54L56 32H108L132 56L152 62V80Z" fill="${f}"/><path d="M60 38H82V54H44ZM90 38H106L122 54H90Z" fill="#bfe4ff"/>${wheel(42)}${wheel(118)}`,
    moto: f => `<path d="M34 82L62 52H104L126 82H80Z" fill="${f}"/><path d="M104 52L94 30H112M62 52L46 44H76" stroke="${f}" stroke-width="8" fill="none"/>${wheel(34)}${wheel(128)}`,
    suit: f => `<path d="M56 12L28 28L16 76L34 80L46 48V106H114V48L126 80L144 76L132 28L104 12L80 28Z" fill="${f}"/><path d="M80 28V106M52 50V100M108 50V100" stroke="#fff" stroke-width="3"/>`,
    boat: f => `<path d="M10 66H150L128 92H34Z" fill="${f}"/><path d="M52 66V44H100L120 66Z" fill="#eef5ff"/><path d="M6 100Q22 90 38 100T70 100T102 100T134 100T158 98" fill="none" stroke="#4db8ff" stroke-width="5"/>`,
    acc: f => `<path d="M48 40Q48 12 80 12T112 40" fill="none" stroke="#cfd6e4" stroke-width="8"/><rect x="36" y="36" width="88" height="70" rx="16" fill="${f}"/><rect x="54" y="66" width="52" height="26" rx="7" fill="#fff" opacity=".35"/>`,
    vip: f => `<path d="M26 92L18 30L54 58L80 16L106 58L142 30L134 92Z" fill="${f}"/><text x="80" y="86" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="24" fill="#fff">VIP</text>`,
    plate: f => `<rect x="8" y="34" width="144" height="46" rx="8" fill="#f4f6fa" stroke="${f}" stroke-width="7"/><text x="80" y="68" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="27" fill="#111">А777АА</text>`,
    watch: f => `<rect x="64" y="4" width="32" height="107" rx="8" fill="${f}"/><circle cx="80" cy="57" r="34" fill="#141821" stroke="${f}" stroke-width="9"/><path d="M80 36V57L96 66" stroke="#fff" stroke-width="4" fill="none"/>`,
    house: f => `<path d="M26 104V52H134V104Z" fill="${f}"/><path d="M14 56L80 10L146 56Z" fill="#eef5ff"/><path d="M40 64h22v20H40zM98 64h22v20H98z" fill="#ffd56b"/><path d="M70 68h20v36H70z" fill="#3a1b12"/>`
  };
  App.art.skin = s => {
    const id = 'br' + (++uid);
    return `<svg viewBox="0 0 160 115"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="hsl(${s.hue} 80% 68%)"/><stop offset="1" stop-color="hsl(${s.hue + 40} 75% 26%)"/></linearGradient></defs>${(shapes[s.shape] || shapes.car)(`url(#${id})`)}</svg>`;
  };
  App.art.logo = w => `<svg viewBox="0 0 220 64" width="${w}" role="img" aria-label="Black Case"><text x="0" y="24" fill="#fff" font-family="'Rubik Mono One',sans-serif" font-size="22" textLength="216" lengthAdjust="spacingAndGlyphs">BLACK</text><text x="0" y="48" fill="#ff3b4f" font-family="'Rubik Mono One',sans-serif" font-size="22" textLength="216" lengthAdjust="spacingAndGlyphs">CASE</text><text x="0" y="62" fill="#ffd56b" font-family="Rubik,sans-serif" font-weight="800" font-size="12">по Black Russia</text></svg>`;
})();
