import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { detectPitch, freqMidi, heldNote, judgeMove, judgePitch, type Heard, type Verdict } from './pitch-detect.js'

const RATE = 48000

/** A voice-like tone: a fundamental with strong overtones, the second louder than the first. */
function tone(freq: number, harmonics = [0.6, 1, 0.5, 0.3], n = 2048): Float32Array {
  const buf = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    for (let h = 0; h < harmonics.length; h++) buf[i]! += 0.2 * harmonics[h]! * Math.sin((2 * Math.PI * freq * (h + 1) * i) / RATE)
  }
  return buf
}

/** A judgment with its numbers to a tenth of a semitone. */
const tenths = (n: number | undefined) => (n === undefined ? undefined : +n.toFixed(1))
const brief = (j: Verdict) => [j.verdict, tenths(j.off), tenths(j.moved)]

describe('pitch detect', () => {
  it('finds sung pitches at both ends of the drill range and between, to within a few cents', () => {
    for (const freq of [65.4, 220, 880]) {
      const p = detectPitch(tone(freq), RATE)!
      assert.ok(Math.abs(freqMidi(p.freq) - freqMidi(freq)) < 0.05, `${freq} Hz heard as ${p.freq.toFixed(1)}`)
    }
  })

  it('finds a pure sine', () => {
    const p = detectPitch(tone(196, [1]), RATE)
    assert.ok(p && Math.abs(p.freq - 196) < 1)
  })

  it('hears nothing in silence or noise', () => {
    let seed = 1
    const noise = new Float32Array(2048).map(() => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.4)
    assert.deepEqual([new Float32Array(2048), noise].map((buf) => detectPitch(buf, RATE)), [null, null])
  })

  it('settles on a held note and ignores a wobbly one', () => {
    const held: Heard[] = Array.from({ length: 60 }, (_, i) => ({ t: i / 60, midi: 51.2 + (i % 3) * 0.1 }))
    assert.ok(Math.abs(heldNote(held, 1)! - 51.3) < 1e-9)
    const wobbly = held.map((h, i) => ({ ...h, midi: 51 + (i % 2) * 2 }))
    const gappy = held.map((h, i) => ({ ...h, midi: i % 2 ? null : h.midi }))
    assert.deepEqual([heldNote(held.slice(0, 30), 0.5), heldNote(wobbly, 1), heldNote(gappy, 1)], [null, null, null])
  })

  it('judges within a semitone, in any octave', () => {
    const at = (m: number) => [m, m, m, m, m]
    const rows: [number[], number, number?][] = [
      [[55.6, 55.8, 55.7, 55.9, 55.7], 55],
      [[67.2, 67.1, 67.3, 67.2, 67.2], 55],
      [at(57), 55],
      [at(59), 55],
      [at(48), 55],
      [at(52), 55],
      [[55, 55], 55],
      [at(55.6), 55, 0.5],
      [at(55.4), 55, 0.5],
    ]
    assert.deepEqual(
      rows.map(([heard, target, tolerance]) => brief(judgePitch(heard, target, tolerance))),
      [
        ['ok', 0.7, undefined],
        ['ok', 0.2, undefined],
        ['close', 2, undefined],
        ['sharp', 4, undefined],
        ['sharp', 5, undefined],
        ['flat', -3, undefined],
        ['silent', 0, undefined],
        ['close', 0.6, undefined],
        ['ok', 0.4, undefined],
      ],
    )
  })

  it('judges a move by its direction only, from wherever the last note was', () => {
    const at = (m: number) => [m, m, m, m, m]
    // A rise of 3 aimed: any rise of a semitone or more passes, wherever it starts.
    assert.deepEqual(judgeMove(at(55), 52, 3), { verdict: 'ok', off: 0, aim: 3, moved: 3 })
    const rows: [number[], number, number][] = [
      [at(50.5), 49, 3],
      [at(60), 52, 3],
      [at(52.5), 52, 3],
      [at(52), 52, 3],
      [at(50), 52, 3],
      // A fall: the mirror image.
      [at(48), 52, -4],
      [at(51.6), 52, -4],
      [at(53), 52, -4],
      // A level move: within a semitone.
      [at(52.8), 52, 0],
      [at(53.5), 52, 0],
      [at(49), 52, 0],
    ]
    assert.deepEqual(
      rows.map(([heard, last, aim]) => brief(judgeMove(heard, last, aim))),
      [
        ['ok', -1.5, 1.5],
        ['ok', 5, 8],
        ['close', -2.5, 0.5],
        ['flat', -3, 0],
        ['flat', -5, -2],
        ['ok', 0, -4],
        ['close', 3.6, -0.4],
        ['sharp', 5, 1],
        ['ok', 0.8, 0.8],
        ['close', 1.5, 1.5],
        ['flat', -3, -3],
      ],
    )
  })

  it('keeps octaves in a move, and needs a note before to judge one', () => {
    const at = (m: number) => [m, m, m, m, m]
    // Down a fourth for a fifth up lands an octave from the aim: still the wrong way.
    const rows: [number[], number | null, number][] = [
      [at(47), 52, 7],
      [at(64), 52, 7],
      [at(55), null, 3],
      [[55, 55], 52, 3],
    ]
    assert.deepEqual(
      rows.map(([heard, last, aim]) => brief(judgeMove(heard, last, aim))),
      [
        ['flat', -12, -5],
        ['ok', 5, 12],
        ['heard', 0, undefined],
        ['silent', 0, undefined],
      ],
    )
  })
})
