export function buildStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ressuage CND — Présentation Interactive (3 Pièces)</title>
  <style>
    :root {
      --bg: #090d12;
      --surface: #141b25;
      --border: #283548;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --rose: #f43f5e;
      --emerald: #10b981;
      --amber: #fbbf24;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 14px 24px 18px;
      overflow-x: hidden;
    }
    .topbar, .partbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1060px;
      width: 100%;
      margin: 0 auto 10px;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand { font-weight: 800; font-size: 1.05rem; }
    .seg {
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: #0e141c;
    }
    .seg button {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 6px 12px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.82rem;
      cursor: pointer;
    }
    .seg button.active { background: #f1f5f9; color: #090d12; }
    .seg button.active-uv { background: #8b5cf6; color: #fff; }
    .seg button.active-white { background: #fbbf24; color: #090d12; }
    .btn-icon {
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 7px 13px;
      border-radius: 10px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    .rail {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      max-width: 1060px;
      width: 100%;
      margin: 0 auto 10px;
    }
    .rail-step {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: #0f151e;
      color: var(--muted);
      font-size: 0.85rem;
      font-weight: 600;
    }
    .rail-step.done { background: #0b231d; border-color: rgba(16,185,129,0.5); color: #a7f3d0; }
    .rail-step.active { background: #192230; border-color: #64748b; color: #fff; }
    .rail-num {
      width: 24px; height: 24px; border-radius: 7px; display: grid; place-items: center;
      font-weight: 700; font-size: 0.78rem; background: #1e293b; flex-shrink: 0;
    }
    .rail-step.done .rail-num { background: var(--emerald); color: #052e16; }
    .rail-step.active .rail-num { background: #f8fafc; color: #0f172a; }
    .prompt-wrap { text-align: center; margin-bottom: 10px; }
    .prompt-title { font-size: clamp(1.4rem, 2.8vw, 2.1rem); font-weight: 800; }
    .prompt-sub { color: var(--muted); font-size: 0.95rem; margin-top: 3px; min-height: 22px; }
    .prompt-sub.error { color: #fca5a5; font-weight: 700; }
    .prompt-sub.ok { color: #6ee7b7; font-weight: 600; }
    .stage-box {
      position: relative;
      max-width: 900px;
      width: 100%;
      margin: 0 auto 14px;
      border-radius: 18px;
      border: 1px solid var(--border);
      background: #0e141c;
      overflow: hidden;
    }
    .stage-box.uv { background: #090717; }
    .stage-box svg { display: block; width: 100%; height: auto; }
    .stage-box canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .deck {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
      max-width: 1060px;
      width: 100%;
      margin: 0 auto;
    }
    @media (max-width: 860px) { .rail, .deck { grid-template-columns: repeat(2, 1fr); } }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 15px;
      color: var(--text);
      text-align: left;
      cursor: pointer;
      transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 112px;
    }
    .card:hover:not(:disabled) { transform: translateY(-2px); border-color: #64748b; background: #1a2432; }
    .card:disabled { cursor: default; }
    .card.done { border-color: rgba(16,185,129,0.5); background: #0b1f1a; color: #a7f3d0; }
    .card.shake { animation: shake 0.42s ease; border-color: #ef4444; background: #2a1118; }
    .card-title { font-weight: 700; font-size: 0.96rem; margin-bottom: 4px; }
    .card-sub { font-size: 0.78rem; color: var(--muted); }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(2,6,23,0.82); display: none; place-items: center; padding: 20px; z-index: 50;
    }
    .modal-backdrop.open { display: grid; }
    .modal {
      background: #101722; border: 1px solid #334155; border-radius: 18px; padding: 28px;
      max-width: 440px; width: 100%; text-align: center;
    }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 18px 0 22px; }
    .stat { background: #090d12; border: 1px solid #1e293b; border-radius: 10px; padding: 10px; }
    .stat-val { font-size: 1.25rem; font-weight: 800; }
    .stat-lbl { font-size: 0.72rem; color: var(--muted); margin-top: 2px; }
    .btn-primary {
      background: var(--emerald); color: #052e16; border: none; padding: 11px 20px;
      border-radius: 10px; font-weight: 800; font-size: 0.95rem; cursor: pointer;
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-5px); }
      80% { transform: translateX(5px); }
    }
    @keyframes handSpray {
      0% { transform: translate(200px,-100px) rotate(10deg); opacity: 0; }
      18% { transform: translate(40px,-10px) rotate(-3deg); opacity: 1; }
      55% { transform: translate(-60px,5px) rotate(4deg); opacity: 1; }
      82% { transform: translate(30px,-4px) rotate(-2deg); opacity: 1; }
      100% { transform: translate(190px,-95px) rotate(10deg); opacity: 0; }
    }
    @keyframes handWipe {
      0% { transform: translate(-210px,22px) rotate(-8deg); opacity: 0; }
      18% { transform: translate(-100px,4px) rotate(-3deg); opacity: 1; }
      48% { transform: translate(90px,-4px) rotate(5deg); opacity: 1; }
      78% { transform: translate(-60px,6px) rotate(-3deg); opacity: 1; }
      100% { transform: translate(230px,20px) rotate(10deg); opacity: 0; }
    }
    .hand-spray { animation: handSpray 1.6s ease forwards; }
    .hand-wipe { animation: handWipe 1.6s ease forwards; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">Ressuage CND · 3 Pièces Interactives</div>
    <div style="display:flex;gap:8px;">
      <button class="btn-icon" id="muteBtn" type="button">Son : Activé</button>
      <button class="btn-icon" id="resetBtn" type="button">Réinitialiser</button>
    </div>
  </header>

  <div class="partbar">
    <div class="seg" id="partSeg">
      <button type="button" data-part="plate" class="active">1. Plaque usinée</button>
      <button type="button" data-part="cylinder">2. Arbre cylindrique</button>
      <button type="button" data-part="flange">3. Bride circulaire</button>
    </div>
    <div class="seg" id="lightSeg">
      <button type="button" data-light="white" class="active-white">Lumière blanche</button>
      <button type="button" data-light="uv">Lampe UV</button>
    </div>
  </div>

  <ol class="rail" id="rail"></ol>

  <div class="prompt-wrap">
    <h1 class="prompt-title" id="promptTitle">Quelle est l'étape suivante ?</h1>
    <p class="prompt-sub" id="promptSub">Sélectionnez la première opération à réaliser sur la pièce</p>
  </div>

  <div class="stage-box" id="stageBox">
    <svg viewBox="0 0 800 370" id="stageSvg" aria-label="Pièce mécanique"></svg>
    <canvas id="fxCanvas" width="800" height="370"></canvas>
  </div>

  <section class="deck" id="deck"></section>

  <div class="modal-backdrop" id="victoryModal">
    <div class="modal">
      <p id="vPart" style="color:#fbbf24;font-size:0.75rem;font-weight:700;letter-spacing:0.08em;margin-bottom:6px;"></p>
      <h2 id="vTitle" style="font-size:1.55rem;margin-bottom:6px;"></h2>
      <p id="vDetail" style="color:#94a3b8;font-size:0.88rem;"></p>
      <div class="stats">
        <div class="stat"><div class="stat-val" id="statAcc">100%</div><div class="stat-lbl">Précision</div></div>
        <div class="stat"><div class="stat-val" id="statErr">0</div><div class="stat-lbl">Erreurs</div></div>
        <div class="stat"><div class="stat-val" id="statTime">0s</div><div class="stat-lbl">Durée</div></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;">
        <button class="btn-primary" id="nextPartBtn" type="button">Pièce suivante</button>
        <button class="btn-icon" id="playAgainBtn" type="button">Rejouer</button>
      </div>
    </div>
  </div>

  <script>
    const PARTS = {
      plate: { id: 'plate', name: 'Plaque usinée', defect: 'Fissure de fatigue', detail: 'Ligne continue débouchante · 14,2 mm', cx: 408, cy: 168 },
      cylinder: { id: 'cylinder', name: 'Arbre cylindrique', defect: 'Porosités en grappe', detail: '6 cavités alignées · Ø 0,6–1,4 mm', cx: 493, cy: 178 },
      flange: { id: 'flange', name: 'Bride circulaire', defect: 'Crique radiale', detail: 'Amorçage depuis l’alésage · 9,8 mm', cx: 488, cy: 152 }
    };
    const STEPS = [
      { id: 'cleaning', order: 1, title: 'Nettoyage préalable', rail: 'Nettoyage', sub: 'Dégraissage de surface', msg: 'Surface dégraissée, propre et sèche' },
      { id: 'penetrant', order: 2, title: 'Pénétration', rail: 'Pénétrant', sub: 'Application du pénétrant', msg: 'Infiltration capillaire dans le défaut' },
      { id: 'excess', order: 3, title: "Élimination de l'excès", rail: 'Excès', sub: 'Rinçage de surface', msg: 'Essuyage contrôlé sans vider le défaut' },
      { id: 'developer', order: 4, title: 'Révélation', rail: 'Révélateur', sub: 'Révélateur · Effet buvard', msg: 'Remontée capillaire du défaut' },
      { id: 'inspection', order: 5, title: 'Inspection / Lecture', rail: 'Lecture', sub: 'Visualisation du défaut', msg: 'Défaut localisé et mesuré !' }
    ];

    let partId = 'plate', lightMode = 'white', stepIdx = 0, mistakes = 0, attempts = 0, startTime = Date.now(), muted = false, deck = [], handNonce = 0;
    const particles = [];
    const canvas = document.getElementById('fxCanvas');
    const ctx = canvas.getContext('2d');

    function shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      if (a.every((x, i) => x.order === i + 1)) [a[0], a[4]] = [a[4], a[0]];
      return a;
    }

    function beep(freq, dur, type = 'sine') {
      if (muted) return;
      try {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!window._ac) window._ac = new C();
        const ac = window._ac;
        if (ac.state === 'suspended') ac.resume();
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(0.06, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
        o.connect(g); g.connect(ac.destination);
        o.start(); o.stop(ac.currentTime + dur);
      } catch {}
    }

    function burst(color, count, rectMode = false) {
      const pt = PARTS[partId];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 4.8;
        particles.push({
          x: rectMode ? pt.cx : 400 + (Math.random() - 0.5) * 260,
          y: rectMode ? pt.cy : 165 + (Math.random() - 0.5) * 60,
          vx: rectMode ? Math.cos(ang) * spd : (Math.random() - 0.5) * 3,
          vy: rectMode ? Math.sin(ang) * spd - 2 : (Math.random() - 0.3) * 3,
          r: rectMode ? 5 : 2.5 + Math.random() * 2.5,
          a: 1,
          c: Array.isArray(color) ? color[i % color.length] : color,
          rect: rectMode
        });
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.a -= 0.015;
        if (p.a <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        if (p.rect) ctx.fillRect(p.x, p.y, p.r, p.r * 0.7);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    function renderSvg() {
      const isUv = lightMode === 'uv';
      const box = document.getElementById('stageBox');
      box.className = 'stage-box' + (isUv ? ' uv' : '');
      const svg = document.getElementById('stageSvg');
      const pt = PARTS[partId];
      const dye = isUv ? '#a3e635' : (stepIdx >= 4 ? '#be123c' : '#f43f5e');
      const pool = isUv ? '#84cc16' : '#e11d48';
      const devFill = isUv ? '#17102b' : '#f1f5f9';

      let partShape = '';
      let clipShape = '';
      let defectMarkup = '';

      if (partId === 'plate') {
        clipShape = '<polygon points="150,76 650,76 692,262 108,262"/>';
        partShape = '<polygon points="108,262 692,262 686,298 114,298" fill="#1e293b" stroke="#475569"/><polygon points="150,76 650,76 692,262 108,262" fill="url(#mTop)" stroke="#94a3b8"/>';
        defectMarkup = '<path d="M348,186 L374,173 L392,178 L421,161 L443,167 L468,152 M392,178 L404,191" fill="none" stroke="' + dye + '" stroke-width="4" stroke-linecap="round"/>';
      } else if (partId === 'cylinder') {
        clipShape = '<path d="M135,134 L295,134 L310,114 L490,114 L505,134 L665,134 A22,50 0 0,1 665,234 L505,234 L490,254 L310,254 L295,234 L135,234 A22,50 0 0,1 135,134 Z"/>';
        partShape = '<path d="M135,134 L300,134 L300,234 L135,234 A22,50 0 0,1 135,134 Z" fill="url(#cylGrad)" stroke="#64748b"/><path d="M500,134 L665,134 A22,50 0 0,1 665,234 L500,234 Z" fill="url(#cylGrad)" stroke="#64748b"/><rect x="312" y="114" width="176" height="140" fill="url(#cylGrad)" stroke="#94a3b8"/><ellipse cx="665" cy="184" rx="22" ry="50" fill="#334155" stroke="#94a3b8"/>';
        defectMarkup = [[486,152,3.4],[494,165,4.1],[499,179,3.2],[484,186,3.8],[503,194,3],[491,205,3.6]].map(c => '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+dye+'"/>').join('');
      } else {
        clipShape = '<ellipse cx="400" cy="176" rx="228" ry="104"/>';
        partShape = '<path d="M172,176 L172,208 A228,104 0 0,0 628,208 L628,176 Z" fill="#1e293b" stroke="#475569"/><ellipse cx="400" cy="176" rx="228" ry="104" fill="url(#mTop)" stroke="#cbd5e1"/><ellipse cx="400" cy="176" rx="70" ry="34" fill="#334155"/><ellipse cx="400" cy="184" rx="58" ry="26" fill="#090d12"/>';
        defectMarkup = '<path d="M454,162 L478,151 L497,155 L522,139" fill="none" stroke="' + dye + '" stroke-width="4" stroke-linecap="round"/>';
      }

      const oilLayer = stepIdx === 0 ? '<g filter="url(#oilBlur)"><path d="M235,148 C275,112 365,128 415,152 C465,176 540,132 578,168 C595,184 550,224 472,216 C405,210 340,235 282,202 Z" fill="#1c1917" opacity="0.72"/></g>' : '';
      const filmLayer = stepIdx === 2 ? '<ellipse cx="400" cy="176" rx="220" ry="90" fill="'+pool+'" opacity="0.72"/>' : '';
      const devLayer = stepIdx >= 4 ? '<rect x="80" y="55" width="640" height="260" fill="'+devFill+'" opacity="0.94"/>' : '';
      const defectLayer = stepIdx >= 2 ? defectMarkup : '';
      const inspectLayer = stepIdx >= 5 ? '<g transform="translate('+pt.cx+','+pt.cy+')"><rect x="-62" y="-32" width="124" height="64" rx="8" fill="none" stroke="'+(isUv?'#a3e635':'#e11d48')+'" stroke-width="2"/><rect x="-105" y="-76" width="210" height="30" rx="6" fill="#090d12" stroke="'+(isUv?'#c084fc':'#fbbf24')+'"/><text x="0" y="-57" text-anchor="middle" fill="'+(isUv?'#e9d5ff':'#fef08a')+'" font-size="11" font-weight="700" font-family="monospace">DÉFAUT : '+pt.defect.toUpperCase()+'</text></g>' : '';

      let handLayer = '';
      if (handNonce > 0 && stepIdx >= 1) {
        const isSpray = stepIdx === 2 || stepIdx === 4;
        const cls = isSpray ? 'hand-spray' : 'hand-wipe';
        const tool = isSpray
          ? '<rect x="382" y="58" width="34" height="66" rx="6" fill="'+(stepIdx===2?'#9f1239':'#e2e8f0')+'" stroke="#94a3b8"/>'
          : '<path d="M342,162 C360,150 420,150 442,162 C448,175 438,195 415,198 C380,202 350,198 338,186 Z" fill="#e0f2fe" stroke="#38bdf8"/>';
        handLayer = '<g class="'+cls+'">' + tool + '<path d="M362,150 C368,132 390,126 412,130 C428,134 436,148 426,162 C414,174 378,172 362,150 Z" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.2"/></g>';
      }

      svg.innerHTML = '<defs>' +
        '<linearGradient id="mTop" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#64748b"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>' +
        '<linearGradient id="cylGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#334155"/><stop offset="35%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>' +
        '<clipPath id="pClip">' + clipShape + '</clipPath>' +
        '<filter id="oilBlur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>' +
        '</defs>' +
        '<ellipse cx="400" cy="312" rx="280" ry="24" fill="#020617" opacity="0.72"/>' +
        partShape +
        '<g clip-path="url(#pClip)">' + oilLayer + filmLayer + devLayer + defectLayer + '</g>' +
        inspectLayer + handLayer;
    }

    function render() {
      document.querySelectorAll('#partSeg button').forEach(b => {
        b.className = b.dataset.part === partId ? 'active' : '';
      });
      document.querySelectorAll('#lightSeg button').forEach(b => {
        b.className = b.dataset.light === lightMode ? (lightMode === 'uv' ? 'active-uv' : 'active-white') : '';
      });

      const rail = document.getElementById('rail');
      rail.innerHTML = STEPS.map((s, i) => {
        const cls = i < stepIdx ? 'done' : i === stepIdx ? 'active' : '';
        const label = i < stepIdx ? s.rail : 'Étape ' + s.order;
        return '<li class="rail-step ' + cls + '"><span class="rail-num">' + (i < stepIdx ? '✓' : s.order) + '</span><span>' + label + '</span></li>';
      }).join('');

      const deckEl = document.getElementById('deck');
      deckEl.innerHTML = '';
      deck.forEach((s) => {
        const done = STEPS.slice(0, stepIdx).some(x => x.id === s.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'card' + (done ? ' done' : '');
        btn.disabled = done || stepIdx >= 5;
        btn.innerHTML = '<div class="card-title">' + s.title + '</div><div class="card-sub">' + s.sub + '</div>';
        btn.onclick = () => choose(s.id, btn);
        deckEl.appendChild(btn);
      });
      renderSvg();
    }

    function choose(id, btn) {
      if (stepIdx >= 5) return;
      const expected = STEPS[stepIdx];
      attempts++;
      const sub = document.getElementById('promptSub');
      if (id !== expected.id) {
        mistakes++;
        beep(175, 0.16, 'sawtooth');
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        sub.textContent = 'Oups, pas tout de suite !';
        sub.className = 'prompt-sub error';
        return;
      }
      beep(520 + stepIdx * 90, 0.2, 'sine');
      sub.textContent = expected.msg;
      sub.className = 'prompt-sub ok';
      handNonce++;
      if (stepIdx === 0) burst('#7dd3fc', 45);
      if (stepIdx === 1) burst(lightMode === 'uv' ? '#bef264' : '#f43f5e', 60);
      if (stepIdx === 2) burst('#5eead4', 45);
      if (stepIdx === 3) burst('#f8fafc', 65);
      if (stepIdx === 4) burst(['#10b981', '#fbbf24', '#38bdf8', '#f43f5e'], 90, true);
      stepIdx++;
      render();
      if (stepIdx === 5) {
        const pt = PARTS[partId];
        setTimeout(() => {
          document.getElementById('vPart').textContent = 'DÉFAUT DÉTECTÉ · ' + pt.name.toUpperCase();
          document.getElementById('vTitle').textContent = pt.defect;
          document.getElementById('vDetail').textContent = pt.detail;
          document.getElementById('statAcc').textContent = Math.round(((attempts - mistakes) / attempts) * 100) + '%';
          document.getElementById('statErr').textContent = mistakes;
          document.getElementById('statTime').textContent = Math.max(1, Math.round((Date.now() - startTime) / 1000)) + 's';
          document.getElementById('victoryModal').classList.add('open');
        }, 1700);
      }
    }

    function reset(newPart) {
      if (newPart) partId = newPart;
      stepIdx = 0; mistakes = 0; attempts = 0; startTime = Date.now(); handNonce = 0;
      deck = shuffle(STEPS);
      document.getElementById('victoryModal').classList.remove('open');
      const sub = document.getElementById('promptSub');
      sub.textContent = 'Sélectionnez la première opération à réaliser sur la pièce';
      sub.className = 'prompt-sub';
      render();
    }

    document.querySelectorAll('#partSeg button').forEach(b => b.onclick = () => reset(b.dataset.part));
    document.querySelectorAll('#lightSeg button').forEach(b => b.onclick = () => { lightMode = b.dataset.light; render(); });
    document.getElementById('muteBtn').onclick = (e) => { muted = !muted; e.target.textContent = muted ? 'Son : Coupé' : 'Son : Activé'; };
    document.getElementById('resetBtn').onclick = () => reset();
    document.getElementById('playAgainBtn').onclick = () => reset();
    document.getElementById('nextPartBtn').onclick = () => {
      const order = ['plate', 'cylinder', 'flange'];
      reset(order[(order.indexOf(partId) + 1) % order.length]);
    };
    reset();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtmlFile() {
  const html = buildStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ressuage-cnd-presentation.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
