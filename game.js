/**
 * game.js — Motor completo de GhostTrivial (SVG de alta precisión + Web Audio API)
 * 100% client-side, sin backend, listo para GitHub Pages y pruebas con Node.js.
 */

(function (root) {
  'use strict';

  const STORAGE_KEY = 'ghosttrivial_save_v1';
  const DATA =
    typeof root !== 'undefined' && root.TRIVIAL_DATA
      ? root.TRIVIAL_DATA
      : typeof require === 'function'
        ? require('./questions.js')
        : null;

  function esc(text) {
    return String(text).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  }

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

  const DIFFICULTY_LEVELS = ['fácil', 'media', 'difícil'];

  function getNextAdaptiveDifficulty(current, streak, missStreak, usedHint) {
    let idx = DIFFICULTY_LEVELS.indexOf(current);
    if (idx === -1) idx = 1; // media por defecto
    if (!usedHint && streak >= 2 && idx < DIFFICULTY_LEVELS.length - 1) {
      return DIFFICULTY_LEVELS[idx + 1];
    }
    if (missStreak >= 2 && idx > 0) {
      return DIFFICULTY_LEVELS[idx - 1];
    }
    return DIFFICULTY_LEVELS[idx];
  }

  function computeCategorySummary(players, categories) {
    const list = Array.isArray(players) ? players : [];
    const cats = Array.isArray(categories) ? categories : CATEGORIES;
    const humans = list.filter((p) => !p.isCpu);
    const scope = humans.length > 0 ? humans : list;

    const rows = cats.map((cat) => {
      let correct = 0;
      let answered = 0;
      scope.forEach((p) => {
        const entry = p.catStats && p.catStats[cat.id];
        if (entry) {
          correct += entry.correct || 0;
          answered += entry.answered || 0;
        }
      });
      const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : null;
      return {
        id: cat.id,
        name: cat.shortName || cat.name,
        fullName: cat.name,
        color: cat.color,
        correct,
        answered,
        accuracy
      };
    });

    const attempted = rows.filter((r) => r.answered > 0);
    let strongest = null;
    let weakest = null;
    if (attempted.length > 0) {
      strongest = attempted.slice().sort((a, b) => {
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return b.answered - a.answered;
      })[0];
      weakest = attempted.slice().sort((a, b) => {
        if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
        return b.answered - a.answered;
      })[0];
      if (attempted.length === 1) {
        weakest = strongest.accuracy < 60 ? strongest : null;
      } else if (weakest.id === strongest.id) {
        weakest = null;
      }
    }

    return { rows, strongest, weakest, isHumanScope: humans.length > 0 };
  }

  // =========================================================================
  // Exportación para pruebas unitarias en Node.js
  // =========================================================================
  const PURE_API = {
    BOARD_GEOM,
    DIFFICULTY_LEVELS,
    buildBoardGraph,
    getReachableDestinations,
    shortestDistance,
    hasRequiredWedges,
    selectBestCpuMove,
    getNextAdaptiveDifficulty,
    computeCategorySummary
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
      this.difficultyMode = 'all'; // all | fácil | media | difícil | adaptive
      this.focusFilter = 'all'; // all | cat:<id> | topic:<name>
      this.timerSeconds = 30;
      this.players = [];
      this.currentPlayerIndex = 0;
      this.lastRoll = 6;
      this.reachable = {};
      this.activeQuestion = null;
      this.isFinalQuestion = false;
      this.isReviewMode = false;
      this.reviewQueue = [];
      this.reviewIndex = 0;
      this.reviewMasteredCount = 0;
      this.timerRemaining = 0;
      this.timerInterval = null;
      this.pendingTimers = new Set();
      this.deferred = [];
      this.pending = null; // lo que queda por resolver del turno, para recuperarlo al recargar
      this.lastConfig = null;
      this.turnCount = 0;
      this.startTimeMs = 0;
      this.speechSupported =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance === 'function';

      // Referencias DOM
      this.dom = {
        shell: document.querySelector('.game-shell'),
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
        notebookBtn: document.getElementById('notebook-btn'),
        notebookBadge: document.getElementById('notebook-badge'),
        rulesBtn: document.getElementById('rules-btn'),
        pauseBtn: document.getElementById('pause-btn'),
        // Modales
        titleModal: document.getElementById('title-modal'),
        setupCount: document.getElementById('setup-count'),
        setupMode: document.getElementById('setup-mode'),
        setupTimer: document.getElementById('setup-timer'),
        setupAnswerMode: document.getElementById('setup-answer-mode'),
        setupDifficulty: document.getElementById('setup-difficulty'),
        setupFocus: document.getElementById('setup-focus'),
        customDeckStatus: document.getElementById('custom-deck-status'),
        manageDecksBtn: document.getElementById('manage-decks-btn'),
        setupPlayers: document.getElementById('setup-players'),
        startBtn: document.getElementById('start-btn'),
        resumeSavedBtn: document.getElementById('resume-saved-btn'),
        // Pregunta
        questionModal: document.getElementById('question-modal'),
        questionBanner: document.getElementById('question-banner'),
        questionCatIcon: document.getElementById('question-cat-icon'),
        questionCatKicker: document.getElementById('question-cat-kicker'),
        questionCatName: document.getElementById('question-cat-name'),
        speakBtn: document.getElementById('speak-btn'),
        timerRingWrap: document.getElementById('timer-ring-wrap'),
        timerRingFg: document.getElementById('timer-ring-fg'),
        timerValue: document.getElementById('timer-value'),
        questionDiffBadge: document.getElementById('question-diff-badge'),
        questionTopicBadge: document.getElementById('question-topic-badge'),
        questionStreakBadge: document.getElementById('question-streak-badge'),
        questionReviewBadge: document.getElementById('question-review-badge'),
        questionPlayerLine: document.getElementById('question-player-line'),
        questionText: document.getElementById('question-text'),
        hintBtn: document.getElementById('hint-btn'),
        hintBox: document.getElementById('hint-box'),
        optionsList: document.getElementById('options-list'),
        classicAnswerPanel: document.getElementById('classic-answer-panel'),
        reviewExitBtn: document.getElementById('review-exit-btn'),
        classicRevealBtn: document.getElementById('classic-reveal-btn'),
        classicRevealedBox: document.getElementById('classic-revealed-box'),
        classicCorrectText: document.getElementById('classic-correct-text'),
        classicExplanationText: document.getElementById('classic-explanation-text'),
        classicJudgeRow: document.getElementById('classic-judge-row'),
        classicCorrectBtn: document.getElementById('classic-correct-btn'),
        classicWrongBtn: document.getElementById('classic-wrong-btn'),
        questionFeedback: document.getElementById('question-feedback'),
        autoSpeakWrap: document.getElementById('auto-speak-wrap'),
        autoSpeakToggle: document.getElementById('auto-speak-toggle'),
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
        victoryCatStats: document.getElementById('victory-cat-stats'),
        standingsBody: document.getElementById('standings-body'),
        victoryReviewBtn: document.getElementById('victory-review-btn'),
        playAgainBtn: document.getElementById('play-again-btn'),
        backToTitleBtn: document.getElementById('back-to-title-btn'),
        // Cuaderno de fallos
        notebookModal: document.getElementById('notebook-modal'),
        notebookSummary: document.getElementById('notebook-summary'),
        notebookFilter: document.getElementById('notebook-filter'),
        notebookList: document.getElementById('notebook-list'),
        notebookClearBtn: document.getElementById('notebook-clear-btn'),
        notebookCloseBtn: document.getElementById('notebook-close-btn'),
        notebookReviewBtn: document.getElementById('notebook-review-btn'),
        // Mazos propios
        decksModal: document.getElementById('decks-modal'),
        decksCountLine: document.getElementById('decks-count-line'),
        deckModeSelect: document.getElementById('deck-mode-select'),
        deckFileInput: document.getElementById('deck-file-input'),
        downloadJsonTpl: document.getElementById('download-json-tpl'),
        downloadCsvTpl: document.getElementById('download-csv-tpl'),
        deckFeedback: document.getElementById('deck-feedback'),
        manualQForm: document.getElementById('manual-q-form'),
        customQuestionsList: document.getElementById('custom-questions-list'),
        deckClearBtn: document.getElementById('deck-clear-btn'),
        decksCloseBtn: document.getElementById('decks-close-btn'),
        // Toast & confeti
        wedgeToast: document.getElementById('wedge-toast'),
        confettiLayer: document.getElementById('confetti-layer')
      };

      this.nodeElements = {};
      this.tokenElements = {};
      this.toastTimeout = null;
      this.stats = this.loadPrefs();
      this.returnModeAfterRules = null;
      this.returnModeAfterNotebook = null;
      this.returnModalAfterNotebook = null;
      this.returnModeAfterDecks = null;

      this.init();
    }

    init() {
      this.sound.setMuted(Boolean(this.stats.muted));
      this.updateMuteButton();
      this.renderLegend();
      this.buildSvgBoard();
      this.renderDice(6);
      this.populateFocusOptions();
      this.populateNotebookFilter();
      this.updateCustomDeckStatus();
      this.updateNotebookBadge();
      if (this.dom.autoSpeakToggle) {
        this.dom.autoSpeakToggle.checked = Boolean(this.stats.autoSpeakExplanation);
      }
      if (!this.speechSupported) {
        if (this.dom.speakBtn) this.dom.speakBtn.hidden = true;
        if (this.dom.autoSpeakWrap) this.dom.autoSpeakWrap.hidden = true;
      }
      this.renderSetupRows();
      this.bindEvents();
      this.setBodyState('title', 'roll');

      if (this.stats.savedGame) {
        this.dom.resumeSavedBtn.hidden = false;
      }

      // Soporte para ?autostart=1
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !this.stats.savedGame) {
        this.startNewGame({
          count: 2,
          requiredWedges: 6,
          timerSeconds: 30,
          answerMode: 'test',
          difficultyMode: 'all',
          focusFilter: 'all',
          configs: [
            { name: 'Jugador 1', isCpu: false, difficultyPref: 'auto' },
            { name: 'CPU Sofía', isCpu: true, difficultyPref: 'auto' }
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
        // En pausa no se pierde: se ejecuta al reanudar
        if (this.mode === 'paused') this.deferred.push(fn);
        else fn();
      }, ms);
      this.pendingTimers.add(id);
      return id;
    }

    clearScheduledTimers() {
      this.pendingTimers.forEach((id) => window.clearTimeout(id));
      this.pendingTimers.clear();
      this.deferred = [];
      this.stopQuestionTimer();
      this.stopSpeech();
    }

    setBodyState(mode, phase) {
      if (this.mode === 'paused' && mode === 'playing' && this.deferred.length > 0) {
        const waiting = this.deferred;
        this.deferred = [];
        waiting.forEach((fn) => this.schedule(fn, 250));
      }
      this.mode = mode;
      if (phase) this.phase = phase;
      document.body.dataset.state = this.mode;
      document.body.dataset.phase = this.phase;
    }

    loadPrefs() {
      const defaults = {
        muted: false,
        wins: 0,
        savedGame: null,
        missedNotebook: [],
        customQuestions: [],
        customDeckMode: 'merge',
        autoSpeakExplanation: false
      };
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          ...defaults,
          ...parsed,
          missedNotebook: Array.isArray(parsed.missedNotebook) ? parsed.missedNotebook : [],
          customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
          savedGame: this.isValidSavedGame(parsed.savedGame) ? parsed.savedGame : null,
          customDeckMode: parsed.customDeckMode === 'custom_only' ? 'custom_only' : 'merge',
          autoSpeakExplanation: Boolean(parsed.autoSpeakExplanation)
        };
      } catch {
        return defaults;
      }
    }

    isValidSavedGame(saved) {
      return Boolean(
        saved &&
          Array.isArray(saved.players) &&
          saved.players.length >= 1 &&
          saved.players.length <= 6 &&
          Number.isInteger(saved.currentPlayerIndex) &&
          saved.players.every(
            (p, i) => p && p.id === i && this.graph.nodes[p.nodeId] && Array.isArray(p.wedges)
          )
      );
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
      if (this.isReviewMode) return;
      if (!this.players || this.players.length === 0) return;
      this.stats.savedGame = {
        requiredWedges: this.requiredWedges,
        answerMode: this.answerMode,
        difficultyMode: this.difficultyMode,
        focusFilter: this.focusFilter,
        timerSeconds: this.timerSeconds,
        currentPlayerIndex: this.currentPlayerIndex,
        turnCount: this.turnCount,
        startTimeMs: this.startTimeMs,
        pending: this.pending,
        lastConfig: this.lastConfig,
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
          answered: p.answered,
          difficultyPref: p.difficultyPref || 'auto',
          currentDiff: p.currentDiff || 'media',
          streak: p.streak || 0,
          missStreak: p.missStreak || 0,
          catStats: p.catStats || {}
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
    // Auxiliares educativos: banco activo, enfoque, voz y cuaderno
    // -----------------------------------------------------------------------

    getActiveBank() {
      return DATA.buildMergedBank(this.stats.customQuestions, this.stats.customDeckMode);
    }

    countBankQuestions(bank) {
      return CATEGORIES.reduce((sum, cat) => sum + ((bank[cat.id] || []).length), 0);
    }

    populateFocusOptions() {
      const sel = this.dom.setupFocus;
      if (!sel) return;
      const prev = sel.value || 'all';
      sel.innerHTML = '';
      sel.add(new Option('Todas las categorías', 'all'));

      const catGroup = document.createElement('optgroup');
      catGroup.label = 'Por categoría';
      CATEGORIES.forEach((cat) => {
        catGroup.appendChild(new Option(cat.name, `cat:${cat.id}`));
      });
      sel.appendChild(catGroup);

      const topics = DATA.getAvailableTopics(this.getActiveBank());
      if (topics.length > 0) {
        const topicGroup = document.createElement('optgroup');
        topicGroup.label = 'Por subtema';
        topics.forEach((t) => {
          topicGroup.appendChild(new Option(t, `topic:${t}`));
        });
        sel.appendChild(topicGroup);
      }

      if (Array.from(sel.options).some((o) => o.value === prev)) {
        sel.value = prev;
      } else {
        sel.value = 'all';
      }
    }

    populateNotebookFilter() {
      const sel = this.dom.notebookFilter;
      if (!sel) return;
      sel.innerHTML = '';
      sel.add(new Option('Todas', 'all'));
      CATEGORIES.forEach((cat) => {
        sel.add(new Option(cat.shortName, cat.id));
      });
    }

    updateCustomDeckStatus() {
      const customCount = this.stats.customQuestions.length;
      const total = this.countBankQuestions(this.getActiveBank());
      if (this.dom.customDeckStatus) {
        if (customCount === 0) {
          this.dom.customDeckStatus.textContent = `Mazo base: ${total} preguntas`;
        } else if (this.stats.customDeckMode === 'custom_only') {
          this.dom.customDeckStatus.textContent = `Solo mazo propio: ${customCount} preguntas`;
        } else {
          this.dom.customDeckStatus.textContent = `${total} preguntas (${customCount} propia${customCount === 1 ? '' : 's'})`;
        }
      }
      if (this.dom.decksCountLine) {
        this.dom.decksCountLine.textContent =
          customCount === 0
            ? 'Aún no hay preguntas propias. Importa un archivo JSON/CSV o añádelas aquí.'
            : `${customCount} pregunta${customCount === 1 ? '' : 's'} propia${customCount === 1 ? '' : 's'} guardada${customCount === 1 ? '' : 's'} en este navegador.`;
      }
      if (this.dom.deckModeSelect) {
        this.dom.deckModeSelect.value = this.stats.customDeckMode;
      }
    }

    updateNotebookBadge() {
      const pending = this.stats.missedNotebook.filter((item) => !item.mastered).length;
      if (this.dom.notebookBadge) {
        this.dom.notebookBadge.textContent = String(pending);
        this.dom.notebookBadge.hidden = pending === 0;
      }
      if (this.dom.victoryReviewBtn) {
        this.dom.victoryReviewBtn.hidden = pending === 0;
        this.dom.victoryReviewBtn.textContent = `Repasar fallos (${pending})`;
      }
    }

    stopSpeech() {
      if (this.dom.speakBtn) this.dom.speakBtn.classList.remove('is-speaking');
      if (!this.speechSupported) return;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar errores de síntesis en navegadores restringidos
      }
    }

    speakText(text) {
      if (!this.speechSupported || !text) return;
      this.stopSpeech();
      try {
        const utter = new window.SpeechSynthesisUtterance(String(text));
        utter.lang = 'es-ES';
        utter.rate = 0.98;
        const voices = window.speechSynthesis.getVoices() || [];
        const esVoice =
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es-es')) ||
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
        if (esVoice) utter.voice = esVoice;
        if (this.dom.speakBtn) this.dom.speakBtn.classList.add('is-speaking');
        utter.onend = () => {
          if (this.dom.speakBtn) this.dom.speakBtn.classList.remove('is-speaking');
        };
        utter.onerror = () => {
          if (this.dom.speakBtn) this.dom.speakBtn.classList.remove('is-speaking');
        };
        window.speechSynthesis.speak(utter);
      } catch {
        if (this.dom.speakBtn) this.dom.speakBtn.classList.remove('is-speaking');
      }
    }

    speakCurrentQuestion() {
      if (!this.activeQuestion) return;
      const q = this.activeQuestion;
      if (q.answered && q.explanation) {
        this.speakText(q.explanation);
        return;
      }
      let speech = `${q.question}`;
      if (!q.useClassic && Array.isArray(q.options)) {
        speech += '. Opciones: ' + q.options.map((o, i) => `${i + 1}, ${o}`).join('. ');
      }
      this.speakText(speech);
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
      g.appendChild(svgEl('image', { href: './logo.png', x: -19, y: -20, width: 38, height: 38 }));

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
        roleSel.className = 'setup-select setup-role-select';
        roleSel.setAttribute('aria-label', `Tipo del jugador ${i + 1}`);
        roleSel.dataset.playerIdx = String(i);
        roleSel.add(new Option('Humano', 'human'));
        roleSel.add(new Option('CPU (IA)', 'cpu'));
        roleSel.value = i === 1 && count === 2 ? 'cpu' : 'human';

        const diffSel = document.createElement('select');
        diffSel.className = 'setup-select setup-diff-select';
        diffSel.setAttribute('aria-label', `Dificultad del jugador ${i + 1}`);
        diffSel.dataset.playerIdx = String(i);
        diffSel.add(new Option('Auto', 'auto'));
        diffSel.add(new Option('Fácil', 'fácil'));
        diffSel.add(new Option('Media', 'media'));
        diffSel.add(new Option('Difícil', 'difícil'));
        diffSel.value = 'auto';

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
        row.appendChild(diffSel);
        this.dom.setupPlayers.appendChild(row);
      }
    }

    collectSetupConfig() {
      const count = Number(this.dom.setupCount.value) || 2;
      const requiredWedges = Number(this.dom.setupMode.value) || 6;
      const timerSeconds = Number(this.dom.setupTimer.value);
      const answerMode = this.dom.setupAnswerMode?.value === 'classic' ? 'classic' : 'test';
      const difficultyMode = this.dom.setupDifficulty?.value || 'all';
      const focusFilter = this.dom.setupFocus?.value || 'all';
      const inputs = this.dom.setupPlayers.querySelectorAll('input');
      const roleSelects = this.dom.setupPlayers.querySelectorAll('.setup-role-select');
      const diffSelects = this.dom.setupPlayers.querySelectorAll('.setup-diff-select');
      const configs = [];
      for (let i = 0; i < count; i++) {
        const rawName = (inputs[i]?.value || '').trim();
        const isCpu = roleSelects[i]?.value === 'cpu';
        const difficultyPref = diffSelects[i]?.value || 'auto';
        configs.push({
          name: rawName || (isCpu ? `CPU ${i + 1}` : DEFAULT_NAMES[i]),
          isCpu,
          difficultyPref
        });
      }
      return { count, requiredWedges, timerSeconds, answerMode, difficultyMode, focusFilter, configs };
    }

    createPlayerCatStats() {
      const out = {};
      CATEGORIES.forEach((c) => {
        out[c.id] = { correct: 0, answered: 0 };
      });
      return out;
    }

    startNewGame(config) {
      const activeBank = this.getActiveBank();
      if (this.countBankQuestions(activeBank) === 0) {
        this.showToast('El mazo propio está vacío. Añade preguntas o combina con las 500 base.');
        this.openDecksModal();
        return;
      }

      this.clearScheduledTimers();
      this.isReviewMode = false;
      this.pending = null;
      this.lastConfig = config;
      this.deck = DATA.createQuestionDeck(undefined, null, activeBank);
      this.requiredWedges = config.requiredWedges;
      this.answerMode = config.answerMode === 'classic' ? 'classic' : 'test';
      this.difficultyMode = config.difficultyMode || 'all';
      this.focusFilter = config.focusFilter || 'all';
      this.timerSeconds = config.timerSeconds;
      this.players = config.configs.map((c, idx) => ({
        id: idx,
        name: c.name,
        isCpu: c.isCpu,
        color: PLAYER_COLORS[idx],
        nodeId: 'hub',
        wedges: [],
        correct: 0,
        answered: 0,
        difficultyPref: c.difficultyPref || 'auto',
        currentDiff:
          c.difficultyPref && c.difficultyPref !== 'auto'
            ? c.difficultyPref
            : this.difficultyMode === 'fácil' || this.difficultyMode === 'difícil'
              ? this.difficultyMode
              : 'media',
        streak: 0,
        missStreak: 0,
        catStats: this.createPlayerCatStats()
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

    /** Pide confirmación si hay una partida guardada que se perdería. */
    confirmDiscard() {
      return (
        !this.stats.savedGame ||
        window.confirm('Hay una partida sin terminar. Si empiezas otra, se perderá. ¿Continuar?')
      );
    }

    resumeSavedGame() {
      const saved = this.stats.savedGame;
      if (!saved || !Array.isArray(saved.players) || saved.players.length === 0) return;
      this.clearScheduledTimers();
      this.isReviewMode = false;
      const activeBank = this.getActiveBank();
      this.deck = DATA.createQuestionDeck(undefined, saved.usedQuestionIds || null, activeBank);
      this.requiredWedges = saved.requiredWedges || 6;
      this.answerMode = saved.answerMode === 'classic' ? 'classic' : 'test';
      this.difficultyMode = saved.difficultyMode || 'all';
      this.focusFilter = saved.focusFilter || 'all';
      this.timerSeconds = saved.timerSeconds !== undefined ? saved.timerSeconds : 30;
      this.players = saved.players.map((p, idx) => ({
        ...p,
        color: p.color || PLAYER_COLORS[idx],
        difficultyPref: p.difficultyPref || 'auto',
        currentDiff: p.currentDiff || 'media',
        streak: p.streak || 0,
        missStreak: p.missStreak || 0,
        catStats: p.catStats || this.createPlayerCatStats()
      }));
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
      this.lastConfig = saved.lastConfig || null;
      this.resumeTurn(saved.pending);
    }

    /** Retoma el turno donde estaba: recargar no sirve para repetir la tirada ni cambiar de pregunta. */
    resumeTurn(pending) {
      const player = this.getCurrentPlayer();
      const type = pending && pending.type;
      if (type === 'move' && pending.roll >= 1 && pending.roll <= 6) {
        this.setBodyState('playing', 'rolling');
        this.renderDice(pending.roll);
        this.onDiceSettled(pending.roll);
      } else if (type === 'land') {
        this.setBodyState('playing', 'moving');
        this.resolveLanding(player.nodeId);
      } else if (
        type === 'question' &&
        pending.q &&
        CATEGORY_MAP[pending.q.categoryId] &&
        Array.isArray(pending.q.options) &&
        pending.q.options.length === 4
      ) {
        this.openQuestionModal(pending.categoryId, Boolean(pending.isHq), Boolean(pending.isFinal), null, pending.q);
      } else {
        this.beginTurn();
      }
    }

    getCurrentPlayer() {
      return this.players[this.currentPlayerIndex];
    }

    // -----------------------------------------------------------------------
    // Ciclo de Turno
    // -----------------------------------------------------------------------

    beginTurn() {
      const player = this.getCurrentPlayer();
      this.pending = null;
      this.reachable = {};
      this.clearReachableHighlights();
      this.clearPathPreview();
      this.updateHUD();
      this.persistActiveGame();

      // Comprobar si puede disputar la Pregunta Final en el Centro
      if (player.nodeId === 'hub' && hasRequiredWedges(player, this.requiredWedges)) {
        this.setStatus(
          `<strong>${esc(player.name)}</strong> tiene los ${this.requiredWedges} quesitos y está en el centro: ¡Pregunta Final!`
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
        this.setStatus(`Turno de <strong>${esc(player.name)}</strong> (CPU). Tirando dado…`);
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
      this.pending = { type: 'move', roll: value };
      this.persistActiveGame();

      if (player.isCpu) {
        this.setStatus(
          `<strong>${esc(player.name)}</strong> sacó un <strong>${value}</strong>. Eligiendo destino…`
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
          this.pending = { type: 'land' };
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
        this.setStatus(`Casilla de dado: <strong>${esc(player.name)}</strong> obtiene una tirada extra automática…`);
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

    resolvePreferredDifficulty(player) {
      if (player && player.difficultyPref && player.difficultyPref !== 'auto') {
        return player.difficultyPref;
      }
      if (this.difficultyMode === 'adaptive') {
        return (player && player.currentDiff) || 'media';
      }
      if (this.difficultyMode === 'fácil' || this.difficultyMode === 'media' || this.difficultyMode === 'difícil') {
        return this.difficultyMode;
      }
      return null;
    }

    openQuestionModal(categoryId, isHq, isFinal, reviewEntry, savedQuestion) {
      this.stopSpeech();
      const inReview = Boolean(reviewEntry);
      const player = inReview
        ? { name: 'Repaso personal', isCpu: false, streak: 0, catStats: {} }
        : this.getCurrentPlayer();

      let effectiveCatId = categoryId;
      let topicFilter = null;
      if (!inReview && !isHq && !isFinal && this.focusFilter && this.focusFilter !== 'all') {
        if (this.focusFilter.startsWith('cat:')) {
          effectiveCatId = this.focusFilter.slice(4);
        } else if (this.focusFilter.startsWith('topic:')) {
          topicFilter = this.focusFilter.slice(6);
          effectiveCatId = DATA.findCategoryForTopic(this.getActiveBank(), topicFilter, categoryId);
        }
      }

      let q;
      if (inReview) {
        const indexed = reviewEntry.options.map((text, idx) => ({
          text,
          isCorrect: idx === reviewEntry.answerIndex
        }));
        const shuffled = DATA.shuffleArray(indexed);
        q = {
          id: reviewEntry.id,
          categoryId: reviewEntry.categoryId,
          difficulty: reviewEntry.difficulty || 'media',
          topic: reviewEntry.topic || DATA.inferQuestionTopic(reviewEntry.categoryId, reviewEntry),
          question: reviewEntry.question,
          options: shuffled.map((o) => o.text),
          answerIndex: shuffled.findIndex((o) => o.isCorrect),
          explanation: reviewEntry.explanation || `Respuesta correcta: ${reviewEntry.correctAnswer}.`,
          clue: reviewEntry.clue || DATA.generateClue(reviewEntry),
          isCustom: Boolean(reviewEntry.isCustom)
        };
      } else if (savedQuestion) {
        q = savedQuestion;
      } else {
        q = this.deck.draw(effectiveCatId, {
          preferredDifficulty: this.resolvePreferredDifficulty(player),
          topicFilter
        });
      }

      const cat = CATEGORY_MAP[q.categoryId] || CATEGORY_MAP[categoryId] || CATEGORIES[0];
      const useClassic = !inReview && this.answerMode === 'classic' && !player.isCpu;

      this.activeQuestion = {
        ...q,
        isHq: inReview ? false : isHq,
        // El quesito es el de la casilla, aunque el mazo propio no tenga preguntas de esa categoría
        wedgeCategoryId: categoryId,
        isFinal: inReview ? false : isFinal,
        isReview: inReview,
        useClassic,
        revealed: false,
        answered: false,
        correct: false,
        usedHint: false,
        awardedWedge: false
      };

      if (inReview) {
        this.setBodyState(this.mode, 'question');
      } else {
        this.setBodyState('playing', 'question');
        this.updateRollButton();
        this.pending = { type: 'question', categoryId, isHq, isFinal, q };
        this.persistActiveGame();
      }
      this.dom.reviewExitBtn.hidden = !inReview;

      this.dom.questionBanner.style.background = cat.color;
      this.dom.questionBanner.style.color = cat.textColor;
      this.dom.questionCatIcon.innerHTML = '';
      this.dom.questionCatIcon.appendChild(createIconSvg(cat.iconPath));
      this.dom.questionCatKicker.textContent = inReview
        ? `Repaso espaciado (${this.reviewIndex + 1}/${this.reviewQueue.length})`
        : isFinal
          ? 'Pregunta Final · Centro'
          : isHq
            ? 'Casilla de Quesito'
            : useClassic
              ? 'Clásico de mesa'
              : 'Pregunta de categoría';
      this.dom.questionCatName.textContent = cat.name;

      // Insignias educativas: dificultad, subtema, racha y modo repaso
      const diffKey = q.difficulty
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      this.dom.questionDiffBadge.textContent =
        q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
      this.dom.questionDiffBadge.className = `meta-tag meta-tag--diff is-${diffKey}`;
      this.dom.questionTopicBadge.textContent = q.topic || 'Cultura general';
      const showStreak = !inReview && !player.isCpu && (player.streak || 0) >= 2;
      this.dom.questionStreakBadge.hidden = !showStreak;
      if (showStreak) {
        this.dom.questionStreakBadge.textContent = `Racha: ${player.streak}`;
      }
      this.dom.questionReviewBadge.hidden = !inReview;

      this.dom.questionPlayerLine.innerHTML = inReview
        ? 'Responde correctamente para marcar esta pregunta como <strong>dominada</strong>.'
        : `Responde: <strong>${esc(player.name)}</strong>${player.isCpu ? ' (CPU)' : ''}`;
      this.dom.questionText.textContent = q.question;

      // Reiniciar pista educativa
      this.dom.hintBtn.hidden = player.isCpu;
      this.dom.hintBtn.disabled = false;
      this.dom.hintBox.hidden = true;
      this.dom.hintBox.textContent = '';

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

      // En Modo Repaso no hay presión de reloj
      if (inReview) {
        this.stopQuestionTimer();
        this.dom.timerRingWrap.style.display = 'none';
      } else {
        this.startQuestionTimer();
      }
      this.openModal(this.dom.questionModal);

      if (player.isCpu && !inReview) {
        this.schedule(() => {
          if (this.mode !== 'playing' || !this.activeQuestion || this.activeQuestion.answered) return;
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

    useHint() {
      if (!this.activeQuestion || this.activeQuestion.answered || this.activeQuestion.usedHint) return;
      const q = this.activeQuestion;
      q.usedHint = true;
      this.sound.playClick();
      this.dom.hintBtn.disabled = true;
      this.dom.hintBox.textContent = q.clue || DATA.generateClue(q);
      this.dom.hintBox.hidden = false;

      // En modo Test (4 opciones), además elimina 2 opciones incorrectas (50/50)
      if (!q.useClassic) {
        const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
        const toEliminate = DATA.shuffleArray(wrongIndices).slice(0, 2);
        const btns = this.dom.optionsList.querySelectorAll('.option-btn');
        toEliminate.forEach((idx) => {
          const btn = btns[idx];
          if (btn) {
            btn.disabled = true;
            btn.classList.add('is-eliminated');
          }
        });
      }
    }

    revealClassicAnswer() {
      if (!this.activeQuestion || !this.activeQuestion.useClassic || this.activeQuestion.answered) return;
      this.stopQuestionTimer();
      this.sound.playClick();
      this.activeQuestion.revealed = true;
      this.dom.hintBtn.disabled = true;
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
      if (selectedIndex >= 0 && !isCpuPick) {
        const btns = this.dom.optionsList.querySelectorAll('.option-btn');
        if (btns[selectedIndex] && btns[selectedIndex].disabled) return;
      }
      this.stopQuestionTimer();

      const q = this.activeQuestion;
      const isCorrect = selectedIndex === q.answerIndex;
      this.dom.hintBtn.disabled = true;

      const optionBtns = this.dom.optionsList.querySelectorAll('.option-btn');
      optionBtns.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === q.answerIndex) btn.classList.add('is-correct');
        if (idx === selectedIndex && !isCorrect) btn.classList.add('is-wrong');
        if (isCpuPick && idx === selectedIndex) btn.classList.add('is-cpu-pick');
      });

      this.finalizeQuestionResult(isCorrect, { timedOut: selectedIndex === -1 });
    }

    recordMissedQuestion(q) {
      const list = this.stats.missedNotebook;
      const existing = list.find((item) => item.id === q.id);
      if (existing) {
        existing.missedCount = (existing.missedCount || 1) + 1;
        existing.lastMissedAt = Date.now();
        existing.mastered = false;
      } else {
        list.unshift({
          id: q.id,
          categoryId: q.categoryId,
          difficulty: q.difficulty || 'media',
          topic: q.topic || DATA.inferQuestionTopic(q.categoryId, q),
          question: q.question,
          options: q.options.slice(),
          answerIndex: q.answerIndex,
          correctAnswer: q.options[q.answerIndex],
          explanation: q.explanation,
          clue: q.clue || DATA.generateClue(q),
          isCustom: Boolean(q.isCustom),
          missedCount: 1,
          lastMissedAt: Date.now(),
          mastered: false
        });
      }
      // Limitar a 120 entradas para mantener localStorage ligero
      if (list.length > 120) list.length = 120;
      this.savePrefs();
      this.updateNotebookBadge();
    }

    markNotebookMastered(questionId) {
      const entry = this.stats.missedNotebook.find((item) => item.id === questionId);
      if (entry && !entry.mastered) {
        entry.mastered = true;
        this.savePrefs();
        this.updateNotebookBadge();
        return true;
      }
      return false;
    }

    finalizeQuestionResult(isCorrect, meta = {}) {
      const q = this.activeQuestion;
      q.answered = true;
      q.correct = isCorrect;

      let heading = '';
      this.dom.questionFeedback.hidden = false;
      this.dom.questionFeedback.className = 'question-feedback';

      if (q.isReview) {
        this.phase = 'feedback';
        document.body.dataset.phase = 'feedback';
        if (isCorrect) {
          this.markNotebookMastered(q.id);
          this.reviewMasteredCount += 1;
          heading = '¡Dominada! Esta pregunta se marca como aprendida en tu cuaderno.';
          this.sound.playCorrect();
          this.dom.questionFeedback.classList.add('is-correct');
        } else {
          this.recordMissedQuestion(q);
          heading = `Seguirá en repaso. La respuesta correcta era: ${q.options[q.answerIndex]}.`;
          this.sound.playWrong();
          this.dom.questionFeedback.classList.add('is-wrong');
        }
        this.dom.questionFeedback.innerHTML = '';
        const h = document.createElement('div');
        h.className = 'feedback-heading';
        h.textContent = heading;
        this.dom.questionFeedback.appendChild(h);
        const exp = document.createElement('div');
        exp.textContent = q.explanation;
        this.dom.questionFeedback.appendChild(exp);

        if (this.stats.autoSpeakExplanation && this.speechSupported) {
          this.speakText(q.explanation);
        }

        this.dom.questionContinueBtn.hidden = false;
        this.dom.questionContinueBtn.textContent =
          this.reviewIndex + 1 < this.reviewQueue.length ? 'Siguiente repaso' : 'Finalizar repaso';
        this.dom.questionContinueBtn.focus();
        return;
      }

      const player = this.getCurrentPlayer();
      player.answered += 1;
      if (isCorrect) player.correct += 1;

      if (!player.catStats) player.catStats = this.createPlayerCatStats();
      if (!player.catStats[q.categoryId]) player.catStats[q.categoryId] = { correct: 0, answered: 0 };
      player.catStats[q.categoryId].answered += 1;
      if (isCorrect) player.catStats[q.categoryId].correct += 1;

      // Racha y dificultad adaptativa
      if (isCorrect) {
        player.streak = q.usedHint ? 0 : (player.streak || 0) + 1;
        player.missStreak = 0;
      } else {
        player.streak = 0;
        player.missStreak = (player.missStreak || 0) + 1;
      }

      let adaptiveNote = '';
      if (this.difficultyMode === 'adaptive' && (!player.difficultyPref || player.difficultyPref === 'auto')) {
        const prevDiff = player.currentDiff || 'media';
        const nextDiff = getNextAdaptiveDifficulty(prevDiff, player.streak, player.missStreak, q.usedHint);
        if (nextDiff !== prevDiff) {
          player.currentDiff = nextDiff;
          adaptiveNote = `Nivel adaptativo ajustado a ${nextDiff}.`;
        }
      }

      // Cuaderno de fallos para jugadores humanos
      if (!player.isCpu) {
        if (!isCorrect) {
          this.recordMissedQuestion(q);
        } else {
          this.markNotebookMastered(q.id);
        }
      }

      this.setBodyState('playing', 'feedback');

      if (isCorrect) {
        const cat = CATEGORY_MAP[q.wedgeCategoryId];
        if (q.isFinal) {
          heading = `¡Victoria de ${player.name}! Pregunta Final correcta.`;
          this.sound.playVictory();
          this.spawnConfetti(80);
        } else if (q.isHq && !player.wedges.includes(q.wedgeCategoryId)) {
          player.wedges.push(q.wedgeCategoryId);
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
      if (adaptiveNote) {
        const noteEl = document.createElement('div');
        noteEl.style.fontWeight = '700';
        noteEl.style.fontSize = '0.8rem';
        noteEl.textContent = adaptiveNote;
        this.dom.questionFeedback.appendChild(noteEl);
      }

      if (this.stats.autoSpeakExplanation && this.speechSupported && !player.isCpu) {
        this.speakText(q.explanation);
      }

      this.renderTokens();
      this.updateHUD();
      this.pending = null;
      if (q.isFinal && isCorrect) {
        this.clearSavedGame();
      } else {
        this.persistActiveGame();
        if (!isCorrect) {
          // El turno ya es del siguiente, aunque se recargue antes de pulsar «Continuar»
          const next = (this.currentPlayerIndex + 1) % this.players.length;
          this.stats.savedGame.currentPlayerIndex = next;
          if (next === 0) this.stats.savedGame.turnCount += 1;
          this.savePrefs();
        }
      }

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
      this.stopSpeech();
      const q = this.activeQuestion;
      this.activeQuestion = null;

      if (q.isReview) {
        this.reviewIndex += 1;
        if (this.reviewIndex < this.reviewQueue.length) {
          this.openQuestionModal(this.reviewQueue[this.reviewIndex].categoryId, false, false, this.reviewQueue[this.reviewIndex]);
          return;
        }
        this.endReview();
        return;
      }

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

      this.renderCategoryStatsPanel();
      this.updateNotebookBadge();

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

    renderCategoryStatsPanel() {
      const container = this.dom.victoryCatStats;
      if (!container) return;
      container.innerHTML = '';
      const summary = computeCategorySummary(this.players, CATEGORIES);
      const title = document.createElement('h3');
      title.className = 'cat-stats-title';
      title.textContent = summary.isHumanScope
        ? 'Precisión por categoría (jugadores humanos)'
        : 'Precisión por categoría';
      container.appendChild(title);

      summary.rows.forEach((row) => {
        const r = document.createElement('div');
        r.className = 'cat-stat-row';

        const nm = document.createElement('span');
        nm.className = 'cat-stat-name';
        nm.textContent = row.name;

        const barBg = document.createElement('div');
        barBg.className = 'cat-stat-bar-bg';
        const barFill = document.createElement('div');
        barFill.className = 'cat-stat-bar-fill';
        barFill.style.width = `${row.accuracy !== null ? row.accuracy : 0}%`;
        barFill.style.background = row.color;
        barBg.appendChild(barFill);

        const val = document.createElement('span');
        val.className = 'cat-stat-val tabular';
        val.textContent = row.answered > 0 ? `${row.accuracy}% (${row.correct}/${row.answered})` : '—';

        r.appendChild(nm);
        r.appendChild(barBg);
        r.appendChild(val);
        container.appendChild(r);
      });

      if (summary.strongest || summary.weakest) {
        const insight = document.createElement('p');
        insight.className = 'cat-stat-insight';
        const parts = [];
        if (summary.strongest) {
          parts.push(`Punto fuerte: <strong>${summary.strongest.fullName}</strong> (${summary.strongest.accuracy}%).`);
        }
        if (summary.weakest) {
          parts.push(`A repasar: <strong>${summary.weakest.fullName}</strong> (${summary.weakest.accuracy}%).`);
        }
        insight.innerHTML = parts.join(' ');
        container.appendChild(insight);
      }
    }

    // -----------------------------------------------------------------------
    // Cuaderno de fallos (Repaso espaciado)
    // -----------------------------------------------------------------------

    openNotebookModal() {
      this.stopSpeech();
      this.returnModeAfterNotebook = this.mode;
      this.returnModalAfterNotebook = this.dom.victoryModal.classList.contains('is-open')
        ? this.dom.victoryModal
        : this.dom.titleModal.classList.contains('is-open')
          ? this.dom.titleModal
          : null;
      if (this.mode === 'playing') {
        this.setBodyState('paused');
      }
      if (this.returnModalAfterNotebook) {
        this.closeModal(this.returnModalAfterNotebook);
      }
      this.renderNotebookList();
      this.openModal(this.dom.notebookModal);
    }

    closeNotebookModal() {
      this.closeModal(this.dom.notebookModal);
      if (this.returnModeAfterNotebook === 'playing') {
        this.setBodyState('playing');
      }
      if (this.returnModalAfterNotebook) {
        this.openModal(this.returnModalAfterNotebook);
      }
      this.returnModalAfterNotebook = null;
      this.returnModeAfterNotebook = null;
    }

    renderNotebookList() {
      const filterCat = this.dom.notebookFilter ? this.dom.notebookFilter.value : 'all';
      const all = this.stats.missedNotebook || [];
      const pending = all.filter((item) => !item.mastered);
      const filtered = filterCat === 'all' ? all : all.filter((item) => item.categoryId === filterCat);
      const filteredPending = pending.filter((item) => filterCat === 'all' || item.categoryId === filterCat);

      this.dom.notebookSummary.textContent =
        all.length === 0
          ? 'No tienes fallos pendientes. ¡Buen trabajo!'
          : `${pending.length} pendiente${pending.length === 1 ? '' : 's'} de repaso · ${all.length - pending.length} dominada${all.length - pending.length === 1 ? '' : 's'}.`;

      this.dom.notebookReviewBtn.disabled = filteredPending.length === 0;
      this.dom.notebookReviewBtn.textContent =
        filteredPending.length > 0 ? `Modo Repaso (${filteredPending.length})` : 'Sin pendientes';
      this.dom.notebookClearBtn.disabled = all.length === 0;

      this.dom.notebookList.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'notebook-empty';
        empty.textContent =
          all.length === 0
            ? 'Cada pregunta que falles en una partida se guardará aquí para repasarla sin presión de reloj.'
            : 'No hay preguntas registradas en esta categoría.';
        this.dom.notebookList.appendChild(empty);
        return;
      }

      filtered.forEach((item) => {
        const cat = CATEGORY_MAP[item.categoryId] || CATEGORIES[0];
        const card = document.createElement('div');
        card.className = `notebook-item${item.mastered ? ' is-mastered' : ''}`;
        card.style.borderLeftColor = cat.color;

        const head = document.createElement('div');
        head.className = 'notebook-item-head';
        const meta = document.createElement('span');
        meta.className = 'notebook-item-meta';
        meta.textContent = `${cat.shortName} · ${item.topic || 'General'} · ${item.mastered ? 'Dominada' : `Fallos: ${item.missedCount || 1}`}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'notebook-del-btn';
        del.textContent = 'Quitar';
        del.addEventListener('click', () => {
          this.stats.missedNotebook = this.stats.missedNotebook.filter((x) => x.id !== item.id);
          this.savePrefs();
          this.updateNotebookBadge();
          this.renderNotebookList();
        });
        head.appendChild(meta);
        head.appendChild(del);

        const qEl = document.createElement('div');
        qEl.className = 'notebook-item-q';
        qEl.textContent = item.question;

        const aEl = document.createElement('div');
        aEl.className = 'notebook-item-a';
        aEl.textContent = `Respuesta: ${item.correctAnswer}`;

        const expEl = document.createElement('div');
        expEl.className = 'notebook-item-exp';
        expEl.textContent = item.explanation;

        card.appendChild(head);
        card.appendChild(qEl);
        card.appendChild(aEl);
        card.appendChild(expEl);
        this.dom.notebookList.appendChild(card);
      });
    }

    /** Termina el repaso y deja la partida (o la portada) justo como estaba. */
    endReview() {
      if (!this.isReviewMode) return;
      this.stopSpeech();
      this.showToast(`Repaso terminado: ${this.reviewMasteredCount}/${this.reviewQueue.length} dominadas`);
      this.activeQuestion = null;
      this.isReviewMode = false;
      this.reviewQueue = [];
      this.closeModal(this.dom.questionModal);
      this.setBodyState(this.returnModeAfterNotebook || 'title', this.phaseBeforeReview || 'roll');
      if (this.returnModalAfterNotebook) {
        this.openModal(this.returnModalAfterNotebook);
      }
      this.returnModalAfterNotebook = null;
      this.returnModeAfterNotebook = null;
    }

    startReviewMode() {
      const filterCat = this.dom.notebookFilter ? this.dom.notebookFilter.value : 'all';
      const pending = (this.stats.missedNotebook || []).filter(
        (item) => !item.mastered && (filterCat === 'all' || item.categoryId === filterCat)
      );
      if (pending.length === 0) return;
      this.reviewQueue = DATA.shuffleArray(pending);
      this.reviewIndex = 0;
      this.reviewMasteredCount = 0;
      this.isReviewMode = true;
      this.phaseBeforeReview = this.phase;
      this.closeModal(this.dom.notebookModal);
      this.openQuestionModal(this.reviewQueue[0].categoryId, false, false, this.reviewQueue[0]);
    }

    // -----------------------------------------------------------------------
    // Mazos propios (JSON / CSV + formulario manual)
    // -----------------------------------------------------------------------

    openDecksModal() {
      this.returnModeAfterDecks = this.mode;
      this.closeModal(this.dom.titleModal);
      this.setDeckFeedback('', false);
      this.updateCustomDeckStatus();
      this.renderCustomQuestionsList();
      this.openModal(this.dom.decksModal);
    }

    closeDecksModal() {
      this.closeModal(this.dom.decksModal);
      this.populateFocusOptions();
      this.updateCustomDeckStatus();
      if (this.returnModeAfterDecks === 'title') {
        this.openModal(this.dom.titleModal);
      }
      this.returnModeAfterDecks = null;
    }

    setDeckFeedback(msg, isError) {
      if (!this.dom.deckFeedback) return;
      if (!msg) {
        this.dom.deckFeedback.hidden = true;
        this.dom.deckFeedback.textContent = '';
        return;
      }
      this.dom.deckFeedback.hidden = false;
      this.dom.deckFeedback.textContent = msg;
      this.dom.deckFeedback.className = `deck-feedback${isError ? ' is-error' : ''}`;
    }

    handleDeckFileImport(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = DATA.decodeText(reader.result);
          const isCsv = file.name.toLowerCase().endsWith('.csv') || (!text.trim().startsWith('[') && !text.trim().startsWith('{'));
          const imported = isCsv
            ? DATA.parseCustomQuestionsCsv(text)
            : DATA.parseCustomQuestionsJson(text);
          const known = new Set(this.stats.customQuestions.map((q) => q.question.toLowerCase()));
          const fresh = imported.filter((q) => {
            const key = q.question.toLowerCase();
            if (known.has(key)) return false;
            known.add(key);
            return true;
          });
          const skipped = imported.length - fresh.length;
          this.stats.customQuestions = this.stats.customQuestions.concat(fresh);
          this.savePrefs();
          this.populateFocusOptions();
          this.updateCustomDeckStatus();
          this.renderCustomQuestionsList();
          this.setDeckFeedback(
            `Preguntas añadidas: ${fresh.length}.${skipped > 0 ? ` Repetidas que se han omitido: ${skipped}.` : ''}`,
            false
          );
        } catch (err) {
          this.setDeckFeedback(err.message || 'No se pudo leer el archivo.', true);
        } finally {
          if (this.dom.deckFileInput) this.dom.deckFileInput.value = '';
        }
      };
      reader.onerror = () => {
        this.setDeckFeedback('Error al leer el archivo local.', true);
      };
      reader.readAsArrayBuffer(file);
    }

    handleManualQuestionSubmit(e) {
      e.preventDefault();
      try {
        const raw = {
          category: document.getElementById('mq-cat').value,
          difficulty: document.getElementById('mq-diff').value,
          topic: document.getElementById('mq-topic').value,
          question: document.getElementById('mq-question').value,
          options: [
            document.getElementById('mq-opt-0').value,
            document.getElementById('mq-opt-1').value,
            document.getElementById('mq-opt-2').value,
            document.getElementById('mq-opt-3').value
          ],
          answerIndex: Number(document.getElementById('mq-answer').value),
          explanation: document.getElementById('mq-explanation').value,
          hint: document.getElementById('mq-hint').value
        };
        const item = DATA.validateCustomItem(raw, this.stats.customQuestions.length);
        this.stats.customQuestions.unshift(item);
        this.savePrefs();
        this.dom.manualQForm.reset();
        this.populateFocusOptions();
        this.updateCustomDeckStatus();
        this.renderCustomQuestionsList();
        this.setDeckFeedback('Pregunta añadida al mazo propio.', false);
      } catch (err) {
        this.setDeckFeedback(err.message || 'Revisa los campos de la pregunta.', true);
      }
    }

    downloadTemplate(format) {
      let content;
      let filename;
      let mime;
      if (format === 'csv') {
        content = [
          'categoria;pregunta;opcion1;opcion2;opcion3;opcion4;respuesta;explicacion;dificultad;subtema;pista',
          '"Geografía";"¿Cuál es la capital de Portugal?";"Oporto";"Lisboa";"Braga";"Coímbra";2;"Lisboa es la capital y ciudad más poblada de Portugal.";"fácil";"Capitales y ciudades";"Ciudad junto al río Tajo."'
        ].join('\n');
        filename = 'plantilla_ghosttrivial.csv';
        mime = 'text/csv;charset=utf-8';
      } else {
        content = JSON.stringify(
          [
            {
              category: 'geography',
              difficulty: 'fácil',
              topic: 'Capitales y ciudades',
              question: '¿Cuál es la capital de Portugal?',
              options: ['Oporto', 'Lisboa', 'Braga', 'Coímbra'],
              answerIndex: 1,
              explanation: 'Lisboa es la capital y ciudad más poblada de Portugal.',
              hint: 'Ciudad junto al río Tajo.'
            }
          ],
          null,
          2
        );
        filename = 'plantilla_ghosttrivial.json';
        mime = 'application/json;charset=utf-8';
      }
      // La marca BOM hace que Excel abra bien los acentos del CSV
      const blob = new Blob([format === 'csv' ? '\ufeff' + content : content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 500);
    }

    renderCustomQuestionsList() {
      const container = this.dom.customQuestionsList;
      if (!container) return;
      const list = this.stats.customQuestions || [];
      this.dom.deckClearBtn.disabled = list.length === 0;
      container.innerHTML = '';

      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'notebook-empty';
        empty.textContent = 'Sin preguntas propias todavía. Puedes importar un JSON/CSV o usar el formulario superior.';
        container.appendChild(empty);
        return;
      }

      list.forEach((item) => {
        const cat = CATEGORY_MAP[item.categoryId] || CATEGORIES[0];
        const card = document.createElement('div');
        card.className = 'notebook-item';
        card.style.borderLeftColor = cat.color;

        const head = document.createElement('div');
        head.className = 'notebook-item-head';
        const meta = document.createElement('span');
        meta.className = 'notebook-item-meta';
        meta.textContent = `${cat.shortName} · ${item.difficulty} · ${item.topic || 'Propio'}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'notebook-del-btn';
        del.textContent = 'Eliminar';
        del.addEventListener('click', () => {
          this.stats.customQuestions = this.stats.customQuestions.filter((x) => x.id !== item.id);
          this.savePrefs();
          this.populateFocusOptions();
          this.updateCustomDeckStatus();
          this.renderCustomQuestionsList();
        });
        head.appendChild(meta);
        head.appendChild(del);

        const qEl = document.createElement('div');
        qEl.className = 'notebook-item-q';
        qEl.textContent = item.question;
        const aEl = document.createElement('div');
        aEl.className = 'notebook-item-a';
        aEl.textContent = `Correcta: ${item.options[item.answerIndex]}`;

        card.appendChild(head);
        card.appendChild(qEl);
        card.appendChild(aEl);
        container.appendChild(card);
      });
    }

    togglePause() {
      if (this.mode === 'playing') {
        this.stopSpeech();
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
        this.stopSpeech();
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
      this.dom.shell.inert = true;
      const card = el.querySelector('.modal-card');
      if (card) {
        card.tabIndex = -1;
        card.focus({ preventScroll: true });
        card.scrollTop = 0;
      }
    }

    closeModal(el) {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
      if (el.contains(document.activeElement)) document.activeElement.blur();
      this.dom.shell.inert = Boolean(document.querySelector('.modal-backdrop.is-open'));
    }

    closeAllModals() {
      this.stopSpeech();
      [
        this.dom.titleModal,
        this.dom.questionModal,
        this.dom.hubModal,
        this.dom.pauseModal,
        this.dom.rulesModal,
        this.dom.victoryModal,
        this.dom.notebookModal,
        this.dom.decksModal
      ].forEach((m) => {
        if (m) this.closeModal(m);
      });
    }

    // -----------------------------------------------------------------------
    // Eventos y Atajos de Teclado
    // -----------------------------------------------------------------------

    bindEvents() {
      this.dom.setupCount.addEventListener('change', () => this.renderSetupRows());

      this.dom.startBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playClick();
        if (!this.confirmDiscard()) return;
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

      if (this.dom.hintBtn) {
        this.dom.hintBtn.addEventListener('click', () => this.useHint());
      }

      if (this.dom.speakBtn) {
        this.dom.speakBtn.addEventListener('click', () => this.speakCurrentQuestion());
      }

      if (this.dom.autoSpeakToggle) {
        this.dom.autoSpeakToggle.addEventListener('change', () => {
          this.stats.autoSpeakExplanation = this.dom.autoSpeakToggle.checked;
          this.savePrefs();
        });
      }

      this.dom.reviewExitBtn.addEventListener('click', () => this.endReview());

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

      // Cuaderno de fallos
      if (this.dom.notebookBtn) {
        this.dom.notebookBtn.addEventListener('click', (e) => {
          e.currentTarget.blur();
          this.sound.playClick();
          this.openNotebookModal();
        });
      }

      if (this.dom.victoryReviewBtn) {
        this.dom.victoryReviewBtn.addEventListener('click', () => {
          this.sound.playClick();
          this.openNotebookModal();
        });
      }

      if (this.dom.notebookFilter) {
        this.dom.notebookFilter.addEventListener('change', () => this.renderNotebookList());
      }

      if (this.dom.notebookClearBtn) {
        this.dom.notebookClearBtn.addEventListener('click', () => {
          if (!window.confirm('¿Borrar todo el cuaderno de fallos? No se puede deshacer.')) return;
          this.stats.missedNotebook = [];
          this.savePrefs();
          this.updateNotebookBadge();
          this.renderNotebookList();
        });
      }

      if (this.dom.notebookCloseBtn) {
        this.dom.notebookCloseBtn.addEventListener('click', () => {
          this.sound.playClick();
          this.closeNotebookModal();
        });
      }

      if (this.dom.notebookReviewBtn) {
        this.dom.notebookReviewBtn.addEventListener('click', () => {
          this.sound.playClick();
          this.startReviewMode();
        });
      }

      // Mazos propios
      if (this.dom.manageDecksBtn) {
        this.dom.manageDecksBtn.addEventListener('click', () => {
          this.sound.playClick();
          this.openDecksModal();
        });
      }

      if (this.dom.deckModeSelect) {
        this.dom.deckModeSelect.addEventListener('change', () => {
          this.stats.customDeckMode =
            this.dom.deckModeSelect.value === 'custom_only' ? 'custom_only' : 'merge';
          this.savePrefs();
          this.populateFocusOptions();
          this.updateCustomDeckStatus();
        });
      }

      if (this.dom.deckFileInput) {
        this.dom.deckFileInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.handleDeckFileImport(file);
        });
      }

      if (this.dom.downloadJsonTpl) {
        this.dom.downloadJsonTpl.addEventListener('click', () => this.downloadTemplate('json'));
      }

      if (this.dom.downloadCsvTpl) {
        this.dom.downloadCsvTpl.addEventListener('click', () => this.downloadTemplate('csv'));
      }

      if (this.dom.manualQForm) {
        this.dom.manualQForm.addEventListener('submit', (e) => this.handleManualQuestionSubmit(e));
      }

      if (this.dom.deckClearBtn) {
        this.dom.deckClearBtn.addEventListener('click', () => {
          if (!window.confirm('¿Borrar todas tus preguntas propias? No se puede deshacer.')) return;
          this.stats.customQuestions = [];
          this.stats.customDeckMode = 'merge';
          this.savePrefs();
          this.populateFocusOptions();
          this.updateCustomDeckStatus();
          this.renderCustomQuestionsList();
          this.setDeckFeedback('Mazo propio vaciado. Se usará el mazo base de 500 preguntas.', false);
        });
      }

      if (this.dom.decksCloseBtn) {
        this.dom.decksCloseBtn.addEventListener('click', () => {
          this.sound.playClick();
          this.closeDecksModal();
        });
      }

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
        if (!window.confirm('¿Reiniciar la partida? Se perderán los quesitos y el turno actual.')) return;
        this.startNewGame(this.lastConfig || this.collectSetupConfig());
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
        this.startNewGame(this.lastConfig || this.collectSetupConfig());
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
        if (!e.key || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        // Un botón enfocado responde él solo a Intro y Espacio
        if ((tag === 'BUTTON' || tag === 'SUMMARY' || tag === 'A') && (e.key === 'Enter' || e.key === ' ')) return;

        if (e.key.toLowerCase() === 'm' && !isTyping) {
          this.dom.muteBtn.click();
          return;
        }

        if (this.dom.rulesModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeRules();
          return;
        }

        if (this.dom.notebookModal && this.dom.notebookModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeNotebookModal();
          return;
        }

        if (this.dom.decksModal && this.dom.decksModal.classList.contains('is-open')) {
          if (e.key === 'Escape') this.closeDecksModal();
          return;
        }

        if (this.isReviewMode && this.activeQuestion && !isTyping) {
          if (e.key === 'Escape') {
            this.endReview();
            return;
          }
          if (this.phase === 'question' && ['1', '2', '3', '4'].includes(e.key)) {
            const idx = Number(e.key) - 1;
            const btns = this.dom.optionsList.querySelectorAll('.option-btn');
            if (btns[idx] && !btns[idx].disabled) {
              e.preventDefault();
              this.submitAnswer(idx);
            }
          } else if (this.phase === 'feedback' && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            this.afterQuestionContinue();
          }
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
              const idx = Number(e.key) - 1;
              const btns = this.dom.optionsList.querySelectorAll('.option-btn');
              if (btns[idx] && !btns[idx].disabled) {
                e.preventDefault();
                this.submitAnswer(idx);
              }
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
