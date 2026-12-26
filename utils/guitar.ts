/** A plucked string, made of noise that runs in circles (Karplus-Strong). */

const SECONDS = 2.6;
const STRUM_DELAY = 0.045;

let context: AudioContext | null = null;
const strings = new Map<number, AudioBuffer>();
let ringing: GainNode[] = [];

function createString(audio: AudioContext, midi: number): AudioBuffer {
  const { sampleRate } = audio;
  const period = Math.floor(sampleRate / getFrequency(midi));
  const buffer = audio.createBuffer(1, sampleRate * SECONDS, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;

  for (let i = 0; i < period; i++) {
    // Softer than plain noise, like a thumb instead of a pick.
    last = last * 0.55 + (Math.random() * 2 - 1) * 0.45;
    data[i] = last;
  }
  for (let i = period; i < data.length; i++) {
    const before = data[i - period - 1] ?? 0;
    data[i] = ((data[i - period] ?? 0) + before) * 0.4985;
  }
  return buffer;
}

function getFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Plays notes from the lowest to the highest string, one after another. */
export function strum(notes: readonly number[]): void {
  context ??= new AudioContext();
  const audio = context;
  void audio.resume();

  const now = audio.currentTime + 0.02;
  ringing.forEach(({ gain }) => gain.setTargetAtTime(0, now, 0.03));
  ringing = notes.map((midi, i) => {
    const start = now + i * STRUM_DELAY;
    let buffer = strings.get(midi);
    if (!buffer) {
      buffer = createString(audio, midi);
      strings.set(midi, buffer);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    // A period is a whole number of samples, this corrects the pitch.
    const period = Math.floor(audio.sampleRate / getFrequency(midi)) + 0.5;
    source.playbackRate.value =
      (getFrequency(midi) * period) / audio.sampleRate;

    const volume = audio.createGain();
    volume.gain.value = 0.9 / Math.sqrt(notes.length);
    volume.gain.setTargetAtTime(0, start + SECONDS * 0.6, 0.25);
    source.connect(volume).connect(audio.destination);
    source.start(start);
    return volume;
  });
}
