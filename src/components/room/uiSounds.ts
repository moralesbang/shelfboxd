type Tone = {
  kind: 'tone'
  wave: OscillatorType
  fromHz: number
  toHz: number
  seconds: number
  volume: number
  delaySeconds?: number
}

type Noise = {
  kind: 'noise'
  fromHz: number
  toHz: number
  seconds: number
  volume: number
  sharpness?: number
  delaySeconds?: number
}

type Layer = Tone | Noise

export type UiSound =
  | 'menuMove'
  | 'menuConfirm'
  | 'menuRelease'
  | 'caseMove'
  | 'caseOut'
  | 'caseBack'

const RECIPES: Record<UiSound, ReadonlyArray<Layer>> = {
  menuMove: [
    {
      kind: 'tone',
      wave: 'square',
      fromHz: 1400,
      toHz: 1300,
      seconds: 0.03,
      volume: 0.05,
    },
  ],
  menuConfirm: [
    { kind: 'noise', fromHz: 1800, toHz: 600, seconds: 0.05, volume: 0.35 },
    {
      kind: 'tone',
      wave: 'triangle',
      fromHz: 160,
      toHz: 90,
      seconds: 0.09,
      volume: 0.3,
    },
  ],
  menuRelease: [
    {
      kind: 'tone',
      wave: 'triangle',
      fromHz: 620,
      toHz: 310,
      seconds: 0.09,
      volume: 0.12,
    },
  ],
  caseMove: [
    { kind: 'noise', fromHz: 1600, toHz: 1400, seconds: 0.008, volume: 0.3 },
    {
      kind: 'tone',
      wave: 'triangle',
      fromHz: 760,
      toHz: 700,
      seconds: 0.028,
      volume: 0.28,
    },
  ],
  caseOut: [
    {
      kind: 'noise',
      fromHz: 160,
      toHz: 480,
      seconds: 0.3,
      volume: 0.35,
      sharpness: 0.5,
    },
    {
      kind: 'tone',
      wave: 'triangle',
      fromHz: 700,
      toHz: 640,
      seconds: 0.03,
      volume: 0.22,
      delaySeconds: 0.29,
    },
  ],
  caseBack: [
    {
      kind: 'noise',
      fromHz: 480,
      toHz: 160,
      seconds: 0.24,
      volume: 0.32,
      sharpness: 0.5,
    },
    {
      kind: 'tone',
      wave: 'triangle',
      fromHz: 420,
      toHz: 380,
      seconds: 0.04,
      volume: 0.35,
      delaySeconds: 0.22,
    },
  ],
}

const SILENCE = 0.0001
const NOISE_SECONDS = 1
const NOISE_Q = 1.4
const FULL_SWING = 2

let audio: { context: AudioContext; noise: AudioBuffer } | undefined

function getAudio() {
  if (audio) return audio
  const context = new AudioContext()
  const noise = context.createBuffer(
    1,
    context.sampleRate * NOISE_SECONDS,
    context.sampleRate,
  )
  const samples = noise.getChannelData(0)
  for (let index = 0; index < samples.length; index++) {
    samples[index] = Math.random() * FULL_SWING - 1
  }
  audio = { context, noise }
  return audio
}

function envelope(context: AudioContext, layer: Layer, start: number) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(layer.volume, start)
  gain.gain.exponentialRampToValueAtTime(SILENCE, start + layer.seconds)
  gain.connect(context.destination)
  return gain
}

function playLayer(
  context: AudioContext,
  noise: AudioBuffer,
  layer: Layer,
  start: number,
) {
  const output = envelope(context, layer, start)
  const end = start + layer.seconds
  if (layer.kind === 'tone') {
    const oscillator = context.createOscillator()
    oscillator.type = layer.wave
    oscillator.frequency.setValueAtTime(layer.fromHz, start)
    oscillator.frequency.exponentialRampToValueAtTime(layer.toHz, end)
    oscillator.connect(output)
    oscillator.start(start)
    oscillator.stop(end)
    return
  }
  const source = context.createBufferSource()
  source.buffer = noise
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = layer.sharpness ?? NOISE_Q
  filter.frequency.setValueAtTime(layer.fromHz, start)
  filter.frequency.exponentialRampToValueAtTime(layer.toHz, end)
  source.connect(filter)
  filter.connect(output)
  source.start(start)
  source.stop(end)
}

export function playUiSound(sound: UiSound) {
  const { context, noise } = getAudio()
  if (context.state === 'suspended') void context.resume()
  for (const layer of RECIPES[sound]) {
    playLayer(
      context,
      noise,
      layer,
      context.currentTime + (layer.delaySeconds ?? 0),
    )
  }
}
