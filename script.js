// ─── DADOS DOS ANIMAIS ────────────────────────────────────────────────────────
const ANIMALS = [
  {
    id: 'jacare',
    name: 'Jacaré-do-pantanal',
    img: 'assets/img/jacare.webp',
    audio: 'assets/audio/jacare.mp3',
    curiosity: 'O jacaré-do-pantanal pode viver mais de 70 anos. Suas tocas no período de seca funcionam como refúgios para dezenas de outras espécies, tornando-o um verdadeiro engenheiro do ecossistema.'
  },
  {
    id: 'arara-azul',
    name: 'Arara-azul',
    img: 'assets/img/arara-azul.webp',
    audio: 'assets/audio/arara-azul.mp3',
    curiosity: 'A arara-azul é a maior psitacídeo do mundo, com até 1 m de comprimento. Sua população no Pantanal saiu de menos de 3.000 indivíduos nos anos 90 para mais de 10.000 hoje, graças a projetos de conservação!'
  },
  {
    id: 'capivara',
    name: 'Capivara',
    img: 'assets/img/capivara.webp',
    audio: 'assets/audio/capivara.mp3',
    curiosity: 'A capivara é o maior roedor do mundo. Vive em grupos de até 20 indivíduos e pode ficar até 5 minutos submersa. No Pantanal é uma das presas favoritas das onças-pintadas.'
  },
  {
    id: 'tuiuiu',
    name: 'Tuiuiú',
    img: 'assets/img/tuiuiu.webp',
    audio: 'assets/audio/tuiuiu.mp3',
    curiosity: 'O tuiuiú é o símbolo do Pantanal. Com quase 1,5 m de altura e 2,8 m de envergadura, é a maior ave do Brasil. O casal permanece unido para toda a vida e retorna ao mesmo ninho a cada ano.'
  },
  {
    id: 'onca-pintada',
    name: 'Onça-pintada',
    img: 'assets/img/onca-pintada.webp',
    audio: 'assets/audio/onca-pintada.mp3',
    curiosity: 'O Pantanal abriga a maior concentração de onças-pintadas do mundo — cerca de 4.000 animais. É o maior felino das Américas e o terceiro maior do planeta, atrás apenas de leões e tigres.'
  },
  {
    id: 'onca-parda',
    name: 'Onça-parda',
    img: 'assets/img/onca-parda.webp',
    audio: 'assets/audio/onca-parda.mp3',
    curiosity: 'Também chamada de puma ou suçuarana, a onça-parda é o mamífero terrestre de maior distribuição no continente americano. Ao contrário da onça-pintada, ela não ruge — emite sons parecidos com miados e assobios.'
  },
  {
    id: 'lobo-guara',
    name: 'Lobo-guará',
    img: 'assets/img/lobo-guara.webp',
    audio: 'assets/audio/lobo-guara.mp3',
    curiosity: 'O lobo-guará é o maior canídeo da América do Sul. Suas longas patas são adaptações para enxergar por cima da vegetação do Cerrado e do Pantanal. É símbolo do Brasil e espécie vulnerável à extinção.'
  },
  {
    id: 'siriema',
    name: 'Seriema',
    img: 'assets/img/siriema.webp',
    audio: 'assets/audio/siriema.mp3',
    curiosity: 'O grito estridente da seriema pode ser ouvido a mais de 1 km de distância. É considerada parente distante das extintas aves do terror — predadores gigantes que dominaram a América do Sul há milhões de anos.'
  },
  {
    id: 'tucano',
    name: 'Tucano-toco',
    img: 'assets/img/tucano.webp',
    audio: 'assets/audio/tucano.mp3',
    curiosity: 'O enorme bico do tucano-toco não é pesado: é feito de queratina com estrutura óssea interna porosa. Ele funciona como termorregulador, ajudando o animal a controlar sua temperatura corporal.'
  }
];

const LEVELS = {
  facil:   { pairs: 4,  timeLimit: 120, bonusBase: 500  },
  medio:   { pairs: 6,  timeLimit: 180, bonusBase: 800  },
  dificil: { pairs: 9,  timeLimit: 300, bonusBase: 1500 }
};

// ─── ESTADO ───────────────────────────────────────────────────────────────────
const state = {
  level: 'facil',
  cards: [],
  flipped: [],
  matched: [],
  score: 0,
  tries: 0,
  timer: 0,
  timerInterval: null,
  locked: false,
};

// ─── ÁUDIO ────────────────────────────────────────────────────────────────────
let audioCtx = null;
const audioBuffers = {};   // cache de buffers decodificados
const audioElements = {};  // fallback via <audio>
let currentAudio = null;
let currentGain = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

/**
 * Pré-carrega todos os MPs via fetch+decodeAudioData.
 * Se falhar (CORS, arquivo ausente) cria elemento <audio> como fallback.
 */
async function preloadAudio() {
  const ctx = getAudioCtx();
  for (const animal of ANIMALS) {
    try {
      const res = await fetch(animal.audio);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      audioBuffers[animal.id] = await ctx.decodeAudioData(arrayBuffer);
    } catch {
      // Fallback silencioso: usa <audio>
      const el = new Audio(animal.audio);
      el.preload = 'auto';
      audioElements[animal.id] = el;
    }
  }
}

/** Toca o som do animal. Prioriza Web Audio API; cai para <audio> se necessário. */
function playAnimalAudio(animalId) {
  const ctx = getAudioCtx();

  // Para qualquer áudio anterior
  stopCurrentAudio();

  if (audioBuffers[animalId]) {
    const src = ctx.createBufferSource();
    const gainNode = ctx.createGain();

    src.buffer = audioBuffers[animalId];
    src.connect(gainNode);
    gainNode.connect(ctx.destination);

    src.start(0);

    currentAudio = src;
    currentGain = gainNode;

    // ⏱️ Para automaticamente em 7s (com fade leve)
    setTimeout(() => fadeOutCurrentAudio(0.5), 9000);

    return;
  }

  // Fallback <audio>
  if (audioElements[animalId]) {
    const el = audioElements[animalId];

    stopCurrentAudio();

    el.currentTime = 0;
    el.volume = 1;
    el.play().catch(() => {});

    currentAudio = el;

    setTimeout(() => fadeOutHTMLAudio(el, 0.5), 7000);
  }
}

function fadeOutCurrentAudio(duration = 0.5) {
  if (!currentGain || !audioCtx) return;

  const now = audioCtx.currentTime;

  currentGain.gain.setValueAtTime(currentGain.gain.value, now);
  currentGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  setTimeout(stopCurrentAudio, duration * 1000);
}

function fadeOutHTMLAudio(audio, duration = 0.5) {
  let steps = 10;
  let stepTime = (duration * 1000) / steps;

  let fade = setInterval(() => {
    if (audio.volume > 0.1) {
      audio.volume -= 0.1;
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 1;
      clearInterval(fade);
    }
  }, stepTime);
}

function stopCurrentAudio() {
  if (!currentAudio) return;

  try {
    if (currentAudio.stop) {
      currentAudio.stop();
    } else {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
  } catch {}

  currentAudio = null;
  currentGain = null;
}

function playMatchSound() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.18, t + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.4);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t + i * 0.12);
    osc.stop(t + i * 0.12 + 0.45);
  });
}

function playErrorSound() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  [220, 180].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.12, t + i * 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t + i * 0.15);
    osc.stop(t + i * 0.15 + 0.25);
  });
}

function playVictorySound() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.18, t + i * 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.14 + 0.5);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t + i * 0.14);
    osc.stop(t + i * 0.14 + 0.55);
  });
}

// ─── UTILITÁRIOS ──────────────────────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pad(n) { return String(n).padStart(2, '0'); }

function getCardEl(idx) {
  return document.querySelector(`[data-idx="${idx}"]`);
}

// ─── NAVEGAÇÃO DE TELAS ───────────────────────────────────────────────────────
function showGame() {
  document.getElementById('intro').style.display     = 'none';
  document.getElementById('grid-cards').style.display = 'none';
  document.getElementById('game').style.display      = 'block';
}

function showIntro() {
  clearInterval(state.timerInterval);
  closeFeedback();
  document.getElementById('game').style.display      = 'none';
  document.getElementById('intro').style.display     = 'block';
  document.getElementById('grid-cards').style.display = 'grid';
}

// ─── INICIALIZAÇÃO ────────────────────────────────────────────────────────────
function initGame() {
  clearInterval(state.timerInterval);

  const cfg = LEVELS[state.level];

  // Seleciona animais aleatórios para o nível
  const animals = shuffle(ANIMALS).slice(0, cfg.pairs);

  // Cria par: carta de imagem + carta de som
  const cards = [];
  animals.forEach(animal => {
    cards.push({ uid: `img_${animal.id}`, animalId: animal.id, type: 'image', animal });
    cards.push({ uid: `snd_${animal.id}`, animalId: animal.id, type: 'sound', animal });
  });

  state.cards    = shuffle(cards);
  state.flipped  = [];
  state.matched  = [];
  state.score    = 0;
  state.tries    = 0;
  state.timer    = 0;
  state.locked   = false;

  hideCuriosity();
  updateHUD();
  renderGrid();
  startTimer();
  updateLevelButtons();
}

function startGame() {
  // Inicializa AudioContext na primeira interação (exigência do browser)
  getAudioCtx();
  preloadAudio();
  showGame();
  initGame();
}

function restartGame() {
  closeFeedback();
  initGame();
}

function changeLevel(level) {
  state.level = level;
  initGame();
}

// ─── RENDER DO GRID ───────────────────────────────────────────────────────────
function renderGrid() {
  const grid = document.getElementById('grid');
  const cfg  = LEVELS[state.level];

  grid.className = cfg.pairs <= 6 ? 'grid-4' : 'grid-6';
  grid.innerHTML = '';

  state.cards.forEach((card, idx) => {
    const el = document.createElement('div');
    el.className = `memory-card${card.type === 'sound' ? ' sound-card' : ''}`;
    el.dataset.idx = idx;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');

    el.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">
          <svg viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M30 8 C16 20 8 36 14 52 C20 68 42 72 52 56 C62 40 56 18 44 13 C37 10 32 6 30 8Z"
                  stroke="#7ec87a" stroke-width="1.5"/>
            <path d="M30 18 C20 28 16 42 22 52 C28 62 42 62 48 52 C54 42 52 28 44 22 C38 18 32 16 30 18Z"
                  stroke="#7ec87a" stroke-width="1" opacity=".55"/>
            <circle cx="30" cy="40" r="4" stroke="#7ec87a" stroke-width="1"/>
          </svg>
        </div>
        <div class="card-face card-front">
          ${card.type === 'image'
            ? `<img src="${card.animal.img}" alt="${card.animal.name}" loading="lazy">
               <span class="card-name">${card.animal.name}</span>`
            : `<span class="card-sound-icon">🔊</span>`
          }
        </div>
      </div>
    `;

    el.addEventListener('click',   () => onCardClick(idx));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') onCardClick(idx); });

    grid.appendChild(el);
  });
}

// ─── LÓGICA DO JOGO ───────────────────────────────────────────────────────────
function onCardClick(idx) {
  if (state.locked)              return;
  if (state.matched.includes(idx)) return;
  if (state.flipped.includes(idx)) return;
  if (state.flipped.length >= 2)   return;

  const card = state.cards[idx];
  const el   = getCardEl(idx);

  el.classList.add('flipped');
  state.flipped.push(idx);

  if (card.type === 'sound') {
    el.classList.add('playing');
    playAnimalAudio(card.animalId);
    setTimeout(() => el.classList.remove('playing'), 1400);
  }

  if (state.flipped.length === 2) {
    checkMatch();
  }
}

function checkMatch() {
  state.tries++;
  const [a, b]  = state.flipped;
  const cardA   = state.cards[a];
  const cardB   = state.cards[b];
  const isMatch = cardA.animalId === cardB.animalId && cardA.type !== cardB.type;

  if (isMatch) {
    state.locked = true;
    fadeOutCurrentAudio(0.6);
    setTimeout(() => {
      getCardEl(a).classList.add('matched');
      getCardEl(b).classList.add('matched');
      state.matched.push(a, b);

      // Pontuação: base + bônus de tempo
      const timeBonus = Math.max(0, LEVELS[state.level].timeLimit - state.timer);
      state.score += 100 + Math.floor(timeBonus * 2);

      playMatchSound();
      showCuriosity(cardA.animal);

      state.flipped = [];
      state.locked  = false;
      updateHUD();

      if (state.matched.length === state.cards.length) {
        setTimeout(endGame, 700);
      }
    }, 500);

  } else {
    state.locked = true;

    setTimeout(() => {
      getCardEl(a).classList.add('wrong');
      getCardEl(b).classList.add('wrong');
      playErrorSound();

      setTimeout(() => {
        getCardEl(a).classList.remove('flipped', 'wrong');
        getCardEl(b).classList.remove('flipped', 'wrong');
        state.flipped = [];
        state.locked  = false;
        updateHUD();
      }, 600);
    }, 800);
  }

  updateHUD();
}

// ─── HUD ──────────────────────────────────────────────────────────────────────
function updateHUD() {
  const cfg    = LEVELS[state.level];
  const pairs  = state.matched.length / 2;
  const total  = state.cards.length   / 2;
  const m      = Math.floor(state.timer / 60);
  const s      = state.timer % 60;

  document.getElementById('score-value').textContent = state.score;
  document.getElementById('pairs-value').textContent = `${pairs}/${total}`;
  document.getElementById('tries-value').textContent = state.tries;

  const tv = document.getElementById('timer-value');
  tv.textContent = `${m}:${pad(s)}`;
  tv.classList.toggle('urgent', state.timer > cfg.timeLimit * 0.8);
}

function startTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    state.timer++;
    updateHUD();
  }, 1000);
}

function updateLevelButtons() {
  ['facil', 'medio', 'dificil'].forEach(l => {
    document.getElementById(`btn-${l}`).classList.toggle('active', l === state.level);
  });
}

// ─── CURIOSIDADES ─────────────────────────────────────────────────────────────
function showCuriosity(animal) {
  const box = document.getElementById('curiosity-box');
  document.getElementById('curiosity-animal').textContent = `${animal.name}`;
  document.getElementById('curiosity-text').textContent   = animal.curiosity;
  box.classList.add('visible');
}

function hideCuriosity() {
  document.getElementById('curiosity-box').classList.remove('visible');
}

// ─── FIM DE JOGO ──────────────────────────────────────────────────────────────
function endGame() {
  clearInterval(state.timerInterval);

  const cfg        = LEVELS[state.level];
  const timeBonus  = Math.max(0, cfg.timeLimit - state.timer);
  const finalScore = state.score + Math.floor(timeBonus * 3) + cfg.bonusBase;
  state.score      = finalScore;

  playVictorySound();

  const accuracy = Math.round((state.matched.length / 2) / state.tries * 100);
  const m        = Math.floor(state.timer / 60);
  const s        = state.timer % 60;

  document.getElementById('feedback-title').textContent = '🌿 Incrível!';
  document.getElementById('feedback-msg').innerHTML =
    `Concluído em ${m}:${pad(s)} &nbsp;·&nbsp; ${state.tries} tentativas &nbsp;·&nbsp; ${accuracy}% de precisão`;
  document.getElementById('feedback-score').textContent = finalScore;

  // Injeta rótulo "pontos" logo após o score (se ainda não existe)
  if (!document.getElementById('feedback-pts')) {
    const pts = document.createElement('p');
    pts.id          = 'feedback-pts';
    pts.textContent = 'pontos';
    pts.style.cssText = 'font-size:.8rem;color:rgba(245,240,232,.4);margin-bottom:1.6rem';
    document.getElementById('feedback-score').after(pts);
  }

  document.getElementById('overlay-bg').classList.add('visible');
  document.getElementById('feedback').classList.add('visible');
}

function closeFeedback() {
  document.getElementById('overlay-bg').classList.remove('visible');
  document.getElementById('feedback').classList.remove('visible');
}

// ─── WIRING — botões do HTML ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Intro → iniciar
  const startBtn = document.querySelector('#button .btn');
  if (startBtn) startBtn.addEventListener('click', startGame);

  // Nível
  document.getElementById('btn-facil')  .addEventListener('click', () => changeLevel('facil'));
  document.getElementById('btn-medio')  .addEventListener('click', () => changeLevel('medio'));
  document.getElementById('btn-dificil').addEventListener('click', () => changeLevel('dificil'));

  // Ações (referenciados por texto/posição dentro de .actions)
  const actionBtns = document.querySelectorAll('.actions .btn-secondary');
  if (actionBtns[0]) actionBtns[0].addEventListener('click', restartGame);
  if (actionBtns[1]) actionBtns[1].addEventListener('click', showIntro);

  // Modal fim de jogo
  const feedbackBtns = document.querySelectorAll('.feedback-actions button');
  if (feedbackBtns[0]) feedbackBtns[0].addEventListener('click', restartGame);
  if (feedbackBtns[1]) feedbackBtns[1].addEventListener('click', closeFeedback);

  // Fecha modal ao clicar no overlay
  document.getElementById('overlay-bg').addEventListener('click', closeFeedback);
});