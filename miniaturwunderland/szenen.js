/* Alle Zeichnungen: Panorama, Giebel, Kaikanten, Lok und Baustelle. Liefert nur SVG-Text. */
const Szenen = (() => {

  // ---- kleine Bausteine ----
  // H0-Figur, (x, y) = Fußpunkt
  const figur = (x, y, jacke, hose = '#2b3440', haut = '#f0c9a4') =>
    `<g transform="translate(${x} ${y})"><path d="M-2.4 0V-7h1.9V0zM.5 0V-7h1.9V0z" fill="${hose}"/><rect x="-3.4" y="-14.5" width="6.8" height="8.5" rx="2" fill="${jacke}"/><circle cy="-17.6" r="2.9" fill="${haut}"/></g>`;
  const ente = (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M-6-3Q-4 1 1 1T7-3L3-2Z" fill="#f4efe2"/><circle cx="-4" cy="-5" r="2.4" fill="#f4efe2"/><path d="M-6-5l-3 1 3 .8z" fill="#f08a24"/></g>`;
  const wimpel = (x1, y1, x2, y2, n) => {
    const f = ['#d8232a', '#ffcf57', '#2f7fb0', '#f4efe2'];
    let s = `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#3b3b3b" stroke-width=".6"/>`;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      s += `<path d="M${x - 2} ${y}h4l-2 5z" fill="${f[i % 4]}"/>`;
    }
    return s;
  };

  // ---- was am Kai los ist: ein Bild pro Monat, Kaikante bei y=34, Wasser ab y=46 ----
  const kaiSzene = {
    4: figur(70, 34, '#e8b62c') + `<path d="M57 12a13 9 0 0 1 26 0z" fill="#d8232a"/><path d="M70 12V26" stroke="#222"/>` +
       figur(300, 34, '#3f7fa6') + ente(170, 56) + ente(188, 60) + ente(202, 57),
    // Hafengeburtstag: Schlepper über die Toppen geflaggt
    5: `<g transform="translate(200 58)"><path d="M-52-12H50L42 3H-44Z" fill="#1d2a33"/><path d="M-52-12H50l-1.500 3H-50.500Z" fill="#d8232a"/><rect x="-18" y="-30" width="34" height="18" rx="2" fill="#f4efe2"/><rect x="-14" y="-26" width="7" height="6" fill="#35525f"/><rect x="-4" y="-26" width="7" height="6" fill="#35525f"/><rect x="6" y="-26" width="7" height="6" fill="#35525f"/><rect x="20" y="-28" width="9" height="16" fill="#d8232a"/><path d="M0-30V-50" stroke="#333" stroke-width="1.500"/>${wimpel(-50, -13, 0, -50, 7)}${wimpel(0, -50, 48, -13, 7)}</g>` +
       figur(330, 34, '#c94f7c') + figur(342, 34, '#3f7fa6') + figur(60, 34, '#5b8f4e'),
    6: `<g transform="translate(150 58)"><path d="M-34-2Q0 8 34-2Q0 1-34-2Z" fill="#f08a24"/><path d="M-20-16L18-4" stroke="#6b4a2b" stroke-width="1.800"/>${figur(0, 3, '#2f8f83')}</g>` +
       figur(290, 34, '#e8b62c') + `<path d="M294 24L322 14V58" stroke="#444" stroke-width=".8" fill="none"/><circle cx="322" cy="58" r="1.800" fill="#d8232a"/>`,
    7: `<rect x="84" y="18" width="30" height="14" rx="2" fill="#f4efe2"/><path d="M84 23h30" stroke="#e58aa8" stroke-width="4"/><circle cx="91" cy="33" r="3.500" fill="#333"/><circle cx="107" cy="33" r="3.500" fill="#333"/><path d="M80 6q19-12 38 0z" fill="#d8232a"/><path d="M99 2V18" stroke="#555"/>` +
       figur(126, 34, '#fff') + figur(140, 34, '#3f7fa6') + figur(151, 34, '#e8b62c') +
       `<circle cx="280" cy="57" r="7" fill="none" stroke="#fff" stroke-width="4"/><circle cx="280" cy="57" r="7" fill="none" stroke="#d8232a" stroke-width="4" stroke-dasharray="5.500 5.500"/><circle cx="280" cy="51" r="3" fill="#f0c9a4"/>`,
    // Flamingo auf dem Fleet
    8: `<g transform="translate(250 58)"><ellipse rx="19" ry="5" fill="#ef7fa2"/><path d="M-14-1Q-22-14-13-19Q-6-21-7-14" fill="none" stroke="#ef7fa2" stroke-width="4" stroke-linecap="round"/><path d="M-7-15l1 4-3-1z" fill="#222"/>${figur(4, 3, '#2f7fb0')}</g>` +
       `<path d="M70 34V6" stroke="#7a5a35" stroke-width="1.500"/><path d="M50 10q20-16 40 0z" fill="#ffcf57"/><path d="M63 10q7-13 14 0z" fill="#d8232a"/><path d="M80 33l16-6" stroke="#3f7fa6" stroke-width="3"/>` + figur(98, 34, '#c94f7c'),
    // Schute mit Kaffeesäcken
    9: `<g transform="translate(220 58)"><path d="M-70-10H70L62 3H-62Z" fill="#4a3526"/><g fill="#d3b07a" stroke="#8a6b3d" stroke-width=".8"><rect x="-46" y="-19" width="20" height="9" rx="4"/><rect x="-25" y="-19" width="20" height="9" rx="4"/><rect x="-4" y="-19" width="20" height="9" rx="4"/><rect x="-36" y="-27" width="20" height="9" rx="4"/><rect x="-15" y="-27" width="20" height="9" rx="4"/></g>${figur(48, -9, '#2f7fb0')}</g>` + figur(60, 34, '#8a5a3a'),
    10: `<g transform="translate(110 34)"><g fill="#e87722" stroke="#b4540f" stroke-width=".8"><ellipse cx="-9" cy="-10" rx="9" ry="10"/><ellipse cx="9" cy="-10" rx="9" ry="10"/><ellipse cy="-10" rx="9" ry="11"/></g><path d="M0-20q1-5 5-5" stroke="#4c7a3a" stroke-width="2.500" fill="none"/></g>` +
       figur(140, 34, '#5b8f4e') + figur(82, 34, '#d8232a') + `<path d="M78 24L64 32" stroke="#6b4a2b"/>` + ente(280, 58),
    // Laternelaufen
    11: [[90, '#ffcf57'], [116, '#ff8a4c'], [142, '#ffcf57'], [168, '#8ed0c0']].map(([x, l], i) =>
          figur(x, 34, ['#3f7fa6', '#d8232a', '#5b8f4e', '#c94f7c'][i]) +
          `<path d="M${x + 3} 23l8-7" stroke="#6b4a2b"/><circle class="lampe" cx="${x + 11}" cy="19" r="4" fill="${l}"/>`).join('') + figur(310, 34, '#444c58'),
    12: `<g transform="translate(200 34)"><rect x="-2" y="-6" width="4" height="6" fill="#6b4a2b"/><path d="M0-42L10-26H5L15-15H8L19-5H-19L-8-15H-15L-5-26H-10Z" fill="#2f6b4a"/><g class="lampe" fill="#ffcf57"><circle cy="-42" r="2.600"/><circle cx="-4" cy="-27" r="1.700"/><circle cx="5" cy="-20" r="1.700"/><circle cx="-7" cy="-12" r="1.700"/><circle cx="10" cy="-9" r="1.700"/><circle cx="1" cy="-12" r="1.700"/></g></g>` +
       figur(232, 34, '#d8232a') + figur(243, 34, '#3f7fa6') + `<rect x="160" y="26" width="9" height="8" fill="#d8232a"/><path d="M164.500 26v8M160 30h9" stroke="#ffcf57"/>`,
  };

  const kai = monat => `<svg class="kai" viewBox="0 0 400 78" aria-hidden="true">
    <rect class="sockel" y="0" width="400" height="34"/>
    <path d="M0 .6H400M0 17H400M50 1V17M130 1V17M210 1V17M290 1V17M370 1V17M10 17V34M90 17V34M170 17V34M250 17V34M330 17V34" stroke="#000" stroke-opacity=".16"/>
    <rect class="kaimauer" y="34" width="400" height="12"/>
    <path d="M0 40H400M25 34v6M75 40v6M125 34v6M175 40v6M225 34v6M275 40v6M325 34v6M375 40v6" stroke="#000" stroke-opacity=".25"/>
    <rect class="wasser" y="46" width="400" height="22"/>
    <path class="welle" d="M20 52h26M96 62h34M150 51h18M232 63h30M320 53h36M370 62h20" stroke-width="1.200"/>
    ${kaiSzene[monat]}
    <rect y="68" width="400" height="10" fill="#c99f66"/>
    <path d="M0 71.200H400M0 74.600H400" stroke="#8d6637" stroke-width="1.200"/>
  </svg>`;

  // ---- Giebel in drei Bauarten ----
  const auge = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 3}" class="sandstein"/><circle cx="${x}" cy="${y}" r="${r}" class="auge"/><path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}" class="sprosse"/>`;
  const mauer = d => `<path d="${d}" fill="var(--ziegel)"/><path d="${d}" fill="url(#ziegel)"/>`;

  const giebelArt = [
    // Treppengiebel
    () => mauer('M106 130V98H128V76H150V54H172V32H196V14H264V32H288V54H310V76H332V98H354V130Z') +
      [[103, 95, 28], [125, 73, 28], [147, 51, 28], [169, 29, 30], [193, 11, 74], [261, 29, 30], [285, 51, 28], [307, 73, 28], [329, 95, 28]]
        .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="4" class="sandstein"/>`).join('') + auge(230, 48, 13),
    // Spitzgiebel mit Kupferkante
    () => mauer('M104 130V96L230 16L356 96V130Z') +
      `<path d="M96 100L230 14L364 100" fill="none" class="kupferlinie" stroke-width="8"/><path d="M230 16V-2" class="kupferlinie" stroke-width="3"/><circle cx="230" cy="3" r="3.500" class="gold"/>` + auge(230, 56, 12),
    // Rundgiebel zwischen zwei Türmchen
    () => mauer('M132 130V84Q230-10 328 84V130Z') + `<path d="M132 84Q230-10 328 84" fill="none" class="sandsteinlinie" stroke-width="5"/>` +
      [114, 346].map(x => mauer(`M${x - 18} 130V56H${x + 18}V130Z`) + `<path d="M${x - 22} 57L${x} 6L${x + 22} 57Z" class="kupfer"/><path d="M${x} 6V57M${x - 10} 57L${x} 6L${x + 10} 57" class="falz"/><rect x="${x - 5}" y="68" width="10" height="16" rx="5" class="auge"/>`).join('') + auge(230, 62, 12),
  ];

  const giebel = art => `<svg class="giebel" viewBox="0 0 400 130" aria-hidden="true">
    <path d="M0 130V96L16 66H384L400 96V130Z" class="kupfer"/>
    <path d="M40 66L30 100M80 66L74 100M120 66V100M200 66V100M280 66V100M340 66L346 100M376 66L388 100" class="falz"/>
    <rect y="98" width="400" height="32" fill="var(--ziegel)"/><rect y="98" width="400" height="32" fill="url(#ziegel)"/>
    <rect y="96" width="400" height="4" class="sandstein"/>
    ${mauer('M10 130V58H58V130Z')}
    <path d="M4 60L34 34L64 60Z" class="kupfer"/><path d="M34 34V60" class="falz"/>
    <rect x="22" y="70" width="24" height="34" class="lukenholz"/><path d="M34 70v34" class="falz"/>
    <path d="M34 62H34V52" stroke="#2a2a2a" stroke-width="5"/><path d="M34 58V122" stroke="#2a2a2a" stroke-width="1.200"/><path d="M34 122q5 0 4 5t-7 1" fill="none" stroke="#2a2a2a" stroke-width="1.800"/>
    ${giebelArt[art]()}
  </svg>`;

  // ---- Zug ----
  const wagenFarben = ['#d8232a', '#2f7fb0', '#e8b62c', '#2f8f83', '#c96a2b', '#6d5a93'];
  const lokForm = `<path d="M2 34V12Q2 6 8 6H78Q92 6 98 20L102 34Z" fill="#d8232a"/><path d="M2 27H100.500L102 34H2Z" fill="#f4efe2"/><path d="M80 10h4q7 1 10 10H80Z" fill="#22333d"/><rect x="8" y="11" width="64" height="11" rx="1.500" fill="#a5161c"/><path d="M26 6l9-6 9 6M35 0h12" stroke="#333" stroke-width="1.800" fill="none"/><circle class="lampe" cx="98" cy="30" r="2.200" fill="#fff3b8"/><g fill="#23282c"><circle cx="16" cy="37" r="5"/><circle cx="30" cy="37" r="5"/><circle cx="72" cy="37" r="5"/><circle cx="86" cy="37" r="5"/></g>`;
  const lok = `<svg viewBox="0 0 104 42" aria-hidden="true">${lokForm}</svg>`;

  // ---- Panorama ----
  function panorama() {
    let s = '';
    // Köhlbrandbrücke
    s += `<g class="fern2"><path d="M0 268Q180 226 520 250V256Q180 234 0 276Z"/><path d="M176 330L196 120L216 330H208L196 170L184 330Z M330 330L350 120L370 330H362L350 170L338 330Z"/></g><g class="seile">`;
    for (const x of [196, 350]) for (let i = 1; i < 7; i++) s += `<path d="M${x} ${124 + i * 4}L${x - i * 12} 243M${x} ${124 + i * 4}L${x + i * 12} 243"/>`;
    s += `</g>`;
    // Containerbrücken
    for (const x of [1262, 1384]) s += `<g class="fern1" transform="translate(${x} 0)"><path d="M0 330V170h8V330zM54 330V170h8V330zM-70 182H92v8H-70zM0 230h62v6H0zM20 168L36 120l6 0L30 168z"/><path d="M38 122L-66 182M38 122L90 182" class="tau"/></g>`;
    // Telemichel
    s += `<g class="fern2"><path d="M1156 330L1163 90h6L1176 330z"/><ellipse cx="1166" cy="150" rx="26" ry="7"/><ellipse cx="1166" cy="172" rx="17" ry="5"/><path d="M1165 40h2V92h-2z"/></g>`;
    // Michel
    s += `<g class="fern1"><path d="M960 330V236H1072V330zM960 236L976 216H1056L1072 236z"/><path d="M994 236V146H1038V236z"/><path d="M988 146H1044V140H988zM1000 140V112H1032V140z"/></g><path class="kupfer" d="M994 112Q998 92 1012 88V60h8V88Q1034 92 1038 112z"/><path d="M1016 60V38" class="kupferlinie" stroke-width="3"/><circle cx="1016" cy="168" r="13" class="uhr"/><path d="M1016 168V159M1016 168l6 4" stroke="#222" stroke-width="2"/>`;
    // Elbphilharmonie: Backsteinsockel, Glaswelle
    s += `<g>${mauer('M640 330V214H868V330Z').replace(/var\(--ziegel\)/, 'var(--elphi)')}<path class="glas" d="M640 206V96Q664 128 690 104Q706 84 722 72Q746 122 776 112Q802 104 818 82Q842 112 868 46V206Z"/><g class="glaslicht">`;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 17; c++) {
      if ((r * 7 + c * 5) % 4 === 0) continue;
      s += `<rect x="${646 + c * 13}" y="${128 + r * 13}" width="8" height="8" rx="2" opacity="${(.35 + ((r * 3 + c * 7) % 7) / 10).toFixed(2)}"/>`;
    }
    s += `</g><g class="fensterloch">`;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) s += `<rect x="${652 + c * 18}" y="${226 + r * 18}" width="7" height="7"/>`;
    s += `</g></g>`;
    // Viadukt, Zug, Wasser
    let boegen = 'M0 392V322H1600V392Z';
    for (let x = 12; x < 1600; x += 80) boegen += `M${x} 392V364a28 24 0 0 1 56 0V392Z`;
    s += `<g class="bahn"><g class="bahn-zug">`;
    const farben = ['#f4efe2', '#2f7fb0', '#e8b62c', '#f4efe2'];
    farben.forEach((f, i) => { s += `<g transform="translate(${i * 86} 0)"><rect x="0" y="282" width="82" height="28" rx="3" fill="${f}"/><rect y="303" width="82" height="7" fill="#d8232a"/><g class="zuglicht"><rect x="7" y="288" width="13" height="9" rx="1.500"/><rect x="25" y="288" width="13" height="9" rx="1.500"/><rect x="43" y="288" width="13" height="9" rx="1.500"/><rect x="61" y="288" width="13" height="9" rx="1.500"/></g><g fill="#23282c"><circle cx="16" cy="314" r="5"/><circle cx="66" cy="314" r="5"/></g></g>`; });
    s += `<g transform="translate(344 277)">${lokForm}</g></g></g>`;
    s += `<path d="${boegen}" fill="var(--ziegel)" fill-rule="evenodd"/><path d="${boegen}" fill="url(#ziegel)" fill-rule="evenodd"/><rect y="318" width="1600" height="7" class="sandstein"/>`;
    s += `<rect class="wasser" y="392" width="1600" height="38"/><path class="welle" d="M60 402h50M240 416h70M420 404h40M560 418h60M730 402h60M900 414h50M1040 403h70M1210 417h40M1360 404h60M1500 416h50" stroke-width="1.600"/>`;
    s += `<rect y="430" width="1600" height="12" fill="#c99f66"/><path d="M0 434H1600M0 438H1600" stroke="#8d6637" stroke-width="1.400"/>`;
    return `<svg viewBox="0 30 1600 412" preserveAspectRatio="xMidYMax slice">${s}</svg>`;
  }

  const bau = `<svg viewBox="0 0 150 84">
    <g fill="var(--ziegel)"><path d="M14 84V46H52V84zM56 84V58H94V84zM98 84V68H136V84z"/></g><g fill="url(#ziegel)"><path d="M14 84V46H52V84zM56 84V58H94V84zM98 84V68H136V84z"/></g>
    <path d="M8 84V20M54 84V20M96 84V34M140 84V48M4 34H100M4 58H144M8 58L54 34M54 58L96 34M96 84L140 58" stroke="#d9a441" stroke-width="2.200" fill="none"/>
    <path d="M2 33H100" stroke="#8d6637" stroke-width="3"/>
    ${figur(34, 32, '#e87722')}${figur(74, 32, '#e87722')}<path d="M31 13q3-4 6 0zM71 13q3-4 6 0z" fill="#ffcf57"/>${figur(118, 57, '#2f7fb0')}<path d="M115 38q3-4 6 0z" fill="#fff"/>
  </svg>`;

  return { kai, giebel, lok, panorama, bau, wagenFarben };
})();
