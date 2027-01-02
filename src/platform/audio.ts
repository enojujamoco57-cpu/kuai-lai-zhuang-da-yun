// =============================================================================
// 纯代码 Web Audio API 8-bit 像素音效合成器（零外部音频依赖）
// -----------------------------------------------------------------------------
// - 静音状态通过 StorageAdapter 持久化
// - 在无浏览器 / AudioContext 被禁用环境下自动静默降级
// - 首次用户交互时自动 resume AudioContext（兼容 iOS / 手机浏览器策略）
// =============================================================================

import { getStorage, STORAGE_KEYS } from './storage';

export type SfxKind =
  | 'click'
  | 'tileFlip'
  | 'honk'
  | 'crash'
  | 'slotTick'
  | 'slotLand'
  | 'hit'
  | 'crit'
  | 'dodge'
  | 'heal'
  | 'ult'
  | 'gesture'
  | 'loot'
  | 'victory'
  | 'bossVictory'
  | 'defeat'
  | 'companion'
  | 'consumable'
  | 'achievement';

interface AudioSettings {
  muted?: boolean;
}

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted: boolean = Boolean(getStorage().get<AudioSettings>(STORAGE_KEYS.settings)?.muted);
const listeners = new Set<(m: boolean) => void>();

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoise(ac: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) return noiseBuffer;
  const len = Math.floor(ac.sampleRate * 0.5);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return buf;
}

function tone(
  ac: AudioContext,
  type: OscillatorType,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
): void {
  const t0 = ac.currentTime + startOffset;
  const t1 = t0 + duration;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t1);
  }
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.012, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, t1);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t1 + 0.01);
}

function noise(
  ac: AudioContext,
  startOffset: number,
  duration: number,
  gainPeak: number,
  filterFreq = 1200,
): void {
  const t0 = ac.currentTime + startOffset;
  const t1 = t0 + duration;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainPeak, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t1);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
  src.stop(t1 + 0.01);
}

const lastPlayed: Partial<Record<SfxKind, number>> = {};
const MIN_GAP_MS: Partial<Record<SfxKind, number>> = {
  hit: 55,
  crit: 60,
  dodge: 60,
  slotTick: 45,
  click: 40,
};

export function playSfx(kind: SfxKind): void {
  if (muted) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const minGap = MIN_GAP_MS[kind] ?? 0;
  if (minGap > 0 && now - (lastPlayed[kind] ?? 0) < minGap) return;
  lastPlayed[kind] = now;

  const ac = getCtx();
  if (!ac) return;

  try {
    switch (kind) {
      case 'click':
        tone(ac, 'square', 680, 920, 0, 0.045, 0.06);
        break;
      case 'tileFlip':
        tone(ac, 'triangle', 360, 560, 0, 0.06, 0.1);
        tone(ac, 'square', 720, 880, 0.03, 0.045, 0.045);
        break;
      case 'honk':
        // 大运重卡双音气喇叭
        tone(ac, 'sawtooth', 185, 182, 0, 0.32, 0.09);
        tone(ac, 'sawtooth', 233, 229, 0, 0.32, 0.08);
        tone(ac, 'sawtooth', 185, 178, 0.36, 0.24, 0.085);
        tone(ac, 'sawtooth', 233, 224, 0.36, 0.24, 0.075);
        break;
      case 'crash':
        // 撞飞爆炸 + 低频冲击
        noise(ac, 0, 0.38, 0.2, 1600);
        tone(ac, 'sawtooth', 160, 36, 0, 0.35, 0.16);
        tone(ac, 'square', 520, 120, 0.05, 0.22, 0.08);
        break;
      case 'slotTick':
        tone(ac, 'square', 960, 640, 0, 0.032, 0.045);
        break;
      case 'slotLand':
        tone(ac, 'square', 523.25, 523.25, 0, 0.08, 0.08);
        tone(ac, 'square', 659.25, 659.25, 0.07, 0.08, 0.08);
        tone(ac, 'square', 1046.5, 1046.5, 0.14, 0.2, 0.1);
        break;
      case 'hit':
        noise(ac, 0, 0.07, 0.1, 1400);
        tone(ac, 'square', 220, 95, 0, 0.08, 0.08);
        break;
      case 'crit':
        noise(ac, 0, 0.1, 0.14, 2400);
        tone(ac, 'sawtooth', 320, 110, 0, 0.11, 0.11);
        tone(ac, 'square', 880, 1320, 0.03, 0.12, 0.08);
        break;
      case 'dodge':
        tone(ac, 'triangle', 420, 980, 0, 0.1, 0.09);
        break;
      case 'heal':
        tone(ac, 'triangle', 523.25, 523.25, 0, 0.07, 0.09);
        tone(ac, 'triangle', 659.25, 659.25, 0.06, 0.07, 0.09);
        tone(ac, 'triangle', 783.99, 783.99, 0.12, 0.14, 0.1);
        break;
      case 'ult':
        tone(ac, 'sawtooth', 260, 1040, 0, 0.18, 0.11);
        tone(ac, 'square', 523.25, 523.25, 0.16, 0.09, 0.09);
        tone(ac, 'square', 783.99, 783.99, 0.22, 0.18, 0.1);
        noise(ac, 0.15, 0.16, 0.12, 2200);
        break;
      case 'gesture':
        // 手势特写震撼低音 + 街机叮
        tone(ac, 'sawtooth', 140, 48, 0, 0.26, 0.15);
        noise(ac, 0, 0.18, 0.14, 1800);
        tone(ac, 'square', 740, 1180, 0.05, 0.18, 0.08);
        break;
      case 'loot':
        tone(ac, 'square', 587.33, 587.33, 0, 0.07, 0.07);
        tone(ac, 'square', 880, 880, 0.07, 0.14, 0.085);
        break;
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => tone(ac, 'square', f, f, i * 0.085, i === 3 ? 0.26 : 0.08, 0.085));
        break;
      }
      case 'bossVictory': {
        const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
        const times = [0, 0.08, 0.16, 0.26, 0.34, 0.44];
        notes.forEach((f, i) => {
          tone(ac, 'square', f, f, times[i], i === 5 ? 0.38 : 0.08, 0.09);
          tone(ac, 'triangle', f / 2, f / 2, times[i], i === 5 ? 0.38 : 0.08, 0.08);
        });
        break;
      }
      case 'defeat': {
        const notes = [392, 369.99, 349.23, 311.13];
        notes.forEach((f, i) => tone(ac, 'sawtooth', f, f * 0.96, i * 0.14, i === 3 ? 0.36 : 0.13, 0.08));
        break;
      }
      case 'companion':
        // 可爱汪汪 + 欢快提示音
        tone(ac, 'square', 440, 620, 0, 0.07, 0.08);
        tone(ac, 'square', 520, 760, 0.09, 0.08, 0.08);
        tone(ac, 'triangle', 659.25, 987.77, 0.2, 0.18, 0.09);
        break;
      case 'consumable':
        // 随身道具启动：清脆气泡上扬 + 咔哒激活
        tone(ac, 'triangle', 380, 760, 0, 0.08, 0.1);
        tone(ac, 'square', 660, 990, 0.06, 0.07, 0.07);
        tone(ac, 'triangle', 880, 1174.66, 0.11, 0.12, 0.085);
        break;
      case 'achievement': {
        // 成就解锁：金色五音街机琶音 + 低音和声
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
        notes.forEach((f, i) => {
          tone(ac, 'square', f, f, i * 0.075, i === 4 ? 0.34 : 0.08, 0.085);
          if (i === 0 || i === 4) {
            tone(ac, 'triangle', f / 2, f / 2, i * 0.075, i === 4 ? 0.36 : 0.12, 0.08);
          }
        });
        break;
      }
    }
  } catch {
    /* ignore audio errors */
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(next: boolean): void {
  muted = next;
  getStorage().set<AudioSettings>(STORAGE_KEYS.settings, { muted });
  listeners.forEach((fn) => fn(muted));
}

export function toggleMuted(): boolean {
  setMuted(!muted);
  if (!muted) playSfx('click');
  return muted;
}

export function subscribeMuted(fn: (m: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
