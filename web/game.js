(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnMute = document.getElementById('btnMute');
  const btnPadInfo = document.getElementById('btnPadInfo');

  // --- Ligne Claire / Onigiri-Tal Palette ---
  const C = {
    bg: '#1F2226',
    panel: '#2A2F35',
    panelDark: '#23272C',
    ink: '#15171A',
    lineSubtle: '#32383F',
    beige: '#EDE2CC',
    beigeShadow: '#CFC1A5',
    beigeMuted: '#C9BFA9',
    paperLight: '#F5EFE2',
    dustyBlue: '#5B7E91',
    dustyBlueLight: '#7FA0B2',
    terracotta: '#B85A4A',
    ochre: '#C9A45C',
    highlightGold: '#E3C88C',
    sage: '#6E8C73',
    nori: '#23272B',
    wood: '#D6C29D'
  };

  const DISHES = [
    { id: 0, name: 'Ramen', bg: '#B85A4A', shadow: '#8F4235', border: '#D89384', accent: '#EDE2CC' },
    { id: 1, name: 'Maki', bg: '#5B7E91', shadow: '#426070', border: '#8EB0C2', accent: '#D47A5E' },
    { id: 2, name: 'Gyoza', bg: '#C9A45C', shadow: '#9C7C3F', border: '#E3C88C', accent: '#6E4F32' },
    { id: 3, name: 'Matcha', bg: '#6E8C73', shadow: '#516B55', border: '#9FB8A2', accent: '#DDE3CE' },
    { id: 4, name: 'Onigiri', bg: '#7A6680', shadow: '#5B4A60', border: '#A693AC', accent: '#F0E8D8' }
  ];

  const CHARACTERS = [
    { id: 'jannik', name: 'Bento-Packesel', src: 'assets/char_jannik.jpg', accent: '#B85A4A' },
    { id: 'lanvy', name: 'Snack-Schmugglerin', src: 'assets/char_lanvy.jpg', accent: '#C9A45C' },
    { id: 'mi', name: 'Onigiri-Flitzerin', src: 'assets/char_mi.jpg', accent: '#C98A86' },
    { id: 'tram', name: 'Lauch-Druidin', src: 'assets/char_tram.jpg', accent: '#5B7E91' },
    { id: 'vi', name: 'Kellen-Kapitän', src: 'assets/char_vi.jpg', accent: '#6E8C73' },
    { id: 'viet', name: 'Soßen-Meister', src: 'assets/char_viet.jpg', accent: '#7A6680' },
    { id: 'chi', name: 'Tee-Botin', src: 'assets/char_chi.jpg', accent: '#4E8A84' },
    { id: 'don', name: 'Bento-Tischler', src: 'assets/char_don.jpg', accent: '#B57644' },
    { id: 'hung', name: 'Maki-Angler', src: 'assets/char_hung.jpg', accent: '#4D7EA8' }
  ];

  const CHARACTER_QUIPS = {
    jannik: {
      trio: ['Passt noch rein!', 'Sauber gestapelt!', 'Bento-Logistik!'],
      error: ['Ich trag hier alles allein!', 'Ups, falscher Sack!'],
      sabotage: ['Nicht in meinen Rucksack!', 'Wer war das?!'],
      deadlock: ['Rucksack voll. Nix geht mehr.'],
      win: ['Alles geliefert!']
    },
    lanvy: {
      trio: ['Meins! Weggesnackt!', 'Heimlich & schnell!', 'Gratis-Snack!'],
      error: ['Das war Ablenkung!', 'Erwischt! Mist!'],
      sabotage: ['Hey, MEINE Snacks!', 'Unfairer Zoll!'],
      deadlock: ['Keine Snacks mehr übrig...'],
      win: ['Beute gesichert!']
    },
    mi: {
      trio: ['Zack! Flitz-Trio!', 'Zu schnell für euch!', 'Bäm, Onigiri!'],
      error: ['Zu schnell geklickt!', 'Autsch, verbremst!'],
      sabotage: ['Achtung, Kurve!', 'Bremst mich nicht!'],
      deadlock: ['Vollgas in die Wand!'],
      win: ['Erster am Buffet!']
    },
    tram: {
      trio: ['Mehr Lauch = mehr Kraft!', 'Kräuter-Combo!', 'Natur pur!'],
      error: ['Zu wenig Lauch!', 'Mein Lauch-Orakel irrt!'],
      sabotage: ['Verflucht mein Lauch!', 'Pfoten weg vom Kraut!'],
      deadlock: ['Der Lauch schweigt.'],
      win: ['Heilige Lauch-Power!']
    },
    vi: {
      trio: ['Volle Kelle!', 'Ahoi, Trio!', 'Kurs auf Sieg!'],
      error: ['Kelle verrutscht!', 'Mann über Bord!'],
      sabotage: ['Meuterei an Bord!', 'Welle von steuerbord!'],
      deadlock: ['Auf Grund gelaufen!'],
      win: ['Käpt’n auf Kurs!']
    },
    viet: {
      trio: ['Geheimrezept!', 'Perfekt gewürzt!', 'Umami-Boom!'],
      error: ['Da fehlt Maggi!', 'Versalzen!'],
      sabotage: ['Hey, meine Soße!', 'Wer hat umgerührt?!'],
      deadlock: ['Soße leer.'],
      win: ['Sterne-Küche!']
    },
    chi: {
      trio: ['Frisch aufgebrüht!', 'Perlen-Treffer!', 'Tea-Time!'],
      error: ['Tee verschüttet!', 'Zu heiß! Autsch!'],
      sabotage: ['Eiskalt abserviert!', 'Nicht mein Matcha!'],
      deadlock: ['Beutel alle.'],
      win: ['Servierfertig!']
    },
    don: {
      trio: ['Passt auf den Millimeter!', 'Sauber gezimmert!', 'Bento sitzt!'],
      error: ['Versägt!', 'Schief genagelt!'],
      sabotage: ['Mein Meisterstück!', 'Vorsicht, Lack!'],
      deadlock: ['Brett vor dem Kopf.'],
      win: ['Handwerk gewinnt!']
    },
    hung: {
      trio: ['Dickes Maki im Netz!', 'Petri Heil!', 'Angebissen!'],
      error: ['Abriss! Mist!', 'Nur ein Schuh...'],
      sabotage: ['Wer schüttelt am Boot?!', 'Leine verheddert!'],
      deadlock: ['Heute beißt nichts.'],
      win: ['Fang des Tages!']
    }
  };

  const PLAYER_COLORS = ['#C96F53', '#6A92A8', '#7DA081', '#9B80A4'];
  const MODES = [
    {
      id: 'RACE',
      title: 'RENNEN',
      subtitle: 'Gleiches Board · Wer räumt zuerst ab?',
      description: 'Alle bekommen exakt dasselbe Board. Wer sein Brett als Erstes komplett leer räumt, gewinnt die Runde!',
      minPlayers: 1
    },
    {
      id: 'BATTLE',
      title: 'KAMPF',
      subtitle: 'Endlos-Battle · Schicke Straf-Reihen!',
      description: 'Von oben rücken ständig neue Reihen nach. Jedes Trio schickt den anderen Straf-Reihen – wer die rote Linie reißt, fliegt raus!',
      minPlayers: 2
    },
    {
      id: 'CHAOS',
      title: 'CHAOS',
      subtitle: 'Sabotage-Booster · Ärgere die anderen!',
      description: 'Räume dein Board vor den anderen ab! Trios laden deinen Sabotage-Booster auf – mit X/Q/E ärgerst du die Führenden.',
      minPlayers: 2
    },
    {
      id: 'ORDER',
      title: 'KÜCHEN-BESTELLUNG',
      subtitle: 'Order Rush · Kassiere die Bons!',
      description: 'Oben leuchten 2 Gäste-Bestellungen. Nur passende Trios bringen Bon-Punkte! Andere Trios helfen beim Freigraben. Ziel: 5 Bons zuerst.',
      minPlayers: 1
    },
    {
      id: 'SWAP',
      title: 'SCHICHTWECHSEL',
      subtitle: 'Board-Tausch · Alle 12 s wandern die Bretter!',
      description: 'Alle 12 Sekunden rotieren alle Boards einen Platz nach rechts – inklusive angefangener Trios! Wer ein Brett komplett leert, gewinnt.',
      minPlayers: 2
    },
    {
      id: 'COOP',
      title: 'BENTO-TEAM',
      subtitle: 'Ein-Brett-Koop · Gemeinsam abräumen!',
      description: 'Alle spielen gleichzeitig auf EINEM großen Board und bauen zusammen Trios! Ein Fehler stoppt kurz alle. Ziel: Brett gemeinsam leeren!',
      minPlayers: 2
    },
    {
      id: 'ELIM',
      title: 'HEISSE PFANNE',
      subtitle: 'Blitz-Runde · Die wenigsten Trios fliegen!',
      description: 'Kurze Wellen (15 s)! Am Ende jeder Welle fliegt raus, wer die wenigsten Trios geschafft hat. Wer als Letztes übrig bleibt, gewinnt!',
      minPlayers: 2
    },
    {
      id: 'SOLO',
      title: 'SOLO-PUZZLE',
      subtitle: 'Ohne Zeitdruck · Steigende Level',
      description: 'Entspanntes Knobeln allein durch immer kniffligere Level. Bei Sackgasse kannst du dein Board jederzeit mit Y / R neu starten.',
      minPlayers: 1
    }
  ];

  const SABOTAGE_BOOSTERS = [
    { id: 'SAKE_SPIN', label: 'SAKE', color: '#9C27B0', duration: 5.5 },
    { id: 'SOY_SPLASH', label: 'SOJA', color: '#5D4037', duration: 6.0 },
    { id: 'COLUMN_SHAKER', label: 'MIXER', color: '#00897B', duration: 0 },
    { id: 'TRIO_THIEF', label: 'KLAU', color: '#EF6C00', duration: 0 },
    { id: 'ICE_COLUMN', label: 'EIS', color: '#0288D1', duration: 4.5 },
    { id: 'LUCKY_CAT', label: 'KATZE', color: '#E91E63', duration: 0 },
    { id: 'MIRROR_FLIP', label: 'SPIEGEL', color: '#3F51B5', duration: 5.0 },
    { id: 'MYSTERY_LID', label: 'DECKEL', color: '#607D8B', duration: 3.0 },
    { id: 'BOBA_SPLASH', label: 'BOBA', color: '#6D4C41', duration: 6.0 },
    { id: 'SLIPPERY_CHOPSTICKS', label: 'GLITSCH', color: '#00ACC1', duration: 6.0 }
  ];

  const COLUMNS = 5;
  const DANGER_ROWS = 10;
  const STUN_DURATION = 0.8;
  const SHAKE_DURATION = 0.42;
  const ANALOG_DEADZONE = 0.5;
  const REPEAT_INITIAL_MS = 230;
  const REPEAT_INTERVAL_MS = 125;

  // --- Load Images ---
  const bgImg = new Image();
  bgImg.src = 'assets/bg_theme.jpg';
  const charImgs = {};
  CHARACTERS.forEach(ch => {
    const im = new Image();
    im.src = ch.src;
    charImgs[ch.id] = im;
  });

  // --- Procedural Web Audio Sound Engine (Pentatonic) ---
  let muted = false;
  let audioCtx = null;
  function unlockAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }
  function playTone(freq, dur, type = 'triangle', vol = 0.11, delay = 0) {
    const ac = unlockAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  function playSlide(fStart, fEnd, dur, type = 'sine', vol = 0.1, delay = 0) {
    const ac = unlockAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  const sfx = {
    move: () => playTone(760, 0.045, 'triangle', 0.045),
    ui: () => playTone(587.33, 0.06, 'triangle', 0.07),
    join: () => { playTone(587.33, 0.09, 'triangle', 0.1, 0); playTone(880, 0.14, 'triangle', 0.1, 0.07); },
    chain: (step) => playTone(step <= 1 ? 587.33 : 739.99, 0.16, 'triangle', 0.12),
    trio: (combo = 1) => {
      const boost = 1 + Math.min(combo - 1, 5) * 0.08;
      [587.33, 739.99, 880, 1174.66].forEach((f, i) => playTone(f * boost, 0.36, 'triangle', 0.09, i * 0.032));
    },
    error: () => { playTone(110, 0.48, 'sawtooth', 0.09); playTone(164, 0.44, 'sine', 0.08); },
    penalty: () => playTone(92.5, 0.24, 'triangle', 0.13),
    cat: () => { playSlide(620, 980, 0.14, 'triangle', 0.1, 0); playSlide(980, 540, 0.2, 'triangle', 0.09, 0.14); },
    boing: () => { playSlide(210, 540, 0.11, 'sine', 0.12, 0); playSlide(540, 260, 0.16, 'sine', 0.09, 0.11); },
    pop: () => playSlide(320, 740, 0.07, 'sine', 0.07, 0),
    countdown: (go) => go
      ? [440, 587.33, 880].forEach((f, i) => playTone(f, 0.28, 'triangle', 0.1, i * 0.025))
      : playTone(220, 0.14, 'triangle', 0.09),
    eliminated: () => [329.63, 246.94, 164.81].forEach((f, i) => playTone(f, 0.16, 'sawtooth', 0.08, i * 0.11)),
    victory: () => [587.33, 659.25, 739.99, 880, 1174.66].forEach((f, i) => playTone(f, 0.25, 'triangle', 0.11, i * 0.09))
  };

  // --- Board Generator (Reverse Generation = 100% Solvable) ---
  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function generateSolvableBoard(seed, trioCount = 8, maxColHeight = 7, variety = 5, numCols = COLUMNS) {
    const rand = makeRng(seed);
    const cols = Array.from({ length: numCols }, () => []);
    let lastDish = -1;
    for (let t = 0; t < trioCount; t++) {
      let dish = Math.floor(rand() * variety);
      if (variety > 1 && dish === lastDish && rand() < 0.7) {
        dish = (dish + 1 + Math.floor(rand() * (variety - 1))) % variety;
      }
      lastDish = dish;
      const spread = rand() < 0.72;
      const avail = [];
      for (let c = 0; c < numCols; c++) if (cols[c].length < maxColHeight) avail.push(c);
      for (let i = avail.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [avail[i], avail[j]] = [avail[j], avail[i]];
      }
      for (let k = 0; k < 3; k++) {
        let col;
        if (spread && k < avail.length) {
          col = avail[k];
        } else {
          const minH = Math.min(...cols.map(a => a.length));
          const shortCols = [];
          for (let c = 0; c < numCols; c++) if (cols[c].length === minH) shortCols.push(c);
          col = shortCols[Math.floor(rand() * shortCols.length)];
        }
        cols[col].push(dish);
      }
    }
    return cols;
  }

  function isDeadlocked(board) {
    const numCols = board.cols.length;
    const total = board.cols.reduce((s, c) => s + c.length, 0) + board.held.length;
    if (total === 0) return false;
    if (board.held.length > 0) {
      const target = board.held[0].dish;
      const needed = 3 - board.held.length;
      let onBoard = 0;
      for (const col of board.cols) for (const d of col) if (d === target) onBoard++;
      if (onBoard < needed) return true;
    }
    const sim = board.cols.map(c => c.slice());
    const sortedHeld = board.held.slice().sort((a, b) => a.col - b.col || a.row - b.row);
    for (const h of sortedHeld) {
      sim[h.col].splice(Math.min(h.row, sim[h.col].length), 0, h.dish);
    }
    const exposed = {};
    for (const col of sim) {
      if (col.length) {
        const d = col[col.length - 1];
        exposed[d] = (exposed[d] || 0) + 1;
      }
    }
    if (Object.values(exposed).some(v => v >= 3)) return false;
    // Also check immediate stackable trios
    for (let d = 0; d < DISHES.length; d++) {
      let avail = 0;
      for (let c = 0; c < numCols; c++) {
        const cl = sim[c];
        for (let r = cl.length - 1; r >= 0; r--) {
          if (cl[r] === d) avail++;
          else break;
        }
      }
      if (avail >= 3) return false;
    }
    return true;
  }

  function countDishes(cols, held = []) {
    const counts = new Array(DISHES.length).fill(0);
    for (let c = 0; c < cols.length; c++) {
      const col = cols[c];
      for (let r = 0; r < col.length; r++) counts[col[r]]++;
    }
    for (let i = 0; i < held.length; i++) counts[held[i].dish]++;
    return counts;
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateSolvableBattleRow(cols, held = []) {
    const counts = countDishes(cols, held);
    const exposed = new Array(DISHES.length).fill(0);
    for (let c = 0; c < COLUMNS; c++) {
      if (cols[c].length) exposed[cols[c][cols[c].length - 1]]++;
    }
    if (held.length > 0) exposed[held[0].dish] += held.length;

    const needed = [];
    for (let d = 0; d < DISHES.length; d++) {
      const rem = counts[d] % 3;
      if (rem !== 0) needed.push({ dish: d, miss: 3 - rem, exp: exposed[d] });
    }
    // Complete dishes that are already exposed/held first
    needed.sort((a, b) => b.exp - a.exp || a.miss - b.miss);

    const tiles = [];
    for (const item of needed) {
      for (let k = 0; k < item.miss && tiles.length < COLUMNS; k++) {
        tiles.push(item.dish);
      }
      if (tiles.length >= COLUMNS) break;
    }

    // Fill remaining slots with complete trios where possible
    while (tiles.length < COLUMNS) {
      const rem = COLUMNS - tiles.length;
      const dish = Math.floor(Math.random() * DISHES.length);
      const take = rem >= 3 ? 3 : rem;
      for (let k = 0; k < take; k++) tiles.push(dish);
    }

    // Assign tiles to columns: empty columns prefer matching exposed/held dishes
    // so new tiles arriving into empty lanes immediately enable valid trios.
    const row = new Array(COLUMNS).fill(-1);
    const emptyCols = [];
    const filledCols = [];
    for (let c = 0; c < COLUMNS; c++) {
      if (cols[c].length === 0) emptyCols.push(c);
      else filledCols.push(c);
    }
    shuffleArray(emptyCols);
    shuffleArray(filledCols);

    const pool = tiles.slice();
    // Score pool items for empty columns: prioritize held dish, then exposed count, then copies in pool
    const poolCount = {};
    for (const d of pool) poolCount[d] = (poolCount[d] || 0) + 1;
    const heldDish = held.length ? held[0].dish : -1;
    pool.sort((a, b) => {
      const sa = (a === heldDish ? 100 : 0) + exposed[a] * 10 + (poolCount[a] || 0);
      const sb = (b === heldDish ? 100 : 0) + exposed[b] * 10 + (poolCount[b] || 0);
      return sb - sa;
    });

    for (const c of emptyCols) {
      row[c] = pool.shift();
    }
    shuffleArray(pool);
    for (const c of filledCols) {
      row[c] = pool.shift();
    }
    return row;
  }

  function repairBattleDeadlock(board) {
    if (!board || board.eliminated) return;
    const total = board.cols.reduce((s, c) => s + c.length, 0) + board.held.length;
    if (total < 3 || !isDeadlocked(board)) return;

    const held = board.held;
    const cols = board.cols;
    const counts = countDishes(cols, held);

    // Choose target dish: held dish if player is mid-grab, else most frequent bottom-exposed dish
    let target = -1;
    let needed = 3;
    if (held.length > 0) {
      target = held[0].dish;
      needed = 3 - held.length;
    } else {
      const exposed = new Array(DISHES.length).fill(0);
      for (let c = 0; c < COLUMNS; c++) {
        if (cols[c].length) exposed[cols[c][cols[c].length - 1]]++;
      }
      let bestScore = -1;
      for (let d = 0; d < DISHES.length; d++) {
        if (exposed[d] === 0) continue;
        const score = exposed[d] * 100 + counts[d];
        if (score > bestScore) { bestScore = score; target = d; }
      }
      if (target < 0) target = 0;
    }

    // Count how many target tiles are currently at the bottom of columns
    let haveBottom = 0;
    for (let c = 0; c < COLUMNS; c++) {
      if (cols[c].length && cols[c][cols[c].length - 1] === target) haveBottom++;
    }

    const candidates = [];
    for (let c = 0; c < COLUMNS; c++) {
      if (cols[c].length && cols[c][cols[c].length - 1] !== target) candidates.push(c);
    }

    // First try swapping deeper target tiles down to exposed bottom positions (preserves counts!)
    while (haveBottom < needed && candidates.length > 0) {
      let swapped = false;
      for (let i = 0; i < candidates.length; i++) {
        const destCol = candidates[i];
        const destIdx = cols[destCol].length - 1;
        // Find a target tile hidden deeper in any column (not already at bottom)
        let srcCol = -1, srcIdx = -1;
        for (let c = 0; c < COLUMNS; c++) {
          const cl = cols[c];
          for (let r = cl.length - 2; r >= 0; r--) {
            if (cl[r] === target) { srcCol = c; srcIdx = r; break; }
          }
          if (srcCol >= 0) break;
        }
        if (srcCol >= 0) {
          const tmp = cols[destCol][destIdx];
          cols[destCol][destIdx] = cols[srcCol][srcIdx];
          cols[srcCol][srcIdx] = tmp;
          candidates.splice(i, 1);
          haveBottom++;
          swapped = true;
          break;
        }
      }
      if (!swapped) break;
    }

    // If still short (e.g. fewer than 3 copies of target exist on the whole board),
    // convert the most excess non-target bottom tile so counts stay solvable.
    while (haveBottom < needed && candidates.length > 0) {
      candidates.sort((a, b) => {
        const da = cols[a][cols[a].length - 1];
        const db = cols[b][cols[b].length - 1];
        const ma = counts[da] % 3 !== 0 ? 1 : 0;
        const mb = counts[db] % 3 !== 0 ? 1 : 0;
        if (ma !== mb) return mb - ma;
        return counts[db] - counts[da];
      });
      const col = candidates.shift();
      const idx = cols[col].length - 1;
      const oldDish = cols[col][idx];
      cols[col][idx] = target;
      counts[oldDish]--;
      counts[target]++;
      haveBottom++;
    }

    // Fallback when fewer than `needed` non-empty columns exist (1-2 tall stacks left):
    // swap or convert tiles right above the bottom `target` run so a stackable trio is formed.
    if (haveBottom < needed && isDeadlocked(board)) {
      let avail = 0;
      for (let c = 0; c < COLUMNS; c++) {
        const cl = cols[c];
        for (let r = cl.length - 1; r >= 0 && cl[r] === target; r--) avail++;
      }

      // First try swapping deeper `target` tiles into the immediate next slot above a bottom run
      while (avail < needed) {
        let dest = null;
        for (let c = 0; c < COLUMNS; c++) {
          const cl = cols[c];
          let r = cl.length - 1;
          while (r >= 0 && cl[r] === target) r--;
          if (r >= 0 && (!dest || cl.length > cols[dest.c].length)) dest = { c, r };
        }
        if (!dest) break;
        // Look for a deeper target tile that isn't already counted in `avail`
        let src = null;
        for (let c = 0; c < COLUMNS; c++) {
          const cl = cols[c];
          let r = cl.length - 1;
          while (r >= 0 && cl[r] === target) r--;
          for (let k = r - 1; k >= 0; k--) {
            if (cl[k] === target) { src = { c, r: k }; break; }
          }
          if (src) break;
        }
        if (src) {
          const tmp = cols[dest.c][dest.r];
          cols[dest.c][dest.r] = cols[src.c][src.r];
          cols[src.c][src.r] = tmp;
        } else {
          const oldDish = cols[dest.c][dest.r];
          cols[dest.c][dest.r] = target;
          counts[oldDish]--;
          counts[target]++;
        }
        avail = 0;
        for (let c = 0; c < COLUMNS; c++) {
          const cl = cols[c];
          for (let r = cl.length - 1; r >= 0 && cl[r] === target; r--) avail++;
        }
      }
    }
  }

  // --- Game State ---
  let phase = 'TITLE'; // TITLE, LOBBY, COUNTDOWN, PLAYING, PAUSED, ROUND_OVER, MATCH_OVER
  let prevPhase = 'PLAYING';
  let modeIdx = 0;
  let roundsToWin = 5;
  let roundNumber = 1;
  let soloLevel = 1;
  let currentSeed = 1;
  let currentTrioCount = 8;
  let currentMaxH = 7;
  let currentVariety = 5;
  const ROUND_OVER_DURATION = 3.0;
  const ROUND_OVER_INPUT_LOCK = 0.8;
  const COUNTDOWN_DURATION = 3.3;

  const HANDICAP_MAX_TIER = 4;
  const HANDICAPS = {
    EXTRA_TRIO: { id: 'EXTRA_TRIO' },
    LATE_START: { id: 'LATE_START' },
    LONGER_STUN: { id: 'LONGER_STUN' },
    PENALTY_HEADSTART: { id: 'PENALTY_HEADSTART' },
    STEAM_FOG: { id: 'STEAM_FOG' }
  };

  function handicapTier(streak) {
    return Math.max(1, Math.min(HANDICAP_MAX_TIER, streak || 1));
  }
  function handicapExtraTrios(streak) { return handicapTier(streak); }
  function handicapExtraRows(streak) { return handicapTier(streak); }
  function handicapLateStart(streak) { return +(1.0 + (handicapTier(streak) - 1) * 0.8).toFixed(1); }
  function handicapStun(streak) { return +(1.4 + (handicapTier(streak) - 1) * 0.6).toFixed(1); }
  function handicapPenalty(streak) { return [0.50, 0.70, 0.85, 0.95][handicapTier(streak) - 1]; }
  function handicapFogOverlay(streak) { return [0.58, 0.74, 0.86, 0.94][handicapTier(streak) - 1]; }
  function handicapFogPuffAlpha(streak) { return [0.42, 0.56, 0.68, 0.78][handicapTier(streak) - 1]; }
  function handicapFogPuffCount(streak) { return 4 + handicapTier(streak) * 2; }
  function fmtDe(val) { return val.toFixed(1).replace('.', ','); }

  function pickRandomHandicap(mode) {
    const pool = mode === 'BATTLE'
      ? [HANDICAPS.EXTRA_TRIO, HANDICAPS.LATE_START, HANDICAPS.LONGER_STUN, HANDICAPS.PENALTY_HEADSTART, HANDICAPS.STEAM_FOG]
      : [HANDICAPS.EXTRA_TRIO, HANDICAPS.LATE_START, HANDICAPS.LONGER_STUN, HANDICAPS.STEAM_FOG];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function handicapLabel(h, mode, streak = 1) {
    if (!h) return '';
    const tier = handicapTier(streak);
    if (h.id === 'EXTRA_TRIO') {
      if (mode === 'BATTLE') return tier === 1 ? '+1 REIHE' : `+${tier} REIHEN`;
      return tier === 1 ? '+1 TRIO' : `+${tier} TRIOS`;
    }
    if (h.id === 'LATE_START') return `START +${fmtDe(handicapLateStart(tier))} s`;
    if (h.id === 'LONGER_STUN') return `FEHLER ${fmtDe(handicapStun(tier))} s`;
    if (h.id === 'PENALTY_HEADSTART') return `STRAFE ${Math.round(handicapPenalty(tier) * 100)} %`;
    if (h.id === 'STEAM_FOG') return tier >= 2 ? `NEBEL ×${tier}` : 'DAMPF-NEBEL';
    return '';
  }

  function handicapShort(h, mode, streak = 1) {
    if (!h) return '';
    const tier = handicapTier(streak);
    if (h.id === 'EXTRA_TRIO') {
      if (mode === 'BATTLE') return tier === 1 ? '1 Reihe höher' : `${tier} Reihen höher`;
      return `${tier * 3} Gerichte mehr`;
    }
    if (h.id === 'LATE_START') return `${fmtDe(handicapLateStart(tier))} s später los`;
    if (h.id === 'LONGER_STUN') return 'Langer Fehler-Stun';
    if (h.id === 'PENALTY_HEADSTART') return tier >= 3 ? 'Straf-Balken fast voll' : 'Straf-Balken gefüllt';
    if (h.id === 'STEAM_FOG') {
      return ['Vernebelte Sicht', 'Dichter Dampf-Nebel', 'Sehr dichter Nebel', 'Extrem dichter Nebel'][tier - 1];
    }
    return '';
  }

  let countdownTimer = 0;
  let countdownNum = 3;
  let lastCountdownTick = 4;
  let roundOverElapsed = 0;
  let battlePushTimer = 6.2;
  let battlePushInterval = 6.2;
  // ORDER mode
  let orderTargets = [0, 1];
  const ORDER_GOAL = 5;
  let orderFlash = 0;
  // SWAP mode
  const SWAP_INTERVAL = 12.0;
  let swapTimer = SWAP_INTERVAL;
  let swapFlash = 0;
  let lastSwapTick = 4;
  // ELIM mode
  let elimWaveInterval = 15.0;
  let elimWaveTimer = 15.0;
  let elimWaveNum = 1;
  let lastElimTick = 4;
  // COOP mode
  const COOP_COLUMNS = 7;
  let coopBoard = null;
  let coopRoundWins = 0;
  let coopLastRect = null;
  let lastWinner = null;
  let pendingHandicap = null;
  let pendingHandicapSlot = null;
  let pendingHandicapStreak = 0;
  let pauseIdx = 0;
  const pauseItems = ['Fortsetzen', 'Runde neu starten', 'Zurück zur Lobby'];
  let animTime = 0;

  function emptyStats() {
    return {
      mistakes: 0,
      maxErrorStreak: 0,
      trios: 0,
      maxCombo: 0,
      boostersSent: 0,
      boostersHit: 0,
      deadlocks: 0,
      slips: 0
    };
  }

  const slots = Array.from({ length: 4 }, (_, i) => ({
    index: i,
    label: `P${i + 1}`,
    accentColor: PLAYER_COLORS[i],
    charIdx: i % CHARACTERS.length,
    kind: 'EMPTY', // EMPTY, HUMAN, BOT_EASY, BOT_MEDIUM
    deviceId: null, // e.g. 'gp-0' or 'kbd'
    deviceName: '',
    roundWins: 0,
    handicapLevel: 0,
    stats: emptyStats()
  }));

  let activeBoards = [];
  let lastBoardRects = [];
  let uiHitBoxes = [];
  let matchAwards = [];

  function triggerQuip(board, kind, duration = 2.0, force = false) {
    if (!board) return;
    if (!force && board.quipTimer > 0.35) return;
    const ch = CHARACTERS[board.slot.charIdx];
    const pool = (CHARACTER_QUIPS[ch.id] && CHARACTER_QUIPS[ch.id][kind]) || [];
    if (!pool.length) return;
    const text = pool[Math.floor(Math.random() * pool.length)];
    board.quipText = text;
    board.quipKind = kind;
    board.quipTimer = duration;
    board.quipMax = duration;
  }

  function computeMatchAwards(participants, winnerSlot) {
    const used = new Set();
    const out = [];
    const pick = (predicate, sortFn, title, detailFn) => {
      const cands = participants.filter(s => !used.has(s.index) && predicate(s));
      if (!cands.length) return;
      cands.sort(sortFn);
      const best = cands[0];
      used.add(best.index);
      out.push({ slot: best, title, detail: detailFn(best) });
    };

    // Peinliche & lustige Auszeichnungen nach echten Stats
    pick(s => s.stats.mistakes >= 2, (a, b) => b.stats.mistakes - a.stats.mistakes, 'Fehlgriff-König:in', s => `${s.stats.mistakes}× daneben`);
    pick(s => s.stats.boostersHit >= 1, (a, b) => b.stats.boostersHit - a.stats.boostersHit, 'Soja-Opfer Nr. 1', s => `${s.stats.boostersHit}× sabotiert`);
    pick(s => s.stats.slips >= 1, (a, b) => b.stats.slips - a.stats.slips, 'Wackel-Stäbchen', s => `${s.stats.slips}× geflutscht`);
    pick(s => s.stats.deadlocks >= 1, (a, b) => b.stats.deadlocks - a.stats.deadlocks, 'Sackgassen-Navi', s => `${s.stats.deadlocks}× festgefahren`);
    pick(s => s.stats.boostersSent >= 1, (a, b) => b.stats.boostersSent - a.stats.boostersSent, 'Chaos-Schlingel', s => `${s.stats.boostersSent}× geärgert`);
    pick(s => s.stats.maxCombo >= 2, (a, b) => b.stats.maxCombo - a.stats.maxCombo, 'Combo-Koch:in', s => `x${s.stats.maxCombo}-Combo`);
    pick(s => s.stats.mistakes === 0 && s.stats.trios >= 3, (a, b) => b.stats.trios - a.stats.trios, 'Zen-Meister:in', () => '0 Fehler!');
    pick(s => s.stats.trios >= 1, (a, b) => b.stats.trios - a.stats.trios, 'Stäbchen-Profi', s => `${s.stats.trios} Trios`);

    // Fallback für alle übrigen Spieler
    participants.forEach(s => {
      if (used.has(s.index)) return;
      used.add(s.index);
      if (s === winnerSlot) {
        out.push({ slot: s, title: 'Onigiri-Legende', detail: `${s.roundWins} Siege` });
      } else {
        out.push({ slot: s, title: 'Dampfplauderer', detail: `${s.roundWins} Siege` });
      }
    });
    return out.sort((a, b) => a.slot.index - b.slot.index);
  }

  function currentMode() { return MODES[modeIdx]; }
  function activeSlotCount() {
    const c = slots.filter(s => s.kind !== 'EMPTY').length;
    return currentMode().id === 'SOLO' ? Math.min(c, 1) : c;
  }
  function canStartMatch() { return activeSlotCount() >= currentMode().minPlayers; }

  function assignHuman(deviceId, deviceName) {
    const existing = slots.find(s => s.kind === 'HUMAN' && s.deviceId === deviceId);
    if (existing) return existing;
    const free = slots.find(s => s.kind === 'EMPTY') || slots.find(s => s.kind.startsWith('BOT'));
    if (!free) return null;
    free.kind = 'HUMAN';
    free.deviceId = deviceId;
    free.deviceName = deviceName;
    return free;
  }

  function cycleBotSlot() {
    const cand = slots.find(s => s.kind === 'EMPTY')
      || slots.find(s => s.kind === 'BOT_EASY')
      || slots.find(s => s.kind === 'BOT_MEDIUM');
    if (!cand) return;
    const prev = cand.kind;
    cand.kind = prev === 'EMPTY' ? 'BOT_EASY' : (prev === 'BOT_EASY' ? 'BOT_MEDIUM' : 'EMPTY');
    if (prev === 'EMPTY' && cand.kind.startsWith('BOT')) {
      const used = new Set(slots.filter(s => s !== cand && s.kind !== 'EMPTY').map(s => s.charIdx));
      const freeChar = CHARACTERS.findIndex((_, i) => !used.has(i));
      if (freeChar >= 0) cand.charIdx = freeChar;
    }
    cand.deviceId = null;
    cand.deviceName = '';
  }

  function pickOrderTargets(exclude = []) {
    const pool = DISHES.map(d => d.id).filter(id => !exclude.includes(id));
    shuffleArray(pool);
    return pool;
  }

  function ensureOrderDishes(board) {
    if (!board || currentMode().id !== 'ORDER') return;
    const counts = countDishes(board.cols, board.held);
    let added = false;
    orderTargets.forEach(targetDish => {
      if (counts[targetDish] < 3) {
        const miss = 3 - counts[targetDish];
        for (let k = 0; k < miss; k++) {
          const shortCols = [];
          const minH = Math.min(...board.cols.map(c => c.length));
          for (let c = 0; c < COLUMNS; c++) if (board.cols[c].length === minH) shortCols.push(c);
          const col = shortCols[Math.floor(Math.random() * shortCols.length)];
          board.cols[col].unshift(targetDish);
          counts[targetDish]++;
          added = true;
        }
      }
    });
    if (added) repairBattleDeadlock(board);
  }

  function refillBoardForMode(board) {
    const nextSeed = Math.floor(Math.random() * 10000000) + 1;
    const trios = currentMode().id === 'ORDER' ? 9 : 8;
    const maxH = currentMode().id === 'ORDER' ? 8 : 7;
    board.cols = generateSolvableBoard(nextSeed, trios, maxH, 5, COLUMNS);
    board.held = [];
    board.deadlocked = false;
    board.flash = 0.25;
    board.flashColor = C.sage;
    if (currentMode().id === 'ORDER') ensureOrderDishes(board);
    board.texts.push({ x: 0.5, y: 0.45, vy: -0.14, text: 'NEUES BRETT!', color: C.highlightGold, life: 0.9, maxLife: 0.9 });
  }

  function rotateBoardsRight() {
    const alive = activeBoards.filter(b => !b.eliminated && !b.finished);
    if (alive.length < 2) return;
    const saved = alive.map(b => ({
      cols: b.cols,
      held: b.held,
      deadlocked: b.deadlocked
    }));
    for (let i = 0; i < alive.length; i++) {
      const prev = saved[(i - 1 + alive.length) % alive.length];
      const b = alive[i];
      b.cols = prev.cols;
      b.held = prev.held;
      b.deadlocked = prev.deadlocked;
      b.flash = 0.35;
      b.flashColor = C.dustyBlueLight;
      b.shake = 0.22;
      b.texts.push({ x: 0.5, y: 0.38, vy: -0.12, text: 'TAUSCH! →', color: C.highlightGold, life: 1.05, maxLife: 1.05 });
    }
    swapFlash = 0.65;
    sfx.boing();
  }

  function resolveElimWave() {
    const alive = activeBoards.filter(b => !b.eliminated);
    if (alive.length <= 1) {
      if (alive[0]) triggerRoundWin(alive[0].slot);
      return;
    }
    const minTrios = Math.min(...alive.map(b => b.waveTrios));
    let losers = alive.filter(b => b.waveTrios === minTrios);
    if (losers.length > 1) {
      const minScore = Math.min(...losers.map(b => b.score));
      losers = losers.filter(b => b.score === minScore);
    }
    const victim = losers[Math.floor(Math.random() * losers.length)];
    victim.eliminated = true;
    victim.held = [];
    victim.shake = 0.45;
    victim.flash = 0.45;
    victim.flashColor = C.terracotta;
    victim.texts.push({ x: 0.5, y: 0.45, vy: -0.08, text: 'VERBRANNT!', color: '#FFAB91', life: 1.4, maxLife: 1.4 });
    sfx.eliminated();

    const remaining = activeBoards.filter(b => !b.eliminated);
    if (remaining.length <= 1) {
      triggerRoundWin((remaining[0] || alive[0]).slot);
    } else {
      elimWaveNum += 1;
      elimWaveInterval = Math.max(10.0, 15.0 - (elimWaveNum - 1) * 1.5);
      elimWaveTimer = elimWaveInterval;
      lastElimTick = 4;
      remaining.forEach(b => {
        b.waveTrios = 0;
        b.texts.push({ x: 0.5, y: 0.25, vy: -0.1, text: `WELLE ${elimWaveNum}!`, color: C.ochre, life: 1.1, maxLife: 1.1 });
      });
    }
  }

  function startNewMatch() {
    slots.forEach(s => { s.roundWins = 0; s.handicapLevel = 0; s.stats = emptyStats(); });
    coopRoundWins = 0;
    matchAwards = [];
    roundNumber = 1;
    lastWinner = null;
    pendingHandicap = null;
    pendingHandicapSlot = null;
    pendingHandicapStreak = 0;
    setupRound();
  }

  function setupRound() {
    const mode = currentMode().id;
    const chosen = mode === 'SOLO'
      ? [slots.find(s => s.kind !== 'EMPTY') || slots[0]]
      : slots.filter(s => s.kind !== 'EMPTY');

    currentSeed = Math.floor(Math.random() * 10000000) + 1;
    currentVariety = mode === 'SOLO' && soloLevel <= 2 ? 4 : 5;

    if (mode === 'COOP') {
      const trioCount = 10 + Math.max(0, chosen.length - 1) * 3;
      const maxH = 8;
      currentTrioCount = trioCount;
      currentMaxH = maxH;
      coopBoard = {
        cols: generateSolvableBoard(currentSeed, trioCount, maxH, 5, COOP_COLUMNS),
        held: [],
        stun: 0,
        shake: 0,
        flash: 0,
        flashColor: C.ochre,
        combo: 0,
        comboTimer: 0,
        errorStreak: 0,
        deadlocked: false,
        finished: false,
        triosDone: 0,
        particles: [],
        texts: [],
        shots: []
      };
      activeBoards = chosen.map((slot, i) => ({
        slot,
        cols: [],
        cursor: Math.min(COOP_COLUMNS - 1, Math.floor(((i + 0.5) / chosen.length) * COOP_COLUMNS)),
        held: [],
        handicap: null,
        handicapStreak: 0,
        stun: 0,
        shake: 0,
        flash: 0,
        flashColor: C.ochre,
        penalty: 0,
        boosterCharge: 0,
        heldBooster: null,
        invertTimer: 0,
        soyTimer: 0,
        frozenCol: -1,
        frozenTimer: 0,
        mirrorTimer: 0,
        mysteryTimer: 0,
        bobaTimer: 0,
        bobaBlobs: [],
        slipTimer: 0,
        slipCharges: 0,
        catPawTimer: 0,
        catPawMax: 0.75,
        catPawCols: [0, 1],
        botBoosterDelay: 0,
        pushOffset: 0,
        score: 0,
        ordersDone: 0,
        waveTrios: 0,
        combo: 0,
        comboTimer: 0,
        errorStreak: 0,
        eliminated: false,
        finished: false,
        deadlocked: false,
        botCooldown: 0.45 + slot.index * 0.15,
        botDeadlockTimer: 0,
        particles: [],
        texts: [],
        shots: [],
        charMood: 'idle',
        charMoodTimer: 0,
        quipText: '',
        quipKind: '',
        quipTimer: 0,
        quipMax: 2.0
      }));
      countdownTimer = COUNTDOWN_DURATION;
      countdownNum = 3;
      lastCountdownTick = 4;
      phase = 'COUNTDOWN';
      return;
    }

    coopBoard = null;
    currentTrioCount = (mode === 'RACE' || mode === 'CHAOS' || mode === 'SWAP' || mode === 'ELIM') ? 8 : (mode === 'ORDER' ? 9 : (mode === 'BATTLE' ? 5 : Math.min(14, 6 + soloLevel)));
    currentMaxH = mode === 'BATTLE' ? 5 : (mode === 'ORDER' ? 8 : 7);

    if (mode === 'ORDER') {
      const picks = pickOrderTargets();
      orderTargets = [picks[0], picks[1]];
      orderFlash = 0;
    }
    if (mode === 'SWAP') {
      swapTimer = SWAP_INTERVAL;
      swapFlash = 0;
      lastSwapTick = 4;
    }
    if (mode === 'ELIM') {
      elimWaveNum = 1;
      elimWaveInterval = 15.0;
      elimWaveTimer = elimWaveInterval;
      lastElimTick = 4;
    }

    const initialCols = generateSolvableBoard(currentSeed, currentTrioCount, currentMaxH, currentVariety, COLUMNS);
    activeBoards = chosen.map(slot => {
      const h = (mode !== 'SOLO' && mode !== 'COOP' && pendingHandicapSlot === slot) ? pendingHandicap : null;
      const streak = h ? Math.max(1, pendingHandicapStreak) : 0;
      let cols = initialCols.map(c => c.slice());
      if (h && h.id === 'EXTRA_TRIO') {
        if (mode === 'RACE' || mode === 'CHAOS' || mode === 'SWAP') {
          const extra = handicapExtraTrios(streak);
          cols = generateSolvableBoard(currentSeed, currentTrioCount + extra, currentMaxH + extra, currentVariety, COLUMNS).map(c => c.slice());
        } else if (mode === 'BATTLE') {
          const rows = handicapExtraRows(streak);
          for (let r = 0; r < rows; r++) {
            const nextRow = generateSolvableBattleRow(cols, []);
            for (let c = 0; c < COLUMNS; c++) {
              cols[c].unshift(nextRow[c]);
            }
          }
          repairBattleDeadlock({ cols, held: [], eliminated: false });
        }
      }
      return {
        slot,
        cols,
        cursor: 2,
        held: [],
        handicap: h,
        handicapStreak: streak,
        stun: (h && h.id === 'LATE_START') ? handicapLateStart(streak) : 0,
        shake: 0,
        flash: 0,
        flashColor: C.ochre,
        penalty: (h && h.id === 'PENALTY_HEADSTART' && mode === 'BATTLE') ? handicapPenalty(streak) : 0,
        boosterCharge: 0,
        heldBooster: null,
        invertTimer: 0,
        soyTimer: 0,
        frozenCol: -1,
        frozenTimer: 0,
        mirrorTimer: 0,
        mysteryTimer: 0,
        bobaTimer: 0,
        bobaBlobs: [],
        slipTimer: 0,
        slipCharges: 0,
        sabotageHistory: [],
        catPawTimer: 0,
        catPawMax: 0.75,
        catPawCols: [0, 1],
        botBoosterDelay: 0,
        pushOffset: 0,
        score: 0,
        ordersDone: 0,
        waveTrios: 0,
        combo: 0,
        comboTimer: 0,
        errorStreak: 0,
        eliminated: false,
        finished: false,
        deadlocked: false,
        botCooldown: 0.45 + slot.index * 0.15,
        botDeadlockTimer: 0,
        particles: [],
        texts: [],
        shots: [],
        charMood: 'idle',
        charMoodTimer: 0,
        quipText: '',
        quipKind: '',
        quipTimer: 0,
        quipMax: 2.0
      };
    });

    if (mode === 'ORDER') {
      activeBoards.forEach(b => ensureOrderDishes(b));
    }

    battlePushInterval = 6.2;
    battlePushTimer = battlePushInterval;
    countdownTimer = COUNTDOWN_DURATION;
    countdownNum = 3;
    lastCountdownTick = 4;
    phase = 'COUNTDOWN';
  }

  function resetPlayerBoard(board) {
    const mode = currentMode().id;
    if (mode === 'COOP' && coopBoard && !coopBoard.finished) {
      coopBoard.cols = generateSolvableBoard(currentSeed, currentTrioCount, currentMaxH, 5, COOP_COLUMNS);
      coopBoard.held = [];
      coopBoard.stun = 0;
      coopBoard.shake = 0;
      coopBoard.combo = 0;
      coopBoard.comboTimer = 0;
      coopBoard.errorStreak = 0;
      coopBoard.deadlocked = false;
      coopBoard.texts.push({ x: 0.5, y: 0.45, vy: -0.14, text: 'TEAM-NEUSTART!', color: C.beige, life: 0.9, maxLife: 0.9 });
      sfx.ui();
      return;
    }
    if (!board || board.eliminated || board.finished) return;
    const isExtraTrioRace = (mode === 'RACE' || mode === 'CHAOS' || mode === 'SWAP') && board.handicap && board.handicap.id === 'EXTRA_TRIO';
    const extra = isExtraTrioRace ? handicapExtraTrios(board.handicapStreak) : 0;
    board.cols = generateSolvableBoard(currentSeed, currentTrioCount + extra, currentMaxH + extra, currentVariety, COLUMNS);
    board.held = [];
    board.cursor = 2;
    board.stun = 0;
    board.shake = 0;
    board.combo = 0;
    board.comboTimer = 0;
    board.errorStreak = 0;
    board.invertTimer = 0;
    board.soyTimer = 0;
    board.frozenCol = -1;
    board.frozenTimer = 0;
    board.mirrorTimer = 0;
    board.mysteryTimer = 0;
    board.bobaTimer = 0;
    board.bobaBlobs = [];
    board.slipTimer = 0;
    board.slipCharges = 0;
    board.sabotageHistory = [];
    board.catPawTimer = 0;
    board.deadlocked = false;
    board.botDeadlockTimer = 0;
    board.charMood = 'idle';
    board.charMoodTimer = 0;
    board.quipTimer = 0;
    if (mode === 'ORDER') ensureOrderDishes(board);
    board.texts.push({ x: 0.5, y: 0.45, vy: -0.14, text: 'NEUSTART!', color: C.beige, life: 0.8, maxLife: 0.8 });
    sfx.ui();
  }

  function swapBoardColumns(board, a, b) {
    if (a === b || a < 0 || b < 0 || a >= COLUMNS || b >= COLUMNS) return;
    const tmp = board.cols[a];
    board.cols[a] = board.cols[b];
    board.cols[b] = tmp;
    board.held.forEach(h => {
      if (h.col === a) h.col = b;
      else if (h.col === b) h.col = a;
    });
    if (board.frozenCol === a) board.frozenCol = b;
    else if (board.frozenCol === b) board.frozenCol = a;
  }

  function chargeBooster(board, amount) {
    if (board.heldBooster) return;
    board.boosterCharge = Math.min(1, board.boosterCharge + amount);
    if (board.boosterCharge >= 1) {
      board.boosterCharge = 0;
      const picked = SABOTAGE_BOOSTERS[Math.floor(Math.random() * SABOTAGE_BOOSTERS.length)];
      board.heldBooster = picked;
      if (board.slot.kind.startsWith('BOT')) {
        board.botBoosterDelay = 0.9 + Math.random() * 1.1;
      }
      board.texts.push({ x: 0.5, y: 0.34, vy: -0.14, text: `BOOSTER: ${picked.label}!`, color: '#FFE082', life: 1.15, maxLife: 1.15 });
      if (board.slot.kind === 'HUMAN') sfx.ui();
    }
  }

  function activateBooster(sender) {
    const booster = sender && sender.heldBooster;
    if (!booster || sender.eliminated || sender.finished) return;
    const candidates = activeBoards.filter(b => b !== sender && !b.eliminated && !b.finished);
    if (!candidates.length) return;
    const tilesOf = b => b.cols.reduce((s, c) => s + c.length, 0);
    const minTiles = Math.min(...candidates.map(tilesOf));
    const leaders = candidates.filter(b => tilesOf(b) === minTiles);
    const target = leaders[Math.floor(Math.random() * leaders.length)];

    sender.heldBooster = null;
    sender.botBoosterDelay = 0;
    sender.flash = 0.2;
    sender.flashColor = booster.color;
    sender.slot.stats.boostersSent += 1;
    target.slot.stats.boostersHit += 1;
    sender.texts.push({ x: 0.5, y: 0.36, vy: -0.18, text: `${booster.label} → ${CHARACTERS[target.slot.charIdx].name}`, color: C.highlightGold, life: 1.0, maxLife: 1.0 });

    target.shake = 0.38;
    target.flash = 0.32;
    target.flashColor = booster.color;
    target.charMood = 'hurt';
    target.charMoodTimer = Math.max(target.charMoodTimer, 0.7);
    triggerQuip(target, 'sabotage', 2.0, true);
    sfx.penalty();

    let sabotageDetail = '';
    if (booster.id === 'SAKE_SPIN') {
      target.invertTimer = booster.duration;
      sabotageDetail = '◀▶ vertauscht';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'SAKE! ◀▶ VERTAUSCHT', color: '#E1BEE7', life: 1.3, maxLife: 1.3 });
    } else if (booster.id === 'SOY_SPLASH') {
      target.soyTimer = booster.duration;
      sabotageDetail = 'Sicht verdeckt';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'SOJA-KLECKS!', color: '#D7CCC8', life: 1.3, maxLife: 1.3 });
    } else if (booster.id === 'COLUMN_SHAKER') {
      const nonEmpty = [];
      for (let c = 0; c < COLUMNS; c++) if (target.cols[c].length) nonEmpty.push(c);
      if (nonEmpty.length >= 2) {
        const i = Math.floor(Math.random() * nonEmpty.length);
        let j = Math.floor(Math.random() * nonEmpty.length);
        if (j === i) j = (i + 1) % nonEmpty.length;
        swapBoardColumns(target, nonEmpty[i], nonEmpty[j]);
      } else {
        swapBoardColumns(target, 0, COLUMNS - 1);
      }
      sabotageDetail = 'Spalten gemischt';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.10, text: 'SPALTEN GEMISCHT!', color: '#80CBC4', life: 1.15, maxLife: 1.15 });
    } else if (booster.id === 'TRIO_THIEF') {
      if (target.held.length) {
        const sorted = target.held.slice().sort((a, b) => a.col - b.col || a.row - b.row);
        sorted.forEach(h => target.cols[h.col].splice(Math.min(h.row, target.cols[h.col].length), 0, h.dish));
        target.held = [];
        sabotageDetail = 'Trio geklaut';
        target.texts.push({ x: 0.5, y: 0.42, vy: -0.10, text: 'TRIO GEKLAUT!', color: '#FFCC80', life: 1.25, maxLife: 1.25 });
      } else {
        target.stun = Math.max(target.stun, 1.1);
        sabotageDetail = 'Wasabi-Schock';
        target.texts.push({ x: 0.5, y: 0.42, vy: -0.10, text: 'WASABI-SCHOCK!', color: '#C5E1A5', life: 1.25, maxLife: 1.25 });
      }
    } else if (booster.id === 'ICE_COLUMN') {
      const nonEmpty = [];
      for (let c = 0; c < COLUMNS; c++) if (target.cols[c].length) nonEmpty.push(c);
      if (nonEmpty.length) {
        target.frozenCol = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
        target.frozenTimer = booster.duration;
      }
      sabotageDetail = 'Spalte vereist';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.10, text: 'SPALTE EINGEFROREN!', color: '#B3E5FC', life: 1.2, maxLife: 1.2 });
    } else if (booster.id === 'LUCKY_CAT') {
      const nonEmpty = [];
      for (let c = 0; c < COLUMNS; c++) if (target.cols[c].length) nonEmpty.push(c);
      let cA = 0, cB = 1;
      if (nonEmpty.length >= 2) {
        const i = Math.floor(Math.random() * nonEmpty.length);
        let j = Math.floor(Math.random() * nonEmpty.length);
        if (j === i) j = (i + 1) % nonEmpty.length;
        cA = nonEmpty[i];
        cB = nonEmpty[j];
        const aTop = target.cols[cA].length - 1;
        const bTop = target.cols[cB].length - 1;
        const tmp = target.cols[cA][aTop];
        target.cols[cA][aTop] = target.cols[cB][bTop];
        target.cols[cB][bTop] = tmp;
      } else if (nonEmpty.length === 1) {
        cA = nonEmpty[0];
        cB = (cA + 1) % COLUMNS;
        swapBoardColumns(target, cA, cB);
      }
      target.catPawTimer = 0.85;
      target.catPawMax = 0.85;
      target.catPawCols = [cA, cB];
      sfx.cat();
      sabotageDetail = 'Felder getauscht';
      target.texts.push({ x: 0.5, y: 0.40, vy: -0.10, text: 'MIAU! GETAUSCHT!', color: '#F48FB1', life: 1.35, maxLife: 1.35 });
    } else if (booster.id === 'MIRROR_FLIP') {
      target.mirrorTimer = booster.duration;
      sabotageDetail = 'Gespiegelt';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'SPIEGEL-BOARD!', color: '#C5CAE9', life: 1.3, maxLife: 1.3 });
    } else if (booster.id === 'MYSTERY_LID') {
      target.mysteryTimer = booster.duration;
      sabotageDetail = 'Gerichte ???';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'DECKEL ZU! ???', color: '#CFD8DC', life: 1.3, maxLife: 1.3 });
    } else if (booster.id === 'BOBA_SPLASH') {
      target.bobaTimer = booster.duration;
      target.bobaBlobs = Array.from({ length: 12 }, (_, idx) => {
        const life = 1.4 + (idx / 12) * (booster.duration - 1.2) + Math.random() * 0.45;
        return {
          x: 0.12 + Math.random() * 0.76,
          y: 0.12 + Math.random() * 0.74,
          r: 0.34 + Math.random() * 0.24,
          life,
          maxLife: life,
          phase: Math.random() * Math.PI * 2
        };
      });
      sfx.pop();
      sabotageDetail = 'Tapioka-Flecken';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'TAPIOKA-PLAGE!', color: '#D7CCC8', life: 1.3, maxLife: 1.3 });
    } else if (booster.id === 'SLIPPERY_CHOPSTICKS') {
      target.slipTimer = booster.duration;
      target.slipCharges = 2;
      sfx.boing();
      sabotageDetail = 'Rutschig';
      target.texts.push({ x: 0.5, y: 0.42, vy: -0.09, text: 'GLITSCH-STÄBCHEN!', color: '#80DEEA', life: 1.3, maxLife: 1.3 });
    }

    const displayDur = booster.duration > 0 ? booster.duration : 6.0;
    const isInstant = booster.duration <= 0;
    const entry = {
      boosterId: booster.id,
      label: booster.label,
      color: booster.color,
      senderName: CHARACTERS[sender.slot.charIdx].name,
      senderColor: sender.slot.accentColor,
      detail: sabotageDetail,
      duration: displayDur,
      remaining: displayDur,
      isInstant,
      age: 0
    };
    if (!target.sabotageHistory) target.sabotageHistory = [];
    if (!isInstant) {
      target.sabotageHistory = target.sabotageHistory.filter(item => item.boosterId !== booster.id);
    }
    target.sabotageHistory.unshift(entry);
    if (target.sabotageHistory.length > 4) {
      target.sabotageHistory.length = 4;
    }
  }

  function moveCursor(board, delta) {
    if (!board || board.eliminated || board.finished) return;
    const maxCols = currentMode().id === 'COOP' ? COOP_COLUMNS : COLUMNS;
    let effDelta = delta;
    if (board.slot.kind === 'HUMAN') {
      if (board.invertTimer > 0) effDelta = -effDelta;
      if (board.mirrorTimer > 0) effDelta = -effDelta;
    }
    const next = Math.max(0, Math.min(maxCols - 1, board.cursor + effDelta));
    if (next !== board.cursor) {
      board.cursor = next;
      if (board.slot.kind === 'HUMAN') sfx.move();
    }
  }

  function shootCoopColumn(playerBoard) {
    if (!coopBoard || coopBoard.stun > 0 || coopBoard.finished) return;
    const col = playerBoard.cursor;
    const list = coopBoard.cols[col];
    if (!list || !list.length) return;
    const row = list.length - 1;
    const dish = list[row];
    const target = coopBoard.held.length ? coopBoard.held[0].dish : null;
    const nx = (col + 0.5) / COOP_COLUMNS;
    const ny = Math.max(0.08, Math.min(0.92, (row + 0.5) / DANGER_ROWS));

    if (target === null || dish === target) {
      list.pop();
      coopBoard.held.push({ col, row, dish, by: playerBoard.slot });
      coopBoard.shots.push({ col, dish, fromY: 0.96, toY: ny, p: 0 });
      if (coopBoard.held.length < 3) {
        playerBoard.charMood = 'pick';
        playerBoard.charMoodTimer = 0.28;
        sfx.chain(coopBoard.held.length);
        spawnSparks(coopBoard, nx, ny, DISHES[dish].border, 6, false);
      } else {
        coopBoard.held = [];
        coopBoard.errorStreak = 0;
        coopBoard.triosDone += 1;
        coopBoard.combo = coopBoard.comboTimer > 0 ? coopBoard.combo + 1 : 1;
        coopBoard.comboTimer = 3.6;
        playerBoard.slot.stats.trios += 1;
        playerBoard.slot.stats.maxCombo = Math.max(playerBoard.slot.stats.maxCombo, coopBoard.combo);
        activeBoards.forEach(pb => { pb.charMood = 'happy'; pb.charMoodTimer = 0.72; });
        if (coopBoard.combo >= 2 || Math.random() < 0.4) {
          triggerQuip(playerBoard, 'trio', 1.8, coopBoard.combo >= 2);
        }
        const pts = 300 * coopBoard.combo;
        playerBoard.score += pts;
        coopBoard.flash = 0.24;
        coopBoard.flashColor = C.ochre;
        spawnSparks(coopBoard, nx, ny, DISHES[dish].bg, 16, true);
        coopBoard.texts.push({ x: nx, y: ny - 0.04, vy: -0.2, text: coopBoard.combo > 1 ? `TEAM +${pts} x${coopBoard.combo}` : `TEAM +${pts}`, color: C.highlightGold, life: 0.95, maxLife: 0.95 });
        sfx.trio(coopBoard.combo);

        const left = coopBoard.cols.reduce((s, c) => s + c.length, 0);
        if (left === 0) {
          coopBoard.finished = true;
          activeBoards.forEach(pb => { pb.finished = true; });
          triggerRoundWin(playerBoard.slot);
        } else {
          const wasDead = coopBoard.deadlocked;
          coopBoard.deadlocked = isDeadlocked(coopBoard);
          if (coopBoard.deadlocked && !wasDead) {
            playerBoard.slot.stats.deadlocks += 1;
            triggerQuip(playerBoard, 'deadlock', 2.4, true);
          }
        }
      }
    } else {
      const sorted = coopBoard.held.slice().sort((a, b) => a.col - b.col || a.row - b.row);
      sorted.forEach(h => coopBoard.cols[h.col].splice(Math.min(h.row, coopBoard.cols[h.col].length), 0, h.dish));
      coopBoard.held = [];
      coopBoard.combo = 0;
      coopBoard.comboTimer = 0;
      coopBoard.errorStreak += 1;
      playerBoard.slot.stats.mistakes += 1;
      playerBoard.slot.stats.maxErrorStreak = Math.max(playerBoard.slot.stats.maxErrorStreak, coopBoard.errorStreak);
      coopBoard.stun = 0.65;
      activeBoards.forEach(pb => { pb.charMood = 'hurt'; pb.charMoodTimer = 0.65; });
      coopBoard.shake = SHAKE_DURATION;
      coopBoard.flash = 0.34;
      coopBoard.flashColor = C.terracotta;
      triggerQuip(playerBoard, 'error', 1.9, true);
      coopBoard.texts.push({ x: 0.5, y: 0.48, vy: -0.1, text: `${playerBoard.slot.label}: FALSCH!`, color: C.beige, life: 0.9, maxLife: 0.9 });
      sfx.error();
      const wasDead = coopBoard.deadlocked;
      coopBoard.deadlocked = isDeadlocked(coopBoard);
      if (coopBoard.deadlocked && !wasDead) {
        playerBoard.slot.stats.deadlocks += 1;
      }
    }
  }

  function shootColumn(board) {
    const mode = currentMode().id;
    if (mode === 'COOP') { shootCoopColumn(board); return; }
    if (!board || board.stun > 0 || board.eliminated || board.finished) return;
    const col = board.cursor;
    if (board.frozenTimer > 0 && col === board.frozenCol) {
      board.shake = 0.14;
      board.texts.push({ x: (col + 0.5) / COLUMNS, y: 0.52, vy: -0.14, text: 'EIS!', color: '#81D4FA', life: 0.72, maxLife: 0.72 });
      if (board.slot.kind === 'HUMAN') sfx.ui();
      return;
    }
    const list = board.cols[col];
    if (!list.length) return;
    const row = list.length - 1;
    const dish = list[row];
    const target = board.held.length ? board.held[0].dish : null;
    const nx = (col + 0.5) / COLUMNS;
    const ny = Math.max(0.08, Math.min(0.92, (row + 0.5) / DANGER_ROWS));

    if (target === null || dish === target) {
      if (board.slipTimer > 0 && board.slipCharges > 0) {
        board.slipCharges -= 1;
        board.slot.stats.slips += 1;
        if (board.slipCharges <= 0) board.slipTimer = 0;
        board.shake = 0.16;
        board.charMood = 'hurt';
        board.charMoodTimer = 0.35;
        board.shots.push({ col, dish, fromY: ny, toY: Math.min(0.94, ny + 0.16), p: 0 });
        board.texts.push({ x: nx, y: Math.max(0.14, ny - 0.05), vy: -0.16, text: 'FLUTSCH!', color: '#80DEEA', life: 0.85, maxLife: 0.85 });
        sfx.boing();
        return;
      }
      list.pop();
      board.held.push({ col, row, dish });
      board.shots.push({ col, dish, fromY: 0.96, toY: ny, p: 0 });
      if (board.held.length < 3) {
        board.charMood = 'pick';
        board.charMoodTimer = 0.24;
        if (board.slot.kind === 'HUMAN') sfx.chain(board.held.length);
        spawnSparks(board, nx, ny, DISHES[dish].border, 5, false);
      } else {
        board.held = [];
        board.errorStreak = 0;
        board.combo = board.comboTimer > 0 ? board.combo + 1 : 1;
        board.comboTimer = 3.2;
        board.slot.stats.trios += 1;
        board.slot.stats.maxCombo = Math.max(board.slot.stats.maxCombo, board.combo);
        board.charMood = 'happy';
        board.charMoodTimer = 0.72;
        if (board.combo >= 2 || Math.random() < 0.38) {
          triggerQuip(board, 'trio', 1.7, board.combo >= 2);
        }

        if (mode === 'ORDER') {
          const orderSlot = orderTargets.indexOf(dish);
          if (orderSlot >= 0) {
            board.ordersDone += 1;
            const pts = 500 * board.combo;
            board.score += pts;
            board.flash = 0.32;
            board.flashColor = C.highlightGold;
            spawnSparks(board, nx, ny, C.highlightGold, 18, true);
            board.texts.push({ x: nx, y: ny - 0.04, vy: -0.2, text: `BON! ${board.ordersDone}/${ORDER_GOAL}`, color: C.highlightGold, life: 1.05, maxLife: 1.05 });
            sfx.trio(board.combo + 1);
            orderFlash = 0.5;
            // Replace fulfilled order with a new dish different from the other active order
            const other = orderTargets[1 - orderSlot];
            const nextPool = pickOrderTargets([other, dish]);
            orderTargets[orderSlot] = nextPool.length ? nextPool[0] : ((dish + 1) % DISHES.length);
            if (board.ordersDone >= ORDER_GOAL) {
              board.finished = true;
              triggerQuip(board, 'win', 2.2, true);
              triggerRoundWin(board.slot);
              return;
            }
          } else {
            board.score += 100;
            board.flash = 0.16;
            board.flashColor = C.dustyBlueLight;
            spawnSparks(board, nx, ny, DISHES[dish].bg, 10, true);
            board.texts.push({ x: nx, y: ny - 0.04, vy: -0.18, text: 'FREIGEGRABEN', color: C.beigeMuted, life: 0.75, maxLife: 0.75 });
            sfx.trio(1);
          }
          const left = board.cols.reduce((s, c) => s + c.length, 0);
          if (left === 0) refillBoardForMode(board);
          else {
            activeBoards.forEach(ob => { if (!ob.eliminated && !ob.finished) ensureOrderDishes(ob); });
            board.deadlocked = isDeadlocked(board);
            if (board.deadlocked) repairBattleDeadlock(board);
            board.deadlocked = false;
          }
          return;
        }

        const pts = 300 * board.combo;
        board.score += pts;
        board.flash = 0.24;
        board.flashColor = C.ochre;
        spawnSparks(board, nx, ny, DISHES[dish].bg, 14, true);
        board.texts.push({ x: nx, y: ny - 0.04, vy: -0.2, text: board.combo > 1 ? `+${pts} x${board.combo}` : `+${pts}`, color: C.highlightGold, life: 0.85, maxLife: 0.85 });
        sfx.trio(board.combo);

        if (mode === 'ELIM') {
          board.waveTrios += 1;
          const left = board.cols.reduce((s, c) => s + c.length, 0);
          if (left === 0) refillBoardForMode(board);
          else {
            if (isDeadlocked(board)) repairBattleDeadlock(board);
            board.deadlocked = false;
          }
          return;
        }

        if (mode === 'BATTLE') {
          repairBattleDeadlock(board);
          board.deadlocked = false;
          activeBoards.forEach(o => {
            if (o === board || o.eliminated) return;
            o.penalty += 0.34 + (board.combo - 1) * 0.14;
            if (o.penalty >= 1) {
              o.penalty -= 1;
              pushBattleRow(o, true);
            }
          });
        } else {
          if (mode === 'CHAOS') {
            chargeBooster(board, 0.50 + (board.combo - 1) * 0.15);
          }
          const left = board.cols.reduce((s, c) => s + c.length, 0);
          if (left === 0) {
            board.finished = true;
            triggerQuip(board, 'win', 2.2, true);
            triggerRoundWin(board.slot);
          } else {
            const wasDead = board.deadlocked;
            board.deadlocked = isDeadlocked(board);
            if (board.deadlocked && !wasDead) {
              board.slot.stats.deadlocks += 1;
              triggerQuip(board, 'deadlock', 2.4, true);
            }
          }
        }
      }
    } else {
      const sorted = board.held.slice().sort((a, b) => a.col - b.col || a.row - b.row);
      sorted.forEach(h => board.cols[h.col].splice(Math.min(h.row, board.cols[h.col].length), 0, h.dish));
      board.held = [];
      board.combo = 0;
      board.comboTimer = 0;
      board.errorStreak += 1;
      board.slot.stats.mistakes += 1;
      board.slot.stats.maxErrorStreak = Math.max(board.slot.stats.maxErrorStreak, board.errorStreak);
      board.stun = (board.handicap && board.handicap.id === 'LONGER_STUN') ? handicapStun(board.handicapStreak) : STUN_DURATION;
      board.charMood = 'hurt';
      board.charMoodTimer = Math.max(0.55, board.stun);
      board.shake = SHAKE_DURATION;
      board.flash = 0.34;
      board.flashColor = C.terracotta;
      triggerQuip(board, 'error', 1.9, board.errorStreak >= 3);
      board.texts.push({ x: 0.5, y: 0.48, vy: -0.1, text: board.errorStreak >= 3 ? 'WASABI-ALARM!' : 'FALSCH!', color: board.errorStreak >= 3 ? '#C5E1A5' : C.beige, life: 0.85, maxLife: 0.85 });
      if (board.slot.kind === 'HUMAN') sfx.error();
      if (mode !== 'BATTLE' && mode !== 'ELIM' && mode !== 'ORDER') {
        const wasDead = board.deadlocked;
        board.deadlocked = isDeadlocked(board);
        if (board.deadlocked && !wasDead) {
          board.slot.stats.deadlocks += 1;
          triggerQuip(board, 'deadlock', 2.4, true);
        }
      }
    }
  }

  function pushBattleRow(board, isPenalty) {
    if (board.eliminated) return;
    board.held.forEach(h => h.row += 1);
    const nextRow = generateSolvableBattleRow(board.cols, board.held);
    for (let c = 0; c < COLUMNS; c++) {
      board.cols[c].unshift(nextRow[c]);
    }
    if (isPenalty) {
      board.shake = 0.3;
      board.flash = 0.24;
      board.flashColor = C.terracotta;
      triggerQuip(board, 'sabotage', 1.7, false);
      board.texts.push({ x: 0.5, y: 0.16, vy: 0.08, text: '+REIHE!', color: C.beige, life: 0.75, maxLife: 0.75 });
      sfx.penalty();
    }
    if (Math.max(...board.cols.map(c => c.length)) >= DANGER_ROWS) {
      board.eliminated = true;
      board.held = [];
      sfx.eliminated();
      const alive = activeBoards.filter(b => !b.eliminated);
      if (activeBoards.length >= 2 && alive.length <= 1) {
        triggerRoundWin((alive[0] || activeBoards[0]).slot);
      }
    } else {
      repairBattleDeadlock(board);
      board.deadlocked = false;
    }
  }

  function triggerRoundWin(winnerSlot) {
    lastWinner = winnerSlot;
    roundOverElapsed = 0;
    const winBoard = activeBoards.find(b => b.slot === winnerSlot);
    if (winBoard) triggerQuip(winBoard, 'win', 2.2, true);
    sfx.victory();
    if (currentMode().id === 'COOP') {
      pendingHandicap = null;
      pendingHandicapSlot = null;
      pendingHandicapStreak = 0;
      coopRoundWins += 1;
      activeBoards.forEach(pb => { pb.slot.roundWins = coopRoundWins; });
      if (coopRoundWins >= roundsToWin) {
        const participants = slots.filter(s => s.kind !== 'EMPTY');
        matchAwards = computeMatchAwards(participants, winnerSlot);
        phase = 'MATCH_OVER';
      } else {
        phase = 'ROUND_OVER';
      }
      return;
    }
    if (currentMode().id === 'SOLO') {
      pendingHandicap = null;
      pendingHandicapSlot = null;
      pendingHandicapStreak = 0;
      phase = 'ROUND_OVER';
      return;
    }
    winnerSlot.roundWins += 1;
    if (winnerSlot.roundWins >= roundsToWin) {
      pendingHandicap = null;
      pendingHandicapSlot = null;
      pendingHandicapStreak = 0;
      const participants = slots.filter(s => s.kind !== 'EMPTY');
      matchAwards = computeMatchAwards(participants, winnerSlot);
      phase = 'MATCH_OVER';
    } else {
      slots.forEach(s => {
        if (s.kind === 'EMPTY') return;
        if (s === winnerSlot) {
          s.handicapLevel = Math.min(HANDICAP_MAX_TIER, s.handicapLevel + 1);
        } else {
          s.handicapLevel = Math.max(0, s.handicapLevel - 1);
        }
      });
      pendingHandicapStreak = winnerSlot.handicapLevel;
      pendingHandicapSlot = winnerSlot;
      pendingHandicap = pickRandomHandicap(currentMode().id);
      phase = 'ROUND_OVER';
    }
  }

  function spawnSparks(board, x, y, color, count, steam) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const sp = 0.14 + Math.random() * 0.24;
      board.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.1, size: 0.08 + Math.random() * 0.05, life: 0.5, maxLife: 0.5, color, steam: false });
    }
    if (steam) {
      for (let i = 0; i < 6; i++) {
        board.particles.push({ x: x + (Math.random() - 0.5) * 0.15, y: y + (Math.random() - 0.5) * 0.05, vx: (Math.random() - 0.5) * 0.05, vy: -0.18 - Math.random() * 0.1, size: 0.16 + Math.random() * 0.08, life: 0.6, maxLife: 0.6, color: C.beige, steam: true });
      }
    }
  }

  // --- Central Action Dispatcher ---
  function onAction(deviceId, deviceName, action) {
    unlockAudio();
    if (phase === 'TITLE') {
      if (action === 'CONFIRM' || action === 'START') {
        sfx.ui();
        assignHuman(deviceId, deviceName);
        phase = 'LOBBY';
      }
      return;
    }
    if (phase === 'LOBBY') {
      const existing = slots.find(s => s.kind === 'HUMAN' && s.deviceId === deviceId);
      if (action === 'CONFIRM') {
        if (!existing) { if (assignHuman(deviceId, deviceName)) sfx.join(); }
        else if (canStartMatch()) startNewMatch();
      } else if (action === 'B') {
        if (existing) { existing.kind = 'EMPTY'; existing.deviceId = null; existing.deviceName = ''; sfx.ui(); }
        else { phase = 'TITLE'; sfx.ui(); }
      } else if (action === 'BACK') {
        phase = 'TITLE'; sfx.ui();
      } else if (action === 'LEFT' || action === 'L1') {
        if (existing) existing.charIdx = (existing.charIdx - 1 + CHARACTERS.length) % CHARACTERS.length;
        else modeIdx = (modeIdx - 1 + MODES.length) % MODES.length;
        sfx.move();
      } else if (action === 'RIGHT' || action === 'R1') {
        if (existing) existing.charIdx = (existing.charIdx + 1) % CHARACTERS.length;
        else modeIdx = (modeIdx + 1) % MODES.length;
        sfx.move();
      } else if (action === 'Y') {
        modeIdx = (modeIdx + 1) % MODES.length;
        sfx.move();
      } else if (action === 'UP' || action === 'DOWN') {
        if (currentMode().id === 'SOLO') {
          soloLevel = action === 'UP' ? Math.min(20, soloLevel + 1) : Math.max(1, soloLevel - 1);
        } else {
          roundsToWin = action === 'UP'
            ? (roundsToWin >= 9 ? 5 : roundsToWin + 2)
            : (roundsToWin <= 5 ? 9 : roundsToWin - 2);
        }
        sfx.ui();
      } else if (action === 'X') {
        cycleBotSlot();
        sfx.ui();
      } else if (action === 'START') {
        if (!existing) assignHuman(deviceId, deviceName);
        if (canStartMatch()) startNewMatch();
        else sfx.error();
      }
      return;
    }
    if (phase === 'COUNTDOWN') {
      if (action === 'START' || action === 'BACK') { prevPhase = phase; pauseIdx = 0; phase = 'PAUSED'; sfx.ui(); }
      return;
    }
    if (phase === 'PLAYING') {
      if (action === 'START' || action === 'BACK') { prevPhase = phase; pauseIdx = 0; phase = 'PAUSED'; sfx.ui(); return; }
      const board = activeBoards.find(b => b.slot.kind === 'HUMAN' && b.slot.deviceId === deviceId);
      if (!board) return;
      const modeId = currentMode().id;
      const canReset = modeId !== 'BATTLE' && modeId !== 'ELIM';
      if (canReset && action === 'Y') { resetPlayerBoard(board); return; }
      if (modeId === 'COOP' && coopBoard && coopBoard.deadlocked && action === 'CONFIRM') { resetPlayerBoard(board); return; }
      if (canReset && modeId !== 'COOP' && board.deadlocked && action === 'CONFIRM') { resetPlayerBoard(board); return; }
      if (action === 'LEFT') moveCursor(board, -1);
      else if (action === 'RIGHT') moveCursor(board, 1);
      else if (action === 'CONFIRM') shootColumn(board);
      else if ((action === 'X' || action === 'L1' || action === 'R1') && currentMode().id === 'CHAOS') activateBooster(board);
      return;
    }
    if (phase === 'PAUSED') {
      if (action === 'UP') { pauseIdx = (pauseIdx - 1 + pauseItems.length) % pauseItems.length; sfx.move(); }
      else if (action === 'DOWN') { pauseIdx = (pauseIdx + 1) % pauseItems.length; sfx.move(); }
      else if (action === 'B' || action === 'BACK') { phase = prevPhase; sfx.ui(); }
      else if (action === 'CONFIRM' || action === 'START') {
        sfx.ui();
        if (pauseIdx === 0) phase = prevPhase;
        else if (pauseIdx === 1) setupRound();
        else phase = 'LOBBY';
      }
      return;
    }
    if (phase === 'ROUND_OVER') {
      if (roundOverElapsed < ROUND_OVER_INPUT_LOCK) return;
      if (action === 'B' || action === 'BACK') {
        phase = 'LOBBY'; sfx.ui();
      }
      return;
    }
    if (phase === 'MATCH_OVER') {
      if (roundOverElapsed < ROUND_OVER_INPUT_LOCK) return;
      if (action === 'CONFIRM' || action === 'START') { sfx.ui(); startNewMatch(); }
      else if (action === 'B' || action === 'BACK') { phase = 'LOBBY'; sfx.ui(); }
    }
  }

  // --- Multi-Gamepad API Polling (up to 4 Bluetooth controllers) ---
  const gpPrevBtns = {};
  const gpRepeat = {};
  function pollGamepads(nowMs) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let connected = 0;
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      connected++;
      const id = `gp-${gp.index}`;
      const raw = gp.id || 'PAD';
      const name = /xbox/i.test(raw) ? 'XBOX'
        : (/sony|dualsense|wireless controller/i.test(raw) ? 'PS PAD'
          : (/8bitdo/i.test(raw) ? '8BITDO'
            : (/amazon|fire/i.test(raw) ? 'FIRE PAD' : raw.toUpperCase().slice(0, 10))));

      const prev = gpPrevBtns[id] || [];
      const cur = gp.buttons.map(b => !!b.pressed);
      const justPressed = idx => cur[idx] && !prev[idx];

      if (justPressed(0)) onAction(id, name, 'CONFIRM');
      if (justPressed(1)) onAction(id, name, 'B');
      if (justPressed(2)) onAction(id, name, 'X');
      if (justPressed(3) || justPressed(8)) onAction(id, name, 'Y');
      if (justPressed(4)) onAction(id, name, 'L1');
      if (justPressed(5)) onAction(id, name, 'R1');
      if (justPressed(9)) onAction(id, name, 'START');

      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      const dirX = (cur[14] || axX <= -ANALOG_DEADZONE) ? -1 : ((cur[15] || axX >= ANALOG_DEADZONE) ? 1 : 0);
      const dirY = (cur[12] || axY <= -ANALOG_DEADZONE) ? -1 : ((cur[13] || axY >= ANALOG_DEADZONE) ? 1 : 0);

      const rep = gpRepeat[id] || (gpRepeat[id] = { dx: 0, nx: 0, dy: 0, ny: 0 });
      if (dirX !== rep.dx) {
        rep.dx = dirX;
        if (dirX !== 0) { rep.nx = nowMs + REPEAT_INITIAL_MS; onAction(id, name, dirX < 0 ? 'LEFT' : 'RIGHT'); }
      } else if (dirX !== 0 && nowMs >= rep.nx) {
        rep.nx = nowMs + REPEAT_INTERVAL_MS;
        onAction(id, name, dirX < 0 ? 'LEFT' : 'RIGHT');
      }
      if (dirY !== rep.dy) {
        rep.dy = dirY;
        if (dirY !== 0) { rep.ny = nowMs + REPEAT_INITIAL_MS; onAction(id, name, dirY < 0 ? 'UP' : 'DOWN'); }
      } else if (dirY !== 0 && nowMs >= rep.ny) {
        rep.ny = nowMs + REPEAT_INTERVAL_MS;
        onAction(id, name, dirY < 0 ? 'UP' : 'DOWN');
      }
      gpPrevBtns[id] = cur;
    }
    btnPadInfo.textContent = `🎮 ${connected}`;
  }

  // --- Keyboard & Pointer Controls ---
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(k)) e.preventDefault();
    if (k === 'ArrowLeft' || k.toLowerCase() === 'a') onAction('kbd', 'TASTATUR', 'LEFT');
    else if (k === 'ArrowRight' || k.toLowerCase() === 'd') onAction('kbd', 'TASTATUR', 'RIGHT');
    else if (k === 'ArrowUp' || k.toLowerCase() === 'w') onAction('kbd', 'TASTATUR', 'UP');
    else if (k === 'ArrowDown' || k.toLowerCase() === 's') onAction('kbd', 'TASTATUR', 'DOWN');
    else if (k === ' ' || k === 'Enter') onAction('kbd', 'TASTATUR', 'CONFIRM');
    else if (k.toLowerCase() === 'x') onAction('kbd', 'TASTATUR', 'X');
    else if (k.toLowerCase() === 'y' || k.toLowerCase() === 'r') onAction('kbd', 'TASTATUR', 'Y');
    else if (k.toLowerCase() === 'b') onAction('kbd', 'TASTATUR', 'B');
    else if (k.toLowerCase() === 'q') onAction('kbd', 'TASTATUR', 'L1');
    else if (k.toLowerCase() === 'e') onAction('kbd', 'TASTATUR', 'R1');
    else if (k === 'Escape' || k.toLowerCase() === 'p') onAction('kbd', 'TASTATUR', 'START');
  });

  canvas.addEventListener('click', (e) => {
    unlockAudio();
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);

    // Check explicit UI hitboxes first
    for (const hb of uiHitBoxes) {
      if (mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h) {
        hb.onClick();
        return;
      }
    }

    if (phase === 'PLAYING') {
      if (currentMode().id === 'COOP' && coopLastRect && coopBoard) {
        const p1 = activeBoards.find(b => b.slot.kind === 'HUMAN');
        if (p1 && mx >= coopLastRect.gridLeft && mx <= coopLastRect.gridLeft + coopLastRect.gridW && my >= coopLastRect.playTop && my <= coopLastRect.playBottom) {
          const rawCol = Math.floor((mx - coopLastRect.gridLeft) / coopLastRect.tileSize);
          if (rawCol >= 0 && rawCol < COOP_COLUMNS) {
            p1.cursor = rawCol;
            shootColumn(p1);
          }
        }
      } else {
        const p1 = lastBoardRects.find(r => r.board.slot.kind === 'HUMAN');
        if (p1 && mx >= p1.gridLeft && mx <= p1.gridLeft + p1.gridW && my >= p1.playTop && my <= p1.playBottom) {
          const rawCol = Math.floor((mx - p1.gridLeft) / p1.tileSize);
          if (rawCol >= 0 && rawCol < COLUMNS) {
            p1.board.cursor = p1.board.mirrorTimer > 0 ? (COLUMNS - 1 - rawCol) : rawCol;
            shootColumn(p1.board);
          }
        }
      }
    } else if (phase === 'TITLE' || phase === 'MATCH_OVER') {
      onAction('kbd', 'TASTATUR', 'CONFIRM');
    }
  });

  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    canvas.focus();
  });
  btnMute.addEventListener('click', () => {
    muted = !muted;
    btnMute.textContent = muted ? '🔇 Ton' : '🔊 Ton';
    canvas.focus();
  });

  // --- Bot AI ---
  function updateBot(b, dt) {
    const modeId = currentMode().id;
    if (!b.slot.kind.startsWith('BOT') || b.eliminated || b.finished) return;
    if (modeId === 'COOP') {
      if (!coopBoard || coopBoard.stun > 0 || coopBoard.finished) return;
      if (coopBoard.deadlocked) {
        b.botDeadlockTimer += dt;
        if (b.botDeadlockTimer >= 1.2) resetPlayerBoard(b);
        return;
      }
      b.botDeadlockTimer = 0;
      b.botCooldown -= dt;
      if (b.botCooldown > 0) return;

      const isMed = b.slot.kind === 'BOT_MEDIUM';
      const playable = [];
      for (let c = 0; c < COOP_COLUMNS; c++) if (coopBoard.cols[c].length) playable.push(c);
      if (!playable.length) return;

      const target = coopBoard.held.length ? coopBoard.held[0].dish : null;
      let targetCol = b.cursor;
      if (target !== null) {
        const matches = playable.filter(c => {
          const cl = coopBoard.cols[c];
          return cl[cl.length - 1] === target;
        });
        targetCol = matches.length
          ? matches.sort((a, z) => Math.abs(a - b.cursor) - Math.abs(z - b.cursor))[0]
          : playable[Math.floor(Math.random() * playable.length)];
        // If no matching tile is exposed right now, don't blindly sabotage the team!
        if (!matches.length) { b.botCooldown = 0.25; return; }
      } else {
        let found = -1;
        for (let d = 0; d < DISHES.length; d++) {
          let cnt = 0, fc = -1;
          for (const c of playable) {
            for (let r = coopBoard.cols[c].length - 1; r >= 0; r--) {
              if (coopBoard.cols[c][r] === d) { cnt++; if (fc < 0) fc = c; } else break;
            }
          }
          if (cnt >= 3) { found = fc; break; }
        }
        targetCol = found >= 0 ? found : playable[Math.floor(Math.random() * playable.length)];
      }
      if (b.cursor < targetCol) { moveCursor(b, 1); b.botCooldown = isMed ? 0.22 : 0.36; }
      else if (b.cursor > targetCol) { moveCursor(b, -1); b.botCooldown = isMed ? 0.22 : 0.36; }
      else { shootColumn(b); b.botCooldown = isMed ? 0.42 : 0.65; }
      return;
    }

    if (b.stun > 0) return;
    if (modeId !== 'BATTLE' && modeId !== 'ELIM' && modeId !== 'ORDER' && b.deadlocked) {
      b.botDeadlockTimer += dt;
      if (b.botDeadlockTimer >= 1.1) resetPlayerBoard(b);
      return;
    }
    b.botDeadlockTimer = 0;
    if (modeId === 'CHAOS' && b.heldBooster) {
      b.botBoosterDelay -= dt;
      if (b.botBoosterDelay <= 0) activateBooster(b);
    }
    b.botCooldown -= dt;
    if (b.botCooldown > 0) return;

    const isMed = b.slot.kind === 'BOT_MEDIUM';
    const frozen = b.frozenTimer > 0 ? b.frozenCol : -1;
    const playable = [];
    for (let c = 0; c < COLUMNS; c++) if (b.cols[c].length && c !== frozen) playable.push(c);
    if (!playable.length) return;

    const target = b.held.length ? b.held[0].dish : null;
    let targetCol = b.cursor;
    if (target !== null) {
      const matches = playable.filter(c => {
        const cl = b.cols[c];
        return cl[cl.length - 1] === target;
      });
      targetCol = matches.length
        ? matches.sort((a, z) => Math.abs(a - b.cursor) - Math.abs(z - b.cursor))[0]
        : playable[Math.floor(Math.random() * playable.length)];
    } else {
      let found = -1;
      // In ORDER mode, prefer an immediately available trio matching an active order
      if (modeId === 'ORDER') {
        for (const d of orderTargets) {
          let cnt = 0, fc = -1;
          for (const c of playable) {
            for (let r = b.cols[c].length - 1; r >= 0; r--) {
              if (b.cols[c][r] === d) { cnt++; if (fc < 0) fc = c; } else break;
            }
          }
          if (cnt >= 3) { found = fc; break; }
        }
      }
      if (found < 0) {
        for (let d = 0; d < DISHES.length; d++) {
          let cnt = 0, fc = -1;
          for (const c of playable) {
            for (let r = b.cols[c].length - 1; r >= 0; r--) {
              if (b.cols[c][r] === d) { cnt++; if (fc < 0) fc = c; } else break;
            }
          }
          if (cnt >= 3) { found = fc; break; }
        }
      }
      targetCol = found >= 0 ? found : playable.slice().sort((a, z) => b.cols[z].length - b.cols[a].length)[0];
    }

    if (b.cursor < targetCol) { moveCursor(b, 1); b.botCooldown = isMed ? 0.18 : 0.30; }
    else if (b.cursor > targetCol) { moveCursor(b, -1); b.botCooldown = isMed ? 0.18 : 0.30; }
    else { shootColumn(b); b.botCooldown = isMed ? 0.32 : 0.50; }
  }

  // --- Drawing Helpers ---
  function roundRect(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawComicPanel(x, y, w, h, r, fill, outline, shadow = 6, lw = 3) {
    ctx.fillStyle = C.ink;
    roundRect(x + shadow, y + shadow, w, h, r); ctx.fill();
    ctx.fillStyle = fill;
    roundRect(x, y, w, h, r); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = lw;
    roundRect(x, y, w, h, r); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    roundRect(x, y, w, h, r); ctx.stroke();
  }

  function drawBg(w, h, dimAlpha) {
    if (bgImg.complete && bgImg.naturalWidth > 0) {
      const scale = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight);
      const sw = bgImg.naturalWidth * scale;
      const sh = bgImg.naturalHeight * scale;
      ctx.drawImage(bgImg, (w - sw) / 2, (h - sh) / 2, sw, sh);
    } else {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = `rgba(28,31,35,${dimAlpha})`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  }

  function drawPortrait(charIdx, x, y, w, h, r, faceCrop = false, dimmed = false) {
    const ch = CHARACTERS[charIdx];
    const im = charImgs[ch.id];
    ctx.save();
    roundRect(x, y, w, h, r); ctx.clip();
    ctx.fillStyle = '#2E3339';
    ctx.fillRect(x, y, w, h);
    if (im && im.complete && im.naturalWidth > 0) {
      if (faceCrop) {
        const cw = im.naturalWidth * 0.62;
        const sx = (im.naturalWidth - cw) / 2;
        const sy = im.naturalHeight * 0.05;
        ctx.drawImage(im, sx, sy, cw, cw, x, y, w, h);
      } else {
        const sr = im.naturalWidth / im.naturalHeight;
        const dr = w / h;
        let dw = w, dh = h, dx = x, dy = y;
        if (sr > dr) { dh = w / sr; dy = y + (h - dh) / 2; }
        else { dw = h * sr; dx = x + (w - dw) / 2; }
        ctx.drawImage(im, dx, dy, dw, dh);
      }
    }
    if (dimmed) {
      ctx.fillStyle = 'rgba(28,31,35,0.56)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4;
    roundRect(x, y, w, h, r); ctx.stroke();
  }

  function drawAnimatedAvatar(b, x, y, size) {
    const phaseOff = b.slot.index * 1.7;
    const cx = x + size / 2;
    const cy = y + size / 2;
    let ox = 0, oy = 0, rot = 0, sx = 1, sy = 1;
    let ringColor = null;
    let ringAlpha = 0;

    if (b.eliminated) {
      oy = size * 0.04;
      rot = -0.06;
    } else if (b.finished) {
      const hop = Math.abs(Math.sin(animTime * 6.5 + phaseOff));
      oy = -hop * size * 0.14;
      rot = Math.sin(animTime * 6.5 + phaseOff) * 0.09;
      sx = 1 + (0.5 - hop) * 0.06;
      sy = 1 + (hop - 0.5) * 0.07;
      ringColor = C.highlightGold;
      ringAlpha = 0.55 + 0.35 * hop;
    } else if (b.stun > 0 || (b.charMood === 'hurt' && b.charMoodTimer > 0)) {
      const t = b.stun > 0 ? Math.min(1, b.stun / 0.25) : Math.min(1, b.charMoodTimer / 0.25);
      ox = Math.sin(animTime * 58 + phaseOff) * size * 0.055 * t;
      oy = size * 0.025 * t;
      rot = Math.sin(animTime * 42 + phaseOff) * 0.075 * t;
      sx = 1 + 0.045 * t;
      sy = 1 - 0.055 * t;
    } else if (b.charMood === 'happy' && b.charMoodTimer > 0) {
      const p = b.charMoodTimer / 0.72;
      const bounce = Math.abs(Math.sin((1 - p) * Math.PI * 2.5));
      const boost = Math.min(1.5, 1 + (b.combo - 1) * 0.22);
      oy = -bounce * size * 0.13 * p * boost;
      rot = Math.sin(animTime * 18 + phaseOff) * 0.09 * p;
      sx = 1 - bounce * 0.05 * p + 0.04 * p;
      sy = 1 + bounce * 0.07 * p + 0.04 * p;
      ringColor = b.combo > 1 ? C.highlightGold : C.ochre;
      ringAlpha = 0.65 * p;
    } else if (b.charMood === 'pick' && b.charMoodTimer > 0) {
      const p = b.charMoodTimer / 0.24;
      const hop = Math.sin(p * Math.PI);
      oy = -hop * size * 0.08;
      sx = 1 + hop * 0.04;
      sy = 1 + hop * 0.05;
      rot = (b.held.length % 2 === 1 ? 1 : -1) * hop * 0.055;
    } else {
      // Dezentes Atmen & leichtes Wippen im Spiel
      const breath = Math.sin(animTime * 2.8 + phaseOff);
      oy = breath * size * 0.032;
      rot = Math.sin(animTime * 1.6 + phaseOff) * 0.032;
      sx = 1 + breath * 0.018;
      sy = 1 - breath * 0.018;
    }

    ctx.save();
    ctx.translate(cx + ox, cy + oy);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    if (ringColor && ringAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = ringAlpha;
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = Math.max(2.5, size * 0.085);
      roundRect(-size / 2 - 2, -size / 2 - 2, size + 4, size + 4, 10);
      ctx.stroke();
      ctx.restore();
    }

    drawPortrait(b.slot.charIdx, -size / 2, -size / 2, size, size, 8, true, b.eliminated);

    // Schand-Accessoires bei Fehler-Streak (Schweiß & Wasabi-Dampf)
    if (!b.eliminated && !b.finished && b.errorStreak >= 2) {
      const dropY = -size * 0.24 + ((animTime * 22 + phaseOff) % (size * 0.34));
      ctx.fillStyle = '#81D4FA';
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, size * 0.032);
      ctx.beginPath();
      ctx.moveTo(size * 0.36, dropY - size * 0.11);
      ctx.quadraticCurveTo(size * 0.46, dropY + size * 0.04, size * 0.36, dropY + size * 0.08);
      ctx.quadraticCurveTo(size * 0.26, dropY + size * 0.04, size * 0.36, dropY - size * 0.11);
      ctx.fill();
      ctx.stroke();
    }
    if (!b.eliminated && !b.finished && b.errorStreak >= 3) {
      // Dampfstrahlen aus beiden Ohren
      [-1, 1].forEach(dir => {
        for (let k = 0; k < 2; k++) {
          const p = (animTime * 2.4 + k * 0.5) % 1;
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.fillStyle = C.paperLight;
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = Math.max(1, size * 0.025);
          const px = dir * (size * 0.48 + p * size * 0.28);
          const py = -size * 0.05 - p * size * 0.22;
          const pr = size * (0.08 + p * 0.08);
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      // Rotes Comic-Ärger-Kreuz oben links
      ctx.save();
      ctx.translate(-size * 0.32, -size * 0.34);
      ctx.strokeStyle = '#E53935';
      ctx.lineWidth = Math.max(2, size * 0.06);
      ctx.lineCap = 'round';
      const s = size * 0.09;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.35); ctx.quadraticCurveTo(-s * 0.2, -s * 0.2, -s * 0.35, -s);
      ctx.moveTo(s, -s * 0.35); ctx.quadraticCurveTo(s * 0.2, -s * 0.2, s * 0.35, -s);
      ctx.moveTo(-s, s * 0.35); ctx.quadraticCurveTo(-s * 0.2, s * 0.2, -s * 0.35, s);
      ctx.moveTo(s, s * 0.35); ctx.quadraticCurveTo(s * 0.2, s * 0.2, s * 0.35, s);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSpeechBubble(text, anchorX, anchorY, kind, alpha, minX, maxX) {
    if (!text || alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const fontSize = Math.max(10, Math.min(14, (maxX - minX) * 0.042));
    ctx.font = `bold ${fontSize}px sans-serif`;
    const tw = ctx.measureText(text).width;
    const bw = Math.min(maxX - minX - 8, tw + 18);
    const bh = fontSize + 12;
    const bx = Math.max(minX + 4, Math.min(maxX - bw - 4, anchorX - bw * 0.25));
    const by = Math.max(6, anchorY - bh - 8);
    const bg = kind === 'error' || kind === 'sabotage' ? '#FFF3E0' : (kind === 'win' ? '#FFF8E1' : C.paperLight);
    const stroke = kind === 'error' || kind === 'sabotage' ? C.terracotta : (kind === 'win' ? C.ochre : C.ink);

    // Comic-Schatten
    ctx.fillStyle = C.ink;
    roundRect(bx + 2.5, by + 2.5, bw, bh, 9); ctx.fill();
    // Blase
    ctx.fillStyle = bg;
    roundRect(bx, by, bw, bh, 9); ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    roundRect(bx, by, bw, bh, 9); ctx.stroke();

    // Kleines Schwänzchen zum Avatar
    const tailX = Math.max(bx + 10, Math.min(bx + bw - 10, anchorX));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(tailX - 5, by + bh - 1);
    ctx.lineTo(tailX + 2, by + bh + 6);
    ctx.lineTo(tailX + 5, by + bh - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tailX - 5, by + bh - 1);
    ctx.lineTo(tailX + 2, by + bh + 6);
    ctx.lineTo(tailX + 5, by + bh - 1);
    ctx.stroke();

    ctx.fillStyle = C.ink;
    ctx.textAlign = 'center';
    ctx.fillText(text, bx + bw / 2, by + bh * 0.68, bw - 10);
    ctx.restore();
  }

  function drawMysteryTile(x, y, size, opts = {}) {
    const pad = size * 0.05;
    const r = size * 0.17;
    const sh = Math.max(2, size * 0.055);
    const rx = x + pad, ry = y + pad, rw = size - pad * 2 - sh * 0.35, rh = size - pad * 2 - sh * 0.35;

    ctx.fillStyle = C.ink; roundRect(rx + sh, ry + sh, rw, rh, r); ctx.fill();
    ctx.fillStyle = '#455A64'; roundRect(rx, ry, rw, rh, r); ctx.fill();
    ctx.fillStyle = '#546E7A'; roundRect(rx + rw * 0.08, ry + rh * 0.08, rw * 0.84, rh * 0.72, r * 0.7); ctx.fill();
    ctx.strokeStyle = opts.highlight ? C.paperLight : C.ink;
    ctx.lineWidth = opts.highlight ? Math.max(2.5, size * 0.068) : Math.max(1.8, size * 0.044);
    roundRect(rx, ry, rw, rh, r); ctx.stroke();

    ctx.fillStyle = C.beige;
    ctx.font = `bold ${Math.max(12, rw * 0.56)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('?', rx + rw / 2, ry + rh * 0.68);
  }

  function drawCatPaw(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(animTime * 22) * 0.18);
    // Weißer Pfoten-Arm
    ctx.fillStyle = C.paperLight;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(2.2, size * 0.06);
    roundRect(-size * 0.42, -size * 0.15, size * 0.84, size * 1.15, size * 0.4);
    ctx.fill();
    ctx.stroke();
    // Goldener Glückskatzen-Glöckchen-Ring
    ctx.fillStyle = '#E53935';
    roundRect(-size * 0.44, size * 0.38, size * 0.88, size * 0.16, size * 0.07);
    ctx.fill();
    ctx.stroke();
    // Rosa Ballen
    ctx.fillStyle = '#F48FB1';
    ctx.beginPath(); ctx.ellipse(0, size * 0.12, size * 0.19, size * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    [[-0.2, -0.02], [0, -0.07], [0.2, -0.02]].forEach(([ox, oy]) => {
      ctx.beginPath(); ctx.arc(ox * size, oy * size, size * 0.075, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawDishTile(dishId, x, y, size, opts = {}) {
    const d = DISHES[dishId];
    const pad = size * 0.05;
    const r = size * 0.17;
    const sh = Math.max(2, size * 0.055);
    const rx = x + pad, ry = y + pad, rw = size - pad * 2 - sh * 0.35, rh = size - pad * 2 - sh * 0.35;

    ctx.fillStyle = C.ink; roundRect(rx + sh, ry + sh, rw, rh, r); ctx.fill();
    ctx.fillStyle = d.bg; roundRect(rx, ry, rw, rh, r); ctx.fill();
    ctx.save();
    roundRect(rx, ry, rw, rh, r); ctx.clip();
    ctx.fillStyle = d.shadow;
    ctx.fillRect(rx, ry + rh * 0.78, rw, rh * 0.24);
    ctx.fillRect(rx + rw * 0.86, ry, rw * 0.16, rh);
    ctx.fillStyle = 'rgba(245,239,226,0.18)';
    ctx.fillRect(rx, ry, rw, rh * 0.16);
    ctx.restore();

    drawDishIcon(dishId, rx + rw / 2, ry + rh / 2 - size * 0.02, rw * 0.78);

    if (opts.match) {
      ctx.strokeStyle = Math.sin(animTime * 8) > 0 ? C.highlightGold : C.beige;
      ctx.lineWidth = Math.max(2.5, size * 0.075);
      roundRect(rx, ry, rw, rh, r); ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, size * 0.032);
      roundRect(rx, ry, rw, rh, r); ctx.stroke();
    } else if (opts.highlight) {
      ctx.strokeStyle = C.paperLight; ctx.lineWidth = Math.max(2.5, size * 0.068);
      roundRect(rx, ry, rw, rh, r); ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, size * 0.032);
      roundRect(rx, ry, rw, rh, r); ctx.stroke();
    } else {
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.8, size * 0.044);
      roundRect(rx, ry, rw, rh, r); ctx.stroke();
    }
    if (opts.dimmed) {
      ctx.fillStyle = 'rgba(31,34,38,0.52)';
      roundRect(rx, ry, rw, rh, r); ctx.fill();
    }
  }

  function drawDishIcon(id, cx, cy, s) {
    const u = s / 100;
    const inkW = Math.max(1.4, 3.4 * u);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (id === 0) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2.8, 8 * u);
      ctx.beginPath(); ctx.moveTo(cx + 8 * u, cy - 6 * u); ctx.lineTo(cx + 44 * u, cy - 27 * u); ctx.stroke();
      ctx.strokeStyle = C.wood; ctx.lineWidth = Math.max(1.5, 3.6 * u);
      ctx.beginPath(); ctx.moveTo(cx + 8 * u, cy - 6 * u); ctx.lineTo(cx + 44 * u, cy - 27 * u); ctx.stroke();
      ctx.fillStyle = '#D8B76A';
      ctx.beginPath(); ctx.ellipse(cx, cy - 1.5 * u, 34 * u, 13.5 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = inkW; ctx.stroke();
      ctx.fillStyle = C.paperLight;
      ctx.beginPath(); ctx.ellipse(cx - 15 * u, cy - 11.5 * u, 13 * u, 10.5 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D47A5E';
      ctx.beginPath(); ctx.arc(cx - 15 * u, cy - 11.5 * u, 5.8 * u, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 38 * u, cy - 2 * u); ctx.lineTo(cx + 38 * u, cy - 2 * u);
      ctx.bezierCurveTo(cx + 36 * u, cy + 31 * u, cx + 20 * u, cy + 39 * u, cx, cy + 39 * u);
      ctx.bezierCurveTo(cx - 20 * u, cy + 39 * u, cx - 36 * u, cy + 31 * u, cx - 38 * u, cy - 2 * u); ctx.closePath();
      ctx.fillStyle = C.beige; ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.dustyBlue; roundRect(cx - 39 * u, cy - 4 * u, 78 * u, 9 * u, 2.5 * u); ctx.fill(); ctx.stroke();
    } else if (id === 1) {
      ctx.fillStyle = C.nori;
      ctx.beginPath(); ctx.ellipse(cx, cy + 7 * u, 42 * u, 33 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = inkW; ctx.stroke();
      ctx.fillStyle = '#2E343A';
      ctx.beginPath(); ctx.ellipse(cx, cy - 7 * u, 42 * u, 33 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.paperLight;
      ctx.beginPath(); ctx.ellipse(cx, cy - 6.5 * u, 32 * u, 24.5 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#738C74';
      ctx.beginPath(); ctx.ellipse(cx, cy - 6 * u, 18 * u, 13 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D47A5E'; roundRect(cx - 15 * u, cy - 17 * u, 28 * u, 21 * u, 7 * u); ctx.fill(); ctx.stroke();
    } else if (id === 2) {
      ctx.beginPath();
      ctx.moveTo(cx - 43 * u, cy + 14 * u);
      ctx.bezierCurveTo(cx - 41 * u, cy - 27 * u, cx - 18 * u, cy - 37 * u, cx, cy - 35 * u);
      ctx.bezierCurveTo(cx + 18 * u, cy - 37 * u, cx + 41 * u, cy - 27 * u, cx + 43 * u, cy + 14 * u);
      ctx.quadraticCurveTo(cx, cy + 31 * u, cx - 43 * u, cy + 14 * u); ctx.closePath();
      ctx.fillStyle = C.beige; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#B07E4A'; ctx.fillRect(cx - 46 * u, cy + 8 * u, 92 * u, 28 * u); ctx.restore();
      ctx.strokeStyle = C.ink; ctx.lineWidth = inkW; ctx.stroke();
      ctx.lineWidth = Math.max(1.2, 2.8 * u);
      for (let i = -2; i <= 2; i++) {
        const fx = cx + i * 12 * u, fy = cy - 29 * u + Math.abs(i) * 4.5 * u;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx - 2 * u, fy + 12 * u, fx + i * 1.5 * u, fy + 21 * u); ctx.stroke();
      }
    } else if (id === 3) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3.5, 11 * u);
      ctx.beginPath(); ctx.moveTo(cx + 4 * u, cy + 2 * u); ctx.lineTo(cx + 18 * u, cy - 44 * u); ctx.stroke();
      ctx.strokeStyle = C.highlightGold; ctx.lineWidth = Math.max(2, 5.5 * u);
      ctx.beginPath(); ctx.moveTo(cx + 4 * u, cy + 2 * u); ctx.lineTo(cx + 18 * u, cy - 44 * u); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 28 * u, cy - 16 * u); ctx.lineTo(cx + 28 * u, cy - 16 * u);
      ctx.lineTo(cx + 20 * u, cy + 39 * u); ctx.lineTo(cx - 20 * u, cy + 39 * u); ctx.closePath();
      ctx.fillStyle = '#9EB88E'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = C.paperLight; ctx.fillRect(cx - 30 * u, cy - 16 * u, 60 * u, 12 * u); ctx.restore();
      ctx.fillStyle = C.nori;
      [[-10.5, 29, 5], [0, 30.5, 5.2], [10.5, 28.5, 4.8], [-4.8, 20, 4.6], [5.8, 19.5, 4.6]].forEach(([px, py, pr]) => {
        ctx.beginPath(); ctx.arc(cx + px * u, cy + py * u, pr * u, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = C.beige; roundRect(cx - 32 * u, cy - 21 * u, 64 * u, 9 * u, 4 * u); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = inkW * 0.9; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 28 * u, cy - 16 * u); ctx.lineTo(cx + 28 * u, cy - 16 * u);
      ctx.lineTo(cx + 20 * u, cy + 39 * u); ctx.lineTo(cx - 20 * u, cy + 39 * u); ctx.closePath();
      ctx.lineWidth = inkW; ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 39 * u);
      ctx.bezierCurveTo(cx + 18 * u, cy - 39 * u, cx + 43 * u, cy + 8 * u, cx + 41 * u, cy + 25 * u);
      ctx.bezierCurveTo(cx + 39 * u, cy + 38 * u, cx + 22 * u, cy + 39 * u, cx, cy + 39 * u);
      ctx.bezierCurveTo(cx - 22 * u, cy + 39 * u, cx - 39 * u, cy + 38 * u, cx - 41 * u, cy + 25 * u);
      ctx.bezierCurveTo(cx - 43 * u, cy + 8 * u, cx - 18 * u, cy - 39 * u, cx, cy - 39 * u); ctx.closePath();
      ctx.fillStyle = C.paperLight; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = C.nori; roundRect(cx - 18 * u, cy + 7 * u, 36 * u, 33 * u, 2 * u); ctx.fill(); ctx.restore();
      ctx.strokeStyle = C.ink; ctx.lineWidth = inkW; ctx.stroke();
    }
    ctx.restore();
  }

  // --- Screens ---
  function drawTitle(w, h) {
    drawBg(w, h, 0.34);
    drawComicPanel(w * 0.16, h * 0.085, w * 0.68, h * 0.22, h * 0.025, 'rgba(42,47,53,0.93)', C.beigeMuted, 8, 3.5);
    ctx.fillStyle = C.dustyBlue;
    ctx.fillRect(w * 0.16 + 8, h * 0.085 + 8, w * 0.68 - 16, h * 0.024);

    ctx.textAlign = 'center';
    ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.095}px sans-serif`;
    ctx.fillText('BENTO DROP', w * 0.5, h * 0.215);
    ctx.fillStyle = C.ochre; ctx.font = `bold ${h * 0.028}px sans-serif`;
    ctx.fillText('4-SPIELER COUCH-PUZZLE  ·  ONIGIRI-TAL EDITION', w * 0.5, h * 0.272);

    const marginX = w * 0.030, gap = w * 0.009;
    const cw = (w - marginX * 2 - gap * (CHARACTERS.length - 1)) / CHARACTERS.length;
    const ch = Math.min(h * 0.38, cw * 1.62);
    const ct = h * 0.355 + (h * 0.38 - ch) / 2;
    CHARACTERS.forEach((char, i) => {
      const bob = Math.sin(animTime * 2.2 + i * 0.7) * h * 0.006;
      const cx = marginX + i * (cw + gap);
      drawComicPanel(cx, ct + bob, cw, ch, 12, 'rgba(38,42,47,0.93)', char.accent, 5, 3);
      drawPortrait(i, cx + 6, ct + bob + 6, cw - 12, ch - h * 0.062, 8, false, false);
      ctx.fillStyle = C.beige; ctx.font = `bold ${Math.max(10, cw * 0.092)}px sans-serif`;
      ctx.fillText(char.name, cx + cw / 2, ct + bob + ch - h * 0.020, cw - 10);
    });

    const bw = w * 0.42, bh = h * 0.105, bx = (w - bw) / 2, by = h * 0.79;
    drawComicPanel(bx, by, bw, bh, bh * 0.22, C.terracotta, Math.sin(animTime * 4) > 0 ? C.beige : C.ochre, 7, 4);
    ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.04}px sans-serif`;
    ctx.fillText('A / START  ·  IN DIE LOBBY', w * 0.5, by + bh * 0.62);
    uiHitBoxes.push({ x: bx, y: by, w: bw, h: bh, onClick: () => onAction('kbd', 'TASTATUR', 'CONFIRM') });
  }

  function drawWrappedText(text, cx, startY, maxWidth, lineHeight, maxLines = 2) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) break;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    // Append any remaining words onto the last line if truncated
    const usedWords = lines.join(' ').split(' ').filter(Boolean).length;
    if (usedWords < words.length && lines.length > 0) {
      lines[lines.length - 1] = lines[lines.length - 1] + ' ' + words.slice(usedWords).join(' ');
    }
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, cx, startY + idx * lineHeight, maxWidth);
    });
  }

  function drawLobby(w, h) {
    drawBg(w, h, 0.46);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.05}px sans-serif`;
    ctx.fillText('CHARAKTERWAHL & LOBBY', w * 0.5, h * 0.07);

    const mw = w * 0.78, mh = h * 0.168, mx0 = (w - mw) / 2, my0 = h * 0.092;
    drawComicPanel(mx0, my0, mw, mh, h * 0.02, 'rgba(42,47,53,0.95)', C.ochre, 6, 3);

    // Subtle colored top accent bar
    ctx.fillStyle = C.dustyBlue;
    roundRect(mx0 + 10, my0 + 8, mw - 20, h * 0.008, 4); ctx.fill();

    // Left / Right mode arrows
    const arrowW = mw * 0.09;
    ctx.fillStyle = C.ochre; ctx.font = `bold ${h * 0.044}px sans-serif`;
    ctx.fillText('◀', mx0 + arrowW * 0.5, my0 + mh * 0.44);
    ctx.fillText('▶', mx0 + mw - arrowW * 0.5, my0 + mh * 0.44);

    // Mode Title + Goal
    const mode = currentMode();
    const goal = mode.id === 'SOLO' ? `   ·   LEVEL ${soloLevel}` : `   ·   ZIEL: ${roundsToWin} SIEGE`;
    ctx.fillStyle = C.ochre; ctx.font = `bold ${h * 0.036}px sans-serif`;
    ctx.fillText(`${mode.title}${goal}`, w * 0.5, my0 + mh * 0.34, mw - arrowW * 2 - 20);

    // Mode Subtitle
    ctx.fillStyle = C.paperLight; ctx.font = `bold ${h * 0.022}px sans-serif`;
    ctx.fillText(mode.subtitle, w * 0.5, my0 + mh * 0.54, mw - arrowW * 2 - 20);

    // Mode Explanation (Description)
    ctx.fillStyle = C.beigeMuted; ctx.font = `${h * 0.0195}px sans-serif`;
    drawWrappedText(mode.description, w * 0.5, my0 + mh * 0.72, mw - arrowW * 2 - 12, h * 0.025, 2);

    // Dots indicator for modes
    const dotGap = Math.max(12, w * 0.014);
    const dotStartX = w * 0.5 - ((MODES.length - 1) * dotGap) / 2;
    const dotY = my0 + mh - h * 0.013;
    MODES.forEach((m, idx) => {
      const active = idx === modeIdx;
      ctx.beginPath();
      ctx.arc(dotStartX + idx * dotGap, dotY, active ? Math.max(4.5, h * 0.007) : Math.max(3, h * 0.0045), 0, Math.PI * 2);
      ctx.fillStyle = active ? C.ochre : 'rgba(201,191,169,0.35)';
      ctx.fill();
    });

    // Click left/right side of mode card to switch prev/next mode
    uiHitBoxes.push({
      x: mx0, y: my0, w: mw * 0.3, h: mh,
      onClick: () => { modeIdx = (modeIdx - 1 + MODES.length) % MODES.length; sfx.move(); }
    });
    uiHitBoxes.push({
      x: mx0 + mw * 0.3, y: my0, w: mw * 0.7, h: mh,
      onClick: () => { modeIdx = (modeIdx + 1) % MODES.length; sfx.move(); }
    });

    const marginX = w * 0.042, gap = w * 0.022;
    const sw = (w - marginX * 2 - gap * 3) / 4;
    const st = h * 0.285, sh = h * 0.468;
    slots.forEach((s, i) => {
      const sx = marginX + i * (sw + gap);
      const active = s.kind !== 'EMPTY';
      drawComicPanel(sx, st, sw, sh, h * 0.02, active ? 'rgba(42,47,53,0.94)' : 'rgba(32,36,40,0.8)', active ? s.accentColor : C.lineSubtle, 6, active ? 4.5 : 2.5);
      ctx.fillStyle = active ? s.accentColor : '#383E45';
      roundRect(sx + 10, st + 10, sw - 20, sh * 0.115, 9); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.stroke();
      const role = s.kind === 'EMPTY' ? 'FREI' : (s.kind === 'HUMAN' ? s.deviceName : (s.kind === 'BOT_EASY' ? 'KI · EINFACH' : 'KI · MITTEL'));
      ctx.fillStyle = C.beige; ctx.font = `bold ${Math.max(13, sh * 0.056)}px sans-serif`;
      ctx.fillText(`${s.label} · ${role}`, sx + sw / 2, st + 10 + sh * 0.075);

      drawPortrait(s.charIdx, sx + sw * 0.1, st + sh * 0.155, sw * 0.8, sh * 0.585, 10, false, !active);
      if (s.kind === 'HUMAN') {
        ctx.fillStyle = C.ochre; ctx.font = `bold ${h * 0.036}px sans-serif`;
        ctx.fillText('◀', sx + sw * 0.055, st + sh * 0.47);
        ctx.fillText('▶', sx + sw * 0.945, st + sh * 0.47);
      }

      ctx.fillStyle = active ? C.beige : '#8D959E';
      ctx.font = `bold ${Math.max(14, sw * 0.082)}px sans-serif`;
      ctx.fillText(CHARACTERS[s.charIdx].name, sx + sw / 2, st + sh * 0.855);
      ctx.fillStyle = C.beigeMuted; ctx.font = `${h * 0.02}px sans-serif`;
      ctx.fillText(s.kind === 'EMPTY' ? 'A: Beitreten · Klick: Bot' : (s.kind === 'HUMAN' ? '◀/▶ Figur · B Verlassen' : 'Klick / X: Bot wechseln'), sx + sw / 2, st + sh * 0.94);

      uiHitBoxes.push({
        x: sx, y: st, w: sw, h: sh,
        onClick: () => {
          if (s.kind === 'HUMAN') { s.charIdx = (s.charIdx + 1) % CHARACTERS.length; sfx.move(); }
          else {
            s.kind = s.kind === 'EMPTY' ? 'BOT_EASY' : (s.kind === 'BOT_EASY' ? 'BOT_MEDIUM' : 'EMPTY');
            sfx.ui();
          }
        }
      });
    });

    const bw = w * 0.52, bh = h * 0.09, bx = (w - bw) / 2, by = h * 0.785;
    drawComicPanel(bx, by, bw, bh, bh * 0.22, canStartMatch() ? C.sage : C.panelDark, canStartMatch() ? C.beige : C.beigeMuted, 6, 3.5);
    ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.034}px sans-serif`;
    ctx.fillText(canStartMatch() ? `START · SPIEL BEGINNEN (${activeSlotCount()} SPIELER)` : `MIND. ${currentMode().minPlayers} SPIELER ODER BOT NÖTIG`, w * 0.5, by + bh * 0.62);
    if (canStartMatch()) {
      uiHitBoxes.push({ x: bx, y: by, w: bw, h: bh, onClick: () => startNewMatch() });
    }

    ctx.fillStyle = C.beige; ctx.font = `${h * 0.02}px sans-serif`;
    ctx.fillText(
      mode.id === 'SOLO'
        ? 'A: Beitreten  ·  ◀/▶ Figur  ·  Y / Klick: Modus  ·  ▲/▼: Level'
        : 'A: Beitreten  ·  ◀/▶ Figur  ·  X: KI-Bot  ·  Y / Klick: Modus  ·  ▲/▼: Siege (5/7/9)',
      w * 0.5,
      h * 0.938
    );
  }

  function drawCoopBoard(w, h, topY, availH) {
    if (!coopBoard) return;
    const cb = coopBoard;
    const stunFade = cb.stun > 0 ? Math.min(1, cb.stun / 0.25) : 0;
    const sx = (cb.shake > 0 ? (Math.random() * 2 - 1) * (cb.shake / SHAKE_DURATION) * w * 0.015 : 0)
      + (cb.stun > 0 ? Math.sin(animTime * 68) * w * 0.004 * stunFade : 0);
    const sy = cb.stun > 0 ? Math.cos(animTime * 54) * h * 0.003 * stunFade : 0;

    ctx.save();
    ctx.translate(sx, sy);

    // Side player badges (left = P1/P3, right = P2/P4)
    const panelW = Math.min(w * 0.72, availH * 1.15);
    const panelH = availH;
    const px = (w - panelW) / 2;
    const py = topY;

    drawComicPanel(px, py, panelW, panelH, 16, 'rgba(42,47,53,0.94)', cb.finished ? C.ochre : C.sage, 7, 3.5);

    // Header showing team members and remaining tiles
    const hdrH = panelH * 0.115;
    ctx.fillStyle = C.panelDark; roundRect(px + 6, py + 6, panelW - 12, hdrH - 6, 10); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();

    const avSize = Math.max(26, hdrH - 18);
    let ax = px + 14;
    activeBoards.forEach(pb => {
      drawAnimatedAvatar(pb, ax, py + 10, avSize);
      // Tiny label dot
      ctx.fillStyle = pb.slot.accentColor;
      roundRect(ax, py + 10 + avSize - 12, 24, 13, 4); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = C.paperLight; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(pb.slot.label, ax + 12, py + 10 + avSize - 2);
      if (pb.quipTimer > 0 && pb.quipText) {
        drawSpeechBubble(pb.quipText, ax + avSize * 0.5, py + 8, pb.quipKind, Math.min(1, pb.quipTimer / 0.35), px, px + panelW);
      }
      ax += avSize + 10;
    });

    const rest = cb.cols.reduce((s, c) => s + c.length, 0) + cb.held.length;
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ochre;
    ctx.font = `bold ${Math.max(14, hdrH * 0.30)}px sans-serif`;
    ctx.fillText(`TEAM-SIEGE: ${coopRoundWins}/${roundsToWin}`, px + panelW * 0.62, py + hdrH * 0.58);

    ctx.textAlign = 'right';
    ctx.fillStyle = C.beige;
    ctx.font = `bold ${Math.max(15, hdrH * 0.34)}px sans-serif`;
    ctx.fillText(`${rest} ÜBRIG`, px + panelW - 18, py + hdrH * 0.58);

    // Play grid (7 columns)
    const playTop = py + hdrH + panelH * 0.02;
    const shooterH = panelH * 0.19;
    const playBottom = py + panelH - shooterH;
    const playW = panelW * 0.92;
    const playH = playBottom - playTop;
    const tileSize = Math.min(playW / COOP_COLUMNS, playH / (DANGER_ROWS + 0.35));
    const gridW = tileSize * COOP_COLUMNS;
    const gridLeft = px + (panelW - gridW) / 2;
    coopLastRect = { gridLeft, gridW, playTop, playBottom, tileSize };

    // Column stripes + highlight any column hovered by a player
    for (let c = 0; c < COOP_COLUMNS; c++) {
      ctx.fillStyle = c % 2 === 0 ? 'rgba(237,226,204,0.06)' : 'rgba(21,23,26,0.12)';
      ctx.fillRect(gridLeft + c * tileSize + 1, playTop, tileSize - 2, playH);
    }
    activeBoards.forEach(pb => {
      ctx.fillStyle = pb.slot.accentColor + '33';
      ctx.fillRect(gridLeft + pb.cursor * tileSize + 1, playTop, tileSize - 2, playH);
    });

    const target = cb.held.length ? cb.held[0].dish : null;
    for (let c = 0; c < COOP_COLUMNS; c++) {
      const list = cb.cols[c];
      for (let r = 0; r < list.length; r++) {
        const isBot = r === list.length - 1;
        const hovered = isBot && activeBoards.some(pb => pb.cursor === c);
        drawDishTile(list[r], gridLeft + c * tileSize, playTop + r * tileSize, tileSize, {
          highlight: hovered && target === null,
          match: isBot && target !== null && list[r] === target,
          dimmed: isBot && target !== null && list[r] !== target
        });
      }
    }

    // Shots, particles, texts
    cb.shots.forEach(s => {
      const yPos = playTop + (s.fromY + (s.toY - s.fromY) * s.p) * playH;
      drawDishTile(s.dish, gridLeft + s.col * tileSize + tileSize * 0.12, yPos, tileSize * 0.76, { highlight: true });
    });
    cb.particles.forEach(p => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(gridLeft + p.x * gridW, playTop + p.y * playH, p.size * tileSize * (p.steam ? 1.4 - a * 0.4 : 1), 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    cb.texts.forEach(t => {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = `bold ${Math.max(13, tileSize * 0.44)}px sans-serif`;
      ctx.fillStyle = C.ink; ctx.fillText(t.text, gridLeft + t.x * gridW + 2, playTop + t.y * playH + 2);
      ctx.fillStyle = t.color; ctx.fillText(t.text, gridLeft + t.x * gridW, playTop + t.y * playH);
    });
    ctx.globalAlpha = 1;

    // Draw each player's colored cursor indicator below the grid
    const curY = playBottom + shooterH * 0.18;
    const colOffsets = new Array(COOP_COLUMNS).fill(0);
    activeBoards.forEach(pb => {
      const idxInCol = colOffsets[pb.cursor]++;
      const cx = gridLeft + (pb.cursor + 0.5) * tileSize;
      const offX = (idxInCol - 0.0) * 18;
      // Upward triangle pointer
      ctx.fillStyle = pb.slot.accentColor;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + offX, playBottom - 2);
      ctx.lineTo(cx + offX - 9, playBottom + 14);
      ctx.lineTo(cx + offX + 9, playBottom + 14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Player pill badge
      const bw = 28, bh = 17;
      ctx.fillStyle = pb.slot.accentColor;
      roundRect(cx + offX - bw / 2, curY + idxInCol * 19, bw, bh, 5); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = C.paperLight; ctx.font = 'bold 11px sans-serif';
      ctx.fillText(pb.slot.label, cx + offX, curY + idxInCol * 19 + 13);
    });

    // Shared 3-slot Team Tray centered at bottom
    const tw = Math.min(panelW * 0.42, tileSize * 2.7), th = shooterH * 0.62;
    const tx = px + (panelW - tw) / 2, ty = py + panelH - th - 10;
    drawComicPanel(tx, ty, tw, th, 12, C.panel, cb.stun > 0 ? C.terracotta : C.ochre, 4, 2.8);
    const ss = Math.min(th * 0.76, (tw - 28) / 3), sg = 8;
    const stx = tx + (tw - (ss * 3 + sg * 2)) / 2, sty = ty + (th - ss) / 2;
    for (let i = 0; i < 3; i++) {
      const slotX = stx + i * (ss + sg);
      if (i < cb.held.length) drawDishTile(cb.held[i].dish, slotX, sty, ss, { highlight: true });
      else {
        ctx.fillStyle = '#1D2024'; roundRect(slotX + 2, sty + 2, ss - 4, ss - 4, ss * 0.15); ctx.fill();
        ctx.strokeStyle = C.beigeShadow; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }

    if (cb.stun > 0) {
      ctx.fillStyle = 'rgba(184,90,74,0.14)';
      roundRect(px, py, panelW, panelH, 16); ctx.fill();
      ctx.strokeStyle = C.terracotta; ctx.lineWidth = 4; ctx.stroke();
    } else if (cb.deadlocked && !cb.finished) {
      drawComicPanel(px + panelW * 0.2, playTop + playH * 0.34, panelW * 0.6, playH * 0.28, 12, C.terracotta, C.ochre, 5, 3);
      ctx.fillStyle = C.beige; ctx.font = `bold ${Math.max(18, panelW * 0.04)}px sans-serif`;
      ctx.fillText('TEAM-SACKGASSE!', px + panelW / 2, playTop + playH * 0.46);
      ctx.font = `${Math.max(13, panelW * 0.022)}px sans-serif`;
      ctx.fillText('A / Y für Team-Neustart', px + panelW / 2, playTop + playH * 0.56);
    }

    ctx.restore();
  }

  function drawGameplay(w, h) {
    drawBg(w, h, 0.58);
    const modeId = currentMode().id;
    const topH = h * 0.086;
    ctx.fillStyle = 'rgba(35,39,44,0.94)'; ctx.fillRect(0, 0, w, topH);
    ctx.strokeStyle = C.beigeMuted; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, topH - 2); ctx.lineTo(w, topH - 2); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, topH + 1); ctx.lineTo(w, topH + 1); ctx.stroke();

    ctx.textAlign = 'center'; ctx.fillStyle = C.ochre; ctx.font = `bold ${h * 0.030}px sans-serif`;
    const head = modeId === 'SOLO'
      ? `SOLO-PUZZLE  ·  LEVEL ${soloLevel}`
      : (modeId === 'COOP'
        ? `BENTO-TEAM  ·  RUNDE ${roundNumber}  ·  ZIEL: ${roundsToWin} SIEGE`
        : `${currentMode().title}  ·  RUNDE ${roundNumber}  ·  ZIEL: ${roundsToWin} SIEGE`);
    ctx.fillText(head, w * 0.5, topH * 0.62);

    // Mode-specific left pill timer/indicator in top bar
    if (modeId === 'SWAP') {
      const secs = Math.max(0, Math.ceil(swapTimer));
      const urgent = swapTimer <= 3.0;
      const pillW = Math.max(135, w * 0.145), pillH = topH * 0.64;
      const px = w * 0.02, py = (topH - pillH) / 2;
      ctx.fillStyle = urgent ? C.terracotta : C.dustyBlue;
      roundRect(px, py, pillW, pillH, pillH / 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.paperLight; ctx.font = `bold ${Math.max(12, h * 0.023)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`TAUSCH: ${secs}s →`, px + pillW / 2, py + pillH * 0.66);
    } else if (modeId === 'ELIM') {
      const secs = Math.max(0, Math.ceil(elimWaveTimer));
      const urgent = elimWaveTimer <= 4.0;
      const pillW = Math.max(160, w * 0.17), pillH = topH * 0.64;
      const px = w * 0.02, py = (topH - pillH) / 2;
      ctx.fillStyle = urgent ? C.terracotta : C.ochre;
      roundRect(px, py, pillW, pillH, pillH / 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = urgent ? C.paperLight : C.ink; ctx.font = `bold ${Math.max(12, h * 0.023)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`WELLE ${elimWaveNum} · ${secs}s`, px + pillW / 2, py + pillH * 0.66);
    }

    ctx.textAlign = 'right'; ctx.fillStyle = C.beigeMuted; ctx.font = `${h * 0.020}px sans-serif`;
    ctx.fillText(
      (modeId === 'BATTLE' || modeId === 'ELIM')
        ? 'START: Pause'
        : (modeId === 'CHAOS' ? 'X / Q / E: Booster  ·  Y / R: Reset  ·  START: Pause' : 'Y / R: Board-Reset  ·  START: Pause'),
      w - w * 0.025,
      topH * 0.62
    );
    ctx.textAlign = 'center';

    let contentTop = topH + h * 0.018;

    // ORDER mode: prominent active orders bar
    if (modeId === 'ORDER') {
      const obH = h * 0.088;
      const obW = Math.min(w * 0.62, 560);
      const obX = (w - obW) / 2;
      const obY = contentTop;
      const pulse = orderFlash > 0 ? 1 : 0;
      drawComicPanel(obX, obY, obW, obH, 12, 'rgba(35,39,44,0.95)', pulse ? C.highlightGold : C.ochre, 4, pulse ? 4 : 2.8);
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ochre;
      ctx.font = `bold ${Math.max(13, h * 0.024)}px sans-serif`;
      ctx.fillText('BESTELLUNG:', obX + 18, obY + obH * 0.44);
      ctx.fillStyle = C.beigeMuted;
      ctx.font = `${Math.max(11, h * 0.018)}px sans-serif`;
      ctx.fillText(`Ziel: ${ORDER_GOAL} Bons`, obX + 18, obY + obH * 0.74);

      const tileSz = obH - 14;
      orderTargets.forEach((dId, idx) => {
        const tx = obX + obW * 0.43 + idx * (tileSz + 110);
        drawDishTile(dId, tx, obY + 7, tileSz, { highlight: true });
        ctx.textAlign = 'left';
        ctx.fillStyle = C.paperLight;
        ctx.font = `bold ${Math.max(12, h * 0.023)}px sans-serif`;
        ctx.fillText(DISHES[dId].name, tx + tileSz + 10, obY + obH * 0.58);
      });
      contentTop += obH + h * 0.016;
    }

    const n = activeBoards.length;
    if (!n) return;
    const rh = h - contentTop - h * 0.024;
    if (modeId === 'COOP') {
      lastBoardRects = [];
      drawCoopBoard(w, h, contentTop, rh);
    } else {
      coopLastRect = null;
      const padX = n === 1 ? w * 0.25 : (n === 2 ? w * 0.09 : (n === 3 ? w * 0.04 : w * 0.022));
      const gap = n === 1 ? 0 : (n === 2 ? w * 0.055 : (n === 3 ? w * 0.032 : w * 0.02));
      const rw = (w - padX * 2 - gap * (n - 1)) / n;
      lastBoardRects = [];

      activeBoards.forEach((b, i) => drawBoard(b, padX + i * (rw + gap), contentTop, rw, rh));

      // Draw SWAP rotation arrows between boards briefly on swap
      if (modeId === 'SWAP' && swapFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, swapFlash / 0.35);
        ctx.font = `bold ${Math.max(24, h * 0.065)}px sans-serif`;
        ctx.textAlign = 'center';
        for (let i = 0; i < n - 1; i++) {
          const ax = padX + i * (rw + gap) + rw + gap / 2;
          const ay = contentTop + rh * 0.45;
          ctx.fillStyle = C.ink; ctx.fillText('→', ax + 3, ay + 3);
          ctx.fillStyle = C.highlightGold; ctx.fillText('→', ax, ay);
        }
        ctx.restore();
      }
    }

    if (phase === 'COUNTDOWN') {
      ctx.fillStyle = 'rgba(21,23,26,0.45)'; ctx.fillRect(0, 0, w, h);
      const subLbl = currentMode().id === 'SOLO' ? `LEVEL ${soloLevel}` : `RUNDE ${roundNumber}`;
      ctx.textAlign = 'center';
      ctx.font = `bold ${h * 0.048}px sans-serif`;
      ctx.fillStyle = C.ink; ctx.fillText(subLbl, w * 0.5 + 3, h * 0.34 + 3);
      ctx.fillStyle = C.beige; ctx.fillText(subLbl, w * 0.5, h * 0.34);
      const lbl = countdownNum <= 0 ? 'LOS!' : String(countdownNum);
      ctx.font = `bold ${h * 0.22}px sans-serif`;
      ctx.fillStyle = C.ink; ctx.fillText(lbl, w * 0.5 + 6, h * 0.58 + 6);
      ctx.fillStyle = countdownNum <= 0 ? C.sage : C.ochre; ctx.fillText(lbl, w * 0.5, h * 0.58);
      if (currentMode().id !== 'SOLO' && pendingHandicap && pendingHandicapSlot) {
        const streak = Math.max(1, pendingHandicapStreak);
        const bw = Math.min(w * 0.78, h * 1.05), bh = h * 0.082;
        const bx = (w - bw) / 2, by = h * 0.68;
        drawComicPanel(bx, by, bw, bh, 12, C.terracotta, C.ochre, 5, 3);
        ctx.fillStyle = C.beige;
        ctx.font = `bold ${h * 0.027}px sans-serif`;
        const streakTag = streak >= 2 ? ` (STUFE ${streak})` : '';
        const hText = `HANDICAP ${CHARACTERS[pendingHandicapSlot.charIdx].name}${streakTag}: ${handicapLabel(pendingHandicap, currentMode().id, streak)}  ·  ${handicapShort(pendingHandicap, currentMode().id, streak)}`;
        ctx.fillText(hText, w * 0.5, by + bh * 0.64);
      }
    } else if (phase === 'PAUSED') {
      ctx.fillStyle = 'rgba(21,23,26,0.72)'; ctx.fillRect(0, 0, w, h);
      const pw = w * 0.44, ph = h * 0.5, px = (w - pw) / 2, py = (h - ph) / 2;
      drawComicPanel(px, py, pw, ph, 18, C.panel, C.ochre, 8, 3.5);
      ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.062}px sans-serif`;
      ctx.fillText('PAUSE', w * 0.5, py + h * 0.09);
      pauseItems.forEach((lbl, idx) => {
        const bx = px + pw * 0.12, bw = pw * 0.76, bh = h * 0.088, by = py + h * 0.14 + idx * (bh + h * 0.024);
        drawComicPanel(bx, by, bw, bh, 10, idx === pauseIdx ? C.dustyBlue : C.panelDark, idx === pauseIdx ? C.beige : C.lineSubtle, 4, 2.5);
        ctx.fillStyle = C.beige; ctx.font = `bold ${h * 0.034}px sans-serif`;
        ctx.fillText(lbl, bx + bw / 2, by + bh * 0.63);
        uiHitBoxes.push({ x: bx, y: by, w: bw, h: bh, onClick: () => { pauseIdx = idx; onAction('kbd', 'TASTATUR', 'CONFIRM'); } });
      });
    } else if (phase === 'ROUND_OVER' || phase === 'MATCH_OVER') {
      ctx.fillStyle = 'rgba(21,23,26,0.72)'; ctx.fillRect(0, 0, w, h);
      const isMatch = phase === 'MATCH_OVER';
      const hasAwards = isMatch && matchAwards.length > 0;
      const pw = w * (isMatch ? 0.78 : 0.60), ph = h * (isMatch ? 0.72 : 0.52);
      const px = (w - pw) / 2, py = (h - ph) / 2;
      drawComicPanel(px, py, pw, ph, 20, C.panel, C.ochre, 9, 4.5);
      if (lastWinner) {
        const pr = { x: px + 26, y: py + 26, w: ph * (hasAwards ? 0.44 : 0.62), h: ph * (hasAwards ? 0.72 : 1) - (hasAwards ? 0 : 52) };
        drawPortrait(lastWinner.charIdx, pr.x, pr.y, pr.w, pr.h, 14, false, false);
        const tx = (pr.x + pr.w + px + pw) / 2;
        ctx.textAlign = 'center';
        ctx.fillStyle = C.ochre; ctx.font = `bold ${h * (isMatch ? 0.052 : 0.044)}px sans-serif`;
        const winTitle = isMatch
          ? (currentMode().id === 'COOP' ? 'TEAM-CHAMPIONS!' : 'CHAMPION!')
          : (currentMode().id === 'SOLO'
            ? `LEVEL ${soloLevel} GESCHAFFT!`
            : (currentMode().id === 'COOP' ? 'TEAM-SIEG!' : CHARACTERS[lastWinner.charIdx].name));
        ctx.fillText(winTitle, tx, py + ph * (hasAwards ? 0.16 : 0.28));
        ctx.fillStyle = C.beige; ctx.font = `bold ${h * (isMatch ? 0.036 : 0.03)}px sans-serif`;
        const winSub = isMatch
          ? (currentMode().id === 'COOP' ? `${activeBoards.length} Spieler · ${coopRoundWins} Siege` : CHARACTERS[lastWinner.charIdx].name)
          : (currentMode().id === 'SOLO'
            ? CHARACTERS[lastWinner.charIdx].name
            : (currentMode().id === 'COOP'
              ? `Runde ${roundNumber} gemeinsam geschafft (${coopRoundWins}/${roundsToWin})`
              : `gewinnt Runde ${roundNumber} (${lastWinner.roundWins}/${roundsToWin})`));
        ctx.fillText(winSub, tx, py + ph * (hasAwards ? 0.26 : 0.42));
        if (hasAwards) {
          const awAreaX = pr.x + pr.w + 22;
          const awAreaW = px + pw - awAreaX - 24;
          const cols = matchAwards.length <= 2 ? matchAwards.length : 2;
          const rows = Math.ceil(matchAwards.length / cols);
          const gapX = 12, gapY = 10;
          const cardW = (awAreaW - gapX * (cols - 1)) / cols;
          const cardH = Math.min(ph * 0.21, (ph * 0.42 - gapY * (rows - 1)) / rows);
          const startY = py + ph * 0.31;
          matchAwards.forEach((aw, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const cx = awAreaX + col * (cardW + gapX);
            const cy = startY + row * (cardH + gapY);
            drawComicPanel(cx, cy, cardW, cardH, 10, C.panelDark, aw.slot.accentColor, 3, 2.2);
            const mini = Math.min(cardH - 14, 44);
            drawPortrait(aw.slot.charIdx, cx + 8, cy + (cardH - mini) / 2, mini, mini, 7, true, false);
            ctx.textAlign = 'left';
            ctx.fillStyle = C.highlightGold;
            ctx.font = `bold ${Math.max(10, Math.min(16, cardH * 0.25))}px sans-serif`;
            ctx.fillText(aw.title, cx + mini + 15, cy + cardH * 0.36, cardW - mini - 22);
            ctx.fillStyle = C.beige;
            ctx.font = `${Math.max(9, Math.min(13, cardH * 0.21))}px sans-serif`;
            ctx.fillText(`${CHARACTERS[aw.slot.charIdx].name} · ${aw.detail}`, cx + mini + 15, cy + cardH * 0.71, cardW - mini - 22);
          });
          ctx.textAlign = 'center';
        }
        if (!isMatch && currentMode().id !== 'SOLO' && pendingHandicap) {
          ctx.fillStyle = C.terracotta;
          ctx.font = `bold ${h * 0.025}px sans-serif`;
          const hint = pendingHandicapStreak >= 2 ? `Handicap nächste Runde (Stufe ${pendingHandicapStreak}): ???` : 'Handicap nächste Runde: ???';
          ctx.fillText(hint, tx, py + ph * 0.54);
        }
        ctx.fillStyle = C.sage; ctx.font = `bold ${h * 0.032}px sans-serif`;
        if (isMatch) {
          ctx.fillText('A / START · Revanche', tx, py + ph * 0.83);
        } else {
          const remaining = Math.max(0, Math.ceil(ROUND_OVER_DURATION - roundOverElapsed));
          ctx.fillText(currentMode().id === 'SOLO' ? `Nächstes Level in ${remaining}...` : `Nächste Runde in ${remaining}...`, tx, py + ph * 0.68);
          const barW = (px + pw - pr.x - pr.w - 48) * 0.82;
          const barH = Math.max(8, h * 0.016);
          const barX = tx - barW / 2;
          const barY = py + ph * 0.74;
          const prog = Math.max(0, Math.min(1, roundOverElapsed / ROUND_OVER_DURATION));
          ctx.fillStyle = C.panelDark;
          roundRect(barX, barY, barW, barH, barH / 2); ctx.fill();
          if (prog > 0) {
            ctx.fillStyle = C.ochre;
            roundRect(barX, barY, barW * prog, barH, barH / 2); ctx.fill();
          }
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
          roundRect(barX, barY, barW, barH, barH / 2); ctx.stroke();
        }
        ctx.fillStyle = C.beigeMuted; ctx.font = `${h * 0.023}px sans-serif`;
        ctx.fillText(isMatch ? 'B / Klick · Zurück' : 'B: Lobby', tx, py + ph * 0.92);
      }
    }
  }

  function drawSabotageSidebar(b, x, y, w, h) {
    if (w < 46 || h < 60) return;
    const history = b.sabotageHistory || [];
    const hasFresh = history.some(item => item.age < 0.7);
    const pad = Math.max(4, Math.min(8, w * 0.06));
    const headerH = Math.max(18, Math.min(24, w * 0.19));

    ctx.save();
    ctx.fillStyle = 'rgba(26, 29, 34, 0.72)';
    roundRect(x, y, w, h, 9);
    ctx.fill();
    ctx.strokeStyle = hasFresh ? C.highlightGold : C.lineSubtle;
    ctx.lineWidth = hasFresh ? 2.2 : 1.6;
    roundRect(x, y, w, h, 9);
    ctx.stroke();

    // Header
    ctx.fillStyle = C.panelDark;
    roundRect(x + 2, y + 2, w - 4, headerH, 7);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = hasFresh ? C.highlightGold : C.ochre;
    const headFont = Math.max(8, Math.min(11, w * 0.095));
    ctx.font = `bold ${headFont}px sans-serif`;
    ctx.fillText(w >= 96 ? 'VON GEGNERN' : 'ERHALTEN', x + w / 2, y + 2 + headerH * 0.68, w - 8);

    const listTop = y + headerH + pad + 2;
    const listH = h - headerH - pad * 2 - 2;
    if (!history.length) {
      ctx.fillStyle = 'rgba(201, 191, 169, 0.48)';
      const emptyFont = Math.max(8, Math.min(11, w * 0.095));
      ctx.font = `${emptyFont}px sans-serif`;
      ctx.textAlign = 'center';
      if (w >= 76) {
        ctx.fillText('Noch nichts', x + w / 2, listTop + Math.min(24, listH * 0.35), w - 10);
        ctx.fillText('erhalten', x + w / 2, listTop + Math.min(24, listH * 0.35) + emptyFont + 3, w - 10);
      } else {
        ctx.fillText('—', x + w / 2, listTop + Math.min(20, listH * 0.35));
      }
      ctx.restore();
      return;
    }

    const gap = Math.max(4, Math.min(7, h * 0.015));
    const maxCardH = w >= 100 ? 64 : 52;
    const cardH = Math.min(maxCardH, (listH - gap * 3) / 4);
    const titleFont = Math.max(9, Math.min(12, w * 0.105));
    const subFont = Math.max(7.5, Math.min(10, w * 0.082));
    const showDetail = w >= 78 && cardH >= 40;

    history.slice(0, 4).forEach((item, idx) => {
      const cy = listTop + idx * (cardH + gap);
      if (cy + cardH > y + h - 2) return;
      const cx = x + pad;
      const cw = w - pad * 2;
      const ratio = item.duration > 0 ? Math.max(0, Math.min(1, item.remaining / item.duration)) : 0;
      const fade = item.isInstant ? Math.min(1, item.remaining / 0.85) : 1;
      const freshPulse = item.age < 0.7 ? (1 - item.age / 0.7) : 0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fade));

      // Card body
      ctx.fillStyle = freshPulse > 0 ? 'rgba(54, 48, 42, 0.96)' : 'rgba(35, 39, 44, 0.94)';
      roundRect(cx, cy, cw, cardH, 6);
      ctx.fill();

      // Colored left accent stripe
      ctx.save();
      roundRect(cx, cy, cw, cardH, 6);
      ctx.clip();
      ctx.fillStyle = item.color;
      ctx.fillRect(cx, cy, Math.max(4, Math.min(6, cw * 0.055)), cardH);

      // Progress bar along bottom edge
      const barH = 3.5;
      ctx.fillStyle = 'rgba(21, 23, 26, 0.65)';
      ctx.fillRect(cx, cy + cardH - barH, cw, barH);
      ctx.fillStyle = item.color;
      ctx.fillRect(cx, cy + cardH - barH, cw * ratio, barH);
      ctx.restore();

      ctx.strokeStyle = freshPulse > 0.15 ? item.color : C.ink;
      ctx.lineWidth = freshPulse > 0.15 ? 2.2 : 1.6;
      roundRect(cx, cy, cw, cardH, 6);
      ctx.stroke();

      const textLeft = cx + Math.max(8, Math.min(10, cw * 0.09));
      const textRight = cx + cw - 7;
      const textW = Math.max(16, textRight - textLeft);

      // Line 1: Effect name + timer/charges
      ctx.textAlign = 'left';
      ctx.fillStyle = C.beige;
      ctx.font = `bold ${titleFont}px sans-serif`;
      const rightTag = item.boosterId === 'SLIPPERY_CHOPSTICKS' && b.slipCharges > 0
        ? `×${b.slipCharges}`
        : (item.isInstant ? 'NEU' : `${fmtDe(Math.max(0.1, item.remaining))}s`);
      ctx.font = `bold ${Math.max(7.5, titleFont - 1.5)}px sans-serif`;
      const tagW = ctx.measureText(rightTag).width + 2;
      ctx.font = `bold ${titleFont}px sans-serif`;
      ctx.fillText(item.label, textLeft, cy + cardH * (showDetail ? 0.30 : 0.42), Math.max(12, textW - tagW - 3));

      ctx.textAlign = 'right';
      ctx.fillStyle = item.isInstant ? C.highlightGold : C.beigeMuted;
      ctx.font = `bold ${Math.max(7.5, titleFont - 1.5)}px sans-serif`;
      ctx.fillText(rightTag, textRight, cy + cardH * (showDetail ? 0.30 : 0.42));

      // Line 2: Short effect description
      if (showDetail && item.detail) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#E0D6C3';
        ctx.font = `${subFont}px sans-serif`;
        ctx.fillText(item.detail, textLeft, cy + cardH * 0.56, textW);
      }

      // Line 3: Sender dot + name
      const dotR = Math.max(2.5, Math.min(3.5, subFont * 0.35));
      const senderY = cy + cardH * (showDetail ? 0.80 : 0.74);
      ctx.fillStyle = item.senderColor || C.ochre;
      ctx.beginPath();
      ctx.arc(textLeft + dotR, senderY - dotR * 0.8, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.beigeMuted;
      ctx.font = `${Math.max(7.5, subFont - 0.5)}px sans-serif`;
      ctx.fillText(`von ${item.senderName}`, textLeft + dotR * 2 + 4, senderY, Math.max(10, textW - dotR * 2 - 4));

      ctx.restore();
    });
    ctx.restore();
  }

  function drawBoard(b, rx, ry, rw, rh) {
    const stunFade = b.stun > 0 ? Math.min(1, b.stun / 0.25) : 0;
    const stunVibX = b.stun > 0 ? Math.sin(animTime * 68) * (rw * 0.0085) * stunFade : 0;
    const stunVibY = b.stun > 0 ? Math.cos(animTime * 54) * (rh * 0.0035) * stunFade : 0;
    const sx = (b.shake > 0 ? (Math.random() * 2 - 1) * (b.shake / SHAKE_DURATION) * rw * 0.03 : 0) + stunVibX;
    ctx.save(); ctx.translate(sx, stunVibY);
    drawComicPanel(rx, ry, rw, rh, 14, 'rgba(42,47,53,0.93)', b.eliminated ? C.terracotta : (b.finished ? C.ochre : b.slot.accentColor), 6, b.finished ? 4.5 : 3);

    const hdrH = rh * 0.115;
    ctx.fillStyle = C.panelDark; roundRect(rx + 6, ry + 6, rw - 12, hdrH - 6, 10); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();

    const avSize = Math.max(26, hdrH - 18);
    drawAnimatedAvatar(b, rx + 12, ry + 10, avSize);

    ctx.textAlign = 'left'; ctx.fillStyle = C.beige;
    ctx.font = `bold ${Math.max(11, Math.min(20, hdrH * 0.27))}px sans-serif`;
    ctx.fillText(CHARACTERS[b.slot.charIdx].name, rx + 20 + avSize, ry + hdrH * 0.42);
    if (currentMode().id === 'SOLO') {
      ctx.fillStyle = C.beigeMuted;
      ctx.font = `${Math.max(10, Math.min(16, hdrH * 0.23))}px sans-serif`;
      ctx.fillText(`${b.slot.label} · LVL ${soloLevel}`, rx + 20 + avSize, ry + hdrH * 0.78);
    } else {
      const pipStartX = rx + 20 + avSize;
      const pipY = ry + hdrH * 0.73;
      const availPipW = Math.max(40, rw - (20 + avSize) - Math.max(58, rw * 0.24));
      const pipStep = Math.min(Math.max(11, hdrH * 0.22), availPipW / (roundsToWin + 1.8));
      const pipR = Math.max(4.5, Math.min(hdrH * 0.105, pipStep * 0.39));
      for (let i = 0; i < roundsToWin; i++) {
        const px = pipStartX + pipR + i * pipStep;
        const won = i < b.slot.roundWins;
        ctx.beginPath();
        ctx.arc(px, pipY, pipR, 0, Math.PI * 2);
        ctx.fillStyle = won ? C.ochre : '#1D2024';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = won ? C.ink : C.beigeMuted;
        ctx.stroke();
        if (won) {
          ctx.beginPath();
          ctx.arc(px - pipR * 0.26, pipY - pipR * 0.26, pipR * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = C.highlightGold;
          ctx.fill();
        }
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ochre;
      ctx.font = `bold ${Math.max(11, Math.min(16, hdrH * 0.23))}px sans-serif`;
      ctx.fillText(`${b.slot.roundWins}/${roundsToWin}`, pipStartX + roundsToWin * pipStep + 5, pipY + Math.max(3.5, hdrH * 0.08));
    }

    const rest = b.cols.reduce((s, c) => s + c.length, 0) + b.held.length;
    ctx.textAlign = 'right';
    ctx.font = `bold ${Math.max(12, Math.min(20, hdrH * 0.29))}px sans-serif`;
    if (currentMode().id === 'ORDER') {
      ctx.fillStyle = C.highlightGold;
      ctx.fillText(`${b.ordersDone}/${ORDER_GOAL}`, rx + rw - 14, ry + hdrH * 0.50);
    } else if (currentMode().id === 'ELIM') {
      const alive = activeBoards.filter(x => !x.eliminated);
      const minW = alive.length ? Math.min(...alive.map(x => x.waveTrios)) : 0;
      const inDanger = !b.eliminated && alive.length >= 2 && b.waveTrios === minW;
      ctx.fillStyle = inDanger ? C.terracotta : C.beige;
      ctx.fillText(`${b.waveTrios} T`, rx + rw - 14, ry + hdrH * 0.50);
      if (inDanger) {
        ctx.font = `bold ${Math.max(9, Math.min(12, hdrH * 0.18))}px sans-serif`;
        ctx.fillStyle = '#FFAB91';
        ctx.fillText('GEFAHR!', rx + rw - 14, ry + hdrH * 0.80);
      }
    } else {
      ctx.fillStyle = C.beige;
      ctx.fillText(currentMode().id === 'BATTLE' ? `${b.score}` : `${rest}`, rx + rw - 14, ry + hdrH * 0.50);
    }

    const playTop = ry + hdrH + rh * 0.02, shooterH = rh * 0.17;
    const playBottom = ry + rh - shooterH, playH = playBottom - playTop;
    const isChaos = currentMode().id === 'CHAOS';
    let sideX = 0, sideW = 0, sideY = playTop, sideH = playH;
    let tileSize, gridW, gridLeft;
    if (isChaos) {
      const sideGap = Math.max(6, rw * 0.022);
      const leftPad = Math.max(14, rw * 0.045);
      const rightPad = Math.max(8, rw * 0.022);
      sideW = Math.max(68, Math.min(144, rw * 0.295));
      const availGridW = Math.max(120, rw - leftPad - sideW - sideGap - rightPad);
      tileSize = Math.min(availGridW / COLUMNS, playH / (DANGER_ROWS + 0.35));
      gridW = tileSize * COLUMNS;
      gridLeft = rx + leftPad + (availGridW - gridW) / 2;
      sideX = rx + rw - rightPad - sideW;
      sideY = b.handicap ? playTop + 22 : playTop;
      sideH = playBottom - sideY;
    } else {
      const playW = rw * 0.9;
      tileSize = Math.min(playW / COLUMNS, playH / (DANGER_ROWS + 0.35));
      gridW = tileSize * COLUMNS;
      gridLeft = rx + (rw - gridW) / 2;
    }
    lastBoardRects.push({ board: b, gridLeft, gridW, playTop, playBottom, tileSize });
    if (isChaos) {
      drawSabotageSidebar(b, sideX, sideY, sideW, sideH);
    }

    const mirrored = b.mirrorTimer > 0 && !b.eliminated && !b.finished;
    const visualCol = c => mirrored ? (COLUMNS - 1 - c) : c;
    const visCursor = visualCol(b.cursor);

    for (let c = 0; c < COLUMNS; c++) {
      ctx.fillStyle = c === visCursor ? 'rgba(127,160,178,0.18)' : (c % 2 === 0 ? 'rgba(237,226,204,0.06)' : 'rgba(21,23,26,0.12)');
      ctx.fillRect(gridLeft + c * tileSize + 1, playTop, tileSize - 2, playH);
    }

    const pushPx = currentMode().id === 'BATTLE' ? b.pushOffset * tileSize * 0.25 : 0;
    const target = b.held.length ? b.held[0].dish : null;
    const mystery = b.mysteryTimer > 0 && !b.eliminated && !b.finished;
    for (let c = 0; c < COLUMNS; c++) {
      const vc = visualCol(c);
      const list = b.cols[c];
      for (let r = 0; r < list.length; r++) {
        const isBot = r === list.length - 1;
        if (mystery) {
          drawMysteryTile(gridLeft + vc * tileSize, playTop + r * tileSize + pushPx, tileSize, {
            highlight: isBot && c === b.cursor
          });
        } else {
          drawDishTile(list[r], gridLeft + vc * tileSize, playTop + r * tileSize + pushPx, tileSize, {
            highlight: isBot && c === b.cursor && target === null,
            match: isBot && target !== null && list[r] === target,
            dimmed: isBot && target !== null && list[r] !== target
          });
        }
      }
    }

    if (b.handicap && b.handicap.id === 'STEAM_FOG' && !b.eliminated && !b.finished) {
      const streak = Math.max(1, b.handicapStreak || 1);
      ctx.save();
      for (let c = 0; c < COLUMNS; c++) {
        const list = b.cols[c];
        if (list.length <= 1) continue;
        const fogH = (list.length - 1) * tileSize;
        ctx.fillStyle = `rgba(237,226,204,${handicapFogOverlay(streak)})`;
        ctx.fillRect(gridLeft + visualCol(c) * tileSize + 2, playTop + pushPx, tileSize - 4, fogH);
      }
      ctx.fillStyle = `rgba(237,226,204,${handicapFogPuffAlpha(streak)})`;
      const puffCount = handicapFogPuffCount(streak);
      const puffScale = 0.48 + (handicapTier(streak) - 1) * 0.08;
      for (let i = 0; i < puffCount; i++) {
        const fx = gridLeft + (((i / puffCount) * 0.88 + 0.06 + Math.sin(animTime * 0.9 + i * 1.4) * 0.06) * gridW);
        const fy = playTop + tileSize * (0.75 + (i % 3) * 1.15) + Math.cos(animTime * 1.1 + i) * tileSize * 0.22;
        ctx.beginPath();
        ctx.arc(fx, fy, tileSize * (puffScale + (i % 2) * 0.16), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (b.frozenTimer > 0 && b.frozenCol >= 0 && b.frozenCol < COLUMNS && !b.eliminated && !b.finished) {
      const colLeft = gridLeft + visualCol(b.frozenCol) * tileSize;
      ctx.save();
      ctx.fillStyle = 'rgba(129, 212, 250, 0.50)';
      roundRect(colLeft + 2, playTop + pushPx, tileSize - 4, playH - pushPx, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(2, 136, 209, 0.90)'; ctx.lineWidth = 3;
      roundRect(colLeft + 2, playTop + pushPx, tileSize - 4, playH - pushPx, 8); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 2;
      const step = tileSize * 0.55;
      for (let fy = playTop + pushPx + step * 0.4; fy < playBottom; fy += step) {
        ctx.beginPath(); ctx.moveTo(colLeft + 6, fy); ctx.lineTo(colLeft + tileSize - 6, Math.max(playTop + pushPx, fy - tileSize * 0.35)); ctx.stroke();
      }
      ctx.restore();
    }

    if (b.soyTimer > 0 && !b.eliminated && !b.finished) {
      const a = 0.74 * Math.min(1, b.soyTimer / 1.2);
      ctx.save();
      ctx.fillStyle = `rgba(46, 24, 15, ${a})`;
      ctx.fillRect(gridLeft, playTop + tileSize * 0.6, gridW, playH - tileSize * 0.6);
      for (let i = 0; i < 7; i++) {
        const dx = gridLeft + (i + 0.5) * (gridW / 7);
        const dr = tileSize * (0.34 + (i % 2) * 0.14);
        const dy = playTop + tileSize * 0.6 + Math.sin(animTime * 2 + i) * 4;
        ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = `rgba(215, 204, 200, ${Math.max(0.7, a)})`;
      ctx.font = `bold ${Math.max(11, Math.min(16, tileSize * 0.34))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('SOJA-KLECKS', gridLeft + gridW / 2, playBottom - tileSize * 0.35);
      ctx.restore();
    }

    if (b.bobaBlobs && b.bobaBlobs.length > 0 && !b.eliminated && !b.finished) {
      ctx.save();
      b.bobaBlobs.forEach(blob => {
        const popFade = Math.min(1, blob.life / 0.28);
        const wobble = 1 + 0.08 * Math.sin(animTime * 9 + blob.phase);
        const bx = gridLeft + blob.x * gridW;
        const by = playTop + blob.y * playH + Math.sin(animTime * 3 + blob.phase) * 3;
        const br = tileSize * blob.r * wobble * (0.65 + 0.35 * popFade);
        ctx.globalAlpha = 0.92 * popFade;
        ctx.fillStyle = '#2B1B17';
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Glanzpunkt
        ctx.fillStyle = 'rgba(255, 240, 225, 0.45)';
        ctx.beginPath(); ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.28, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    if (b.catPawTimer > 0 && !b.eliminated && !b.finished) {
      const p = 1 - b.catPawTimer / Math.max(0.01, b.catPawMax);
      const [cA, cB] = b.catPawCols || [0, 1];
      const xA = gridLeft + (visualCol(cA) + 0.5) * tileSize;
      const xB = gridLeft + (visualCol(cB) + 0.5) * tileSize;
      const pawX = xA + (xB - xA) * p;
      const pawY = playTop + Math.min(playH * 0.65, tileSize * 2.2) + Math.sin(p * Math.PI) * -tileSize * 0.35;
      drawCatPaw(pawX, pawY, tileSize * 1.1);
    }

    // Aktive Sabotage-Badges oben am Grid
    const activeBadges = [];
    if (b.invertTimer > 0) activeBadges.push({ text: '◀▶ INVERTIERT', bg: '#8E24AA' });
    if (mirrored) activeBadges.push({ text: '⇄ SPIEGEL', bg: '#3F51B5' });
    if (mystery) activeBadges.push({ text: '? DECKEL ZU', bg: '#546E7A' });
    if (b.slipTimer > 0 && b.slipCharges > 0) activeBadges.push({ text: `GLITSCH ×${b.slipCharges}`, bg: '#00838F' });

    if (b.invertTimer > 0 && !b.eliminated && !b.finished) {
      ctx.save();
      ctx.strokeStyle = `rgba(171, 71, 188, ${0.7 + 0.3 * Math.sin(animTime * 10)})`;
      ctx.lineWidth = 5;
      roundRect(gridLeft + 2, playTop + 2, gridW - 4, playH - 4, 8); ctx.stroke();
      ctx.restore();
    } else if (mirrored) {
      ctx.save();
      ctx.strokeStyle = `rgba(92, 107, 192, ${0.7 + 0.3 * Math.sin(animTime * 9)})`;
      ctx.lineWidth = 5;
      roundRect(gridLeft + 2, playTop + 2, gridW - 4, playH - 4, 8); ctx.stroke();
      ctx.restore();
    }
    if (activeBadges.length > 0 && !b.eliminated && !b.finished) {
      ctx.save();
      const bSize = Math.max(10, Math.min(13, hdrH * 0.19));
      ctx.font = `bold ${bSize}px sans-serif`;
      let by = playTop + 6;
      activeBadges.slice(0, 3).forEach(bg => {
        const bw = ctx.measureText(bg.text).width + 18;
        const bh = bSize + 9;
        const bx = gridLeft + (gridW - bw) / 2;
        ctx.fillStyle = bg.bg; roundRect(bx, by, bw, bh, bh / 2); ctx.fill();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; roundRect(bx, by, bw, bh, bh / 2); ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.textAlign = 'center';
        ctx.fillText(bg.text, bx + bw / 2, by + bh * 0.72);
        by += bh + 4;
      });
      ctx.restore();
    }

    if (b.handicap && !b.eliminated && !b.finished) {
      const tagText = handicapLabel(b.handicap, currentMode().id, Math.max(1, b.handicapStreak || 1));
      const tagFont = Math.max(9, Math.min(13, hdrH * 0.19));
      ctx.font = `bold ${tagFont}px sans-serif`;
      const tagW = Math.min(rw * 0.56, ctx.measureText(tagText).width + 16);
      const tagH = Math.max(15, tagFont + 6);
      const tagX = rx + rw - tagW - 10;
      const tagY = ry + hdrH + 4;
      ctx.fillStyle = C.terracotta;
      roundRect(tagX, tagY, tagW, tagH, tagH / 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
      roundRect(tagX, tagY, tagW, tagH, tagH / 2); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.beige;
      ctx.fillText(tagText, tagX + tagW / 2, tagY + tagH * 0.72);
    }

    if (currentMode().id === 'BATTLE') {
      const dy = playTop + (DANGER_ROWS - 1) * tileSize + tileSize * 0.96;
      ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = C.terracotta; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(gridLeft, dy); ctx.lineTo(gridLeft + gridW, dy); ctx.stroke(); ctx.restore();
      const bw = Math.max(5, rw * 0.024);
      ctx.fillStyle = C.panelDark; roundRect(rx + 6, playTop, bw, playH, bw / 2); ctx.fill();
      if (b.penalty > 0) {
        const fh = playH * Math.min(1, b.penalty);
        ctx.fillStyle = b.penalty > 0.72 ? C.terracotta : C.ochre;
        roundRect(rx + 6, playBottom - fh, bw, fh, bw / 2); ctx.fill();
      }
    } else if (currentMode().id === 'CHAOS') {
      const bw = Math.max(5, rw * 0.024);
      ctx.fillStyle = C.panelDark; roundRect(rx + 6, playTop, bw, playH, bw / 2); ctx.fill();
      const ratio = b.heldBooster ? 1 : Math.min(1, b.boosterCharge || 0);
      if (ratio > 0) {
        const fh = playH * ratio;
        ctx.fillStyle = b.heldBooster ? b.heldBooster.color : '#FFB300';
        roundRect(rx + 6, playBottom - fh, bw, fh, bw / 2); ctx.fill();
      }
      if (b.heldBooster && !b.eliminated && !b.finished) {
        const badgeText = `X: ${b.heldBooster.label}`;
        const bFont = Math.max(10, Math.min(15, hdrH * 0.21));
        ctx.font = `bold ${bFont}px sans-serif`;
        const pulse = 1 + 0.06 * Math.sin(animTime * 9);
        const bW = (ctx.measureText(badgeText).width + 20) * pulse;
        const bH = Math.max(18, bFont + 10) * pulse;
        const bX = rx + 10;
        const bY = ry + hdrH + 4;
        ctx.fillStyle = b.heldBooster.color;
        roundRect(bX, bY, bW, bH, bH / 2); ctx.fill();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8;
        roundRect(bX, bY, bW, bH, bH / 2); ctx.stroke();
        ctx.textAlign = 'center'; ctx.fillStyle = '#FFF';
        ctx.fillText(badgeText, bX + bW / 2, bY + bH * 0.72);
        if (b.slot.kind === 'HUMAN') {
          uiHitBoxes.push({ x: bX, y: bY, w: bW, h: bH, onClick: () => activateBooster(b) });
        }
      }
    }

    b.shots.forEach(s => {
      const sy = playTop + (s.fromY + (s.toY - s.fromY) * s.p) * playH;
      drawDishTile(s.dish, gridLeft + visualCol(s.col) * tileSize + tileSize * 0.12, sy, tileSize * 0.76, { highlight: true });
    });

    b.particles.forEach(p => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(gridLeft + p.x * gridW, playTop + p.y * playH, p.size * tileSize * (p.steam ? 1.4 - a * 0.4 : 1), 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    b.texts.forEach(t => {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = `bold ${Math.max(12, tileSize * 0.42)}px sans-serif`;
      ctx.fillStyle = C.ink; ctx.fillText(t.text, gridLeft + t.x * gridW + 2, playTop + t.y * playH + 2);
      ctx.fillStyle = t.color; ctx.fillText(t.text, gridLeft + t.x * gridW, playTop + t.y * playH);
    });
    ctx.globalAlpha = 1;

    // Chopstick Shooter
    const scx = gridLeft + visCursor * tileSize + tileSize / 2 + (b.stun > 0 ? Math.sin(animTime * 48) * tileSize * 0.08 : 0);
    const sy = playBottom + shooterH * 0.3;
    const spread = b.held.length ? 0.19 : 0.28;
    const chopColor = b.stun > 0 ? C.terracotta : (b.slipTimer > 0 && b.slipCharges > 0 ? '#4DD0E1' : C.wood);
    ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(5, tileSize * 0.14); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(scx - tileSize * 0.22, sy + tileSize * 0.22); ctx.lineTo(scx - tileSize * spread * 0.85, sy - tileSize * 0.4);
    ctx.moveTo(scx + tileSize * 0.22, sy + tileSize * 0.22); ctx.lineTo(scx + tileSize * spread * 0.85, sy - tileSize * 0.4); ctx.stroke();
    ctx.strokeStyle = chopColor; ctx.lineWidth = Math.max(2.5, tileSize * 0.075);
    ctx.beginPath(); ctx.moveTo(scx - tileSize * 0.22, sy + tileSize * 0.22); ctx.lineTo(scx - tileSize * spread * 0.85, sy - tileSize * 0.4);
    ctx.moveTo(scx + tileSize * 0.22, sy + tileSize * 0.22); ctx.lineTo(scx + tileSize * spread * 0.85, sy - tileSize * 0.4); ctx.stroke();

    const tw = tileSize * 1.62, th = tileSize * 0.6;
    drawComicPanel(scx - tw / 2, sy + tileSize * 0.07, tw, th, tileSize * 0.14, C.panel, b.stun > 0 ? C.terracotta : b.slot.accentColor, 3, 2.5);
    const ss = th * 0.74, sg = tw * 0.05;
    const stx = scx - (ss * 3 + sg * 2) / 2, sty = sy + tileSize * 0.07 + (th - ss) / 2;
    for (let i = 0; i < 3; i++) {
      const slotX = stx + i * (ss + sg);
      if (i < b.held.length) drawDishTile(b.held[i].dish, slotX, sty, ss, { highlight: true });
      else {
        ctx.fillStyle = '#1D2024'; roundRect(slotX + 2, sty + 2, ss - 4, ss - 4, ss * 0.15); ctx.fill();
        ctx.strokeStyle = C.beigeShadow; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }

    if (b.stun > 0) {
      const pulse = (0.5 + 0.5 * Math.sin(animTime * 16)) * stunFade;
      ctx.fillStyle = `rgba(184,90,74,${(0.05 + 0.06 * pulse).toFixed(3)})`;
      roundRect(rx, ry, rw, rh, 14); ctx.fill();
      ctx.strokeStyle = `rgba(184,90,74,${(0.31 + 0.27 * pulse).toFixed(3)})`;
      ctx.lineWidth = 3;
      roundRect(rx, ry, rw, rh, 14); ctx.stroke();
    } else if (currentMode().id !== 'BATTLE' && currentMode().id !== 'ELIM' && currentMode().id !== 'ORDER' && b.deadlocked && !b.finished) {
      drawComicPanel(rx + rw * 0.08, playTop + playH * 0.34, rw * 0.84, playH * 0.28, 12, C.terracotta, C.ochre, 5, 3);
      ctx.fillStyle = C.beige; ctx.font = `bold ${Math.max(16, rw * 0.072)}px sans-serif`;
      ctx.fillText('SACKGASSE!', rx + rw / 2, playTop + playH * 0.46);
      ctx.font = `${Math.max(11, rw * 0.04)}px sans-serif`;
      ctx.fillText('A / Y für Neustart', rx + rw / 2, playTop + playH * 0.55);
    }
    if (b.eliminated) {
      ctx.fillStyle = 'rgba(31,34,38,0.68)'; roundRect(rx, ry, rw, rh, 14); ctx.fill();
      ctx.fillStyle = C.terracotta; ctx.font = `bold ${Math.max(20, rw * 0.11)}px sans-serif`;
      ctx.fillText('RAUS!', rx + rw / 2, ry + rh * 0.52);
    }

    // Comic-Sprechblase über dem Charakter-Avatar
    if (b.quipTimer > 0 && b.quipText) {
      const qa = Math.min(1, b.quipTimer / 0.35);
      drawSpeechBubble(b.quipText, rx + 12 + avSize * 0.55, ry + 8, b.quipKind, qa, rx, rx + rw);
    }
    ctx.restore();
  }

  // --- Resize & Loop ---
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(640, Math.floor(r.width * dpr));
    canvas.height = Math.max(360, Math.floor(r.height * dpr));
  }
  window.addEventListener('resize', resize);
  resize();

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    animTime += dt;
    pollGamepads(ts);

    if (phase === 'COUNTDOWN') {
      countdownTimer -= dt;
      const tick = countdownTimer > 2.3 ? 3 : (countdownTimer > 1.3 ? 2 : (countdownTimer > 0.3 ? 1 : 0));
      if (tick < lastCountdownTick) { lastCountdownTick = tick; countdownNum = tick; sfx.countdown(tick === 0); }
      if (countdownTimer <= 0) phase = 'PLAYING';
    } else if (phase === 'ROUND_OVER' || phase === 'MATCH_OVER') {
      roundOverElapsed += dt;
      activeBoards.forEach(b => {
        if (b.stun > 0) b.stun = Math.max(0, b.stun - dt);
        if (b.shake > 0) b.shake = Math.max(0, b.shake - dt);
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
        if (b.charMoodTimer > 0) { b.charMoodTimer = Math.max(0, b.charMoodTimer - dt); if (b.charMoodTimer === 0) b.charMood = 'idle'; }
        if (b.quipTimer > 0) b.quipTimer = Math.max(0, b.quipTimer - dt);
        b.shots = b.shots.filter(s => { s.p += dt / 0.14; return s.p < 1; });
        b.particles = b.particles.filter(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.steam ? -0.14 : 0.65) * dt; return p.life > 0; });
        b.texts = b.texts.filter(t => { t.life -= dt; t.y += t.vy * dt; return t.life > 0; });
      });
      if (coopBoard) {
        if (coopBoard.stun > 0) coopBoard.stun = Math.max(0, coopBoard.stun - dt);
        if (coopBoard.shake > 0) coopBoard.shake = Math.max(0, coopBoard.shake - dt);
        if (coopBoard.flash > 0) coopBoard.flash = Math.max(0, coopBoard.flash - dt);
        coopBoard.shots = coopBoard.shots.filter(s => { s.p += dt / 0.14; return s.p < 1; });
        coopBoard.particles = coopBoard.particles.filter(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.steam ? -0.14 : 0.65) * dt; return p.life > 0; });
        coopBoard.texts = coopBoard.texts.filter(t => { t.life -= dt; t.y += t.vy * dt; return t.life > 0; });
      }
      if (phase === 'ROUND_OVER' && roundOverElapsed >= ROUND_OVER_DURATION) {
        if (currentMode().id === 'SOLO') soloLevel++; else roundNumber++;
        setupRound();
      }
    } else if (phase === 'PLAYING') {
      const modeId = currentMode().id;
      if (orderFlash > 0) orderFlash = Math.max(0, orderFlash - dt);
      if (swapFlash > 0) swapFlash = Math.max(0, swapFlash - dt);

      if (modeId === 'BATTLE') {
        battlePushTimer -= dt;
        const p = Math.max(0, Math.min(1, 1 - battlePushTimer / battlePushInterval));
        activeBoards.forEach(b => { if (!b.eliminated) b.pushOffset = p; });
        if (battlePushTimer <= 0) {
          battlePushInterval = Math.max(3.1, battlePushInterval - 0.18);
          battlePushTimer = battlePushInterval;
          activeBoards.forEach(b => pushBattleRow(b, false));
        }
      } else if (modeId === 'SWAP') {
        swapTimer -= dt;
        const tick = Math.ceil(swapTimer);
        if (tick <= 3 && tick >= 1 && tick < lastSwapTick) {
          lastSwapTick = tick;
          sfx.countdown(false);
        }
        if (swapTimer <= 0) {
          swapTimer = SWAP_INTERVAL;
          lastSwapTick = 4;
          rotateBoardsRight();
        }
      } else if (modeId === 'ELIM') {
        elimWaveTimer -= dt;
        const tick = Math.ceil(elimWaveTimer);
        if (tick <= 3 && tick >= 1 && tick < lastElimTick) {
          lastElimTick = tick;
          sfx.countdown(false);
        }
        if (elimWaveTimer <= 0) {
          resolveElimWave();
        }
      } else if (modeId === 'COOP' && coopBoard) {
        if (coopBoard.stun > 0) coopBoard.stun = Math.max(0, coopBoard.stun - dt);
        if (coopBoard.shake > 0) coopBoard.shake = Math.max(0, coopBoard.shake - dt);
        if (coopBoard.flash > 0) coopBoard.flash = Math.max(0, coopBoard.flash - dt);
        if (coopBoard.comboTimer > 0) { coopBoard.comboTimer -= dt; if (coopBoard.comboTimer <= 0) coopBoard.combo = 0; }
        coopBoard.shots = coopBoard.shots.filter(s => { s.p += dt / 0.14; return s.p < 1; });
        coopBoard.particles = coopBoard.particles.filter(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.steam ? -0.14 : 0.65) * dt; return p.life > 0; });
        coopBoard.texts = coopBoard.texts.filter(t => { t.life -= dt; t.y += t.vy * dt; return t.life > 0; });
      }
      activeBoards.forEach(b => {
        if (b.stun > 0) b.stun = Math.max(0, b.stun - dt);
        if (b.invertTimer > 0) b.invertTimer = Math.max(0, b.invertTimer - dt);
        if (b.soyTimer > 0) b.soyTimer = Math.max(0, b.soyTimer - dt);
        if (b.frozenTimer > 0) { b.frozenTimer = Math.max(0, b.frozenTimer - dt); if (b.frozenTimer <= 0) b.frozenCol = -1; }
        if (b.mirrorTimer > 0) b.mirrorTimer = Math.max(0, b.mirrorTimer - dt);
        if (b.mysteryTimer > 0) b.mysteryTimer = Math.max(0, b.mysteryTimer - dt);
        if (b.bobaTimer > 0) b.bobaTimer = Math.max(0, b.bobaTimer - dt);
        if (b.bobaBlobs && b.bobaBlobs.length > 0) {
          const prevLen = b.bobaBlobs.length;
          b.bobaBlobs = b.bobaBlobs.filter(blob => { blob.life -= dt; return blob.life > 0; });
          if (b.bobaBlobs.length < prevLen && b.slot.kind === 'HUMAN') sfx.pop();
        }
        if (b.slipTimer > 0) { b.slipTimer = Math.max(0, b.slipTimer - dt); if (b.slipTimer <= 0) b.slipCharges = 0; }
        if (b.sabotageHistory && b.sabotageHistory.length > 0) {
          b.sabotageHistory = b.sabotageHistory.filter(item => {
            item.age += dt;
            if (item.isInstant) {
              item.remaining -= dt;
            } else if (item.boosterId === 'SAKE_SPIN') {
              item.remaining = b.invertTimer;
            } else if (item.boosterId === 'SOY_SPLASH') {
              item.remaining = b.soyTimer;
            } else if (item.boosterId === 'ICE_COLUMN') {
              item.remaining = b.frozenTimer;
            } else if (item.boosterId === 'MIRROR_FLIP') {
              item.remaining = b.mirrorTimer;
            } else if (item.boosterId === 'MYSTERY_LID') {
              item.remaining = b.mysteryTimer;
            } else if (item.boosterId === 'BOBA_SPLASH') {
              item.remaining = b.bobaTimer;
            } else if (item.boosterId === 'SLIPPERY_CHOPSTICKS') {
              item.remaining = b.slipCharges > 0 ? b.slipTimer : 0;
            } else {
              item.remaining -= dt;
            }
            return item.remaining > 0;
          });
        }
        if (b.catPawTimer > 0) b.catPawTimer = Math.max(0, b.catPawTimer - dt);
        if (b.quipTimer > 0) b.quipTimer = Math.max(0, b.quipTimer - dt);
        if (b.shake > 0) b.shake = Math.max(0, b.shake - dt);
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
        if (b.charMoodTimer > 0) { b.charMoodTimer = Math.max(0, b.charMoodTimer - dt); if (b.charMoodTimer === 0) b.charMood = 'idle'; }
        if (b.comboTimer > 0) { b.comboTimer -= dt; if (b.comboTimer <= 0) b.combo = 0; }
        b.shots = b.shots.filter(s => { s.p += dt / 0.14; return s.p < 1; });
        b.particles = b.particles.filter(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.steam ? -0.14 : 0.65) * dt; return p.life > 0; });
        b.texts = b.texts.filter(t => { t.life -= dt; t.y += t.vy * dt; return t.life > 0; });
        updateBot(b, dt);
      });
    }

    uiHitBoxes = [];
    if (phase === 'TITLE') drawTitle(canvas.width, canvas.height);
    else if (phase === 'LOBBY') drawLobby(canvas.width, canvas.height);
    else drawGameplay(canvas.width, canvas.height);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
