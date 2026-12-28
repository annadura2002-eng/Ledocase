(() => {
  let uid = 0;
  const grad = (a, b) => {
    const id = 'g' + (++uid);
    return [`url(#${id})`, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`];
  };
  const svg = (box, body) => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const flake = (x, y, s, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="2" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0-12V12M-4-9L0-5L4-9M-4 9L0 5L4 9"/>`).join('')}</g>`;

  const shapes = {
    blade: f => `<path d="M38 72L120 14Q138 6 146 8Q142 26 130 36L56 88Z" fill="${f}"/><path d="M30 62L66 98L58 104L22 70Z" fill="#ffd56b"/><path d="M36 82L14 102L22 110L46 92Z" fill="#6b3b2a"/>`,
    blaster: f => `<path d="M20 34H128L146 46V62H82L72 100H40L50 62H20Z" fill="${f}"/><circle cx="112" cy="48" r="8" fill="#bff6ff"/><path d="M82 62Q96 86 72 80" fill="none" stroke="#ffd56b" stroke-width="4"/>`,
    rifle: f => `<path d="M4 58L44 44H108V38H156V50H120V62H92L98 92L80 96L72 64H48L10 84Z" fill="${f}"/><rect x="62" y="28" width="38" height="12" rx="6" fill="#dff6ff"/>`,
    staff: f => `<path d="M34 108L104 38" stroke="${f}" stroke-width="11" stroke-linecap="round"/><path d="M112 4L134 26L118 50L96 30Z" fill="${f}" stroke="#fff" stroke-width="2"/>`,
    bauble: f => `<rect x="66" y="10" width="28" height="16" rx="3" fill="#ffd56b"/><circle cx="80" cy="66" r="44" fill="${f}"/><ellipse cx="64" cy="48" rx="13" ry="8" fill="#fff" opacity=".6"/>`,
    sled: f => `<path d="M24 36H112Q132 36 136 62H36Z" fill="${f}"/><path d="M44 62V88M112 62V88M20 90H130Q156 90 146 66" fill="none" stroke="#ffd56b" stroke-width="7" stroke-linecap="round"/>`
  };

  App.art = {
    coin: () => { const [f, d] = grad('#fff3a8', '#f29b18'); return svg('-12 -12 24 24', `<defs>${d}</defs><circle r="11" fill="${f}"/>${flake(0, 0, .6, '#a85a00')}`); },
    skin: s => {
      const [f, d] = grad(`hsl(${s.hue} 95% 75%)`, `hsl(${s.hue + 70} 80% 40%)`);
      return svg('0 0 160 115', `<defs>${d}</defs>${shapes[s.shape](f)}${flake(78, s.shape === 'bauble' ? 70 : 52, .7)}`);
    },
    chest: box => {
      const [a, d1] = grad(box.colors[0], box.colors[1]);
      const [g, d2] = grad('#fff0a0', '#e28a12');
      const emblem = [flake(100, 118, 1.4), `<path d="M100 98L107 112L122 114L111 124L114 139L100 131L86 139L89 124L78 114L93 112Z" fill="#fff"/>`, `<path d="M100 98L76 134H124Z" fill="#fff"/>`, `<circle cx="100" cy="118" r="17" fill="none" stroke="#fff" stroke-width="7"/>`][box.seed];
      return svg('0 0 200 180', `<defs>${d1}${d2}</defs><ellipse cx="100" cy="166" rx="88" ry="10" fill="#0006"/>
      <rect x="28" y="78" width="144" height="86" rx="10" fill="${a}"/><path d="M46 78V164M154 78V164" stroke="${g}" stroke-width="12"/>${emblem}
      <g class="lid"><path d="M24 84V62Q28 28 100 28T176 62V84Z" fill="${a}" stroke="${g}" stroke-width="5"/>
      <path d="M24 62Q30 26 100 24T176 62Q160 50 150 60Q138 40 122 52Q104 36 88 52Q68 40 56 58Q40 50 24 62Z" fill="#f4fbff"/>
      <rect x="88" y="70" width="24" height="24" rx="6" fill="${g}"/></g>`);
    },
    logo: (wide = 190) => {
      const [a, d1] = grad('#8ff6ff', '#6a3df0');
      const [g, d2] = grad('#fff3a8', '#ff8a2a');
      return `<svg viewBox="0 0 220 64" width="${wide}" role="img" aria-label="ЛедоКейс"><defs>${d1}${d2}</defs>
      <path d="M32 2L60 18V46L32 62L4 46V18Z" fill="${a}" stroke="#fff" stroke-width="2"/>
      <rect x="17" y="30" width="30" height="20" rx="3" fill="${g}"/><rect x="14" y="23" width="36" height="9" rx="3" fill="${g}"/><path d="M32 23V50" stroke="#c4164f" stroke-width="5"/>${flake(32, 14, .7)}
      <text x="68" y="42" fill="#fff" font-family="'Rubik Mono One',sans-serif" font-size="18" textLength="148" lengthAdjust="spacingAndGlyphs">ЛедоКейс</text></svg>`;
    }
  };

  App.decorate = () => {
    let ice = 'M0 0H1200V6';
    for (let x = 1200; x > 0; x -= 24) ice += `Q${x - 8} 8 ${x - 12} ${14 + (x * 7 % 31)}Q${x - 15} 8 ${x - 24} 6`;
    document.getElementById('icicles').innerHTML = `<svg viewBox="0 0 1200 46" preserveAspectRatio="none"><defs><linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#6fd3ff" stop-opacity=".55"/></linearGradient></defs><path d="${ice}Z" fill="url(#ice)"/></svg>`;
    document.getElementById('drifts').innerHTML = `<svg viewBox="0 0 1200 110" preserveAspectRatio="none"><defs><linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#8fb8ee"/></linearGradient></defs>
    <path d="M0 55Q150 0 330 58T700 50T1000 45T1200 35V110H0Z" fill="#a9ccf5" opacity=".7"/><path d="M0 85Q120 40 280 80T620 82T900 70T1200 78V110H0Z" fill="url(#sn)"/></svg>`;
    document.getElementById('logo').innerHTML = App.art.logo(170);
  };
})();
