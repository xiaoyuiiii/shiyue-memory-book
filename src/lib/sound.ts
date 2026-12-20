/**
 * Tiny foley engine for 拾页.
 * All sounds are synthesized locally with the Web Audio API: no downloads, no audio files.
 * The first sound is created inside a tap/click/key gesture so mobile autoplay rules are respected.
 */

const SOUND_PREF_KEY = 'shiyue-memory-book.sound.v1'
const listeners = new Set<() => void>()

function readPreference(): boolean {
  try {
    return window.localStorage.getItem(SOUND_PREF_KEY) !== 'off'
  } catch {
    return true
  }
}

let enabled = typeof window !== 'undefined' ? readPreference() : true
let audio: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null

export function isSoundEnabled(): boolean {
  return enabled
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setSoundEnabled(next: boolean): void {
  if (enabled === next) return
  enabled = next
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, next ? 'on' : 'off')
  } catch {
    // Sound preference is optional; the session still remembers it in memory.
  }
  listeners.forEach((listener) => listener())
  if (next) getAudio()
}

function getAudio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  if (!audio) {
    const Ctor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      const ctx = new Ctor({ latencyHint: 'interactive' })
      const gain = ctx.createGain()
      gain.gain.value = 0.9
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -18
      compressor.knee.value = 18
      compressor.ratio.value = 3
      compressor.attack.value = 0.003
      compressor.release.value = 0.18
      gain.connect(compressor)
      compressor.connect(ctx.destination)
      audio = ctx
      master = gain
    } catch {
      return null
    }
  }
  if (audio.state === 'suspended') {
    void audio.resume().catch(() => undefined)
  }
  return audio
}

function getNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer
  const length = Math.floor(ctx.sampleRate * 2)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const channel = buffer.getChannelData(0)
  // Very lightly pink-tinted noise: softer than pure white when heard through cloth and paper.
  let last = 0
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1
    last = last * 0.28 + white * 0.72
    channel[index] = last
  }
  noiseBuffer = buffer
  return buffer
}

function noiseLayer(ctx: AudioContext): AudioBufferSourceNode {
  const source = ctx.createBufferSource()
  source.buffer = getNoise(ctx)
  return source
}

function exp(target: AudioParam, value: number, time: number): void {
  target.exponentialRampToValueAtTime(Math.max(0.0001, value), time)
}

/** Cloth-covered book sliding out of a tight wooden shelf. */
export function playBookPull(): void {
  const ctx = getAudio()
  if (!ctx || !master) return
  const now = ctx.currentTime + 0.008
  const pitch = 0.94 + Math.random() * 0.12

  const output = ctx.createGain()
  output.gain.value = 0.95
  output.connect(master)

  // Broad cloth/paper friction moving forward through the band.
  const slide = noiseLayer(ctx)
  const slideFilter = ctx.createBiquadFilter()
  slideFilter.type = 'bandpass'
  slideFilter.Q.value = 0.9
  slideFilter.frequency.setValueAtTime(520 * pitch, now)
  slideFilter.frequency.exponentialRampToValueAtTime(1850 * pitch, now + 0.25)
  slideFilter.frequency.exponentialRampToValueAtTime(760 * pitch, now + 0.58)
  const slideGain = ctx.createGain()
  slideGain.gain.setValueAtTime(0.0001, now)
  exp(slideGain.gain, 0.1, now + 0.085)
  exp(slideGain.gain, 0.17, now + 0.27)
  exp(slideGain.gain, 0.045, now + 0.47)
  exp(slideGain.gain, 0.0001, now + 0.66)
  slide.connect(slideFilter)
  slideFilter.connect(slideGain)
  slideGain.connect(output)
  slide.start(now, Math.random() * 0.45, 0.7)
  slide.stop(now + 0.72)

  // Thin paper edge grazing the neighbouring cover.
  const scrape = noiseLayer(ctx)
  const scrapeFilter = ctx.createBiquadFilter()
  scrapeFilter.type = 'bandpass'
  scrapeFilter.Q.value = 1.5
  scrapeFilter.frequency.setValueAtTime(1250 * pitch, now)
  scrapeFilter.frequency.exponentialRampToValueAtTime(3300 * pitch, now + 0.16)
  scrapeFilter.frequency.exponentialRampToValueAtTime(1500 * pitch, now + 0.54)
  const scrapeGain = ctx.createGain()
  scrapeGain.gain.setValueAtTime(0.0001, now)
  exp(scrapeGain.gain, 0.038, now + 0.055)
  exp(scrapeGain.gain, 0.06, now + 0.19)
  exp(scrapeGain.gain, 0.018, now + 0.38)
  exp(scrapeGain.gain, 0.0001, now + 0.59)
  scrape.connect(scrapeFilter)
  scrapeFilter.connect(scrapeGain)
  scrapeGain.connect(output)
  scrape.start(now + 0.012, Math.random() * 0.5, 0.62)
  scrape.stop(now + 0.65)

  // Low, hollow wooden body of the shelf: a quiet knock as the book breaks free.
  const wood = ctx.createOscillator()
  wood.type = 'sine'
  wood.frequency.setValueAtTime(168 * pitch, now)
  wood.frequency.exponentialRampToValueAtTime(98 * pitch, now + 0.22)
  const woodGain = ctx.createGain()
  woodGain.gain.setValueAtTime(0.0001, now)
  exp(woodGain.gain, 0.095, now + 0.014)
  exp(woodGain.gain, 0.0001, now + 0.3)
  wood.connect(woodGain)
  woodGain.connect(output)
  wood.start(now)
  wood.stop(now + 0.32)

  const settle = ctx.createOscillator()
  settle.type = 'sine'
  settle.frequency.setValueAtTime(92, now + 0.36)
  settle.frequency.exponentialRampToValueAtTime(66, now + 0.55)
  const settleGain = ctx.createGain()
  settleGain.gain.setValueAtTime(0.0001, now + 0.36)
  exp(settleGain.gain, 0.05, now + 0.385)
  exp(settleGain.gain, 0.0001, now + 0.6)
  settle.connect(settleGain)
  settleGain.connect(output)
  settle.start(now + 0.36)
  settle.stop(now + 0.62)
}

/** One sheet of paper lifted, swept through the air and landing on the other side. */
export function playPageTurn(direction: 'next' | 'prev' = 'next'): void {
  const ctx = getAudio()
  if (!ctx || !master) return
  const now = ctx.currentTime + 0.006
  const flip = direction === 'next' ? 1 : 0.9
  const duration = direction === 'next' ? 0.64 : 0.58

  const output = ctx.createGain()
  output.gain.value = 0.95
  output.connect(master)

  // Main airy sheet sweep.
  const sweep = noiseLayer(ctx)
  const sweepFilter = ctx.createBiquadFilter()
  sweepFilter.type = 'bandpass'
  sweepFilter.Q.value = 0.78
  sweepFilter.frequency.setValueAtTime(760 * flip, now)
  sweepFilter.frequency.exponentialRampToValueAtTime(2350 * flip, now + 0.16)
  sweepFilter.frequency.exponentialRampToValueAtTime(1200 * flip, now + 0.34)
  sweepFilter.frequency.exponentialRampToValueAtTime(680 * flip, now + duration)
  const sweepGain = ctx.createGain()
  sweepGain.gain.setValueAtTime(0.0001, now)
  exp(sweepGain.gain, 0.075, now + 0.038)
  exp(sweepGain.gain, 0.24, now + 0.13)
  exp(sweepGain.gain, 0.075, now + 0.25)
  exp(sweepGain.gain, 0.145, now + 0.35)
  exp(sweepGain.gain, 0.0001, now + duration)
  sweep.connect(sweepFilter)
  sweepFilter.connect(sweepGain)
  sweepGain.connect(output)
  sweep.start(now, Math.random() * 0.5, duration + 0.03)
  sweep.stop(now + duration + 0.05)

  // Dry paper hiss riding above the sweep.
  const air = noiseLayer(ctx)
  const airFilter = ctx.createBiquadFilter()
  airFilter.type = 'highpass'
  airFilter.frequency.setValueAtTime(2700 * flip, now)
  airFilter.Q.value = 0.55
  const airGain = ctx.createGain()
  airGain.gain.setValueAtTime(0.0001, now)
  exp(airGain.gain, 0.024, now + 0.07)
  exp(airGain.gain, 0.05, now + 0.2)
  exp(airGain.gain, 0.012, now + 0.39)
  exp(airGain.gain, 0.0001, now + 0.56)
  air.connect(airFilter)
  airFilter.connect(airGain)
  airGain.connect(output)
  air.start(now + 0.02, Math.random() * 0.4, 0.62)
  air.stop(now + 0.64)

  // Several tiny paper-fibre crackles make the page feel dry and real.
  const grains = direction === 'next' ? [0.022, 0.085, 0.145, 0.215, 0.298, 0.385, 0.455] : [0.03, 0.1, 0.175, 0.24, 0.32, 0.4]
  for (const offset of grains) {
    const start = now + offset + Math.random() * 0.012
    const grainDuration = 0.026 + Math.random() * 0.034
    const crackle = noiseLayer(ctx)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 2.2 + Math.random() * 2.4
    filter.frequency.value = (1750 + Math.random() * 2600) * flip
    const grainGain = ctx.createGain()
    const peak = 0.018 + Math.random() * 0.036
    grainGain.gain.setValueAtTime(0.0001, start)
    exp(grainGain.gain, peak, start + grainDuration * 0.28)
    exp(grainGain.gain, 0.0001, start + grainDuration)
    crackle.connect(filter)
    filter.connect(grainGain)
    grainGain.connect(output)
    crackle.start(start, Math.random() * 1.1, grainDuration + 0.01)
    crackle.stop(start + grainDuration + 0.015)
  }
}

/** The soft, satisfying pat of putting a cloth-bound album back on wood. */
export function playBookPlace(): void {
  const ctx = getAudio()
  if (!ctx || !master) return
  const now = ctx.currentTime + 0.006
  const output = ctx.createGain()
  output.gain.value = 0.9
  output.connect(master)

  const wood = ctx.createOscillator()
  wood.type = 'sine'
  wood.frequency.setValueAtTime(112, now)
  wood.frequency.exponentialRampToValueAtTime(70, now + 0.16)
  const woodGain = ctx.createGain()
  woodGain.gain.setValueAtTime(0.0001, now)
  exp(woodGain.gain, 0.105, now + 0.012)
  exp(woodGain.gain, 0.0001, now + 0.25)
  wood.connect(woodGain)
  woodGain.connect(output)
  wood.start(now)
  wood.stop(now + 0.27)

  const cloth = noiseLayer(ctx)
  const clothFilter = ctx.createBiquadFilter()
  clothFilter.type = 'lowpass'
  clothFilter.frequency.setValueAtTime(620, now)
  clothFilter.frequency.exponentialRampToValueAtTime(260, now + 0.18)
  const clothGain = ctx.createGain()
  clothGain.gain.setValueAtTime(0.0001, now)
  exp(clothGain.gain, 0.075, now + 0.014)
  exp(clothGain.gain, 0.0001, now + 0.2)
  cloth.connect(clothFilter)
  clothFilter.connect(clothGain)
  clothGain.connect(output)
  cloth.start(now, Math.random() * 0.8, 0.24)
  cloth.stop(now + 0.25)
}
