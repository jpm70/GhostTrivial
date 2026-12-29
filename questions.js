/**
 * questions.js — Banco independiente de 500 preguntas en español
 * 6 categorías (84+84+83+83+83+83 = 500; dificultad: fácil, media y difícil).
 * 100% client-side, compatible con GitHub Pages y pruebas con Node.js.
 */

(function (root) {
  'use strict';

  const CATEGORIES = [
    {
      id: 'geography',
      name: 'Geografía',
      shortName: 'Geografía',
      color: '#1E6091',
      lightColor: '#3B82C4',
      darkColor: '#133F61',
      textColor: '#FFFFFF',
      spokeAngle: -90,
      iconPath:
        'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm7.93 9h-3.17a15.3 15.3 0 0 0-1.15-5.11A8.03 8.03 0 0 1 19.93 11ZM12 4.04c1.05 1.38 2.02 3.84 2.24 6.96H9.76C9.98 7.88 10.95 5.42 12 4.04ZM4.07 13h3.17c.18 1.88.58 3.63 1.15 5.11A8.03 8.03 0 0 1 4.07 13Zm3.17-2H4.07a8.03 8.03 0 0 1 4.32-5.11A15.3 15.3 0 0 0 7.24 11ZM12 19.96c-1.05-1.38-2.02-3.84-2.24-6.96h4.48c-.22 3.12-1.19 5.58-2.24 6.96ZM14.76 13h-5.52c.22-3.12 1.19-5.58 2.24-6.96h1.04c1.05 1.38 2.02 3.84 2.24 6.96Zm.85 5.11A15.3 15.3 0 0 0 16.76 13h3.17a8.03 8.03 0 0 1-4.32 5.11Z'
    },
    {
      id: 'entertainment',
      name: 'Entretenimiento',
      shortName: 'Espectáculos',
      color: '#C83E7D',
      lightColor: '#E3649F',
      darkColor: '#8B2353',
      textColor: '#FFFFFF',
      spokeAngle: -30,
      iconPath:
        'M4 5h16a1 1 0 0 1 1 1v3H3V6a1 1 0 0 1 1-1Zm1.5 1.5L7 8h2L7.5 6.5h-2Zm5 0L12 8h2l-1.5-1.5h-2Zm5 0L17 8h2l-1.5-1.5h-2ZM3 10.5h18V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7.5Zm7 2.2v4.6l4.2-2.3L10 12.7Z'
    },
    {
      id: 'history',
      name: 'Historia',
      shortName: 'Historia',
      color: '#D49A00',
      lightColor: '#F0BC2E',
      darkColor: '#916800',
      textColor: '#1E1600',
      spokeAngle: 30,
      iconPath:
        'M12 3 3 7.5V9h18V7.5L12 3ZM5 10.5v6h2.2v-6H5Zm5.9 0v6h2.2v-6h-2.2Zm5.9 0v6H19v-6h-2.2ZM3.5 18v2h17v-2h-17Z'
    },
    {
      id: 'arts',
      name: 'Arte y Literatura',
      shortName: 'Arte y Lit.',
      color: '#7D4E2D',
      lightColor: '#A66D45',
      darkColor: '#52311A',
      textColor: '#FFFFFF',
      spokeAngle: 90,
      iconPath:
        'M20.7 4.3a1 1 0 0 0-1.4 0c-3.8 1.5-7.4 4.5-9.8 8.3l-.9 1.4-2.1-.3-.8.8 2.4 2.4.8-.8-.3-2.1 1.4-.9c3.8-2.4 6.8-6 8.3-9.8a1 1 0 0 0 0-1.4ZM5 18.5 3.5 20l.5.5 1.5-1.5-.5-.5ZM4 20h16v-1.5H9.5l-1.2 1.2L4 20Z'
    },
    {
      id: 'science',
      name: 'Ciencias y Naturaleza',
      shortName: 'Ciencias',
      color: '#1D7E52',
      lightColor: '#2FA66F',
      darkColor: '#125335',
      textColor: '#FFFFFF',
      spokeAngle: 150,
      iconPath:
        'M9 3h6v2h-1v4.4l4.8 7.5A2.5 2.5 0 0 1 16.7 21H7.3a2.5 2.5 0 0 1-2.1-4.1L10 9.4V5H9V3Zm2.8 7.3-4.9 7.7a.5.5 0 0 0 .4.8h9.4a.5.5 0 0 0 .4-.8l-4.9-7.7V5h-.4v5.3Z'
    },
    {
      id: 'sports',
      name: 'Deportes y Pasatiempos',
      shortName: 'Deportes',
      color: '#D9641B',
      lightColor: '#F0853E',
      darkColor: '#963F0B',
      textColor: '#FFFFFF',
      spokeAngle: 210,
      iconPath:
        'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.8 6.1-2.9.6-1.7-2.6A8 8 0 0 1 18.8 8.1ZM12 4.1l2.1 2.9h-4.2L12 4.1ZM9.8 6.1 8.1 8.7l-2.9-.6a8 8 0 0 1 4.6-2ZM4.2 10.6l2.8.9 1.1 3.3-2.1 2.2a7.9 7.9 0 0 1-1.8-6.4Zm3.2 7.8 2.4-2.1h4.4l2.4 2.1a8 8 0 0 1-9.2 0Zm10.6-1.4-2.1-2.2 1.1-3.3 2.8-.9a7.9 7.9 0 0 1-1.8 6.4Z'
    }
  ];

  const CATEGORY_MAP = CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  }, {});

  const QUESTION_BANK = {
    geography: [
      {
        id: 'geo_01',
        difficulty: 'fácil',
        question: '¿Cuál es el río más caudaloso del mundo?',
        options: ['Río Nilo', 'Río Amazonas', 'Río Yangtsé', 'Río Misisipi'],
        answerIndex: 1,
        explanation: 'El Amazonas vierte unos 209.000 m³/s en el océano Atlántico.'
      },
      {
        id: 'geo_02',
        difficulty: 'difícil',
        question: '¿Qué país tiene mayor número de husos horarios si se incluyen sus territorios de ultramar?',
        options: ['Rusia', 'Estados Unidos', 'Francia', 'Australia'],
        answerIndex: 2,
        explanation: 'Francia abarca 12 husos horarios gracias a sus territorios en varios océanos.'
      },
      {
        id: 'geo_03',
        difficulty: 'fácil',
        question: '¿En qué cordillera se encuentra el monte Aconcagua, el pico más alto de América?',
        options: ['Montañas Rocosas', 'Sierra Madre', 'Cordillera de los Andes', 'Sierra Nevada'],
        answerIndex: 2,
        explanation: 'El Aconcagua se eleva a 6.961 metros en la provincia argentina de Mendoza.'
      },
      {
        id: 'geo_04',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Canadá?',
        options: ['Toronto', 'Montreal', 'Vancouver', 'Ottawa'],
        answerIndex: 3,
        explanation: 'Ottawa fue elegida capital en 1857 entre las regiones inglesa y francesa.'
      },
      {
        id: 'geo_05',
        difficulty: 'fácil',
        question: '¿Qué estrecho separa Europa de África en su punto más próximo?',
        options: ['Estrecho de Ormuz', 'Estrecho de Gibraltar', 'Estrecho de Bósforo', 'Estrecho de Messina'],
        answerIndex: 1,
        explanation: 'En su tramo más angosto mide apenas 14,3 kilómetros entre España y Marruecos.'
      },
      {
        id: 'geo_06',
        difficulty: 'fácil',
        question: '¿Cuál es el desierto cálido más extenso del planeta?',
        options: ['Desierto de Gobi', 'Desierto de Atacama', 'Desierto del Sáhara', 'Desierto de Kalahari'],
        answerIndex: 2,
        explanation: 'El Sáhara ocupa alrededor de 9,2 millones de km² en el norte de África.'
      },
      {
        id: 'geo_07',
        difficulty: 'media',
        question: '¿Qué isla mediterránea es la más grande por superficie?',
        options: ['Cerdeña', 'Sicilia', 'Chipre', 'Córcega'],
        answerIndex: 1,
        explanation: 'Sicilia supera los 25.700 km² y alberga el volcán activo Etna.'
      },
      {
        id: 'geo_08',
        difficulty: 'difícil',
        question: '¿Qué país asiático comparte fronteras terrestres con exactamente 14 naciones, incluyendo Nepal y Mongolia?',
        options: ['India', 'Kazajistán', 'China', 'Irán'],
        answerIndex: 2,
        explanation: 'China limita por tierra con 14 países distintos desde el Pacífico hasta Asia Central.'
      },
      {
        id: 'geo_09',
        difficulty: 'media',
        question: '¿Dónde se localiza el lago Titicaca?',
        options: ['Entre Chile y Argentina', 'Entre Perú y Bolivia', 'Entre Ecuador y Colombia', 'Entre Brasil y Paraguay'],
        answerIndex: 1,
        explanation: 'Situado a 3.812 m de altitud, es el lago navegable más alto del mundo.'
      },
      {
        id: 'geo_10',
        difficulty: 'fácil',
        question: '¿Qué ciudad europea está construida sobre dos continentes a la vez?',
        options: ['Atenas', 'Estambul', 'Bakú', 'Nicosia'],
        answerIndex: 1,
        explanation: 'Estambul se reparte entre Europa y Asia a ambos lados del Bósforo.'
      },
      {
        id: 'geo_11',
        difficulty: 'media',
        question: '¿Cuál es la capital de Islandia?',
        options: ['Oslo', 'Tórshavn', 'Reikiavik', 'Helsinki'],
        answerIndex: 2,
        explanation: 'Reikiavik es la capital más septentrional de un Estado soberano.'
      },
      {
        id: 'geo_12',
        difficulty: 'media',
        question: '¿Qué mar interior entre Jordania e Israel tiene la menor altitud terrestre?',
        options: ['Mar Caspio', 'Mar Rojo', 'Mar Negro', 'Mar Muerto'],
        answerIndex: 3,
        explanation: 'Sus orillas se encuentran a más de 430 metros bajo el nivel del mar.'
      },
      {
        id: 'geo_13',
        difficulty: 'fácil',
        question: '¿Cuál es el país más pequeño del mundo tanto en superficie como en población?',
        options: ['Mónaco', 'Nauru', 'Ciudad del Vaticano', 'San Marino'],
        answerIndex: 2,
        explanation: 'La Ciudad del Vaticano ocupa solo 0,44 kilómetros cuadrados dentro de Roma.'
      },
      {
        id: 'geo_14',
        difficulty: 'media',
        question: '¿Qué cadena montañosa separa de forma natural la península ibérica del resto de Europa?',
        options: ['Los Alpes', 'Los Apeninos', 'Los Pirineos', 'Los Cárpatos'],
        answerIndex: 2,
        explanation: 'Los Pirineos se extienden unos 430 km entre el Cantábrico y el Mediterráneo.'
      },
      {
        id: 'geo_15',
        difficulty: 'media',
        question: '¿Qué ciudad sudamericana es la capital administrativa y sede del gobierno de Bolivia?',
        options: ['Santa Cruz', 'La Paz', 'Cochabamba', 'Oruro'],
        answerIndex: 1,
        explanation: 'Sucre es la capital constitucional, mientras que La Paz alberga el poder ejecutivo.'
      },
      {
        id: 'geo_16',
        difficulty: 'media',
        question: '¿Cuál es la capital de Nueva Zelanda?',
        options: ['Auckland', 'Christchurch', 'Wellington', 'Hamilton'],
        answerIndex: 2,
        explanation: 'Wellington reemplazó a Auckland en 1865 por su ubicación en el estrecho de Cook.'
      },
      {
        id: 'geo_17',
        difficulty: 'difícil',
        question: '¿Qué río atraviesa la ciudad de Budapest separando Buda de Pest?',
        options: ['El Elba', 'El Rin', 'El Danubio', 'El Oder'],
        answerIndex: 2,
        explanation: 'El Danubio cruza diez países europeos, más que cualquier otro río.'
      },
      {
        id: 'geo_18',
        difficulty: 'difícil',
        question: '¿En qué océano se encuentra el archipiélago de las Maldivas?',
        options: ['Océano Pacífico', 'Océano Índico', 'Océano Atlántico', 'Océano Ártico'],
        answerIndex: 1,
        explanation: 'Las Maldivas reúnen unas 1.200 islas coralinas al suroeste de la India.'
      },
      {
        id: 'geo_19',
        difficulty: 'difícil',
        question: '¿Cuál es el país más extenso del mundo sin ningún río permanente?',
        options: ['Arabia Saudí', 'Libia', 'Mongolia', 'Namibia'],
        answerIndex: 0,
        explanation: 'Arabia Saudí solo cuenta con cauces secos o uadis que llevan agua tras lluvias puntuales.'
      },
      {
        id: 'geo_20',
        difficulty: 'difícil',
        question: '¿Qué estrecho comunica directamente el mar Negro con el mar de Mármara?',
        options: ['Estrecho de los Dardanelos', 'Estrecho del Bósforo', 'Estrecho de Kerch', 'Estrecho de Otranto'],
        answerIndex: 1,
        explanation: 'El Bósforo tiene unos 30 km de longitud y separa Tracia de Anatolia.'
      },
      {
        id: 'geo_21',
        difficulty: 'fácil',
        question: '¿Cuál es el continente más pequeño del planeta por superficie?',
        options: ['Europa', 'Oceanía', 'Antártida', 'América del Sur'],
        answerIndex: 1,
        explanation: 'Oceanía abarca cerca de 8,5 millones de km², menos que Europa.'
      },
      {
        id: 'geo_22',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Japón?',
        options: ['Kioto', 'Osaka', 'Tokio', 'Nagoya'],
        answerIndex: 2,
        explanation: 'Tokio es capital desde 1868 cuando reemplazó a la histórica Kioto.'
      },
      {
        id: 'geo_23',
        difficulty: 'fácil',
        question: '¿Qué río pasa por la ciudad de París?',
        options: ['Loira', 'Ródano', 'Sena', 'Garona'],
        answerIndex: 2,
        explanation: 'El Sena divide París en la ribera derecha y la ribera izquierda.'
      },
      {
        id: 'geo_24',
        difficulty: 'fácil',
        question: '¿Qué país tiene forma de bota en el sur de Europa?',
        options: ['Grecia', 'Italia', 'Portugal', 'Croacia'],
        answerIndex: 1,
        explanation: 'La península itálica se adentra en el mar Mediterráneo.'
      },
      {
        id: 'geo_25',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Australia?',
        options: ['Sídney', 'Melbourne', 'Canberra', 'Perth'],
        answerIndex: 2,
        explanation: 'Canberra fue construida como compromiso entre Sídney y Melbourne.'
      },
      {
        id: 'geo_26',
        difficulty: 'fácil',
        question: '¿Qué océano baña la costa oeste de América del Sur?',
        options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'],
        answerIndex: 2,
        explanation: 'El océano Pacífico bordea países como Colombia, Ecuador, Perú y Chile.'
      },
      {
        id: 'geo_27',
        difficulty: 'fácil',
        question: '¿En qué país se encuentran las pirámides de Guiza?',
        options: ['Sudán', 'Egipto', 'Marruecos', 'Libia'],
        answerIndex: 1,
        explanation: 'Se alzan en la meseta de Guiza, a las afueras de El Cairo.'
      },
      {
        id: 'geo_28',
        difficulty: 'fácil',
        question: '¿Cuál es el país más extenso del mundo por superficie?',
        options: ['Canadá', 'Estados Unidos', 'China', 'Rusia'],
        answerIndex: 3,
        explanation: 'Rusia cubre más de 17 millones de km² entre Europa y Asia.'
      },
      {
        id: 'geo_29',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Argentina?',
        options: ['Córdoba', 'Rosario', 'Buenos Aires', 'Mendoza'],
        answerIndex: 2,
        explanation: 'Buenos Aires se sitúa en la ribera occidental del Río de la Plata.'
      },
      {
        id: 'geo_30',
        difficulty: 'fácil',
        question: '¿Qué famoso monte es la montaña más alta del mundo sobre el nivel del mar?',
        options: ['K2', 'Everest', 'Kilimanjaro', 'Mont Blanc'],
        answerIndex: 1,
        explanation: 'El Everest alcanza los 8.848,86 metros en la cordillera del Himalaya.'
      },
      {
        id: 'geo_31',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Portugal?',
        options: ['Oporto', 'Lisboa', 'Coímbra', 'Faro'],
        answerIndex: 1,
        explanation: 'Lisboa se levanta sobre la desembocadura del río Tajo.'
      },
      {
        id: 'geo_32',
        difficulty: 'fácil',
        question: '¿En qué país se encuentra la selva negra (Schwarzwald)?',
        options: ['Suiza', 'Austria', 'Alemania', 'Polonia'],
        answerIndex: 2,
        explanation: 'Se ubica en el estado federado de Baden-Wurtemberg, en el suroeste alemán.'
      },
      {
        id: 'geo_33',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Noruega?',
        options: ['Estocolmo', 'Oslo', 'Copenhague', 'Bergen'],
        answerIndex: 1,
        explanation: 'Oslo se encuentra en el extremo interior del fiordo del mismo nombre.'
      },
      {
        id: 'geo_34',
        difficulty: 'fácil',
        question: '¿Qué canal artificial conecta el mar Mediterráneo con el mar Rojo?',
        options: ['Canal de Panamá', 'Canal de Suez', 'Canal de Corinto', 'Canal de Kiel'],
        answerIndex: 1,
        explanation: 'Inaugurado en 1869, acorta drásticamente la ruta entre Europa y Asia.'
      },
      {
        id: 'geo_35',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Egipto?',
        options: ['Alejandría', 'Luxor', 'El Cairo', 'Asuán'],
        answerIndex: 2,
        explanation: 'El Cairo es la mayor área metropolitana de África y del mundo árabe.'
      },
      {
        id: 'geo_36',
        difficulty: 'fácil',
        question: '¿Qué isla española es la de mayor superficie?',
        options: ['Tenerife', 'Gran Canaria', 'Mallorca', 'Menorca'],
        answerIndex: 2,
        explanation: 'Mallorca supera los 3.600 km² en el archipiélago balear.'
      },
      {
        id: 'geo_37',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de México?',
        options: ['Guadalajara', 'Monterrey', 'Ciudad de México', 'Puebla'],
        answerIndex: 2,
        explanation: 'Se levanta en el valle de México a más de 2.200 metros de altitud.'
      },
      {
        id: 'geo_38',
        difficulty: 'fácil',
        question: '¿En qué continente se encuentra el monte Kilimanjaro?',
        options: ['Asia', 'África', 'América del Sur', 'Oceanía'],
        answerIndex: 1,
        explanation: 'Está en el noreste de Tanzania y es la cima más alta de África.'
      },
      {
        id: 'geo_39',
        difficulty: 'fácil',
        question: '¿Qué país europeo es célebre por sus fiordos occidentales?',
        options: ['Hungría', 'Noruega', 'Bélgica', 'Chequia'],
        answerIndex: 1,
        explanation: 'Los fiordos noruegos fueron tallados por antiguos glaciares.'
      },
      {
        id: 'geo_40',
        difficulty: 'fácil',
        question: '¿Cuál es la capital de Brasil?',
        options: ['Río de Janeiro', 'São Paulo', 'Brasilia', 'Salvador'],
        answerIndex: 2,
        explanation: 'Brasilia fue inaugurada en 1960 con diseño urbano de Lúcio Costa.'
      },
      {
        id: 'geo_41',
        difficulty: 'media',
        question: '¿Cuál es el río más largo de Europa?',
        options: ['Danubio', 'Volga', 'Rin', 'Dniéper'],
        answerIndex: 1,
        explanation: 'El Volga recorre más de 3.500 km por Rusia hasta el mar Caspio.'
      },
      {
        id: 'geo_42',
        difficulty: 'media',
        question: '¿Qué ciudad es la capital de Finlandia?',
        options: ['Helsinki', 'Tallin', 'Gotemburgo', 'Malmö'],
        answerIndex: 0,
        explanation: 'Helsinki se ubica en la costa meridional junto al golfo de Finlandia.'
      },
      {
        id: 'geo_43',
        difficulty: 'media',
        question: '¿Qué país sudamericano es una franja muy larga y estrecha entre los Andes y el Pacífico?',
        options: ['Argentina', 'Brasil', 'Chile', 'Perú'],
        answerIndex: 2,
        explanation: 'Mide más de 4.200 km de norte a sur y, de media, menos de 200 km de ancho.'
      },
      {
        id: 'geo_44',
        difficulty: 'media',
        question: '¿Cuál es el pico más alto de España incluyendo sus territorios insulares?',
        options: ['Mulhacén', 'Aneto', 'Teide', 'Pico Viejo'],
        answerIndex: 2,
        explanation: 'El volcán Teide, en Tenerife, alcanza 3.715 metros de altitud.'
      },
      {
        id: 'geo_45',
        difficulty: 'media',
        question: '¿Qué mar bordea las costas orientales de Italia y occidentales de Croacia?',
        options: ['Mar Jónico', 'Mar Adriático', 'Mar Egeo', 'Mar Ligur'],
        answerIndex: 1,
        explanation: 'El mar Adriático forma un brazo alargado del Mediterráneo entre ambas penínsulas.'
      },
      {
        id: 'geo_46',
        difficulty: 'media',
        question: '¿Cuál es la capital de Polonia?',
        options: ['Cracovia', 'Gdansk', 'Varsovia', 'Breslavia'],
        answerIndex: 2,
        explanation: 'Varsovia está atravesada por el río Vístula y fue reconstruida tras 1945.'
      },
      {
        id: 'geo_47',
        difficulty: 'media',
        question: '¿Qué país africano tiene el mayor número de habitantes?',
        options: ['Egipto', 'Nigeria', 'Etiopía', 'Sudáfrica'],
        answerIndex: 1,
        explanation: 'Nigeria supera ampliamente los 220 millones de habitantes.'
      },
      {
        id: 'geo_48',
        difficulty: 'media',
        question: '¿Cuál es la capital de Marruecos?',
        options: ['Casablanca', 'Marrakech', 'Rabat', 'Fez'],
        answerIndex: 2,
        explanation: 'Rabat es capital desde 1912 y se sitúa junto al océano Atlántico.'
      },
      {
        id: 'geo_49',
        difficulty: 'media',
        question: '¿Qué gran desierto se extiende por el norte de Chile y es uno de los más áridos del planeta?',
        options: ['Sonora', 'Atacama', 'Patagonia', 'Sechura'],
        answerIndex: 1,
        explanation: 'En ciertas zonas de Atacama pasan décadas sin registrarse lluvias.'
      },
      {
        id: 'geo_50',
        difficulty: 'media',
        question: '¿Qué lago es el más profundo de la Tierra?',
        options: ['Tanganica', 'Victoria', 'Baikal', 'Superior'],
        answerIndex: 2,
        explanation: 'El lago Baikal, en Siberia, supera los 1.640 metros de profundidad.'
      },
      {
        id: 'geo_51',
        difficulty: 'media',
        question: '¿Cuál es la capital de Turquía?',
        options: ['Estambul', 'Esmirna', 'Ankara', 'Antalya'],
        answerIndex: 2,
        explanation: 'Ankara fue elegida capital de la República en 1923.'
      },
      {
        id: 'geo_52',
        difficulty: 'media',
        question: '¿Qué cordillera divide tradicionalmente Europa de Asia?',
        options: ['Alpes', 'Urales', 'Cáucaso menor', 'Balcanes'],
        answerIndex: 1,
        explanation: 'Los montes Urales recorren Rusia de norte a sur durante unos 2.500 km.'
      },
      {
        id: 'geo_53',
        difficulty: 'media',
        question: '¿Qué país tiene a Bangkok como capital?',
        options: ['Vietnam', 'Camboya', 'Tailandia', 'Laos'],
        answerIndex: 2,
        explanation: 'Bangkok se asienta en el delta del río Chao Phraya.'
      },
      {
        id: 'geo_54',
        difficulty: 'media',
        question: '¿En qué país europeo se encuentran las regiones de Flandes y Valonia?',
        options: ['Países Bajos', 'Bélgica', 'Luxemburgo', 'Suiza'],
        answerIndex: 1,
        explanation: 'Flandes es mayoritariamente neerlandófona y Valonia, francófona.'
      },
      {
        id: 'geo_55',
        difficulty: 'media',
        question: '¿Cuál es la isla más grande del mundo (sin contar continentes)?',
        options: ['Madagascar', 'Borneo', 'Nueva Guinea', 'Groenlandia'],
        answerIndex: 3,
        explanation: 'Groenlandia supera los 2,16 millones de km² y pertenece al Reino de Dinamarca.'
      },
      {
        id: 'geo_56',
        difficulty: 'media',
        question: '¿Qué país centroamericano no tiene salida al océano Atlántico (mar Caribe)?',
        options: ['Costa Rica', 'Honduras', 'El Salvador', 'Nicaragua'],
        answerIndex: 2,
        explanation: 'El Salvador solo posee costa en el océano Pacífico.'
      },
      {
        id: 'geo_57',
        difficulty: 'media',
        question: '¿Cuál es la capital de Croacia?',
        options: ['Split', 'Dubrovnik', 'Zagreb', 'Zadar'],
        answerIndex: 2,
        explanation: 'Zagreb se sitúa en el interior, al pie del monte Medvednica.'
      },
      {
        id: 'geo_58',
        difficulty: 'media',
        question: '¿Qué río europeo cruza Viena y Bratislava además de Budapest?',
        options: ['Elba', 'Danubio', 'Sena', 'Tajo'],
        answerIndex: 1,
        explanation: 'El Danubio enlaza cuatro capitales europeas: Viena, Bratislava, Budapest y Belgrado.'
      },
      {
        id: 'geo_59',
        difficulty: 'media',
        question: '¿Entre qué países se encuentran las cataratas Victoria?',
        options: ['Kenia y Tanzania', 'Zambia y Zimbabue', 'Sudáfrica y Mozambique', 'Angola y Namibia'],
        answerIndex: 1,
        explanation: 'Están formadas por el río Zambeze y localmente se llaman Mosi-oa-Tunya.'
      },
      {
        id: 'geo_60',
        difficulty: 'media',
        question: '¿Cuál es la capital de Suecia?',
        options: ['Oslo', 'Estocolmo', 'Helsinki', 'Uppsala'],
        answerIndex: 1,
        explanation: 'Estocolmo se reparte sobre 14 islas conectadas por más de 50 puentes.'
      },
      {
        id: 'geo_61',
        difficulty: 'media',
        question: '¿Qué país asiático está formado por más de 17.000 islas, incluidas Java y Sumatra?',
        options: ['Filipinas', 'Indonesia', 'Japón', 'Malasia'],
        answerIndex: 1,
        explanation: 'Indonesia es el mayor país archipiélago del mundo.'
      },
      {
        id: 'geo_62',
        difficulty: 'media',
        question: '¿Qué estado estadounidense es el único formado por un archipiélago en el Pacífico central?',
        options: ['Alaska', 'Hawái', 'Florida', 'Oregón'],
        answerIndex: 1,
        explanation: 'Hawái ingresó en la Unión en 1959 como el estado número 50.'
      },
      {
        id: 'geo_63',
        difficulty: 'media',
        question: '¿Cuál es la capital de Colombia?',
        options: ['Medellín', 'Cali', 'Bogotá', 'Cartagena'],
        answerIndex: 2,
        explanation: 'Bogotá se alza en la sabana andina a más de 2.600 metros sobre el nivel del mar.'
      },
      {
        id: 'geo_64',
        difficulty: 'media',
        question: '¿Qué estrecho separa el extremo sur de América del Sur de la isla de Tierra del Fuego?',
        options: ['Estrecho de Bering', 'Estrecho de Magallanes', 'Canal de Beagle', 'Paso de Drake'],
        answerIndex: 1,
        explanation: 'Fue navegado por primera vez por un europeo en 1520.'
      },
      {
        id: 'geo_65',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Kazajistán?',
        options: ['Almatý', 'Astaná', 'Taskent', 'Biskek'],
        answerIndex: 1,
        explanation: 'Astaná sustituyó a Almatý como capital kazaja en 1997.'
      },
      {
        id: 'geo_66',
        difficulty: 'difícil',
        question: '¿Qué país europeo no pertenece a la Unión Europea y tiene Berna como sede federal?',
        options: ['Austria', 'Suiza', 'Liechtenstein', 'Eslovenia'],
        answerIndex: 1,
        explanation: 'Suiza mantiene neutralidad histórica y alberga su gobierno federal en Berna.'
      },
      {
        id: 'geo_67',
        difficulty: 'difícil',
        question: '¿Qué río sirve de frontera natural entre Estados Unidos y México en buena parte de su curso?',
        options: ['Río Colorado', 'Río Bravo o Grande', 'Río Columbia', 'Río Misuri'],
        answerIndex: 1,
        explanation: 'Recorre casi 2.000 km de frontera desde El Paso hasta el golfo de México.'
      },
      {
        id: 'geo_68',
        difficulty: 'difícil',
        question: '¿Qué país está completamente rodeado por Sudáfrica?',
        options: ['Esuatini', 'Lesoto', 'Botsuana', 'Namibia'],
        answerIndex: 1,
        explanation: 'Lesoto es un reino montañoso totalmente enclavado en Sudáfrica.'
      },
      {
        id: 'geo_69',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Mongolia?',
        options: ['Astaná', 'Ulán Bator', 'Uliastai', 'Dornod'],
        answerIndex: 1,
        explanation: 'Ulán Bator es la capital nacional más fría del planeta en promedio anual.'
      },
      {
        id: 'geo_70',
        difficulty: 'difícil',
        question: '¿Qué lago es el más extenso de África?',
        options: ['Tanganica', 'Victoria', 'Malaui', 'Chad'],
        answerIndex: 1,
        explanation: 'El lago Victoria es compartido por Uganda, Kenia y Tanzania.'
      },
      {
        id: 'geo_71',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Eslovenia?',
        options: ['Zagreb', 'Liubliana', 'Bratislava', 'Sarajevo'],
        answerIndex: 1,
        explanation: 'El símbolo tradicional de Liubliana es el dragón sobre sus puentes.'
      },
      {
        id: 'geo_72',
        difficulty: 'difícil',
        question: '¿Qué desierto asiático se extiende entre el norte de China y el sur de Mongolia?',
        options: ['Taklamakán', 'Gobi', 'Thar', 'Karakum'],
        answerIndex: 1,
        explanation: 'El Gobi es un desierto frío con grandes oscilaciones térmicas.'
      },
      {
        id: 'geo_73',
        difficulty: 'difícil',
        question: '¿Cuál es el punto más profundo conocido de los océanos de la Tierra?',
        options: ['Fosa de Tonga', 'Fosa de Puerto Rico', 'Fosa de las Marianas', 'Fosa de Java'],
        answerIndex: 2,
        explanation: 'El abismo Challenger supera los 10.900 metros de profundidad.'
      },
      {
        id: 'geo_74',
        difficulty: 'difícil',
        question: '¿Qué río desemboca en un gran delta en el mar Negro entre Rumanía y Ucrania?',
        options: ['Dniéster', 'Danubio', 'Don', 'Vístula'],
        answerIndex: 1,
        explanation: 'El delta del Danubio es una de las mayores reservas de humedales de Europa.'
      },
      {
        id: 'geo_75',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Sri Lanka usada como sede legislativa oficial?',
        options: ['Colombo', 'Kandy', 'Sri Jayawardenepura Kotte', 'Galle'],
        answerIndex: 2,
        explanation: 'Kotte es la capital administrativa y Colombo la comercial.'
      },
      {
        id: 'geo_76',
        difficulty: 'difícil',
        question: '¿Qué país carece por completo de costas marítimas en América del Sur junto con Paraguay?',
        options: ['Uruguay', 'Bolivia', 'Ecuador', 'Guyana'],
        answerIndex: 1,
        explanation: 'Bolivia y Paraguay son los dos únicos Estados mediterráneos sudamericanos.'
      },
      {
        id: 'geo_77',
        difficulty: 'difícil',
        question: '¿Qué archipiélago volcánico ecuatoriano dio lugar a estudios clave de Charles Darwin?',
        options: ['Islas Canarias', 'Islas Galápagos', 'Islas Azores', 'Islas Cabo Verde'],
        answerIndex: 1,
        explanation: 'Se hallan a casi 1.000 km al oeste del Ecuador continental.'
      },
      {
        id: 'geo_78',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Letonia?',
        options: ['Vilna', 'Tallin', 'Riga', 'Minsk'],
        answerIndex: 2,
        explanation: 'Riga destaca por su centro histórico de arquitectura modernista (Art Nouveau).'
      },
      {
        id: 'geo_79',
        difficulty: 'difícil',
        question: '¿En qué país se sitúa el Salar de Uyuni, el mayor desierto de sal continuo del mundo?',
        options: ['Chile', 'Perú', 'Bolivia', 'Argentina'],
        answerIndex: 2,
        explanation: 'Cubre más de 10.500 km² en el altiplano potosino de Bolivia.'
      },
      {
        id: 'geo_80',
        difficulty: 'difícil',
        question: '¿Qué estrecho separa Alaska (EE. UU.) de Siberia (Rusia)?',
        options: ['Estrecho de Davis', 'Estrecho de Bering', 'Estrecho de Magallanes', 'Estrecho de Torres'],
        answerIndex: 1,
        explanation: 'En su parte más estrecha mide apenas unos 82 kilómetros.'
      },
      {
        id: 'geo_81',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Bhután?',
        options: ['Katmandú', 'Timbu', 'Daca', 'Naipyidó'],
        answerIndex: 1,
        explanation: 'Timbu es la única capital nacional asiática sin semáforos tradicionales.'
      },
      {
        id: 'geo_82',
        difficulty: 'difícil',
        question: '¿Qué montaña europea del Cáucaso suele considerarse el pico más alto de Europa (5.642 m)?',
        options: ['Mont Blanc', 'Elbrús', 'Cervino', 'Mulhacén'],
        answerIndex: 1,
        explanation: 'El monte Elbrús se encuentra en Rusia, en el norte de la cordillera del Cáucaso.'
      },
      {
        id: 'geo_83',
        difficulty: 'difícil',
        question: '¿Qué río australiano es el más largo de ese país?',
        options: ['Murray', 'Darling', 'Swan', 'Fitzroy'],
        answerIndex: 0,
        explanation: 'El sistema Murray-Darling forma la principal cuenca hidrográfica de Australia.'
      },
      {
        id: 'geo_84',
        difficulty: 'difícil',
        question: '¿Cuál es la capital de Senegal?',
        options: ['Abiyán', 'Dakar', 'Bamako', 'Nuakchot'],
        answerIndex: 1,
        explanation: 'Dakar se ubica en la península de Cabo Verde, el punto más occidental de África continental.'
      }
    ],

    entertainment: [
      {
        id: 'ent_01',
        difficulty: 'media',
        question: '¿Quién dirigió la película «El laberinto del fauno» (2006)?',
        options: ['Alejandro González Iñárritu', 'Alfonso Cuarón', 'Guillermo del Toro', 'Pedro Almodóvar'],
        answerIndex: 2,
        explanation: 'Guillermo del Toro ganó tres premios Óscar con esta fábula fantástica de 2006.'
      },
      {
        id: 'ent_02',
        difficulty: 'fácil',
        question: '¿Qué banda británica grabó el álbum «The Dark Side of the Moon»?',
        options: ['Queen', 'Led Zeppelin', 'Pink Floyd', 'The Who'],
        answerIndex: 2,
        explanation: 'Lanzado en 1973, es uno de los discos más longevos en listas de ventas.'
      },
      {
        id: 'ent_03',
        difficulty: 'fácil',
        question: '¿En qué película de animación de Pixar aparece el anciano Carl Fredricksen atando globos a su casa?',
        options: ['Soul', 'Up', 'Coco', 'Del revés'],
        answerIndex: 1,
        explanation: 'En «Up» (2009), Carl viaja con Russell hasta las Cataratas Paraíso.'
      },
      {
        id: 'ent_04',
        difficulty: 'difícil',
        question: '¿Qué compositor creó la música original de la trilogía «El señor de los anillos»?',
        options: ['John Williams', 'Hans Zimmer', 'Howard Shore', 'Ennio Morricone'],
        answerIndex: 2,
        explanation: 'Howard Shore obtuvo tres Óscar por la banda sonora de la trilogía.'
      },
      {
        id: 'ent_05',
        difficulty: 'fácil',
        question: '¿Cómo se llama la cafetería donde se reúnen habitualmente los protagonistas de la serie «Friends»?',
        options: ['Monk’s Café', 'Central Perk', 'MacLaren’s Pub', 'Luke’s Diner'],
        answerIndex: 1,
        explanation: 'Central Perk se ubica ficticiamente en Greenwich Village, Nueva York.'
      },
      {
        id: 'ent_06',
        difficulty: 'media',
        question: '¿Qué videojuego clásico fue creado por el diseñador japonés Shigeru Miyamoto en 1981?',
        options: ['Pac-Man', 'Donkey Kong', 'Space Invaders', 'Tetris'],
        answerIndex: 1,
        explanation: 'En Donkey Kong debutó también Mario, llamado entonces Jumpman.'
      },
      {
        id: 'ent_07',
        difficulty: 'media',
        question: '¿Cuál fue la primera película de habla no inglesa en ganar el Óscar a la mejor película?',
        options: ['Roma', 'La vida es bella', 'Parásitos', 'Tigre y dragón'],
        answerIndex: 2,
        explanation: 'La surcoreana «Parásitos», de Bong Joon-ho, hizo historia en 2020.'
      },
      {
        id: 'ent_08',
        difficulty: 'fácil',
        question: '¿Qué actor interpretó al capitán Jack Sparrow en la saga «Piratas del Caribe»?',
        options: ['Orlando Bloom', 'Johnny Depp', 'Geoffrey Rush', 'Javier Bardem'],
        answerIndex: 1,
        explanation: 'Johnny Depp se inspiró en Keith Richards para crear los gestos del personaje.'
      },
      {
        id: 'ent_09',
        difficulty: 'media',
        question: '¿En qué ciudad se celebra anualmente el festival de cine que entrega la Palma de Oro?',
        options: ['Venecia', 'Berlín', 'Cannes', 'San Sebastián'],
        answerIndex: 2,
        explanation: 'El Festival de Cannes entrega la Palma de Oro desde el año 1955.'
      },
      {
        id: 'ent_10',
        difficulty: 'fácil',
        question: '¿Qué estudio japonés produjo «El viaje de Chihiro» y «Mi vecino Totoro»?',
        options: ['Toei Animation', 'Studio Ghibli', 'Madhouse', 'Kyoto Animation'],
        answerIndex: 1,
        explanation: 'Studio Ghibli fue fundado en 1985 por Hayao Miyazaki e Isao Takahata.'
      },
      {
        id: 'ent_11',
        difficulty: 'fácil',
        question: '¿Qué cantante es conocido históricamente como el «Rey del Pop»?',
        options: ['Prince', 'Elvis Presley', 'Michael Jackson', 'Freddie Mercury'],
        answerIndex: 2,
        explanation: 'Su álbum «Thriller» (1982) es el disco más vendido de todos los tiempos.'
      },
      {
        id: 'ent_12',
        difficulty: 'fácil',
        question: '¿En qué serie televisiva aparece el instituto ficticio Hawkins High School?',
        options: ['Dark', 'Stranger Things', 'Euphoria', 'The Last of Us'],
        answerIndex: 1,
        explanation: 'La serie transcurre en el pueblo ficticio de Hawkins, Indiana, en los años 80.'
      },
      {
        id: 'ent_13',
        difficulty: 'media',
        question: '¿Qué actriz protagonizó la película «Desayuno con diamantes» en el papel de Holly Golightly?',
        options: ['Grace Kelly', 'Marilyn Monroe', 'Audrey Hepburn', 'Elizabeth Taylor'],
        answerIndex: 2,
        explanation: 'Audrey Hepburn convirtió a Holly Golightly en un icono del cine clásico.'
      },
      {
        id: 'ent_14',
        difficulty: 'difícil',
        question: '¿Cómo se llama la guitarra artesanal que toca Brian May en la banda Queen?',
        options: ['Fender Stratocaster', 'Red Special', 'Gibson Les Paul', 'Rickenbacker 330'],
        answerIndex: 1,
        explanation: 'Brian May la construyó junto a su padre con madera de una antigua chimenea.'
      },
      {
        id: 'ent_15',
        difficulty: 'media',
        question: '¿Quién creó la exitosa saga cinematográfica «Star Wars»?',
        options: ['Steven Spielberg', 'George Lucas', 'Ridley Scott', 'James Cameron'],
        answerIndex: 1,
        explanation: 'Estrenada en 1977, revolucionó los efectos visuales en el cine moderno.'
      },
      {
        id: 'ent_16',
        difficulty: 'difícil',
        question: '¿Qué musical de Andrew Lloyd Webber transcurre en los sótanos de un gran teatro de París?',
        options: ['Cats', 'Los miserables', 'El fantasma de la ópera', 'Evita'],
        answerIndex: 2,
        explanation: 'Basada en la novela de Gaston Leroux, es el musical más longevo de Broadway.'
      },
      {
        id: 'ent_17',
        difficulty: 'media',
        question: '¿Qué actriz española ganó el Óscar a mejor actriz de reparto por «Vicky Cristina Barcelona»?',
        options: ['Maribel Verdú', 'Penélope Cruz', 'Carmen Maura', 'Belén Rueda'],
        answerIndex: 1,
        explanation: 'Penélope Cruz fue la primera actriz española premiada con un Óscar en 2009.'
      },
      {
        id: 'ent_18',
        difficulty: 'difícil',
        question: '¿Cómo se llama el planeta natal del villano Thanos en el universo cinematográfico de Marvel?',
        options: ['Xandar', 'Titán', 'Asgard', 'Vormir'],
        answerIndex: 1,
        explanation: 'Titán aparece como un planeta devastado en «Avengers: Infinity War» (2018).'
      },
      {
        id: 'ent_19',
        difficulty: 'difícil',
        question: '¿Qué compositor japonés firmó la banda sonora de «El viaje de Chihiro» y «La princesa Mononoke»?',
        options: ['Ryuichi Sakamoto', 'Joe Hisaishi', 'Nobuo Uematsu', 'Yoko Kanno'],
        answerIndex: 1,
        explanation: 'Joe Hisaishi ha colaborado con Hayao Miyazaki desde «Nausicaä» en 1984.'
      },
      {
        id: 'ent_20',
        difficulty: 'difícil',
        question: '¿Qué película muda alemana de 1927, dirigida por Fritz Lang, es pionera del cine de ciencia ficción?',
        options: ['Nosferatu', 'Metrópolis', 'El gabinete del doctor Caligari', 'M, el vampiro'],
        answerIndex: 1,
        explanation: '«Metrópolis» marcó la estética futurista del cine con su icónica robot María.'
      },
      {
        id: 'ent_21',
        difficulty: 'fácil',
        question: '¿Cómo se llama el niño mago protagonista de la saga escrita por J. K. Rowling y llevada al cine?',
        options: ['Percy Jackson', 'Harry Potter', 'Frodo Bolsón', 'Bastian Bux'],
        answerIndex: 1,
        explanation: 'Las novelas se adaptaron en ocho películas entre 2001 y 2011.'
      },
      {
        id: 'ent_22',
        difficulty: 'fácil',
        question: '¿En qué película de Disney un león joven llamado Simba reclama su trono?',
        options: ['Bambi', 'El rey león', 'El libro de la selva', 'Tarzán'],
        answerIndex: 1,
        explanation: 'Estrenada en 1994, cuenta con música original de Hans Zimmer y Elton John.'
      },
      {
        id: 'ent_23',
        difficulty: 'fácil',
        question: '¿Qué cuarteto de Liverpool revolucionó la música pop con álbumes como «Abbey Road»?',
        options: ['The Rolling Stones', 'The Beatles', 'The Beach Boys', 'The Kinks'],
        answerIndex: 1,
        explanation: 'La icónica portada de «Abbey Road» se fotografió en 1969.'
      },
      {
        id: 'ent_24',
        difficulty: 'fácil',
        question: '¿Qué superhéroe de cómic protege la ciudad ficticia de Gotham?',
        options: ['Superman', 'Batman', 'Spider-Man', 'Iron Man'],
        answerIndex: 1,
        explanation: 'Batman debutó en 1939 en el número 27 de «Detective Comics».'
      },
      {
        id: 'ent_25',
        difficulty: 'fácil',
        question: '¿Cómo se llama el famoso ogro verde protagonista de películas de DreamWorks?',
        options: ['Sulley', 'Shrek', 'Hulk', 'Mike Wazowski'],
        answerIndex: 1,
        explanation: '«Shrek» ganó el primer Óscar a la mejor película de animación en 2002.'
      },
      {
        id: 'ent_26',
        difficulty: 'fácil',
        question: '¿Qué cantante colombiana interpretó la canción «Waka Waka» del Mundial 2010?',
        options: ['Shakira', 'Jennifer Lopez', 'Paulina Rubio', 'Thalía'],
        answerIndex: 0,
        explanation: 'El tema se convirtió en el himno oficial de Sudáfrica 2010.'
      },
      {
        id: 'ent_27',
        difficulty: 'fácil',
        question: '¿Qué famosa familia amarilla vive en la ciudad ficticia de Springfield?',
        options: ['Los Griffin', 'Los Simpson', 'Los Picapiedra', 'Los Belcher'],
        answerIndex: 1,
        explanation: 'Creada por Matt Groening, se emite desde 1989.'
      },
      {
        id: 'ent_28',
        difficulty: 'fácil',
        question: '¿Qué director de cine es autor de «Tiburón», «E. T.» y «Parque Jurásico»?',
        options: ['James Cameron', 'Steven Spielberg', 'Martin Scorsese', 'Tim Burton'],
        answerIndex: 1,
        explanation: 'Steven Spielberg es uno de los realizadores más influyentes de Hollywood.'
      },
      {
        id: 'ent_29',
        difficulty: 'fácil',
        question: '¿Cómo se llama el muñeco vaquero protagonista de «Toy Story»?',
        options: ['Buzz', 'Woody', 'Rex', 'Slinky'],
        answerIndex: 1,
        explanation: '«Toy Story» (1995) fue el primer largometraje animado íntegramente por ordenador.'
      },
      {
        id: 'ent_30',
        difficulty: 'fácil',
        question: '¿Qué cantante estadounidense es autora del álbum «1989» y la gira «The Eras Tour»?',
        options: ['Katy Perry', 'Taylor Swift', 'Lady Gaga', 'Adele'],
        answerIndex: 1,
        explanation: '«The Eras Tour» se convirtió en la gira musical con mayor recaudación de la historia.'
      },
      {
        id: 'ent_31',
        difficulty: 'fácil',
        question: '¿En qué videojuego de bloques y supervivencia aparecen los enemigos llamados «Creepers»?',
        options: ['Roblox', 'Minecraft', 'Terraria', 'Fortnite'],
        answerIndex: 1,
        explanation: 'El Creeper nació accidentalmente de un error de modelado de un cerdo.'
      },
      {
        id: 'ent_32',
        difficulty: 'fácil',
        question: '¿Qué agente secreto de ficción tiene el número 007?',
        options: ['Ethan Hunt', 'James Bond', 'Jason Bourne', 'Indiana Jones'],
        answerIndex: 1,
        explanation: 'Sean Connery fue el primero en interpretarlo en el cine, en «Agente 007 contra el Dr. No» (1962).'
      },
      {
        id: 'ent_33',
        difficulty: 'fácil',
        question: '¿Qué película dirigida por James Cameron retrató el hundimiento de un transatlántico con Jack y Rose?',
        options: ['Avatar', 'Titanic', 'Abyss', 'Poseidón'],
        answerIndex: 1,
        explanation: '«Titanic» (1997) empató el récord histórico con 11 premios Óscar.'
      },
      {
        id: 'ent_34',
        difficulty: 'fácil',
        question: '¿Cómo se llama el simpático erizo azul protagonista de videojuegos de Sega?',
        options: ['Mario', 'Sonic', 'Crash', 'Spyro'],
        answerIndex: 1,
        explanation: 'Sonic debutó en 1991 para competir directamente con Nintendo.'
      },
      {
        id: 'ent_35',
        difficulty: 'fácil',
        question: '¿Qué vocalista lideró la banda británica Queen con himnos como «Bohemian Rhapsody»?',
        options: ['David Bowie', 'Freddie Mercury', 'Robert Plant', 'Mick Jagger'],
        answerIndex: 1,
        explanation: 'Freddie Mercury destacó por su rango vocal y presencia escénica.'
      },
      {
        id: 'ent_36',
        difficulty: 'fácil',
        question: '¿De qué país es originario el grupo pop ABBA?',
        options: ['Noruega', 'Dinamarca', 'Suecia', 'Finlandia'],
        answerIndex: 2,
        explanation: 'ABBA ganó el Festival de Eurovisión en 1974 con «Waterloo».'
      },
      {
        id: 'ent_37',
        difficulty: 'fácil',
        question: '¿Qué festival musical anual europeo reúne a países cantando en directo desde 1956?',
        options: ['Coachella', 'Eurovisión', 'Sanremo', 'Lollapalooza'],
        answerIndex: 1,
        explanation: 'Su nombre oficial es Festival de la Canción de Eurovisión.'
      },
      {
        id: 'ent_38',
        difficulty: 'fácil',
        question: '¿Qué animal es el protagonista principal de la película «Buscando a Nemo»?',
        options: ['Delfín', 'Pez payaso', 'Caballito de mar', 'Pulpo'],
        answerIndex: 1,
        explanation: 'Su padre Marlin cruza el océano junto a la pez cirujano Dory.'
      },
      {
        id: 'ent_39',
        difficulty: 'fácil',
        question: '¿Qué película musical cuenta la historia de María y los siete niños von Trapp en Austria?',
        options: ['West Side Story', 'Sonrisas y lágrimas', 'Grease', 'Mary Poppins'],
        answerIndex: 1,
        explanation: 'Estrenada en 1965, ganó cinco premios Óscar incluyendo mejor película.'
      },
      {
        id: 'ent_40',
        difficulty: 'fácil',
        question: '¿En qué videojuego los jugadores deben recoger puntos amarillos huyendo de cuatro fantasmas en un laberinto?',
        options: ['Tetris', 'Pac-Man', 'Pong', 'Frogger'],
        answerIndex: 1,
        explanation: 'Pac-Man fue lanzado por Namco en Japón en 1980.'
      },
      {
        id: 'ent_41',
        difficulty: 'media',
        question: '¿Qué actor protagonizó la serie «Breaking Bad» interpretando a Walter White?',
        options: ['Bob Odenkirk', 'Bryan Cranston', 'Aaron Paul', 'Jon Hamm'],
        answerIndex: 1,
        explanation: 'Bryan Cranston ganó cuatro premios Emmy por este papel.'
      },
      {
        id: 'ent_42',
        difficulty: 'media',
        question: '¿Quién dirigió «Pulp Fiction» y «Malditos bastardos»?',
        options: ['Guy Ritchie', 'Quentin Tarantino', 'Robert Rodriguez', 'Joel Coen'],
        answerIndex: 1,
        explanation: '«Pulp Fiction» ganó la Palma de Oro en Cannes en 1994.'
      },
      {
        id: 'ent_43',
        difficulty: 'media',
        question: '¿Qué banda irlandesa lanzó el disco «The Joshua Tree» en 1987?',
        options: ['The Cranberries', 'U2', 'The Script', 'Thin Lizzy'],
        answerIndex: 1,
        explanation: 'Incluye clásicos como «With or Without You» y «Where the Streets Have No Name».'
      },
      {
        id: 'ent_44',
        difficulty: 'media',
        question: '¿Cómo se llama el dragón que custodia la montaña solitaria en «El hobbit»?',
        options: ['Drogon', 'Smaug', 'Balerion', 'Saphira'],
        answerIndex: 1,
        explanation: 'En las películas de Peter Jackson le puso voz Benedict Cumberbatch.'
      },
      {
        id: 'ent_45',
        difficulty: 'media',
        question: '¿Qué compositor italiano creó las bandas sonoras de «El bueno, el feo y el malo» y «La misión»?',
        options: ['Nino Rota', 'Ennio Morricone', 'Ludovico Einaudi', 'Giorgio Moroder'],
        answerIndex: 1,
        explanation: 'Morricone recibió el Óscar honorífico en 2007 y uno competitivo en 2016.'
      },
      {
        id: 'ent_46',
        difficulty: 'media',
        question: '¿Qué actriz interpretó a Hermione Granger en las películas de «Harry Potter»?',
        options: ['Emma Stone', 'Emma Watson', 'Keira Knightley', 'Bonnie Wright'],
        answerIndex: 1,
        explanation: 'Fue elegida con apenas nueve años tras varias audiciones escolares.'
      },
      {
        id: 'ent_47',
        difficulty: 'media',
        question: '¿Cómo se llama el programa de premios que entrega anualmente la Academia de Cine de España?',
        options: ['Premios Feroz', 'Premios Goya', 'Premios Gaudí', 'Premios Platino'],
        answerIndex: 1,
        explanation: 'La estatuilla reproduce el busto del pintor Francisco de Goya.'
      },
      {
        id: 'ent_48',
        difficulty: 'media',
        question: '¿Qué canción de Luis Fonsi y Daddy Yankee superó los ocho mil millones de visualizaciones en YouTube?',
        options: ['Gasolina', 'Despacito', 'Échame la culpa', 'Calma'],
        answerIndex: 1,
        explanation: 'Lanzada en 2017, batió récords globales de reproducción en streaming.'
      },
      {
        id: 'ent_49',
        difficulty: 'media',
        question: '¿Qué película de Christopher Nolan gira en torno a infiltrarse en los sueños ajenos?',
        options: ['Memento', 'Origen (Inception)', 'Interstellar', 'Tenet'],
        answerIndex: 1,
        explanation: 'Protagonizada por Leonardo DiCaprio en 2010, ganó cuatro premios Óscar.'
      },
      {
        id: 'ent_50',
        difficulty: 'media',
        question: '¿En qué año se estrenó la primera entrega de «Matrix»?',
        options: ['1997', '1999', '2001', '2003'],
        answerIndex: 1,
        explanation: 'Las hermanas Wachowski popularizaron el efecto visual «tiempo bala».'
      },
      {
        id: 'ent_51',
        difficulty: 'media',
        question: '¿Qué serie española popularizó los monos rojos y las máscaras de Salvador Dalí?',
        options: ['Vis a vis', 'La casa de papel', 'Élite', 'El ministerio del tiempo'],
        answerIndex: 1,
        explanation: 'Creada por Álex Pina, se convirtió en un fenómeno televisivo internacional.'
      },
      {
        id: 'ent_52',
        difficulty: 'media',
        question: '¿Qué guitarrista estadounidense destacó en el festival de Woodstock de 1969 con su versión del himno?',
        options: ['Jimmy Page', 'Jimi Hendrix', 'Eric Clapton', 'Carlos Santana'],
        answerIndex: 1,
        explanation: 'Su interpretación de «The Star-Spangled Banner» es mítica en la historia del rock.'
      },
      {
        id: 'ent_53',
        difficulty: 'media',
        question: '¿Qué actor puso rostro al científico Robert Oppenheimer en la película homónima de 2023?',
        options: ['Matt Damon', 'Cillian Murphy', 'Robert Downey Jr.', 'Rami Malek'],
        answerIndex: 1,
        explanation: 'Cillian Murphy ganó el Óscar a mejor actor por este papel.'
      },
      {
        id: 'ent_54',
        difficulty: 'media',
        question: '¿Cómo se llama la isla ficticia donde se desarrolla el parque temático de «Parque Jurásico»?',
        options: ['Isla Calavera', 'Isla Nublar', 'Isla del Diablo', 'Isla Misteriosa'],
        answerIndex: 1,
        explanation: 'Se ubica ficticiamente frente a la costa del Pacífico de Costa Rica.'
      },
      {
        id: 'ent_55',
        difficulty: 'media',
        question: '¿Qué director británico es conocido como el «maestro del suspense» por películas como «Psicosis»?',
        options: ['Ridley Scott', 'Alfred Hitchcock', 'David Lean', 'Carol Reed'],
        answerIndex: 1,
        explanation: 'Hitchcock solía realizar pequeños cameos en casi todas sus películas.'
      },
      {
        id: 'ent_56',
        difficulty: 'media',
        question: '¿En qué saga de Nintendo el héroe Link recorre el reino de Hyrule?',
        options: ['Fire Emblem', 'The Legend of Zelda', 'Metroid', 'Xenoblade'],
        answerIndex: 1,
        explanation: 'La primera entrega apareció en Japón en febrero de 1986.'
      },
      {
        id: 'ent_57',
        difficulty: 'media',
        question: '¿Qué cantante británica publicó los álbumes «21» y «25»?',
        options: ['Amy Winehouse', 'Adele', 'Dua Lipa', 'Sia'],
        answerIndex: 1,
        explanation: 'Adele titula sus discos de estudio según la edad que tenía al componerlos.'
      },
      {
        id: 'ent_58',
        difficulty: 'media',
        question: '¿Qué saga televisiva de fantasía adaptó las novelas de «Canción de hielo y fuego»?',
        options: ['The Witcher', 'Juego de tronos', 'La rueda del tiempo', 'Vikings'],
        answerIndex: 1,
        explanation: 'Emitida entre 2011 y 2019, obtuvo 59 premios Primetime Emmy.'
      },
      {
        id: 'ent_59',
        difficulty: 'media',
        question: '¿Qué actor encarna a Forrest Gump en la película homónima de 1994?',
        options: ['Kevin Costner', 'Tom Hanks', 'Robin Williams', 'Mel Gibson'],
        answerIndex: 1,
        explanation: 'Tom Hanks ganó dos Óscar consecutivos: por «Philadelphia» y «Forrest Gump».'
      },
      {
        id: 'ent_60',
        difficulty: 'media',
        question: '¿Qué película animada de Pixar celebra el Día de Muertos mexicano?',
        options: ['Encanto', 'Coco', 'Luca', 'Valiente'],
        answerIndex: 1,
        explanation: '«Coco» (2017) ganó dos Óscar: mejor película animada y canción original.'
      },
      {
        id: 'ent_61',
        difficulty: 'media',
        question: '¿Qué ciudad sirve de escenario al festival de cine que entrega el León de Oro?',
        options: ['Roma', 'Venecia', 'Berlín', 'Locarno'],
        answerIndex: 1,
        explanation: 'La Mostra de Venecia (1932) es el festival cinematográfico más antiguo del mundo.'
      },
      {
        id: 'ent_62',
        difficulty: 'media',
        question: '¿Cómo se llama el famoso detective de ficción creado por Sir Arthur Conan Doyle que vive en Baker Street?',
        options: ['Hércules Poirot', 'Sherlock Holmes', 'Philip Marlowe', 'Auguste Dupin'],
        answerIndex: 1,
        explanation: 'Su domicilio ficticio es el 221B de Baker Street en Londres.'
      },
      {
        id: 'ent_63',
        difficulty: 'media',
        question: '¿Qué banda grunge liderada por Kurt Cobain editó el álbum «Nevermind» en 1991?',
        options: ['Pearl Jam', 'Nirvana', 'Soundgarden', 'Alice in Chains'],
        answerIndex: 1,
        explanation: '«Smells Like Teen Spirit» llevó el rock alternativo a la cima mundial.'
      },
      {
        id: 'ent_64',
        difficulty: 'media',
        question: '¿Qué película española de Alejandro Amenábar ganó el Óscar a mejor película extranjera en 2005?',
        options: ['Tesis', 'Mar adentro', 'Los otros', 'Abre los ojos'],
        answerIndex: 1,
        explanation: 'Protagonizada por Javier Bardem, narra la historia real de Ramón Sampedro.'
      },
      {
        id: 'ent_65',
        difficulty: 'difícil',
        question: '¿Qué director firmó «Ciudadano Kane» (1941), citada a menudo entre las mejores películas de la historia?',
        options: ['John Ford', 'Orson Welles', 'Billy Wilder', 'Frank Capra'],
        answerIndex: 1,
        explanation: 'Orson Welles la dirigió, coescribió y protagonizó con solo 25 años.'
      },
      {
        id: 'ent_66',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre del ordenador con inteligencia artificial rebelde en «2001: Una odisea del espacio»?',
        options: ['Skynet', 'HAL 9000', 'JARVIS', 'MOTHER'],
        answerIndex: 1,
        explanation: 'Su voz serena contrastaba con el peligro que representaba para la tripulación.'
      },
      {
        id: 'ent_67',
        difficulty: 'difícil',
        question: '¿Qué director japonés realizó «Los siete samuráis» y «Rashomon»?',
        options: ['Yasujirō Ozu', 'Akira Kurosawa', 'Kenji Mizoguchi', 'Takeshi Kitano'],
        answerIndex: 1,
        explanation: 'El cine de Kurosawa influyó directamente en westerns y en «Star Wars».'
      },
      {
        id: 'ent_68',
        difficulty: 'difícil',
        question: '¿Qué creador ideó el videojuego «Tetris» en la Unión Soviética en 1984?',
        options: ['Hideo Kojima', 'Alekséi Pázhitnov', 'John Carmack', 'Will Wright'],
        answerIndex: 1,
        explanation: 'Pázhitnov lo programó originalmente en un ordenador Elektronika 60.'
      },
      {
        id: 'ent_69',
        difficulty: 'difícil',
        question: '¿Qué actor interpretó al protagonista en «Taxi Driver» y «Toro salvaje»?',
        options: ['Al Pacino', 'Robert De Niro', 'Dustin Hoffman', 'Jack Nicholson'],
        answerIndex: 1,
        explanation: 'Ambas fueron fruto de su célebre colaboración con Martin Scorsese.'
      },
      {
        id: 'ent_70',
        difficulty: 'difícil',
        question: '¿Qué banda británica editó «OK Computer» en 1997?',
        options: ['Blur', 'Radiohead', 'Oasis', 'Pulp'],
        answerIndex: 1,
        explanation: 'Es considerado uno de los álbumes más influyentes del rock alternativo.'
      },
      {
        id: 'ent_71',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre real del músico que adoptó el alias artístico David Bowie?',
        options: ['David Robert Jones', 'Reginald Dwight', 'Richard Starkey', 'Gordon Sumner'],
        answerIndex: 0,
        explanation: 'Cambió su apellido para no ser confundido con Davy Jones de The Monkees.'
      },
      {
        id: 'ent_72',
        difficulty: 'difícil',
        question: '¿Qué festival alemán de cine otorga el Oso de Oro como máximo galardón?',
        options: ['Múnich', 'Berlinale', 'Hamburgo', 'Colonia'],
        answerIndex: 1,
        explanation: 'La Berlinale se celebra cada febrero desde 1951.'
      },
      {
        id: 'ent_73',
        difficulty: 'difícil',
        question: '¿Qué actor español ganó el Óscar a mejor actor de reparto por «No es país para viejos»?',
        options: ['Antonio Banderas', 'Javier Bardem', 'Sergi López', 'Luis Tosar'],
        answerIndex: 1,
        explanation: 'Interpretó al implacable Anton Chigurh bajo la dirección de los hermanos Coen.'
      },
      {
        id: 'ent_74',
        difficulty: 'difícil',
        question: '¿Qué director sueco firmó obras clave del cine europeo como «El séptimo sello» y «Persona»?',
        options: ['Lars von Trier', 'Ingmar Bergman', 'Carl Theodor Dreyer', 'Ruben Östlund'],
        answerIndex: 1,
        explanation: 'La partida de ajedrez con la Muerte en «El séptimo sello» es un icono del cine.'
      },
      {
        id: 'ent_75',
        difficulty: 'difícil',
        question: '¿Qué cantante de jazz fue conocido como «Satchmo» por su talento con la trompeta?',
        options: ['Miles Davis', 'Louis Armstrong', 'Dizzy Gillespie', 'Chet Baker'],
        answerIndex: 1,
        explanation: 'Su voz rasgada y su trompeta definieron el jazz del siglo XX.'
      },
      {
        id: 'ent_76',
        difficulty: 'difícil',
        question: '¿Qué músico y compositor francés fue pionero del synth-pop y publicó «Oxygène» en 1976?',
        options: ['Vangelis', 'Jean-Michel Jarre', 'Brian Eno', 'Klaus Schulze'],
        answerIndex: 1,
        explanation: '«Oxygène» se grabó en su estudio doméstico con sintetizadores analógicos.'
      },
      {
        id: 'ent_77',
        difficulty: 'difícil',
        question: '¿Qué película de animación de 1988, dirigida por Katsuhiro Otomo, marcó un hito del cyberpunk?',
        options: ['Ghost in the Shell', 'Akira', 'Perfect Blue', 'Ninja Scroll'],
        answerIndex: 1,
        explanation: 'Ambientada en Neo-Tokio, destacó por la fluidez de su animación tradicional.'
      },
      {
        id: 'ent_78',
        difficulty: 'difícil',
        question: '¿Cuál fue el primer largometraje sonoro sincronizado comercialmente exitoso de la historia (1927)?',
        options: ['Luces de la ciudad', 'El cantor de jazz', 'Cantando bajo la lluvia', 'King Kong'],
        answerIndex: 1,
        explanation: 'Estrenado por Warner Bros., supuso el inicio del fin del cine mudo.'
      },
      {
        id: 'ent_79',
        difficulty: 'difícil',
        question: '¿Qué productor y director neozelandés dirigió «Bad Taste» antes de «El señor de los anillos»?',
        options: ['Taika Waititi', 'Peter Jackson', 'Jane Campion', 'Andrew Adamson'],
        answerIndex: 1,
        explanation: 'Peter Jackson comenzó rodando comedias de bajo presupuesto con amigos.'
      },
      {
        id: 'ent_80',
        difficulty: 'difícil',
        question: '¿Qué político, primer secretario del Tesoro de EE. UU., protagoniza el musical de Lin-Manuel Miranda estrenado en 2015?',
        options: ['Aaron Burr', 'Alexander Hamilton', 'Thomas Jefferson', 'James Madison'],
        answerIndex: 1,
        explanation: 'La obra «Hamilton» fusionó hip-hop, R&B y teatro musical.'
      },
      {
        id: 'ent_81',
        difficulty: 'difícil',
        question: '¿Qué actor interpretó a Atticus Finch en «Matar a un ruiseñor» (1962)?',
        options: ['Henry Fonda', 'Gregory Peck', 'James Stewart', 'Cary Grant'],
        answerIndex: 1,
        explanation: 'Gregory Peck obtuvo el Óscar por su interpretación del abogado defensor.'
      },
      {
        id: 'ent_82',
        difficulty: 'difícil',
        question: '¿Qué compositor estadounidense creó la música de «Coco», «Up» y «Ratatouille»?',
        options: ['Alexandre Desplat', 'Michael Giacchino', 'Alan Silvestri', 'James Horner'],
        answerIndex: 1,
        explanation: 'Michael Giacchino ganó el Óscar por la banda sonora original de «Up» en 2010.'
      },
      {
        id: 'ent_83',
        difficulty: 'difícil',
        question: '¿Qué banda alemana de música electrónica editó «Trans-Europe Express» en 1977?',
        options: ['Tangerine Dream', 'Kraftwerk', 'Can', 'Neu!'],
        answerIndex: 1,
        explanation: 'Kraftwerk sentó las bases del pop electrónico y del hip-hop temprano.'
      },
      {
        id: 'ent_84',
        difficulty: 'difícil',
        question: '¿En qué ciudad se celebra cada año el festival de teatro y artes escénicas Fringe más grande del mundo?',
        options: ['Londres', 'Edimburgo', 'Dublín', 'Aviñón'],
        answerIndex: 1,
        explanation: 'El Fringe de Edimburgo nació en 1947 junto al Festival Internacional.'
      }
    ],

    history: [
      {
        id: 'his_01',
        difficulty: 'fácil',
        question: '¿En qué año cayó el Muro de Berlín?',
        options: ['1985', '1987', '1989', '1991'],
        answerIndex: 2,
        explanation: 'El muro cayó el 9 de noviembre de 1989 tras 28 años dividiendo la ciudad.'
      },
      {
        id: 'his_02',
        difficulty: 'fácil',
        question: '¿Qué civilización antigua construyó la ciudadela de Machu Picchu?',
        options: ['Azteca', 'Maya', 'Inca', 'Moche'],
        answerIndex: 2,
        explanation: 'Los incas la levantaron en el siglo XV bajo el mandato de Pachacútec.'
      },
      {
        id: 'his_03',
        difficulty: 'fácil',
        question: '¿Quién fue la primera mujer en ganar un Premio Nobel?',
        options: ['Rosalind Franklin', 'Marie Curie', 'Bertha von Suttner', 'Lise Meitner'],
        answerIndex: 1,
        explanation: 'Marie Curie ganó el Nobel de Física (1903) y el de Química (1911).'
      },
      {
        id: 'his_04',
        difficulty: 'media',
        question: '¿Qué acontecimiento histórico de 1453 marca el final de la Edad Media según la historiografía clásica?',
        options: ['La caída de Constantinopla', 'La Revolución Francesa', 'La invención del telégrafo', 'La paz de Westfalia'],
        answerIndex: 0,
        explanation: 'La toma de Constantinopla por los otomanos puso fin al Imperio bizantino.'
      },
      {
        id: 'his_05',
        difficulty: 'fácil',
        question: '¿Qué piedra permitió descifrar los jeroglíficos egipcios al mostrar el mismo decreto en tres escrituras?',
        options: ['Estela de Hammurabi', 'Piedra de Rosetta', 'Disco de Festo', 'Tablilla de Esmeralda'],
        answerIndex: 1,
        explanation: 'Champollion logró descifrarla en 1822 comparándola con su texto griego.'
      },
      {
        id: 'his_06',
        difficulty: 'media',
        question: '¿Qué imperio gobernó Carlomagno a comienzos del siglo IX?',
        options: ['Imperio bizantino', 'Imperio carolingio', 'Imperio otomano', 'Imperio austrohúngaro'],
        answerIndex: 1,
        explanation: 'Fue coronado emperador en Roma el día de Navidad del año 800.'
      },
      {
        id: 'his_07',
        difficulty: 'media',
        question: '¿Qué navegante completó en 1522 la primera circunnavegación de la Tierra?',
        options: ['Vasco da Gama', 'Juan Sebastián Elcano', 'Américo Vespucio', 'Bartolomé Díaz'],
        answerIndex: 1,
        explanation: 'Tras morir Magallanes, Elcano regresó a Sevilla al mando de la nao Victoria.'
      },
      {
        id: 'his_08',
        difficulty: 'fácil',
        question: '¿Cuál fue la capital del Imperio azteca?',
        options: ['Cuzco', 'Tikal', 'Tenochtitlán', 'Teotihuacán'],
        answerIndex: 2,
        explanation: 'Fundada en 1325 en el lago Texcoco, hoy está bajo la Ciudad de México.'
      },
      {
        id: 'his_09',
        difficulty: 'media',
        question: '¿En qué año se promulgó la Constitución española conocida popularmente como «La Pepa»?',
        options: ['1808', '1812', '1869', '1931'],
        answerIndex: 1,
        explanation: 'Se aprobó en Cádiz el 19 de marzo de 1812, día de San José.'
      },
      {
        id: 'his_10',
        difficulty: 'fácil',
        question: '¿Qué conflicto bélico tuvo lugar entre 1914 y 1918?',
        options: ['Guerra de Crimea', 'Primera Guerra Mundial', 'Guerra Franco-Prusiana', 'Guerra de los Treinta Años'],
        answerIndex: 1,
        explanation: 'La Gran Guerra finalizó con el armisticio del 11 de noviembre de 1918.'
      },
      {
        id: 'his_11',
        difficulty: 'media',
        question: '¿Qué filósofo griego fue tutor de Alejandro Magno?',
        options: ['Sócrates', 'Platón', 'Aristóteles', 'Epicuro'],
        answerIndex: 2,
        explanation: 'Filipo II de Macedonia llamó a Aristóteles para educar al joven príncipe.'
      },
      {
        id: 'his_12',
        difficulty: 'difícil',
        question: '¿Qué dinastía china ordenó construir el famoso Ejército de Terracota?',
        options: ['Dinastía Ming', 'Dinastía Tang', 'Dinastía Qin', 'Dinastía Han'],
        answerIndex: 2,
        explanation: 'Custodian el mausoleo del primer emperador chino, Qin Shi Huang.'
      },
      {
        id: 'his_13',
        difficulty: 'difícil',
        question: '¿Qué documento firmado en 1215 limitó el poder del rey Juan I de Inglaterra?',
        options: ['Carta Magna', 'Tratado de Tordesillas', 'Edicto de Nantes', 'Paz de Augsburgo'],
        answerIndex: 0,
        explanation: 'Firmada en Runnymede, fue clave en la historia del derecho constitucional.'
      },
      {
        id: 'his_14',
        difficulty: 'fácil',
        question: '¿En qué ciudad se lanzó la primera bomba atómica en 1945?',
        options: ['Nagasaki', 'Tokio', 'Hiroshima', 'Osaka'],
        answerIndex: 2,
        explanation: 'Impactó el 6 de agosto de 1945; tres días después cayó otra en Nagasaki.'
      },
      {
        id: 'his_15',
        difficulty: 'media',
        question: '¿Qué reina de Egipto fue la última gobernante activa del periodo ptolemaico?',
        options: ['Nefertiti', 'Hatshepsut', 'Cleopatra VII', 'Sobekneferu'],
        answerIndex: 2,
        explanation: 'Cleopatra VII murió en el año 30 a. C. antes de la anexión romana.'
      },
      {
        id: 'his_16',
        difficulty: 'media',
        question: '¿Qué inventor alemán introdujo la imprenta de tipos móviles en Europa hacia 1440?',
        options: ['Johannes Kepler', 'Johannes Gutenberg', 'Albrecht Dürer', 'Martin Behaim'],
        answerIndex: 1,
        explanation: 'Su Biblia de 42 líneas impulsó la rápida difusión cultural del Renacimiento.'
      },
      {
        id: 'his_17',
        difficulty: 'difícil',
        question: '¿Qué tratado de 1494 repartió las tierras recién exploradas entre Castilla y Portugal?',
        options: ['Tratado de Utrecht', 'Tratado de Tordesillas', 'Tratado de Versalles', 'Tratado de Lisboa'],
        answerIndex: 1,
        explanation: 'Trazó un meridiano divisor 370 leguas al oeste de las islas de Cabo Verde.'
      },
      {
        id: 'his_18',
        difficulty: 'difícil',
        question: '¿Qué abolió oficialmente la Enmienda XIII de la Constitución de EE. UU. en 1865?',
        options: ['La Ley Seca', 'La esclavitud', 'El sufragio restringido', 'La segregación bancaria'],
        answerIndex: 1,
        explanation: 'Ratificada tras la Guerra Civil, prohibió la esclavitud en todo el país.'
      },
      {
        id: 'his_19',
        difficulty: 'difícil',
        question: '¿Qué antiguo pueblo construyó la ciudad de Petra, excavada en la roca en la actual Jordania?',
        options: ['Fenicios', 'Nabateos', 'Hititas', 'Sumerios'],
        answerIndex: 1,
        explanation: 'Los nabateos convirtieron Petra en un próspero centro comercial de caravanas.'
      },
      {
        id: 'his_20',
        difficulty: 'difícil',
        question: '¿En qué ciudad estadounidense se firmó en 1945 la Carta que creó las Naciones Unidas?',
        options: ['Nueva York', 'Washington D. C.', 'San Francisco', 'Chicago'],
        answerIndex: 2,
        explanation: 'Delegados de 50 países la suscribieron en San Francisco el 26 de junio de 1945.'
      },
      {
        id: 'his_21',
        difficulty: 'fácil',
        question: '¿En qué año llegó Cristóbal Colón a América?',
        options: ['1482', '1492', '1502', '1519'],
        answerIndex: 1,
        explanation: 'Desembarcó en la isla de Guanahani el 12 de octubre de 1492.'
      },
      {
        id: 'his_22',
        difficulty: 'fácil',
        question: '¿Qué líder de la lucha contra el apartheid fue elegido presidente de Sudáfrica en 1994?',
        options: ['Desmond Tutu', 'Nelson Mandela', 'Thabo Mbeki', 'Steve Biko'],
        answerIndex: 1,
        explanation: 'Pasó 27 años encarcelado antes de recibir el Nobel de la Paz en 1993.'
      },
      {
        id: 'his_23',
        difficulty: 'fácil',
        question: '¿Quién fue el primer ser humano en pisar la Luna en julio de 1969?',
        options: ['Buzz Aldrin', 'Neil Armstrong', 'Yuri Gagarin', 'Michael Collins'],
        answerIndex: 1,
        explanation: 'Comandó la misión Apolo 11 de la NASA el 20 de julio de 1969.'
      },
      {
        id: 'his_24',
        difficulty: 'fácil',
        question: '¿Qué ciudad italiana quedó sepultada por la erupción del Vesubio en el año 79 d. C.?',
        options: ['Nápoles', 'Pompeya', 'Florencia', 'Siena'],
        answerIndex: 1,
        explanation: 'Las cenizas volcánicas conservaron calles y frescos casi intactos.'
      },
      {
        id: 'his_25',
        difficulty: 'fácil',
        question: '¿Qué fortaleza de París fue asaltada el 14 de julio de 1789?',
        options: ['El Temple', 'La Bastilla', 'Las Tullerías', 'El castillo de Vincennes'],
        answerIndex: 1,
        explanation: 'Su toma se considera el arranque popular de la Revolución Francesa.'
      },
      {
        id: 'his_26',
        difficulty: 'fácil',
        question: '¿Qué famoso barco de pasajeros se hundió en su viaje inaugural en 1912?',
        options: ['Lusitania', 'Titanic', 'Britannic', 'Olympic'],
        answerIndex: 1,
        explanation: 'Chocó contra un iceberg en el Atlántico Norte la noche del 14 de abril de 1912.'
      },
      {
        id: 'his_27',
        difficulty: 'fácil',
        question: '¿Quién fue el líder pacifista clave en la independencia de la India?',
        options: ['Jawaharlal Nehru', 'Mahatma Gandhi', 'Subhas Chandra Bose', 'Dalái Lama'],
        answerIndex: 1,
        explanation: 'Gandhi impulsó la no violencia y la desobediencia civil frente al Imperio británico.'
      },
      {
        id: 'his_28',
        difficulty: 'fácil',
        question: '¿Qué imperio construyó el Coliseo en la actual Italia?',
        options: ['Imperio griego', 'Imperio romano', 'Imperio otomano', 'Imperio persa'],
        answerIndex: 1,
        explanation: 'El Anfiteatro Flavio se inauguró en Roma en el año 80 d. C.'
      },
      {
        id: 'his_29',
        difficulty: 'fácil',
        question: '¿En qué siglo comenzó la Segunda Guerra Mundial?',
        options: ['Siglo XIX', 'Siglo XX', 'Siglo XVIII', 'Siglo XXI'],
        answerIndex: 1,
        explanation: 'Se libró entre 1939 y 1945 con alcance prácticamente global.'
      },
      {
        id: 'his_30',
        difficulty: 'fácil',
        question: '¿Qué reina de Castilla y qué rey de Aragón fueron llamados los Reyes Católicos?',
        options: ['Juana y Felipe', 'Isabel y Fernando', 'María y Carlos', 'Leonor y Jaime'],
        answerIndex: 1,
        explanation: 'Su matrimonio en 1469 unió dinásticamente ambas coronas.'
      },
      {
        id: 'his_31',
        difficulty: 'fácil',
        question: '¿Cuál fue el primer ser humano en viajar al espacio exterior en 1961?',
        options: ['Neil Armstrong', 'Yuri Gagarin', 'Alan Shepard', 'John Glenn'],
        answerIndex: 1,
        explanation: 'Completó una órbita alrededor de la Tierra a bordo de la nave Vostok 1.'
      },
      {
        id: 'his_32',
        difficulty: 'fácil',
        question: '¿Qué maravilla del mundo antiguo guiaba a los barcos hacia un puerto de Egipto?',
        options: ['El Coloso de Rodas', 'Los Jardines Colgantes de Babilonia', 'El Faro de Alejandría', 'El Mausoleo de Halicarnaso'],
        answerIndex: 2,
        explanation: 'Guió a los navegantes del Mediterráneo durante siglos.'
      },
      {
        id: 'his_33',
        difficulty: 'fácil',
        question: '¿En qué año se proclamó la independencia de Estados Unidos?',
        options: ['1766', '1776', '1789', '1804'],
        answerIndex: 1,
        explanation: 'La Declaración de Independencia se aprobó el 4 de julio de 1776.'
      },
      {
        id: 'his_34',
        difficulty: 'fácil',
        question: '¿Qué fortificación de miles de kilómetros se levantó para frenar las incursiones nómadas en Asia oriental?',
        options: ['Muro de Adriano', 'Gran Muralla China', 'Muralla de Aureliano', 'Limes germánico'],
        answerIndex: 1,
        explanation: 'Diversas dinastías ampliaron sus tramos a lo largo de más de dos milenios.'
      },
      {
        id: 'his_35',
        difficulty: 'fácil',
        question: '¿Qué rey macedonio forjó en el siglo IV a. C. uno de los mayores imperios de la Antigüedad?',
        options: ['Darío I', 'Alejandro Magno', 'Pirro', 'Aníbal'],
        answerIndex: 1,
        explanation: 'Sus conquistas se extendieron desde Grecia hasta el río Indo.'
      },
      {
        id: 'his_36',
        difficulty: 'fácil',
        question: '¿Qué general romano fue asesinado en el Senado en los idus de marzo del 44 a. C.?',
        options: ['Pompeyo', 'Julio César', 'Escipión', 'Marco Antonio'],
        answerIndex: 1,
        explanation: 'Entre los conspiradores se encontraba Marco Junio Bruto.'
      },
      {
        id: 'his_37',
        difficulty: 'fácil',
        question: '¿Qué líder cubano encabezó la Revolución de 1959 junto a figuras como el Che Guevara?',
        options: ['Fulgencio Batista', 'Fidel Castro', 'José Martí', 'Simón Bolívar'],
        answerIndex: 1,
        explanation: 'El triunfo revolucionario ocurrió el 1 de enero de 1959.'
      },
      {
        id: 'his_38',
        difficulty: 'fácil',
        question: '¿Quién pronunció en 1963 el famoso discurso «Yo tengo un sueño» («I Have a Dream»)?',
        options: ['Malcolm X', 'Martin Luther King Jr.', 'Barack Obama', 'Rosa Parks'],
        answerIndex: 1,
        explanation: 'Lo pronunció frente al Monumento a Lincoln en Washington D. C.'
      },
      {
        id: 'his_39',
        difficulty: 'fácil',
        question: '¿En qué ciudad estaba la corte española justo antes de que Felipe II la trasladase a Madrid?',
        options: ['Sevilla', 'Toledo', 'Granada', 'Zaragoza'],
        answerIndex: 1,
        explanation: 'Felipe II fijó la corte permanente en Madrid en 1561.'
      },
      {
        id: 'his_40',
        difficulty: 'fácil',
        question: '¿Quiénes lograron en 1903 el primer vuelo controlado de un avión con motor?',
        options: ['Los hermanos Wright', 'Los hermanos Montgolfier', 'Los hermanos Lumière', 'Los hermanos Lilienthal'],
        answerIndex: 0,
        explanation: 'Orville y Wilbur Wright volaron cerca de Kitty Hawk (Carolina del Norte) en diciembre de 1903.'
      },
      {
        id: 'his_41',
        difficulty: 'media',
        question: '¿En qué año terminó oficialmente la Guerra Civil española?',
        options: ['1936', '1938', '1939', '1941'],
        answerIndex: 2,
        explanation: 'Finalizó el 1 de abril de 1939 tras casi tres años de conflicto.'
      },
      {
        id: 'his_42',
        difficulty: 'media',
        question: '¿Qué emperador francés fue derrotado definitivamente en la batalla de Waterloo (1815)?',
        options: ['Luis XIV', 'Napoleón Bonaparte', 'Carlos X', 'Napoleón III'],
        answerIndex: 1,
        explanation: 'Tras Waterloo fue desterrado a la remota isla de Santa Elena.'
      },
      {
        id: 'his_43',
        difficulty: 'media',
        question: '¿Qué tratado de 1919 puso fin formalmente a la Primera Guerra Mundial con Alemania?',
        options: ['Tratado de Tordesillas', 'Tratado de Versalles', 'Tratado de Gante', 'Tratado de París'],
        answerIndex: 1,
        explanation: 'Se firmó en la Galería de los Espejos del Palacio de Versalles.'
      },
      {
        id: 'his_44',
        difficulty: 'media',
        question: '¿Qué antigua ciudad fenicia en el norte de África se enfrentó a Roma en las guerras púnicas?',
        options: ['Tiro', 'Cartago', 'Sidón', 'Cirene'],
        answerIndex: 1,
        explanation: 'Cartago se situaba en la actual Túnez y su general más célebre fue Aníbal.'
      },
      {
        id: 'his_45',
        difficulty: 'media',
        question: '¿Qué nombre recibió el periodo histórico europeo de resurgimiento cultural entre los siglos XV y XVI?',
        options: ['Ilustración', 'Renacimiento', 'Romanticismo', 'Edad Oscura'],
        answerIndex: 1,
        explanation: 'Floreció inicialmente en ciudades italianas como Florencia y Venecia.'
      },
      {
        id: 'his_46',
        difficulty: 'media',
        question: '¿En qué año se disolvió oficialmente la Unión Soviética?',
        options: ['1989', '1991', '1993', '1995'],
        answerIndex: 1,
        explanation: 'Se extinguió en diciembre de 1991 dando lugar a quince repúblicas.'
      },
      {
        id: 'his_47',
        difficulty: 'media',
        question: '¿Qué libertador venezolano impulsó la independencia de cinco naciones andinas?',
        options: ['José de San Martín', 'Simón Bolívar', 'Miguel Hidalgo', 'Bernardo O’Higgins'],
        answerIndex: 1,
        explanation: 'Fue llamado «El Libertador» por sus campañas en Sudamérica.'
      },
      {
        id: 'his_48',
        difficulty: 'media',
        question: '¿Qué emperador romano legalizó el cristianismo con el Edicto de Milán en el año 313?',
        options: ['Augusto', 'Constantino I', 'Trajano', 'Nerón'],
        answerIndex: 1,
        explanation: 'También fundó Constantinopla sobre la antigua colonia griega de Bizancio.'
      },
      {
        id: 'his_49',
        difficulty: 'media',
        question: '¿En qué ciudad se firmó en 1992 el tratado que creó la Unión Europea moderna?',
        options: ['Schengen', 'Maastricht', 'Roma', 'Lisboa'],
        answerIndex: 1,
        explanation: 'El Tratado de Maastricht sentó además las bases de la moneda única.'
      },
      {
        id: 'his_50',
        difficulty: 'media',
        question: '¿Qué epidemia devastó Europa a mediados del siglo XIV reduciendo drásticamente su población?',
        options: ['Gripe española', 'Peste negra', 'Viruela', 'Cólera'],
        answerIndex: 1,
        explanation: 'La peste negra causó la muerte de aproximadamente un tercio de Europa.'
      },
      {
        id: 'his_51',
        difficulty: 'media',
        question: '¿Qué muro romano marcó la frontera septentrional de Britania en el siglo II d. C.?',
        options: ['Muro de Constantino', 'Muro de Adriano', 'Muro de Trajano', 'Muro de Pompeyo'],
        answerIndex: 1,
        explanation: 'Se construyó de costa a costa a través del norte de la actual Inglaterra.'
      },
      {
        id: 'his_52',
        difficulty: 'media',
        question: '¿Qué crisis económica mundial comenzó con el crack bursátil de octubre de 1929?',
        options: ['Crisis del petróleo', 'Gran Depresión', 'Burbuja de los mares del sur', 'Pánico de 1873'],
        answerIndex: 1,
        explanation: 'Se originó en Wall Street y afectó al comercio internacional durante años.'
      },
      {
        id: 'his_53',
        difficulty: 'media',
        question: '¿Quién fue la primera mujer en convertirse en primera ministra del Reino Unido?',
        options: ['Theresa May', 'Margaret Thatcher', 'Liz Truss', 'Isabel II'],
        answerIndex: 1,
        explanation: 'Gobernó entre 1979 y 1990 y fue apodada la «Dama de Hierro».'
      },
      {
        id: 'his_54',
        difficulty: 'media',
        question: '¿Qué rey francés era conocido como el «Rey Sol» y levantó el Palacio de Versalles?',
        options: ['Luis XIII', 'Luis XIV', 'Luis XVI', 'Francisco I'],
        answerIndex: 1,
        explanation: 'Reinó 72 años, el periodo más largo documentado de un monarca europeo.'
      },
      {
        id: 'his_55',
        difficulty: 'media',
        question: '¿En qué año sufrió la Armada Invencible de Felipe II su célebre derrota frente a Inglaterra?',
        options: ['1588', '1605', '1571', '1648'],
        answerIndex: 0,
        explanation: 'La flota enviada por Felipe II sufrió graves tormentas en el mar del Norte en 1588.'
      },
      {
        id: 'his_56',
        difficulty: 'media',
        question: '¿Qué batalla naval de 1571 detuvo la expansión otomana en el Mediterráneo?',
        options: ['Trafalgar', 'Lepanto', 'Actio', 'Salamina'],
        answerIndex: 1,
        explanation: 'En ella combatió y resultó herido el escritor Miguel de Cervantes.'
      },
      {
        id: 'his_57',
        difficulty: 'media',
        question: '¿Qué antigua ruta comercial conectaba China con el Mediterráneo desde la dinastía Han?',
        options: ['Ruta del Incienso', 'Ruta de la Seda', 'Ruta del Ámbar', 'Ruta de la Sal'],
        answerIndex: 1,
        explanation: 'No solo transportaba seda, sino también especias, papel y conocimientos.'
      },
      {
        id: 'his_58',
        difficulty: 'media',
        question: '¿Qué revolución iniciada en Gran Bretaña en el siglo XVIII transformó la producción artesanal en fabril?',
        options: ['Revolución Gloriosa', 'Revolución Industrial', 'Revolución Verde', 'Revolución Digital'],
        answerIndex: 1,
        explanation: 'La máquina de vapor de James Watt impulsó minas, fábricas y ferrocarriles.'
      },
      {
        id: 'his_59',
        difficulty: 'media',
        question: '¿Qué guerra civil de EE. UU. enfrentó al Norte (Unión) contra el Sur (Confederación)?',
        options: ['Guerra de Independencia', 'Guerra de Secesión', 'Guerra de 1812', 'Guerra Hispano-Estadounidense'],
        answerIndex: 1,
        explanation: 'Tuvo lugar entre 1861 y 1865 bajo la presidencia de Abraham Lincoln.'
      },
      {
        id: 'his_60',
        difficulty: 'media',
        question: '¿Qué explorador veneciano relató en el siglo XIII su largo viaje a la corte de Kublai Kan en Asia?',
        options: ['Vasco da Gama', 'Marco Polo', 'Ibn Battuta', 'Zheng He'],
        answerIndex: 1,
        explanation: 'Su «Libro de las maravillas» despertó en Europa el interés por Oriente.'
      },
      {
        id: 'his_61',
        difficulty: 'media',
        question: '¿Qué código legal babilónico del siglo XVIII a. C. es famoso por recopilar leyes talladas en piedra?',
        options: ['Código de Justiniano', 'Código de Hammurabi', 'Ley de las Doce Tablas', 'Código Napoleónico'],
        answerIndex: 1,
        explanation: 'Contiene 282 leyes escritas en escritura cuneiforme sobre una estela de basalto.'
      },
      {
        id: 'his_62',
        difficulty: 'media',
        question: '¿Dónde se firmó la rendición de Japón que puso fin a la Segunda Guerra Mundial?',
        options: ['En la bahía de Hiroshima', 'En el puerto de Osaka', 'En la bahía de Tokio', 'En el Palacio Imperial de Kioto'],
        answerIndex: 2,
        explanation: 'El acta se firmó el 2 de septiembre de 1945 sobre el USS Missouri.'
      },
      {
        id: 'his_63',
        difficulty: 'difícil',
        question: '¿Qué paz de 1648 puso fin a la guerra de los Treinta Años en Europa?',
        options: ['Paz de Utrecht', 'Paz de Westfalia', 'Paz de Amiens', 'Paz de Cateau-Cambrésis'],
        answerIndex: 1,
        explanation: 'Introdujo el concepto moderno de soberanía estatal en las relaciones internacionales.'
      },
      {
        id: 'his_64',
        difficulty: 'difícil',
        question: '¿Qué emperador romano nació en Itálica (actual provincia de Sevilla) y gobernó entre el 98 y el 117 d. C.?',
        options: ['Marco Aurelio', 'Trajano', 'Tiberio', 'Claudio'],
        answerIndex: 1,
        explanation: 'Bajo Trajano el Imperio romano alcanzó su máxima extensión territorial.'
      },
      {
        id: 'his_65',
        difficulty: 'difícil',
        question: '¿Qué monje alemán difundió sus 95 tesis en Wittenberg en 1517 iniciando la Reforma protestante?',
        options: ['Juan Calvino', 'Martín Lutero', 'Erasmo de Róterdam', 'Ulrico Zuinglio'],
        answerIndex: 1,
        explanation: 'Criticó principalmente la venta de indulgencias papales.'
      },
      {
        id: 'his_66',
        difficulty: 'difícil',
        question: '¿Qué ciudad fue la capital del Califato omeya de al-Ándalus en su época de mayor esplendor?',
        options: ['Granada', 'Córdoba', 'Toledo', 'Sevilla'],
        answerIndex: 1,
        explanation: 'En el siglo X Córdoba fue una de las ciudades más cultas y pobladas de Europa.'
      },
      {
        id: 'his_67',
        difficulty: 'difícil',
        question: '¿Qué comandante militar mongol unificó a las tribus nómadas en 1206 fundando el Imperio mongol?',
        options: ['Tamerlán', 'Gengis Kan', 'Kublai Kan', 'Atila'],
        answerIndex: 1,
        explanation: 'Su nombre de nacimiento era Temüjin.'
      },
      {
        id: 'his_68',
        difficulty: 'difícil',
        question: '¿Qué tratado de 1713 cedió Gibraltar y Menorca a Gran Bretaña tras la Guerra de Sucesión española?',
        options: ['Tratado de Bayona', 'Tratado de Utrecht', 'Tratado de Fontainebleau', 'Tratado de Aranjuez'],
        answerIndex: 1,
        explanation: 'Menorca volvió después a España, pero Gibraltar siguió bajo soberanía británica.'
      },
      {
        id: 'his_69',
        difficulty: 'difícil',
        question: '¿Qué antiguo faraón egipcio promovió el culto casi exclusivo al disco solar Atón?',
        options: ['Ramsés II', 'Akenatón', 'Tutankamón', 'Keops'],
        answerIndex: 1,
        explanation: 'Trasladó la capital a Amarna y fue padre de Tutankamón.'
      },
      {
        id: 'his_70',
        difficulty: 'difícil',
        question: '¿En qué batalla de 490 a. C. los atenienses derrotaron a la primera invasión persa?',
        options: ['Termópilas', 'Maratón', 'Platea', 'Gaugamela'],
        answerIndex: 1,
        explanation: 'La leyenda del mensajero Filípides inspiró siglos después la carrera de maratón.'
      },
      {
        id: 'his_71',
        difficulty: 'difícil',
        question: '¿Qué país europeo fue unificado políticamente en 1871 bajo la dirección del canciller Otto von Bismarck?',
        options: ['Italia', 'Alemania', 'Polonia', 'Hungría'],
        answerIndex: 1,
        explanation: 'El Imperio alemán se proclamó en enero de 1871.'
      },
      {
        id: 'his_72',
        difficulty: 'difícil',
        question: '¿Qué aprobó la Asamblea Nacional francesa la noche del 4 de agosto de 1789?',
        options: ['La ejecución del rey Luis XVI', 'El calendario republicano', 'La abolición de los privilegios feudales', 'La proclamación del Imperio'],
        answerIndex: 2,
        explanation: 'Poco después se aprobó la Declaración de los Derechos del Hombre y del Ciudadano.'
      },
      {
        id: 'his_73',
        difficulty: 'difícil',
        question: '¿Qué ciudad antigua de Asia Menor excavada por Heinrich Schliemann fue asociada a la Ilíada?',
        options: ['Éfeso', 'Troya', 'Pérgamo', 'Mileto'],
        answerIndex: 1,
        explanation: 'Se localiza en la colina de Hisarlik, en la actual Turquía.'
      },
      {
        id: 'his_74',
        difficulty: 'difícil',
        question: '¿Qué reina británica dio nombre a toda una era industrial del siglo XIX (1837–1901)?',
        options: ['Isabel I', 'Victoria', 'Ana', 'María I'],
        answerIndex: 1,
        explanation: 'Su reinado de 63 años vio la máxima expansión del Imperio británico.'
      },
      {
        id: 'his_75',
        difficulty: 'difícil',
        question: '¿Qué imperio precolombino desarrolló en Mesoamérica un avanzado calendario y escritura jeroglífica?',
        options: ['Inca', 'Maya', 'Chibcha', 'Aimara'],
        answerIndex: 1,
        explanation: 'Los mayas también empleaban el concepto matemático del número cero.'
      },
      {
        id: 'his_76',
        difficulty: 'difícil',
        question: '¿Qué conferencia de 1945 reunió a Churchill, Roosevelt y Stalin para decidir la Europa de posguerra?',
        options: ['Conferencia de Bandung', 'Conferencia de Yalta', 'Conferencia de Viena', 'Conferencia de Bretton Woods'],
        answerIndex: 1,
        explanation: 'Se celebró en Crimea en febrero de 1945.'
      },
      {
        id: 'his_77',
        difficulty: 'difícil',
        question: '¿Qué navegante portugués alcanzó la India por mar rodeando África en 1498?',
        options: ['Bartolomé Díaz', 'Vasco da Gama', 'Pedro Álvares Cabral', 'Enrique el Navegante'],
        answerIndex: 1,
        explanation: 'Llegó a Calicut en mayo de 1498 abriendo la ruta directa de las especias.'
      },
      {
        id: 'his_78',
        difficulty: 'difícil',
        question: '¿Qué guerra enfrentó a España con las tropas napoleónicas entre 1808 y 1814?',
        options: ['Guerra de la Independencia', 'Primera Guerra Carlista', 'Guerra de Sucesión', 'Guerra de los Siete Años'],
        answerIndex: 0,
        explanation: 'Comenzó con el levantamiento del 2 de mayo de 1808 en Madrid.'
      },
      {
        id: 'his_79',
        difficulty: 'difícil',
        question: '¿En qué siglo se produjo la unificación de Italia (Risorgimento)?',
        options: ['Siglo XVII', 'Siglo XIX', 'Siglo XVIII', 'Siglo XX'],
        answerIndex: 1,
        explanation: 'El Reino de Italia se proclamó en 1861 y anexó Roma en 1870.'
      },
      {
        id: 'his_80',
        difficulty: 'difícil',
        question: '¿Qué ciudad fue fundada por Alejandro Magno en Egipto y albergó la mayor biblioteca de la Antigüedad?',
        options: ['Menfis', 'Alejandría', 'Tebas', 'Luxor'],
        answerIndex: 1,
        explanation: 'La Biblioteca de Alejandría reunió cientos de miles de rollos de papiro.'
      },
      {
        id: 'his_81',
        difficulty: 'difícil',
        question: '¿Qué almirante británico venció a la flota francoespañola en Trafalgar en 1805?',
        options: ['Francis Drake', 'Horacio Nelson', 'Arthur Wellesley', 'James Cook'],
        answerIndex: 1,
        explanation: 'Nelson falleció durante la propia batalla a bordo del HMS Victory.'
      },
      {
        id: 'his_82',
        difficulty: 'difícil',
        question: '¿Qué imperio asiático construyó el templo de Angkor Wat en el siglo XII?',
        options: ['Imperio Gupta', 'Imperio jemer', 'Imperio Maurya', 'Imperio mogol'],
        answerIndex: 1,
        explanation: 'Angkor Wat se levanta hoy en Camboya y es el mayor monumento religioso del mundo.'
      },
      {
        id: 'his_83',
        difficulty: 'difícil',
        question: '¿Qué revolucionaria francesa escribió en 1791 la «Declaración de los Derechos de la Mujer y de la Ciudadana»?',
        options: ['Marie Curie', 'Olympe de Gouges', 'Simone de Beauvoir', 'Madame Roland'],
        answerIndex: 1,
        explanation: 'Defendió la igualdad política femenina en plena Revolución Francesa.'
      }
    ],

    arts: [
      {
        id: 'art_01',
        difficulty: 'fácil',
        question: '¿Quién pintó «La noche estrellada» en 1889?',
        options: ['Claude Monet', 'Vincent van Gogh', 'Paul Gauguin', 'Edvard Munch'],
        answerIndex: 1,
        explanation: 'Van Gogh la pintó durante su estancia en Saint-Rémy-de-Provence.'
      },
      {
        id: 'art_02',
        difficulty: 'fácil',
        question: '¿Cuál es el autor de la novela «Cien años de soledad»?',
        options: ['Mario Vargas Llosa', 'Julio Cortázar', 'Gabriel García Márquez', 'Jorge Luis Borges'],
        answerIndex: 2,
        explanation: 'Publicada en 1967, narra la saga de la familia Buendía en Macondo.'
      },
      {
        id: 'art_03',
        difficulty: 'fácil',
        question: '¿En qué museo se expone el cuadro «Las Meninas» de Diego Velázquez?',
        options: ['Museo del Louvre', 'Museo del Prado', 'Galería Uffizi', 'Museo Reina Sofía'],
        answerIndex: 1,
        explanation: 'Es una de las obras maestras centrales del Museo del Prado en Madrid.'
      },
      {
        id: 'art_04',
        difficulty: 'fácil',
        question: '¿Qué dramaturgo escribió «Romeo y Julieta» y «Hamlet»?',
        options: ['Christopher Marlowe', 'William Shakespeare', 'Molière', 'Lope de Vega'],
        answerIndex: 1,
        explanation: 'Shakespeare es el autor teatral más representado en lengua inglesa.'
      },
      {
        id: 'art_05',
        difficulty: 'fácil',
        question: '¿Qué arquitecto catalán diseñó la Basílica de la Sagrada Familia en Barcelona?',
        options: ['Lluís Domènech i Montaner', 'Antoni Gaudí', 'Josep Puig i Cadafalch', 'Santiago Calatrava'],
        answerIndex: 1,
        explanation: 'Gaudí dedicó sus últimos quince años íntegramente a esta obra modernista.'
      },
      {
        id: 'art_06',
        difficulty: 'media',
        question: '¿Qué escultor renacentista creó la estatua en mármol de «David» que se conserva en Florencia?',
        options: ['Donatello', 'Bernini', 'Miguel Ángel', 'Verrocchio'],
        answerIndex: 2,
        explanation: 'Miguel Ángel esculpió esta obra de más de cinco metros entre 1501 y 1504.'
      },
      {
        id: 'art_07',
        difficulty: 'media',
        question: '¿Quién compuso los cuatro conciertos para violín conocidos como «Las cuatro estaciones»?',
        options: ['Johann Sebastian Bach', 'Antonio Vivaldi', 'Wolfgang Amadeus Mozart', 'Georg Friedrich Händel'],
        answerIndex: 1,
        explanation: 'Vivaldi acompañó cada concierto de un soneto alusivo a la estación.'
      },
      {
        id: 'art_08',
        difficulty: 'media',
        question: '¿Qué escritora británica creó el personaje del detective Hércules Poirot?',
        options: ['Arthur Conan Doyle', 'Agatha Christie', 'Virginia Woolf', 'Mary Shelley'],
        answerIndex: 1,
        explanation: 'Hércules Poirot protagonizó 33 novelas escritas por Agatha Christie.'
      },
      {
        id: 'art_09',
        difficulty: 'media',
        question: '¿Qué movimiento artístico fundaron Pablo Picasso y Georges Braque a comienzos del siglo XX?',
        options: ['Surrealismo', 'Cubismo', 'Expresionismo abstracto', 'Impresionismo'],
        answerIndex: 1,
        explanation: 'El cubismo descompuso la figura en múltiples planos geométricos simultáneos.'
      },
      {
        id: 'art_10',
        difficulty: 'fácil',
        question: '¿Cuál es el nombre del caballo de Don Quijote de la Mancha?',
        options: ['Babieca', 'Rocinante', 'Pegaso', 'Bucéfalo'],
        answerIndex: 1,
        explanation: 'Cervantes relata que Don Quijote tardó cuatro días en bautizar a su corcel.'
      },
      {
        id: 'art_11',
        difficulty: 'fácil',
        question: '¿Qué pintora mexicana es célebre por sus autorretratos intensos y obras como «La columna rota»?',
        options: ['Remedios Varo', 'Frida Kahlo', 'Leonora Carrington', 'Tamara de Lempicka'],
        answerIndex: 1,
        explanation: 'Frida Kahlo fusionó símbolos autobiográficos con el arte popular mexicano.'
      },
      {
        id: 'art_12',
        difficulty: 'media',
        question: '¿Quién escribió la novela «1984» sobre el control estatal y el Gran Hermano?',
        options: ['Aldous Huxley', 'Ray Bradbury', 'George Orwell', 'H. G. Wells'],
        answerIndex: 2,
        explanation: 'Publicada en 1949, dio nombre a conceptos como «Gran Hermano» y «neolengua».'
      },
      {
        id: 'art_13',
        difficulty: 'media',
        question: '¿Qué pintor español realizó «La persistencia de la memoria», famosa por sus relojes blandos?',
        options: ['Joan Miró', 'Salvador Dalí', 'Francisco de Goya', 'Joaquín Sorolla'],
        answerIndex: 1,
        explanation: 'Dalí pintó este pequeño óleo surrealista en 1931; hoy se exhibe en el MoMA.'
      },
      {
        id: 'art_14',
        difficulty: 'difícil',
        question: '¿Qué poeta granadino escribió «Romancero gitano» y «La casa de Bernarda Alba»?',
        options: ['Antonio Machado', 'Federico García Lorca', 'Miguel Hernández', 'Rafael Alberti'],
        answerIndex: 1,
        explanation: 'Lorca fue una figura esencial de la Generación del 27 y del teatro español.'
      },
      {
        id: 'art_15',
        difficulty: 'media',
        question: '¿Qué novela de Antoine de Saint-Exupéry narra la historia de un niño procedente del asteroide B 612?',
        options: ['El principito', 'Platero y yo', 'Momo', 'La historia interminable'],
        answerIndex: 0,
        explanation: '«El principito» ha sido traducido a más de 500 lenguas y dialectos.'
      },
      {
        id: 'art_16',
        difficulty: 'difícil',
        question: '¿Quién pintó el mural antibélico «Guernica» en 1937?',
        options: ['Pablo Picasso', 'Diego Rivera', 'Max Ernst', 'René Magritte'],
        answerIndex: 0,
        explanation: 'Creado para el pabellón español en París, hoy preside el Museo Reina Sofía.'
      },
      {
        id: 'art_17',
        difficulty: 'difícil',
        question: '¿Qué técnica pictórica consiste en aplicar pigmentos sobre un muro de cal aún húmedo?',
        options: ['Óleo', 'Acuarela', 'Fresco', 'Grabado'],
        answerIndex: 2,
        explanation: 'Al secarse la cal, el color queda integrado en el propio muro como en la Sixtina.'
      },
      {
        id: 'art_18',
        difficulty: 'difícil',
        question: '¿Qué compositor alemán escribió la Novena Sinfonía estando prácticamente sordo?',
        options: ['Franz Schubert', 'Ludwig van Beethoven', 'Robert Schumann', 'Johannes Brahms'],
        answerIndex: 1,
        explanation: 'Su cuarto movimiento incluye la célebre «Oda a la Alegría» coral.'
      },
      {
        id: 'art_19',
        difficulty: 'difícil',
        question: '¿Qué escritor ruso publicó la novela «Crimen y castigo» en 1866?',
        options: ['León Tolstói', 'Antón Chéjov', 'Fiódor Dostoyevski', 'Iván Turguénev'],
        answerIndex: 2,
        explanation: 'La novela retrata el dilema moral del estudiante Raskólnikov en San Petersburgo.'
      },
      {
        id: 'art_20',
        difficulty: 'difícil',
        question: '¿Qué estilo arquitectónico medieval se distingue por el arco apuntado, la bóveda de crucería y los arbotantes?',
        options: ['Románico', 'Gótico', 'Barroco', 'Neoclásico'],
        answerIndex: 1,
        explanation: 'El gótico permitió levantar catedrales mucho más altas y luminosas.'
      },
      {
        id: 'art_21',
        difficulty: 'fácil',
        question: '¿Quién pintó el famoso retrato conocido como la «Mona Lisa» o «La Gioconda»?',
        options: ['Rafael', 'Leonardo da Vinci', 'Botticelli', 'Tiziano'],
        answerIndex: 1,
        explanation: 'Se exhibe en el Museo del Louvre de París desde 1797.'
      },
      {
        id: 'art_22',
        difficulty: 'fácil',
        question: '¿Qué escritor español creó a Don Quijote de la Mancha?',
        options: ['Francisco de Quevedo', 'Miguel de Cervantes', 'Félix Lope de Vega', 'Calderón de la Barca'],
        answerIndex: 1,
        explanation: 'La primera parte de la novela se publicó en Madrid en 1605.'
      },
      {
        id: 'art_23',
        difficulty: 'fácil',
        question: '¿Qué célebre pintor noruego realizó el cuadro «El grito» en 1893?',
        options: ['Gustav Klimt', 'Edvard Munch', 'Paul Klee', 'Egon Schiele'],
        answerIndex: 1,
        explanation: 'Munch creó cuatro versiones distintas de esta obra expresionista.'
      },
      {
        id: 'art_24',
        difficulty: 'fácil',
        question: '¿En qué ciudad italiana se alza una célebre torre inclinada que es el campanario de su catedral?',
        options: ['Venecia', 'Pisa', 'Bolonia', 'Verona'],
        answerIndex: 1,
        explanation: 'Empezó a inclinarse durante su construcción, por el suelo blando.'
      },
      {
        id: 'art_25',
        difficulty: 'fácil',
        question: '¿Quién pintó el techo de la Capilla Sixtina en el Vaticano?',
        options: ['Donatello', 'Miguel Ángel', 'Caravaggio', 'Giotto'],
        answerIndex: 1,
        explanation: 'Tardó cuatro años (1508–1512) trabajando sobre altos andamios.'
      },
      {
        id: 'art_26',
        difficulty: 'fácil',
        question: '¿Qué museo de París alberga la escultura clásica «Venus de Milo»?',
        options: ['Museo de Orsay', 'Museo del Louvre', 'Centro Pompidou', 'Museo Rodin'],
        answerIndex: 1,
        explanation: 'Fue hallada en la isla griega de Milos en 1820.'
      },
      {
        id: 'art_27',
        difficulty: 'fácil',
        question: '¿Quién escribió el cuento clásico «La metamorfosis», en el que Gregorio Samsa despierta convertido en insecto?',
        options: ['Thomas Mann', 'Franz Kafka', 'Hermann Hesse', 'Stefan Zweig'],
        answerIndex: 1,
        explanation: 'Se publicó en 1915 y es uno de los pilares de la literatura del siglo XX.'
      },
      {
        id: 'art_28',
        difficulty: 'fácil',
        question: '¿Qué escultor francés creó la estatua en bronce «El pensador»?',
        options: ['Edgar Degas', 'Auguste Rodin', 'Constantin Brâncuși', 'Camille Claudel'],
        answerIndex: 1,
        explanation: 'Originalmente formaba parte del conjunto escultórico «Las puertas del infierno».'
      },
      {
        id: 'art_29',
        difficulty: 'fácil',
        question: '¿Qué pintor impresionista francés es célebre por sus cuadros de nenúfares en Giverny?',
        options: ['Édouard Manet', 'Claude Monet', 'Pierre-Auguste Renoir', 'Paul Cézanne'],
        answerIndex: 1,
        explanation: 'Su obra «Impresión, sol naciente» dio nombre al movimiento impresionista.'
      },
      {
        id: 'art_30',
        difficulty: 'fácil',
        question: '¿Quién escribió la trilogía literaria «El señor de los anillos»?',
        options: ['C. S. Lewis', 'J. R. R. Tolkien', 'George R. R. Martin', 'Ursula K. Le Guin'],
        answerIndex: 1,
        explanation: 'Tolkien creó además lenguas completas y mapas para la Tierra Media.'
      },
      {
        id: 'art_31',
        difficulty: 'fácil',
        question: '¿Qué pintor neerlandés realizó «La joven de la perla» hacia 1665?',
        options: ['Rembrandt', 'Johannes Vermeer', 'Frans Hals', 'Jan Steen'],
        answerIndex: 1,
        explanation: 'Se conserva en el museo Mauritshuis de La Haya.'
      },
      {
        id: 'art_32',
        difficulty: 'fácil',
        question: '¿Para qué instrumento compuso Beethoven «Para Elisa» y la sonata «Claro de luna»?',
        options: ['Violín', 'Piano', 'Violonchelo', 'Flauta'],
        answerIndex: 1,
        explanation: 'Beethoven fue un virtuoso pianista y revolucionó la escritura para el instrumento.'
      },
      {
        id: 'art_33',
        difficulty: 'fácil',
        question: '¿Qué novelista británica escribió «Orgullo y prejuicio» en 1813?',
        options: ['Charlotte Brontë', 'Jane Austen', 'Emily Brontë', 'Mary Shelley'],
        answerIndex: 1,
        explanation: 'Elizabeth Bennet y el señor Darcy son sus inolvidables protagonistas.'
      },
      {
        id: 'art_34',
        difficulty: 'fácil',
        question: '¿Qué edificio de mármol blanco en Agra (India) fue mandado construir por Shah Jahan como mausoleo?',
        options: ['Palacio de los Vientos', 'Taj Mahal', 'Fuerte Rojo', 'Templo Dorado'],
        answerIndex: 1,
        explanation: 'Se levantó en memoria de su esposa Mumtaz Mahal en el siglo XVII.'
      },
      {
        id: 'art_35',
        difficulty: 'fácil',
        question: '¿Qué escritora chilena alcanzó fama mundial con la novela «La casa de los espíritus»?',
        options: ['Carlos Fuentes', 'Jorge Luis Borges', 'Alejo Carpentier', 'Isabel Allende'],
        answerIndex: 3,
        explanation: 'Publicada en 1982, es una obra emblemática de la narrativa hispanoamericana.'
      },
      {
        id: 'art_36',
        difficulty: 'fácil',
        question: '¿Quién pintó «La rendición de Breda» (Las lanzas) y «El triunfo de Baco»?',
        options: ['Bartolomé Murillo', 'Diego Velázquez', 'Francisco de Zurbarán', 'El Greco'],
        answerIndex: 1,
        explanation: 'Ambas pinturas se exponen en el Museo del Prado en Madrid.'
      },
      {
        id: 'art_37',
        difficulty: 'fácil',
        question: '¿Qué autor estadounidense escribió los relatos de terror y misterio «El cuervo» y «El gato negro»?',
        options: ['Nathaniel Hawthorne', 'Edgar Allan Poe', 'H. P. Lovecraft', 'Stephen King'],
        answerIndex: 1,
        explanation: 'Poe sentó también las bases del relato policiaco moderno.'
      },
      {
        id: 'art_38',
        difficulty: 'fácil',
        question: '¿Qué poeta chileno recibió el Premio Nobel de Literatura en 1971 y escribió «Veinte poemas de amor»?',
        options: ['Nicanor Parra', 'Pablo Neruda', 'Vicente Huidobro', 'Octavio Paz'],
        answerIndex: 1,
        explanation: 'Neruda nació con el nombre de Ricardo Eliécer Neftalí Reyes Basoalto.'
      },
      {
        id: 'art_39',
        difficulty: 'fácil',
        question: '¿Quién compuso la ópera «La flauta mágica» y la «Pequeña serenata nocturna»?',
        options: ['Joseph Haydn', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Gioachino Rossini'],
        answerIndex: 1,
        explanation: 'Mozart compuso más de 600 obras en apenas 35 años de vida.'
      },
      {
        id: 'art_40',
        difficulty: 'fácil',
        question: '¿En qué novela de Mary Shelley un científico da vida a una criatura humana ensamblada?',
        options: ['Drácula', 'Frankenstein o el moderno Prometeo', 'El retrato de Dorian Gray', 'El extraño caso del Dr. Jekyll'],
        answerIndex: 1,
        explanation: 'Publicada en 1818, se considera precursora de la ciencia ficción.'
      },
      {
        id: 'art_41',
        difficulty: 'media',
        question: '¿Qué escritor irlandés escribió «Drácula» en 1897?',
        options: ['Oscar Wilde', 'Bram Stoker', 'James Joyce', 'Jonathan Swift'],
        answerIndex: 1,
        explanation: 'Stoker se inspiró parcialmente en leyendas transilvanas y en Vlad III.'
      },
      {
        id: 'art_42',
        difficulty: 'media',
        question: '¿Qué pintor aragonés realizó «Los fusilamientos del 3 de mayo» y las «Pinturas negras»?',
        options: ['Joaquín Sorolla', 'Francisco de Goya', 'José de Ribera', 'Mariano Fortuny'],
        answerIndex: 1,
        explanation: 'Sus Pinturas negras fueron decoraciones directas en los muros de la Quinta del Sordo.'
      },
      {
        id: 'art_43',
        difficulty: 'media',
        question: '¿Qué poeta italiano compuso «La Divina Comedia» en el siglo XIV?',
        options: ['Francesco Petrarca', 'Dante Alighieri', 'Giovanni Boccaccio', 'Torquato Tasso'],
        answerIndex: 1,
        explanation: 'Recorre el Infierno, el Purgatorio y el Paraíso guiado por Virgilio y Beatriz.'
      },
      {
        id: 'art_44',
        difficulty: 'media',
        question: '¿Qué escritor español del Siglo de Oro escribió «La vida es sueño»?',
        options: ['Tirso de Molina', 'Pedro Calderón de la Barca', 'Lope de Vega', 'Francisco de Rojas'],
        answerIndex: 1,
        explanation: 'El monólogo de Segismundo es uno de los más célebres del teatro barroco.'
      },
      {
        id: 'art_45',
        difficulty: 'media',
        question: '¿Quién pintó el famoso lienzo «El nacimiento de Venus» conservado en la Galería Uffizi?',
        options: ['Masaccio', 'Sandro Botticelli', 'Fra Angelico', 'Ghirlandaio'],
        answerIndex: 1,
        explanation: 'Es uno de los máximos símbolos del Renacimiento florentino.'
      },
      {
        id: 'art_46',
        difficulty: 'media',
        question: '¿Qué arquitecto canadiense-estadounidense diseñó el Museo Guggenheim de Bilbao?',
        options: ['Norman Foster', 'Frank Gehry', 'Renzo Piano', 'Zaha Hadid'],
        answerIndex: 1,
        explanation: 'Sus famosas curvas de titanio inauguraron el museo en octubre de 1997.'
      },
      {
        id: 'art_47',
        difficulty: 'media',
        question: '¿Qué novela de Gustave Flaubert narra los desencantos de Emma en la provincia francesa?',
        options: ['Bel-Ami', 'Madame Bovary', 'Germinal', 'Papá Goriot'],
        answerIndex: 1,
        explanation: 'Publicada en 1857, es obra maestra del realismo literario francés.'
      },
      {
        id: 'art_48',
        difficulty: 'media',
        question: '¿Qué artista austriaco pintó «El beso» con intensos panes de oro en 1907–1908?',
        options: ['Oskar Kokoschka', 'Gustav Klimt', 'Egon Schiele', 'Alfons Mucha'],
        answerIndex: 1,
        explanation: 'Es la pieza central del periodo dorado de Klimt en el Palacio Belvedere de Viena.'
      },
      {
        id: 'art_49',
        difficulty: 'media',
        question: '¿Quién escribió la distopía «Un mundo feliz» (Brave New World) publicada en 1932?',
        options: ['George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'Kurt Vonnegut'],
        answerIndex: 1,
        explanation: 'Imagina una sociedad futura condicionada por la genética y la droga «soma».'
      },
      {
        id: 'art_50',
        difficulty: 'media',
        question: '¿Qué compositor ruso escribió la música de los ballets «El lago de los cisnes» y «El cascanueces»?',
        options: ['Ígor Stravinski', 'Piotr Ilich Chaikovski', 'Serguéi Prokófiev', 'Nikolái Rimski-Kórsakov'],
        answerIndex: 1,
        explanation: 'Sus tres ballets siguen figurando entre los más representados del repertorio mundial.'
      },
      {
        id: 'art_51',
        difficulty: 'media',
        question: '¿Qué escritor francés es autor de «Los miserables» y «Nuestra Señora de París»?',
        options: ['Alejandro Dumas', 'Victor Hugo', 'Honoré de Balzac', 'Émile Zola'],
        answerIndex: 1,
        explanation: 'Jean Valjean y Quasimodo son personajes icónicos creados por Victor Hugo.'
      },
      {
        id: 'art_52',
        difficulty: 'media',
        question: '¿En qué ciudad se ubica el Museo del Hermitage, antiguo Palacio de Invierno de los zares?',
        options: ['Moscú', 'San Petersburgo', 'Kazán', 'Vladivostok'],
        answerIndex: 1,
        explanation: 'Posee más de tres millones de piezas artísticas y arqueológicas.'
      },
      {
        id: 'art_53',
        difficulty: 'media',
        question: '¿Quién pintó el famoso tríptico surrealizante «El jardín de las delicias»?',
        options: ['Pieter Bruegel', 'El Bosco (Jheronimus Bosch)', 'Jan van Eyck', 'Alberto Durero'],
        answerIndex: 1,
        explanation: 'El Bosco lo realizó hacia 1500 y hoy se expone en el Museo del Prado.'
      },
      {
        id: 'art_54',
        difficulty: 'media',
        question: '¿Qué escritor mexicano recibió el Nobel de Literatura en 1990 y escribió «El laberinto de la soledad»?',
        options: ['Juan Rulfo', 'Octavio Paz', 'Carlos Fuentes', 'Elena Poniatowska'],
        answerIndex: 1,
        explanation: 'Su ensayo analiza la identidad histórica y cultural de México.'
      },
      {
        id: 'art_55',
        difficulty: 'media',
        question: '¿Quién es el autor de la novela «Moby-Dick» sobre la caza de la gran ballena blanca?',
        options: ['Jack London', 'Herman Melville', 'Mark Twain', 'Ernest Hemingway'],
        answerIndex: 1,
        explanation: 'Publicada en 1851, está narrada por Ismael y sigue la obsesión del capitán Ahab.'
      },
      {
        id: 'art_56',
        difficulty: 'media',
        question: '¿Qué pintor neerlandés realizó «La ronda de noche» en 1642?',
        options: ['Johannes Vermeer', 'Rembrandt van Rijn', 'Peter Paul Rubens', 'Anton van Dyck'],
        answerIndex: 1,
        explanation: 'Es la joya principal del Rijksmuseum en Ámsterdam.'
      },
      {
        id: 'art_57',
        difficulty: 'media',
        question: '¿En qué novela de Oscar Wilde el protagonista se mantiene joven mientras su imagen pintada envejece?',
        options: ['El fantasma de Canterville', 'El retrato de Dorian Gray', 'La importancia de llamarse Ernesto', 'Salomé'],
        answerIndex: 1,
        explanation: 'Publicada en 1890, reflexiona sobre la vanidad, la belleza y la corrupción moral.'
      },
      {
        id: 'art_58',
        difficulty: 'media',
        question: '¿Cuál era el verdadero nombre del pintor conocido como «El Greco»?',
        options: ['Alonso Cano', 'Doménikos Theotokópoulos', 'Claudio Coello', 'Luis de Morales'],
        answerIndex: 1,
        explanation: 'Nació en Creta y se formó en Venecia y Roma antes de afincarse en Toledo.'
      },
      {
        id: 'art_59',
        difficulty: 'media',
        question: '¿Qué escritor argentino fue célebre por colecciones de cuentos como «Ficciones» y «El Aleph»?',
        options: ['Ernesto Sabato', 'Jorge Luis Borges', 'Adolfo Bioy Casares', 'Roberto Arlt'],
        answerIndex: 1,
        explanation: 'Borges exploró temas como los laberintos, el infinito y las bibliotecas imaginarias.'
      },
      {
        id: 'art_60',
        difficulty: 'media',
        question: '¿Qué movimiento artístico de principios del siglo XX se caracteriza por explorar el inconsciente y los sueños?',
        options: ['Futurismo', 'Surrealismo', 'Fauvismo', 'Pop Art'],
        answerIndex: 1,
        explanation: 'André Breton publicó su primer Manifiesto surrealista en 1924.'
      },
      {
        id: 'art_61',
        difficulty: 'media',
        question: '¿Qué ópera de Georges Bizet está ambientada en Sevilla y protagonizada por una cigarrera?',
        options: ['La traviata', 'Carmen', 'Rigoletto', 'Turandot'],
        answerIndex: 1,
        explanation: 'Estrenada en París en 1875, incluye la famosa «Habanera».'
      },
      {
        id: 'art_62',
        difficulty: 'media',
        question: '¿Qué escritor estadounidense ganó el Premio Nobel en 1954 y escribió «El viejo y el mar»?',
        options: ['F. Scott Fitzgerald', 'Ernest Hemingway', 'John Steinbeck', 'William Faulkner'],
        answerIndex: 1,
        explanation: 'La novela corta narra la lucha del pescador cubano Santiago con un gran marlín.'
      },
      {
        id: 'art_63',
        difficulty: 'difícil',
        question: '¿Qué pintor y grabador neerlandés del siglo XX es célebre por sus escaleras imposibles y teselaciones?',
        options: ['Piet Mondrian', 'M. C. Escher', 'Karel Appel', 'Theo van Doesburg'],
        answerIndex: 1,
        explanation: 'Sus obras juegan con la perspectiva, la simetría y la geometría hiperbólica.'
      },
      {
        id: 'art_64',
        difficulty: 'difícil',
        question: '¿Quién escribió «Ulises» (1922), una de las novelas modernistas más complejas ambientada en un solo día en Dublín?',
        options: ['Samuel Beckett', 'James Joyce', 'W. B. Yeats', 'Virginia Woolf'],
        answerIndex: 1,
        explanation: 'Transcurre el 16 de junio de 1904, celebrado hoy como «Bloomsday».'
      },
      {
        id: 'art_65',
        difficulty: 'difícil',
        question: '¿Qué pintor barroco italiano revolucionó el arte con su uso dramático del claroscuro (tenebrismo)?',
        options: ['Tiziano', 'Caravaggio', 'Canaletto', 'Tiépolo'],
        answerIndex: 1,
        explanation: 'Su iluminación teatral influyó en Velázquez, Rubens y Rembrandt.'
      },
      {
        id: 'art_66',
        difficulty: 'difícil',
        question: '¿Qué escritor japonés obtuvo el Premio Nobel de Literatura en 1968 y escribió «País de nieve»?',
        options: ['Haruki Murakami', 'Yasunari Kawabata', 'Yukio Mishima', 'Kenzaburō Ōe'],
        answerIndex: 1,
        explanation: 'Kawabata fue el primer autor japonés galardonado con el Nobel.'
      },
      {
        id: 'art_67',
        difficulty: 'difícil',
        question: '¿Qué artista ruso es considerado uno de los pioneros de la pintura abstracta pura?',
        options: ['Marc Chagall', 'Vasili Kandinski', 'Iliá Repin', 'Iván Aivazovski'],
        answerIndex: 1,
        explanation: 'Kandinski además enseñó teoría del color y forma en la escuela Bauhaus.'
      },
      {
        id: 'art_68',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre de la obra monumental en siete tomos escrita por Marcel Proust?',
        options: ['La comedia humana', 'En busca del tiempo perdido', 'Guerra y paz', 'Los hermanos Karamázov'],
        answerIndex: 1,
        explanation: 'El recuerdo involuntario al mojar una magdalena en té es su pasaje más famoso.'
      },
      {
        id: 'art_69',
        difficulty: 'difícil',
        question: '¿Qué pintor del movimiento Pop Art se hizo célebre por sus serigrafías de latas de sopa Campbell?',
        options: ['Roy Lichtenstein', 'Andy Warhol', 'Keith Haring', 'Jasper Johns'],
        answerIndex: 1,
        explanation: 'Su taller en Nueva York era conocido como «The Factory».'
      },
      {
        id: 'art_70',
        difficulty: 'difícil',
        question: '¿Qué compositor francés firmó «Clair de Lune» y «La mer» dentro del impresionismo musical?',
        options: ['Maurice Ravel', 'Claude Debussy', 'Erik Satie', 'Gabriel Fauré'],
        answerIndex: 1,
        explanation: 'Debussy rompió con las reglas tradicionales de armonía tonal.'
      },
      {
        id: 'art_71',
        difficulty: 'difícil',
        question: '¿Qué escritor alemán ganó el Nobel en 1929 y es autor de «La montaña mágica»?',
        options: ['Hermann Hesse', 'Thomas Mann', 'Günter Grass', 'Heinrich Böll'],
        answerIndex: 1,
        explanation: 'La novela transcurre en un sanatorio alpino de Davos antes de 1914.'
      },
      {
        id: 'art_72',
        difficulty: 'difícil',
        question: '¿Qué arquitecto e ingeniero del Renacimiento diseñó la cúpula octogonal de la catedral de Florencia?',
        options: ['Leon Battista Alberti', 'Filippo Brunelleschi', 'Donato Bramante', 'Andrea Palladio'],
        answerIndex: 1,
        explanation: 'Construyó la cúpula sin necesidad de cimbras apoyadas en el suelo.'
      },
      {
        id: 'art_73',
        difficulty: 'difícil',
        question: '¿Qué escritor griego antiguo escribió las tragedias «Edipo rey» y «Antígona»?',
        options: ['Eurípides', 'Sófocles', 'Esquilo', 'Aristófanes'],
        answerIndex: 1,
        explanation: 'Sófocles introdujo un tercer actor en el teatro trágico ateniense.'
      },
      {
        id: 'art_74',
        difficulty: 'difícil',
        question: '¿Qué pintora impresionista estadounidense formó parte activa del círculo de Degas en París?',
        options: ['Georgia O’Keeffe', 'Mary Cassatt', 'Berthe Morisot', 'Tamara de Lempicka'],
        answerIndex: 1,
        explanation: 'Cassatt destacó por sus escenas íntimas de madres e hijos.'
      },
      {
        id: 'art_75',
        difficulty: 'difícil',
        question: '¿Quién compuso el ciclo de cuatro óperas épicas «El anillo del nibelungo»?',
        options: ['Johannes Brahms', 'Richard Wagner', 'Richard Strauss', 'Gustav Mahler'],
        answerIndex: 1,
        explanation: 'Su ejecución completa requiere alrededor de quince horas repartidas en cuatro noches.'
      },
      {
        id: 'art_76',
        difficulty: 'difícil',
        question: '¿Qué novela del escritor peruano Mario Vargas Llosa retrata el colegio militar Leoncio Prado?',
        options: ['Conversación en La Catedral', 'La ciudad y los perros', 'La fiesta del Chivo', 'Pantaleón y las visitadoras'],
        answerIndex: 1,
        explanation: 'Publicada en 1963, marcó el despegue del llamado «boom» latinoamericano.'
      },
      {
        id: 'art_77',
        difficulty: 'difícil',
        question: '¿Qué escultor italiano del Barroco esculpió «Apolo y Dafne» y el «Éxtasis de Santa Teresa»?',
        options: ['Benvenuto Cellini', 'Gian Lorenzo Bernini', 'Antonio Canova', 'Alessandro Algardi'],
        answerIndex: 1,
        explanation: 'Bernini dio al mármol una sensación de movimiento y ligereza extraordinarias.'
      },
      {
        id: 'art_78',
        difficulty: 'difícil',
        question: '¿A qué corriente artística pertenece la pintura de Francisco de Zurbarán, del siglo XVII?',
        options: ['Barroco', 'Manierismo', 'Rococó', 'Neoclasicismo'],
        answerIndex: 0,
        explanation: 'Zurbarán fue célebre por sus hábitos monásticos blancos y bodegones sobrios.'
      },
      {
        id: 'art_79',
        difficulty: 'difícil',
        question: '¿Qué poeta romano escribió la epopeya nacional «La Eneida» en tiempos de Augusto?',
        options: ['Ovidio', 'Virgilio', 'Horacio', 'Lucano'],
        answerIndex: 1,
        explanation: 'Narra el viaje del héroe troyano Eneas hasta Italia.'
      },
      {
        id: 'art_80',
        difficulty: 'difícil',
        question: '¿Qué arquitecto finlandés fue referente del modernismo orgánico con el jarrón Savoy y la villa Mairea?',
        options: ['Eero Saarinen', 'Alvar Aalto', 'Le Corbusier', 'Walter Gropius'],
        answerIndex: 1,
        explanation: 'Aalto integró madera laminada curva y luz natural en sus edificios.'
      },
      {
        id: 'art_81',
        difficulty: 'difícil',
        question: '¿Qué escritora británica publicó «Al faro» y «La señora Dalloway» usando el monólogo interior?',
        options: ['Agatha Christie', 'Virginia Woolf', 'Doris Lessing', 'Sylvia Plath'],
        answerIndex: 1,
        explanation: 'También fue figura clave del círculo intelectual de Bloomsbury.'
      },
      {
        id: 'art_82',
        difficulty: 'difícil',
        question: '¿Quién pintó el lienzo «La balsa de la Medusa», emblema del Romanticismo francés?',
        options: ['Eugène Delacroix', 'Théodore Géricault', 'Jacques-Louis David', 'Jean-Auguste Ingres'],
        answerIndex: 1,
        explanation: 'Retrata el trágico naufragio real de la fragata Méduse en 1816.'
      },
      {
        id: 'art_83',
        difficulty: 'difícil',
        question: '¿Qué autor portugués recibió el Nobel de Literatura en 1998 y escribió «Ensayo sobre la ceguera»?',
        options: ['Fernando Pessoa', 'José Saramago', 'António Lobo Antunes', 'Eça de Queirós'],
        answerIndex: 1,
        explanation: 'Su prosa se distingue por un uso muy personal y minimalista de la puntuación.'
      }
    ],

    science: [
      {
        id: 'sci_01',
        difficulty: 'fácil',
        question: '¿Cuál es el símbolo químico del elemento oro en la tabla periódica?',
        options: ['Ag', 'Go', 'Au', 'Fe'],
        answerIndex: 2,
        explanation: 'Procede del latín «aurum», que significa precisamente oro.'
      },
      {
        id: 'sci_02',
        difficulty: 'difícil',
        question: '¿Qué planeta del sistema solar tiene el día de rotación más largo?',
        options: ['Mercurio', 'Venus', 'Marte', 'Saturno'],
        answerIndex: 1,
        explanation: 'Un día sideral en Venus dura 243 días terrestres, más que su año (225 días).'
      },
      {
        id: 'sci_03',
        difficulty: 'fácil',
        question: '¿Cuál es la unidad básica de la herencia genética presente en los seres vivos?',
        options: ['Ribosoma', 'Gen', 'Enzima', 'Neurona'],
        answerIndex: 1,
        explanation: 'Los genes son fragmentos de ADN con instrucciones biológicas heredables.'
      },
      {
        id: 'sci_04',
        difficulty: 'media',
        question: '¿Qué gas representa aproximadamente el 78% de la atmósfera terrestre?',
        options: ['Oxígeno', 'Argón', 'Nitrógeno', 'Dióxido de carbono'],
        answerIndex: 2,
        explanation: 'El aire seco se compone sobre todo de nitrógeno (78%) y oxígeno (21%).'
      },
      {
        id: 'sci_05',
        difficulty: 'fácil',
        question: '¿Qué órgano humano produce la insulina?',
        options: ['Hígado', 'Riñón', 'Páncreas', 'Bazo'],
        answerIndex: 2,
        explanation: 'La insulina del páncreas regula la concentración de glucosa en la sangre.'
      },
      {
        id: 'sci_06',
        difficulty: 'fácil',
        question: '¿Aproximadamente cuál es la velocidad de la luz en el vacío?',
        options: ['150.000 km/s', '300.000 km/s', '450.000 km/s', '1.000.000 km/s'],
        answerIndex: 1,
        explanation: 'Su valor exacto en el Sistema Internacional es 299.792,458 km/s.'
      },
      {
        id: 'sci_07',
        difficulty: 'media',
        question: '¿Qué animal marino posee tres corazones y sangre de color azul?',
        options: ['Delfín', 'Pulpo', 'Estrella de mar', 'Medusa'],
        answerIndex: 1,
        explanation: 'La hemocianina rica en cobre da a la sangre del pulpo su tono azulado.'
      },
      {
        id: 'sci_08',
        difficulty: 'fácil',
        question: '¿Qué escala mide la magnitud sísmica o energía liberada por un terremoto?',
        options: ['Escala Beaufort', 'Escala Kelvin', 'Escala Richter / Mw', 'Escala Mohs'],
        answerIndex: 2,
        explanation: 'Cada grado entero implica multiplicar por diez la amplitud de las ondas.'
      },
      {
        id: 'sci_09',
        difficulty: 'fácil',
        question: '¿Cuál es el hueso más largo del cuerpo humano?',
        options: ['Húmero', 'Tibia', 'Fémur', 'Radio'],
        answerIndex: 2,
        explanation: 'El fémur ocupa alrededor de la cuarta parte de la estatura adulta.'
      },
      {
        id: 'sci_10',
        difficulty: 'fácil',
        question: '¿Qué proceso permite a las plantas convertir luz solar, agua y CO₂ en energía?',
        options: ['Ósmosis', 'Fotosíntesis', 'Fermentación', 'Polinización'],
        answerIndex: 1,
        explanation: 'La fotosíntesis ocurre en los cloroplastos y libera oxígeno al ambiente.'
      },
      {
        id: 'sci_11',
        difficulty: 'media',
        question: '¿Qué científico formuló las tres leyes clásicas del movimiento y la gravitación universal?',
        options: ['Galileo Galilei', 'Isaac Newton', 'Albert Einstein', 'Michael Faraday'],
        answerIndex: 1,
        explanation: 'Newton las publicó en los «Principia Mathematica» en 1687.'
      },
      {
        id: 'sci_12',
        difficulty: 'difícil',
        question: '¿Cuál es el metal más abundante en la corteza terrestre?',
        options: ['Hierro', 'Cobre', 'Aluminio', 'Titanio'],
        answerIndex: 2,
        explanation: 'El aluminio supone cerca del 8% de la masa de la corteza sólida.'
      },
      {
        id: 'sci_13',
        difficulty: 'media',
        question: '¿Qué tipo de galaxia es nuestra Vía Láctea?',
        options: ['Elíptica', 'Irregular', 'Espiral barrada', 'Lenticular'],
        answerIndex: 2,
        explanation: 'Mide más de 100.000 años luz de diámetro y posee brazos espirales.'
      },
      {
        id: 'sci_14',
        difficulty: 'media',
        question: '¿Cuál es el pH del agua pura a temperatura ambiente (25 °C)?',
        options: ['5', '7', '9', '12'],
        answerIndex: 1,
        explanation: 'Un pH de 7 indica neutralidad entre disoluciones ácidas y básicas.'
      },
      {
        id: 'sci_15',
        difficulty: 'media',
        question: '¿Qué ave es capaz de volar hacia atrás gracias a que mueve las alas en forma de ocho?',
        options: ['Martín pescador', 'Colibrí', 'Golondrina', 'Albatros'],
        answerIndex: 1,
        explanation: 'El colibrí puede agitar sus alas hasta 80 veces por segundo.'
      },
      {
        id: 'sci_16',
        difficulty: 'media',
        question: '¿Qué partícula subatómica posee carga eléctrica negativa?',
        options: ['Protón', 'Neutrón', 'Electrón', 'Quark arriba'],
        answerIndex: 2,
        explanation: 'Los electrones orbitan alrededor del núcleo y forman los enlaces químicos.'
      },
      {
        id: 'sci_17',
        difficulty: 'difícil',
        question: '¿Cómo se denomina el paso directo de una sustancia del estado sólido al gaseoso?',
        options: ['Condensación', 'Sublimación', 'Evaporación', 'Solidificación'],
        answerIndex: 1,
        explanation: 'El hielo seco (CO₂ sólido) pasa directamente a gas por sublimación.'
      },
      {
        id: 'sci_18',
        difficulty: 'difícil',
        question: '¿Qué parte del ojo humano controla la cantidad de luz que entra en él?',
        options: ['Córnea', 'Iris', 'Retina', 'Cristalino'],
        answerIndex: 1,
        explanation: 'El iris regula el tamaño de la pupila según la luz disponible.'
      },
      {
        id: 'sci_19',
        difficulty: 'difícil',
        question: '¿En torno a qué planeta orbita la luna Titán, mayor que el propio planeta Mercurio?',
        options: ['Júpiter', 'Saturno', 'Urano', 'Neptuno'],
        answerIndex: 1,
        explanation: 'Titán es la mayor luna de Saturno y posee una atmósfera densa de nitrógeno.'
      },
      {
        id: 'sci_20',
        difficulty: 'difícil',
        question: '¿Qué orgánulo celular se conoce como la central energética de la célula por producir ATP?',
        options: ['Lisosoma', 'Mitocondria', 'Aparato de Golgi', 'Centriolo'],
        answerIndex: 1,
        explanation: 'La mitocondria genera la mayor parte del ATP mediante la respiración celular.'
      },
      {
        id: 'sci_21',
        difficulty: 'fácil',
        question: '¿Cuál es el planeta más cercano al Sol en el sistema solar?',
        options: ['Venus', 'Mercurio', 'Marte', 'Tierra'],
        answerIndex: 1,
        explanation: 'Mercurio completa una órbita alrededor del Sol en apenas 88 días terrestres.'
      },
      {
        id: 'sci_22',
        difficulty: 'fácil',
        question: '¿Qué fórmula química corresponde al agua?',
        options: ['CO₂', 'H₂O', 'O₂', 'NaCl'],
        answerIndex: 1,
        explanation: 'Cada molécula está formada por dos átomos de hidrógeno y uno de oxígeno.'
      },
      {
        id: 'sci_23',
        difficulty: 'fácil',
        question: '¿Cuál es el planeta más grande del sistema solar?',
        options: ['Saturno', 'Júpiter', 'Neptuno', 'Urano'],
        answerIndex: 1,
        explanation: 'Júpiter supera en masa a todos los demás planetas juntos.'
      },
      {
        id: 'sci_24',
        difficulty: 'fácil',
        question: '¿Cuál es el satélite natural de la Tierra?',
        options: ['Fobos', 'La Luna', 'Ío', 'Europa'],
        answerIndex: 1,
        explanation: 'La Luna regula las mareas oceánicas y estabiliza la inclinación terrestre.'
      },
      {
        id: 'sci_25',
        difficulty: 'fácil',
        question: '¿Qué órgano bombea sangre a todo el cuerpo humano?',
        options: ['Pulmón', 'Corazón', 'Riñón', 'Estómago'],
        answerIndex: 1,
        explanation: 'Late aproximadamente entre 60 y 100 veces por minuto en reposo.'
      },
      {
        id: 'sci_26',
        difficulty: 'fácil',
        question: '¿Qué animal terrestre es el más rápido en distancias cortas?',
        options: ['León', 'Guepardo', 'Antílope', 'Caballo'],
        answerIndex: 1,
        explanation: 'El guepardo puede superar los 100 km/h durante unos segundos.'
      },
      {
        id: 'sci_27',
        difficulty: 'fácil',
        question: '¿Cuál es el mineral natural más duro según la escala de Mohs?',
        options: ['Cuarzo', 'Diamante', 'Topacio', 'Corindón'],
        answerIndex: 1,
        explanation: 'El diamante tiene una dureza de 10, el valor máximo de la escala.'
      },
      {
        id: 'sci_28',
        difficulty: 'fácil',
        question: '¿Qué gas necesitan los seres humanos para respirar y obtener energía celular?',
        options: ['Nitrógeno', 'Oxígeno', 'Helio', 'Metano'],
        answerIndex: 1,
        explanation: 'El oxígeno se transporta por la sangre unido a la hemoglobina.'
      },
      {
        id: 'sci_29',
        difficulty: 'fácil',
        question: '¿A qué temperatura hierve el agua pura al nivel del mar en grados Celsius?',
        options: ['80 °C', '100 °C', '120 °C', '90 °C'],
        answerIndex: 1,
        explanation: 'A menor presión atmosférica, como en alta montaña, hierve a menos temperatura.'
      },
      {
        id: 'sci_30',
        difficulty: 'fácil',
        question: '¿Qué tipo de animal es la ballena azul?',
        options: ['Pez', 'Mamífero', 'Anfibio', 'Reptil'],
        answerIndex: 1,
        explanation: 'Respira aire por pulmones y es el animal más grande que ha existido en la Tierra.'
      },
      {
        id: 'sci_31',
        difficulty: 'fácil',
        question: '¿Qué planeta es célebre por su llamativo sistema de anillos visibles?',
        options: ['Marte', 'Saturno', 'Venus', 'Mercurio'],
        answerIndex: 1,
        explanation: 'Sus anillos están formados principalmente por millones de fragmentos de hielo.'
      },
      {
        id: 'sci_32',
        difficulty: 'fácil',
        question: '¿Qué instrumento óptico permite observar microorganismos y células?',
        options: ['Telescopio', 'Microscopio', 'Periscopio', 'Barómetro'],
        answerIndex: 1,
        explanation: 'Los microscopios ópticos fueron perfeccionados en el siglo XVII.'
      },
      {
        id: 'sci_33',
        difficulty: 'fácil',
        question: '¿Qué vitamina sintetiza la piel humana al exponerse moderadamente a la luz solar?',
        options: ['Vitamina A', 'Vitamina D', 'Vitamina C', 'Vitamina K'],
        answerIndex: 1,
        explanation: 'La vitamina D es esencial para absorber calcio y fortalecer los huesos.'
      },
      {
        id: 'sci_34',
        difficulty: 'fácil',
        question: '¿Qué símbolo químico representa al hierro en la tabla periódica?',
        options: ['Hi', 'Fe', 'Ir', 'Hr'],
        answerIndex: 1,
        explanation: 'Proviene del latín «ferrum», raíz también de palabras como «ferrocarril».'
      },
      {
        id: 'sci_35',
        difficulty: 'fácil',
        question: '¿Qué fuerza nos mantiene adheridos a la superficie de la Tierra?',
        options: ['Magnetismo', 'Gravedad', 'Fricción', 'Inercia'],
        answerIndex: 1,
        explanation: 'Toda masa atrae a las demás; cuanto mayor es la masa, mayor es la atracción.'
      },
      {
        id: 'sci_36',
        difficulty: 'fácil',
        question: '¿Cuántos cromosomas tiene normalmente una célula somática humana?',
        options: ['23', '46', '32', '64'],
        answerIndex: 1,
        explanation: 'Se organizan en 23 pares, la mitad heredada de cada progenitor.'
      },
      {
        id: 'sci_37',
        difficulty: 'fácil',
        question: '¿Cuál es el único metal que permanece líquido a temperatura ambiente (25 °C)?',
        options: ['Galio', 'Mercurio', 'Sodio', 'Plomo'],
        answerIndex: 1,
        explanation: 'Su punto de fusión es de aproximadamente −38,8 °C.'
      },
      {
        id: 'sci_38',
        difficulty: 'fácil',
        question: '¿Qué capa atmosférica nos protege de gran parte de la radiación ultravioleta del Sol?',
        options: ['Capa de argón', 'Capa de ozono', 'Capa de metano', 'Exosfera'],
        answerIndex: 1,
        explanation: 'El ozono (O₃) se concentra principalmente en la estratosfera.'
      },
      {
        id: 'sci_39',
        difficulty: 'fácil',
        question: '¿Qué estrella se encuentra en el centro de nuestro sistema solar?',
        options: ['Sirio', 'El Sol', 'Polaris', 'Vega'],
        answerIndex: 1,
        explanation: 'Es una estrella enana amarilla compuesta sobre todo de hidrógeno y helio.'
      },
      {
        id: 'sci_40',
        difficulty: 'fácil',
        question: '¿Qué sentido humano depende de la cóclea, un órgano en forma de caracol?',
        options: ['Olfato', 'Oído', 'Vista', 'Gusto'],
        answerIndex: 1,
        explanation: 'La cóclea transforma las vibraciones sonoras en impulsos nerviosos.'
      },
      {
        id: 'sci_41',
        difficulty: 'media',
        question: '¿Qué científico propuso la teoría de la evolución mediante selección natural?',
        options: ['Gregor Mendel', 'Charles Darwin', 'Louis Pasteur', 'Alexander Fleming'],
        answerIndex: 1,
        explanation: 'Publicó «El origen de las especies» en 1859.'
      },
      {
        id: 'sci_42',
        difficulty: 'media',
        question: '¿Qué médico y científico escocés descubrió la penicilina en 1928?',
        options: ['Edward Jenner', 'Alexander Fleming', 'Robert Koch', 'Jonas Salk'],
        answerIndex: 1,
        explanation: 'Observó que el moho Penicillium inhibía el crecimiento de bacterias.'
      },
      {
        id: 'sci_43',
        difficulty: 'media',
        question: '¿Qué elemento químico tiene el número atómico 6 y es la base de toda la vida orgánica?',
        options: ['Oxígeno', 'Carbono', 'Silicio', 'Fósforo'],
        answerIndex: 1,
        explanation: 'El carbono puede formar cuatro enlaces covalentes estables.'
      },
      {
        id: 'sci_44',
        difficulty: 'media',
        question: '¿Qué hueso del cuerpo humano protege directamente al encéfalo?',
        options: ['Esternón', 'Cráneo', 'Omóplato', 'Pelvis'],
        answerIndex: 1,
        explanation: 'Está formado por varios huesos planos unidos mediante suturas.'
      },
      {
        id: 'sci_45',
        difficulty: 'media',
        question: '¿Qué científico desarrolló la teoría de la relatividad especial en 1905?',
        options: ['Niels Bohr', 'Albert Einstein', 'Max Planck', 'Enrico Fermi'],
        answerIndex: 1,
        explanation: 'De ella deriva la famosa ecuación E = mc².'
      },
      {
        id: 'sci_46',
        difficulty: 'media',
        question: '¿Cómo se llama el grupo sanguíneo considerado «donante universal» de glóbulos rojos?',
        options: ['AB+', 'O−', 'A+', 'B−'],
        answerIndex: 1,
        explanation: 'No posee antígenos A, B ni factor Rh en la superficie de sus eritrocitos.'
      },
      {
        id: 'sci_47',
        difficulty: 'media',
        question: '¿Qué aparato meteorológico sirve para medir la presión atmosférica?',
        options: ['Anemómetro', 'Barómetro', 'Higrómetro', 'Pluviómetro'],
        answerIndex: 1,
        explanation: 'Fue inventado por Evangelista Torricelli en 1643.'
      },
      {
        id: 'sci_48',
        difficulty: 'media',
        question: '¿Qué tipo de roca se forma al enfriarse y solidificarse el magma volcánico?',
        options: ['Sedimentaria', 'Ígnea', 'Metamórfica', 'Orgánica'],
        answerIndex: 1,
        explanation: 'El granito y el basalto son ejemplos comunes de rocas ígneas.'
      },
      {
        id: 'sci_49',
        difficulty: 'media',
        question: '¿Qué científico es conocido como el padre de la genética moderna por sus experimentos con guisantes?',
        options: ['Thomas Hunt Morgan', 'Gregor Mendel', 'Francis Crick', 'James Watson'],
        answerIndex: 1,
        explanation: 'Formuló las leyes de la herencia en el monasterio de Brno.'
      },
      {
        id: 'sci_50',
        difficulty: 'media',
        question: '¿Qué gas de efecto invernadero es el principal producto de la combustión de combustibles fósiles?',
        options: ['Ozono', 'Dióxido de carbono (CO₂)', 'Argón', 'Neón'],
        answerIndex: 1,
        explanation: 'El aumento del CO₂ atmosférico intensifica el calentamiento global.'
      },
      {
        id: 'sci_51',
        difficulty: 'media',
        question: '¿Qué nombre recibe el cambio de estado de gas directamente a líquido?',
        options: ['Fusión', 'Condensación', 'Solidificación', 'Ionización'],
        answerIndex: 1,
        explanation: 'Es el proceso que forma las nubes y el rocío matinal.'
      },
      {
        id: 'sci_52',
        difficulty: 'media',
        question: '¿Cuántos dientes permanentes suele tener un ser humano adulto completo (incluyendo las muelas del juicio)?',
        options: ['28', '32', '24', '36'],
        answerIndex: 1,
        explanation: 'Se distribuyen en 16 piezas en cada maxilar.'
      },
      {
        id: 'sci_53',
        difficulty: 'media',
        question: '¿Qué planeta rojo alberga el volcán más alto del sistema solar, el Monte Olimpo?',
        options: ['Venus', 'Marte', 'Mercurio', 'Plutón'],
        answerIndex: 1,
        explanation: 'El Monte Olimpo alcanza cerca de 22 kilómetros de altura.'
      },
      {
        id: 'sci_54',
        difficulty: 'media',
        question: '¿Qué molécula almacena la información genética en casi todos los organismos vivos?',
        options: ['Almidón', 'ADN', 'Insulina', 'Colágeno'],
        answerIndex: 1,
        explanation: 'Su estructura en doble hélice fue descrita en 1953.'
      },
      {
        id: 'sci_55',
        difficulty: 'media',
        question: '¿En qué parte de la célula eucariota se encuentra encerrado el ADN principal?',
        options: ['Vacuola', 'Núcleo', 'Pared celular', 'Peroxisoma'],
        answerIndex: 1,
        explanation: 'El núcleo está rodeado por una doble membrana llamada envoltura nuclear.'
      },
      {
        id: 'sci_56',
        difficulty: 'media',
        question: '¿Qué químico ruso ordenó los elementos en la primera tabla periódica moderna en 1869?',
        options: ['Antoine Lavoisier', 'Dmitri Mendeléyev', 'John Dalton', 'Robert Boyle'],
        answerIndex: 1,
        explanation: 'Predijo incluso las propiedades de elementos aún no descubiertos.'
      },
      {
        id: 'sci_57',
        difficulty: 'media',
        question: '¿Cuál es el valor aproximado del número π (pi)?',
        options: ['2,7182', '3,1416', '1,6180', '4,1214'],
        answerIndex: 1,
        explanation: 'Relaciona la longitud de una circunferencia con su diámetro.'
      },
      {
        id: 'sci_58',
        difficulty: 'media',
        question: '¿Qué mamífero es capaz de volar activamente con sus alas membranosas?',
        options: ['Ardilla voladora', 'Murciélago', 'Lémur volador', 'Ornitorrinco'],
        answerIndex: 1,
        explanation: 'Muchos murciélagos emplean ecolocalización para orientarse en la oscuridad.'
      },
      {
        id: 'sci_59',
        difficulty: 'media',
        question: '¿Qué unidad del Sistema Internacional mide la resistencia eléctrica?',
        options: ['Voltio', 'Ohmio', 'Vatio', 'Amperio'],
        answerIndex: 1,
        explanation: 'Recibe su nombre en honor al físico alemán Georg Simon Ohm.'
      },
      {
        id: 'sci_60',
        difficulty: 'media',
        question: '¿Qué glándula del cuello humano regula el metabolismo mediante las hormonas T3 y T4?',
        options: ['Suprarrenal', 'Tiroides', 'Hipófisis', 'Parótida'],
        answerIndex: 1,
        explanation: 'Su forma recuerda a una mariposa situada frente a la tráquea.'
      },
      {
        id: 'sci_61',
        difficulty: 'media',
        question: '¿Qué científica dirigió el trabajo de rayos X del que salió la «Fotografía 51», clave para conocer la estructura del ADN?',
        options: ['Barbara McClintock', 'Rosalind Franklin', 'Ada Lovelace', 'Jane Goodall'],
        answerIndex: 1,
        explanation: 'Su difracción de rayos X fue decisiva para deducir la doble hélice.'
      },
      {
        id: 'sci_62',
        difficulty: 'media',
        question: '¿Qué fenómeno óptico explica que el cielo se vea azul durante un día despejado?',
        options: ['Refracción total', 'Dispersión de Rayleigh', 'Polarización inversa', 'Difracción solar'],
        answerIndex: 1,
        explanation: 'Las moléculas del aire dispersan con más eficacia la luz azul de onda corta.'
      },
      {
        id: 'sci_63',
        difficulty: 'difícil',
        question: '¿Cómo se llama la partícula descubierta en el CERN en 2012, asociada al campo que da masa a otras partículas?',
        options: ['Gluón', 'Bosón de Higgs', 'Neutrino muónico', 'Gravitón'],
        answerIndex: 1,
        explanation: 'Su confirmación valió el Nobel de Física a Peter Higgs y François Englert.'
      },
      {
        id: 'sci_64',
        difficulty: 'difícil',
        question: '¿Cuál es el cero absoluto en la escala de temperatura Celsius?',
        options: ['−196,15 °C', '−273,15 °C', '−300,00 °C', '−459,67 °C'],
        answerIndex: 1,
        explanation: 'Corresponde a 0 kelvin, límite teórico de mínima energía térmica.'
      },
      {
        id: 'sci_65',
        difficulty: 'difícil',
        question: '¿Qué enlace químico se forma al compartir pares de electrones entre dos átomos no metálicos?',
        options: ['Enlace iónico', 'Enlace covalente', 'Enlace metálico', 'Puente salino'],
        answerIndex: 1,
        explanation: 'Mantiene unidas moléculas como el agua, el metano o el oxígeno.'
      },
      {
        id: 'sci_66',
        difficulty: 'difícil',
        question: '¿Cuál es el órgano interno más grande del cuerpo humano por peso?',
        options: ['Estómago', 'Hígado', 'Bazo', 'Páncreas'],
        answerIndex: 1,
        explanation: 'Pesa alrededor de 1,5 kg y participa en cientos de funciones metabólicas.'
      },
      {
        id: 'sci_67',
        difficulty: 'difícil',
        question: '¿Qué físico británico descubrió el electrón en 1897 mediante tubos de rayos catódicos?',
        options: ['Ernest Rutherford', 'J. J. Thomson', 'James Chadwick', 'Michael Faraday'],
        answerIndex: 1,
        explanation: 'Su hallazgo demostró que el átomo no era indivisible.'
      },
      {
        id: 'sci_68',
        difficulty: 'difícil',
        question: '¿Qué gas noble se emplea habitualmente en los globos meteorológicos por ser más ligero que el aire e inerte?',
        options: ['Neón', 'Helio', 'Kriptón', 'Xenón'],
        answerIndex: 1,
        explanation: 'El helio no es inflamable, a diferencia del hidrógeno.'
      },
      {
        id: 'sci_69',
        difficulty: 'difícil',
        question: '¿Qué unidad de medida equivale a la distancia media entre la Tierra y el Sol?',
        options: ['Año luz', 'Unidad astronómica (UA)', 'Pársec', 'Milla náutica'],
        answerIndex: 1,
        explanation: 'Corresponde a aproximadamente 149,6 millones de kilómetros.'
      },
      {
        id: 'sci_70',
        difficulty: 'difícil',
        question: '¿Cuál es la proteína estructural más abundante en el cuerpo de los mamíferos?',
        options: ['Actina', 'Colágeno', 'Queratina', 'Miosina'],
        answerIndex: 1,
        explanation: 'Aporta resistencia y flexibilidad a piel, tendones, cartílagos y huesos.'
      },
      {
        id: 'sci_71',
        difficulty: 'difícil',
        question: '¿Qué científica matemática del siglo XIX escribió el primer algoritmo pensado para ejecutarse en una máquina?',
        options: ['Emmy Noether', 'Ada Lovelace', 'Hypatia', 'Sophie Germain'],
        answerIndex: 1,
        explanation: 'Trabajó junto a Charles Babbage en el análisis de la Máquina Analítica.'
      },
      {
        id: 'sci_72',
        difficulty: 'difícil',
        question: '¿Qué capa de la Tierra se encuentra justo debajo de la corteza y compone la mayor parte de su volumen?',
        options: ['Núcleo externo', 'Manto', 'Núcleo interno', 'Atmósfera'],
        answerIndex: 1,
        explanation: 'El manto terrestre representa alrededor del 84% del volumen del planeta.'
      },
      {
        id: 'sci_73',
        difficulty: 'difícil',
        question: '¿Qué tipo de célula sanguínea carece de núcleo en los mamíferos adultos para transportar más hemoglobina?',
        options: ['Linfocito', 'Glóbulo rojo (eritrocito)', 'Neutrófilo', 'Macrófago'],
        answerIndex: 1,
        explanation: 'Su forma bicóncava facilita también el paso por los capilares más finos.'
      },
      {
        id: 'sci_74',
        difficulty: 'difícil',
        question: '¿Qué principio establece que es imposible conocer simultáneamente y con precisión arbitraria la posición y el momento de una partícula?',
        options: ['Principio de Arquímedes', 'Principio de incertidumbre de Heisenberg', 'Ley de Snell', 'Principio de Pascal'],
        answerIndex: 1,
        explanation: 'Es un pilar fundamental de la mecánica cuántica desde 1927.'
      },
      {
        id: 'sci_75',
        difficulty: 'difícil',
        question: '¿Cómo se llama el proceso celular por el que se forman gametos con la mitad de cromosomas?',
        options: ['Mitosis', 'Meiosis', 'Fisión binaria', 'Endocitosis'],
        answerIndex: 1,
        explanation: 'La meiosis genera cuatro células haploides y promueve variabilidad genética.'
      },
      {
        id: 'sci_76',
        difficulty: 'difícil',
        question: '¿Qué astrónomo descubrió en 1929 que las galaxias lejanas se alejan de nosotros proporcionalmente a su distancia?',
        options: ['Johannes Kepler', 'Edwin Hubble', 'Carl Sagan', 'Tycho Brahe'],
        answerIndex: 1,
        explanation: 'Su observación respaldó la expansión del universo y el Big Bang.'
      },
      {
        id: 'sci_77',
        difficulty: 'difícil',
        question: '¿Qué compuesto orgánico simple da al vinagre su sabor ácido característico?',
        options: ['Ácido cítrico', 'Ácido acético', 'Ácido láctico', 'Ácido fórmico'],
        answerIndex: 1,
        explanation: 'El vinagre doméstico suele contener entre un 4% y un 8% de ácido acético.'
      },
      {
        id: 'sci_78',
        difficulty: 'difícil',
        question: '¿Qué orden de mamíferos pone huevos en lugar de parir crías vivas?',
        options: ['Marsupiales', 'Monotremas', 'Quirópteros', 'Cetáceos'],
        answerIndex: 1,
        explanation: 'Los únicos monotremas vivos son el ornitorrinco y los equidnas.'
      },
      {
        id: 'sci_79',
        difficulty: 'difícil',
        question: '¿Qué elemento químico posee el símbolo W y el punto de fusión más alto de los metales puros?',
        options: ['Osmio', 'Wolframio (tungsteno)', 'Platino', 'Renio'],
        answerIndex: 1,
        explanation: 'Se funde a unos 3.422 °C, por lo que se usó en filamentos de bombillas.'
      },
      {
        id: 'sci_80',
        difficulty: 'difícil',
        question: '¿Qué fenómeno astronómico ocurre cuando la Luna se interpone exactamente entre el Sol y la Tierra?',
        options: ['Eclipse lunar', 'Eclipse solar', 'Solsticio', 'Perihelio'],
        answerIndex: 1,
        explanation: 'Durante un eclipse solar total la sombra lunar oscurece el día durante minutos.'
      },
      {
        id: 'sci_81',
        difficulty: 'difícil',
        question: '¿Qué nervio craneal conecta directamente la retina del ojo con el cerebro?',
        options: ['Nervio vago', 'Nervio óptico', 'Nervio trigémino', 'Nervio facial'],
        answerIndex: 1,
        explanation: 'Es el segundo par craneal y transmite la información visual.'
      },
      {
        id: 'sci_82',
        difficulty: 'difícil',
        question: '¿Qué magnitud física mide el número de ciclos por segundo de una onda periódica?',
        options: ['Amplitud', 'Frecuencia (hercios)', 'Longitud de onda', 'Fase'],
        answerIndex: 1,
        explanation: 'Un hercio equivale exactamente a un ciclo o oscilación por segundo.'
      },
      {
        id: 'sci_83',
        difficulty: 'difícil',
        question: '¿Qué gas inerte constituye cerca del 0,93% de la atmósfera seca de la Tierra?',
        options: ['Neón', 'Argón', 'Helio', 'Radón'],
        answerIndex: 1,
        explanation: 'El argón es el tercer gas más abundante del aire tras nitrógeno y oxígeno.'
      }
    ],

    sports: [
      {
        id: 'spo_01',
        difficulty: 'fácil',
        question: '¿Cada cuántos años se celebran habitualmente los Juegos Olímpicos de verano?',
        options: ['Cada 2 años', 'Cada 3 años', 'Cada 4 años', 'Cada 5 años'],
        answerIndex: 2,
        explanation: 'Ese ciclo de cuatro años se conoce como Olimpiada.'
      },
      {
        id: 'spo_02',
        difficulty: 'fácil',
        question: '¿Cuántos jugadores de un mismo equipo están en pista a la vez en baloncesto?',
        options: ['4', '5', '6', '7'],
        answerIndex: 1,
        explanation: 'Cada equipo mantiene cinco jugadores activos en la cancha.'
      },
      {
        id: 'spo_03',
        difficulty: 'fácil',
        question: '¿En qué deporte se disputa el torneo de Wimbledon?',
        options: ['Bádminton', 'Tenis', 'Golf', 'Críquet'],
        answerIndex: 1,
        explanation: 'Creado en 1877, es el torneo de tenis sobre césped más antiguo.'
      },
      {
        id: 'spo_04',
        difficulty: 'media',
        question: '¿Cuál es la distancia oficial de una prueba de maratón?',
        options: ['40,000 km', '42,195 km', '45,500 km', '50,000 km'],
        answerIndex: 1,
        explanation: 'La distancia se fijó a partir del recorrido olímpico de Londres 1908.'
      },
      {
        id: 'spo_05',
        difficulty: 'fácil',
        question: '¿De qué color es el maillot que identifica al líder de la clasificación general en el Tour de Francia?',
        options: ['Rojo', 'Verde', 'Amarillo', 'Rosa'],
        answerIndex: 2,
        explanation: 'Se eligió el amarillo en 1919 por el papel del diario organizador L’Auto.'
      },
      {
        id: 'spo_06',
        difficulty: 'media',
        question: '¿En qué deporte se utiliza el término «birdie» cuando se completa un hoyo un golpe bajo par?',
        options: ['Tenis', 'Golf', 'Hockey sobre hierba', 'Bolos'],
        answerIndex: 1,
        explanation: 'En golf, lograr dos golpes bajo par recibe el nombre de «eagle».'
      },
      {
        id: 'spo_07',
        difficulty: 'fácil',
        question: '¿Qué país ha ganado más Copas Mundiales masculinas de fútbol hasta la fecha?',
        options: ['Alemania', 'Italia', 'Argentina', 'Brasil'],
        answerIndex: 3,
        explanation: 'Brasil suma cinco títulos mundiales: 1958, 1962, 1970, 1994 y 2002.'
      },
      {
        id: 'spo_08',
        difficulty: 'fácil',
        question: '¿Cuántas casillas componen un tablero estándar de ajedrez?',
        options: ['48', '56', '64', '81'],
        answerIndex: 2,
        explanation: 'Está formado por 8 filas y 8 columnas alternando tonos claros y oscuros.'
      },
      {
        id: 'spo_09',
        difficulty: 'media',
        question: '¿Qué nadador estadounidense posee el récord histórico de medallas de oro olímpicas?',
        options: ['Ian Thorpe', 'Mark Spitz', 'Michael Phelps', 'Ryan Lochte'],
        answerIndex: 2,
        explanation: 'Michael Phelps conquistó 28 medallas olímpicas, 23 de ellas de oro.'
      },
      {
        id: 'spo_10',
        difficulty: 'media',
        question: '¿Cuántos puntos vale un ensayo (try) en el rugby union?',
        options: ['3 puntos', '4 puntos', '5 puntos', '6 puntos'],
        answerIndex: 2,
        explanation: 'Un ensayo otorga 5 puntos y la patada de transformación suma 2 más.'
      },
      {
        id: 'spo_11',
        difficulty: 'fácil',
        question: '¿Qué piloto español ganó el Campeonato Mundial de Fórmula 1 en 2005 y 2006?',
        options: ['Carlos Sainz', 'Fernando Alonso', 'Pedro de la Rosa', 'Marc Gené'],
        answerIndex: 1,
        explanation: 'Fernando Alonso logró ambos títulos mundiales con el equipo Renault.'
      },
      {
        id: 'spo_12',
        difficulty: 'media',
        question: '¿En qué país nació el arte marcial del judo?',
        options: ['China', 'Corea del Sur', 'Japón', 'Tailandia'],
        answerIndex: 2,
        explanation: 'Jigoro Kano fundó el judo en Tokio en 1882.'
      },
      {
        id: 'spo_13',
        difficulty: 'media',
        question: '¿Qué elemento de juego se usa en el bádminton en lugar de una pelota?',
        options: ['Disco', 'Volante o pluma', 'Puck', 'Esfera de corcho'],
        answerIndex: 1,
        explanation: 'Un remate profesional de volante puede superar los 400 km/h iniciales.'
      },
      {
        id: 'spo_14',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre del trofeo que recibe el equipo campeón de la NBA?',
        options: ['Trofeo Stanley', 'Trofeo Larry O’Brien', 'Trofeo Jules Rimet', 'Trofeo Webb Ellis'],
        answerIndex: 1,
        explanation: 'Lleva el nombre de Larry O’Brien, comisionado de la NBA entre 1975 y 1984.'
      },
      {
        id: 'spo_15',
        difficulty: 'media',
        question: '¿En qué juego de mesa clásico los jugadores forman palabras cruzadas sobre un tablero de 15 × 15?',
        options: ['Risk', 'Scrabble', 'Catán', 'Cluedo'],
        answerIndex: 1,
        explanation: 'Fue ideado por el arquitecto Alfred Mosher Butts en 1938.'
      },
      {
        id: 'spo_16',
        difficulty: 'difícil',
        question: '¿Qué deporte olímpico combina esquí de fondo y tiro con rifle?',
        options: ['Combinada nórdica', 'Biatlón', 'Slalom gigante', 'Esquí de montaña'],
        answerIndex: 1,
        explanation: 'El biatlón exige alternar esfuerzo físico intenso con precisión al disparo.'
      },
      {
        id: 'spo_17',
        difficulty: 'difícil',
        question: '¿Cuántos títulos de Roland Garros conquistó Rafael Nadal en su carrera?',
        options: ['10', '12', '14', '16'],
        answerIndex: 2,
        explanation: 'Sus 14 copas en París son un récord histórico en un mismo Grand Slam.'
      },
      {
        id: 'spo_18',
        difficulty: 'difícil',
        question: '¿Cuántas bolas rojas hay al inicio en una partida profesional de snooker?',
        options: ['10', '12', '15', '21'],
        answerIndex: 2,
        explanation: 'Se colocan en triángulo junto a otras seis bolas de diferentes colores.'
      },
      {
        id: 'spo_19',
        difficulty: 'difícil',
        question: '¿Qué juego milenario de tablero de 19 × 19 líneas utiliza piedras blancas y negras para rodear territorio?',
        options: ['Shogi', 'Go', 'Othello', 'Mahjong'],
        answerIndex: 1,
        explanation: 'El Go nació en China hace más de 2.500 años y posee enorme profundidad estratégica.'
      },
      {
        id: 'spo_20',
        difficulty: 'difícil',
        question: '¿Cuántas fichas componen un juego estándar de dominó doble seis?',
        options: ['21', '24', '28', '36'],
        answerIndex: 2,
        explanation: 'Incluye todas las combinaciones sin repetir desde el doble blanco hasta el doble seis.'
      },
      {
        id: 'spo_21',
        difficulty: 'fácil',
        question: '¿Cuántos jugadores por equipo inician un partido oficial de fútbol sobre el terreno de juego?',
        options: ['9', '11', '10', '12'],
        answerIndex: 1,
        explanation: 'Incluye un portero y diez jugadores de campo por cada equipo.'
      },
      {
        id: 'spo_22',
        difficulty: 'fácil',
        question: '¿Cuántos anillos entrelazados forman la bandera olímpica?',
        options: ['4', '5', '6', '7'],
        answerIndex: 1,
        explanation: 'Sus colores representan los cinco continentes unidos por el deporte.'
      },
      {
        id: 'spo_23',
        difficulty: 'fácil',
        question: '¿Cuánto dura un partido de fútbol reglamentario sin contar tiempo añadido ni prórroga?',
        options: ['80 minutos', '90 minutos', '100 minutos', '60 minutos'],
        answerIndex: 1,
        explanation: 'Se divide en dos mitades de 45 minutos cada una.'
      },
      {
        id: 'spo_24',
        difficulty: 'fácil',
        question: '¿En qué deporte destaca el lanzamiento de un tiro libre desde una línea de 4,60 m hacia una canasta?',
        options: ['Balonmano', 'Baloncesto', 'Voleibol', 'Netball'],
        answerIndex: 1,
        explanation: 'Cada tiro libre encestado otorga un punto al equipo.'
      },
      {
        id: 'spo_25',
        difficulty: 'fácil',
        question: '¿Qué pieza del ajedrez es capaz de saltar por encima de otras piezas en forma de «L»?',
        options: ['Alfil', 'Caballo', 'Torre', 'Dama'],
        answerIndex: 1,
        explanation: 'Avanza dos casillas en una dirección y una en perpendicular.'
      },
      {
        id: 'spo_26',
        difficulty: 'fácil',
        question: '¿En qué deporte se compite en pruebas como los 100 metros lisos y el salto de longitud?',
        options: ['Gimnasia', 'Atletismo', 'Natación', 'Halterofilia'],
        answerIndex: 1,
        explanation: 'El atletismo es uno de los deportes centrales desde los Juegos de Atenas 1896.'
      },
      {
        id: 'spo_27',
        difficulty: 'fácil',
        question: '¿Cuántos bolos se colocan al final de la pista en el bowling tradicional americano?',
        options: ['8', '10', '9', '12'],
        answerIndex: 1,
        explanation: 'Derribar los diez bolos en el primer lanzamiento se llama «pleno» o strike.'
      },
      {
        id: 'spo_28',
        difficulty: 'fácil',
        question: '¿Qué selección ganó la Copa Mundial masculina de fútbol celebrada en Sudáfrica en 2010?',
        options: ['Países Bajos', 'España', 'Alemania', 'Argentina'],
        answerIndex: 1,
        explanation: 'España venció 1–0 con gol de Andrés Iniesta en la prórroga.'
      },
      {
        id: 'spo_29',
        difficulty: 'fácil',
        question: '¿Qué deporte de raqueta se juega sobre una mesa pequeña dividida por una red baja?',
        options: ['Squash', 'Tenis de mesa (ping-pong)', 'Pádel', 'Frontón'],
        answerIndex: 1,
        explanation: 'Es deporte olímpico desde los Juegos de Seúl 1988.'
      },
      {
        id: 'spo_30',
        difficulty: 'fácil',
        question: '¿Qué color de tarjeta significa expulsión inmediata de un jugador en fútbol?',
        options: ['Amarilla', 'Roja', 'Azul', 'Verde'],
        answerIndex: 1,
        explanation: 'Dos tarjetas amarillas en un mismo partido también equivalen a expulsión.'
      },
      {
        id: 'spo_31',
        difficulty: 'fácil',
        question: '¿Cómo se llama el estadio icónico del FC Barcelona?',
        options: ['Mestalla', 'Camp Nou', 'San Mamés', 'La Cartuja'],
        answerIndex: 1,
        explanation: 'Fue inaugurado originalmente en septiembre de 1957.'
      },
      {
        id: 'spo_32',
        difficulty: 'fácil',
        question: '¿Qué país inventó y popularizó el deporte moderno del fútbol?',
        options: ['Italia', 'Inglaterra', 'Francia', 'Brasil'],
        answerIndex: 1,
        explanation: 'La Football Association redactó sus primeras reglas unificadas en 1863.'
      },
      {
        id: 'spo_33',
        difficulty: 'fácil',
        question: '¿En qué deporte se utiliza una tabla con ruedas para realizar trucos como el «ollie»?',
        options: ['Surf', 'Skateboarding', 'Snowboard', 'BMX'],
        answerIndex: 1,
        explanation: 'El skateboarding debutó en los Juegos Olímpicos en Tokio 2020.'
      },
      {
        id: 'spo_34',
        difficulty: 'fácil',
        question: '¿Cuál es el objetivo principal del pasatiempo japonés «sudoku»?',
        options: ['Rellenar una cuadrícula con cifras sin repetirlas', 'Formar palabras cruzadas a partir de definiciones', 'Unir puntos numerados hasta formar un dibujo', 'Localizar minas ocultas en un tablero'],
        answerIndex: 0,
        explanation: 'Ningún número puede repetirse por fila, columna ni subcuadrícula 3×3.'
      },
      {
        id: 'spo_35',
        difficulty: 'fácil',
        question: '¿Qué futbolista argentino ganó su primer Mundial en Catar 2022 y suma ocho Balones de Oro?',
        options: ['Diego Maradona', 'Lionel Messi', 'Ángel Di María', 'Gabriel Batistuta'],
        answerIndex: 1,
        explanation: 'Messi anotó dos goles en la final contra Francia.'
      },
      {
        id: 'spo_36',
        difficulty: 'fácil',
        question: '¿Cómo se denomina una tirada perfecta de seis puntos en cada uno de los dos dados estándar?',
        options: ['Par de ases', 'Doble seis', 'Escalera', 'Trío'],
        answerIndex: 1,
        explanation: 'Es la puntuación más alta posible lanzando dos dados de seis caras.'
      },
      {
        id: 'spo_37',
        difficulty: 'fácil',
        question: '¿Cuántas cartas tiene una baraja española tradicional sin comodines?',
        options: ['36', '40 o 48', '52', '60'],
        answerIndex: 1,
        explanation: 'Los juegos clásicos suelen usar 40 cartas (sin 8 y 9) o 48 cartas.'
      },
      {
        id: 'spo_38',
        difficulty: 'fácil',
        question: '¿Qué deporte consiste en golpear una pelota por parejas dentro de una pista cerrada con paredes de cristal?',
        options: ['Tenis', 'Pádel', 'Críquet', 'Polo'],
        answerIndex: 1,
        explanation: 'El pádel nació en Acapulco (México) en 1969.'
      },
      {
        id: 'spo_39',
        difficulty: 'fácil',
        question: '¿En qué país se celebra tradicionalmente el torneo de golf más antiguo del mundo, The Open?',
        options: ['Estados Unidos', 'Reino Unido', 'Canadá', 'Irlanda'],
        answerIndex: 1,
        explanation: 'The Open Championship (British Open) se disputa en campos escoceses e ingleses desde 1860.'
      },
      {
        id: 'spo_40',
        difficulty: 'fácil',
        question: '¿Qué rompecabezas mecánico de colores inventó un arquitecto húngaro en 1974?',
        options: ['Cubo de Rubik', 'Tangram', 'Cubo Soma', 'Torres de Hanói'],
        answerIndex: 0,
        explanation: 'Ernő Rubik lo creó para sus clases; el modelo 3×3×3 tiene más de 43 trillones de combinaciones.'
      },
      {
        id: 'spo_41',
        difficulty: 'media',
        question: '¿Qué velocista jamaicano mantiene los récords mundiales de 100 m y 200 m lisos?',
        options: ['Yohan Blake', 'Usain Bolt', 'Asafa Powell', 'Carl Lewis'],
        answerIndex: 1,
        explanation: 'Corrió los 100 m en 9,58 s y los 200 m en 19,19 s en Berlín 2009.'
      },
      {
        id: 'spo_42',
        difficulty: 'media',
        question: '¿En qué ciudad se celebraron los Juegos Olímpicos de verano de 1992?',
        options: ['Sevilla', 'Barcelona', 'Madrid', 'Atenas'],
        answerIndex: 1,
        explanation: 'Barcelona 92 fue recordada por su transformación urbana y el Dream Team.'
      },
      {
        id: 'spo_43',
        difficulty: 'media',
        question: '¿Cuántos puntos vale un lanzamiento anotado desde detrás de la línea exterior en baloncesto?',
        options: ['2 puntos', '3 puntos', '4 puntos', '1 punto'],
        answerIndex: 1,
        explanation: 'La FIBA introdujo la línea de triple en 1984.'
      },
      {
        id: 'spo_44',
        difficulty: 'media',
        question: '¿Qué juego de mesa estratégico ambientado en una isla de recursos fue creado por Klaus Teuber en 1995?',
        options: ['Carcassonne', 'Catán', 'Aventureros al Tren', 'Pandemic'],
        answerIndex: 1,
        explanation: 'En Catán se comercia con madera, ladrillo, oveja, trigo y mineral.'
      },
      {
        id: 'spo_45',
        difficulty: 'media',
        question: '¿Qué cuatro torneos componen el Grand Slam de tenis profesional?',
        options: ['Roma, Madrid, París, Londres', 'Australia, Roland Garros, Wimbledon, US Open', 'Doha, Miami, París, Pekín', 'Tokio, Londres, París, Nueva York'],
        answerIndex: 1,
        explanation: 'Se disputan sobre superficie dura, tierra batida y hierba respectivamente.'
      },
      {
        id: 'spo_46',
        difficulty: 'media',
        question: '¿Cuántos jugadores de un mismo equipo están simultáneamente sobre la cancha en voleibol pista?',
        options: ['5', '6', '7', '4'],
        answerIndex: 1,
        explanation: 'Incluye rotaciones reglamentarias tras cada recuperación de saque.'
      },
      {
        id: 'spo_47',
        difficulty: 'media',
        question: '¿Qué piloto brasileño ganó tres Mundiales de Fórmula 1 y destacó bajo la lluvia en Mónaco y Donington?',
        options: ['Nelson Piquet', 'Ayrton Senna', 'Emerson Fittipaldi', 'Rubens Barrichello'],
        answerIndex: 1,
        explanation: 'Senna conquistó los títulos de 1988, 1990 y 1991 con McLaren.'
      },
      {
        id: 'spo_48',
        difficulty: 'media',
        question: '¿En qué deporte olímpico sobre hielo los equipos deslizan piedras de granito mientras barren la superficie?',
        options: ['Skeleton', 'Curling', 'Bobsleigh', 'Luge'],
        answerIndex: 1,
        explanation: 'Barrer el hielo reduce la fricción y altera la trayectoria de la piedra.'
      },
      {
        id: 'spo_49',
        difficulty: 'media',
        question: '¿Qué club de fútbol español posee el mayor número de Copas de Europa / Champions League?',
        options: ['Atlético de Madrid', 'Real Madrid', 'FC Barcelona', 'Sevilla FC'],
        answerIndex: 1,
        explanation: 'Supera con holgura a todos los demás clubes europeos en títulos continentales.'
      },
      {
        id: 'spo_50',
        difficulty: 'media',
        question: '¿En qué deporte olímpico se disputa la prueba del «ocho con timonel»?',
        options: ['Remo', 'Vela', 'Piragüismo', 'Waterpolo'],
        answerIndex: 0,
        explanation: 'Los remeros compiten mirando hacia atrás respecto al avance del bote.'
      },
      {
        id: 'spo_51',
        difficulty: 'media',
        question: '¿Cómo se llama el máximo partido anual de la liga profesional de fútbol americano (NFL)?',
        options: ['World Series', 'Super Bowl', 'Stanley Cup', 'Final Four'],
        answerIndex: 1,
        explanation: 'Se juega cada febrero y es uno de los eventos más vistos del planeta.'
      },
      {
        id: 'spo_52',
        difficulty: 'media',
        question: '¿Cuántas cartas estándar tiene una baraja francesa o inglesa sin comodines?',
        options: ['48', '52', '56', '40'],
        answerIndex: 1,
        explanation: 'Se compone de cuatro palos (picas, corazones, diamantes y tréboles) de 13 cartas.'
      },
      {
        id: 'spo_53',
        difficulty: 'media',
        question: '¿En qué prueba masculina de velocidad en recta hay que superar diez obstáculos?',
        options: ['400 metros vallas', '3.000 metros obstáculos', 'Decatlón', '110 metros vallas'],
        answerIndex: 3,
        explanation: 'En categoría femenina la distancia equivalente son los 100 metros vallas.'
      },
      {
        id: 'spo_54',
        difficulty: 'media',
        question: '¿Qué gimnasta estadounidense es la más laureada en campeonatos mundiales de gimnasia artística?',
        options: ['Nadia Comăneci', 'Simone Biles', 'Olga Korbut', 'Gabby Douglas'],
        answerIndex: 1,
        explanation: 'Varios ejercicios acrobáticos llevan oficialmente su nombre en el código de puntuación.'
      },
      {
        id: 'spo_55',
        difficulty: 'media',
        question: '¿Qué arte marcial coreano se caracteriza por sus patadas altas y es deporte olímpico desde Sídney 2000?',
        options: ['Karate', 'Taekwondo', 'Muay thai', 'Aikido'],
        answerIndex: 1,
        explanation: 'Su nombre significa «el camino del pie y del puño».'
      },
      {
        id: 'spo_56',
        difficulty: 'media',
        question: '¿Qué juego de mesa de deducción enfrenta a los jugadores para averiguar quién cometió un asesinato, con qué arma y en qué habitación?',
        options: ['Monopoly', 'Risk', 'Cluedo', 'Pictionary'],
        answerIndex: 2,
        explanation: 'Fue ideado por Anthony Pratt en Inglaterra durante la Segunda Guerra Mundial.'
      },
      {
        id: 'spo_57',
        difficulty: 'media',
        question: '¿Qué ciclista español conquistó cinco Tours de Francia consecutivos entre 1991 y 1995?',
        options: ['Alberto Contador', 'Miguel Induráin', 'Pedro Delgado', 'Alejandro Valverde'],
        answerIndex: 1,
        explanation: 'Induráin ganó también dos Giros de Italia y un oro olímpico contrarreloj.'
      },
      {
        id: 'spo_58',
        difficulty: 'media',
        question: '¿En qué deporte se disputan los títulos del «Seis Naciones» europeo?',
        options: ['Fútbol sala', 'Rugby union', 'Hockey hielo', 'Críquet'],
        answerIndex: 1,
        explanation: 'Reúne a Inglaterra, Escocia, Gales, Irlanda, Francia e Italia.'
      },
      {
        id: 'spo_59',
        difficulty: 'media',
        question: '¿Cuántos puntos otorga un «jaque mate» en una partida de ajedrez estándar de torneo?',
        options: ['2 puntos', '1 punto', '0,5 puntos', '3 puntos'],
        answerIndex: 1,
        explanation: 'La victoria otorga 1 punto, las tablas 0,5 y la derrota 0 puntos.'
      },
      {
        id: 'spo_60',
        difficulty: 'media',
        question: '¿En qué ciudad se disputa anualmente el famoso Gran Premio urbano de Fórmula 1 junto al puerto?',
        options: ['Spa', 'Mónaco', 'Monza', 'Silverstone'],
        answerIndex: 1,
        explanation: 'Sus calles estrechas y curvas como Loews exigen máxima precisión.'
      },
      {
        id: 'spo_61',
        difficulty: 'media',
        question: '¿Qué deporte de invierno se disputa deslizando a un equipo en un trineo aerodinámico sobre pista helada?',
        options: ['Biatlón', 'Bobsleigh', 'Curling', 'Patinaje artístico'],
        answerIndex: 1,
        explanation: 'Puede disputarse en modalidades de dos o cuatro tripulantes.'
      },
      {
        id: 'spo_62',
        difficulty: 'media',
        question: '¿Qué antiguo pasatiempo chino consiste en formar figuras usando siete piezas geométricas planas (tans)?',
        options: ['Mahjong', 'Tangram', 'Origami', 'Shogi'],
        answerIndex: 1,
        explanation: 'Incluye cinco triángulos, un cuadrado y un romboide.'
      },
      {
        id: 'spo_63',
        difficulty: 'difícil',
        question: '¿Cuántos metros mide de largo una piscina olímpica reglamentaria?',
        options: ['25 metros', '50 metros', '75 metros', '100 metros'],
        answerIndex: 1,
        explanation: 'Tiene al menos diez calles, aunque suelen competir ocho nadadores en las centrales.'
      },
      {
        id: 'spo_64',
        difficulty: 'difícil',
        question: '¿Qué gimnasta rumana logró el primer «10 perfecto» en la historia olímpica en Montreal 1976?',
        options: ['Svetlana Jórkina', 'Nadia Comăneci', 'Lilia Podkopayeva', 'Shannon Miller'],
        answerIndex: 1,
        explanation: 'El marcador electrónico tuvo que mostrar 1.00 porque no admitía el 10.00.'
      },
      {
        id: 'spo_65',
        difficulty: 'difícil',
        question: '¿Qué término de tenis designa el marcador 40–40?',
        options: ['Tie-break', 'Deuce (iguales)', 'Let', 'Break point'],
        answerIndex: 1,
        explanation: 'Tras iguales, es necesario ganar dos puntos consecutivos para llevarse el juego.'
      },
      {
        id: 'spo_66',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre de la modalidad tradicional japonesa de papiroflexia sin cortes ni pegamento?',
        options: ['Ikebana', 'Origami', 'Bonsái', 'Kintsugi'],
        answerIndex: 1,
        explanation: 'La grulla de papel es la figura más simbólica del origami clásico.'
      },
      {
        id: 'spo_67',
        difficulty: 'difícil',
        question: '¿En qué año se disputó la primera Copa Mundial masculina de fútbol de la FIFA en Uruguay?',
        options: ['1924', '1930', '1934', '1938'],
        answerIndex: 1,
        explanation: 'La anfitriona Uruguay venció a Argentina en la final de Montevideo (4–2).'
      },
      {
        id: 'spo_68',
        difficulty: 'difícil',
        question: '¿Qué jugada especial del ajedrez mueve simultáneamente el rey y una torre en el mismo turno?',
        options: ['Captura al paso', 'Enroque', 'Coronación', 'Ahogado'],
        answerIndex: 1,
        explanation: 'Solo puede hacerse si ni el rey ni esa torre se han movido antes.'
      },
      {
        id: 'spo_69',
        difficulty: 'difícil',
        question: '¿Qué nadadora española conquistó cuatro medallas olímpicas, incluido el oro en 200 m mariposa en Río 2016?',
        options: ['Ona Carbonell', 'Mireia Belmonte', 'David Meca', 'Jessica Vall'],
        answerIndex: 1,
        explanation: 'Mireia Belmonte fue la primera nadadora española en lograr un oro olímpico.'
      },
      {
        id: 'spo_70',
        difficulty: 'difícil',
        question: '¿Qué trofeo se entrega al equipo ganador de la NHL (liga norteamericana de hockey sobre hielo)?',
        options: ['Copa Davis', 'Copa Stanley', 'Copa América', 'Copa Ryder'],
        answerIndex: 1,
        explanation: 'Data de 1893 y es el trofeo profesional más antiguo de Norteamérica.'
      },
      {
        id: 'spo_71',
        difficulty: 'difícil',
        question: '¿En qué país nació la modalidad moderna del golf en el siglo XV?',
        options: ['Irlanda', 'Escocia', 'Inglaterra', 'Países Bajos'],
        answerIndex: 1,
        explanation: 'St Andrews es considerada mundialmente la cuna del golf.'
      },
      {
        id: 'spo_72',
        difficulty: 'difícil',
        question: '¿Qué disciplina olímpica ecuestre combina doma clásica, campo a través (cross-country) y salto de obstáculos?',
        options: ['Polo', 'Concurso completo (eventing)', 'Volteo', 'Enganches'],
        answerIndex: 1,
        explanation: 'Se disputa a lo largo de varias jornadas con el mismo binomio jinete-caballo.'
      },
      {
        id: 'spo_73',
        difficulty: 'difícil',
        question: '¿Qué palabra inglesa define en béisbol el batazo que permite recorrer todas las bases y anotar carrera?',
        options: ['Inning', 'Home run (jonrón)', 'Strikeout', 'Bunt'],
        answerIndex: 1,
        explanation: 'Si además las tres bases están ocupadas, se denomina «grand slam».'
      },
      {
        id: 'spo_74',
        difficulty: 'difícil',
        question: '¿Cuántos puntos otorga en el juego de dardos profesional acertar en el triple 20?',
        options: ['40 puntos', '60 puntos', '50 puntos', '80 puntos'],
        answerIndex: 1,
        explanation: 'Tres triples 20 consecutivos en un turno suman el máximo de 180 puntos.'
      },
      {
        id: 'spo_75',
        difficulty: 'difícil',
        question: '¿Qué prueba combinada de atletismo masculina consta de diez disciplinas disputadas en dos días?',
        options: ['Heptatlón', 'Decatlón', 'Triatlón', 'Pentatlón'],
        answerIndex: 1,
        explanation: 'Incluye velocidad, lanzamientos, saltos y los 1.500 metros finales.'
      },
      {
        id: 'spo_76',
        difficulty: 'difícil',
        question: '¿Qué selección nacional es la más laureada en la historia del Clásico Mundial de Béisbol?',
        options: ['Italia', 'Japón', 'Bélgica', 'Dinamarca'],
        answerIndex: 1,
        explanation: 'Japón conquistó el título en 2006, 2009 y 2023.'
      },
      {
        id: 'spo_77',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre del torneo bienal de golf que enfrenta a Europa contra Estados Unidos?',
        options: ['Copa Davis', 'Ryder Cup', 'Copa América', 'Presidents Cup'],
        answerIndex: 1,
        explanation: 'Fue fundada en 1927 y alterna sedes entre ambos lados del Atlántico.'
      },
      {
        id: 'spo_78',
        difficulty: 'difícil',
        question: '¿Qué atleta estadounidense conquistó cuatro medallas de oro en los Juegos Olímpicos de Berlín 1936?',
        options: ['Bob Beamon', 'Jesse Owens', 'Carl Lewis', 'Michael Johnson'],
        answerIndex: 1,
        explanation: 'Venció en 100 m, 200 m, salto de longitud y relevo 4×100 m.'
      },
      {
        id: 'spo_79',
        difficulty: 'difícil',
        question: '¿Cuántas bolas de color numeradas (lisas y rayadas) hay además de la blanca y la negra en el billar bola 8?',
        options: ['12', '14', '15', '16'],
        answerIndex: 1,
        explanation: 'Siete bolas lisas (1–7) y siete rayadas (9–15), más la 8 negra y la bola blanca.'
      },
      {
        id: 'spo_80',
        difficulty: 'difícil',
        question: '¿Qué juego tradicional de cartas español consiste en sumar envites, grande, chica, pares y juego en parejas?',
        options: ['Chinchón', 'Mus', 'Tute', 'Brisca'],
        answerIndex: 1,
        explanation: 'En el mus es tradicional comunicarse con el compañero mediante señas reglamentarias.'
      },
      {
        id: 'spo_81',
        difficulty: 'difícil',
        question: '¿Qué esgrima emplea un arma ligera donde solo vale tocar el tronco del rival con la punta?',
        options: ['Sable', 'Florete', 'Espada', 'Kendo'],
        answerIndex: 1,
        explanation: 'El florete tiene prioridad de ataque (convención) y solo cuenta el toque de punta.'
      },
      {
        id: 'spo_82',
        difficulty: 'difícil',
        question: '¿Qué campeón del mundo de ajedrez perdió un duelo contra el ordenador Deep Blue en 1997?',
        options: ['Anatoli Kárpov', 'Bobby Fischer', 'Garri Kaspárov', 'Viswanathan Anand'],
        answerIndex: 2,
        explanation: 'Fue la primera vez que un campeón del mundo vigente perdía un duelo a ritmo de torneo contra una máquina.'
      },
      {
        id: 'spo_83',
        difficulty: 'difícil',
        question: '¿Cuál es el nombre de la famosa prueba de vela más antigua del deporte internacional (desde 1851)?',
        options: ['Volvo Ocean Race', 'Copa América (America’s Cup)', 'Vendée Globe', 'Fastnet Race'],
        answerIndex: 1,
        explanation: 'Recibe su nombre por la goleta America, ganadora de la primera regata en Inglaterra.'
      }
    ]
  };

  function shuffleArray(items, rng) {
    const arr = items.slice();
    const randomFn = typeof rng === 'function' ? rng : Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  const VALID_DIFFICULTIES = new Set(['fácil', 'media', 'difícil']);

  function normalizeCategoryId(raw) {
    const val = String(raw || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!val) return null;
    const aliases = {
      geography: 'geography',
      geografia: 'geography',
      geo: 'geography',
      entertainment: 'entertainment',
      entretenimiento: 'entertainment',
      espectaculos: 'entertainment',
      ent: 'entertainment',
      history: 'history',
      historia: 'history',
      his: 'history',
      arts: 'arts',
      art: 'arts',
      arte: 'arts',
      'arte y literatura': 'arts',
      'arte y lit.': 'arts',
      literatura: 'arts',
      science: 'science',
      ciencias: 'science',
      ciencia: 'science',
      'ciencias y naturaleza': 'science',
      sci: 'science',
      sports: 'sports',
      deportes: 'sports',
      deporte: 'sports',
      'deportes y pasatiempos': 'sports',
      'deportes y ocio': 'sports',
      spo: 'sports'
    };
    return aliases[val] || null;
  }

  function normalizeDifficulty(raw) {
    const val = String(raw || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (val === 'facil' || val === 'easy' || val === 'basico') return 'fácil';
    if (val === 'dificil' || val === 'hard' || val === 'avanzado') return 'difícil';
    return 'media';
  }

  // Preguntas cuyo subtema no se deduce bien de las palabras del enunciado
  const TOPIC_BY_ID = {};
  Object.entries({
    'Países y fronteras': 'geo_02 geo_56 geo_76',
    'Relieve y naturaleza': 'geo_14 geo_30 geo_39 geo_62 geo_77',
    'Ríos, mares y lagos': 'geo_17 geo_23',
    'Música': 'ent_36 ent_37 ent_52',
    'Videojuegos': 'ent_56',
    'Series y TV': 'ent_27 ent_58',
    'Cine y animación': 'ent_39',
    'Edad Antigua': 'his_15 his_24 his_28 his_34',
    'Edad Media y Moderna': 'his_02',
    'Historia contemporánea': 'his_03 his_09 his_18 his_25 his_27 his_42 his_47 his_53 his_71 his_72 his_78 his_79 his_81 his_83',
    'Pintura y escultura': 'art_09 art_17 art_60',
    'Música clásica': 'art_32 art_70',
    'Arquitectura': 'art_46',
    'Literatura': 'art_57',
    'Biología y salud': 'sci_10 sci_18 sci_33 sci_41 sci_42',
    'Física y astronomía': 'sci_11 sci_24 sci_35 sci_57 sci_62 sci_64 sci_71',
    'Naturaleza y Tierra': 'sci_07 sci_38 sci_47',
    'Otros deportes': 'spo_11 spo_41 spo_47 spo_51 spo_54 spo_76',
    'Juegos Olímpicos': 'spo_26'
  }).forEach(([topic, ids]) => ids.split(' ').forEach((id) => (TOPIC_BY_ID[id] = topic)));

  function inferQuestionTopic(categoryId, q) {
    if (q && typeof q.topic === 'string' && q.topic.trim()) {
      return q.topic.trim();
    }
    if (q && TOPIC_BY_ID[q.id]) return TOPIC_BY_ID[q.id];
    const text = String((q && q.question) || '').toLowerCase();
    if (categoryId === 'geography') {
      if (/capital|ciudad|sede/.test(text)) return 'Capitales y ciudades';
      if (/río|lago|mar|océano|estrecho|canal|delta|catarata/.test(text)) return 'Ríos, mares y lagos';
      if (/monte|cordillera|volcán|pico|desierto|isla|archipiélago|salar|selva|fosa/.test(text))
        return 'Relieve y naturaleza';
      return 'Países y fronteras';
    }
    if (categoryId === 'entertainment') {
      if (/banda|álbum|disco|cantante|músic|guitarra|compositor|canción|eurovisión|jazz|synth|vocalista/.test(text))
        return 'Música';
      if (/videojuego|tetris|pac-man|minecraft|zelda|donkey|sonic|miyamoto/.test(text))
        return 'Videojuegos';
      if (/serie|friends|breaking bad|stranger things|casa de papel|juego de tronos|los simpson/.test(text))
        return 'Series y TV';
      if (/musical|teatro|fringe/.test(text)) return 'Teatro y musicales';
      return 'Cine y animación';
    }
    if (categoryId === 'history') {
      if (/a\. c\.|antigu|faraón|romano|roma|griego|egipcio|babilón|pompeya|alejandr|cartago|troya|nabateo|qin|terracota|esparta|persa|cleopatra|julio césar|trajano|akenatón|constantino|hammurabi|rosetta/.test(text))
        return 'Edad Antigua';
      if (/19\d\d|20\d\d|siglo xx|mundial|berlín|soviétic|onu|maastricht|apartheid|luna|espacio|guerra civil|depresión|gandhi|mandela|king|thatcher|castro|yalta|hiroshima|titanic/.test(text))
        return 'Historia contemporánea';
      return 'Edad Media y Moderna';
    }
    if (categoryId === 'arts') {
      if (/pint|cuadro|mural|lienzo|escult|museo|fresco|pop art|cubis|surreal|impresion|grabador|autorretrat/.test(text))
        return 'Pintura y escultura';
      if (/arquitect|cúpula|gótic|catedral|basílica|torre|edificio|taj mahal|guggenheim/.test(text))
        return 'Arquitectura';
      if (/compos|sinfonía|ópera|ballet|piano|violín|suite/.test(text))
        return 'Música clásica';
      return 'Literatura';
    }
    if (categoryId === 'science') {
      if (/planeta|sol\b|luna|galaxia|estrella|órbita|eclipse|astrónom|unidad astronómica|luz|cuántic|bosón|electrón|partícula|onda|gravedad|relatividad|newton|heisenberg|hubble|resistencia eléctrica|velocidad/.test(text))
        return 'Física y astronomía';
      if (/químic|símbolo|átom|gas|ph\b|metal|ácido|fórmula|tabla periódica|enlace|agua pura|carbono|oro|hierro|helio|argón|oxígeno|nitrógeno|mercurio|wolframio/.test(text))
        return 'Química';
      if (/human|hueso|órgano|sangre|insulina|corazón|célula|adn|gen\b|cromosom|ojo|diente|glándula|nervio|vitamina|proteína|mitocondria|meiosis|cóclea|tiroides|páncreas|hígado/.test(text))
        return 'Biología y salud';
      return 'Naturaleza y Tierra';
    }
    if (categoryId === 'sports') {
      if (/ajedrez|juego de mesa|juego milenario|dominó|sudoku|cubo|rompecabezas|catán|klaus teuber|asesinato|tangram|pasatiempo|papiroflexia|origami|baraja|cartas|dardos|billar|snooker|\bdados?\b/.test(text))
        return 'Juegos y pasatiempos';
      if (/fútbol|mundial|barcelona|real madrid|messi|iniesta|fifa|estadio|tarjeta/.test(text))
        return 'Fútbol';
      if (/olímpic|atletismo|maratón|natación|piscina|gimnasta|vallas|decatlón|judo|taekwondo|esgrima|biatlón|curling|bobsleigh|remo|vela|ecuestre/.test(text))
        return 'Juegos Olímpicos';
      return 'Otros deportes';
    }
    return 'Cultura general';
  }

  function generateClue(q) {
    if (q && typeof q.hint === 'string' && q.hint.trim()) {
      return q.hint.trim();
    }
    const answer = String((q && q.options && q.options[q.answerIndex]) || '').trim();
    const topic = inferQuestionTopic(q.categoryId, q);
    if (!answer) {
      return `Subtema: ${topic}.`;
    }
    if (/^\d{4}$/.test(answer)) {
      return `Subtema: ${topic}. Ocurrió en la década de ${answer.slice(0, 3)}0.`;
    }
    const firstChar = answer.charAt(0).toUpperCase();
    const words = answer.split(/\s+/).filter(Boolean).length;
    const wordNote = words === 1 ? 'una sola palabra' : `${words} palabras`;
    return `Subtema: ${topic}. La respuesta empieza por «${firstChar}» (${wordNote}).`;
  }

  function getAvailableTopics(bank) {
    const source = bank || QUESTION_BANK;
    const topicSet = new Set();
    CATEGORIES.forEach((cat) => {
      const list = source[cat.id] || [];
      list.forEach((q) => {
        topicSet.add(inferQuestionTopic(cat.id, q));
      });
    });
    return Array.from(topicSet).sort((a, b) => a.localeCompare(b, 'es'));
  }

  let customIdCounter = 0;

  /** Categoría que contiene un subtema; si la casilla ya lo tiene, se queda en ella. */
  function findCategoryForTopic(bank, topic, preferredId) {
    const has = (id) => (bank[id] || []).some((q) => inferQuestionTopic(id, q) === topic);
    if (has(preferredId)) return preferredId;
    const found = CATEGORIES.find((c) => has(c.id));
    return found ? found.id : preferredId;
  }

  function validateCustomItem(raw, idx) {
    if (!raw || typeof raw !== 'object') {
      throw new Error(`Fila ${idx + 1}: formato no válido.`);
    }
    const categoryId = normalizeCategoryId(raw.categoryId || raw.category || raw.categoria);
    if (!categoryId) {
      throw new Error(`Fila ${idx + 1}: categoría desconocida («${raw.categoryId || raw.category || raw.categoria || ''}»).`);
    }
    const question = String(raw.question || raw.pregunta || '').trim();
    if (question.length < 5) {
      throw new Error(`Fila ${idx + 1}: el enunciado de la pregunta es demasiado corto.`);
    }
    const rawOptions = raw.options || raw.opciones;
    const rawAnswer = raw.answer !== undefined ? raw.answer : raw.respuesta;
    let options = Array.isArray(rawOptions)
      ? rawOptions.map((o) => String(o || '').trim()).filter(Boolean)
      : [raw.option1, raw.option2, raw.option3, raw.option4]
          .map((o) => String(o || '').trim())
          .filter(Boolean);
    if (options.length !== 4 || new Set(options).size !== 4) {
      throw new Error(`Fila ${idx + 1}: se necesitan 4 opciones distintas.`);
    }
    let answerIndex = -1;
    if (typeof raw.answerIndex === 'number' && Number.isInteger(raw.answerIndex)) {
      answerIndex = raw.answerIndex;
    } else if (raw.answerIndex !== undefined && raw.answerIndex !== null && String(raw.answerIndex).trim() !== '') {
      const idxNum = Number(raw.answerIndex);
      if (Number.isInteger(idxNum) && idxNum >= 0 && idxNum <= 3) {
        answerIndex = idxNum;
      }
    } else if (typeof raw.correct === 'string' && raw.correct.trim()) {
      const match = options.findIndex(
        (o) => o.toLowerCase() === raw.correct.trim().toLowerCase()
      );
      answerIndex = match;
    } else if (rawAnswer !== undefined && rawAnswer !== null && String(rawAnswer).trim() !== '') {
      const num = Number(rawAnswer);
      if (Number.isInteger(num) && num >= 1 && num <= 4) {
        answerIndex = num - 1;
      } else if (num === 0) {
        answerIndex = 0;
      } else {
        answerIndex = options.findIndex(
          (o) => o.toLowerCase() === String(rawAnswer).trim().toLowerCase()
        );
      }
    }
    if (answerIndex < 0 || answerIndex > 3) {
      throw new Error(`Fila ${idx + 1}: índice o texto de respuesta correcta inválido.`);
    }
    const difficulty = VALID_DIFFICULTIES.has(raw.difficulty)
      ? raw.difficulty
      : normalizeDifficulty(raw.difficulty || raw.dificultad);
    const explanation =
      String(raw.explanation || raw.explicacion || '').trim() ||
      `Respuesta correcta: ${options[answerIndex]}.`;
    const topic = String(raw.topic || raw.subtema || '').trim() || inferQuestionTopic(categoryId, { question });
    const hint = String(raw.hint || raw.pista || '').trim();
    // Siempre propio: un id del archivo podría coincidir con otra pregunta
    customIdCounter += 1;
    const id = `custom_${categoryId}_${Date.now()}_${idx}_${customIdCounter}`;

    return {
      id,
      categoryId,
      difficulty,
      topic,
      hint,
      question,
      options,
      answerIndex,
      explanation,
      isCustom: true
    };
  }

  function parseCustomQuestionsJson(text) {
    let parsed;
    try {
      parsed = JSON.parse(String(text || '').replace(/^\ufeff/, ''));
    } catch {
      throw new Error('El archivo JSON no tiene una sintaxis válida.');
    }
    const items = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.questions)
        ? parsed.questions
        : [];
    if (items.length === 0) {
      throw new Error('No se encontraron preguntas en el archivo JSON.');
    }
    return items.map((item, idx) => validateCustomItem(item, idx));
  }

  /** Lee un CSV completo; admite comillas, separadores y saltos de línea dentro de una celda. */
  function parseCsvRows(text, delimiter) {
    const rows = [];
    let row = [];
    let current = '';
    let inQuotes = false;
    const endRow = () => {
      row.push(current.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      current = '';
    };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch !== '"') current += ch;
        else if (text[i + 1] === '"') {
          current += '"';
          i++;
        } else inQuotes = false;
      } else if (ch === '"' && !current.trim()) {
        current = '';
        inQuotes = true;
      } else if (ch === delimiter) {
        row.push(current.trim());
        current = '';
      } else if (ch === '\n') {
        endRow();
      } else {
        current += ch;
      }
    }
    endRow();
    return rows;
  }

  /** Excel suele guardar los CSV en Windows-1252; si no es UTF-8 válido, se lee así. */
  function decodeText(buffer) {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      return new TextDecoder('windows-1252').decode(buffer);
    }
  }

  function parseCustomQuestionsCsv(text) {
    const clean = String(text || '')
      .replace(/^\ufeff/, '')
      .replace(/\r\n?/g, '\n');
    const header = clean.trim().split('\n')[0];
    const delimiter = [';', ',', '\t'].reduce((best, d) =>
      header.split(d).length > header.split(best).length ? d : best
    );
    const rows = parseCsvRows(clean, delimiter);
    if (rows.length < 2) {
      throw new Error('El archivo CSV debe incluir cabecera y al menos una pregunta.');
    }
    const headers = rows[0].map((h) =>
      h
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    );
    const results = [];
    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      const row = {};
      headers.forEach((h, colIdx) => {
        row[h] = cols[colIdx] !== undefined ? cols[colIdx] : '';
      });
      const rawObj = {
        category: row.category || row.categoryid || row.categoria,
        question: row.question || row.pregunta,
        option1: row.option1 || row.opcion1,
        option2: row.option2 || row.opcion2,
        option3: row.option3 || row.opcion3,
        option4: row.option4 || row.opcion4,
        answerIndex: row.answerindex !== undefined && row.answerindex !== '' ? row.answerindex : undefined,
        answer: row.answer || row.respuesta || row.correct,
        explanation: row.explanation || row.explicacion,
        difficulty: row.difficulty || row.dificultad,
        topic: row.topic || row.subtema,
        hint: row.hint || row.pista
      };
      results.push(validateCustomItem(rawObj, i - 1));
    }
    return results;
  }

  function buildMergedBank(customQuestions, mode) {
    const customList = Array.isArray(customQuestions) ? customQuestions : [];
    const bank = {};
    CATEGORIES.forEach((cat) => {
      const base = mode === 'custom_only' ? [] : (QUESTION_BANK[cat.id] || []).slice();
      const extras = customList.filter((q) => q.categoryId === cat.id);
      bank[cat.id] = base.concat(extras);
    });
    return bank;
  }

  function createQuestionDeck(rng, initialUsedIds, customBank) {
    const sourceBank = customBank || QUESTION_BANK;
    const decks = {};
    const usedIds = {};
    CATEGORIES.forEach((cat) => {
      const list = sourceBank[cat.id] || [];
      const prior =
        initialUsedIds && Array.isArray(initialUsedIds[cat.id])
          ? new Set(initialUsedIds[cat.id])
          : new Set();
      usedIds[cat.id] = prior;
      const remainingPool = list.filter((q) => !prior.has(q.id));
      decks[cat.id] = shuffleArray(remainingPool.length > 0 ? remainingPool : list, rng);
      if (remainingPool.length === 0) {
        usedIds[cat.id] = new Set();
      }
    });

    function draw(categoryId, opts) {
      const options = opts || {};
      const preferredDifficulty = options.preferredDifficulty || null;
      const topicFilter = options.topicFilter || null;
      const bank = sourceBank[categoryId];
      if (!bank || bank.length === 0) {
        // Si el mazo personalizado dejó vacía una categoría, buscamos otra con preguntas
        const filled = CATEGORIES.filter((c) => (sourceBank[c.id] || []).length > 0);
        // La que más preguntas sin usar tenga, para repartir
        const fallbackCat = filled.sort((a, b) => decks[b.id].length - decks[a.id].length)[0];
        if (!fallbackCat) {
          throw new Error('No hay preguntas disponibles.');
        }
        return draw(fallbackCat.id, options);
      }

      if (!decks[categoryId] || decks[categoryId].length === 0) {
        decks[categoryId] = shuffleArray(bank, rng);
        usedIds[categoryId] = new Set();
      }

      if (topicFilter) {
        const isTopic = (item) => inferQuestionTopic(categoryId, item) === topicFilter;
        const recycled = decks[categoryId].some(isTopic) ? [] : bank.filter(isTopic);
        // Subtema agotado: vuelve a empezar solo con sus preguntas
        recycled.forEach((item) => usedIds[categoryId].delete(item.id));
        decks[categoryId] = decks[categoryId].concat(shuffleArray(recycled, rng));
      }

      let pool = decks[categoryId];
      let chosenIdx = -1;

      if (topicFilter && preferredDifficulty) {
        chosenIdx = pool.findIndex(
          (item) =>
            inferQuestionTopic(categoryId, item) === topicFilter &&
            item.difficulty === preferredDifficulty
        );
      }
      if (chosenIdx === -1 && topicFilter) {
        chosenIdx = pool.findIndex((item) => inferQuestionTopic(categoryId, item) === topicFilter);
      }
      if (chosenIdx === -1 && preferredDifficulty) {
        chosenIdx = pool.findIndex((item) => item.difficulty === preferredDifficulty);
      }
      if (chosenIdx === -1) {
        chosenIdx = pool.length - 1;
      }

      const next = pool.splice(chosenIdx, 1)[0];
      usedIds[categoryId].add(next.id);
      const indexed = next.options.map((text, idx) => ({
        text,
        isCorrect: idx === next.answerIndex
      }));
      const shuffledOptions = shuffleArray(indexed, rng);
      const topic = inferQuestionTopic(categoryId, next);
      const built = {
        id: next.id,
        categoryId,
        difficulty: next.difficulty,
        topic,
        hint: next.hint || '',
        question: next.question,
        options: shuffledOptions.map((o) => o.text),
        answerIndex: shuffledOptions.findIndex((o) => o.isCorrect),
        explanation: next.explanation,
        isCustom: Boolean(next.isCustom)
      };
      built.clue = generateClue(built);
      return built;
    }

    function getUsedIds() {
      const snapshot = {};
      CATEGORIES.forEach((cat) => {
        snapshot[cat.id] = Array.from(usedIds[cat.id] || []);
      });
      return snapshot;
    }

    return {
      draw,
      getUsedIds,
      remaining: (catId) => (decks[catId] ? decks[catId].length : 0)
    };
  }

  const API = {
    CATEGORIES,
    CATEGORY_MAP,
    QUESTION_BANK,
    shuffleArray,
    normalizeCategoryId,
    inferQuestionTopic,
    generateClue,
    getAvailableTopics,
    findCategoryForTopic,
    decodeText,
    validateCustomItem,
    parseCustomQuestionsJson,
    parseCustomQuestionsCsv,
    buildMergedBank,
    createQuestionDeck
  };

  root.TRIVIAL_DATA = API;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
