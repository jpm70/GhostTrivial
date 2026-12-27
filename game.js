/**
 * game.js — Motor completo de Trivial Pursuit (SVG de alta precisión + Web Audio API)
 * 100% client-side, sin backend, listo para GitHub Pages y pruebas con Node.js.
 */

(function (root) {
  'use strict';

  const STORAGE_KEY = 'trivial_pursuit_save_v1';
  const DATA =
    typeof root !== 'undefined' && root.TRIVIAL_DATA
      ? root.TRIVIAL_DATA
      : typeof require === 'function'
        ? require('./questions.js')
        : null;

  const CATEGORIES = DATA.CATEGORIES;
  const CATEGORY_MAP = DATA.CATEGORY_MAP;

  // =========================================================================
  // 1. Geometría y Grafo del Tablero (Funciones puras testables)
  // =========================================================================

  const BOARD_GEOM = {
    outerRimR: 486,
    outerRingOuterR: 444,
    outerRingInnerR: 340,
    hqOuterR: 452,
    hqInnerR: 332,
    spokeStartR: 92,
    spokeEndR: 332,
    spokeCount: 5,
    spokeHalfWidth: 28,
    hubRadius: 86,
    hqAngleSpan: 12,
    normalAngleSpan: 8 // 6 * 12 + 36 * 8 = 72 + 288 = 360 grados exactos
  };

  function degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function polarToCartesian(r, angleDeg) {
    const rad = degToRad(angleDeg);
    return {
      x: Number((r * Math.cos(rad)).toFixed(3)),
      y: Number((r * Math.sin(rad)).toFixed(3))
    };
  }

  function arcSectorPath(rInner, rOuter, startDeg, endDeg) {
    const p1 = polarToCartesian(rOuter, startDeg);
    const p2 = polarToCartesian(rOuter, endDeg);
    const p3 = polarToCartesian(rInner, endDeg);
    const p4 = polarToCartesian(rInner, startDeg);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return [
      `M ${p1.x} ${p1.y}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
      `L ${p3.x} ${p3.y}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
      'Z'
    ].join(' ');
  }

  function spokeCellPath(rInner, rOuter, angleDeg, halfWidth) {
    const rad = degToRad(angleDeg);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const px = -sin;
    const py = cos;
    // Ligera conicidad hacia el exterior para un acabado radial preciso
    const hwIn = halfWidth * (0.86 + 0.14 * (rInner / BOARD_GEOM.spokeEndR));
    const hwOut = halfWidth * (0.86 + 0.14 * (rOuter / BOARD_GEOM.spokeEndR));

    const pts = [
      { x: rInner * cos - hwIn * px, y: rInner * sin - hwIn * py },
      { x: rOuter * cos - hwOut * px, y: rOuter * sin - hwOut * py },
      { x: rOuter * cos + hwOut * px, y: rOuter * sin + hwOut * py },
      { x: rInner * cos + hwIn * px, y: rInner * sin + hwIn * py }
    ].map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`);

    return `M ${pts[0]} L ${pts[1]} L ${pts[2]} L ${pts[3]} Z`;
  }

  function hexPolygonPath(radius, rotationDeg) {
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const p = polarToCartesian(radius, rotationDeg + i * 60);
      verts.push(`${p.x} ${p.y}`);
    }
    return `M ${verts.join(' L ')} Z`;
  }

  function buildBoardGraph() {
    const nodes = {};
    const orderedIds = [];
    const ringOrder = [];

    function addNode(node) {
      nodes[node.id] = {
        ...node,
        neighbors: []
      };
      orderedIds.push(node.id);
    }

    function connect(a, b) {
      if (!nodes[a] || !nodes[b]) return;
      if (!nodes[a].neighbors.includes(b)) nodes[a].neighbors.push(b);
      if (!nodes[b].neighbors.includes(a)) nodes[b].neighbors.push(a);
    }

    // 1. Centro (Hub)
    addNode({
      id: 'hub',
      type: 'hub',
      categoryId: null,
      rollAgain: false,
      label: 'Centro (Pregunta a elegir)',
      x: 0,
      y: 0,
      angleDeg: -90,
      path: hexPolygonPath(BOARD_GEOM.hubRadius, -90)
    });

    // 2. Anillo exterior: 6 HQ + 36 casillas normales (42 total)
    const gap = 0.5;
    for (let k = 0; k < 6; k++) {
      const cat = CATEGORIES[k];
      const hqCenterAngle = cat.spokeAngle;
      const hqId = `hq_${k}`;
      const hqStart = hqCenterAngle - BOARD_GEOM.hqAngleSpan / 2 + gap * 0.6;
      const hqEnd = hqCenterAngle + BOARD_GEOM.hqAngleSpan / 2 - gap * 0.6;
      const hqMidR = (BOARD_GEOM.hqInnerR + BOARD_GEOM.hqOuterR) / 2;
      const hqPos = polarToCartesian(hqMidR, hqCenterAngle);

      addNode({
        id: hqId,
        type: 'hq',
        sector: k,
        categoryId: cat.id,
        rollAgain: false,
        label: `Quesito de ${cat.name}`,
        x: hqPos.x,
        y: hqPos.y,
        angleDeg: hqCenterAngle,
        path: arcSectorPath(BOARD_GEOM.hqInnerR, BOARD_GEOM.hqOuterR, hqStart, hqEnd)
      });
      ringOrder.push(hqId);

      // 6 casillas entre hq_k y hq_{k+1}
      const sectorStart = hqCenterAngle + BOARD_GEOM.hqAngleSpan / 2;
      // Offset 1,3,4,6 son categorías distintas a k y (k+1)%6
      const slotCategories = {
        1: CATEGORIES[(k + 2) % 6].id,
        3: CATEGORIES[(k + 3) % 6].id,
        4: CATEGORIES[(k + 4) % 6].id,
        6: CATEGORIES[(k + 5) % 6].id
      };

      for (let off = 1; off <= 6; off++) {
        const startA = sectorStart + (off - 1) * BOARD_GEOM.normalAngleSpan + gap;
        const endA = sectorStart + off * BOARD_GEOM.normalAngleSpan - gap;
        const centerA = (startA + endA) / 2;
        const midR = (BOARD_GEOM.outerRingInnerR + BOARD_GEOM.outerRingOuterR) / 2;
        const pos = polarToCartesian(midR, centerA);
        const isRollAgain = off === 2 || off === 5;
        const categoryId = isRollAgain ? null : slotCategories[off];
        const catInfo = categoryId ? CATEGORY_MAP[categoryId] : null;
        const nodeId = `ring_${k}_${off}`;

        addNode({
          id: nodeId,
          type: isRollAgain ? 'roll' : 'normal',
          sector: k,
          categoryId,
          rollAgain: isRollAgain,
          label: isRollAgain ? 'Tira otra vez' : catInfo.name,
          x: pos.x,
          y: pos.y,
          angleDeg: centerA,
          path: arcSectorPath(BOARD_GEOM.outerRingInnerR, BOARD_GEOM.outerRingOuterR, startA, endA)
        });
        ringOrder.push(nodeId);
      }
    }

    // Conectar el anillo exterior de forma circular
    for (let i = 0; i < ringOrder.length; i++) {
      const curr = ringOrder[i];
      const next = ringOrder[(i + 1) % ringOrder.length];
      connect(curr, next);
    }

    // 3. 6 Radios interiores (5 casillas por radio)
    const radialSpan = BOARD_GEOM.spokeEndR - BOARD_GEOM.spokeStartR;
    const stepR = radialSpan / BOARD_GEOM.spokeCount;
    const radialGap = 4.2;

    for (let k = 0; k < 6; k++) {
      const spokeAngle = CATEGORIES[k].spokeAngle;
      let prevId = 'hub';
      for (let s = 0; s < BOARD_GEOM.spokeCount; s++) {
        const rIn = BOARD_GEOM.spokeStartR + s * stepR + radialGap / 2;
        const rOut = BOARD_GEOM.spokeStartR + (s + 1) * stepR - radialGap / 2;
        const rMid = (rIn + rOut) / 2;
        const pos = polarToCartesian(rMid, spokeAngle);
        const cat = CATEGORIES[(k + s + 1) % 6];
        const nodeId = `spoke_${k}_${s}`;

        addNode({
          id: nodeId,
          type: 'spoke',
          sector: k,
          spokeIndex: s,
          categoryId: cat.id,
          rollAgain: false,
          label: `${cat.name} (Radio)`,
          x: pos.x,
          y: pos.y,
          angleDeg: spokeAngle,
          path: spokeCellPath(rIn, rOut, spokeAngle, BOARD_GEOM.spokeHalfWidth)
        });
        connect(prevId, nodeId);
        prevId = nodeId;
      }
      connect(prevId, `hq_${k}`);
    }

    return { nodes, orderedIds, ringOrder };
  }

  /**
   * Calcula todos los destinos alcanzables en exactamente `steps` pasos
   * mediante caminos simples (sin retroceder sobre una casilla visitada).
   */
  function getReachableDestinations(graph, startNodeId, steps) {
    const result = {};
    if (!graph.nodes[startNodeId] || steps <= 0) return result;

    function dfs(currentId, remaining, path) {
      if (remaining === 0) {
        if (!result[currentId]) {
          result[currentId] = path.slice();
        }
        return;
      }
      const neighbors = graph.nodes[currentId].neighbors;
      for (let i = 0; i < neighbors.length; i++) {
        const nb = neighbors[i];
        if (!path.includes(nb)) {
          path.push(nb);
          dfs(nb, remaining - 1, path);
          path.pop();
        }
      }
    }

    dfs(startNodeId, steps, [startNodeId]);
    return result;
  }

  function shortestDistance(graph, fromId, toId) {
    if (fromId === toId) return 0;
    const queue = [{ id: fromId, dist: 0 }];
    const visited = new Set([fromId]);
    while (queue.length > 0) {
      const curr = queue.shift();
      const neighbors = graph.nodes[curr.id].neighbors;
      for (let i = 0; i < neighbors.length; i++) {
        const nb = neighbors[i];
        if (nb === toId) return curr.dist + 1;
        if (!visited.has(nb)) {
          visited.add(nb);
          queue.push({ id: nb, dist: curr.dist + 1 });
        }
      }
    }
    return Infinity;
  }

  function hasRequiredWedges(player, requiredCount) {
    return player.wedges.length >= requiredCount;
  }

  /**
   * Evalúa los destinos posibles para un jugador CPU con heurística clara.
   */
  function selectBestCpuMove(graph, reachableMap, player, requiredCount) {
    const targets = Object.keys(reachableMap);
    if (targets.length === 0) return null;

    const readyForFinal = hasRequiredWedges(player, requiredCount);
    let bestId = targets[0];
    let bestScore = -Infinity;

    for (let i = 0; i < targets.length; i++) {
      const id = targets[i];
      const node = graph.nodes[id];
      let score = 0;

      if (readyForFinal) {
        if (node.type === 'hub') score += 1000;
        else if (node.rollAgain) score += 20;
        const dHub = shortestDistance(graph, id, 'hub');
        score -= dHub * 10;
      } else {
        if (node.type === 'hq' && !player.wedges.includes(node.categoryId)) {
          score += 500;
        } else if (node.rollAgain) {
          score += 80;
        } else if (node.type === 'hub') {
          score += 30;
        }
        // Acercarse al quesito pendiente más cercano
        let minHqDist = Infinity;
        for (let k = 0; k < 6; k++) {
          const catId = CATEGORIES[k].id;
          if (!player.wedges.includes(catId)) {
            const d = shortestDistance(graph, id, `hq_${k}`);
            if (d < minHqDist) minHqDist = d;
          }
        }
        if (Number.isFinite(minHqDist)) {
          score -= minHqDist * 8;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestId = id;
      }
    }

    return bestId;
  }

  // =========================================================================
  // Exportación para pruebas unitarias en Node.js
  // =========================================================================
  const PURE_API = {
    BOARD_GEOM,
    buildBoardGraph,
    getReachableDestinations,
    shortestDistance,
    hasRequiredWedges,
    selectBestCpuMove
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PURE_API;
    // Si no estamos en navegador, detenemos aquí para que node:test importe limpio
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
  }

  // =========================================================================
  // 2. Motor de Sonido (Web Audio API puro, sin archivos externos)
  // =========================================================================

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
    }

    tone(freq, duration, opts = {}) {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(opts.endFreq, now + duration);
      }
      const vol = opts.volume !== undefined ? opts.volume : 0.14;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noiseBurst(duration, freq = 900, vol = 0.08, delay = 0) {
      const ctx = this.unlock();
      if (!ctx) return;
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      const start = ctx.currentTime + delay;
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    }

    playClick() {
      this.tone(520, 0.055, { type: 'sine', volume: 0.07 });
    }

    playDiceTick(stepIndex = 0) {
      const base = 680 + (stepIndex % 4) * 95;
      this.noiseBurst(0.045, base, 0.09);
      this.tone(base * 0.42, 0.04, { type: 'triangle', volume: 0.04 });
    }

    playDiceSettle() {
      this.tone(180, 0.14, { endFreq: 90, type: 'triangle', volume: 0.14 });
      this.noiseBurst(0.07, 460, 0.08);
    }

    playStep(stepIndex = 0) {
      const pitch = 360 + (stepIndex % 6) * 24;
      this.tone(pitch, 0.075, { endFreq: pitch * 0.78, type: 'sine', volume: 0.09 });
    }

    playRollAgain() {
      this.tone(587.33, 0.14, { type: 'triangle', volume: 0.12, delay: 0 });
      this.tone(880, 0.24, { type: 'triangle', volume: 0.13, delay: 0.09 });
    }

    playCorrect() {
      this.tone(523.25, 0.18, { type: 'triangle', volume: 0.14, delay: 0 });
      this.tone(659.25, 0.18, { type: 'triangle', volume: 0.14, delay: 0.09 });
      this.tone(783.99, 0.34, { type: 'sine', volume: 0.15, delay: 0.18 });
    }

    playWrong() {
      this.tone(240, 0.22, { endFreq: 195, type: 'sawtooth', volume: 0.06, delay: 0 });
      this.tone(185, 0.36, { endFreq: 140, type: 'triangle', volume: 0.12, delay: 0.14 });
    }

    playWedge() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.tone(n, idx === notes.length - 1 ? 0.55 : 0.18, {
          type: idx % 2 === 0 ? 'triangle' : 'sine',
          volume: 0.14,
          delay: idx * 0.085
        });
      });
    }

    playVictory() {
      const chord = [
        { f: 523.25, d: 0.0 },
        { f: 659.25, d: 0.1 },
        { f: 783.99, d: 0.2 },
        { f: 1046.5, d: 0.32 },
        { f: 783.99, d: 0.5 },
        { f: 1046.5, d: 0.62 },
        { f: 1318.5, d: 0.62 },
        { f: 1567.98, d: 0.62 }
      ];
      chord.forEach((n) => {
        this.tone(n.f, n.d >= 0.6 ? 0.9 : 0.22, {
          type: 'triangle',
          volume: 0.12,
          delay: n.d
        });
      });
    }

    playTick() {
      this.tone(920, 0.04, { type: 'sine', volume: 0.05 });
    }
  }

  // =========================================================================
  // 3. Renderizado de Piezas, Dado y Tablero SVG
  // =========================================================================

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    }
    return el;
  }

  function wedgeSlicePath(radius, index) {
    const startDeg = -90 + index * 60;
    const endDeg = startDeg + 60;
    const p1 = polarToCartesian(radius, startDeg);
    const p2 = polarToCartesian(radius, endDeg);
    return `M 0 0 L ${p1.x} ${p1.y} A ${radius} ${radius} 0 0 1 ${p2.x} ${p2.y} Z`;
  }

  function createMiniPieSvg(player) {
    const svg = svgEl('svg', {
      viewBox: '-24 -24 48 48',
      class: 'player-pie-mini',
      'aria-hidden': 'true'
    });
    svg.appendChild(svgEl('circle', { r: 21, fill: '#2a1c12', stroke: player.color, 'stroke-width': 2.6 }));
    CATEGORIES.forEach((cat, idx) => {
      const earned = player.wedges.includes(cat.id);
      svg.appendChild(
        svgEl('path', {
          d: wedgeSlicePath(17.5, idx),
          fill: earned ? cat.color : 'rgba(255,255,255,0.08)',
          stroke: '#16110d',
          'stroke-width': 1.2
        })
      );
    });
    svg.appendChild(svgEl('circle', { r: 5.2, fill: player.color, stroke: '#f5efe1', 'stroke-width': 1.2 }));
    return svg;
  }

  const DICE_PIPS = {
    1: [[32, 32]],
    2: [[18, 18], [46, 46]],
    3: [[18, 18], [32, 32], [46, 46]],
    4: [[18, 18], [46, 18], [18, 46], [46, 46]],
    5: [[18, 18], [46, 18], [32, 32], [18, 46], [46, 46]],
    6: [[18, 16], [46, 16], [18, 32], [46, 32], [18, 48], [46, 48]]
  };

  function renderDiceFace(svgContainer, value) {
    const pips = DICE_PIPS[value] || DICE_PIPS[1];
    svgContainer.innerHTML = '';
    const dotColor = value === 1 ? '#b83227' : '#24180d';
    pips.forEach(([cx, cy]) => {
      svgContainer.appendChild(
        svgEl('circle', {
          cx,
          cy,
          r: value === 1 ? 6.4 : 5.3,
          fill: dotColor
        })
      );
    });
  }

  function createIconSvg(pathD, extraClass) {
    const svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      class: extraClass || '',
      'aria-hidden': 'true'
    });
    svg.appendChild(svgEl('path', { d: pathD }));
    return svg;
  }

  // =========================================================================
  // 4. Estado y Controlador Principal del Juego
  // =========================================================================

  const PLAYER_COLORS = ['#e6c366', '#5ec8e5', '#f28b9c', '#8fd694', '#c59bf0', '#f4a261'];
  const DEFAULT_NAMES = ['Jugador 1', 'Jugador 2', 'Jugador 3', 'Jugador 4', 'Jugador 5', 'Jugador 6'];

  const ROLL_AGAIN_ICON =
    'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v14h14V5H5Zm3 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm8 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-4 3.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-4 3.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm8 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z';

  class TrivialGame {
    constructor() {
      this.graph = buildBoardGraph();
      this.sound = new SoundEngine();
      this.deck = DATA.createQuestionDeck();

      this.mode = 'title'; // title | playing | paused | gameover
      this.phase = 'roll'; // roll | rolling | move | moving | hub_choose | question | feedback | cpu_turn
      this.requiredWedges = 6;
      this.answerMode = 'test'; // test | classic
      this.timerSeconds = 30;
      this.players = [];
      this.currentPlayerIndex = 0;
      this.lastRoll = 6;
      this.reachable = {};
      this.activeQuestion = null;
      this.isFinalQuestion = false;
      this.timerRemaining = 0;
      this.timerInterval = null;
      this.pendingTimers = new Set();
      this.turnCount = 0;
      this.startTimeMs = 0;

      // Referencias DOM
      this.dom = {
        boardSvg: document.getElementById('board-svg'),
        boardHint: document.getElementById('board-hint'),
        turnPlayerName: document.getElementById('turn-player-name'),
        turnBadgeType: document.getElementById('turn-badge-type'),
        diceBox: document.getElementById('dice-box'),
        diceSvg: document.getElementById('dice-svg'),
        rollBtn: document.getElementById('roll-btn'),
        statusLine: document.getElementById('status-line'),
        playersList: document.getElementById('players-list'),
        goalMeta: document.getElementById('goal-meta'),
        categoryLegend: document.getElementById('category-legend'),
        muteBtn: document.getElementById('mute-btn'),
        rulesBtn: document.getElementById('rules-btn'),
        pauseBtn: document.getElementById('pause-btn'),
        // Modales
        titleModal: document.getElementById('title-modal'),
        setupCount: document.getElementById('setup-count'),
        setupMode: document.getElementById('setup-mode'),
        setupTimer: document.getElementById('setup-timer'),
        setupAnswerMode: document.getElementById('setup-answer-mode'),
        setupPlayers: document.getElementById('setup-players'),
        startBtn: document.getElementById('start-btn'),
        resumeSavedBtn: document.getElementById('resume-saved-btn'),
        // Pregunta
        questionModal: document.getElementById('question-modal'),
        questionBanner: document.getElementById('question-banner'),
        questionCatIcon: document.getElementById('question-cat-icon'),
        questionCatKicker: document.getElementById('question-cat-kicker'),
        questionCatName: document.getElementById('question-cat-name'),
        timerRingWrap: document.getElementById('timer-ring-wrap'),
        timerRingFg: document.getElementById('timer-ring-fg'),
        timerValue: document.getElementById('timer-value'),
        questionPlayerLine: document.getElementById('question-player-line'),
        questionText: document.getElementById('question-text'),
        optionsList: document.getElementById('options-list'),
        classicAnswerPanel: document.getElementById('classic-answer-panel'),
        classicRevealBtn: document.getElementById('classic-reveal-btn'),
        classicRevealedBox: document.getElementById('classic-revealed-box'),
        classicCorrectText: document.getElementById('classic-correct-text'),
        classicExplanationText: document.getElementById('classic-explanation-text'),
        classicJudgeRow: document.getElementById('classic-judge-row'),
        classicCorrectBtn: document.getElementById('classic-correct-btn'),
        classicWrongBtn: document.getElementById('classic-wrong-btn'),
        questionFeedback: document.getElementById('question-feedback'),
        questionContinueBtn: document.getElementById('question-continue-btn'),
        // Selector de Centro
        hubModal: document.getElementById('hub-modal'),
        hubSubtitle: document.getElementById('hub-subtitle'),
        hubChoices: document.getElementById('hub-choices'),
        // Pausa
        pauseModal: document.getElementById('pause-modal'),
        pauseResumeBtn: document.getElementById('pause-resume-btn'),
        pauseRestartBtn: document.getElementById('pause-restart-btn'),
        pauseTitleBtn: document.getElementById('pause-title-btn'),
        // Reglas
        rulesModal: document.getElementById('rules-modal'),
        rulesCloseBtn: document.getElementById('rules-close-btn'),
        // Victoria
        victoryModal: document.getElementById('victory-modal'),
        victoryHeading: document.getElementById('victory-heading'),
        victorySubtitle: document.getElementById('victory-subtitle'),
        victoryStats: document.getElementById('victory-stats'),
        standingsBody: document.getElementById('standings-body'),
        playAgainBtn: document.getElementById('play-again-btn'),
        backToTitleBtn: document.getElementById('back-to-title-btn'),
        // Toast & confeti
        wedgeToast: document.getElementById('wedge-toast'),
        confettiLayer: document.getElementById('confetti-layer')
      };

      this.nodeElements = {};
      this.tokenElements = {};
      this.toastTimeout = null;
      this.stats = this.loadPrefs();
      this.returnModeAfterRules = null;

      this.init();
    }

    init() {
      this.sound.setMuted(Boolean(this.stats.muted));
      this.updateMuteButton();
      this.renderLegend();
      this.buildSvgBoard();
      this.renderDice(6);
      this.renderSetupRows();
      this.bindEvents();
      this.setBodyState('title', 'roll');

      if (this.stats.savedGame) {
        this.dom.resumeSavedBtn.hidden = false;
      }

      // Soporte para ?autostart=1
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        this.startNewGame({
          count: 2,
          requiredWedges: 6,
          timerSeconds: 30,
          configs: [
            { name: 'Jugador 1', isCpu: false },
            { name: 'CPU Sofía', isCpu: true }
          ]
        });
      } else {
        // Fichas de muestra decorativas en el centro mientras está en portada
        this.renderPreviewTokens();
        this.openModal(this.dom.titleModal);
      }
    }

    schedule(fn, ms) {
      const id = window.setTimeout(() => {
        this.pendingTimers.delete(id);
        fn();
      }, ms);
      this.pendingTimers.add(id);
      return id;
    }

    clearScheduledTimers() {
      this.pendingTimers.forEach((id) => window.clearTimeout(id));
      this.pendingTimers.clear();
      this.stopQuestionTimer();
    }

    setBodyState(mode, phase) {
      this.mode = mode;
      if (phase) this.phase = phase;
      document.body.dataset.state = this.mode;
      document.body.dataset.phase = this.phase;
    }

    loadPrefs() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { muted: false, wins: 0, savedGame: null };
        return JSON.parse(raw);
      } catch {
        return { muted: false, wins: 0, savedGame: null };
      }
    }

    savePrefs() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats));
      } catch {
        // Sin almacenamiento disponible
      }
    }

    persistActiveGame() {
      if (this.mode !== 'playing' && this.mode !== 'paused') return;
      if (!this.players || this.players.length === 0) return;
      this.stats.savedGame = {
        requiredWedges: this.requiredWedges,
        answerMode: this.answerMode,
        timerSeconds: this.timerSeconds,
        currentPlayerIndex: this.currentPlayerIndex,
        turnCount: this.turnCount,
        startTimeMs: this.startTimeMs,
        lastRoll: this.lastRoll,
        usedQuestionIds:
          this.deck && typeof this.deck.getUsedIds === 'function' ? this.deck.getUsedIds() : {},
        players: this.players.map((p) => ({
          id: p.id,
          name: p.name,
          isCpu: p.isCpu,
          color: p.color,
          nodeId: p.nodeId,
          wedges: p.wedges.slice(),
          correct: p.correct,
          answered: p.answered
        }))
      };
      this.savePrefs();
    }

    clearSavedGame() {
      this.stats.savedGame = null;
      this.savePrefs();
      this.dom.resumeSavedBtn.hidden = true;
    }

    // -----------------------------------------------------------------------
    // Construcción del Tablero SVG de Alta Precisión
    // -----------------------------------------------------------------------

    buildSvgBoard() {
      const svg = this.dom.boardSvg;
      svg.innerHTML = '';

      const defs = svgEl('defs');

      // Degradado de madera de nogal del borde exterior
      const woodGrad = svgEl('radialGradient', { id: 'woodRimGrad', cx: '50%', cy: '45%', r: '55%' });
      woodGrad.appendChild(svgEl('stop', { offset: '78%', 'stop-color': '#3f2414' }));
      woodGrad.appendChild(svgEl('stop', { offset: '93%', 'stop-color': '#5a341d' }));
      woodGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#26140a' }));
      defs.appendChild(woodGrad);

      // Fondo esmeralda interior del tablero
      const feltWell = svgEl('radialGradient', { id: 'feltWellGrad', cx: '50%', cy: '46%', r: '52%' });
      feltWell.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#184b44' }));
      feltWell.appendChild(svgEl('stop', { offset: '70%', 'stop-color': '#0f332e' }));
      feltWell.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#091f1c' }));
      defs.appendChild(feltWell);

      // Degradado de latón
      const brassGrad = svgEl('linearGradient', { id: 'brassGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
      brassGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#f0d78e' }));
      brassGrad.appendChild(svgEl('stop', { offset: '45%', 'stop-color': '#c79e3e' }));
      brassGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#8a691e' }));
      defs.appendChild(brassGrad);

      // Degradados de esmalte para cada categoría
      CATEGORIES.forEach((cat) => {
        const g = svgEl('radialGradient', { id: `grad_${cat.id}`, cx: '40%', cy: '30%', r: '75%' });
        g.appendChild(svgEl('stop', { offset: '0%', 'stop-color': cat.lightColor }));
        g.appendChild(svgEl('stop', { offset: '65%', 'stop-color': cat.color }));
        g.appendChild(svgEl('stop', { offset: '100%', 'stop-color': cat.darkColor }));
        defs.appendChild(g);
      });

      svg.appendChild(defs);

      // Capa base arquitectónica del tablero
      const baseLayer = svgEl('g', { id: 'board-base-layer' });
      baseLayer.appendChild(svgEl('circle', { r: 488, fill: 'url(#woodRimGrad)', stroke: '#c9a34a', 'stroke-width': 2.5 }));
      baseLayer.appendChild(svgEl('circle', { r: 460, fill: '#f2ead6', stroke: 'url(#brassGrad)', 'stroke-width': 4 }));
      baseLayer.appendChild(svgEl('circle', { r: 448, fill: '#1a140f' }));
      baseLayer.appendChild(svgEl('circle', { r: 337, fill: 'url(#feltWellGrad)', stroke: 'url(#brassGrad)', 'stroke-width': 3.5 }));

      // Finas líneas decorativas de brújula entre radios
      for (let i = 0; i < 6; i++) {
        const midAngle = -60 + i * 60;
        const pIn = polarToCartesian(128, midAngle);
        const pOut = polarToCartesian(310, midAngle);
        baseLayer.appendChild(
          svgEl('line', {
            x1: pIn.x,
            y1: pIn.y,
            x2: pOut.x,
            y2: pOut.y,
            stroke: 'rgba(229, 198, 117, 0.2)',
            'stroke-width': 1.2,
            'stroke-dasharray': '4 5'
          })
        );
        // Ornamento central sutil en cada sector de tapete
        const emblemPos = polarToCartesian(226, midAngle);
        const ornament = svgEl('g', {
          transform: `translate(${emblemPos.x}, ${emblemPos.y})`
        });
        ornament.appendChild(
          svgEl('circle', {
            r: 28,
            fill: 'rgba(229, 198, 117, 0.04)',
            stroke: 'rgba(229, 198, 117, 0.22)',
            'stroke-width': 1.2
          })
        );
        ornament.appendChild(
          svgEl('circle', {
            r: 20,
            fill: 'none',
            stroke: 'rgba(229, 198, 117, 0.14)',
            'stroke-width': 1
          })
        );
        const cat = CATEGORIES[i];
        const catGlyph = svgEl('g', {
          transform: 'translate(-11, -11) scale(0.92)',
          opacity: '0.26'
        });
        catGlyph.appendChild(svgEl('path', { d: cat.iconPath, fill: '#f2dfb0' }));
        ornament.appendChild(catGlyph);
        baseLayer.appendChild(ornament);
      }

      // Aros concéntricos finos interiores
      baseLayer.appendChild(
        svgEl('circle', { r: 226, fill: 'none', stroke: 'rgba(229, 198, 117, 0.15)', 'stroke-width': 1.2 })
      );
      baseLayer.appendChild(
        svgEl('circle', { r: 108, fill: 'none', stroke: 'rgba(229, 198, 117, 0.28)', 'stroke-width': 1.5 })
      );

      // Estructuras de respaldo de los 6 radios
      CATEGORIES.forEach((cat) => {
        const bgPath = spokeCellPath(
          BOARD_GEOM.spokeStartR - 4,
          BOARD_GEOM.spokeEndR - 1,
          cat.spokeAngle,
          BOARD_GEOM.spokeHalfWidth + 4
        );
        baseLayer.appendChild(
          svgEl('path', {
            d: bgPath,
            fill: '#f0e7d1',
            stroke: 'url(#brassGrad)',
            'stroke-width': 2
          })
        );
      });

      svg.appendChild(baseLayer);

      // Capa de casillas interactivas
      const nodesLayer = svgEl('g', { id: 'board-nodes-layer' });

      // Dibujar primero normales/radios, luego HQs y Hub para jerarquía visual limpia
      const sortedNodes = this.graph.orderedIds
        .map((id) => this.graph.nodes[id])
        .sort((a, b) => {
          const rank = { normal: 1, roll: 1, spoke: 2, hq: 3, hub: 4 };
          return rank[a.type] - rank[b.type];
        });

      sortedNodes.forEach((node) => {
        const g = svgEl('g', {
          class: `board-node node-${node.type}`,
          'data-node-id': node.id,
          'aria-label': node.label
        });

        if (node.type === 'hub') {
          this.buildHubNodeGraphics(g, node);
        } else {
          const cat = node.categoryId ? CATEGORY_MAP[node.categoryId] : null;
          const fill = node.rollAgain ? '#f5efe1' : `url(#grad_${cat.id})`;
          const stroke = node.type === 'hq' ? '#f6e1a3' : '#1b140d';
          const strokeWidth = node.type === 'hq' ? 3.5 : 1.7;

          g.appendChild(
            svgEl('path', {
              class: 'node-shape',
              d: node.path,
              fill,
              stroke,
              'stroke-width': strokeWidth,
              'stroke-linejoin': 'round'
            })
          );

          // Iconos interiores para que el color nunca sea la única señal
          if (node.type === 'hq' && cat) {
            const badge = svgEl('g', { transform: `translate(${node.x}, ${node.y})` });
            badge.appendChild(
              svgEl('circle', {
                r: 22,
                fill: 'rgba(0,0,0,0.22)',
                stroke: 'rgba(255,244,204,0.85)',
                'stroke-width': 2
              })
            );
            const icon = svgEl('g', { transform: 'translate(-12, -12)' });
            icon.appendChild(svgEl('path', { d: cat.iconPath, fill: cat.textColor }));
            badge.appendChild(icon);
            g.appendChild(badge);
          } else if (node.rollAgain) {
            const icon = svgEl('g', {
              transform: `translate(${node.x}, ${node.y}) rotate(${node.angleDeg + 90}) scale(1.0) translate(-12, -12)`
            });
            icon.appendChild(svgEl('path', { d: ROLL_AGAIN_ICON, fill: '#3d2212' }));
            g.appendChild(icon);
          } else if (node.type === 'spoke' && cat) {
            const icon = svgEl('g', {
              transform: `translate(${node.x}, ${node.y}) scale(0.82) translate(-12, -12)`,
              opacity: '0.92'
            });
            icon.appendChild(svgEl('path', { d: cat.iconPath, fill: cat.textColor }));
            g.appendChild(icon);
          } else if (node.type === 'normal' && cat) {
            const icon = svgEl('g', {
              transform: `translate(${node.x}, ${node.y}) scale(0.76) translate(-12, -12)`,
              opacity: '0.88'
            });
            icon.appendChild(svgEl('path', { d: cat.iconPath, fill: cat.textColor }));
            g.appendChild(icon);
          }

          // Anillo pulsante oculto (visible cuando la casilla es alcanzable)
          const ringR = node.type === 'hq' ? 32 : 21;
          const ring = svgEl('circle', {
            class: 'reachable-ring',
            cx: node.x,
            cy: node.y,
            r: ringR,
            style: 'display:none;'
          });
          g.appendChild(ring);
        }

        // Eventos interactivos en cada nodo
        g.addEventListener('click', () => this.onNodeClick(node.id));
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.onNodeClick(node.id);
          }
        });
        g.addEventListener('mouseenter', () => this.previewPathTo(node.id));
        g.addEventListener('focus', () => this.previewPathTo(node.id));
        g.addEventListener('mouseleave', () => this.clearPathPreview());
        g.addEventListener('blur', () => this.clearPathPreview());

        nodesLayer.appendChild(g);
        this.nodeElements[node.id] = g;
      });

      svg.appendChild(nodesLayer);

      // Capa de vista previa de ruta
      this.pathLayer = svgEl('g', { id: 'board-path-layer', 'pointer-events': 'none' });
      svg.appendChild(this.pathLayer);

      // Capa de fichas de jugadores
      this.tokensLayer = svgEl('g', { id: 'board-tokens-layer' });
      svg.appendChild(this.tokensLayer);
    }

    buildHubNodeGraphics(g, node) {
      g.appendChild(
        svgEl('path', {
          class: 'node-shape',
          d: node.path,
          fill: '#1b140d',
          stroke: 'url(#brassGrad)',
          'stroke-width': 5,
          'stroke-linejoin': 'round'
        })
      );
      CATEGORIES.forEach((cat, idx) => {
        const startA = -120 + idx * 60;
        const endA = startA + 60;
        const sliceD = arcSectorPath(28, BOARD_GEOM.hubRadius - 6, startA, endA);
        g.appendChild(
          svgEl('path', {
            d: sliceD,
            fill: `url(#grad_${cat.id})`,
            stroke: '#1b140d',
            'stroke-width': 2
          })
        );
        const iconPos = polarToCartesian(54, startA + 30);
        const icon = svgEl('g', { transform: `translate(${iconPos.x - 8}, ${iconPos.y - 8}) scale(0.66)` });
        icon.appendChild(svgEl('path', { d: cat.iconPath, fill: cat.textColor }));
        g.appendChild(icon);
      });
      // Medallón dorado central
      g.appendChild(
        svgEl('circle', {
          r: 28,
          fill: '#163531',
          stroke: '#f0d78e',
          'stroke-width': 3
        })
      );
      g.appendChild(
        svgEl('text', {
          x: 0,
          y: 5,
          'text-anchor': 'middle',
          fill: '#f5e2aa',
          'font-family': 'Fraunces, Georgia, serif',
          'font-weight': '700',
          'font-size': '15'
        })
      ).textContent = '★';

      g.appendChild(
        svgEl('circle', {
          class: 'reachable-ring',
          cx: 0,
          cy: 0,
          r: BOARD_GEOM.hubRadius + 5,
          style: 'display:none;'
        })
      );
    }

    renderPreviewTokens() {
      this.tokensLayer.innerHTML = '';
      const samplePlayers = [
        { id: 0, color: PLAYER_COLORS[0], wedges: ['geography', 'history', 'science'] },
        { id: 1, color: PLAYER_COLORS[1], wedges: ['entertainment', 'arts', 'sports'] }
      ];
      samplePlayers.forEach((p, idx) => {
        const g = this.createTokenElement(p, false);
        const angle = -30 + idx * 180;
        const pos = polarToCartesian(32, angle);
        g.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
        this.tokensLayer.appendChild(g);
      });
    }

    createTokenElement(player, isActive) {
      const g = svgEl('g', {
        class: `player-token${isActive ? ' is-active' : ''}`,
        'data-player-id': player.id
      });
      g.appendChild(
        svgEl('circle', {
          class: 'token-aura',
          r: 22,
          fill: 'none',
          stroke: '#fff4c2',
          'stroke-width': isActive ? 3.5 : 0,
          opacity: isActive ? 0.85 : 0
        })
      );
      // Sombra proyectada
      g.appendChild(
        svgEl('circle', {
          cx: 1.5,
          cy: 3.5,
          r: 17.5,
          fill: 'rgba(0,0,0,0.48)'
        })
      );
      // Cuerpo del porta-quesitos
      g.appendChild(
        svgEl('circle', {
          r: 17.5,
          fill: '#23170e',
          stroke: player.color,
          'stroke-width': 3
        })
      );
      CATEGORIES.forEach((cat, idx) => {
        const hasWedge = player.wedges.includes(cat.id);
        g.appendChild(
          svgEl('path', {
            d: wedgeSlicePath(14.5, idx),
            fill: hasWedge ? cat.color : 'rgba(255,255,255,0.1)',
            stroke: '#160f09',
            'stroke-width': 1
          })
        );
      });
      // Botón central con número de jugador
      g.appendChild(svgEl('circle', { r: 6.2, fill: player.color, stroke: '#1b140d', 'stroke-width': 1.1 }));
      const label = svgEl('text', {
        x: 0,
        y: 3.1,
        'text-anchor': 'middle',
        fill: '#1b140d',
        'font-size': '8.2',
        'font-weight': '800'
      });
      label.textContent = String(player.id + 1);
      g.appendChild(label);
      return g;
    }

    renderTokens() {
      this.tokensLayer.innerHTML = '';
      this.tokenElements = {};

      // Agrupar jugadores por casilla para evitar solapamientos
      const grouped = {};
      this.players.forEach((p) => {
        if (!grouped[p.nodeId]) grouped[p.nodeId] = [];
        grouped[p.nodeId].push(p);
      });

      this.players.forEach((p) => {
        const isActive = p.id === this.currentPlayerIndex;
        const el = this.createTokenElement(p, isActive);
        const cluster = grouped[p.nodeId];
        const idxInCluster = cluster.findIndex((x) => x.id === p.id);
        const offset = this.computeClusterOffset(idxInCluster, cluster.length, p.nodeId === 'hub');
        const node = this.graph.nodes[p.nodeId];
        el.setAttribute('transform', `translate(${node.x + offset.x}, ${node.y + offset.y})`);
        this.tokensLayer.appendChild(el);
        this.tokenElements[p.id] = el;
      });

      // Mantener la ficha activa por encima
      const activeEl = this.tokenElements[this.currentPlayerIndex];
      if (activeEl) this.tokensLayer.appendChild(activeEl);
    }

    computeClusterOffset(index, total, isHub) {
      if (total <= 1) return { x: 0, y: 0 };
      const r = isHub
        ? total === 2
          ? 22
          : total <= 4
            ? 28
            : 36
        : total === 2
          ? 15
          : total <= 4
            ? 18
            : 21;
      const angle = isHub ? -45 + (index * 360) / total : -90 + (index * 360) / total;
      return polarToCartesian(r, angle);
    }

    renderLegend() {
      this.dom.categoryLegend.innerHTML = '';
      CATEGORIES.forEach((cat) => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        const sw = document.createElement('span');
        sw.className = 'legend-swatch';
        sw.style.background = cat.color;
        const txt = document.createElement('span');
        txt.textContent = cat.shortName;
        item.appendChild(sw);
        item.appendChild(txt);
        this.dom.categoryLegend.appendChild(item);
      });
    }

    renderDice(val) {
      this.lastRoll = val;
      renderDiceFace(this.dom.diceSvg, val);
      this.dom.diceBox.setAttribute('aria-label', `Dado mostrando ${val}`);
    }

    // -----------------------------------------------------------------------
    // Configuración de Inicio
    // -----------------------------------------------------------------------

    renderSetupRows() {
      const count = Number(this.dom.setupCount.value) || 2;
      this.dom.setupPlayers.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const row = document.createElement('div');
        row.className = 'setup-player-row';

        const idx = document.createElement('span');
        idx.className = 'setup-player-index';
        idx.textContent = String(i + 1);
        idx.style.borderColor = PLAYER_COLORS[i];
        idx.style.color = PLAYER_COLORS[i];

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'setup-input';
        input.maxLength = 18;
        input.value = i === 1 && count === 2 ? 'CPU Sofía' : DEFAULT_NAMES[i];
        input.setAttribute('aria-label', `Nombre del jugador ${i + 1}`);
        input.dataset.playerIdx = String(i);

        const roleSel = document.createElement('select');
        roleSel.className = 'setup-select';
        roleSel.setAttribute('aria-label', `Tipo del jugador ${i + 1}`);
        roleSel.dataset.playerIdx = String(i);
        const optHuman = new Option('Humano', 'human');
        const optCpu = new Option('CPU (IA)', 'cpu');
        roleSel.add(optHuman);
        roleSel.add(optCpu);
        roleSel.value = i === 1 && count === 2 ? 'cpu' : 'human';

        roleSel.addEventListener('change', () => {
          if (roleSel.value === 'cpu' && input.value.startsWith('Jugador')) {
            input.value = `CPU ${['Álvaro', 'Sofía', 'Mateo', 'Clara', 'Diego', 'Lucía'][i]}`;
          } else if (roleSel.value === 'human' && input.value.startsWith('CPU')) {
            input.value = DEFAULT_NAMES[i];
          }
        });

        row.appendChild(idx);
        row.appendChild(input);
        row.appendChild(roleSel);
        this.dom.setupPlayers.appendChild(row);
      }
    }

    collectSetupConfig() {
      const count = Number(this.dom.setupCount.value) || 2;
      const requiredWedges = Number(this.dom.setupMode.value) || 6;
      const timerSeconds = Number(this.dom.setupTimer.value);
      const answerMode = this.dom.setupAnswerMode?.value === 'classic' ? 'classic' : 'test';
      const inputs = this.dom.setupPlayers.querySelectorAll('input');
      const selects = this.dom.setupPlayers.querySelectorAll('select');
      const configs = [];
      for (let i = 0; i < count; i++) {
        const rawName = (inputs[i]?.value || '').trim();
        const isCpu = selects[i]?.value === 'cpu';
        configs.push({
          name: rawName || (isCpu ? `CPU ${i + 1}` : DEFAULT_NAMES[i]),
          isCpu
        });
      }
      return { count, requiredWedges, timerSeconds, answerMode, configs };
    }

    startNewGame(config) {
      this.clearScheduledTimers();
      this.deck = DATA.createQuestionDeck();
      this.requiredWedges = config.requiredWedges;
      this.answerMode = config.answerMode === 'classic' ? 'classic' : 'test';
      this.timerSeconds = config.timerSeconds;
      this.players = config.configs.map((c, idx) => ({
        id: idx,
        name: c.name,
        isCpu: c.isCpu,
        color: PLAYER_COLORS[idx],
        nodeId: 'hub',
        wedges: [],
        correct: 0,
        answered: 0
      }));
      this.currentPlayerIndex = 0;
      this.turnCount = 1;
      this.startTimeMs = Date.now();
      this.reachable = {};
      this.activeQuestion = null;
      this.isFinalQuestion = false;

      this.closeAllModals();
      this.setBodyState('playing', 'roll');
      this.renderDice(6);
      this.renderTokens();
      this.clearReachableHighlights();
      this.updateHUD();
      this.persistActiveGame();
      this.beginTurn();
    }

    resumeSavedGame() {
      const saved = this.stats.savedGame;
      if (!saved || !Array.isArray(saved.players) || saved.players.length === 0) return;
      this.clearScheduledTimers();
      this.deck = DATA.createQuestionDeck(undefined, saved.usedQuestionIds || null);
      this.requiredWedges = saved.requiredWedges || 6;
      this.answerMode = saved.answerMode === 'classic' ? 'classic' : 'test';
      this.timerSeconds = saved.timerSeconds !== undefined ? saved.timerSeconds : 30;
      this.players = saved.players;
      this.currentPlayerIndex = saved.currentPlayerIndex % this.players.length;
      this.turnCount = saved.turnCount || 1;
      this.startTimeMs = saved.startTimeMs || Date.now();
      this.reachable = {};
      this.activeQuestion = null;
      this.closeAllModals();
      this.setBodyState('playing', 'roll');
      this.renderDice(saved.lastRoll || 6);
      this.renderTokens();
      this.updateHUD();
      this.beginTurn();
    }

    getCurrentPlayer() {
      return this.players[this.currentPlayerIndex];
    }

    // -----------------------------------------------------------------------
    // Ciclo de Turno
    // -----------------------------------------------------------------------

    beginTurn() {
      const player = this.getCurrentPlayer();
      this.reachable = {};
      this.clearReachableHighlights();
      this.clearPathPreview();
      this.updateHUD();
      this.persistActiveGame();

      // Comprobar si puede disputar la Pregunta Final en el Centro
      if (player.nodeId === 'hub' && hasRequiredWedges(player, this.requiredWedges)) {
        this.setStatus(
          `<strong>${player.name}</strong> tiene los ${this.requiredWedges} quesitos y está en el centro: ¡Pregunta Final!`
        );
        this.setBodyState('playing', 'hub_choose');
        this.updateRollButton();
        this.schedule(() => {
          this.openHubCategoryModal(true);
        }, 420);
        return;
      }

      if (player.isCpu) {
        this.setBodyState('playing', 'cpu_turn');
        this.setStatus(`Turno de <strong>${player.name}</strong> (CPU). Tirando dado…`);
        this.updateRollButton();
        this.schedule(() => {
          if (this.mode === 'playing') this.rollDice();
        }, 800);
      } else {
        this.setBodyState('playing', 'roll');
        const readyForFinal = hasRequiredWedges(player, this.requiredWedges);
        if (readyForFinal) {
          this.setStatus(
            `¡Tienes los ${this.requiredWedges} quesitos! Entra al hexágono central con <strong>tirada exacta</strong>.`
          );
        } else {
          this.setStatus(`Pulsa <strong>Tirar dado</strong> o la barra espaciadora para mover.`);
        }
        this.updateRollButton();
      }
    }

    rollDice() {
      if (this.mode !== 'playing') return;
      if (this.phase !== 'roll' && this.phase !== 'cpu_turn') return;

      this.sound.unlock();
      this.setBodyState('playing', 'rolling');
      this.updateRollButton();
      this.dom.diceBox.classList.add('is-rolling');

      const finalValue = Math.floor(Math.random() * 6) + 1;
      let ticks = 0;
      const totalTicks = 9;

      const stepRoll = () => {
        if (this.mode !== 'playing') {
          this.dom.diceBox.classList.remove('is-rolling');
          return;
        }
        ticks++;
        if (ticks < totalTicks) {
          const fake = Math.floor(Math.random() * 6) + 1;
          this.renderDice(fake);
          this.sound.playDiceTick(ticks);
          this.schedule(stepRoll, 55 + ticks * 8);
        } else {
          this.dom.diceBox.classList.remove('is-rolling');
          this.renderDice(finalValue);
          this.sound.playDiceSettle();
          this.onDiceSettled(finalValue);
        }
      };

      stepRoll();
    }

    onDiceSettled(value) {
      const player = this.getCurrentPlayer();
      this.reachable = getReachableDestinations(this.graph, player.nodeId, value);
      const count = Object.keys(this.reachable).length;

      if (player.isCpu) {
        this.setStatus(
          `<strong>${player.name}</strong> sacó un <strong>${value}</strong>. Eligiendo destino…`
        );
        this.highlightReachableNodes(false);
        const bestId = selectBestCpuMove(this.graph, this.reachable, player, this.requiredWedges);
        this.schedule(() => {
          if (this.mode === 'playing' && bestId) {
            this.previewPathTo(bestId);
            this.schedule(() => {
              if (this.mode === 'playing') this.movePlayerTo(bestId);
            }, 460);
          }
        }, 560);
      } else {
        this.setBodyState('playing', 'move');
        this.updateRollButton();
        this.highlightReachableNodes(true);
        const readyForFinal = hasRequiredWedges(player, this.requiredWedges);
        if (readyForFinal && this.reachable.hub) {
          this.setStatus(
            `Has sacado un <strong>${value}</strong>. ¡Puedes entrar al <strong>centro</strong> con tirada exacta!`
          );
          this.showBoardHint(`¡Tirada exacta! Elige el centro o una casilla (${value})`);
        } else if (readyForFinal) {
          this.setStatus(
            `Has sacado un <strong>${value}</strong>. Necesitas tirada exacta para entrar al centro (${count} opciones).`
          );
          this.showBoardHint(`Necesitas tirada exacta al centro (distancia: ${value})`);
        } else {
          this.setStatus(
            `Has sacado un <strong>${value}</strong>. Elige una casilla iluminada (${count} opciones).`
          );
          this.showBoardHint(`Elige una casilla iluminada (distancia: ${value})`);
        }
      }
    }

    highlightReachableNodes(interactive) {
      this.clearReachableHighlights();
      Object.keys(this.reachable).forEach((nodeId) => {
        const el = this.nodeElements[nodeId];
        if (!el) return;
        el.classList.add('is-reachable');
        const ring = el.querySelector('.reachable-ring');
        if (ring) ring.style.display = '';
        if (interactive) {
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
        }
      });
    }

    clearReachableHighlights() {
      Object.values(this.nodeElements).forEach((el) => {
        el.classList.remove('is-reachable', 'is-preview-target', 'is-path-step');
        el.removeAttribute('role');
        el.removeAttribute('tabindex');
        const ring = el.querySelector('.reachable-ring');
        if (ring) ring.style.display = 'none';
      });
      this.showBoardHint('');
    }

    previewPathTo(nodeId) {
      this.clearPathPreview();
      const path = this.reachable[nodeId];
      if (!path || path.length < 2) return;

      const targetEl = this.nodeElements[nodeId];
      if (targetEl) targetEl.classList.add('is-preview-target');

      const points = path
        .map((id) => {
          const n = this.graph.nodes[id];
          return `${n.x},${n.y}`;
        })
        .join(' ');

      this.pathLayer.appendChild(
        svgEl('polyline', {
          points,
          fill: 'none',
          stroke: 'rgba(20, 15, 8, 0.72)',
          'stroke-width': 9,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        })
      );
      this.pathLayer.appendChild(
        svgEl('polyline', {
          points,
          fill: 'none',
          stroke: '#fff3b8',
          'stroke-width': 4,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-dasharray': '8 6'
        })
      );

      for (let i = 1; i < path.length - 1; i++) {
        const n = this.graph.nodes[path[i]];
        this.pathLayer.appendChild(
          svgEl('circle', { cx: n.x, cy: n.y, r: 5.5, fill: '#fff3b8', stroke: '#23180c', 'stroke-width': 1.5 })
        );
      }
    }

    clearPathPreview() {
      if (this.pathLayer) this.pathLayer.innerHTML = '';
      Object.values(this.nodeElements).forEach((el) => {
        el.classList.remove('is-preview-target');
      });
    }

    onNodeClick(nodeId) {
      if (this.mode !== 'playing' || this.phase !== 'move') return;
      if (!this.reachable[nodeId]) return;
      this.sound.playClick();
      this.movePlayerTo(nodeId);
    }

    movePlayerTo(targetNodeId) {
      const player = this.getCurrentPlayer();
      const path = this.reachable[targetNodeId];
      if (!path) return;

      this.clearReachableHighlights();
      this.clearPathPreview();
      this.setBodyState('playing', 'moving');
      this.updateRollButton();

      const tokenEl = this.tokenElements[player.id];
      if (tokenEl) tokenEl.classList.add('is-hopping');

      let stepIdx = 1;
      const hop = () => {
        if (this.mode !== 'playing') return;
        const currId = path[stepIdx];
        const node = this.graph.nodes[currId];
        if (tokenEl) {
          tokenEl.setAttribute('transform', `translate(${node.x}, ${node.y})`);
        }
        this.sound.playStep(stepIdx);
        stepIdx++;
        if (stepIdx < path.length) {
          this.schedule(hop, 175);
        } else {
          player.nodeId = targetNodeId;
          this.renderTokens();
          this.persistActiveGame();
          this.schedule(() => this.resolveLanding(targetNodeId), 200);
        }
      };

      hop();
    }

    resolveLanding(nodeId) {
      const player = this.getCurrentPlayer();
      const node = this.graph.nodes[nodeId];

      if (node.rollAgain) {
        this.sound.playRollAgain();
        this.showToast(`${player.name}: ¡Tirada extra automática!`);
        this.setStatus(`Casilla de dado: <strong>${player.name}</strong> obtiene una tirada extra automática…`);
        this.setBodyState('playing', player.isCpu ? 'cpu_turn' : 'roll');
        this.updateRollButton();
        this.dom.rollBtn.disabled = true;
        this.schedule(() => {
          if (this.mode === 'playing') {
            this.rollDice();
          }
        }, 1050);
        return;
      }

      if (node.type === 'hub') {
        const isFinal = hasRequiredWedges(player, this.requiredWedges);
        this.openHubCategoryModal(isFinal);
        return;
      }

      this.openQuestionModal(node.categoryId, node.type === 'hq', false);
    }

    // -----------------------------------------------------------------------
    // Selector de Categoría (Centro / Pregunta Final)
    // -----------------------------------------------------------------------

    openHubCategoryModal(isFinal) {
      const player = this.getCurrentPlayer();
      this.isFinalQuestion = isFinal;
      this.setBodyState('playing', 'hub_choose');
      this.updateRollButton();

      const hasHumanRival = this.players.some((p) => p.id !== player.id && !p.isCpu);
      const systemPicksFinal = isFinal && !hasHumanRival;

      if (isFinal) {
        this.dom.hubSubtitle.textContent = hasHumanRival
          ? `Los rivales eligen la categoría de la Pregunta Final para ${player.name} (o pulsa sortear):`
          : `El sistema elige al azar la categoría de la Pregunta Final para ${player.name}…`;
      } else {
        this.dom.hubSubtitle.textContent = `${player.name} está en el Centro. Elige qué categoría deseas responder:`;
      }

      this.dom.hubChoices.innerHTML = '';
      CATEGORIES.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-choice-btn';
        btn.style.background = cat.color;
        btn.style.color = cat.textColor;
        btn.appendChild(createIconSvg(cat.iconPath));
        const span = document.createElement('span');
        span.textContent = cat.name;
        btn.appendChild(span);
        if (systemPicksFinal) {
          btn.disabled = true;
          btn.style.opacity = '0.72';
        } else {
          btn.addEventListener('click', () => {
            this.sound.playClick();
            this.closeModal(this.dom.hubModal);
            this.openQuestionModal(cat.id, false, isFinal);
          });
        }
        this.dom.hubChoices.appendChild(btn);
      });

      if (isFinal && hasHumanRival) {
        const randBtn = document.createElement('button');
        randBtn.type = 'button';
        randBtn.className = 'btn-secondary';
        randBtn.style.gridColumn = '1 / -1';
        randBtn.textContent = 'Sortear categoría al azar';
        randBtn.addEventListener('click', () => {
          const pick = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
          this.sound.playClick();
          this.closeModal(this.dom.hubModal);
          this.openQuestionModal(pick.id, false, true);
        });
        this.dom.hubChoices.appendChild(randBtn);
      }

      this.openModal(this.dom.hubModal);

      if (systemPicksFinal || (player.isCpu && !isFinal)) {
        const pick = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
        this.schedule(() => {
          if (this.mode === 'playing' && this.phase === 'hub_choose') {
            this.showToast(
              systemPicksFinal
                ? `Categoría final elegida: ${pick.name}`
                : `${player.name} elige ${pick.name}`
            );
            this.closeModal(this.dom.hubModal);
            this.openQuestionModal(pick.id, false, isFinal);
          }
        }, systemPicksFinal ? 1200 : 900);
      }
    }

    // -----------------------------------------------------------------------
    // Modal de Pregunta y Evaluación
    // -----------------------------------------------------------------------

    openQuestionModal(categoryId, isHq, isFinal) {
      const player = this.getCurrentPlayer();
      const cat = CATEGORY_MAP[categoryId];
      const q = this.deck.draw(categoryId);
      const useClassic = this.answerMode === 'classic' && !player.isCpu;

      this.activeQuestion = {
        ...q,
        isHq,
        isFinal,
        useClassic,
        revealed: false,
        answered: false,
        correct: false,
        awardedWedge: false
      };

      this.setBodyState('playing', 'question');
      this.updateRollButton();

      this.dom.questionBanner.style.background = cat.color;
      this.dom.questionBanner.style.color = cat.textColor;
      this.dom.questionCatIcon.innerHTML = '';
      this.dom.questionCatIcon.appendChild(createIconSvg(cat.iconPath));
      this.dom.questionCatKicker.textContent = isFinal
        ? 'Pregunta Final · Centro'
        : isHq
          ? 'Casilla de Quesito'
          : useClassic
            ? 'Clásico de mesa'
            : 'Pregunta de categoría';
      this.dom.questionCatName.textContent = cat.name;

      this.dom.questionPlayerLine.innerHTML = `Responde: <strong>${player.name}</strong>${player.isCpu ? ' (CPU)' : ''}`;
      this.dom.questionText.textContent = q.question;
      this.dom.questionFeedback.hidden = true;
      this.dom.questionFeedback.className = 'question-feedback';
      this.dom.questionContinueBtn.hidden = true;

      if (useClassic) {
        this.dom.optionsList.hidden = true;
        this.dom.optionsList.innerHTML = '';
        this.dom.classicAnswerPanel.hidden = false;
        this.dom.classicRevealBtn.hidden = false;
        this.dom.classicRevealedBox.hidden = true;
        this.dom.classicJudgeRow.hidden = true;
        this.dom.classicCorrectText.textContent = q.options[q.answerIndex];
        this.dom.classicExplanationText.textContent = q.explanation;
      } else {
        this.dom.classicAnswerPanel.hidden = true;
        this.dom.optionsList.hidden = false;
        this.dom.optionsList.innerHTML = '';
        q.options.forEach((optText, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'option-btn';
          btn.dataset.optionIndex = String(idx);
          const key = document.createElement('span');
          key.className = 'option-key';
          key.textContent = String(idx + 1);
          const label = document.createElement('span');
          label.textContent = optText;
          btn.appendChild(key);
          btn.appendChild(label);
          if (player.isCpu) {
            btn.disabled = true;
          } else {
            btn.addEventListener('click', () => this.submitAnswer(idx));
          }
          this.dom.optionsList.appendChild(btn);
        });
      }

      // Temporizador visual con anillo SVG
      this.startQuestionTimer();
      this.openModal(this.dom.questionModal);

      if (player.isCpu) {
        this.schedule(() => {
          if (this.mode !== 'playing' || !this.activeQuestion || this.activeQuestion.answered) return;
          // CPU tiene ~62% de acierto para partidas emocionantes y justas
          const knows = Math.random() < 0.62;
          let choice = q.answerIndex;
          if (!knows) {
            const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
            choice = wrongs[Math.floor(Math.random() * wrongs.length)];
          }
          this.submitAnswer(choice, true);
        }, 1400);
      }
    }

    revealClassicAnswer() {
      if (!this.activeQuestion || !this.activeQuestion.useClassic || this.activeQuestion.answered) return;
      this.stopQuestionTimer();
      this.sound.playClick();
      this.activeQuestion.revealed = true;
      this.dom.classicRevealBtn.hidden = true;
      this.dom.classicRevealedBox.hidden = false;
      this.dom.classicJudgeRow.hidden = false;
    }

    submitClassicResult(isCorrect) {
      if (!this.activeQuestion || !this.activeQuestion.useClassic || this.activeQuestion.answered) return;
      this.stopQuestionTimer();
      this.dom.classicJudgeRow.hidden = true;
      this.finalizeQuestionResult(isCorrect, { timedOut: false });
    }

    startQuestionTimer() {
      this.stopQuestionTimer();
      if (!this.timerSeconds || this.timerSeconds <= 0) {
        this.dom.timerRingWrap.style.display = 'none';
        return;
      }
      this.dom.timerRingWrap.style.display = 'flex';
      const circumference = 2 * Math.PI * 20;
      this.dom.timerRingFg.style.strokeDasharray = String(circumference);
      this.dom.timerRingFg.style.strokeDashoffset = '0';
      this.timerRemaining = this.timerSeconds;
      this.dom.timerValue.textContent = String(this.timerRemaining);

      this.timerInterval = window.setInterval(() => {
        if (this.mode !== 'playing' || this.phase !== 'question') return;
        this.timerRemaining -= 1;
        const ratio = Math.max(0, this.timerRemaining / this.timerSeconds);
        this.dom.timerRingFg.style.strokeDashoffset = String(circumference * (1 - ratio));
        this.dom.timerValue.textContent = String(Math.max(0, this.timerRemaining));

        if (this.timerRemaining <= 5 && this.timerRemaining > 0) {
          this.sound.playTick();
        }
        if (this.timerRemaining <= 0) {
          this.stopQuestionTimer();
          if (this.activeQuestion && this.activeQuestion.useClassic) {
            this.dom.classicRevealBtn.hidden = true;
            this.dom.classicRevealedBox.hidden = false;
            this.dom.classicJudgeRow.hidden = true;
            this.finalizeQuestionResult(false, { timedOut: true });
          } else {
            this.submitAnswer(-1, false);
          }
        }
      }, 1000);
    }

    stopQuestionTimer() {
      if (this.timerInterval) {
        window.clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    }

    submitAnswer(selectedIndex, isCpuPick = false) {
      if (!this.activeQuestion || this.activeQuestion.answered) return;
      this.stopQuestionTimer();

      const q = this.activeQuestion;
      const isCorrect = selectedIndex === q.answerIndex;

      const optionBtns = this.dom.optionsList.querySelectorAll('.option-btn');
      optionBtns.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === q.answerIndex) btn.classList.add('is-correct');
        if (idx === selectedIndex && !isCorrect) btn.classList.add('is-wrong');
        if (isCpuPick && idx === selectedIndex) btn.classList.add('is-cpu-pick');
      });

      this.finalizeQuestionResult(isCorrect, { timedOut: selectedIndex === -1 });
    }

    finalizeQuestionResult(isCorrect, meta = {}) {
      const q = this.activeQuestion;
      const player = this.getCurrentPlayer();
      q.answered = true;
      q.correct = isCorrect;

      player.answered += 1;
      if (isCorrect) player.correct += 1;

      this.setBodyState('playing', 'feedback');
      this.dom.questionFeedback.hidden = false;
      this.dom.questionFeedback.className = 'question-feedback';

      let heading = '';
      if (isCorrect) {
        const cat = CATEGORY_MAP[q.categoryId];
        if (q.isFinal) {
          heading = `¡Victoria de ${player.name}! Pregunta Final correcta.`;
          this.sound.playVictory();
          this.spawnConfetti(80);
        } else if (q.isHq && !player.wedges.includes(q.categoryId)) {
          player.wedges.push(q.categoryId);
          q.awardedWedge = true;
          heading = `¡Correcto! ${player.name} gana el Quesito de ${cat.name} y vuelve a tirar.`;
          this.sound.playWedge();
          this.spawnConfetti(45);
          this.showToast(`¡Quesito de ${cat.name} para ${player.name}!`);
        } else {
          heading = `¡Correcto! ${player.name} conserva el turno.`;
          this.sound.playCorrect();
        }
        this.dom.questionFeedback.classList.add('is-correct');
      } else {
        heading = meta.timedOut
          ? `¡Tiempo agotado! La respuesta correcta era: ${q.options[q.answerIndex]}.`
          : `Incorrecto. La respuesta correcta era: ${q.options[q.answerIndex]}.`;
        this.sound.playWrong();
        this.dom.questionFeedback.classList.add('is-wrong');
      }

      this.dom.questionFeedback.innerHTML = '';
      const h = document.createElement('div');
      h.className = 'feedback-heading';
      h.textContent = heading;
      this.dom.questionFeedback.appendChild(h);
      if (!q.useClassic) {
        const exp = document.createElement('div');
        exp.textContent = q.explanation;
        this.dom.questionFeedback.appendChild(exp);
      }

      this.renderTokens();
      this.updateHUD();
      this.persistActiveGame();

      this.dom.questionContinueBtn.hidden = false;
      this.dom.questionContinueBtn.textContent = q.isFinal && isCorrect ? 'Ver podio' : 'Continuar';
      if (!player.isCpu) {
        this.dom.questionContinueBtn.focus();
      } else {
        this.schedule(() => {
          if (this.mode === 'playing' && this.phase === 'feedback') {
            this.afterQuestionContinue();
          }
        }, 2100);
      }
    }

    afterQuestionContinue() {
      if (!this.activeQuestion) return;
      const q = this.activeQuestion;
      this.activeQuestion = null;
      this.closeModal(this.dom.questionModal);

      if (q.isFinal && q.correct) {
        this.triggerVictory(this.getCurrentPlayer());
        return;
      }

      if (q.correct) {
        const player = this.getCurrentPlayer();
        const readyNow = hasRequiredWedges(player, this.requiredWedges);
        if (readyNow && player.nodeId !== 'hub') {
          this.showToast(`¡${player.name} va al Centro por la Pregunta Final!`);
        }
        this.beginTurn();
      } else {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        if (this.currentPlayerIndex === 0) this.turnCount += 1;
        this.beginTurn();
      }
    }

    // -----------------------------------------------------------------------
    // Victoria, Pausa y Reglas
    // -----------------------------------------------------------------------

    triggerVictory(winner) {
      this.clearScheduledTimers();
      this.clearSavedGame();
      this.stats.wins = (this.stats.wins || 0) + (winner.isCpu ? 0 : 1);
      this.savePrefs();

      const elapsedSec = Math.max(1, Math.round((Date.now() - this.startTimeMs) / 1000));
      const mins = Math.floor(elapsedSec / 60);
      const secs = elapsedSec % 60;
      const timeStr = `${mins}:${String(secs).padStart(2, '0')}`;
      const acc = winner.answered > 0 ? Math.round((winner.correct / winner.answered) * 100) : 0;

      this.dom.victoryHeading.textContent = `¡${winner.name} ha ganado la partida!`;
      this.dom.victorySubtitle.textContent = `Completó los ${this.requiredWedges} quesitos y superó la Pregunta Final en el centro.`;

      this.dom.victoryStats.innerHTML = '';
      [
        { n: timeStr, l: 'Duración' },
        { n: `${acc}%`, l: 'Acierto campeón' },
        { n: String(this.turnCount), l: 'Rondas jugadas' }
      ].forEach((s) => {
        const tile = document.createElement('div');
        tile.className = 'stat-tile';
        const num = document.createElement('div');
        num.className = 'stat-num tabular';
        num.textContent = s.n;
        const lbl = document.createElement('div');
        lbl.className = 'stat-lbl';
        lbl.textContent = s.l;
        tile.appendChild(num);
        tile.appendChild(lbl);
        this.dom.victoryStats.appendChild(tile);
      });

      const sorted = this.players.slice().sort((a, b) => {
        if (b.wedges.length !== a.wedges.length) return b.wedges.length - a.wedges.length;
        return b.correct - a.correct;
      });
      this.dom.standingsBody.innerHTML = '';
      sorted.forEach((p) => {
        const tr = document.createElement('tr');
        const tdName = document.createElement('td');
        tdName.textContent = p.name + (p.id === winner.id ? ' ★' : '');
        const tdW = document.createElement('td');
        tdW.className = 'tabular';
        tdW.textContent = `${p.wedges.length}/${this.requiredWedges}`;
        const tdC = document.createElement('td');
        tdC.className = 'tabular';
        tdC.textContent = `${p.correct}/${p.answered}`;
        tr.appendChild(tdName);
        tr.appendChild(tdW);
        tr.appendChild(tdC);
        this.dom.standingsBody.appendChild(tr);
      });

      this.setBodyState('gameover', 'roll');
      this.openModal(this.dom.victoryModal);
    }

    togglePause() {
      if (this.mode === 'playing') {
        this.setBodyState('paused');
        this.openModal(this.dom.pauseModal);
      } else if (this.mode === 'paused') {
        this.closeModal(this.dom.pauseModal);
        this.setBodyState('playing');
      }
    }

    openRules() {
      this.returnModeAfterRules = this.mode;
      if (this.mode === 'playing') {
        this.setBodyState('paused');
      }
      this.openModal(this.dom.rulesModal);
    }

    closeRules() {
      this.closeModal(this.dom.rulesModal);
      if (this.returnModeAfterRules === 'playing') {
        this.setBodyState('playing');
      }
      this.returnModeAfterRules = null;
    }

    // -----------------------------------------------------------------------
    // Actualización de HUD, Toast y Confeti
    // -----------------------------------------------------------------------

    updateHUD() {
      const player = this.getCurrentPlayer();
      if (!player) return;
      this.dom.turnPlayerName.textContent = player.name;
      this.dom.turnBadgeType.textContent = player.isCpu ? 'CPU · IA' : 'Humano';
      this.dom.goalMeta.textContent = `Meta: ${this.requiredWedges} quesitos`;

      this.dom.playersList.innerHTML = '';
      this.players.forEach((p) => {
        const isActive = p.id === this.currentPlayerIndex;
        const li = document.createElement('li');
        li.className = `player-card${isActive ? ' is-active' : ''}`;

        li.appendChild(createMiniPieSvg(p));

        const info = document.createElement('div');
        info.className = 'player-info';
        const nm = document.createElement('div');
        nm.className = 'player-name';
        nm.textContent = p.name;
        const rl = document.createElement('div');
        rl.className = 'player-role';
        rl.textContent = isActive
          ? hasRequiredWedges(p, this.requiredWedges)
            ? 'En turno · Centro (exacta)'
            : 'En turno'
          : p.isCpu
            ? 'CPU'
            : `${p.correct}/${p.answered} aciertos`;
        info.appendChild(nm);
        info.appendChild(rl);
        li.appendChild(info);

        const score = document.createElement('div');
        score.className = 'player-score';
        const cnt = document.createElement('span');
        cnt.className = 'player-wedge-count tabular';
        cnt.textContent = `${p.wedges.length}/${this.requiredWedges}`;
        const lbl = document.createElement('span');
        lbl.className = 'player-wedge-label';
        lbl.textContent = 'quesitos';
        score.appendChild(cnt);
        score.appendChild(lbl);
        li.appendChild(score);

        this.dom.playersList.appendChild(li);
      });

      this.updateRollButton();
    }

    updateRollButton() {
      const player = this.getCurrentPlayer();
      const canRoll = this.mode === 'playing' && this.phase === 'roll' && player && !player.isCpu;
      this.dom.rollBtn.disabled = !canRoll;
      if (this.phase === 'rolling') {
        this.dom.rollBtn.textContent = 'Tirando…';
      } else if (this.phase === 'move') {
        this.dom.rollBtn.textContent = 'Elige casilla';
      } else if (this.phase === 'moving') {
        this.dom.rollBtn.textContent = 'Moviendo…';
      } else if (this.phase === 'question' || this.phase === 'feedback') {
        this.dom.rollBtn.textContent = 'Respondiendo…';
      } else if (player && player.isCpu) {
        this.dom.rollBtn.textContent = 'Turno de CPU';
      } else {
        this.dom.rollBtn.textContent = 'Tirar dado';
      }
    }

    setStatus(html) {
      this.dom.statusLine.innerHTML = html;
    }

    showBoardHint(text) {
      if (!text) {
        this.dom.boardHint.classList.remove('is-visible');
        return;
      }
      this.dom.boardHint.textContent = text;
      this.dom.boardHint.classList.add('is-visible');
    }

    showToast(text) {
      this.dom.wedgeToast.textContent = text;
      this.dom.wedgeToast.classList.add('is-visible');
      if (this.toastTimeout) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.dom.wedgeToast.classList.remove('is-visible');
      }, 2400);
    }

    spawnConfetti(count) {
      const layer = this.dom.confettiLayer;
      const palette = CATEGORIES.map((c) => c.color).concat(['#f0d78e', '#ffffff']);
      for (let i = 0; i < count; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = palette[i % palette.length];
        piece.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
        piece.style.animationDelay = `${Math.random() * 0.35}s`;
        layer.appendChild(piece);
        window.setTimeout(() => piece.remove(), 3600);
      }
    }

    updateMuteButton() {
      this.dom.muteBtn.setAttribute('aria-pressed', String(this.sound.muted));
      this.dom.muteBtn.setAttribute('aria-label', this.sound.muted ? 'Activar sonido' : 'Silenciar sonido');
      this.dom.muteBtn.innerHTML = this.sound.muted
        ? '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>'
        : '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }

    openModal(el) {
      el.classList.add('is-open');
      el.setAttribute('aria-hidden', 'false');
    }

    closeModal(el) {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    }

    closeAllModals() {
      [
        this.dom.titleModal,
        this.dom.questionModal,
        this.dom.hubModal,
        this.dom.pauseModal,
        this.dom.rulesModal,
        this.dom.victoryModal
      ].forEach((m) => this.closeModal(m));
    }

    // -----------------------------------------------------------------------
    // Eventos y Atajos de Teclado
    // -----------------------------------------------------------------------

    bindEvents() {
      this.dom.setupCount.addEventListener('change', () => this.renderSetupRows());

      this.dom.startBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playClick();
        this.startNewGame(this.collectSetupConfig());
      });

      this.dom.resumeSavedBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playClick();
        this.resumeSavedGame();
      });

      this.dom.rollBtn.addEventListener('click', () => {
        this.dom.rollBtn.blur();
        this.rollDice();
      });

      this.dom.questionContinueBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.afterQuestionContinue();
      });

      this.dom.classicRevealBtn.addEventListener('click', () => {
        this.revealClassicAnswer();
      });

      this.dom.classicCorrectBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.submitClassicResult(true);
      });

      this.dom.classicWrongBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.submitClassicResult(false);
      });

      this.dom.muteBtn.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.sound.setMuted(!this.sound.muted);
        this.stats.muted = this.sound.muted;
        this.savePrefs();
        this.updateMuteButton();
      });

      this.dom.rulesBtn.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.sound.playClick();
        this.openRules();
      });

      this.dom.rulesCloseBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.closeRules();
      });

      this.dom.pauseBtn.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.sound.playClick();
        this.togglePause();
      });

      this.dom.pauseResumeBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.togglePause();
      });

      this.dom.pauseRestartBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.startNewGame(this.collectSetupConfig());
      });

      this.dom.pauseTitleBtn.addEventListener('click', () => {
        this.clearScheduledTimers();
        this.closeAllModals();
        this.setBodyState('title', 'roll');
        this.renderPreviewTokens();
        if (this.stats.savedGame) this.dom.resumeSavedBtn.hidden = false;
        this.openModal(this.dom.titleModal);
      });

      this.dom.playAgainBtn.addEventListener('click', () => {
        this.sound.playClick();
        this.startNewGame(this.collectSetupConfig());
      });

      this.dom.backToTitleBtn.addEventListener('click', () => {
        this.clearScheduledTimers();
        this.closeAllModals();
        this.setBodyState('title', 'roll');
        this.renderPreviewTokens();
        this.openModal(this.dom.titleModal);
      });

      // Teclado global
      window.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        const isTyping = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';

        if (e.key.toLowerCase() === 'm' && !isTyping) {
          this.dom.muteBtn.click();
          return;
        }

        if (this.dom.rulesModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeRules();
          return;
        }

        if (this.mode === 'title') {
          if (!isTyping && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            this.dom.startBtn.click();
          }
          return;
        }

        if (e.key === 'Escape' || (e.key.toLowerCase() === 'p' && !isTyping)) {
          if (this.mode === 'playing' && (this.phase === 'roll' || this.phase === 'move' || this.phase === 'cpu_turn')) {
            e.preventDefault();
            this.togglePause();
          } else if (this.mode === 'paused') {
            e.preventDefault();
            this.togglePause();
          }
          return;
        }

        if (this.mode === 'playing' && !isTyping) {
          if (this.phase === 'roll' && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            this.rollDice();
          } else if (this.phase === 'question' && this.activeQuestion && !this.getCurrentPlayer().isCpu) {
            if (this.activeQuestion.useClassic) {
              if (!this.activeQuestion.revealed && (e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                this.revealClassicAnswer();
              } else if (this.activeQuestion.revealed && (e.key === '1' || e.key.toLowerCase() === 'a')) {
                e.preventDefault();
                this.submitClassicResult(true);
              } else if (this.activeQuestion.revealed && (e.key === '2' || e.key.toLowerCase() === 'f')) {
                e.preventDefault();
                this.submitClassicResult(false);
              }
            } else if (['1', '2', '3', '4'].includes(e.key)) {
              e.preventDefault();
              this.submitAnswer(Number(e.key) - 1);
            }
          } else if (this.phase === 'feedback' && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            this.afterQuestionContinue();
          }
        }
      });
    }
  }

  // Arranque seguro al cargar el DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.trivialApp = new TrivialGame();
    });
  } else {
    window.trivialApp = new TrivialGame();
  }
})(typeof window !== 'undefined' ? window : globalThis);
