const canvas = document.getElementById('orbit-canvas');
const ctx = canvas.getContext('2d');

const els = {
  themeToggle: document.getElementById('theme-toggle'),
  utilityIsland: document.querySelector('.utility-island'),
  shapePickerWrap: document.querySelector('.shape-picker-wrap'),
  shapeCurrent: document.getElementById('shape-current'),
  shapeCurrentName: document.getElementById('shape-current-name'),
  shapePrev: document.getElementById('shape-prev'),
  shapeNext: document.getElementById('shape-next'),
  searchTrigger: document.getElementById('search-trigger'),
  clock: document.getElementById('clock'),
  date: document.getElementById('date'),
  railStats: document.getElementById('rail-stats'),
  railLife: document.getElementById('rail-life'),
  lifeFill: document.getElementById('life-fill'),
  lifeValue: document.getElementById('life-value'),
  shapeWheel: document.getElementById('shape-wheel'),
  soundToggle: document.getElementById('sound-toggle'),
  autoShapeToggle: document.getElementById('auto-shape-toggle'),
  starField: document.getElementById('star-field'),
  searchCenter: document.querySelector('.search-center'),
  searchPill: document.querySelector('.search-pill'),
  searchInput: document.getElementById('search-input'),
  searchKbd: document.getElementById('search-kbd'),
  tooltip: document.getElementById('tooltip'),
  tooltipTitle: document.getElementById('tooltip-title'),
  tooltipDomain: document.getElementById('tooltip-domain'),
  tooltipHeat: document.getElementById('tooltip-heat'),
  tooltipDate: document.getElementById('tooltip-date'),
  contextMenu: document.getElementById('context-menu'),
  ctxTitle: document.getElementById('ctx-title'),
  ctxOpen: document.getElementById('ctx-open'),
  ctxCopy: document.getElementById('ctx-copy'),
  ctxReset: document.getElementById('ctx-reset'),
  ctxDelete: document.getElementById('ctx-delete'),
  ctxDeleteLabel: document.getElementById('ctx-delete-label'),
  toast: document.getElementById('toast')
};

/* ---------------- Life Countdown Constants (1989-12-06 -> 2069-12-06) ---------------- */
const LIFE_START_MS = new Date(1989, 11, 6, 0, 0, 0).getTime();
const LIFE_END_MS = new Date(2069, 11, 6, 0, 0, 0).getTime();
const LIFE_SPAN_MS = LIFE_END_MS - LIFE_START_MS;
const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/* ---------------- Web Audio Subtle Sound Engine ---------------- */
const SoundFX = (() => {
  let audioCtx = null;
  let enabled = localStorage.getItem('bg_sound_enabled') !== 'false';

  function getCtx() {
    if (!enabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      localStorage.setItem('bg_sound_enabled', String(enabled));
      if (enabled) this.search();
      return enabled;
    },

    open(tier = 'mid') {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const baseFreq = tier === 'hero' ? 520 : tier === 'mid' ? 640 : 760;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.08);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    },

    dissolve() {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const dur = 0.42;

      const bufferSize = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.1, now);
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + dur);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);
      noise.stop(now + dur);

      const osc = ac.createOscillator();
      const oscGain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.22);
      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(0.025, now + 0.015);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(oscGain);
      oscGain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    },

    drop() {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.06);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    },

    search() {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    },

    tick() {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.018);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.025);
    },

    theme(toDark) {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(toDark ? 520 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(toDark ? 290 : 580, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  };
})();

/* ---------------- 32 Centered Constellation Shapes ---------------- */
const SHAPE_GROUPS = [
  { label: 'Poetic', start: 0, end: 8 },
  { label: 'Chinese Zodiac', start: 8, end: 20 },
  { label: 'Constellations', start: 20, end: 32 }
];

const SHAPES = [
  // ===== Minimalist & Poetic (8) =====
  {
    id: 'crane', name: 'Crane',
    paths: [
      [[0.10, 0.36], [0.28, 0.22], [0.46, 0.44], [0.64, 0.20], [0.88, 0.28]],
      [[0.20, 0.62], [0.40, 0.52], [0.54, 0.48], [0.74, 0.56], [0.90, 0.68]],
      [[0.54, 0.48], [0.64, 0.72], [0.78, 0.84]],
      [[0.40, 0.52], [0.30, 0.74]]
    ]
  },
  {
    id: 'mountains', name: 'Mountains',
    paths: [
      [[0.08, 0.56], [0.26, 0.28], [0.40, 0.46], [0.56, 0.16], [0.74, 0.44], [0.92, 0.56]],
      [[0.18, 0.56], [0.34, 0.38], [0.50, 0.52], [0.68, 0.34], [0.84, 0.56]],
      [[0.14, 0.68], [0.36, 0.64], [0.56, 0.72], [0.76, 0.66], [0.88, 0.70]],
      [[0.26, 0.80], [0.50, 0.84], [0.74, 0.80]]
    ]
  },
  {
    id: 'sailboat', name: 'Sailboat',
    paths: [
      [[0.50, 0.12], [0.50, 0.70]],
      [[0.50, 0.14], [0.22, 0.56], [0.50, 0.58]],
      [[0.50, 0.22], [0.74, 0.56], [0.50, 0.58]],
      [[0.16, 0.68], [0.30, 0.84], [0.70, 0.84], [0.84, 0.68], [0.16, 0.68]]
    ]
  },
  {
    id: 'crescent', name: 'Crescent',
    paths: [
      [[0.66, 0.14], [0.42, 0.16], [0.24, 0.32], [0.18, 0.52], [0.26, 0.74], [0.46, 0.86], [0.70, 0.82]],
      [[0.66, 0.14], [0.48, 0.28], [0.40, 0.48], [0.48, 0.70], [0.70, 0.82]],
      [[0.60, 0.44], [0.74, 0.36], [0.86, 0.46], [0.74, 0.56], [0.60, 0.44]]
    ]
  },
  {
    id: 'hourglass', name: 'Hourglass',
    paths: [
      [[0.22, 0.14], [0.78, 0.14], [0.50, 0.50], [0.22, 0.86], [0.78, 0.86]],
      [[0.22, 0.14], [0.50, 0.50], [0.78, 0.86]],
      [[0.50, 0.34], [0.50, 0.74]]
    ]
  },
  {
    id: 'infinity', name: 'Infinity',
    paths: [
      [
        [0.50, 0.50], [0.36, 0.26], [0.18, 0.26], [0.10, 0.44], [0.16, 0.68], [0.34, 0.72],
        [0.50, 0.50],
        [0.66, 0.28], [0.84, 0.32], [0.90, 0.56], [0.82, 0.74], [0.64, 0.74], [0.50, 0.50]
      ]
    ]
  },
  {
    id: 'cloud', name: 'Cloud',
    paths: [
      [[0.12, 0.54], [0.22, 0.32], [0.38, 0.36], [0.52, 0.18], [0.70, 0.30], [0.86, 0.44], [0.74, 0.64], [0.50, 0.60], [0.28, 0.68], [0.12, 0.54]],
      [[0.32, 0.48], [0.50, 0.42], [0.68, 0.50]],
      [[0.22, 0.80], [0.48, 0.76], [0.76, 0.82]]
    ]
  },
  {
    id: 'butterfly', name: 'Butterfly',
    paths: [
      [[0.44, 0.16], [0.50, 0.30], [0.50, 0.76]],
      [[0.56, 0.16], [0.50, 0.30]],
      [[0.50, 0.38], [0.30, 0.18], [0.12, 0.24], [0.14, 0.48], [0.36, 0.54], [0.18, 0.68], [0.26, 0.84], [0.46, 0.66], [0.50, 0.54]],
      [[0.50, 0.38], [0.70, 0.18], [0.88, 0.24], [0.86, 0.48], [0.64, 0.54], [0.82, 0.68], [0.74, 0.84], [0.54, 0.66], [0.50, 0.54]]
    ]
  },

  // ===== Chinese Zodiac (12) =====
  {
    id: 'rat', name: 'Rat',
    paths: [
      [[0.12, 0.56], [0.24, 0.40], [0.42, 0.32], [0.62, 0.36], [0.76, 0.52], [0.68, 0.70], [0.42, 0.72], [0.22, 0.66], [0.12, 0.56]],
      [[0.28, 0.38], [0.24, 0.18], [0.40, 0.20], [0.38, 0.34]],
      [[0.76, 0.54], [0.90, 0.48], [0.90, 0.28], [0.76, 0.22]]
    ]
  },
  {
    id: 'ox', name: 'Ox',
    paths: [
      [[0.18, 0.34], [0.10, 0.18], [0.26, 0.26], [0.38, 0.16], [0.34, 0.34]],
      [[0.18, 0.34], [0.14, 0.52], [0.28, 0.60], [0.34, 0.34]],
      [[0.34, 0.34], [0.54, 0.32], [0.78, 0.38], [0.84, 0.58], [0.80, 0.82]],
      [[0.28, 0.60], [0.32, 0.82]],
      [[0.30, 0.62], [0.56, 0.62], [0.76, 0.64]]
    ]
  },
  {
    id: 'tiger', name: 'Tiger',
    paths: [
      [[0.14, 0.42], [0.20, 0.24], [0.34, 0.30], [0.56, 0.34], [0.76, 0.38], [0.82, 0.62], [0.78, 0.84]],
      [[0.14, 0.42], [0.26, 0.52], [0.22, 0.82]],
      [[0.26, 0.58], [0.52, 0.56], [0.74, 0.62]],
      [[0.76, 0.38], [0.90, 0.26], [0.86, 0.12]]
    ]
  },
  {
    id: 'rabbit', name: 'Rabbit',
    paths: [
      [[0.32, 0.38], [0.22, 0.14], [0.34, 0.16], [0.38, 0.36]],
      [[0.40, 0.36], [0.46, 0.12], [0.54, 0.20], [0.46, 0.38]],
      [[0.32, 0.38], [0.20, 0.52], [0.28, 0.72], [0.52, 0.78], [0.76, 0.72], [0.80, 0.50], [0.64, 0.38], [0.46, 0.38]],
      [[0.80, 0.62], [0.88, 0.58], [0.84, 0.70]]
    ]
  },
  {
    id: 'dragon', name: 'Dragon',
    paths: [
      [[0.12, 0.28], [0.26, 0.18], [0.38, 0.30], [0.26, 0.48], [0.42, 0.62], [0.58, 0.44], [0.74, 0.58], [0.86, 0.40], [0.76, 0.20], [0.56, 0.22]],
      [[0.20, 0.20], [0.14, 0.10]],
      [[0.28, 0.18], [0.28, 0.08]],
      [[0.42, 0.62], [0.34, 0.80], [0.50, 0.82]],
      [[0.74, 0.58], [0.76, 0.80]]
    ]
  },
  {
    id: 'snake', name: 'Snake',
    paths: [
      [[0.22, 0.24], [0.42, 0.18], [0.68, 0.22], [0.76, 0.40], [0.54, 0.48], [0.28, 0.52], [0.22, 0.70], [0.44, 0.82], [0.72, 0.78], [0.86, 0.64]],
      [[0.22, 0.24], [0.12, 0.20]],
      [[0.22, 0.24], [0.12, 0.30]]
    ]
  },
  {
    id: 'horse', name: 'Horse',
    paths: [
      [[0.14, 0.40], [0.24, 0.18], [0.36, 0.16], [0.44, 0.38], [0.68, 0.36], [0.82, 0.44]],
      [[0.14, 0.40], [0.26, 0.46], [0.34, 0.38]],
      [[0.38, 0.46], [0.26, 0.84]],
      [[0.44, 0.58], [0.42, 0.84]],
      [[0.38, 0.58], [0.72, 0.58], [0.70, 0.84]],
      [[0.82, 0.44], [0.84, 0.84]],
      [[0.82, 0.44], [0.92, 0.58], [0.88, 0.76]]
    ]
  },
  {
    id: 'goat', name: 'Goat',
    paths: [
      [[0.24, 0.34], [0.16, 0.18], [0.28, 0.16], [0.34, 0.28]],
      [[0.24, 0.34], [0.16, 0.50], [0.28, 0.58], [0.38, 0.36]],
      [[0.38, 0.36], [0.60, 0.34], [0.78, 0.42], [0.80, 0.64], [0.74, 0.84]],
      [[0.30, 0.58], [0.30, 0.84]],
      [[0.30, 0.62], [0.54, 0.62], [0.76, 0.64]]
    ]
  },
  {
    id: 'monkey', name: 'Monkey',
    paths: [
      [[0.26, 0.28], [0.38, 0.16], [0.50, 0.26], [0.44, 0.40], [0.30, 0.38], [0.26, 0.28]],
      [[0.44, 0.40], [0.60, 0.44], [0.68, 0.62], [0.56, 0.84]],
      [[0.34, 0.42], [0.20, 0.62], [0.32, 0.82]],
      [[0.68, 0.62], [0.84, 0.54], [0.88, 0.30], [0.74, 0.22]]
    ]
  },
  {
    id: 'rooster', name: 'Rooster',
    paths: [
      [[0.26, 0.26], [0.32, 0.14], [0.38, 0.22], [0.44, 0.14], [0.46, 0.28]],
      [[0.26, 0.26], [0.18, 0.34], [0.28, 0.42], [0.28, 0.60], [0.46, 0.72], [0.68, 0.68], [0.76, 0.48], [0.52, 0.42], [0.46, 0.28]],
      [[0.76, 0.48], [0.88, 0.26], [0.78, 0.18], [0.66, 0.34]],
      [[0.46, 0.72], [0.44, 0.88]],
      [[0.58, 0.70], [0.62, 0.88]]
    ]
  },
  {
    id: 'dog', name: 'Dog',
    paths: [
      [[0.16, 0.38], [0.24, 0.24], [0.36, 0.26], [0.40, 0.40], [0.24, 0.46], [0.16, 0.38]],
      [[0.30, 0.24], [0.34, 0.12], [0.38, 0.24]],
      [[0.40, 0.38], [0.64, 0.38], [0.78, 0.48], [0.78, 0.84]],
      [[0.34, 0.46], [0.30, 0.84]],
      [[0.34, 0.62], [0.56, 0.60], [0.76, 0.62]],
      [[0.78, 0.48], [0.90, 0.32]]
    ]
  },
  {
    id: 'pig', name: 'Pig',
    paths: [
      [[0.16, 0.52], [0.24, 0.32], [0.44, 0.24], [0.68, 0.26], [0.82, 0.42], [0.82, 0.64], [0.66, 0.76], [0.38, 0.76], [0.20, 0.66], [0.16, 0.52]],
      [[0.28, 0.32], [0.26, 0.18], [0.38, 0.24]],
      [[0.34, 0.76], [0.34, 0.88]],
      [[0.66, 0.76], [0.68, 0.88]],
      [[0.82, 0.50], [0.90, 0.46], [0.88, 0.56]]
    ]
  },

  // ===== Western Constellations (12) =====
  {
    id: 'aries', name: 'Aries',
    paths: [
      [[0.14, 0.30], [0.42, 0.36], [0.68, 0.48], [0.84, 0.68]],
      [[0.42, 0.36], [0.34, 0.56], [0.52, 0.72], [0.84, 0.68]]
    ]
  },
  {
    id: 'taurus', name: 'Taurus',
    paths: [
      [[0.14, 0.20], [0.36, 0.36], [0.52, 0.50], [0.38, 0.64], [0.18, 0.78]],
      [[0.52, 0.50], [0.74, 0.34], [0.88, 0.22]],
      [[0.52, 0.50], [0.72, 0.66], [0.86, 0.78]]
    ]
  },
  {
    id: 'gemini', name: 'Gemini',
    paths: [
      [[0.30, 0.16], [0.34, 0.44], [0.28, 0.72], [0.20, 0.86]],
      [[0.68, 0.16], [0.64, 0.44], [0.70, 0.72], [0.78, 0.86]],
      [[0.30, 0.16], [0.68, 0.16]],
      [[0.34, 0.44], [0.50, 0.50], [0.64, 0.44]]
    ]
  },
  {
    id: 'cancer', name: 'Cancer',
    paths: [
      [[0.48, 0.16], [0.48, 0.46], [0.22, 0.76]],
      [[0.48, 0.46], [0.76, 0.74]],
      [[0.48, 0.46], [0.24, 0.34]],
      [[0.48, 0.46], [0.74, 0.32]]
    ]
  },
  {
    id: 'leo', name: 'Leo',
    paths: [
      [[0.30, 0.22], [0.20, 0.18], [0.16, 0.34], [0.28, 0.42], [0.30, 0.62]],
      [[0.28, 0.42], [0.56, 0.42], [0.84, 0.50], [0.62, 0.70], [0.30, 0.62]]
    ]
  },
  {
    id: 'virgo', name: 'Virgo',
    paths: [
      [[0.16, 0.32], [0.38, 0.36], [0.56, 0.22], [0.76, 0.30]],
      [[0.38, 0.36], [0.54, 0.52], [0.76, 0.48], [0.86, 0.68]],
      [[0.54, 0.52], [0.36, 0.70], [0.18, 0.78]],
      [[0.54, 0.52], [0.62, 0.80]]
    ]
  },
  {
    id: 'libra', name: 'Libra',
    paths: [
      [[0.50, 0.16], [0.24, 0.44], [0.50, 0.58], [0.76, 0.44], [0.50, 0.16]],
      [[0.24, 0.44], [0.18, 0.76], [0.34, 0.82]],
      [[0.76, 0.44], [0.82, 0.76], [0.66, 0.82]]
    ]
  },
  {
    id: 'scorpio', name: 'Scorpio',
    paths: [
      [[0.18, 0.22], [0.28, 0.36], [0.20, 0.52]],
      [[0.14, 0.38], [0.28, 0.36], [0.50, 0.44], [0.68, 0.56], [0.76, 0.76], [0.62, 0.86], [0.46, 0.78], [0.52, 0.68]]
    ]
  },
  {
    id: 'sagittarius', name: 'Sagittarius',
    paths: [
      [[0.26, 0.34], [0.50, 0.18], [0.72, 0.34], [0.68, 0.66], [0.32, 0.66], [0.26, 0.34]],
      [[0.26, 0.34], [0.12, 0.52], [0.32, 0.66]],
      [[0.72, 0.34], [0.88, 0.44], [0.84, 0.68], [0.68, 0.66]],
      [[0.22, 0.78], [0.50, 0.50], [0.82, 0.20]]
    ]
  },
  {
    id: 'capricorn', name: 'Capricorn',
    paths: [
      [[0.16, 0.28], [0.40, 0.42], [0.64, 0.40], [0.86, 0.24], [0.74, 0.58], [0.52, 0.82], [0.28, 0.62], [0.16, 0.28]]
    ]
  },
  {
    id: 'aquarius', name: 'Aquarius',
    paths: [
      [[0.20, 0.28], [0.36, 0.18], [0.52, 0.30], [0.68, 0.18], [0.84, 0.28]],
      [[0.14, 0.52], [0.32, 0.42], [0.50, 0.54], [0.68, 0.44], [0.86, 0.54]],
      [[0.18, 0.76], [0.38, 0.68], [0.56, 0.78], [0.76, 0.70]]
    ]
  },
  {
    id: 'pisces', name: 'Pisces',
    paths: [
      [[0.16, 0.34], [0.24, 0.22], [0.34, 0.34], [0.24, 0.42], [0.16, 0.34]],
      [[0.28, 0.40], [0.40, 0.62], [0.52, 0.80], [0.66, 0.58], [0.80, 0.34]],
      [[0.80, 0.34], [0.72, 0.20], [0.88, 0.20], [0.80, 0.34]]
    ]
  }
];

const state = {
  theme: localStorage.getItem('bg_theme') === 'dark' ? 'dark' : 'light',
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  stars: [],
  byFolder: {},
  shapeEdges: [],
  shapePaths: [],
  particles: [],
  orbitAlpha: 1,
  isShuffling: false,
  shuffleEndTimer: null,
  orbitRevealTimer: null,
  clockSlots: [],
  lastDigits: '',
  lastDateStr: '',
  lastLifeTooltipDay: -1,
  clockTimer: null,
  lifeTimer: null,
  currentPeriodKey: -1,
  currentShapeIndex: 0,
  currentShape: SHAPES[0],
  autoShape: localStorage.getItem('bg_auto_shape') === 'true',
  preferredShapeIndex:
    localStorage.getItem('bg_shape_index') === null
      ? NaN
      : Number(localStorage.getItem('bg_shape_index')),
  wheelItems: [],
  searchOpen: false,
  query: '',
  isComposing: false,
  matchedStars: [],
  selectedIndex: 0,
  hoveredStar: null,
  hoverTimer: null,
  draggingStar: null,
  contextStar: null,
  confirmingDelete: false,
  bookmarkSyncTimer: null,
  isImportingBookmarks: false,
  isReloadingBookmarks: false,
  needsBookmarkReload: false,
  pendingInternalRemovals: new Set(),
  rafId: null
};

/* ---------------- Light / Dark Theme with Circular Ripple Transition ---------------- */
function applyThemeDOM(theme) {
  state.theme = theme;
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  localStorage.setItem('bg_theme', theme);
  if (els.themeToggle) {
    els.themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    els.themeToggle.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }
}

function switchTheme(nextTheme, originEl) {
  if (nextTheme === state.theme) return;
  SoundFX.theme(nextTheme === 'dark');

  const rect = originEl
    ? originEl.getBoundingClientRect()
    : els.themeToggle.getBoundingClientRect();
  const x = rect.left + rect.width * 0.5;
  const y = rect.top + rect.height * 0.5;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  if (
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const transition = document.startViewTransition(() => {
      applyThemeDOM(nextTheme);
      drawScene(performance.now());
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${Math.ceil(endRadius)}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 540,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    });
  } else {
    applyThemeDOM(nextTheme);
    drawScene(performance.now());
  }
}

function initThemeToggle() {
  applyThemeDOM(state.theme);
  if (!els.themeToggle) return;

  els.themeToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    switchTheme(state.theme === 'dark' ? 'light' : 'dark', els.themeToggle);
  });
}

/* ---------------- Real-Time Flowing Life Countdown ---------------- */
function updateLifeCountdown(forceMeta = false) {
  if (!els.lifeValue || !els.lifeFill) return;
  const now = Date.now();
  const remainingMs = Math.max(0, LIFE_END_MS - now);
  const remainingYears = remainingMs / MS_PER_YEAR;
  const elapsedPct = Math.min(100, Math.max(0, ((now - LIFE_START_MS) / LIFE_SPAN_MS) * 100));

  els.lifeValue.textContent = remainingYears.toFixed(8);
  els.lifeFill.style.width = `${elapsedPct.toFixed(4)}%`;

  const remainingDays = Math.floor(remainingMs / MS_PER_DAY);
  if (forceMeta || remainingDays !== state.lastLifeTooltipDay) {
    state.lastLifeTooltipDay = remainingDays;
    els.railLife.title = `${remainingDays.toLocaleString('en-US')} days left · ${elapsedPct.toFixed(1)}% elapsed (1989–2069)`;
  }
}

function startLifeCountdown() {
  updateLifeCountdown(true);
  clearInterval(state.lifeTimer);
  state.lifeTimer = setInterval(() => {
    if (!document.hidden) updateLifeCountdown(false);
  }, 100);
}

/* ---------------- Mechanical Rolling-Digit Clock & Period ---------------- */
function getTimePeriodInfo(now = new Date()) {
  const shiftedMs = now.getTime() + 3600 * 1000;
  const periodSerial = Math.floor(shiftedMs / (2 * 3600 * 1000));
  const shapeIndex = periodSerial % SHAPES.length;
  return {
    serial: periodSerial,
    shapeIndex,
    shape: SHAPES[shapeIndex]
  };
}

function initRollingClock() {
  els.clock.innerHTML = '';
  state.clockSlots = [];

  const hm = document.createElement('span');
  hm.className = 'clock-hm';

  const sec = document.createElement('span');
  sec.className = 'clock-sec';

  const createSlot = () => {
    const slot = document.createElement('span');
    slot.className = 'digit-slot';
    const val = document.createElement('span');
    val.className = 'digit-val';
    val.textContent = '0';
    slot.appendChild(val);
    state.clockSlots.push(slot);
    return slot;
  };

  const colon = document.createElement('span');
  colon.className = 'clock-colon';
  colon.textContent = ':';

  hm.append(createSlot(), createSlot(), colon, createSlot(), createSlot());
  sec.append(createSlot(), createSlot());
  els.clock.append(hm, sec);
}

function rollDigitSlot(slot, nextChar, animate = true) {
  if (!animate || document.hidden) {
    slot.innerHTML = '';
    const val = document.createElement('span');
    val.className = 'digit-val';
    val.textContent = nextChar;
    slot.appendChild(val);
    return;
  }

  slot.querySelectorAll('.digit-val.is-leaving').forEach((n) => n.remove());
  const current = slot.querySelector('.digit-val');

  const next = document.createElement('span');
  next.className = 'digit-val is-entering';
  next.textContent = nextChar;
  slot.appendChild(next);

  next.offsetHeight;

  if (current) {
    current.classList.add('is-leaving');
    setTimeout(() => current.remove(), 340);
  }
  next.classList.remove('is-entering');
}

function updateClockAndPeriod(instant = false) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const digits = `${hh}${mm}${ss}`;

  if (digits !== state.lastDigits) {
    const animate = !instant && state.lastDigits !== '' && !document.hidden;
    const changed = [];
    for (let i = 5; i >= 0; i--) {
      if (digits[i] !== state.lastDigits[i]) {
        changed.push(i);
      }
    }

    changed.forEach((pos, order) => {
      const slot = state.clockSlots[pos];
      if (!slot) return;
      if (!animate || order === 0) {
        rollDigitSlot(slot, digits[pos], animate);
      } else {
        setTimeout(() => rollDigitSlot(slot, digits[pos], true), order * 32);
      }
    });

    state.lastDigits = digits;
  }

  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  if (dateStr !== state.lastDateStr) {
    els.date.textContent = dateStr;
    state.lastDateStr = dateStr;
  }

  const info = getTimePeriodInfo(now);
  if (state.currentPeriodKey !== info.serial) {
    const isInitial = state.currentPeriodKey === -1;
    state.currentPeriodKey = info.serial;

    if (isInitial) {
      const saved =
        Number.isInteger(state.preferredShapeIndex) &&
        state.preferredShapeIndex >= 0 &&
        state.preferredShapeIndex < SHAPES.length
          ? state.preferredShapeIndex
          : info.shapeIndex;
      const idx = state.autoShape ? info.shapeIndex : saved;
      state.currentShapeIndex = idx;
      state.currentShape = SHAPES[idx];
    } else if (state.autoShape && state.stars.length > 0) {
      scrollWheelTo(info.shapeIndex, true);
    }
  }
}

function scheduleNextClockTick() {
  clearTimeout(state.clockTimer);
  const delay = 1000 - (Date.now() % 1000) + 12;
  state.clockTimer = setTimeout(() => {
    updateClockAndPeriod(false);
    scheduleNextClockTick();
  }, delay);
}

/* ---------------- Formatting & Storage ---------------- */
function formatAddedDate(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `Added ${y}-${m}-${day}`;
}

function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getFaviconUrl(pageUrl) {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
    const u = new URL(chrome.runtime.getURL('/_favicon/'));
    u.searchParams.set('pageUrl', pageUrl);
    u.searchParams.set('size', '64');
    return u.toString();
  }
  return '';
}

function getLocalClicks() {
  try {
    return JSON.parse(localStorage.getItem('bg_star_clicks') || '{}');
  } catch {
    return {};
  }
}

function recordClick(url) {
  const clicks = getLocalClicks();
  clicks[url] = (clicks[url] || 0) + 1;
  localStorage.setItem('bg_star_clicks', JSON.stringify(clicks));
}

function getCustomPositions() {
  try {
    return JSON.parse(localStorage.getItem('bg_custom_pos') || '{}');
  } catch {
    return {};
  }
}

function saveCustomPosition(url, x, y) {
  const pos = getCustomPositions();
  pos[url] = { rx: x / state.width, ry: y / state.height };
  localStorage.setItem('bg_custom_pos', JSON.stringify(pos));
}

function removeCustomPosition(url) {
  const pos = getCustomPositions();
  delete pos[url];
  localStorage.setItem('bg_custom_pos', JSON.stringify(pos));
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1700);
}

function updateRailStats() {
  const folderCount = new Set(state.stars.map((s) => s.folder)).size;
  els.railStats.textContent = `${pluralize(state.stars.length, 'star')} · ${pluralize(folderCount, 'cluster')}`;
}

function updateSoundToggleUI() {
  const on = SoundFX.isEnabled();
  els.soundToggle.classList.toggle('is-muted', !on);
  els.soundToggle.title = on ? 'Mute sound' : 'Enable sound';
  els.soundToggle.setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound');
  els.soundToggle.setAttribute('aria-pressed', String(on));
}

function initSoundToggle() {
  updateSoundToggleUI();
  els.soundToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const on = SoundFX.toggle();
    updateSoundToggleUI();
    showToast(on ? 'Sound enabled' : 'Sound muted');
  });
}

function initAutoShapeToggle() {
  const toggle = els.autoShapeToggle;
  if (!toggle) return;

  function update() {
    toggle.classList.toggle('is-active', state.autoShape);
    toggle.setAttribute('aria-pressed', String(state.autoShape));
    toggle.title = state.autoShape
      ? 'Auto-rotate constellation: On (every 2h)'
      : 'Auto-rotate constellation: Off (fixed)';
  }

  update();
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    state.autoShape = !state.autoShape;
    localStorage.setItem('bg_auto_shape', String(state.autoShape));
    update();
    showToast(state.autoShape ? 'Auto-rotate enabled (every 2h)' : 'Constellation locked');
  });
}

/* ---------------- Synchronized Star Shuffle & Orbit Fade ---------------- */
function runStarShuffle(updateStarsFn) {
  clearTimeout(state.shuffleEndTimer);
  clearTimeout(state.orbitRevealTimer);

  state.isShuffling = true;
  state.orbitAlpha = 0;

  els.starField.classList.add('is-shuffling');
  layoutStars();
  if (typeof updateStarsFn === 'function') {
    updateStarsFn();
  } else {
    state.stars.forEach((s) => {
      if (!s.el) return;
      s.el.style.left = `${s.x}px`;
      s.el.style.top = `${s.y}px`;
      s.el.style.setProperty('--size', `${s.size}px`);
      s.el.classList.toggle('is-labeled', Boolean(s.showLabel));
    });
  }

  state.orbitRevealTimer = setTimeout(() => {
    state.isShuffling = false;
  }, 380);

  state.shuffleEndTimer = setTimeout(() => {
    els.starField.classList.remove('is-shuffling');
  }, 600);
}

/* ---------------- Categorized Constellation Selector ---------------- */
function applyShapeMorph(shapeIndex, clearCustom = true) {
  const safeIdx = Math.max(0, Math.min(SHAPES.length - 1, shapeIndex));
  if (state.currentShape === SHAPES[safeIdx] && state.stars.length > 0 && state.shapeEdges.length > 0) {
    return;
  }

  state.currentShapeIndex = safeIdx;
  state.currentShape = SHAPES[safeIdx];
  state.preferredShapeIndex = safeIdx;
  localStorage.setItem('bg_shape_index', String(safeIdx));

  if (!state.stars.length) return;
  if (clearCustom) localStorage.removeItem('bg_custom_pos');

  runStarShuffle();
}

function updateShapeName(index) {
  if (els.shapeCurrentName) {
    els.shapeCurrentName.textContent = SHAPES[index].name;
  }
}

function highlightWheelItem(index) {
  state.wheelItems.forEach((el, i) => {
    el.classList.toggle('is-active', i === index);
    el.setAttribute('aria-pressed', String(i === index));
  });
  updateShapeName(index);
}

function scrollWheelTo(index, smooth = true) {
  const idx = (index + SHAPES.length) % SHAPES.length;
  if (idx !== state.currentShapeIndex) {
    applyShapeMorph(idx, true);
    if (smooth) SoundFX.tick();
  }
  highlightWheelItem(idx);
}

function setShapeMenuOpen(open, returnFocus = false) {
  els.shapeWheel.hidden = !open;
  els.shapeCurrent.setAttribute('aria-expanded', String(open));
  if (open) {
    state.wheelItems[state.currentShapeIndex]?.focus({ preventScroll: true });
  } else if (returnFocus) {
    els.shapeCurrent.focus({ preventScroll: true });
  }
}

function initShapeWheel(initialIndex) {
  els.shapeWheel.replaceChildren();
  state.wheelItems = new Array(SHAPES.length);
  const frag = document.createDocumentFragment();

  SHAPE_GROUPS.forEach((group) => {
    const header = document.createElement('div');
    header.className = 'shape-group-label';
    header.textContent = group.label;
    frag.appendChild(header);

    for (let idx = group.start; idx < group.end; idx++) {
      const shape = SHAPES[idx];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'shape-item';
      item.textContent = shape.name;
      item.addEventListener('click', () => {
        scrollWheelTo(idx);
        setShapeMenuOpen(false, true);
      });
      state.wheelItems[idx] = item;
      frag.appendChild(item);
    }
  });

  els.shapeWheel.appendChild(frag);
  highlightWheelItem(initialIndex);

  els.shapeCurrent.addEventListener('click', () => setShapeMenuOpen(els.shapeWheel.hidden));
  els.shapePrev.addEventListener('click', () => {
    setShapeMenuOpen(false);
    scrollWheelTo(state.currentShapeIndex - 1);
  });
  els.shapeNext.addEventListener('click', () => {
    setShapeMenuOpen(false);
    scrollWheelTo(state.currentShapeIndex + 1);
  });

  els.searchTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.searchOpen) {
      closeSearch();
    } else {
      setShapeMenuOpen(false);
      openSearch();
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (!els.shapeWheel.hidden && !e.target.closest('.shape-picker-wrap')) {
      setShapeMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!els.shapeWheel.hidden && e.key === 'Escape') {
      e.preventDefault();
      setShapeMenuOpen(false, true);
    }
  });

  els.shapeCurrent.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      scrollWheelTo(state.currentShapeIndex + (e.deltaY > 0 ? 1 : -1));
    },
    { passive: false }
  );
}

/* ---------------- Bookmarks & Visit Frequency ---------------- */
function flattenBookmarks(nodes, folderName = 'Bookmarks', list = []) {
  for (const node of nodes) {
    if (node.url) {
      list.push({
        id: node.id,
        title: node.title || getDomain(node.url),
        url: node.url,
        domain: getDomain(node.url),
        folder: folderName,
        dateAdded: node.dateAdded || null
      });
    } else if (node.children) {
      const nextFolder = node.title && node.id !== '0' ? node.title : folderName;
      flattenBookmarks(node.children, nextFolder, list);
    }
  }
  return list;
}

function loadHistoryMap() {
  return new Promise((resolve) => {
    if (!chrome.history) return resolve({});
    chrome.history.search({ text: '', maxResults: 5000, startTime: 0 }, (items) => {
      const map = {};
      (items || []).forEach((item) => {
        if (!item.url) return;
        const count = item.visitCount || 0;
        map[item.url] = (map[item.url] || 0) + count;
        const domain = getDomain(item.url);
        map[`domain:${domain}`] = (map[`domain:${domain}`] || 0) + count;
      });
      resolve(map);
    });
  });
}

/* ---------------- Particle Dissolve Effect ---------------- */
function spawnDissolveParticles(star) {
  const palette = [
    '5, 150, 105',
    '16, 185, 129',
    '52, 211, 153',
    '100, 116, 139',
    '148, 163, 184'
  ];

  const count = 34;
  const spreadR = star.size * 0.48;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * spreadR;
    const speed = 0.5 + Math.random() * 1.9;

    state.particles.push({
      x: star.x + Math.cos(angle) * dist,
      y: star.y + Math.sin(angle) * dist,
      vx: Math.cos(angle) * speed + 0.45 + Math.random() * 0.75,
      vy: Math.sin(angle) * speed - 0.55 - Math.random() * 0.85,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.75 + Math.random() * 0.25,
      decay: 0.015 + Math.random() * 0.014,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

/* ---------------- Shape Path Sampling ---------------- */
function sampleShapePoints(paths, totalCount) {
  const segments = [];
  let totalLen = 0;

  paths.forEach((poly, pIdx) => {
    for (let i = 0; i < poly.length - 1; i++) {
      const a = poly[i];
      const b = poly[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 0) {
        segments.push({ a, b, len, pIdx });
        totalLen += len;
      }
    }
  });

  const points = [];
  if (totalCount <= 0 || totalLen === 0) return points;

  for (let i = 0; i < totalCount; i++) {
    const targetDist = totalCount === 1 ? 0 : (i / (totalCount - 1)) * totalLen;
    let acc = 0;
    let chosen = segments[segments.length - 1];
    let localT = 1;

    for (const seg of segments) {
      if (acc + seg.len >= targetDist) {
        chosen = seg;
        localT = (targetDist - acc) / seg.len;
        break;
      }
      acc += seg.len;
    }

    points.push({
      nx: chosen.a[0] + (chosen.b[0] - chosen.a[0]) * localT,
      ny: chosen.a[1] + (chosen.b[1] - chosen.a[1]) * localT,
      pathIdx: chosen.pIdx
    });
  }

  return points;
}

/* ---------------- Star Layout: Dynamic Safe-Area & Centered Gallery Stage ---------------- */
function getStarBox(s) {
  if (s.showLabel) {
    return {
      halfW: Math.max(s.size * 0.5 + 8, 44),
      topH: s.size * 0.5 + 6,
      bottomH: s.size * 0.5 + 24
    };
  }
  const r = s.size * 0.5 + 6;
  return { halfW: r, topH: r, bottomH: r };
}

function layoutStars() {
  const n = state.stars.length;
  if (!n) {
    state.byFolder = {};
    state.shapeEdges = [];
    state.shapePaths = [];
    return;
  }

  const w = state.width;
  const h = state.height;
  const cx = w * 0.5;
  const customPos = getCustomPositions();

  const edge = w < 700 ? 28 : 48;
  const topSafe = h < 560 ? 36 : 52;
  const stageW = Math.min(740, Math.max(120, w - edge * 2));

  const pickerRect = els.shapePickerWrap ? els.shapePickerWrap.getBoundingClientRect() : null;
  const islandRect = els.utilityIsland ? els.utilityIsland.getBoundingClientRect() : null;

  let bottomSafe = pickerRect && pickerRect.height > 0 ? Math.ceil(h - pickerRect.top + 32) : 96;
  const stageRight = cx + stageW * 0.5;
  if (islandRect && islandRect.height > 0 && stageRight > islandRect.left - 28) {
    bottomSafe = Math.max(bottomSafe, Math.ceil(h - islandRect.top + 34));
  }

  const stageH = Math.min(600, Math.max(120, h - topSafe - bottomSafe));
  const centerY = (topSafe + (h - bottomSafe)) * 0.5;
  const minX = cx - stageW * 0.5;
  const maxX = cx + stageW * 0.5;
  const minY = centerY - stageH * 0.5;
  const maxY = centerY + stageH * 0.5;
  const effW = stageW;
  const effH = stageH;

  const areaScale = Math.min(1, Math.sqrt((effW * effH) / (740 * 580)));
  const countScale = n <= 75 ? 1 : Math.max(0.64, Math.sqrt(75 / n));
  const scale = Math.max(0.66, areaScale * countScale);

  state.byFolder = {};
  state.stars.forEach((s) => {
    if (!state.byFolder[s.folder]) state.byFolder[s.folder] = [];
    state.byFolder[s.folder].push(s);
  });

  state.stars.forEach((s, i) => {
    if (i < 6) {
      s.tier = 'hero';
      s.size = Math.round((42 * scale) / 2) * 2;
    } else if (i < 22) {
      s.tier = 'mid';
      s.size = Math.round((34 * scale) / 2) * 2;
    } else {
      s.tier = 'minor';
      s.size = Math.round((28 * scale) / 2) * 2;
    }
    s.showLabel = s.tier === 'mid';
  });

  const shape = state.currentShape;
  state.shapeEdges = [];
  const pathBuckets = new Map();

  const sampled = sampleShapePoints(shape.paths, n);
  const offsetX =
    0.5 - (Math.min(...sampled.map((p) => p.nx)) + Math.max(...sampled.map((p) => p.nx))) / 2;
  const offsetY =
    0.5 - (Math.min(...sampled.map((p) => p.ny)) + Math.max(...sampled.map((p) => p.ny))) / 2;

  const assigned = new Array(n);
  const used = new Set();
  for (let i = 0; i < n; i++) {
    let slot = Math.floor(((i * 0.61803398875) % 1) * n);
    while (used.has(slot)) slot = (slot + 1) % n;
    used.add(slot);
    assigned[slot] = state.stars[i];
  }

  assigned.forEach((s, slot) => {
    if (customPos[s.url]) {
      s.x = Math.min(w - 24, Math.max(24, Math.round(customPos[s.url].rx * w)));
      s.y = Math.min(h - bottomSafe, Math.max(topSafe, Math.round(customPos[s.url].ry * h)));
      s.pinned = true;
    } else {
      const pt = sampled[slot];
      s.x = minX + (pt.nx + offsetX) * effW;
      s.y = minY + (pt.ny + offsetY) * effH;
      s.pinned = false;
    }

    const pIdx = sampled[slot].pathIdx;
    if (!pathBuckets.has(pIdx)) pathBuckets.set(pIdx, []);
    pathBuckets.get(pIdx).push(s);

    if (slot > 0 && pIdx === sampled[slot - 1].pathIdx) {
      state.shapeEdges.push([assigned[slot - 1], s]);
    }
  });

  state.shapePaths = Array.from(pathBuckets.values()).filter((p) => p.length >= 2);

  const boxes = state.stars.map(getStarBox);

  for (let iter = 0; iter < 95; iter++) {
    for (let i = 0; i < n; i++) {
      const a = state.stars[i];
      const ba = boxes[i];
      for (let j = i + 1; j < n; j++) {
        const b = state.stars[j];
        const bb = boxes[j];

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reqX = ba.halfW + bb.halfW;
        const reqY = dy >= 0 ? ba.bottomH + bb.topH : bb.bottomH + ba.topH;

        const overlapX = reqX - Math.abs(dx);
        const overlapY = reqY - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          const wa = a.pinned ? 0 : 0.5;
          const wb = b.pinned ? 0 : 0.5;
          if (overlapX < overlapY) {
            const sign = dx >= 0 ? 1 : -1;
            const push = overlapX * 0.52;
            a.x -= sign * push * wa;
            b.x += sign * push * wb;
          } else {
            const sign = dy >= 0 ? 1 : -1;
            const push = overlapY * 0.52;
            a.y -= sign * push * wa;
            b.y += sign * push * wb;
          }
        }
      }

      if (!a.pinned) {
        a.x = Math.min(maxX, Math.max(minX, a.x));
        a.y = Math.min(maxY, Math.max(minY, a.y));
      }
    }
  }

  state.stars.forEach((s) => {
    s.x = Math.round(s.x);
    s.y = Math.round(s.y);
  });

  const labelRects = [];
  state.stars.forEach((s) => {
    if (!s.showLabel) return;
    const labelWidth = Math.min(82, Math.max(30, s.title.length * 5.7));
    const rect = {
      l: s.x - labelWidth / 2,
      r: s.x + labelWidth / 2,
      t: s.y + s.size / 2 + 6,
      b: s.y + s.size / 2 + 22
    };
    if (
      labelRects.some(
        (other) =>
          rect.l < other.r + 9 &&
          rect.r > other.l - 9 &&
          rect.t < other.b + 6 &&
          rect.b > other.t - 6
      )
    ) {
      s.showLabel = false;
    } else {
      labelRects.push(rect);
    }
  });
}

/* ---------------- Star Silk Flow & Canvas Rendering ---------------- */
function setupCanvasSize() {
  canvas.width = state.width * state.dpr;
  canvas.height = state.height * state.dpr;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
}

function getFocusStar() {
  if (state.contextStar) return null;
  return state.hoveredStar || (state.query && state.matchedStars[state.selectedIndex]) || null;
}

function drawStarSilk(tx, ty, hx, hy, alpha = 0.85, width = 1.3, drawHead = true) {
  if (Math.hypot(hx - tx, hy - ty) < 0.5 || alpha <= 0.01) return;
  const isDark = state.theme === 'dark';

  ctx.save();
  ctx.lineCap = 'round';

  const grad = ctx.createLinearGradient(tx, ty, hx, hy);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
  grad.addColorStop(
    0.65,
    isDark
      ? `rgba(52, 211, 153, ${(alpha * 0.52).toFixed(3)})`
      : `rgba(16, 185, 129, ${(alpha * 0.45).toFixed(3)})`
  );
  grad.addColorStop(
    1,
    isDark
      ? `rgba(110, 231, 183, ${alpha.toFixed(3)})`
      : `rgba(5, 150, 105, ${alpha.toFixed(3)})`
  );

  ctx.strokeStyle = grad;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  if (drawHead) {
    const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, width * 3.4);
    glow.addColorStop(
      0,
      isDark
        ? `rgba(52, 211, 153, ${(alpha * 0.95).toFixed(3)})`
        : `rgba(5, 150, 105, ${(alpha * 0.95).toFixed(3)})`
    );
    glow.addColorStop(0.45, `rgba(52, 211, 153, ${(alpha * 0.36).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hx, hy, width * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(hx, hy, width * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPathSilks(time, opacityScale = 1) {
  if (!state.shapePaths.length || opacityScale <= 0.01) return;

  const speedPxPerSec = 52;
  const tailLen = 58;
  const restGap = 240;

  state.shapePaths.forEach((nodes, pIdx) => {
    const segs = [];
    let pathLen = 0;
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len > 1) {
        segs.push({ a, b, len, start: pathLen, end: pathLen + len });
        pathLen += len;
      }
    }
    if (pathLen < 110) return;

    const cycleLen = pathLen + tailLen + restGap;
    const offset = pIdx * 170;
    const headDist = (time * 0.001 * speedPxPerSec + offset) % cycleLen;
    if (headDist > pathLen + tailLen) return;

    const tailDist = headDist - tailLen;
    const fadeIn = Math.min(1, headDist / 40);
    const fadeOut = Math.min(1, (pathLen + tailLen - headDist) / 40);
    const baseAlpha = (state.theme === 'dark' ? 0.88 : 0.78) * fadeIn * fadeOut * opacityScale;

    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const segStart = Math.max(s.start, tailDist);
      const segEnd = Math.min(s.end, headDist);
      if (segEnd <= segStart) continue;

      const t0 = (segStart - s.start) / s.len;
      const t1 = (segEnd - s.start) / s.len;
      const tx = s.a.x + (s.b.x - s.a.x) * t0;
      const ty = s.a.y + (s.b.y - s.a.y) * t0;
      const hx = s.a.x + (s.b.x - s.a.x) * t1;
      const hy = s.a.y + (s.b.y - s.a.y) * t1;

      const isHead = headDist <= pathLen && Math.abs(segEnd - headDist) < 0.5;
      const segAlpha = baseAlpha * ((segEnd - tailDist) / tailLen);
      drawStarSilk(tx, ty, hx, hy, segAlpha, 1.35, isHead);
    }
  });
}

function drawHoverPulse(x1, y1, x2, y2, rawT) {
  const eased = 1 - Math.pow(1 - rawT, 2.2);
  const fade = Math.sin(rawT * Math.PI);
  const headT = eased;
  const tailT = Math.max(0, headT - 0.30);

  const tx = x1 + (x2 - x1) * tailT;
  const ty = y1 + (y2 - y1) * tailT;
  const hx = x1 + (x2 - x1) * headT;
  const hy = y1 + (y2 - y1) * headT;

  drawStarSilk(tx, ty, hx, hy, 0.9 * fade, 1.6, true);
}

function drawScene(time = 0) {
  ctx.clearRect(0, 0, state.width, state.height);
  const isDark = state.theme === 'dark';

  if (!state.isShuffling && state.orbitAlpha < 1) {
    state.orbitAlpha = Math.min(1, state.orbitAlpha + 0.055);
  }

  if (state.orbitAlpha > 0.01) {
    const edgeAlpha = (isDark ? 0.14 : 0.11) * state.orbitAlpha;
    ctx.strokeStyle = isDark
      ? `rgba(52, 211, 153, ${edgeAlpha.toFixed(4)})`
      : `rgba(5, 150, 105, ${edgeAlpha.toFixed(4)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    state.shapeEdges.forEach(([a, b]) => {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    });
    ctx.stroke();

    drawPathSilks(time, state.orbitAlpha);
  }

  const focusStar = getFocusStar();
  if (focusStar && !state.isShuffling) {
    const rippleT = (time % 2000) / 2000;
    const rippleR = focusStar.size * 0.55 + rippleT * 24;
    ctx.strokeStyle = isDark
      ? `rgba(52, 211, 153, ${(1 - rippleT) * 0.34})`
      : `rgba(5, 150, 105, ${(1 - rippleT) * 0.26})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(focusStar.x, focusStar.y, rippleR, 0, Math.PI * 2);
    ctx.stroke();

    const peers = (state.byFolder[focusStar.folder] || [])
      .filter((s) => s !== focusStar && isMatched(s))
      .sort(
        (a, b) =>
          Math.hypot(a.x - focusStar.x, a.y - focusStar.y) -
          Math.hypot(b.x - focusStar.x, b.y - focusStar.y)
      )
      .slice(0, 5);

    if (peers.length > 0) {
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.20)' : 'rgba(5, 150, 105, 0.14)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      peers.forEach((p) => {
        ctx.moveTo(focusStar.x, focusStar.y);
        ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      peers.forEach((p, idx) => {
        const pulseT = (time / 1700 + idx * 0.18) % 1;
        drawHoverPulse(focusStar.x, focusStar.y, p.x, p.y, pulseT);
      });
    }
  }

  if (state.particles.length > 0) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.965;
      p.vy = p.vy * 0.965 - 0.02;
      p.r *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0.01 || p.r <= 0.2) {
        state.particles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = `rgba(${p.color}, ${p.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function syncCanvasLoop() {
  if (!state.rafId) {
    const tick = (t) => {
      drawScene(t);
      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }
}

/* ---------------- Relevance-Ranked Search Matching ---------------- */
function getMatchScore(star, rawQuery) {
  const q = rawQuery.toLowerCase();
  const title = star.title.toLowerCase();
  const domain = star.domain.toLowerCase();
  const folder = star.folder.toLowerCase();

  if (title === q) return 100;
  if (title.startsWith(q)) return 85;
  if (domain === q || domain.startsWith(`${q}.`)) return 75;
  if (domain.startsWith(q)) return 65;
  if (title.includes(q)) return 50;
  if (domain.includes(q)) return 30;
  if (folder.includes(q)) return 15;
  return 0;
}

function isMatched(star) {
  if (!state.query) return true;
  return getMatchScore(star, state.query) > 0;
}

function updateHoverFocusClasses() {
  const h = state.contextStar ? null : state.hoveredStar;
  const hasQuery = state.query.length > 0;
  state.stars.forEach((s) => {
    if (!s.el) return;
    if (!h || hasQuery) {
      s.el.classList.remove('is-hover-dim', 'is-hover-peer');
      return;
    }
    const isPeer = s.folder === h.folder;
    s.el.classList.toggle('is-hover-dim', !isPeer);
    s.el.classList.toggle('is-hover-peer', isPeer && s !== h);
  });
}

function pushNeighborsOnDrag(dragged) {
  const padX = 44;
  const padY = 44;
  for (const other of state.stars) {
    if (other === dragged || other.pinned || !other.el) continue;
    const dx = other.x - dragged.x;
    const dy = other.y - dragged.y;
    const dist = Math.hypot(dx, dy) || 0.01;
    const minDist = (dragged.size + other.size) * 0.5 + 24;
    if (dist < minDist) {
      const push = (minDist - dist) * 0.35;
      other.x = Math.round(Math.min(state.width - padX, Math.max(padX, other.x + (dx / dist) * push)));
      other.y = Math.round(Math.min(state.height - padY, Math.max(padY, other.y + (dy / dist) * push)));
      other.el.style.left = `${other.x}px`;
      other.el.style.top = `${other.y}px`;
    }
  }
}

function renderStars(skipEnterAnim = false) {
  els.starField.innerHTML = '';
  const frag = document.createDocumentFragment();
  const cx = state.width * 0.5;
  const cy = state.height * 0.5;

  state.stars.forEach((star) => {
    const a = document.createElement('a');
    a.className = `star-node is-${star.tier}${star.showLabel ? ' is-labeled' : ''}${skipEnterAnim ? '' : ' is-entering'}`;
    a.href = star.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.draggable = false;
    a.style.left = `${star.x}px`;
    a.style.top = `${star.y}px`;
    a.style.setProperty('--size', `${star.size}px`);

    if (!skipEnterAnim) {
      const distFromCenter = Math.hypot(star.x - cx, star.y - cy);
      const maxDist = Math.hypot(cx, cy) || 1;
      const delayMs = Math.round((distFromCenter / maxDist) * 80);
      a.style.transitionDelay = `${delayMs}ms`;
    }

    const disc = document.createElement('div');
    disc.className = 'star-disc';

    const img = document.createElement('img');
    img.className = 'star-icon';
    img.src = getFaviconUrl(star.url);
    img.alt = '';
    img.draggable = false;
    img.onerror = () => {
      img.remove();
      const fb = document.createElement('span');
      fb.className = 'star-fallback';
      fb.textContent = (star.title[0] || '?').toUpperCase();
      disc.appendChild(fb);
    };
    disc.appendChild(img);

    const label = document.createElement('span');
    label.className = 'star-label';
    label.textContent = star.title;

    a.append(disc, label);

    a.addEventListener('mouseenter', () => {
      if (state.draggingStar || state.contextStar || state.searchOpen || !isMatched(star)) return;
      clearTimeout(state.hoverTimer);
      state.hoverTimer = setTimeout(() => {
        if (state.draggingStar || state.contextStar || state.searchOpen || !isMatched(star)) return;
        state.hoveredStar = star;
        updateHoverFocusClasses();
        showTooltip(star);
        syncCanvasLoop();
      }, 110);
    });

    a.addEventListener('mouseleave', () => {
      clearTimeout(state.hoverTimer);
      if (state.hoveredStar === star) {
        state.hoveredStar = null;
        updateHoverFocusClasses();
        hideTooltip();
        syncCanvasLoop();
      }
    });

    a.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      openContextMenu(star, e.clientX, e.clientY);
    });

    let startX = 0;
    let startY = 0;
    let moved = false;

    a.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      closeContextMenu();
      clearTimeout(state.hoverTimer);
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      a.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 5) {
          moved = true;
          state.draggingStar = star;
          a.classList.add('is-dragging');
          hideTooltip();
        }
        if (moved) {
          star.x = Math.round(Math.min(state.width - 36, Math.max(36, ev.clientX)));
          star.y = Math.round(Math.min(state.height - 36, Math.max(36, ev.clientY)));
          a.style.left = `${star.x}px`;
          a.style.top = `${star.y}px`;
          pushNeighborsOnDrag(star);
        }
      };

      const onUp = (ev) => {
        a.releasePointerCapture(ev.pointerId);
        a.removeEventListener('pointermove', onMove);
        a.removeEventListener('pointerup', onUp);
        if (moved) {
          state.draggingStar = null;
          a.classList.remove('is-dragging');
          star.pinned = true;
          saveCustomPosition(star.url, star.x, star.y);
          SoundFX.drop();
          if (state.needsBookmarkReload) {
            state.needsBookmarkReload = false;
            scheduleBookmarkSync(0);
          }
        }
      };

      a.addEventListener('pointermove', onMove);
      a.addEventListener('pointerup', onUp);
    });

    a.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        return;
      }
      SoundFX.open(star.tier);
      recordClick(star.url);
      if (state.searchOpen) closeSearch();
    });

    star.el = a;
    frag.appendChild(a);
  });

  els.starField.appendChild(frag);

  if (!skipEnterAnim) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        state.stars.forEach((s) => s.el && s.el.classList.remove('is-entering'));
        setTimeout(() => {
          canvas.classList.add('is-ready');
        }, 80);
        setTimeout(() => {
          state.stars.forEach((s) => {
            if (s.el) s.el.style.transitionDelay = '';
          });
        }, 360);
      });
    });
  } else {
    canvas.classList.add('is-ready');
  }

  applySearchFilter();
}

/* ---------------- Spotlight Search ---------------- */
let searchClearBtn = null;

function updateClearBtn() {
  if (!searchClearBtn) return;
  searchClearBtn.classList.toggle('hidden', els.searchInput.value.length === 0);
}

function clearHoverState() {
  clearTimeout(state.hoverTimer);
  if (state.hoveredStar) {
    state.hoveredStar = null;
  }
  hideTooltip();
}

function openSearch() {
  setShapeMenuOpen(false);
  if (state.searchOpen) {
    els.searchInput.focus();
    return;
  }
  closeContextMenu();
  clearHoverState();

  state.searchOpen = true;
  els.searchCenter.classList.add('is-open');
  els.searchInput.focus();
  SoundFX.search();
  applySearchFilter();
}

function closeSearch() {
  if (!state.searchOpen && !state.query) return;
  clearHoverState();
  state.searchOpen = false;
  els.searchCenter.classList.remove('is-open');
  els.searchInput.value = '';
  state.query = '';
  state.selectedIndex = 0;
  els.searchInput.blur();
  applySearchFilter();
}

function applySearchFilter() {
  const hasQuery = state.query.length > 0;
  if (hasQuery) {
    state.matchedStars = state.stars
      .map((star) => ({ star, score: getMatchScore(star, state.query) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || b.star.freq - a.star.freq)
      .map((entry) => entry.star);
  } else {
    state.matchedStars = [];
  }

  if (state.selectedIndex >= state.matchedStars.length) {
    state.selectedIndex = 0;
  }

  if (state.searchOpen && state.hoveredStar) {
    clearHoverState();
  }

  els.starField.classList.toggle('is-search-idle', state.searchOpen && !hasQuery);
  els.starField.classList.toggle('is-sparse-match', hasQuery && state.matchedStars.length <= 6);

  const selectedStar = hasQuery ? state.matchedStars[state.selectedIndex] : null;

  state.stars.forEach((s) => {
    if (!s.el) return;
    const matched = !hasQuery || state.matchedStars.includes(s);
    s.el.classList.toggle('is-dimmed', hasQuery && !matched);
    s.el.classList.toggle('is-matched', hasQuery && matched);
    s.el.classList.toggle('is-selected', s === selectedStar);
  });

  updateClearBtn();
  updateHoverFocusClasses();
  syncCanvasLoop();

  if (hasQuery) {
    if (state.matchedStars.length > 1) {
      els.searchKbd.textContent = `↑↓ (${state.selectedIndex + 1}/${state.matchedStars.length}) · ↵`;
    } else if (state.matchedStars.length === 1) {
      els.searchKbd.textContent = '↵ Open · ⇧↵ Bing';
    } else {
      els.searchKbd.textContent = '↵ Bing';
    }
  } else {
    els.searchKbd.textContent = 'Esc';
  }
}

/* ---------------- Tooltip & Context Menu ---------------- */
function showTooltip(star) {
  els.tooltipTitle.textContent = star.title;
  els.tooltipDomain.textContent = `${star.folder} · ${star.domain}`;
  els.tooltipHeat.textContent = star.freq > 0 ? pluralize(star.freq, 'visit') : 'New star';

  const dateText = formatAddedDate(star.dateAdded);
  els.tooltipDate.textContent = dateText;
  els.tooltipDate.style.display = dateText ? 'block' : 'none';

  els.tooltip.classList.remove('hidden');

  const pad = 16;
  const tw = els.tooltip.offsetWidth;
  const th = els.tooltip.offsetHeight;
  let left = star.x + star.size * 0.5 + 14;
  let top = star.y - th * 0.5;

  if (left + tw + pad > state.width) left = star.x - star.size * 0.5 - tw - 14;
  if (top < pad) top = pad;
  if (top + th + pad > state.height) top = state.height - th - pad;

  els.tooltip.style.left = `${Math.round(left)}px`;
  els.tooltip.style.top = `${Math.round(top)}px`;
}

function hideTooltip() {
  els.tooltip.classList.add('hidden');
}

function resetDeleteConfirm() {
  state.confirmingDelete = false;
  els.ctxDelete.classList.remove('is-confirming');
  els.ctxDeleteLabel.textContent = 'Delete bookmark';
}

function openContextMenu(star, x, y) {
  clearHoverState();
  resetDeleteConfirm();

  state.contextStar = star;
  updateHoverFocusClasses();
  syncCanvasLoop();

  els.ctxTitle.textContent = star.title;
  els.ctxReset.style.display = star.pinned ? 'flex' : 'none';
  els.contextMenu.classList.remove('hidden');

  const pad = 12;
  const mw = els.contextMenu.offsetWidth;
  const mh = els.contextMenu.offsetHeight;
  const left = x + mw + pad > state.width ? x - mw : x;
  const top = y + mh + pad > state.height ? y - mh : y;

  els.contextMenu.style.left = `${Math.round(Math.max(pad, left))}px`;
  els.contextMenu.style.top = `${Math.round(Math.max(pad, top))}px`;
}

function closeContextMenu() {
  if (!state.contextStar) return;
  state.contextStar = null;
  resetDeleteConfirm();
  els.contextMenu.classList.add('hidden');
  updateHoverFocusClasses();
  syncCanvasLoop();
}

function initContextMenu() {
  els.ctxOpen.addEventListener('click', () => {
    if (!state.contextStar) return;
    SoundFX.open(state.contextStar.tier);
    recordClick(state.contextStar.url);
    window.open(state.contextStar.url, '_blank', 'noopener,noreferrer');
    closeContextMenu();
  });

  els.ctxCopy.addEventListener('click', () => {
    if (!state.contextStar) return;
    navigator.clipboard.writeText(state.contextStar.url).then(() => showToast('Link copied'));
    closeContextMenu();
  });

  els.ctxReset.addEventListener('click', () => {
    if (!state.contextStar) return;
    removeCustomPosition(state.contextStar.url);
    closeContextMenu();
    runStarShuffle();
    showToast('Star position reset');
  });

  els.ctxDelete.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!state.contextStar) return;

    if (!state.confirmingDelete) {
      state.confirmingDelete = true;
      els.ctxDelete.classList.add('is-confirming');
      els.ctxDeleteLabel.textContent = 'Confirm delete?';
      return;
    }

    const target = state.contextStar;
    closeContextMenu();

    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      state.pendingInternalRemovals.add(target.id);
      chrome.bookmarks.remove(target.id, () => {
        if (chrome.runtime.lastError) {
          state.pendingInternalRemovals.delete(target.id);
          showToast('Failed to delete. Please try again.');
          return;
        }

        SoundFX.dissolve();
        spawnDissolveParticles(target);

        if (target.el) {
          target.el.style.pointerEvents = 'none';
          target.el.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
          target.el.style.opacity = '0';
          target.el.style.transform = 'translate(-50%, -50%) scale(0.65)';
        }

        removeCustomPosition(target.url);
        state.stars = state.stars.filter((s) => s.id !== target.id);
        updateRailStats();
        syncCanvasLoop();
        showToast(`Deleted "${target.title}"`);

        setTimeout(() => {
          if (target.el) target.el.remove();
          runStarShuffle(() => {
            state.stars.forEach((s) => {
              if (!s.el) return;
              s.el.className = `star-node is-${s.tier}${s.showLabel ? ' is-labeled' : ''}`;
              s.el.style.left = `${s.x}px`;
              s.el.style.top = `${s.y}px`;
              s.el.style.setProperty('--size', `${s.size}px`);
            });
            applySearchFilter();
          });
        }, 220);
      });
    }
  });

  document.addEventListener('click', (e) => {
    if (!els.contextMenu.contains(e.target)) closeContextMenu();
  });
}

/* ---------------- Search Events & Global Shortcuts ---------------- */
function initSearch() {
  searchClearBtn = document.createElement('button');
  searchClearBtn.type = 'button';
  searchClearBtn.className = 'search-clear hidden';
  searchClearBtn.setAttribute('aria-label', 'Clear search');
  searchClearBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;
  els.searchKbd.parentNode.insertBefore(searchClearBtn, els.searchKbd);

  searchClearBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearHoverState();
    els.searchInput.value = '';
    state.query = '';
    state.selectedIndex = 0;
    applySearchFilter();
    els.searchInput.focus();
  });

  els.searchInput.addEventListener('compositionstart', () => {
    state.isComposing = true;
  });

  els.searchInput.addEventListener('compositionend', (e) => {
    state.isComposing = false;
    clearHoverState();
    state.query = e.target.value.trim();
    state.selectedIndex = 0;
    applySearchFilter();
  });

  els.searchInput.addEventListener('input', (e) => {
    updateClearBtn();
    clearHoverState();
    if (state.isComposing) return;
    state.query = e.target.value.trim();
    state.selectedIndex = 0;
    applySearchFilter();
  });

  els.searchInput.addEventListener('keydown', (e) => {
    if (state.isComposing || e.isComposing || e.keyCode === 229) return;

    const count = state.matchedStars.length;

    if ((e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) && count > 1) {
      e.preventDefault();
      state.selectedIndex = (state.selectedIndex + 1) % count;
      applySearchFilter();
    } else if ((e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) && count > 1) {
      e.preventDefault();
      state.selectedIndex = (state.selectedIndex - 1 + count) % count;
      applySearchFilter();
    } else if (e.key === 'Enter' && state.query) {
      e.preventDefault();
      if (!e.shiftKey && count > 0) {
        const target = state.matchedStars[state.selectedIndex] || state.matchedStars[0];
        SoundFX.open(target.tier);
        recordClick(target.url);
        window.open(target.url, '_blank', 'noopener,noreferrer');
      } else {
        const searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(state.query)}`;
        window.open(searchUrl, '_blank', 'noopener,noreferrer');
      }
      closeSearch();
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (!state.searchOpen) return;
    if (els.searchPill.contains(e.target)) return;
    if (els.contextMenu.contains(e.target)) return;
    if (els.themeToggle && els.themeToggle.contains(e.target)) return;
    if (e.target.closest('#search-trigger')) return;
    if (e.target.closest('.star-node')) return;
    closeSearch();
  });

  document.addEventListener('keydown', (e) => {
    if (state.isComposing || e.isComposing) return;

    if (e.key === 'Escape') {
      if (state.contextStar) {
        closeContextMenu();
        return;
      }
      if (state.searchOpen || state.query) {
        closeSearch();
      }
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.searchOpen) closeSearch();
      else openSearch();
      return;
    }

    if (!state.searchOpen && !state.contextStar) {
      const tag = document.activeElement && document.activeElement.tagName;
      const onInteractive = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON';

      if (e.key === '/' || (e.key === ' ' && !onInteractive)) {
        e.preventDefault();
        openSearch();
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1 && !onInteractive) {
        openSearch();
      }
    }
  });
}

function handleResize() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  setupCanvasSize();
  updateShapeName(state.currentShapeIndex);

  layoutStars();
  state.stars.forEach((s) => {
    if (!s.el) return;
    s.el.style.left = `${s.x}px`;
    s.el.style.top = `${s.y}px`;
    s.el.style.setProperty('--size', `${s.size}px`);
    s.el.classList.toggle('is-labeled', Boolean(s.showLabel));
  });
}

/* ---------------- Bookmark Loading & Live Sync ---------------- */
function buildStars(tree, historyMap) {
  const raw = flattenBookmarks(tree);
  const localClicks = getLocalClicks();

  return raw
    .map((item) => {
      const exactVisits = historyMap[item.url] || 0;
      const domainVisits = Math.floor((historyMap[`domain:${item.domain}`] || 0) * 0.15);
      const local = (localClicks[item.url] || 0) * 3;
      return {
        ...item,
        freq: exactVisits + domainVisits + local
      };
    })
    .sort((a, b) => b.freq - a.freq || a.url.localeCompare(b.url));
}

async function loadBookmarkStars() {
  const [tree, historyMap] = await Promise.all([
    new Promise((res) => chrome.bookmarks.getTree(res)),
    loadHistoryMap()
  ]);
  return buildStars(tree, historyMap);
}

async function reloadBookmarks() {
  if (typeof chrome === 'undefined' || !chrome.bookmarks) return;
  if (state.draggingStar || state.isReloadingBookmarks) {
    state.needsBookmarkReload = true;
    return;
  }

  state.isReloadingBookmarks = true;
  state.needsBookmarkReload = false;

  try {
    const nextStars = await loadBookmarkStars();
    if (state.draggingStar) {
      state.needsBookmarkReload = true;
      return;
    }

    clearHoverState();
    closeContextMenu();

    state.stars = nextStars;
    updateRailStats();
    layoutStars();
    renderStars(true);
    syncCanvasLoop();
  } finally {
    state.isReloadingBookmarks = false;
    if (state.needsBookmarkReload && !state.draggingStar) {
      state.needsBookmarkReload = false;
      scheduleBookmarkSync(0);
    }
  }
}

function scheduleBookmarkSync(delay = 120) {
  if (state.isImportingBookmarks) return;
  clearTimeout(state.bookmarkSyncTimer);
  state.bookmarkSyncTimer = setTimeout(() => {
    state.bookmarkSyncTimer = null;
    reloadBookmarks();
  }, delay);
}

function initBookmarkSync() {
  if (typeof chrome === 'undefined' || !chrome.bookmarks) return;

  const onSyncEvent = () => scheduleBookmarkSync();

  chrome.bookmarks.onCreated.addListener(onSyncEvent);
  chrome.bookmarks.onChanged.addListener(onSyncEvent);
  chrome.bookmarks.onMoved.addListener(onSyncEvent);
  chrome.bookmarks.onChildrenReordered.addListener(onSyncEvent);

  chrome.bookmarks.onRemoved.addListener((id) => {
    if (state.pendingInternalRemovals.has(id)) {
      state.pendingInternalRemovals.delete(id);
      return;
    }
    scheduleBookmarkSync();
  });

  if (chrome.bookmarks.onImportBegan && chrome.bookmarks.onImportEnded) {
    chrome.bookmarks.onImportBegan.addListener(() => {
      state.isImportingBookmarks = true;
      clearTimeout(state.bookmarkSyncTimer);
      state.bookmarkSyncTimer = null;
    });
    chrome.bookmarks.onImportEnded.addListener(() => {
      state.isImportingBookmarks = false;
      scheduleBookmarkSync(0);
    });
  }
}

/* ---------------- Initialization ---------------- */
async function init() {
  initThemeToggle();
  initRollingClock();
  updateClockAndPeriod(true);
  scheduleNextClockTick();
  startLifeCountdown();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      updateClockAndPeriod(true);
      scheduleNextClockTick();
      updateLifeCountdown(true);
    }
  });

  initShapeWheel(state.currentShapeIndex);
  initSoundToggle();
  initAutoShapeToggle();
  setupCanvasSize();
  initSearch();
  initContextMenu();
  initBookmarkSync();
  window.addEventListener('resize', handleResize);

  if (typeof chrome !== 'undefined' && chrome.bookmarks) {
    state.stars = await loadBookmarkStars();

    updateRailStats();
    layoutStars();
    renderStars();
    syncCanvasLoop();
  }
}

init();