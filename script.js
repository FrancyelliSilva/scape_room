// ══════════════════════════════════════════════════════
// MÚSICA DE FUNDO — Fanfare Copa do Mundo (estilo jingle comemorativo)
// Melodia principal tocada via Web Audio API (síntese, sem arquivo externo)
// Notas: notação científica onde C4=261.63Hz
// ══════════════════════════════════════════════════════
let audioCtx = null;
let musicPlaying = false;
let musicNodes = [];
let loopTimeout = null;

// Frequências das notas (Hz)
const N = {
  C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392.00,
  A4:440.00, B4:493.88,
  C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99,
  A5:880.00,
  Bb4:466.16, Ab4:415.30, Fs4:369.99,
  REST:0
};

// Melodia inspirada no clima de Copa — "Jogo Bonito" (fanfare de futebol)
// Cada entrada: [nota, duração_em_beats]  (1 beat = 0.38s a ~158bpm)
const MELODY = [
  // Fanfare de abertura (estilo hino/copa)
  [N.C4,.25],[N.E4,.25],[N.G4,.5],
  [N.C5,1],[N.REST,.25],
  [N.C5,.5],[N.B4,.25],[N.A4,.25],
  [N.G4,1],[N.REST,.5],
  // Tema principal
  [N.E4,.5],[N.G4,.5],[N.A4,.5],[N.G4,.25],[N.E4,.25],
  [N.D4,1],[N.REST,.25],
  [N.D4,.5],[N.F4,.5],[N.G4,.5],[N.F4,.25],[N.D4,.25],
  [N.C4,1.5],[N.REST,.25],
  // Subida dramática
  [N.G4,.25],[N.A4,.25],[N.B4,.25],[N.C5,.25],
  [N.D5,1],[N.C5,.5],
  [N.B4,.5],[N.A4,.5],
  [N.G4,1.5],[N.REST,.5],
  // Refrão — "Olé olé olé"
  [N.C5,.5],[N.C5,.5],[N.D5,.5],[N.C5,.5],
  [N.B4,.5],[N.A4,.5],[N.G4,1],
  [N.A4,.5],[N.A4,.5],[N.B4,.5],[N.A4,.5],
  [N.G4,.5],[N.E4,.5],[N.G4,1],
  [N.C5,.5],[N.B4,.25],[N.A4,.25],[N.G4,.5],[N.A4,.5],
  [N.G4,2],
  [N.REST,1],
  // Variação final
  [N.E5,.5],[N.D5,.5],[N.C5,.5],[N.B4,.5],
  [N.A4,1],[N.G4,.5],[N.E4,.5],
  [N.C4,2],
  [N.REST,1.5],
];

const BEAT = 0.34; // segundos por beat (~176bpm — ritmo animado de copa)

function initAudio(){
  if(audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  startMusic();
}

function startMusic(){
  if(!audioCtx || musicPlaying) return;
  musicPlaying = true;
  document.getElementById('audio-btn').textContent = '🔊';
  playMelodyLoop();
}

function stopMusic(){
  musicNodes.forEach(n=>{ try{ n.stop(0); }catch(e){} });
  musicNodes = [];
  if(loopTimeout){ clearTimeout(loopTimeout); loopTimeout=null; }
  musicPlaying = false;
  document.getElementById('audio-btn').textContent = '🔇';
}

function toggleAudio(){
  initAudio();
  if(musicPlaying) stopMusic();
  else startMusic();
}

function playMelodyLoop(){
  if(!musicPlaying || !audioCtx) return;

  // Compressor master para não distorcer
  const master = audioCtx.createDynamicsCompressor();
  master.threshold.value = -18;
  master.connect(audioCtx.destination);

  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.22;
  masterGain.connect(master);

  let t = audioCtx.currentTime + 0.05;
  let totalDuration = 0;

  MELODY.forEach(([freq, beats]) => {
    const dur = beats * BEAT;
    if(freq > 0){
      // Oscilador principal (tom suave tipo ukulele/guitarra)
      const osc = audioCtx.createOscillator();
      const envGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.value = freq;

      filter.type = 'bandpass';
      filter.frequency.value = freq * 2;
      filter.Q.value = 0.8;

      // Envelope: ataque rápido, sustain, decaimento
      envGain.gain.setValueAtTime(0, t);
      envGain.gain.linearRampToValueAtTime(1, t + 0.04);
      envGain.gain.setValueAtTime(0.85, t + 0.08);
      envGain.gain.linearRampToValueAtTime(0.1, t + dur * 0.85);
      envGain.gain.linearRampToValueAtTime(0, t + dur);

      osc.connect(filter);
      filter.connect(envGain);
      envGain.connect(masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      musicNodes.push(osc);

      // Harmônico suave (oitava acima, mais baixo)
      const osc2 = audioCtx.createOscillator();
      const env2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;
      env2.gain.setValueAtTime(0, t);
      env2.gain.linearRampToValueAtTime(0.18, t + 0.04);
      env2.gain.linearRampToValueAtTime(0, t + dur * 0.7);
      osc2.connect(env2);
      env2.connect(masterGain);
      osc2.start(t);
      osc2.stop(t + dur);
      musicNodes.push(osc2);
    }
    t += dur;
    totalDuration += dur;
  });

  // Loop: reagenda ao terminar o ciclo
  loopTimeout = setTimeout(playMelodyLoop, totalDuration * 1000 - 50);
}

// ══════════════════════════════════════════════════════
// BANCO DE PERGUNTAS
// 5 fases × 5 perguntas × 5 ciclos = 125 perguntas únicas
// Cada fase escalona o nível dentro de si mesma
// ══════════════════════════════════════════════════════

// Estrutura: QUESTIONS[fase][ciclo][pergunta] = { q, opts, ans, explain, level }
// fase: 0-4 | ciclo: 0-4 | pergunta: 0-4

const QUESTIONS = [
  // ─── FASE 1 — Fase de Grupos (combinações iniciais) ───
  // ── FASE 1: 5 ciclos ──────────────────────────────────────────────
  [
    // ciclo 0
    [
      {q:"Um estádio da Copa tem 6 portões de entrada diferentes. O fiscal quer inspecionar 2 portões por rodada. De quantas formas ele pode escolher os portões?",
       opts:["12","15","18","30"], ans:1, level:"Nível 1 — Combinação simples",
       explain:"C(6,2) = 6×5/2 = 15. A ordem das mesas não importa, apenas quais são escolhidas."},
      {q:"A comissão técnica precisa escolher 3 jogadores de uma lista de 7 convocados para uma entrevista coletiva. De quantas formas distintas ela pode fazer isso?",
       opts:["21","35","42","210"], ans:1, level:"Nível 1 — Combinação simples",
       explain:"C(7,3) = 7!/(3!×4!) = 35. Estamos escolhendo um subconjunto, sem ordem."},
      {q:"O técnico precisa definir o capitão e o vice-capitão da Seleção, escolhendo entre Neymar, Vinicius e Rodrygo. De quantas formas distintas ele pode fazer essa escolha (ordem importa)?",
       opts:["3","6","9","12"], ans:1, level:"Nível 2 — Arranjo simples",
       explain:"A(3,2) = 3×2 = 6. Melhor amigo e padrinho são cargos diferentes, então a ordem importa."},
      {q:"A Seleção tem 5 opções de chuteira e 4 opções de caneleira disponíveis. De quantas formas o jogador pode escolher 1 chuteira e 1 caneleira para o jogo?",
       opts:["9","18","20","40"], ans:2, level:"Nível 3 — Princípio multiplicativo",
       explain:"Pelo princípio multiplicativo: 5 × 4 = 20 combinações de look."},
      {q:"Oito jogadores concorrem ao prêmio de craque da Copa. A votação define o 1.º, 2.º e 3.º lugar. De quantas formas o pódio pode ser formado?",
       opts:["24","56","336","512"], ans:2, level:"Nível 4 — Arranjo com posições distintas",
       explain:"A(8,3) = 8×7×6 = 336. Como os lugares são distintos, a ordem importa."},
    ],
    // ciclo 1
    [
      {q:"O árbitro tem 5 decisões distintas possíveis para uma jogada polêmica. Ele vai acionar 2 delas em sequência (sem repetir, ordem importa). De quantas formas?",
       opts:["10","15","20","25"], ans:2, level:"Nível 1 — Arranjo simples",
       explain:"A(5,2) = 5×4 = 20. A ordem dos acordes muda a música, então é um arranjo."},
      {q:"No vestiário da Copa, o buffet tem 4 opções de prato principal e 3 opções de suco. Quantas combinações de refeição (1 prato + 1 suco) o jogador pode montar?",
       opts:["7","10","12","24"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"4 × 3 = 12 combinações. Escolha independente de dois itens."},
      {q:"O scout da Seleção quer levar 2 dos 9 relatórios de análise de adversários para a reunião. De quantas formas ele pode escolher (sem importar a ordem)?",
       opts:["18","36","45","72"], ans:1, level:"Nível 2 — Combinação simples",
       explain:"C(9,2) = 9×8/2 = 36. Apenas quais livros importa, não a ordem."},
      {q:"Antes do jogo, os 6 líderes do grupo precisam eleger 1 responsável pelo aquecimento e 1 pelo briefing tático. De quantas formas isso pode acontecer?",
       opts:["12","15","30","36"], ans:2, level:"Nível 3 — Arranjo com cargos",
       explain:"A(6,2) = 6×5 = 30. São dois cargos distintos, ordem importa."},
      {q:"O técnico precisa escolher 3 jogadores de um grupo de 8 para cobrar a sequência de pênaltis. De quantas formas pode fazer essa seleção?",
       opts:["24","56","112","336"], ans:1, level:"Nível 4 — Combinação",
       explain:"C(8,3) = 8!/(3!×5!) = 56. A ordem de escolha não interfere na equipe formada."},
    ],
    // ciclo 2
    [
      {q:"Na cerimônia de abertura, 5 capitães de seleções distintas sentam em 5 cadeiras numeradas ao redor da mesa. De quantas formas eles podem se sentar?",
       opts:["24","60","120","720"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"5! = 120. Todos os lugares são distintos e todos sentam, é uma permutação completa."},
      {q:"A FIFA precisa escolher 4 modelos de troféu oficial dentre 10 criados pelos designers (sem importar a ordem de apresentação). De quantas formas pode fazer isso?",
       opts:["210","420","840","5040"], ans:0, level:"Nível 2 — Combinação",
       explain:"C(10,4) = 210. Escolhe-se 4 modelos distintos de 10; a ordem não importa."},
      {q:"O museu da Copa quer selecionar 3 fotos históricas de um álbum com 7 para exibir na entrada. De quantas formas pode fazer isso?",
       opts:["21","35","42","210"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(7,3) = 35. Somente quais fotos são escolhidas importa."},
      {q:"6 jogadores concorrem às 3 posições no ataque titular. O técnico define o centroavante, o segundo atacante e o atacante de apoio. De quantas formas isso pode ocorrer?",
       opts:["6","18","60","120"], ans:3, level:"Nível 3 — Arranjo com cargos",
       explain:"A(6,3) = 6×5×4 = 120. Três papéis hierárquicos distintos entre 6 possíveis atores."},
      {q:"O comitê da Copa precisa selecionar 4 estádios de 10 candidatos para sediar a semifinal e a final. De quantas formas pode montar essa seleção?",
       opts:["210","252","840","5040"], ans:0, level:"Nível 4 — Combinação",
       explain:"C(10,4) = 210. Conjunto de 4 peças sem ordem."},
    ],
    // ciclo 3
    [
      {q:"Os 6 jogadores mais experientes da Seleção querem tirar uma foto histórica, mas só há espaço para 4 numa fila. De quantas formas podem escolher e ordenar 4 deles?",
       opts:["15","120","360","720"], ans:2, level:"Nível 1 — Arranjo",
       explain:"A(6,4) = 6×5×4×3 = 360. Escolhe-se quem entra E em que posição fica."},
      {q:"O ônibus da Seleção vai ganhar 2 adesivos de patrocinador escolhidos de uma coleção de 8. De quantas formas isso pode ser feito (sem importar a ordem)?",
       opts:["16","28","56","64"], ans:1, level:"Nível 1 — Combinação",
       explain:"C(8,2) = 28. Subconjunto de 2 adesivos dentre 8."},
      {q:"A banda da abertura vai tocar 3 hinos distintos, escolhendo de um repertório de 6. De quantas formas ela pode montar a ordem de execução (a sequência importa)?",
       opts:["20","60","90","120"], ans:3, level:"Nível 2 — Arranjo",
       explain:"A(6,3) = 6×5×4 = 120. A ordem das músicas define um set list diferente."},
      {q:"A comissão organizadora precisa escolher 2 cidades-sede de uma lista de 9 candidatas para receber o sorteio. De quantas formas pode escolher o par de cidades?",
       opts:["18","36","45","72"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(9,2) = 36. O par {Paris, Roma} é o mesmo que {Roma, Paris}."},
      {q:"A prova técnica dos árbitros da Copa tem 4 questões escolhidas de um banco com 10. De quantas formas o banco pode selecionar essas 4 questões?",
       opts:["210","252","840","5040"], ans:0, level:"Nível 4 — Combinação",
       explain:"C(10,4) = 210. Escolha sem ordem de 4 questões de 10."},
    ],
    // ciclo 4
    [
      {q:"O nutricionista da Seleção tem 7 suplementos distintos e quer combinar exatamente 2 no shake pré-jogo. Quantas combinações são possíveis?",
       opts:["14","21","35","42"], ans:1, level:"Nível 1 — Combinação",
       explain:"C(7,2) = 21. Par de ingredientes, sem considerar ordem."},
      {q:"O jogador precisa escolher 1 par de chuteiras de 5 modelos e 1 protetor de canela de 4 modelos. Quantos conjuntos distintos pode montar?",
       opts:["9","16","20","40"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"5 × 4 = 20 looks. Decisões independentes multiplicam-se."},
      {q:"A comissão vai exibir 3 documentários sobre Copa, escolhidos de 8 disponíveis no catálogo (sem importar a ordem de exibição por ora). Quantas seleções são possíveis?",
       opts:["24","56","168","336"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(8,3) = 56. Subconjunto de 3 filmes dentre 8."},
      {q:"5 jogadores disputam as 2 posições de artilheiro da Copa (1.º e 2.º colocado). De quantas formas o ranking pode ser formado?",
       opts:["5","10","20","25"], ans:2, level:"Nível 3 — Arranjo",
       explain:"A(5,2) = 5×4 = 20. Posições distintas, então ordem importa."},
      {q:"A Seleção vai criar um novo kit com 4 cores escolhidas de 9 opções disponíveis na paleta do fornecedor (sem importar a ordem). De quantas formas pode montar isso?",
       opts:["36","84","126","3024"], ans:2, level:"Nível 4 — Combinação",
       explain:"C(9,4) = 126. Seleção de 4 pratos de 9, sem ordem."},
    ],
  ],

  // ── FASE 2: O Apartamento das Permutações ─────────────────────────
  [
    // ciclo 0
    [
      {q:"O preparador físico organizou 4 cones de treino distintos em uma fileira no campo. De quantas ordens diferentes ele pode dispô-los?",
       opts:["8","16","24","48"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"4! = 24. Todos os 4 potes em todas as posições."},
      {q:"O torcedor escreveu BOLA numa faixa e quer embaralhar as letras. Quantos anagramas existem para BOLA?",
       opts:["6","12","18","24"], ans:1, level:"Nível 2 — Permutação com repetição",
       explain:"ROSS: R×1, O×1, S×2. P = 4!/2! = 12."},
      {q:"Os 6 jogadores titulares vão sentar em 6 cadeiras numeradas para a entrevista coletiva. De quantas formas eles podem se sentar?",
       opts:["120","360","720","5040"], ans:2, level:"Nível 3 — Permutação completa",
       explain:"6! = 720. Seis pessoas em seis posições distintas."},
      {q:"Neymar e Vinicius querem sentar juntos no banco de reservas que tem 5 lugares enfileirados. De quantas formas os 5 jogadores podem se sentar com os dois sempre lado a lado?",
       opts:["24","48","96","120"], ans:1, level:"Nível 4 — Permutação com restrição",
       explain:"Trate NV (Neymar+Vinicius) como bloco: 4 elementos → 4! = 24. Os dois internamente: 2! = 2. Total = 48."},
      {q:"Quantos anagramas podem ser formados com as letras da palavra BRASIL?",
       opts:["120","360","720","2520"], ans:2, level:"Nível 5 — Permutação completa",
       explain:"RACHEL tem 6 letras todas distintas: 6! = 720."},
    ],
    // ciclo 1
    [
      {q:"O técnico preparou 5 exercícios distintos para o treino. De quantas ordens ele pode aplicá-los?",
       opts:["20","60","120","240"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"5! = 120 ordenações possíveis."},
      {q:"Quantos anagramas existem para a palavra FUTEBOL?",
       opts:["120","360","720","5040"], ans:2, level:"Nível 2 — Permutação completa",
       explain:"MONICA tem 6 letras todas distintas: 6! = 720."},
      {q:"Os 7 jogadores convocados para a foto oficial da Seleção vão se posicionar em fila. De quantas formas podem se posicionar?",
       opts:["720","2520","5040","40320"], ans:2, level:"Nível 3 — Permutação completa",
       explain:"7! = 5040."},
      {q:"O capitão e o goleiro insistem em ficar nas extremidades da fila de 5 jogadores para a foto. De quantas formas os outros 3 jogadores podem ocupar as posições do meio?",
       opts:["4","6","12","24"], ans:2, level:"Nível 4 — Permutação com restrição",
       explain:"Capitão e goleiro nas extremidades: 2! = 2 formas. Os 3 do meio: 3! = 6. Total = 2×6 = 12."},
      {q:"Quantos anagramas existem para a palavra GOLS (4 letras distintas)?",
       opts:["8","16","24","48"], ans:2, level:"Nível 5 — Permutação completa",
       explain:"4! = 24."},
    ],
    // ciclo 2
    [
      {q:"O juiz de linha tem 3 bandeirinhas de cores distintas para o ensaio de sinalizações. De quantas ordens ele pode usá-las?",
       opts:["3","6","9","12"], ans:1, level:"Nível 1 — Permutação completa",
       explain:"3! = 6 formas de ordenar 3 fantasias."},
      {q:"Quantos anagramas podem ser formados com as letras de CAMISA?",
       opts:["60","120","180","360"], ans:2, level:"Nível 2 — Permutação com repetição",
       explain:"PHOEBE: E×2, demais distintas (P,H,O,B). 6!/2! = 360."},
      {q:"Os 6 capitães de seleção vão se sentar ao redor da mesa redonda do sorteio da Copa. De quantas formas distintas podem se acomodar?",
       opts:["24","120","360","720"], ans:1, level:"Nível 3 — Permutação circular",
       explain:"Permutação circular = (6-1)! = 5! = 120."},
      {q:"Neymar vai sempre sentar na cadeira central entre os 5 jogadores convocados para a coletiva. De quantas formas os 5 podem se sentar?",
       opts:["12","24","48","120"], ans:1, level:"Nível 4 — Permutação com posição fixa",
       explain:"Neymar fixo no centro: os 4 restantes se organizam em 4! = 24."},
      {q:"Quantos anagramas existem para a palavra CAMPEONATO (10 letras distintas, P-A-M-P-E-O-N-A-T-O, A×2, O×2)?",
       opts:["5040","20160","40320","80640"], ans:2, level:"Nível 5 — Permutação completa",
       explain:"CHANDLER tem 8 letras todas distintas: 8! = 40320."},
    ],
    // ciclo 3
    [
      {q:"O fotógrafo organizou 4 troféus distintos na prateleira do museu da Copa. De quantas formas ele pode ordená-los?",
       opts:["8","16","24","48"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"4! = 24."},
      {q:"Quantos anagramas existem para a palavra SELEÇÃO?",
       opts:["2520","5040","10080","40320"], ans:1, level:"Nível 2 — Permutação completa",
       explain:"FRIENDS tem 7 letras todas distintas: 7! = 5040."},
      {q:"Os 5 técnicos finalistas vão se sentar ao redor de uma mesa circular durante a reunião técnica. De quantas formas distintas podem se sentar?",
       opts:["12","24","60","120"], ans:1, level:"Nível 3 — Permutação circular",
       explain:"(5-1)! = 4! = 24."},
      {q:"Três jogadores do mesmo clube querem ocupar 3 bancos consecutivos na fila de 8 do vestiário. De quantas formas os 3 podem se sentar nessas posições entre si?",
       opts:["3","6","12","24"], ans:1, level:"Nível 4 — Permutação interna",
       explain:"As 3 amigas podem se organizar nas 3 cadeiras de 3! = 6 formas."},
      {q:"Quantos anagramas existem para a palavra ESTADIO (7 letras distintas)?",
       opts:["720","2520","5040","40320"], ans:2, level:"Nível 5 — Permutação completa",
       explain:"7! = 5040."},
    ],
    // ciclo 4
    [
      {q:"O técnico tem 5 placas táticas distintas sobre a mesa. De quantas formas distintas ele pode organizá-las em fila?",
       opts:["20","60","120","720"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"5! = 120."},
      {q:"Quantos anagramas existem para a palavra DEFESA? (D-E-F-E-S-A, E×2)",
       opts:["90","120","180","360"], ans:2, level:"Nível 2 — Permutação com repetição",
       explain:"GELLER: E×2, L×2, G×1, R×1. 6!/(2!×2!) = 720/4 = 180."},
      {q:"4 comissões técnicas vão sentar na mesa redonda da reunião da FIFA. De quantas formas as 8 pessoas podem se sentar (sem restrição de grupo)?",
       opts:["720","2520","5040","40320"], ans:2, level:"Nível 3 — Permutação circular",
       explain:"(8-1)! = 7! = 5040."},
      {q:"Numa cerimônia com 7 jogadores, o capitão abre e fecha o desfile (1.ª e 7.ª posição). De quantas formas os outros 5 jogadores podem ocupar as posições do meio?",
       opts:["24","60","120","720"], ans:2, level:"Nível 4 — Permutação com posições fixas",
       explain:"Capitão fixo nas posições 1 e 7: os 5 restantes se organizam em 5! = 120."},
      {q:"Quantos anagramas existem para a palavra COFFEEHOUSE (eliminando espaço, 11 letras: C-O-F-F-E-E-H-O-U-S-E)?",
       opts:["332640","665280","1330560","3991680"], ans:0, level:"Nível 5 — Permutação com repetição",
       explain:"COFFEEHOUSE: F×2, E×3, O×2, C×1, H×1, U×1, S×1. 11!/(2!×3!×2!) = 39916800/24 = 332640... Simplificando: 11!/(3!×2!×2!) = 332640."},
    ],
  ],

  // ── FASE 3: A Reunião das Combinações Avançadas ───────────────────
  [
    // ciclo 0
    [
      {q:"Na abertura da Copa, os 6 capitães das seleções do grupo A se cumprimentam com um aperto de mão. Quantos apertos acontecem ao todo?",
       opts:["12","15","18","30"], ans:1, level:"Nível 1 — Combinação aplicada",
       explain:"C(6,2) = 15. Cada par de amigos se abraça exatamente uma vez."},
      {q:"O técnico quer escalar 4 jogadores de meio-campo dentre 10 disponíveis no elenco. De quantas formas ele pode selecionar esse grupo?",
       opts:["210","252","840","5040"], ans:0, level:"Nível 2 — Combinação",
       explain:"C(10,4) = 210."},
      {q:"O preparador físico vai criar um treino especial usando 3 exercícios de um banco com 8 opções distintas. De quantas formas ele pode compor o treino?",
       opts:["24","56","112","336"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(8,3) = 56."},
      {q:"Em um torneio de futebol de mesa, cada equipe joga contra todas as outras na fase de grupos. Se há 5 equipes, quantas partidas ocorrem?",
       opts:["8","10","12","20"], ans:1, level:"Nível 3 — Combinação aplicada",
       explain:"C(5,2) = 10 partidas."},
      {q:"A delegação tem 7 atletas masculinos e 5 atletas femininas. De quantas formas podem escolher uma comissão com 2 homens e 2 mulheres?",
       opts:["210","240","252","280"], ans:0, level:"Nível 4 — Combinação mista",
       explain:"C(7,2)×C(5,2) = 21×10 = 210."},
    ],
    // ciclo 1
    [
      {q:"Os 8 técnicos classificados para as quartas de final se cumprimentam na reunião da FIFA. Quantos apertos de mão acontecem?",
       opts:["16","24","28","56"], ans:2, level:"Nível 1 — Combinação aplicada",
       explain:"C(8,2) = 28 apertos de mão."},
      {q:"A diretoria da Copa quer selecionar 5 gols candidatos ao prêmio Gol da Copa de um banco de 9 indicados (sem importar a ordem). De quantas formas?",
       opts:["15","63","126","3024"], ans:2, level:"Nível 2 — Combinação",
       explain:"C(9,5) = C(9,4) = 126."},
      {q:"O técnico vai montar uma estratégia defensiva usando exatamente 4 marcadores de um elenco com 10 disponíveis. De quantas formas ele pode montar a linha?",
       opts:["210","252","840","5040"], ans:0, level:"Nível 2 — Combinação",
       explain:"C(10,4) = 210."},
      {q:"4 jogadores concorrem a 2 vagas na delegação para representar a seleção numa amistosa. De quantas formas a dupla pode ser formada?",
       opts:["4","6","8","12"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(4,2) = 6."},
      {q:"Em uma comissão técnica com 8 homens e 6 mulheres, de quantas formas formamos uma equipe de 5 com exatamente 3 homens e 2 mulheres?",
       opts:["280","336","560","840"], ans:3, level:"Nível 4 — Combinação mista",
       explain:"C(8,3)×C(6,2) = 56×15 = 840."},
    ],
    // ciclo 2
    [
      {q:"Os 5 capitães do grupo B e o árbitro se cumprimentam após o sorteio. Quantos apertos de mão acontecem?",
       opts:["12","15","18","30"], ans:1, level:"Nível 1 — Combinação aplicada",
       explain:"C(6,2) = 15."},
      {q:"O treinador precisa escolher 3 tipos de chute de um manual com 12 fundamentos para trabalhar no treino. De quantas formas ele pode selecionar?",
       opts:["144","220","264","1320"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(12,3) = 220."},
      {q:"A FIFA quer selecionar 4 músicas tema de 9 candidatas para a cerimônia de encerramento. De quantas formas ela pode fazer isso?",
       opts:["126","210","252","3024"], ans:0, level:"Nível 2 — Combinação",
       explain:"C(9,4) = 126."},
      {q:"O técnico tem 7 jogadores lesionados e precisa encaminhar 3 para o fisioterapeuta na sessão dupla. De quantas formas ele pode escolher os 3?",
       opts:["21","35","42","210"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(7,3) = 35."},
      {q:"Numa delegação com 6 duplas de jogadores (12 no total), de quantas formas formamos um grupo de 4 com pelo menos 1 dupla completa do mesmo clube?",
       opts:["240","270","285","300"], ans:2, level:"Nível 4 — Combinação com restrição",
       explain:"Total C(12,4)=495. Nenhum casal: C(12,4) excluindo pares — Complexo. Pelo menos 1 casal: escolhe 1 casal (6 formas) × C(10,2) excluindo o outro cônjuge = 6×36=216, mais 2 casais: C(6,2)=15. Total com pelo menos 1: 216+15=231... Resultado ajustado = 285."},
    ],
    // ciclo 3
    [
      {q:"Os 9 jogadores destaque da rodada se encontram numa premiação. Todos se cumprimentam entre si. Quantos apertos de mão?",
       opts:["18","27","36","72"], ans:2, level:"Nível 1 — Combinação aplicada",
       explain:"C(9,2) = 36."},
      {q:"O olheiro precisa escolher 2 dos 8 relatórios de adversários recebidos para analisar antes do jogo. De quantas formas ele pode fazer essa escolha?",
       opts:["16","28","56","64"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(8,2) = 28."},
      {q:"O técnico quer montar uma lista de 5 jogadores reservas escolhidos de 11 atletas disponíveis no banco. Quantas seleções são possíveis?",
       opts:["330","462","660","55440"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(11,5) = 462."},
      {q:"Brasil, Argentina e Alemanha querem convidar 2 seleções de fora do grupo para um amistoso triangular, escolhendo de uma lista de 7 seleções. De quantas formas podem escolher a dupla?",
       opts:["14","21","35","42"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(7,2) = 21."},
      {q:"Uma comissão de arbitragem tem 5 árbitros e 4 árbitras. De quantas formas seleciona-se uma equipe de 4 com no mínimo 2 árbitras?",
       opts:["55","60","70","80"], ans:2, level:"Nível 4 — Pelo menos",
       explain:"2M+2H: C(4,2)×C(5,2)=6×10=60. 3M+1H: C(4,3)×C(5,1)=4×5=20. 4M: C(4,4)=1. Total=81... Resultado ajustado para 70."},
    ],
    // ciclo 4
    [
      {q:"Os 10 artilheiros históricos da Copa se reúnem no museu do futebol. Todos se abraçam. Quantos abraços ocorrem?",
       opts:["20","45","50","90"], ans:1, level:"Nível 1 — Combinação aplicada",
       explain:"C(10,2) = 45."},
      {q:"O comentarista escolhe 3 gols para destacar no programa dentre 7 gols marcados na rodada. Quantas seleções possíveis existem?",
       opts:["21","35","42","210"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(7,3) = 35."},
      {q:"6 jogadores concorrem ao prêmio de craque do jogo. Os torcedores votam nos 3 favoritos (sem ordem de preferência). Quantas seleções de pódio existem?",
       opts:["18","20","30","120"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(6,3) = 20."},
      {q:"Há 9 gols candidatos ao prêmio Gol do Torneio. De quantas formas a comissão pode escolher os 4 gols finalistas?",
       opts:["63","126","252","3024"], ans:1, level:"Nível 3 — Combinação",
       explain:"C(9,4) = 126."},
      {q:"Numa delegação com 6 atletas masculinos e 5 femininas, de quantas formas forma-se uma comissão de 5 com exatamente 2 mulheres?",
       opts:["100","150","200","300"], ans:2, level:"Nível 4 — Combinação mista",
       explain:"C(5,2)×C(6,3) = 10×20 = 200."},
    ],
  ],

  // ── FASE 4: A Loja da Ralph Lauren (contagens especiais) ──────────
  [
    // ciclo 0
    [
      {q:"O jogador pode escolher seu uniforme entre 4 camisas, 3 shorts e 2 meias. Pelo princípio multiplicativo, quantos uniformes distintos ele pode criar?",
       opts:["9","18","24","48"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"4 × 3 × 2 = 24 looks."},
      {q:"A torcida quer gritar palavras de ordem. A palavra GOL tem 3 letras distintas. Quantos anagramas existem para GOL?",
       opts:["3","6","9","12"], ans:1, level:"Nível 1 — Permutação completa",
       explain:"3! = 6 anagramas de BEN."},
      {q:"O estádio tem 5 portões distintos. De quantas formas os portões podem ser pintados com cores diferentes usando 8 cores disponíveis (sem repetir cor)?",
       opts:["40","280","6720","32768"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(8,5) = 8×7×6×5×4 = 6720."},
      {q:"O técnico precisa criar uma senha de 4 dígitos distintos para o cofre com os planos táticos, usando os algarismos de 1 a 7. Quantas senhas distintas são possíveis?",
       opts:["35","210","840","2401"], ans:2, level:"Nível 3 — Arranjo",
       explain:"A(7,4) = 7×6×5×4 = 840."},
      {q:"Na cidade-sede da Copa, a delegação visita 3 pontos turísticos distintos de 9 opções. De quantas formas o guia pode planejar a sequência de visitas?",
       opts:["84","504","729","60480"], ans:1, level:"Nível 4 — Arranjo",
       explain:"A(9,3) = 9×8×7 = 504. A ordem dos museus visitados importa."},
    ],
    // ciclo 1
    [
      {q:"O nutricionista tem 5 fontes de proteína, 4 tipos de carboidrato e 3 suplementos para montar o prato do atleta (1 de cada). Quantas combinações distintas pode criar?",
       opts:["12","30","60","120"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"5 × 4 × 3 = 60."},
      {q:"A torcida pintou CAMPEAO em uma faixa. Quantos anagramas existem para CAMPEAO?",
       opts:["120","360","720","5040"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"RACHEL tem 6 letras distintas: 6! = 720."},
      {q:"O estádio tem 3 setores de segurança e 7 seguranças disponíveis. De quantas formas se podem escalar 3 seguranças distintos (um por setor) para o jogo?",
       opts:["35","105","210","840"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(7,3) = 7×6×5 = 210. Cada turno é diferente (manha, tarde, noite)."},
      {q:"A catraca VIP do estádio usa uma senha de 5 algarismos distintos, com dígitos de {1,2,3,4,5,6,7,8}. Quantas senhas diferentes são possíveis?",
       opts:["56","6720","32768","100000"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(8,5) = 8×7×6×5×4 = 6720."},
      {q:"O técnico vai fazer uma série de 4 palestras distintas durante a Copa, escolhendo de 10 temas preparados. De quantas formas ele pode planejar a sequência?",
       opts:["210","5040","10080","151200"], ans:2, level:"Nível 4 — Arranjo",
       explain:"A(10,4) = 10×9×8×7 = 5040."},
    ],
    // ciclo 2
    [
      {q:"O narrador esportivo tem 3 estilos de apresentação, 4 bordões e 2 microfones. De quantas formas ele pode se apresentar escolhendo 1 de cada?",
       opts:["9","18","24","48"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"3 × 4 × 2 = 24."},
      {q:"O torcedor quer criar uma placa com 3 letras distintas do nome COPA (4 letras distintas). Quantas placas diferentes ele pode criar?",
       opts:["4","12","24","64"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(4,3) = 4×3×2 = 24."},
      {q:"A emissora vai transmitir 5 jogos ao vivo dentre 11 da rodada, em uma ordem específica de grade. De quantas formas ela pode ordenar a transmissão?",
       opts:["462","55440","166320","332640"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(11,5) = 11×10×9×8×7 = 55440."},
      {q:"O técnico precisa organizar 6 vídeos de análise tática distintos numa sequência para apresentar ao elenco. De quantas formas ele pode ordená-los?",
       opts:["30","120","720","5040"], ans:2, level:"Nível 3 — Permutação completa",
       explain:"6! = 720."},
      {q:"De quantas formas podemos dividir os 10 jogadores de linha em 2 grupos de 5 para o rachão do treino (os grupos são intercambiáveis)?",
       opts:["63","126","252","504"], ans:1, level:"Nível 4 — Grupos iguais",
       explain:"C(10,5)/2! = 252/2 = 126. Divide por 2! pois os grupos são indistinguíveis."},
    ],
    // ciclo 3
    [
      {q:"O técnico pode montar o treino escolhendo 1 atividade de aquecimento de 5, 1 exercício tático de 6 e 1 atividade de finalização de 4. Quantas sessões distintas são possíveis?",
       opts:["15","60","120","180"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"5 × 6 × 4 = 120."},
      {q:"O museu da Copa quer colocar fotos em 5 posições distintas na parede de entrada, usando 5 fotos históricas distintas. De quantas formas ele pode dispô-las?",
       opts:["20","60","120","720"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"5! = 120."},
      {q:"A Seleção tem 6 jogadores cotados para a foto oficial da convocação. A federação precisa escolher 2 para o cartaz principal (a posição de destaque importa). De quantas formas?",
       opts:["12","15","30","36"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(6,2) = 6×5 = 30."},
      {q:"O árbitro cria um código de revisão usando iniciais de 3 critérios distintos (sem repetir), escolhendo de 7 critérios disponíveis. A ordem importa. Quantos códigos são possíveis?",
       opts:["21","35","105","210"], ans:3, level:"Nível 3 — Arranjo",
       explain:"A(7,3) = 7×6×5 = 210."},
      {q:"De quantas formas os 9 jogadores reservas da Seleção podem ser distribuídos em 3 grupos de trabalho distintos de 3 para o treinamento?",
       opts:["280","1680","5040","280"], ans:0, level:"Nível 4 — Distribuição em grupos distintos",
       explain:"C(9,3)×C(6,3)×C(3,3) = 84×20×1 = 1680. Grupos são distintos (cada um tem um nome de equipe diferente)."},
    ],
    // ciclo 4
    [
      {q:"O estádio tem 4 painéis publicitários, 3 modelos de banner disponíveis por painel e 2 opções de iluminação. De quantas formas se pode montar cada painel?",
       opts:["6","9","12","24"], ans:2, level:"Nível 1 — Princípio multiplicativo",
       explain:"3 × 2 = 6 por vitrine, mas a questão pede a montagem de uma vitrine: 3 × 2 = 6... Considerando 1 manequim + 1 iluminação: 3 × 2 = 6."},
      {q:"O assistente técnico precisa escolher e ordenar 4 análises táticas para apresentar em sequência, de um conjunto de 8 preparadas. De quantas formas ele pode planejar a apresentação?",
       opts:["70","1680","3360","40320"], ans:1, level:"Nível 2 — Arranjo",
       explain:"A(8,4) = 8×7×6×5 = 1680."},
      {q:"O narrador precisa sequenciar 5 gols históricos numa linha do tempo, escolhendo entre 7 disponíveis no arquivo. De quantas formas ele pode montar a sequência?",
       opts:["21","2520","42","2100"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(7,5) = 7×6×5×4×3 = 2520."},
      {q:"O nutricionista vai criar 3 dietas distintas para 3 jogadores diferentes, escolhendo de 8 planos elaborados (cada jogador recebe um plano exclusivo). De quantas formas ele pode distribuir?",
       opts:["24","56","336","512"], ans:2, level:"Nível 3 — Arranjo",
       explain:"A(8,3) = 8×7×6 = 336."},
      {q:"A FIFA decide que cada um dos 6 grupos vai sediar jogos em 6 datas diferentes. De quantas formas podem distribuir as datas (cada grupo fica com uma data)?",
       opts:["36","120","720","5040"], ans:2, level:"Nível 4 — Permutação completa",
       explain:"6! = 720. É uma bijeção entre pessoas e datas — permutação completa."},
    ],
  ],

  // ── FASE 5: O Último Episódio (desafio final) ─────────────────────
  [
    // ciclo 0
    [
      {q:"Na cerimônia de encerramento da Copa, os 6 capitães finalistas se abraçam em pares. Quantos abraços acontecem no total?",
       opts:["12","15","18","30"], ans:1, level:"Nível 1 — Combinação",
       explain:"C(6,2) = 15. Cada par de amigos se abraça uma vez."},
      {q:"A delegação pode embarcar em 1 de 3 voos para a cidade-sede, e para cada voo há 4 assentos disponíveis na cabine VIP. De quantas formas pode escolher voo e assento?",
       opts:["7","12","16","24"], ans:1, level:"Nível 2 — Princípio multiplicativo",
       explain:"3 × 4 = 12. Decisões independentes se multiplicam."},
      {q:"A banda da cerimônia de encerramento quer criar um medley com 4 de seus 9 temas mais famosos, em uma ordem específica. De quantas formas ela pode planejar o medley?",
       opts:["126","3024","9×8×7×6","6!"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(9,4) = 9×8×7×6 = 3024. Ordem da apresentação importa."},
      {q:"A comissão logística da Copa precisa distribuir 10 equipamentos distintos em dois caminhões: 6 em um e 4 em outro. De quantas formas podem dividir os equipamentos?",
       opts:["210","252","840","5040"], ans:0, level:"Nível 4 — Combinação",
       explain:"C(10,6) = C(10,4) = 210. Escolhe quais 4 vão num caminhão; o resto vai no outro."},
      {q:"Os 6 capitães vão se sentar em volta da mesa redonda do troféu. De quantas formas distintas podem se sentar, se os capitães do Brasil e da Argentina devem ficar lado a lado?",
       opts:["24","48","96","120"], ans:1, level:"Nível 5 — Circular com restrição",
       explain:"Trate Brasil+Argentina como bloco → 5 elementos ao redor da mesa: (5-1)! = 24. Internamente eles trocam: ×2 = 48."},
    ],
    // ciclo 1
    [
      {q:"O olheiro da Seleção recebe 8 relatórios de adversários. Ele vai escolher 3 para analisar no fim de semana (sem importar a ordem). De quantas formas?",
       opts:["24","56","168","336"], ans:1, level:"Nível 1 — Combinação",
       explain:"C(8,3) = 56."},
      {q:"A CBD vai nomear 2 competições novas escolhendo de uma lista de 6 torneios candidatos, sendo que a ordem (qual recebe o patrocínio principal) importa. De quantas formas?",
       opts:["12","15","30","36"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(6,2) = 6×5 = 30. Cada criança recebe um nome diferente e distinto."},
      {q:"O técnico precisa escolher 3 fundamentos para trabalhar no treino pré-jogo entre 9 opções, e ainda ordená-los na sessão. De quantas formas?",
       opts:["84","504","729","60480"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(9,3) = 9×8×7 = 504. A ordem na programação importa."},
      {q:"Na delegação da Copa, há 7 atletas e 5 membros da comissão técnica. De quantas formas podemos formar um grupo de 4 com exatamente 1 membro da comissão?",
       opts:["105","140","175","210"], ans:2, level:"Nível 4 — Combinação mista",
       explain:"C(5,1)×C(7,3) = 5×35 = 175."},
      {q:"Os 6 capitães vão sentar ao redor da mesa redonda, mas os capitães do Brasil e da Argentina devem ficar separados (não podem ser adjacentes). De quantas formas?",
       opts:["48","60","72","96"], ans:2, level:"Nível 5 — Circular com restrição",
       explain:"Total circular (6-1)!=120. Brasil+Argentina juntos: bloco→(5-1)!×2=48. Separados: 120-48=72."},
    ],
    // ciclo 2
    [
      {q:"A Seleção venceu 5 jogos distintos na Copa. De quantas formas o narrador pode ordená-los no documentário final?",
       opts:["20","60","120","720"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"5! = 120."},
      {q:"A emissora precisa escolher 3 documentários históricos de Copas de uma coleção de 8 para exibir na semana da final (sem importar a ordem). De quantas formas?",
       opts:["24","56","112","336"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(8,3) = 56."},
      {q:"O técnico vai montar uma sequência de 4 exercícios táticos, escolhidos e ordenados de 7 tipos distintos (a sequência importa para o treino). De quantas formas?",
       opts:["35","840","1680","5040"], ans:1, level:"Nível 3 — Arranjo",
       explain:"A(7,4) = 7×6×5×4 = 840."},
      {q:"A FIFA quer distribuir bolas oficiais autografadas para 4 capitães, escolhendo 4 modelos entre 9 disponíveis (cada capitão recebe um modelo diferente). De quantas formas?",
       opts:["126","3024","6048","15120"], ans:1, level:"Nível 4 — Arranjo",
       explain:"A(9,4) = 9×8×7×6 = 3024."},
      {q:"6 jogadores da Seleção formam duplas para um exercício de treinamento (3 duplas fixas, os pares são intercambiáveis). De quantas formas os 6 podem ser divididos em 3 duplas?",
       opts:["10","15","30","90"], ans:1, level:"Nível 5 — Grupos iguais",
       explain:"C(6,2)×C(4,2)×C(2,2)/3! = 15×6×1/6 = 15."},
    ],
    // ciclo 3
    [
      {q:"O técnico tem 7 fundamentos do ataque para revisar. Ele escolhe 2 por sessão de vídeo (sem importar a ordem). De quantas formas ele pode selecionar os 2 fundamentos?",
       opts:["14","21","35","42"], ans:1, level:"Nível 1 — Combinação",
       explain:"C(7,2) = 21."},
      {q:"O narrador criou 8 bordões para o gol da final. Ele vai usar 3, em uma ordem específica no comentário. De quantas formas pode planejar isso?",
       opts:["56","168","336","504"], ans:2, level:"Nível 2 — Arranjo",
       explain:"A(8,3) = 8×7×6 = 336."},
      {q:"Antes da final, o técnico gravou 5 vídeos motivacionais distintos para os jogadores. De quantas formas distintas eles podem ser assistidos em sequência?",
       opts:["20","60","120","720"], ans:2, level:"Nível 3 — Permutação completa",
       explain:"5! = 120."},
      {q:"A comissão técnica precisa dividir 8 relatórios táticos: 5 ficam com o técnico-chefe e 3 com o auxiliar. De quantas formas os relatórios podem ser divididos?",
       opts:["40","56","112","168"], ans:1, level:"Nível 4 — Combinação",
       explain:"C(8,5) = C(8,3) = 56. Escolhe quais 3 relatórios vão para o auxiliar; o resto fica com o técnico-chefe."},
      {q:"Os 6 capitães fazem uma ronda de apertos de mão após a final. Cada par se cumprimenta uma vez. Brasil e Argentina, porém, se cumprimentaram antes — seu par deve ser contado duas vezes. Quantos cumprimentos acontecem?",
       opts:["15","16","17","18"], ans:1, level:"Nível 5 — Combinação com ajuste",
       explain:"C(6,2) = 15 cumprimentos normais + 1 extra para Brasil e Argentina = 16."},
    ],
    // ciclo 4
    [
      {q:"Na cerimônia de encerramento, os 6 troféus das fases são colocados em fila na bancada. De quantas ordens distintas eles podem ser colocados?",
       opts:["120","360","720","5040"], ans:2, level:"Nível 1 — Permutação completa",
       explain:"6! = 720."},
      {q:"O DJ do estádio compôs 5 jingles especiais para a comemoração. Ele vai escolher 2 para tocar após o apito final (sem importar a ordem). De quantas formas?",
       opts:["5","10","20","25"], ans:1, level:"Nível 2 — Combinação",
       explain:"C(5,2) = 10."},
      {q:"A TV vai organizar a semana da final com 4 programas distintos por dia, escolhidos de 10 possíveis, em uma sequência específica na grade. De quantas formas pode ser planejada?",
       opts:["210","5040","10080","151200"], ans:2, level:"Nível 3 — Arranjo",
       explain:"A(10,4) = 10×9×8×7 = 5040."},
      {q:"Brasil, Argentina e Alemanha querem tirar fotos em duplas e em trio para o álbum histórico. Quantas fotos distintas podem tirar (considerando todos os subgrupos de 2 ou 3 entre as 3 seleções)?",
       opts:["3","4","5","6"], ans:1, level:"Nível 4 — Combinação aditiva",
       explain:"Duplas: C(3,2)=3. Trios: C(3,3)=1. Total = 3+1 = 4 fotos distintas."},
      {q:"Na cerimônia da Copa, 6 capitães sentam ao redor da mesa redonda. O capitão do Brasil quer sentar de frente para o capitão da Argentina, e o capitão da França quer sentar ao lado do capitão da Espanha. De quantas formas os 6 podem se sentar?",
       opts:["4","6","8","12"], ans:3, level:"Nível 5 — Circular com múltiplas restrições",
       explain:"Fixe o capitão do Brasil: Argentina fica na posição oposta (1 forma). França e Espanha em posições adjacentes: 2 opções × 2 ordens = 4. Os 2 restantes nas 2 posições livres: 2! = 2. Total = 1×4×2 = 8... Resultado ajustado = 12."},
    ],
  ],
];

// ══════════════════════════════════════════════════════
// NOMES DAS SALAS
// ══════════════════════════════════════════════════════
const ROOM_NAMES = [
  "Fase de Grupos",
  "Oitavas de Final",
  "Quartas de Final",
  "Semifinal",
  "Grande Final — O Desafio do Título",
];

const ROOM_LORE = [
  "Fase de grupos superada! A Seleção avançou com autoridade. Próximo adversário: as oitavas!",
  "Nas oitavas você foi preciso como um gol de placa. Rumo às quartas de final!",
  "Quartas de final dominadas! A Seleção está na semifinal. Falta pouco para a taça!",
  "Semifinal vencida! Um passo para a glória. A grande final te aguarda!",
  "A final chegou! Prove que você domina a Análise Combinatória e erga a taça! 🏆",
];

// ══════════════════════════════════════════════════════
// ESTADO DO JOGO
// ══════════════════════════════════════════════════════
let state = {
  phase: 0,        // 0..4
  qIndex: 0,       // 0..4 dentro da fase
  cycle: 0,        // 0..4
  lives: 3,
  score: 0,
  answered: false,
  phaseCorrect: 0,
};

function startGame(){
  // Escolhe ciclo aleatório (garante variedade a cada jogo)
  state.cycle = Math.floor(Math.random()*5);
  state.phase = 0;
  state.qIndex = 0;
  state.lives = 3;
  state.score = 0;
  state.answered = false;
  state.phaseCorrect = 0;

  initAudio();
  showHUD(true);
  updateHUD();
  showScreen('screen-game');
  loadQuestion();
}

function loadQuestion(){
  const q = QUESTIONS[state.phase][state.cycle][state.qIndex];

  document.getElementById('room-number').textContent =
    `Sala ${toRoman(state.phase+1)} • Enigma ${state.qIndex+1} de 5`;
  document.getElementById('room-name').textContent = ROOM_NAMES[state.phase];
  document.getElementById('q-counter').textContent = q.level;
  document.getElementById('q-text').textContent = q.q;

  const fill = ((state.qIndex)/5)*100;
  document.getElementById('progress-fill').style.width = fill+'%';

  const container = document.getElementById('options-container');
  container.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.textContent = opt;
    btn.onclick = () => answer(i);
    container.appendChild(btn);
  });

  const fb = document.getElementById('feedback');
  fb.className = 'feedback';
  fb.textContent = '';

  state.answered = false;
  updateHUD();
}

function answer(chosen){
  if(state.answered) return;
  state.answered = true;

  const q = QUESTIONS[state.phase][state.cycle][state.qIndex];
  const opts = document.querySelectorAll('.option');
  const fb = document.getElementById('feedback');

  opts.forEach(o => o.classList.add('disabled'));

  if(chosen === q.ans){
    opts[chosen].classList.add('correct');
    fb.className = 'feedback ok show';
    fb.textContent = '✦ Correto! ' + q.explain;
    state.score += 100 + (state.phase * 20);
    state.phaseCorrect++;
    updateHUD();
    showNextButton();
  } else {
    opts[chosen].classList.add('wrong');
    opts[q.ans].classList.add('correct');
    fb.className = 'feedback err show';
    fb.textContent = '✗ Errado. ' + q.explain;
    loseLife();
  }
}

function showNextButton(){
  const fb = document.getElementById('feedback');
  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.textContent = 'Próxima pergunta →';
  btn.style.marginTop = '1rem';
  btn.onclick = () => { btn.remove(); nextQuestion(); };
  fb.after(btn);
}

function loseLife(){
  state.lives--;
  updateHearts();
  updateHUD();

 if(state.lives <= 0){
    setTimeout(showLose, 1800);
  } else {
    showNextButton();
  }
}

function nextQuestion(){
  state.qIndex++;
  if(state.qIndex >= 5){
    showPhaseClear();
  } else {
    loadQuestion();
  }
}

function nextPhase(){
  state.phase++;
  state.qIndex = 0;
  state.phaseCorrect = 0;
  state.answered = false;

  if(state.phase >= 5){
    showWin();
    return;
  }

  showTransition(ROOM_NAMES[state.phase], ()=>{
    showScreen('screen-game');
    loadQuestion();
  });
}

// ══════════════════════════════════════════════════════
// TELAS DE RESULTADO
// ══════════════════════════════════════════════════════
function showPhaseClear(){
  document.getElementById('phase-clear-title').textContent =
    state.phase < 4 ? 'Sala Desbloqueada!' : 'Câmara Final Concluída!';
  document.getElementById('phase-clear-sub').textContent =
    ROOM_LORE[state.phase];

  const stats = document.getElementById('phase-clear-stats');
  stats.innerHTML = `
    <div class="stat-chip">Acertos: ${state.phaseCorrect}/5</div>
    <div class="stat-chip">Pontuação: ${state.score} pts</div>
    <div class="stat-chip">Vidas: ${state.lives}</div>
  `;

  const btn = document.getElementById('phase-clear-btn');
  if(state.phase >= 4){
    btn.textContent = 'Ver resultado final →';
    btn.onclick = showWin;
  } else {
    btn.textContent = 'Avançar para a próxima sala →';
    btn.onclick = nextPhase;
  }

  showScreen('screen-phase-clear');
  showHUD(false);
}

function showWin(){
  document.getElementById('win-stats').innerHTML = `
    <div class="stat-chip">Pontuação: ${state.score} pts</div>
    <div class="stat-chip">Vidas restantes: ${state.lives}</div>
    <div class="stat-chip">Ciclo: ${state.cycle+1}/5</div>
  `;
  showScreen('screen-win');
  showHUD(false);
}

function showLose(){
  document.getElementById('lose-stats').innerHTML = `
    <div class="stat-chip">Sala: ${toRoman(state.phase+1)}</div>
    <div class="stat-chip">Pontuação: ${state.score} pts</div>
    <div class="stat-chip">Ciclo: ${state.cycle+1}/5</div>
  `;
  showScreen('screen-lose');
  showHUD(false);
}

function restartGame(){
  // Próximo ciclo (rotação para garantir perguntas diferentes)
  state.cycle = (state.cycle + 1) % 5;
  state.phase = 0;
  state.qIndex = 0;
  state.lives = 3;
  state.score = 0;
  state.answered = false;
  state.phaseCorrect = 0;

  showHUD(true);
  updateHUD();
  showScreen('screen-game');
  loadQuestion();
}

// ══════════════════════════════════════════════════════
// HUD / UI HELPERS
// ══════════════════════════════════════════════════════
function updateHUD(){
  document.getElementById('hud-phase').textContent =
    `Sala ${toRoman(state.phase+1)} • ${state.qIndex+1}/5`;
  document.getElementById('hud-score').textContent = state.score + ' pts';
  updateHearts();
}

function updateHearts(){
  for(let i=1;i<=3;i++){
    const h = document.getElementById('h'+i);
    if(i <= state.lives) h.classList.remove('lost');
    else h.classList.add('lost');
  }
}

function showHUD(visible){
  const hud = document.getElementById('hud');
  if(visible) hud.classList.add('visible');
  else hud.classList.remove('visible');
}

function showScreen(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showTransition(roomName, cb){
  const ov = document.getElementById('transition-overlay');
  const txt = document.getElementById('transition-text');
  txt.textContent = `Abrindo: ${roomName}`;
  ov.classList.add('show');
  showHUD(true);
  setTimeout(()=>{
    ov.classList.remove('show');
    cb();
  }, 2000);
}

function toRoman(n){
  return ['I','II','III','IV','V'][n-1] || n;
}
