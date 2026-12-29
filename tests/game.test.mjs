import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const questionsData = require('../questions.js');
const gameLogic = require('../game.js');

const EXPECTED_COUNTS = {
  geography: 84,
  entertainment: 84,
  history: 83,
  arts: 83,
  science: 83,
  sports: 83
};

test('question bank has 6 categories with 500 unique valid questions total', () => {
  assert.equal(questionsData.CATEGORIES.length, 6);
  const sportsCat = questionsData.CATEGORIES.find((c) => c.id === 'sports');
  assert.ok(sportsCat, 'missing sports category');
  assert.equal(sportsCat.name, 'Deportes y Pasatiempos');

  const validDifficulties = new Set(['fácil', 'media', 'difícil']);
  const seenIds = new Set();
  const seenTexts = new Set();

  for (const cat of questionsData.CATEGORIES) {
    const bank = questionsData.QUESTION_BANK[cat.id];
    assert.ok(Array.isArray(bank), `missing bank for ${cat.id}`);
    assert.equal(bank.length, EXPECTED_COUNTS[cat.id], `unexpected count for ${cat.id}`);

    const seenDiffs = new Set();
    for (const q of bank) {
      assert.ok(!seenIds.has(q.id), `duplicate question id ${q.id}`);
      seenIds.add(q.id);
      const normText = q.question.toLowerCase().replace(/[^a-záéíóúñ0-9]/g, '');
      assert.ok(!seenTexts.has(normText), `duplicate question text in ${q.id}`);
      seenTexts.add(normText);
      assert.ok(validDifficulties.has(q.difficulty), `invalid difficulty in ${q.id}: ${q.difficulty}`);
      seenDiffs.add(q.difficulty);
      assert.ok(q.question.length > 10, `short question text in ${q.id}`);
      assert.equal(q.options.length, 4, `expected 4 options in ${q.id}`);
      assert.equal(new Set(q.options).size, 4, `duplicate option in ${q.id}`);
      assert.ok(q.answerIndex >= 0 && q.answerIndex <= 3, `invalid answerIndex in ${q.id}`);
      assert.ok(q.explanation.length > 10, `missing explanation in ${q.id}`);
    }
    assert.equal(seenDiffs.size, 3, `expected all 3 difficulty levels in ${cat.id}`);
  }
  assert.equal(seenIds.size, 500);
});

test('question deck draws without repeats and preserves correct answer after shuffling options', () => {
  const deck = questionsData.createQuestionDeck(() => 0.42);
  const drawnIds = new Set();
  const sciCount = EXPECTED_COUNTS.science;
  for (let i = 0; i < sciCount; i++) {
    const q = deck.draw('science');
    assert.ok(!drawnIds.has(q.id), `repeated question ${q.id} before exhausting deck`);
    drawnIds.add(q.id);
    const original = questionsData.QUESTION_BANK.science.find((x) => x.id === q.id);
    assert.equal(q.options[q.answerIndex], original.options[original.answerIndex]);
    assert.equal(q.difficulty, original.difficulty);
  }
  assert.equal(deck.remaining('science'), 0);
  // Reshuffles cleanly after exhaustion
  const next = deck.draw('science');
  assert.ok(next.id.startsWith('sci_'));
});

test('board graph topology has 73 nodes, symmetric edges, 6 spokes, and zero adjacent duplicate colors', () => {
  const graph = gameLogic.buildBoardGraph();
  assert.equal(graph.orderedIds.length, 73); // 1 hub + 42 ring + 30 spoke
  assert.equal(graph.ringOrder.length, 42);
  assert.equal(graph.nodes.hub.neighbors.length, 6);

  // Verificar simetría de aristas y ausencia de colores adyacentes idénticos
  for (const id of graph.orderedIds) {
    const node = graph.nodes[id];
    assert.ok(node.neighbors.length >= 2, `node ${id} has too few neighbors`);
    for (const nbId of node.neighbors) {
      assert.ok(graph.nodes[nbId].neighbors.includes(id), `asymmetric edge ${id} <-> ${nbId}`);
      if (node.categoryId && graph.nodes[nbId].categoryId) {
        assert.notEqual(
          node.categoryId,
          graph.nodes[nbId].categoryId,
          `adjacent same category between ${id} and ${nbId}`
        );
      }
    }
  }

  // Cada HQ está exactamente a 6 pasos del centro (un dado máximo de 6)
  for (let k = 0; k < 6; k++) {
    assert.equal(gameLogic.shortestDistance(graph, 'hub', `hq_${k}`), 6);
  }

  // Balance exacto de casillas Roll Again (12) y categorías en anillo exterior (4 de cada)
  const rollAgainNodes = graph.ringOrder.filter((id) => graph.nodes[id].rollAgain);
  assert.equal(rollAgainNodes.length, 12);

  const outerCatCounts = {};
  for (const id of graph.ringOrder) {
    const n = graph.nodes[id];
    if (n.type === 'normal') {
      outerCatCounts[n.categoryId] = (outerCatCounts[n.categoryId] || 0) + 1;
    }
  }
  for (const cat of questionsData.CATEGORIES) {
    assert.equal(outerCatCounts[cat.id], 4, `expected 4 normal outer spaces for ${cat.id}`);
  }
});

test('exact-distance pathfinding computes valid simple paths without backtracking', () => {
  const graph = gameLogic.buildBoardGraph();

  // Desde el centro con un 6, deben alcanzarse exactamente los 6 cuarteles HQ
  const fromHub6 = gameLogic.getReachableDestinations(graph, 'hub', 6);
  assert.deepEqual(
    Object.keys(fromHub6).sort(),
    ['hq_0', 'hq_1', 'hq_2', 'hq_3', 'hq_4', 'hq_5']
  );
  for (const path of Object.values(fromHub6)) {
    assert.equal(path.length, 7);
    assert.equal(new Set(path).size, 7);
  }

  // Desde hq_0 con un 1: dos vecinos del anillo + entrada al radio 0
  const fromHq1 = gameLogic.getReachableDestinations(graph, 'hq_0', 1);
  assert.equal(Object.keys(fromHq1).length, 3);
  assert.ok(fromHq1.spoke_0_4);
});

test('CPU move selection prioritizes uncollected HQ and hub when ready for final', () => {
  const graph = gameLogic.buildBoardGraph();
  const reachable = gameLogic.getReachableDestinations(graph, 'hub', 6);

  const needsGeo = { wedges: ['entertainment', 'history', 'arts', 'science', 'sports'] };
  const pick1 = gameLogic.selectBestCpuMove(graph, reachable, needsGeo, 6);
  assert.equal(pick1, 'hq_0');

  const ready = {
    wedges: ['geography', 'entertainment', 'history', 'arts', 'science', 'sports']
  };
  const reachFromSpoke = gameLogic.getReachableDestinations(graph, 'spoke_0_1', 2);
  const pick2 = gameLogic.selectBestCpuMove(graph, reachFromSpoke, ready, 6);
  assert.equal(pick2, 'hub');
});

test('question deck exports and restores usedIds without repeating prior questions', () => {
  const deck1 = questionsData.createQuestionDeck(() => 0.31);
  const seen = [];
  for (let i = 0; i < 6; i++) {
    seen.push(deck1.draw('geography').id);
  }
  const savedIds = deck1.getUsedIds();
  assert.equal(savedIds.geography.length, 6);

  const remainingExpected = EXPECTED_COUNTS.geography - 6;
  const deck2 = questionsData.createQuestionDeck(() => 0.77, savedIds);
  assert.equal(deck2.remaining('geography'), remainingExpected);
  for (let i = 0; i < remainingExpected; i++) {
    const next = deck2.draw('geography');
    assert.ok(!seen.includes(next.id), `re-drew saved question ${next.id}`);
  }
  assert.equal(deck2.remaining('geography'), 0);
});

test('branching moves from spoke interior and HQ compute all exact-distance simple destinations', () => {
  const graph = gameLogic.buildBoardGraph();

  // Desde spoke_0_0 (pegado al centro) con un 2:
  // - hacia fuera: spoke_0_1 -> spoke_0_2 (1 opción)
  // - por el centro hacia los otros 5 radios: hub -> spoke_1_0 .. spoke_5_0 (5 opciones)
  // Total = 6 destinos exactos sin retroceder a spoke_0_0
  const fromSpoke0 = gameLogic.getReachableDestinations(graph, 'spoke_0_0', 2);
  assert.equal(Object.keys(fromSpoke0).length, 6);
  assert.ok(fromSpoke0.spoke_0_2);
  assert.ok(fromSpoke0.spoke_1_0);
  assert.ok(fromSpoke0.spoke_5_0);
  assert.equal(fromSpoke0.spoke_0_0, undefined);

  // Desde hq_0 con un 3:
  // - sentido horario en anillo exterior: ring_0_3
  // - sentido antihorario en anillo exterior: ring_5_4
  // - entrando al radio 0: spoke_0_2
  const fromHq3 = gameLogic.getReachableDestinations(graph, 'hq_0', 3);
  assert.deepEqual(
    Object.keys(fromHq3).sort(),
    ['ring_0_3', 'ring_5_4', 'spoke_0_2']
  );
});

test('all 500 questions infer valid Spanish topics and generate non-spoiling clues', () => {
  const topics = questionsData.getAvailableTopics();
  assert.ok(topics.length >= 10, `expected rich subtema set, got ${topics.length}`);

  for (const cat of questionsData.CATEGORIES) {
    for (const q of questionsData.QUESTION_BANK[cat.id]) {
      const topic = questionsData.inferQuestionTopic(cat.id, q);
      assert.ok(topic && topic.length >= 3, `missing topic for ${q.id}`);
      const clue = questionsData.generateClue({ ...q, categoryId: cat.id });
      assert.ok(clue && clue.length >= 10, `missing clue for ${q.id}`);
      const answer = q.options[q.answerIndex];
      if (answer.length >= 4 && !/^\d{4}$/.test(answer)) {
        assert.ok(
          !clue.toLowerCase().includes(answer.toLowerCase()),
          `clue leaked full answer for ${q.id}: ${clue}`
        );
      }
    }
  }
});

test('deck draw honors preferredDifficulty and topicFilter without repeating until exhausted', () => {
  const deck = questionsData.createQuestionDeck(() => 0.19);
  const qEasy = deck.draw('geography', { preferredDifficulty: 'fácil' });
  assert.equal(qEasy.difficulty, 'fácil');
  assert.ok(qEasy.topic && qEasy.clue);

  const qTopic = deck.draw('science', { topicFilter: 'Química' });
  assert.equal(qTopic.topic, 'Química');
  assert.equal(qTopic.categoryId, 'science');
});

test('custom deck JSON/CSV parsing and merged/custom_only bank builders work cleanly', () => {
  const jsonText = JSON.stringify([
    {
      categoria: 'Geografía',
      dificultad: 'fácil',
      subtema: 'Examen Tema 1',
      pregunta: '¿Cuál es la capital de Italia?',
      options: ['Milán', 'Roma', 'Nápoles', 'Turín'],
      answerIndex: 1,
      explanation: 'Roma es la capital de Italia.',
      hint: 'Conocida como la Ciudad Eterna.'
    }
  ]);
  const fromJson = questionsData.parseCustomQuestionsJson(jsonText);
  assert.equal(fromJson.length, 1);
  assert.equal(fromJson[0].categoryId, 'geography');
  assert.equal(fromJson[0].topic, 'Examen Tema 1');
  assert.equal(fromJson[0].isCustom, true);

  const csvText = [
    'categoria;pregunta;opcion1;opcion2;opcion3;opcion4;respuesta;explicacion;dificultad;subtema;pista',
    '"Ciencias y Naturaleza";"¿Cuál es el símbolo del agua, H2O?";"CO2";"H2O";"O2";"NaCl";2;"El agua se compone de hidrógeno y oxígeno.";"facil";"Química básica";"Dos átomos de hidrógeno."'
  ].join('\n');
  const fromCsv = questionsData.parseCustomQuestionsCsv(csvText);
  assert.equal(fromCsv.length, 1);
  assert.equal(fromCsv[0].categoryId, 'science');
  assert.equal(fromCsv[0].difficulty, 'fácil');
  assert.equal(fromCsv[0].answerIndex, 1);

  assert.throws(() => questionsData.parseCustomQuestionsJson('not json'));
  assert.throws(() => questionsData.parseCustomQuestionsCsv('only,header'));

  const merged = questionsData.buildMergedBank(fromJson.concat(fromCsv), 'merge');
  assert.equal(merged.geography.length, EXPECTED_COUNTS.geography + 1);
  assert.equal(merged.science.length, EXPECTED_COUNTS.science + 1);

  const customOnly = questionsData.buildMergedBank(fromJson.concat(fromCsv), 'custom_only');
  assert.equal(customOnly.geography.length, 1);
  assert.equal(customOnly.science.length, 1);
  assert.equal(customOnly.history.length, 0);
});

test('adaptive difficulty progression and category accuracy summary compute accurately', () => {
  assert.equal(gameLogic.getNextAdaptiveDifficulty('media', 2, 0, false), 'difícil');
  assert.equal(gameLogic.getNextAdaptiveDifficulty('media', 2, 0, true), 'media');
  assert.equal(gameLogic.getNextAdaptiveDifficulty('difícil', 0, 2, false), 'media');
  assert.equal(gameLogic.getNextAdaptiveDifficulty('fácil', 0, 3, false), 'fácil');
  assert.equal(gameLogic.getNextAdaptiveDifficulty('difícil', 5, 0, false), 'difícil');

  const summary = gameLogic.computeCategorySummary(
    [
      {
        isCpu: false,
        catStats: {
          geography: { correct: 3, answered: 3 },
          history: { correct: 1, answered: 4 },
          science: { correct: 2, answered: 2 }
        }
      },
      {
        isCpu: true,
        catStats: {
          history: { correct: 10, answered: 10 }
        }
      }
    ],
    questionsData.CATEGORIES
  );
  assert.equal(summary.isHumanScope, true);
  assert.equal(summary.strongest.id, 'geography');
  assert.equal(summary.strongest.accuracy, 100);
  assert.equal(summary.weakest.id, 'history');
  assert.equal(summary.weakest.accuracy, 25);
});

test('la longitud de las opciones no delata la respuesta', () => {
  let longest = 0;
  let total = 0;
  for (const bank of Object.values(questionsData.QUESTION_BANK)) {
    for (const q of bank) {
      total++;
      const right = q.options[q.answerIndex].length;
      if (q.options.every((o, i) => i === q.answerIndex || o.length < right)) longest++;
    }
  }
  assert.ok(longest / total < 0.33, `la correcta es la más larga en ${longest}/${total}`);
});

test('un subtema agotado se recicla sin salirse de él y encuentra su categoría', () => {
  const bank = questionsData.QUESTION_BANK;
  assert.equal(questionsData.findCategoryForTopic(bank, 'Química', 'history'), 'science');
  const deck = questionsData.createQuestionDeck();
  for (let i = 0; i < 60; i++) {
    assert.equal(deck.draw('entertainment', { topicFilter: 'Videojuegos' }).topic, 'Videojuegos');
  }
});

test('el CSV admite saltos de línea, comillas, comas en la cabecera y Windows-1252', () => {
  const csv =
    'categoria;pregunta;opcion1;opcion2;opcion3;opcion4;respuesta\r\n' +
    'Historia;"¿Qué ""año""\r\nfue, exactamente?";1812;1813;1814;1815;1812\r\n';
  const [q] = questionsData.parseCustomQuestionsCsv(csv);
  assert.equal(q.question, '¿Qué "año"\nfue, exactamente?');
  assert.equal(q.options[q.answerIndex], '1812');
  assert.equal(questionsData.decodeText(Uint8Array.from([0x47, 0xed, 0x61])), 'Gía');
  assert.equal(questionsData.decodeText(new TextEncoder().encode('Gía')), 'Gía');
});

test('el JSON admite nombres de campo en español e ids propios no repetidos', () => {
  const item = { categoria: 'Deportes', pregunta: '¿Pregunta de prueba?', opciones: ['a', 'b', 'c', 'd'], respuesta: 'c', id: 'geo_01' };
  const parsed = questionsData.parseCustomQuestionsJson(JSON.stringify([item, item]));
  assert.equal(parsed[0].answerIndex, 2);
  assert.notEqual(parsed[0].id, parsed[1].id);
  assert.notEqual(parsed[0].id, 'geo_01');
  assert.throws(() => questionsData.parseCustomQuestionsJson('null'), /No se encontraron/);
});
