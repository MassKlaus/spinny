import { SpiralRenderer, hexToRgbNorm } from './shader.js';
import { HypnoAudio } from './audio.js';

// ===== Curated Presets =====
const PRESETS = [
  {
    id: 'obsidian',
    name: 'Obsidian Trance',
    tag: 'Strongest illusion',
    mode: 0,
    arms: 6,
    tightness: 4.6,
    balance: 0.5,
    speed: 1.45,
    direction: 1,
    pulse: 0.14,
    warp: 0.04,
    softness: 0.08,
    chroma: 0.26,
    iridescence: 0.0,
    depth: 0.52,
    colorA: '#f5f3ed',
    colorB: '#06060b',
    colorGlow: '#8b5cf6',
  },
  {
    id: 'velvet',
    name: 'Velvet Abyss',
    tag: 'Deep tunnel',
    mode: 2,
    arms: 8,
    tightness: 3.4,
    balance: 0.48,
    speed: 1.3,
    direction: 1,
    pulse: 0.28,
    warp: 0.12,
    softness: 0.22,
    chroma: 0.44,
    iridescence: 0.12,
    depth: 0.72,
    colorA: '#e0d4ff',
    colorB: '#080514',
    colorGlow: '#7c3aed',
  },
  {
    id: 'mirage',
    name: 'Solar Mirage',
    tag: 'Counter-spin moiré',
    mode: 3,
    arms: 7,
    tightness: 4.0,
    balance: 0.52,
    speed: 1.15,
    direction: 1,
    pulse: 0.24,
    warp: 0.18,
    softness: 0.18,
    chroma: 0.34,
    iridescence: 0.0,
    depth: 0.62,
    colorA: '#ffb84d',
    colorB: '#12060a',
    colorGlow: '#f43f5e',
  },
  {
    id: 'biolum',
    name: 'Abyssal Biolume',
    tag: 'Organic ripple',
    mode: 4,
    arms: 5,
    tightness: 3.8,
    balance: 0.46,
    speed: 1.25,
    direction: 1,
    pulse: 0.36,
    warp: 0.48,
    softness: 0.32,
    chroma: 0.38,
    iridescence: 0.18,
    depth: 0.66,
    colorA: '#67f3e4',
    colorB: '#031017',
    colorGlow: '#06b6d4',
  },
  {
    id: 'opal',
    name: 'Liquid Opal',
    tag: 'Color shift',
    mode: 0,
    arms: 8,
    tightness: 5.2,
    balance: 0.5,
    speed: 1.35,
    direction: -1,
    pulse: 0.22,
    warp: 0.26,
    softness: 0.28,
    chroma: 0.52,
    iridescence: 0.88,
    depth: 0.58,
    colorA: '#ffffff',
    colorB: '#090912',
    colorGlow: '#38bdf8',
  },
  {
    id: 'opart',
    name: 'Acid Op-Art',
    tag: 'Crisp Archimedean',
    mode: 1,
    arms: 10,
    tightness: 4.8,
    balance: 0.5,
    speed: 1.55,
    direction: 1,
    pulse: 0.08,
    warp: 0.0,
    softness: 0.02,
    chroma: 0.18,
    iridescence: 0.0,
    depth: 0.42,
    colorA: '#d9ff4d',
    colorB: '#090a08',
    colorGlow: '#84cc16',
  },
];

const RANDOM_PALETTES = [
  ['#f7f5ef', '#06060b', '#8b5cf6'],
  ['#ffd166', '#0e0714', '#ef476f'],
  ['#64ffda', '#04121c', '#00b4d8'],
  ['#ff99c8', '#0c0612', '#c77dff'],
  ['#d9ff4d', '#080b07', '#4ade80'],
  ['#e2f1ff', '#050816', '#38bdf8'],
  ['#ff7b54', '#120608', '#ffb26b'],
  ['#f3e8ff', '#0c0519', '#d946ef'],
  ['#ffe5ec', '#0d040a', '#fb7185'],
  ['#fef08a', '#090910', '#f59e0b'],
  ['#bae6fd', '#040a14', '#6366f1'],
  ['#ffffff', '#07070c', '#38bdf8'],
];

const CAPTION_PACKS = {
  trance: [
    'Breathe in',
    'Let go',
    'Keep watching',
    'Relax',
    'Deeper',
    'Just drift',
    'Follow the spiral',
    'Quiet your mind',
  ],
  calm: [
    'Slow down',
    'Unclench your jaw',
    'Drop your shoulders',
    'Inhale slowly',
    'Exhale',
    'Right here',
    'Nothing else to do',
  ],
  playful: [
    'Keep staring',
    "Don't blink",
    'Watch the center',
    'Getting dizzy yet?',
    'Still watching...',
    'Try looking away',
    'Now look at your hand',
  ],
  minimal: [
    'Breathe',
    'Drift',
    'Sink',
    'Float',
    'Still',
    'Fade',
  ],
};

const R2_BASE_URL = 'https://pub-da77e831c07045b99c0578ecaafb23e8.r2.dev';
const DEFAULT_MEDIA_CATALOG = [
  { name: 'Clear your mind', file: 'clear_your_mind.mp4' },
];
let mediaCatalog = [...DEFAULT_MEDIA_CATALOG];

const VALID_MEDIA_LAYOUTS = ['fit', 'fullscreen', 'centered'];
const VALID_MEDIA_BLENDS = ['normal', 'screen', 'overlay', 'multiply', 'difference'];

const DEFAULT_MEDIA_STATE = {
  mediaEnabled: false,
  mediaStandalone: false,
  mediaFile: 'clear_your_mind.mp4',
  mediaUrl: '',
  mediaLayout: 'fullscreen',
  mediaBlend: 'screen',
  mediaOpacity: 0.45,
  mediaScale: 1.0,
  mediaRate: 1.0,
};

const DEFAULT_CAPTION_STATE = {
  capEnabled: false,
  capLines: CAPTION_PACKS.trance.join('\n'),
  capStyle: 0, // 0=Fade, 1=Pulse, 2=Subliminal, 3=Drift
  capFont: 0, // 0=Serif, 1=Sans, 2=Mono
  capPace: 2.6,
  capSize: 1.0,
  capOpacity: 0.88,
  capShuffle: false,
  capBlend: false,
};

function generateRandomConfig() {
  const palette = RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)];
  const mode = Math.floor(Math.random() * 5);
  const arms = [3, 4, 5, 6, 7, 8, 10, 12][Math.floor(Math.random() * 8)];
  const iridescent = Math.random() > 0.72;

  return {
    id: null,
    presetName: 'Random',
    mode,
    arms,
    tightness: Number((2.2 + Math.random() * 5.8).toFixed(1)),
    balance: Number((0.42 + Math.random() * 0.16).toFixed(2)),
    speed: Number((1.0 + Math.random() * 1.15).toFixed(2)),
    direction: Math.random() > 0.28 ? 1 : -1,
    pulse: Number((Math.random() * 0.4).toFixed(2)),
    warp: Number((mode === 4 ? 0.25 + Math.random() * 0.45 : Math.random() * 0.28).toFixed(2)),
    softness: Number((0.04 + Math.random() * 0.3).toFixed(2)),
    chroma: Number((0.15 + Math.random() * 0.48).toFixed(2)),
    iridescence: iridescent ? Number((0.45 + Math.random() * 0.5).toFixed(2)) : 0,
    depth: Number((0.42 + Math.random() * 0.34).toFixed(2)),
    colorA: palette[0],
    colorB: palette[1],
    colorGlow: palette[2],
    interactive: true,
    showDot: false,
    ...DEFAULT_CAPTION_STATE,
    ...DEFAULT_MEDIA_STATE,
  };
}

const ILLUSION_DURATION_SEC = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * 52;

function parseCaptionLines(raw) {
  return (raw || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function normalizeMediaFilename(raw) {
  const clean = (raw || '').trim().replace(/^\/+/, '');
  if (!clean) return '';
  // Default extensionless slugs (e.g. /clear_your_mind) to .mp4 for clean chat-safe links
  if (!/\.[a-z0-9]{2,5}$/i.test(clean)) {
    return `${clean}.mp4`;
  }
  return clean;
}

function getPathMediaFile() {
  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!rawPath || rawPath.toLowerCase() === 'index.html') return '';
  let slug = rawPath;
  if (slug.toLowerCase().startsWith('e/')) {
    slug = slug.slice(2);
  }
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // Keep raw slug if malformed percent-encoding
  }
  return normalizeMediaFilename(slug);
}

// ===== Compact URL Serialization =====
function isStandaloneMedia(state) {
  return Boolean(
    state.mediaEnabled &&
    state.mediaStandalone &&
    state.mediaLayout === 'fit' &&
    state.mediaFile &&
    !state.mediaUrl.trim()
  );
}

function buildSharePathAndQuery(state, extra = {}) {
  const params = new URLSearchParams();
  let pathname = '/';

  if (isStandaloneMedia(state)) {
    // Clean path URL (e.g. /clear_your_mind) so Reddit/chat apps never crop query params
    const slug = state.mediaFile.replace(/\.mp4$/i, '');
    pathname = `/${encodeURIComponent(slug).replace(/%2F/g, '/')}`;
    if (state.mediaRate !== 1.0) params.set('mr', state.mediaRate.toFixed(2));
    if (state.mediaScale !== 1.0) params.set('ms', state.mediaScale.toFixed(2));
  } else {
    params.set('m', String(state.mode));
    params.set('a', String(state.arms));
    params.set('t', state.tightness.toFixed(1));
    params.set('b', state.balance.toFixed(2));
    params.set('s', state.speed.toFixed(2));
    params.set('d', String(state.direction));
    params.set('p', state.pulse.toFixed(2));
    params.set('w', state.warp.toFixed(2));
    params.set('sf', state.softness.toFixed(2));
    params.set('ch', state.chroma.toFixed(2));
    params.set('ir', state.iridescence.toFixed(2));
    params.set('dp', state.depth.toFixed(2));
    params.set('ca', state.colorA.replace('#', ''));
    params.set('cb', state.colorB.replace('#', ''));
    params.set('cg', state.colorGlow.replace('#', ''));
    if (state.showDot) params.set('dot', '1');
    if (!state.interactive) params.set('int', '0');

    if (state.mediaEnabled) {
      params.set('med', '1');
      if (state.mediaUrl.trim()) {
        params.set('murl', state.mediaUrl.trim());
      } else if (state.mediaFile) {
        params.set('mf', state.mediaFile);
      }
      params.set('ml', state.mediaLayout);
      params.set('mb', state.mediaBlend);
      params.set('mo', state.mediaOpacity.toFixed(2));
      params.set('ms', state.mediaScale.toFixed(2));
      params.set('mr', state.mediaRate.toFixed(2));
    }
  }

  if (state.capEnabled) {
    params.set('cap', '1');
    params.set('cm', String(state.capStyle));
    params.set('cf', String(state.capFont));
    params.set('cp', state.capPace.toFixed(1));
    params.set('cs', state.capSize.toFixed(2));
    params.set('co', state.capOpacity.toFixed(2));
    if (state.capShuffle) params.set('cr', '1');
    if (state.capBlend) params.set('cbm', '1');
    const lines = parseCaptionLines(state.capLines);
    if (lines.length) {
      params.set('txt', lines.join('|').slice(0, 800));
    }
  }

  for (const [k, v] of Object.entries(extra)) {
    params.set(k, String(v));
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function parseHexParam(val, fallback) {
  if (!val) return fallback;
  const clean = val.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length === 6) return `#${clean.toLowerCase()}`;
  return fallback;
}

function loadInitialState() {
  const params = new URLSearchParams(window.location.search);
  const presetId = params.get('preset');
  const matchedPreset = PRESETS.find((p) => p.id === presetId);

  const spiralParamKeys = ['m', 'a', 't', 'b', 's', 'd', 'p', 'w', 'sf', 'ch', 'ir', 'dp', 'ca', 'cb', 'cg'];
  const hasExplicitConfig = Boolean(matchedPreset) || spiralParamKeys.some((k) => params.has(k));

  // Generate a fresh random spiral every time the link is opened without explicit params
  const state = hasExplicitConfig
    ? {
        ...(matchedPreset || PRESETS[0]),
        presetName: matchedPreset ? matchedPreset.name : 'Custom',
        interactive: true,
        showDot: false,
        ...DEFAULT_CAPTION_STATE,
        ...DEFAULT_MEDIA_STATE,
      }
    : generateRandomConfig();

  if (!params.has('s') && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    state.speed = 0.45;
  }

  let customized = false;
  const numParam = (key, min, max, isInt = false) => {
    if (!params.has(key)) return null;
    const n = parseFloat(params.get(key));
    if (!Number.isFinite(n)) return null;
    customized = true;
    const clamped = clamp(n, min, max);
    return isInt ? Math.round(clamped) : clamped;
  };

  const m = numParam('m', 0, 4, true);
  if (m !== null) state.mode = m;
  const a = numParam('a', 1, 24, true);
  if (a !== null) state.arms = a;
  const t = numParam('t', 0.5, 14);
  if (t !== null) state.tightness = t;
  const b = numParam('b', 0.15, 0.85);
  if (b !== null) state.balance = b;
  const s = numParam('s', 0, 4.5);
  if (s !== null) state.speed = s;
  if (params.has('d')) {
    state.direction = params.get('d') === '-1' ? -1 : 1;
    customized = true;
  }
  const p = numParam('p', 0, 1);
  if (p !== null) state.pulse = p;
  const w = numParam('w', 0, 1);
  if (w !== null) state.warp = w;
  const sf = numParam('sf', 0, 1);
  if (sf !== null) state.softness = sf;
  const ch = numParam('ch', 0, 1);
  if (ch !== null) state.chroma = ch;
  const ir = numParam('ir', 0, 1);
  if (ir !== null) state.iridescence = ir;
  const dp = numParam('dp', 0, 1);
  if (dp !== null) state.depth = dp;

  if (params.has('ca')) { state.colorA = parseHexParam(params.get('ca'), state.colorA); customized = true; }
  if (params.has('cb')) { state.colorB = parseHexParam(params.get('cb'), state.colorB); customized = true; }
  if (params.has('cg')) { state.colorGlow = parseHexParam(params.get('cg'), state.colorGlow); customized = true; }

  if (params.get('dot') === '1') state.showDot = true;
  if (params.get('int') === '0') state.interactive = false;

  // Caption URL parameters (work with both explicit and random spirals)
  if (params.get('cap') === '1' || params.has('txt')) state.capEnabled = true;
  if (params.has('txt')) {
    const rawTxt = params.get('txt') || '';
    const parsed = rawTxt.split('|').map((s) => s.trim()).filter(Boolean);
    if (parsed.length) state.capLines = parsed.join('\n');
  }
  const cm = numParam('cm', 0, 3, true);
  if (cm !== null) state.capStyle = cm;
  const cf = numParam('cf', 0, 2, true);
  if (cf !== null) state.capFont = cf;
  const cp = numParam('cp', 0.8, 6.0);
  if (cp !== null) state.capPace = cp;
  const cs = numParam('cs', 0.6, 2.2);
  if (cs !== null) state.capSize = cs;
  const co = numParam('co', 0.15, 1.0);
  if (co !== null) state.capOpacity = co;
  if (params.get('cr') === '1') state.capShuffle = true;
  if (params.get('cbm') === '1') state.capBlend = true;

  // Standalone R2 file mode: /filename, /e/filename, or ?e=filename
  const pathFile = getPathMediaFile();
  const eParam = normalizeMediaFilename(params.get('e') || '');
  const standaloneFile = pathFile || eParam;
  if (standaloneFile) {
    state.mediaEnabled = true;
    state.mediaStandalone = true;
    state.mediaFile = standaloneFile;
    state.mediaLayout = 'fit';
    state.mediaBlend = 'normal';
    state.mediaOpacity = 1.0;
    state.mediaScale = 1.0;
  }

  // Media overlay URL parameters (R2 clip or custom URL)
  const medParam = params.get('med');
  if (medParam === '1' || params.has('mf') || params.has('murl')) {
    state.mediaEnabled = true;
  } else if (medParam && medParam !== '0') {
    state.mediaEnabled = true;
    state.mediaFile = medParam;
  }
  if (params.has('mf')) {
    const mf = (params.get('mf') || '').trim();
    if (mf) state.mediaFile = mf;
  }
  if (params.has('murl')) {
    const murl = (params.get('murl') || '').trim();
    if (/^https?:\/\//i.test(murl)) state.mediaUrl = murl;
  }
  const ml = params.get('ml');
  if (ml && VALID_MEDIA_LAYOUTS.includes(ml)) state.mediaLayout = ml;
  const mb = params.get('mb');
  if (mb && VALID_MEDIA_BLENDS.includes(mb)) state.mediaBlend = mb;
  const mo = numParam('mo', 0.1, 1.0);
  if (mo !== null) state.mediaOpacity = mo;
  const ms = numParam('ms', 0.45, 1.25);
  if (ms !== null) state.mediaScale = ms;
  const mr = numParam('mr', 0.4, 2.0);
  if (mr !== null) state.mediaRate = mr;

  if (customized && !matchedPreset) {
    state.presetName = 'Custom';
  }

  return {
    state,
    autoTrick: params.get('trick') === '1',
  };
}

// ===== Main Application =====
const canvas = document.getElementById('spiral-canvas');
const renderer = new SpiralRenderer(canvas);
const audio = new HypnoAudio();

const { state: targetState, autoTrick } = loadInitialState();

const liveState = { ...targetState };
const runtime = {
  phase: 0,
  clock: 0,
  pointerX: 0,
  pointerY: 0,
  targetPointerX: 0,
  targetPointerY: 0,
  pointerStrength: 0,
  targetPointerStrength: 0,
  pointerActiveUntil: 0,
  isDragging: false,
  colorA: hexToRgbNorm(targetState.colorA),
  colorB: hexToRgbNorm(targetState.colorB),
  colorGlow: hexToRgbNorm(targetState.colorGlow),
};

let isPlaying = true;
let isDrawerOpen = false;
let isHudVisible = false; // Hidden on initial load until user clicks or taps once

// 20-Second Optical Illusion State
const illusion = {
  active: false,
  startTime: 0,
  savedState: null,
};

// Hypnotic Captions Playback State
const captions = {
  lines: [],
  index: 0,
  elapsed: 0,
  stepCount: 0,
};

// ===== DOM References =====
const els = {
  mediaLayer: document.getElementById('media-layer'),
  mediaVideo: document.getElementById('media-video'),
  mediaImage: document.getElementById('media-image'),
  captionLayer: document.getElementById('caption-layer'),
  captionText: document.getElementById('caption-text'),
  presetGrid: document.getElementById('preset-grid'),
  drawer: document.getElementById('config-drawer'),
  btnToggleDrawer: document.getElementById('btn-toggle-drawer'),
  btnCloseDrawer: document.getElementById('btn-close-drawer'),
  btnPlay: document.getElementById('btn-play'),
  iconPause: document.getElementById('icon-pause'),
  iconPlay: document.getElementById('icon-play'),
  btnIllusion: document.getElementById('btn-illusion'),
  btnRandomize: document.getElementById('btn-randomize'),
  btnMedia: document.getElementById('btn-media'),
  btnCaptions: document.getElementById('btn-captions'),
  btnAudio: document.getElementById('btn-audio'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  btnShare: document.getElementById('btn-share'),
  btnFullscreen: document.getElementById('btn-fullscreen'),
  btnReset: document.getElementById('btn-reset'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnCopyTrickLink: document.getElementById('btn-copy-trick-link'),
  modeBtns: Array.from(document.querySelectorAll('#mode-selector .seg-btn')),
  mediaLayoutBtns: Array.from(document.querySelectorAll('#media-layout-selector .seg-btn')),
  mediaBlendBtns: Array.from(document.querySelectorAll('#media-blend-selector .seg-btn')),
  capStyleBtns: Array.from(document.querySelectorAll('#cap-style-selector .seg-btn')),
  capFontBtns: Array.from(document.querySelectorAll('#cap-font-selector .seg-btn')),
  capPackBtns: Array.from(document.querySelectorAll('#caption-packs .pack-btn')),
  dirInward: document.getElementById('dir-inward'),
  dirOutward: document.getElementById('dir-outward'),
  arms: document.getElementById('ctrl-arms'),
  tightness: document.getElementById('ctrl-tightness'),
  balance: document.getElementById('ctrl-balance'),
  speed: document.getElementById('ctrl-speed'),
  pulse: document.getElementById('ctrl-pulse'),
  warp: document.getElementById('ctrl-warp'),
  softness: document.getElementById('ctrl-softness'),
  chroma: document.getElementById('ctrl-chroma'),
  iridescence: document.getElementById('ctrl-iridescence'),
  depth: document.getElementById('ctrl-depth'),
  colorA: document.getElementById('ctrl-color-a'),
  colorB: document.getElementById('ctrl-color-b'),
  colorGlow: document.getElementById('ctrl-color-glow'),
  mediaEnabled: document.getElementById('ctrl-media-enabled'),
  mediaSelect: document.getElementById('ctrl-media-select'),
  mediaUrl: document.getElementById('ctrl-media-url'),
  mediaOpacity: document.getElementById('ctrl-media-opacity'),
  mediaScale: document.getElementById('ctrl-media-scale'),
  mediaRate: document.getElementById('ctrl-media-rate'),
  capEnabled: document.getElementById('ctrl-cap-enabled'),
  capLines: document.getElementById('ctrl-cap-lines'),
  capPace: document.getElementById('ctrl-cap-pace'),
  capSize: document.getElementById('ctrl-cap-size'),
  capOpacity: document.getElementById('ctrl-cap-opacity'),
  capShuffle: document.getElementById('ctrl-cap-shuffle'),
  capBlend: document.getElementById('ctrl-cap-blend'),
  interactive: document.getElementById('ctrl-interactive'),
  showDot: document.getElementById('ctrl-dot'),
  vals: {
    arms: document.getElementById('val-arms'),
    tightness: document.getElementById('val-tightness'),
    balance: document.getElementById('val-balance'),
    speed: document.getElementById('val-speed'),
    pulse: document.getElementById('val-pulse'),
    warp: document.getElementById('val-warp'),
    softness: document.getElementById('val-softness'),
    chroma: document.getElementById('val-chroma'),
    iridescence: document.getElementById('val-iridescence'),
    depth: document.getElementById('val-depth'),
    mediaOpacity: document.getElementById('val-media-opacity'),
    mediaScale: document.getElementById('val-media-scale'),
    mediaRate: document.getElementById('val-media-rate'),
    capPace: document.getElementById('val-cap-pace'),
    capSize: document.getElementById('val-cap-size'),
    capOpacity: document.getElementById('val-cap-opacity'),
    hexA: document.getElementById('hex-color-a'),
    hexB: document.getElementById('hex-color-b'),
    hexGlow: document.getElementById('hex-color-glow'),
  },
  ringProgress: document.getElementById('ring-progress'),
  illusionCountdown: document.getElementById('illusion-countdown'),
  illusionHint: document.getElementById('illusion-hint'),
  aftereffectScreen: document.getElementById('aftereffect-screen'),
  btnBackToSpiral: document.getElementById('btn-back-to-spiral'),
  btnRetryIllusion: document.getElementById('btn-retry-illusion'),
  toast: document.getElementById('toast'),
};

// ===== Toast Helper =====
let toastTimeout = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    els.toast.classList.remove('visible');
  }, 2200);
}

// ===== Build Preset Cards =====
function buildPresetGrid() {
  els.presetGrid.innerHTML = '';
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-card';
    btn.dataset.presetId = preset.id;
    btn.innerHTML = `
      <span class="preset-swatch" style="background: conic-gradient(from 0deg, ${preset.colorA}, ${preset.colorGlow}, ${preset.colorB}, ${preset.colorA});"></span>
      <span>
        <span class="preset-name">${preset.name}</span>
        <span class="preset-tag">${preset.tag}</span>
      </span>
    `;
    btn.addEventListener('click', () => applyPreset(preset));
    els.presetGrid.appendChild(btn);
  }
}

function applyPreset(preset) {
  Object.assign(targetState, preset, { presetName: preset.name });
  syncUIFromState();
  syncUrlSilently();
  showToast(preset.name);
}

function markCustom() {
  targetState.presetName = 'Custom';
  for (const card of els.presetGrid.children) {
    card.classList.remove('active');
  }
  syncUrlSilently();
}

function syncUIFromState() {
  for (const card of els.presetGrid.children) {
    card.classList.toggle('active', card.dataset.presetId === targetState.id && targetState.presetName !== 'Custom');
  }

  for (const btn of els.modeBtns) {
    btn.classList.toggle('active', Number(btn.dataset.mode) === targetState.mode);
  }

  els.dirInward.classList.toggle('active', targetState.direction === 1);
  els.dirOutward.classList.toggle('active', targetState.direction === -1);

  els.arms.value = targetState.arms;
  els.tightness.value = targetState.tightness;
  els.balance.value = targetState.balance;
  els.speed.value = targetState.speed;
  els.pulse.value = targetState.pulse;
  els.warp.value = targetState.warp;
  els.softness.value = targetState.softness;
  els.chroma.value = targetState.chroma;
  els.iridescence.value = targetState.iridescence;
  els.depth.value = targetState.depth;

  els.colorA.value = targetState.colorA;
  els.colorB.value = targetState.colorB;
  els.colorGlow.value = targetState.colorGlow;

  els.interactive.checked = targetState.interactive;
  els.showDot.checked = targetState.showDot;
  document.body.classList.toggle('dot-hidden', !targetState.showDot);

  els.vals.arms.textContent = String(targetState.arms);
  els.vals.tightness.textContent = targetState.tightness.toFixed(1);
  els.vals.balance.textContent = `${Math.round(targetState.balance * 100)}%`;
  els.vals.speed.textContent = `${targetState.speed.toFixed(2)}×`;
  els.vals.pulse.textContent = targetState.pulse.toFixed(2);
  els.vals.warp.textContent = targetState.warp.toFixed(2);
  els.vals.softness.textContent = targetState.softness.toFixed(2);
  els.vals.chroma.textContent = targetState.chroma.toFixed(2);
  els.vals.iridescence.textContent = targetState.iridescence.toFixed(2);
  els.vals.depth.textContent = targetState.depth.toFixed(2);

  els.vals.hexA.textContent = targetState.colorA.toUpperCase();
  els.vals.hexB.textContent = targetState.colorB.toUpperCase();
  els.vals.hexGlow.textContent = targetState.colorGlow.toUpperCase();

  // Sync caption controls
  els.capEnabled.checked = targetState.capEnabled;
  if (document.activeElement !== els.capLines) {
    els.capLines.value = targetState.capLines;
  }
  els.capPace.value = targetState.capPace;
  els.capSize.value = targetState.capSize;
  els.capOpacity.value = targetState.capOpacity;
  els.capShuffle.checked = targetState.capShuffle;
  els.capBlend.checked = targetState.capBlend;

  els.vals.capPace.textContent = `${targetState.capPace.toFixed(1)}s`;
  els.vals.capSize.textContent = `${targetState.capSize.toFixed(2)}×`;
  els.vals.capOpacity.textContent = `${Math.round(targetState.capOpacity * 100)}%`;

  for (const btn of els.capStyleBtns) {
    btn.classList.toggle('active', Number(btn.dataset.capStyle) === targetState.capStyle);
  }
  for (const btn of els.capFontBtns) {
    btn.classList.toggle('active', Number(btn.dataset.capFont) === targetState.capFont);
  }

  // Sync media overlay controls
  els.mediaEnabled.checked = targetState.mediaEnabled;
  if (document.activeElement !== els.mediaUrl) {
    els.mediaUrl.value = targetState.mediaUrl;
  }
  if (targetState.mediaFile && els.mediaSelect.querySelector(`option[value="${CSS.escape(targetState.mediaFile)}"]`)) {
    els.mediaSelect.value = targetState.mediaFile;
  }
  els.mediaOpacity.value = targetState.mediaOpacity;
  els.mediaScale.value = targetState.mediaScale;
  els.mediaRate.value = targetState.mediaRate;

  els.vals.mediaOpacity.textContent = `${Math.round(targetState.mediaOpacity * 100)}%`;
  els.vals.mediaScale.textContent = `${Math.round(targetState.mediaScale * 100)}%`;
  els.vals.mediaRate.textContent = `${targetState.mediaRate.toFixed(2)}×`;

  for (const btn of els.mediaLayoutBtns) {
    btn.classList.toggle('active', btn.dataset.mediaLayout === targetState.mediaLayout);
  }
  for (const btn of els.mediaBlendBtns) {
    btn.classList.toggle('active', btn.dataset.mediaBlend === targetState.mediaBlend);
  }

  syncCaptionAppearance();
  syncMediaOverlay();
}

// ===== R2 Media Overlay Engine (Video & GIF) =====
let loadedMediaUrl = '';
let loadedMediaType = '';

function populateMediaSelect() {
  els.mediaSelect.innerHTML = '';
  for (const item of mediaCatalog) {
    const opt = document.createElement('option');
    opt.value = item.file;
    opt.textContent = item.name;
    els.mediaSelect.appendChild(opt);
  }
  if (targetState.mediaFile && !mediaCatalog.some((i) => i.file === targetState.mediaFile)) {
    const opt = document.createElement('option');
    opt.value = targetState.mediaFile;
    opt.textContent = targetState.mediaFile;
    els.mediaSelect.appendChild(opt);
  }
  els.mediaSelect.value = targetState.mediaFile;
}

function resolveMediaUrl(state) {
  const custom = (state.mediaUrl || '').trim();
  if (/^https?:\/\//i.test(custom)) return custom;
  const file = (state.mediaFile || '').trim();
  if (!file) return '';
  if (/^https?:\/\//i.test(file)) return file;
  return `${R2_BASE_URL}/${encodeURIComponent(file).replace(/%2F/g, '/')}`;
}

function isVideoMediaUrl(url) {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}

function syncMediaOverlay() {
  const url = resolveMediaUrl(targetState);
  const active = targetState.mediaEnabled && Boolean(url);

  document.body.classList.toggle('media-active', active);
  els.btnMedia.classList.toggle('active', targetState.mediaEnabled);
  els.btnMedia.setAttribute('aria-pressed', String(targetState.mediaEnabled));

  els.mediaLayer.style.setProperty('--media-opacity', String(targetState.mediaOpacity));
  els.mediaLayer.style.setProperty('--media-scale', String(targetState.mediaScale));

  els.mediaLayer.classList.remove('layout-fit', 'layout-fullscreen', 'layout-centered');
  els.mediaLayer.classList.add(`layout-${targetState.mediaLayout}`);

  for (const b of VALID_MEDIA_BLENDS) {
    els.mediaLayer.classList.remove(`blend-${b}`);
  }
  els.mediaLayer.classList.add(`blend-${targetState.mediaBlend}`);

  if (!active) {
    if (!els.mediaVideo.paused) {
      els.mediaVideo.pause();
    }
    return;
  }

  const isVideo = isVideoMediaUrl(url);
  if (isVideo) {
    els.mediaImage.hidden = true;
    els.mediaVideo.hidden = false;

    if (loadedMediaUrl !== url || loadedMediaType !== 'video') {
      loadedMediaUrl = url;
      loadedMediaType = 'video';
      els.mediaVideo.src = url;
      els.mediaVideo.load();
    }

    els.mediaVideo.playbackRate = targetState.mediaRate;
    if (isPlaying && !illusion.active) {
      els.mediaVideo.play().catch(() => {});
    } else {
      els.mediaVideo.pause();
    }
  } else {
    if (!els.mediaVideo.paused) els.mediaVideo.pause();
    els.mediaVideo.hidden = true;
    els.mediaImage.hidden = false;

    if (loadedMediaUrl !== url || loadedMediaType !== 'image') {
      loadedMediaUrl = url;
      loadedMediaType = 'image';
      els.mediaImage.src = url;
    }
  }
}

function syncCaptionAppearance() {
  captions.lines = parseCaptionLines(targetState.capLines);
  const active = targetState.capEnabled && captions.lines.length > 0;
  document.body.classList.toggle('captions-active', active);
  els.btnCaptions.classList.toggle('active', targetState.capEnabled);
  els.btnCaptions.setAttribute('aria-pressed', String(targetState.capEnabled));

  els.captionLayer.classList.toggle('blend-diff', targetState.capBlend);
  els.captionText.style.setProperty('--cap-scale', String(targetState.capSize));
  els.captionText.classList.remove('font-serif', 'font-sans', 'font-mono');
  const fontClass = targetState.capFont === 1 ? 'font-sans' : targetState.capFont === 2 ? 'font-mono' : 'font-serif';
  els.captionText.classList.add(fontClass);

  if (captions.lines.length > 0) {
    captions.index = captions.index % captions.lines.length;
    if (!els.captionText.textContent || !captions.lines.includes(els.captionText.textContent)) {
      els.captionText.textContent = captions.lines[captions.index];
    }
  } else {
    els.captionText.textContent = '';
  }
}

function advanceCaptionPhrase() {
  const count = captions.lines.length;
  if (count === 0) return;

  if (targetState.capShuffle && count > 1) {
    let next = Math.floor(Math.random() * count);
    if (next === captions.index) {
      next = (next + 1) % count;
    }
    captions.index = next;
  } else {
    captions.index = (captions.index + 1) % count;
  }
  captions.stepCount += 1;
  els.captionText.textContent = captions.lines[captions.index];
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function updateCaptions(dt) {
  if (!targetState.capEnabled || illusion.active || captions.lines.length === 0) return;

  const duration = Math.max(0.6, targetState.capPace);
  if (isPlaying) {
    captions.elapsed += dt;
    if (captions.elapsed >= duration) {
      captions.elapsed %= duration;
      advanceCaptionPhrase();
    }
  }

  const u = clamp(captions.elapsed / duration, 0, 1);
  const maxAlpha = targetState.capOpacity;
  let alpha = 0;
  let scale = 1;
  let translateY = 0;
  let rotateDeg = 0;
  let blurPx = 0;

  if (targetState.capStyle === 0) {
    // Fade: slow ethereal materialize, serene hold, soft dissolve
    const fadeIn = smoothstep(0.0, 0.24, u);
    const fadeOut = 1 - smoothstep(0.74, 1.0, u);
    alpha = fadeIn * fadeOut * maxAlpha;
    scale = 0.94 + 0.08 * u;
    blurPx = (1 - Math.min(fadeIn, fadeOut)) * 4;
  } else if (targetState.capStyle === 1) {
    // Pulse: smooth rhythmic swell emerging toward the viewer
    const env = Math.pow(Math.sin(Math.PI * u), 1.25);
    alpha = env * maxAlpha;
    scale = 0.72 + 0.44 * Math.pow(u, 0.85);
    blurPx = (1 - env) * 2.5;
  } else if (targetState.capStyle === 2) {
    // Subliminal: brief, crisp flash between quiet hypnotic pauses
    const flashIn = smoothstep(0.02, 0.06, u);
    const flashOut = 1 - smoothstep(0.14, 0.21, u);
    alpha = flashIn * flashOut * maxAlpha;
    scale = 0.98 + 0.06 * smoothstep(0.02, 0.21, u);
  } else {
    // Drift: words float gently up out of the vortex with soft alternating tilt
    const env = Math.sin(Math.PI * u);
    alpha = env * env * maxAlpha;
    scale = 0.68 + 0.62 * u;
    translateY = (0.5 - u) * 28;
    const tiltDir = captions.stepCount % 2 === 0 ? 1 : -1;
    rotateDeg = tiltDir * (-1.8 + 3.6 * u);
    blurPx = (1 - env) * 3.5;
  }

  els.captionText.style.opacity = alpha.toFixed(3);
  els.captionText.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rotateDeg.toFixed(2)}deg)`;
  els.captionText.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
}

let urlDebounce = null;
function syncUrlSilently() {
  clearTimeout(urlDebounce);
  urlDebounce = setTimeout(() => {
    const nextUrl = buildSharePathAndQuery(targetState);
    window.history.replaceState(null, '', nextUrl);
  }, 180);
}

// ===== Drawer & HUD Visibility =====
function setHudVisible(visible) {
  isHudVisible = visible;
  document.body.classList.toggle('hud-hidden', !visible);
  if (!visible && isDrawerOpen) {
    setDrawerOpen(false);
  }
}

function setDrawerOpen(open) {
  isDrawerOpen = open;
  document.body.classList.toggle('drawer-open', open);
  els.drawer.classList.toggle('open', open);
  els.drawer.setAttribute('aria-hidden', String(!open));
  els.btnToggleDrawer.setAttribute('aria-expanded', String(open));
  els.btnToggleDrawer.classList.toggle('active', open);
  if (open && !isHudVisible) {
    setHudVisible(true);
  }
}

// ===== Play / Pause =====
function setPlaying(playing) {
  isPlaying = playing;
  els.iconPause.hidden = !playing;
  els.iconPlay.hidden = playing;
  els.btnPlay.classList.toggle('active', !playing);
  audio.sync(targetState.speed, targetState.direction, isPlaying);
  if (targetState.mediaEnabled && loadedMediaType === 'video') {
    if (playing && !illusion.active) els.mediaVideo.play().catch(() => {});
    else els.mediaVideo.pause();
  }
}

// ===== Randomize Generator =====
function randomizeSpiral() {
  const next = generateRandomConfig();
  Object.assign(targetState, {
    ...next,
    interactive: targetState.interactive,
    showDot: targetState.showDot,
    capEnabled: targetState.capEnabled,
    capLines: targetState.capLines,
    capStyle: targetState.capStyle,
    capFont: targetState.capFont,
    capPace: targetState.capPace,
    capSize: targetState.capSize,
    capOpacity: targetState.capOpacity,
    capShuffle: targetState.capShuffle,
    capBlend: targetState.capBlend,
    mediaEnabled: targetState.mediaEnabled,
    mediaFile: targetState.mediaFile,
    mediaUrl: targetState.mediaUrl,
    mediaLayout: targetState.mediaLayout,
    mediaBlend: targetState.mediaBlend,
    mediaOpacity: targetState.mediaOpacity,
    mediaScale: targetState.mediaScale,
    mediaRate: targetState.mediaRate,
  });

  syncUIFromState();
  syncUrlSilently();
  showToast('Randomized');
}

// ===== 20-Second Motion Aftereffect ("The Trick") =====
function startIllusionChallenge() {
  els.aftereffectScreen.hidden = true;
  setDrawerOpen(false);
  setPlaying(true);

  illusion.savedState = { ...targetState };
  illusion.active = true;
  illusion.startTime = performance.now();

  if (targetState.speed < 1.35) {
    targetState.speed = 1.65;
  }

  document.body.classList.add('illusion-active');
  syncMediaOverlay();
  els.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
  els.illusionCountdown.textContent = String(ILLUSION_DURATION_SEC);
  els.illusionHint.textContent = 'Keep your eyes on the center';
}

function stopIllusionChallenge(showReveal = false) {
  if (!illusion.active) return;
  illusion.active = false;
  document.body.classList.remove('illusion-active');
  syncMediaOverlay();

  if (illusion.savedState) {
    targetState.speed = illusion.savedState.speed;
    illusion.savedState = null;
  }

  if (showReveal) {
    setPlaying(false);
    els.aftereffectScreen.hidden = false;
  } else {
    setHudVisible(true);
  }
}

function updateIllusion(now) {
  if (!illusion.active) return;
  const elapsed = (now - illusion.startTime) / 1000;
  const progress = clamp(elapsed / ILLUSION_DURATION_SEC, 0, 1);
  const remaining = Math.max(0, Math.ceil(ILLUSION_DURATION_SEC - elapsed));

  els.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
  els.illusionCountdown.textContent = String(remaining);

  if (remaining <= 5 && remaining > 0) {
    els.illusionHint.textContent = 'Almost done, stay locked on the dot';
  } else if (remaining <= 12) {
    els.illusionHint.textContent = 'Stay relaxed and keep staring at the center';
  }

  if (elapsed >= ILLUSION_DURATION_SEC) {
    stopIllusionChallenge(true);
  }
}

// ===== Share Links =====
async function copyUrlToClipboard(extra = {}, toastMsg = 'Link copied') {
  const pathAndQuery = buildSharePathAndQuery(targetState, extra);
  const url = `${window.location.origin}${pathAndQuery}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast(toastMsg);
  } catch {
    window.prompt('Copy this link:', url);
  }
}

// ===== Pointer / Touch Helpers =====
function updatePointerCoords(clientX, clientY, strength) {
  if (!targetState.interactive || illusion.active) return;
  const minDim = Math.min(window.innerWidth, window.innerHeight) || 1;
  runtime.targetPointerX = clamp((clientX - window.innerWidth * 0.5) / minDim, -0.75, 0.75);
  runtime.targetPointerY = clamp(-(clientY - window.innerHeight * 0.5) / minDim, -0.75, 0.75);
  runtime.targetPointerStrength = strength;
  runtime.pointerActiveUntil = performance.now() + 2400;
}

// ===== Bind UI Controls =====
function bindControls() {
  for (const btn of els.modeBtns) {
    btn.addEventListener('click', () => {
      targetState.mode = Number(btn.dataset.mode);
      syncUIFromState();
      markCustom();
    });
  }

  const setDir = (d) => {
    targetState.direction = d;
    syncUIFromState();
    markCustom();
    audio.sync(targetState.speed, targetState.direction, isPlaying);
  };
  els.dirInward.addEventListener('click', () => setDir(1));
  els.dirOutward.addEventListener('click', () => setDir(-1));

  const bindRange = (el, key, parseFn = parseFloat) => {
    el.addEventListener('input', () => {
      targetState[key] = parseFn(el.value);
      syncUIFromState();
      markCustom();
      if (key === 'speed') {
        audio.sync(targetState.speed, targetState.direction, isPlaying);
      }
    });
  };

  bindRange(els.arms, 'arms', (v) => parseInt(v, 10));
  bindRange(els.tightness, 'tightness');
  bindRange(els.balance, 'balance');
  bindRange(els.speed, 'speed');
  bindRange(els.pulse, 'pulse');
  bindRange(els.warp, 'warp');
  bindRange(els.softness, 'softness');
  bindRange(els.chroma, 'chroma');
  bindRange(els.iridescence, 'iridescence');
  bindRange(els.depth, 'depth');

  const bindColor = (el, key) => {
    el.addEventListener('input', () => {
      targetState[key] = el.value;
      syncUIFromState();
      markCustom();
    });
  };
  bindColor(els.colorA, 'colorA');
  bindColor(els.colorB, 'colorB');
  bindColor(els.colorGlow, 'colorGlow');

  els.interactive.addEventListener('change', () => {
    targetState.interactive = els.interactive.checked;
    syncUrlSilently();
  });

  els.showDot.addEventListener('change', () => {
    targetState.showDot = els.showDot.checked;
    document.body.classList.toggle('dot-hidden', !targetState.showDot);
    syncUrlSilently();
  });

  // Caption controls
  const toggleCaptions = (forceState) => {
    const next = typeof forceState === 'boolean' ? forceState : !targetState.capEnabled;
    targetState.capEnabled = next;
    if (next && parseCaptionLines(targetState.capLines).length === 0) {
      targetState.capLines = CAPTION_PACKS.trance.join('\n');
    }
    captions.elapsed = 0;
    captions.index = 0;
    syncUIFromState();
    syncUrlSilently();
    showToast(next ? 'Captions on' : 'Captions off');
  };

  els.btnCaptions.addEventListener('click', () => toggleCaptions());
  els.capEnabled.addEventListener('change', () => toggleCaptions(els.capEnabled.checked));

  els.capLines.addEventListener('input', () => {
    targetState.capLines = els.capLines.value;
    captions.index = 0;
    captions.elapsed = 0;
    syncCaptionAppearance();
    syncUrlSilently();
  });

  for (const btn of els.capPackBtns) {
    btn.addEventListener('click', () => {
      const pack = CAPTION_PACKS[btn.dataset.pack];
      if (!pack) return;
      targetState.capLines = pack.join('\n');
      targetState.capEnabled = true;
      captions.index = 0;
      captions.elapsed = 0;
      els.capLines.value = targetState.capLines;
      syncUIFromState();
      syncUrlSilently();
      showToast(`${btn.textContent} captions`);
    });
  }

  for (const btn of els.capStyleBtns) {
    btn.addEventListener('click', () => {
      targetState.capStyle = Number(btn.dataset.capStyle);
      captions.elapsed = 0;
      syncUIFromState();
      syncUrlSilently();
    });
  }

  for (const btn of els.capFontBtns) {
    btn.addEventListener('click', () => {
      targetState.capFont = Number(btn.dataset.capFont);
      syncUIFromState();
      syncUrlSilently();
    });
  }

  bindRange(els.capPace, 'capPace');
  bindRange(els.capSize, 'capSize');
  bindRange(els.capOpacity, 'capOpacity');

  els.capShuffle.addEventListener('change', () => {
    targetState.capShuffle = els.capShuffle.checked;
    syncUrlSilently();
  });

  els.capBlend.addEventListener('change', () => {
    targetState.capBlend = els.capBlend.checked;
    syncCaptionAppearance();
    syncUrlSilently();
  });

  // Media overlay controls
  const toggleMedia = (forceState) => {
    const next = typeof forceState === 'boolean' ? forceState : !targetState.mediaEnabled;
    targetState.mediaEnabled = next;
    syncUIFromState();
    syncUrlSilently();
    showToast(next ? 'Overlay on' : 'Overlay off');
  };

  els.btnMedia.addEventListener('click', () => toggleMedia());
  els.mediaEnabled.addEventListener('change', () => toggleMedia(els.mediaEnabled.checked));

  els.mediaSelect.addEventListener('change', () => {
    targetState.mediaFile = els.mediaSelect.value;
    targetState.mediaUrl = '';
    els.mediaUrl.value = '';
    targetState.mediaEnabled = true;
    syncUIFromState();
    syncUrlSilently();
  });

  els.mediaUrl.addEventListener('change', () => {
    const val = els.mediaUrl.value.trim();
    targetState.mediaUrl = val;
    if (/^https?:\/\//i.test(val)) {
      targetState.mediaEnabled = true;
    }
    syncUIFromState();
    syncUrlSilently();
  });

  for (const btn of els.mediaLayoutBtns) {
    btn.addEventListener('click', () => {
      const nextLayout = btn.dataset.mediaLayout;
      targetState.mediaLayout = nextLayout;
      if (nextLayout === 'fit') {
        targetState.mediaStandalone = true;
        targetState.mediaBlend = 'normal';
        targetState.mediaOpacity = 1.0;
      } else {
        targetState.mediaStandalone = false;
        if (targetState.mediaOpacity >= 0.99 && targetState.mediaBlend === 'normal') {
          targetState.mediaOpacity = 0.45;
          targetState.mediaBlend = 'screen';
        }
      }
      syncUIFromState();
      syncUrlSilently();
    });
  }

  for (const btn of els.mediaBlendBtns) {
    btn.addEventListener('click', () => {
      targetState.mediaBlend = btn.dataset.mediaBlend;
      syncUIFromState();
      syncUrlSilently();
    });
  }

  bindRange(els.mediaOpacity, 'mediaOpacity');
  bindRange(els.mediaScale, 'mediaScale');
  bindRange(els.mediaRate, 'mediaRate');

  els.btnPlay.addEventListener('click', () => setPlaying(!isPlaying));
  els.btnIllusion.addEventListener('click', () => startIllusionChallenge());
  els.btnRandomize.addEventListener('click', () => randomizeSpiral());

  els.btnAudio.addEventListener('click', async () => {
    // In standalone video mode (?e=file.mp4), toggle the video's own sound
    if (targetState.mediaEnabled && targetState.mediaLayout === 'fit' && loadedMediaType === 'video') {
      const nextMuted = !els.mediaVideo.muted;
      els.mediaVideo.muted = nextMuted;
      const on = !nextMuted;
      els.btnAudio.classList.toggle('active', on);
      els.btnAudio.setAttribute('aria-pressed', String(on));
      els.iconSoundOff.hidden = on;
      els.iconSoundOn.hidden = !on;
      showToast(on ? 'Video audio on' : 'Audio muted');
      return;
    }

    const on = await audio.toggle();
    els.btnAudio.classList.toggle('active', on);
    els.btnAudio.setAttribute('aria-pressed', String(on));
    els.iconSoundOff.hidden = on;
    els.iconSoundOn.hidden = !on;
    if (on) {
      audio.sync(targetState.speed, targetState.direction, isPlaying);
      showToast('Audio on');
    } else {
      showToast('Audio muted');
    }
  });

  els.btnShare.addEventListener('click', () => copyUrlToClipboard({}, 'Share link copied'));
  els.btnCopyLink.addEventListener('click', () => copyUrlToClipboard({}, 'Share link copied'));
  els.btnCopyTrickLink.addEventListener('click', () =>
    copyUrlToClipboard({ trick: 1 }, '20s trick link copied')
  );

  els.btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  els.btnToggleDrawer.addEventListener('click', () => setDrawerOpen(!isDrawerOpen));
  els.btnCloseDrawer.addEventListener('click', () => setDrawerOpen(false));
  els.btnReset.addEventListener('click', () => applyPreset(PRESETS[0]));

  els.btnBackToSpiral.addEventListener('click', () => {
    els.aftereffectScreen.hidden = true;
    setPlaying(true);
  });

  els.btnRetryIllusion.addEventListener('click', () => {
    startIllusionChallenge();
  });

  // ===== Canvas Interaction: Distinguish Tap/Click vs Finger/Mouse Drag =====
  const gesture = {
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    moved: 0,
    isTouch: false,
  };

  canvas.addEventListener('pointerdown', (e) => {
    gesture.active = true;
    gesture.pointerId = e.pointerId;
    gesture.startX = e.clientX;
    gesture.startY = e.clientY;
    gesture.moved = 0;
    gesture.isTouch = e.pointerType === 'touch';

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    runtime.isDragging = true;
    // Touching or pressing immediately engages smooth vortex pull
    updatePointerCoords(e.clientX, e.clientY, gesture.isTouch ? 1.3 : 1.0);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (gesture.active && e.pointerId === gesture.pointerId) {
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      gesture.moved = Math.max(gesture.moved, Math.hypot(dx, dy));
      // Running finger or dragging mouse bends & pulls the spiral smoothly
      updatePointerCoords(e.clientX, e.clientY, gesture.isTouch ? 1.4 : 1.1);
    } else if (e.pointerType === 'mouse') {
      // Subtle desktop hover pull — never reveals controls on its own
      updatePointerCoords(e.clientX, e.clientY, 0.55);
    }
  });

  const finishGesture = (e, cancelled = false) => {
    if (!gesture.active || e.pointerId !== gesture.pointerId) return;
    const wasTap = !cancelled && gesture.moved < 12;

    gesture.active = false;
    gesture.pointerId = null;
    runtime.isDragging = false;
    // Gently drift vortex back to center after lifting finger
    if (gesture.isTouch) {
      runtime.pointerActiveUntil = performance.now() + 350;
    }

    if (!wasTap) return;

    // Single click (desktop) or tap (mobile) reveals/toggles controls
    if (illusion.active) {
      stopIllusionChallenge(false);
      showToast('20s trick cancelled');
      return;
    }

    if (isDrawerOpen) {
      setDrawerOpen(false);
      return;
    }

    setHudVisible(!isHudVisible);
  };

  canvas.addEventListener('pointerup', (e) => finishGesture(e, false));
  canvas.addEventListener('pointercancel', (e) => finishGesture(e, true));

  // Prevent iOS Safari scroll/rubber-banding while sliding finger across spiral
  canvas.addEventListener('touchmove', (e) => {
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  window.addEventListener('pointerleave', () => {
    if (!runtime.isDragging) {
      runtime.pointerActiveUntil = 0;
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    const key = e.key.toLowerCase();

    if (e.code === 'Space') {
      e.preventDefault();
      if (illusion.active) {
        stopIllusionChallenge(false);
      } else {
        setPlaying(!isPlaying);
      }
    } else if (key === 'v') {
      els.btnMedia.click();
    } else if (key === 't') {
      els.btnCaptions.click();
    } else if (key === 'i') {
      if (illusion.active) stopIllusionChallenge(false);
      else startIllusionChallenge();
    } else if (key === 'r') {
      randomizeSpiral();
    } else if (key === 'c') {
      setDrawerOpen(!isDrawerOpen);
    } else if (key === 'f') {
      els.btnFullscreen.click();
    } else if (key === 'm') {
      els.btnAudio.click();
    } else if (key === 'h') {
      setHudVisible(!isHudVisible);
    } else if (key === 'escape') {
      if (illusion.active) stopIllusionChallenge(false);
      else if (!els.aftereffectScreen.hidden) {
        els.aftereffectScreen.hidden = true;
        setPlaying(true);
      } else if (isDrawerOpen) {
        setDrawerOpen(false);
      } else if (isHudVisible) {
        setHudVisible(false);
      }
    }
  });

  window.addEventListener('resize', () => renderer.resize());
}

// ===== Smooth Parameter Interpolation & Render Loop =====
function lerp(a, b, t) {
  return a + (b - a) * t;
}

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const smooth = 1 - Math.exp(-dt * 8.5);
  const colorSmooth = 1 - Math.exp(-dt * 6.5);

  liveState.mode = targetState.mode;
  liveState.arms = targetState.arms;
  liveState.tightness = lerp(liveState.tightness, targetState.tightness, smooth);
  liveState.balance = lerp(liveState.balance, targetState.balance, smooth);
  liveState.speed = lerp(liveState.speed, targetState.speed, smooth);
  liveState.pulse = lerp(liveState.pulse, targetState.pulse, smooth);
  liveState.warp = lerp(liveState.warp, targetState.warp, smooth);
  liveState.softness = lerp(liveState.softness, targetState.softness, smooth);
  liveState.chroma = lerp(liveState.chroma, targetState.chroma, smooth);
  liveState.iridescence = lerp(liveState.iridescence, targetState.iridescence, smooth);
  liveState.depth = lerp(liveState.depth, targetState.depth, smooth);

  const dstA = hexToRgbNorm(targetState.colorA);
  const dstB = hexToRgbNorm(targetState.colorB);
  const dstG = hexToRgbNorm(targetState.colorGlow);
  for (let i = 0; i < 3; i++) {
    runtime.colorA[i] = lerp(runtime.colorA[i], dstA[i], colorSmooth);
    runtime.colorB[i] = lerp(runtime.colorB[i], dstB[i], colorSmooth);
    runtime.colorGlow[i] = lerp(runtime.colorGlow[i], dstG[i], colorSmooth);
  }

  // Smooth pointer / finger tracking (returns to center when lifted or during 20s Trick)
  const pointerAlive =
    targetState.interactive &&
    !illusion.active &&
    (runtime.isDragging || now < runtime.pointerActiveUntil);

  const trackRate = runtime.isDragging ? 14.0 : 4.5;
  const ptrSmooth = 1 - Math.exp(-dt * trackRate);
  const desiredStrength = pointerAlive ? runtime.targetPointerStrength : 0;

  runtime.pointerStrength = lerp(runtime.pointerStrength, desiredStrength, ptrSmooth);
  runtime.pointerX = lerp(runtime.pointerX, pointerAlive ? runtime.targetPointerX : 0, ptrSmooth);
  runtime.pointerY = lerp(runtime.pointerY, pointerAlive ? runtime.targetPointerY : 0, ptrSmooth);

  if (isPlaying) {
    const velocity = liveState.speed * 2.4 * targetState.direction;
    runtime.phase += dt * velocity;
    runtime.clock += dt;
  }

  updateIllusion(now);
  updateCaptions(dt);
  const opaqueStandaloneMedia =
    targetState.mediaEnabled &&
    targetState.mediaLayout === 'fit' &&
    targetState.mediaOpacity >= 0.99 &&
    !illusion.active;
  if (!opaqueStandaloneMedia) {
    renderer.render(liveState, runtime);
  }
  requestAnimationFrame(frame);
}

// ===== Boot =====
buildPresetGrid();
populateMediaSelect();
syncUIFromState();
bindControls();
setHudVisible(false);

if (autoTrick) {
  setTimeout(() => startIllusionChallenge(), 350);
}

requestAnimationFrame(frame);
