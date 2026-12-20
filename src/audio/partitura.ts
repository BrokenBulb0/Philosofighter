// Mozart, K 626, Dies irae. Source, editorial choices and bar map in docs/MUSIC.md.
// One slot = one eighth. Pitch:count holds a note, "-" is a rest.
// Columns: cantus (soprano, violin answers), inner voice (free reduction), organ bass.
export type Measure = readonly [string, string, string]

export const irae: readonly Measure[] = [
  // Invocation
  ['D5:4 A4:4', 'F4 A4 D4 A4 F4 A4 D4 A4', 'D2 F2 A2 D3 D2 F2 A2 D3'],
  ['E5:2 A4:2 -:4', 'G4 A4:2 G4:2 A4:2 G4', 'D2 D3:2 D3:2 D3:2 D3'],
  ['E5:4 A4:4', 'G4 A4 E4 A4 G4 A4 E4 A4', 'C#2 E2 A2 C#3 C#2 E2 A2 C#3'],
  ['F5:2 D5:2 -:2 D5 D5', 'F4 A4:2 F4:2 A4 F4 A4', 'D2 D3:2 D3:2 D3:2 D2'],
  ['C#5:2 D5:2 -:2 D5 D5', 'G4 A4 F4 D4 A4:2 F4 A4', 'E2:2 F2:2 -:2 F2:2'],
  ['E5:2 F5:2 D5:3 D5', 'A4 E4 A4 D4 A4 D4 F4 A4', 'C#2:2 D2:2 - D2 D3 C3'],
  ['G5:2 F5:2 E5:2 D5:2', 'G4 D5 A4 D5 Bb4 C#5 A4 F4', 'Bb2 Bb1 A1 A2 G2 G1 D2 D3'],
  ['D5:2 C#5:2 -:4', 'F4 A4 E4 A4 E4 C#4 E4 G4', 'A2 A1 A2 A2 A2 A2 A2 A2'],
  // 9. Violins take the scale, then two rising choral sequences.
  ['A4:2 Bb4 B4 C5 C#5 D5 E5', 'A3 E4 Bb3 B3 C4 C#4 D4 Bb3', 'A2 A2 Bb2 B2 C3 A2 Bb2 G2'],
  ['F5:6 C5:2', 'A4 C5 F4 C5 A4 C5 F4 A4', 'F2 F2 F2 F2 F2 F2 F2 F2'],
  ['A4:2 F4:2 A4:2 C5:2', 'F4 C4 A3 C4 F4 C4 A4 F4', 'F2 F2 F2 F2 F2 F2 F2 F2'],
  ['Eb5:4 D5:4', 'C5 A4 Eb4 C5 A4 C5 D4 A4', 'F#2 F#1 A1 C2 F#2 C3 A2 F#2'],
  ['G5:6 D5:2', 'D4 G4 C5 G4 B4 G4 B4 G4', 'G2 G2 G2 G2 G2 G2 G2 G2'],
  ['B4:2 G4:2 B4:2 D5:2', 'D4 G4 D4 B3 G4 D4 B4 G4', 'G2 G2 G2 G2 G2 G2 G2 G2'],
  ['F5:4 E5:4', 'D5 B4 F4 D5 B4 D5 E4 B4', 'G#2 G#1 B1 D2 G#2 D3 B2 G2'],
  ['E5:4 E5:4', 'C5 A4 E4 A4 D5 G#4 B4 G#4', 'A1 C2 E2 A2 B1 D2 G#2 B2'],
  ['E5:4 D5:4', 'A4 C5 E4 C5 A4 C5 B4 A4', 'C2 E2 A2 C3 D2 F2 B2 D3'],
  ['D5:2 C5:2 B4:4', 'G#4 E4 A4 E4 A4 B4 G#4 E4', 'E3 E2 A2 C3 E3 E3 E2 E2'],
  // 19. Interlude follows violin I in compact register.
  ['A4 C6 A5 G5 F5 E5 D#5 F#5', 'A4 E4 C5 B4 A4 E4 A4 C5', 'A2:2 -:3 C3 B2 A2'],
  ['E5 D5 B5 A5 G#5 F5 E5 D5', 'B4 A4 F5 E5 D5 C5 B4 G#4', 'G#2 F3 D3 C3 B2 A2 G#2 B2'],
  ['C5 A5 F5 D5 C5 A5 B4 G#5', 'A4 E5 A4 D5 A4 C5 G#4 B4', 'A2 C2 D2 F2 E2 D2 E2 E1'],
  // 22. A minor
  ['E5:4 E5:4', 'C5 A4 E4 A4 C5 A4 E4 A4', 'A1 C2 E2 A2 A1 C2 E2 A2'],
  ['E5:2 B4:2 -:4', 'D5 B4:2 E4:2 B4:2 E4', 'A1 A2:2 A2:2 A2:2 A2'],
  ['E5:4 E5:4', 'B4 D4 E4 B4 B4 D4 E4 B4', 'G#1 B1 E2 G#2 G#1 B1 E2 G#2'],
  ['E5:2 C5:2 -:2 A4 A4', 'C5 E4:2 A4:2 E4 C4 E4', 'A1 A2:2 A2:2 A2:2 A2'],
  ['F5:2 E5:2 -:2 A4 A4', 'A4 D4 C5 E4 A4:2 C4 E4', 'D3:2 C3:2 -:2 C3:2'],
  ['D5:2 C5:2 E5:3 E5', 'G#4 E4 A4 C5 A4 C5 C5 B4', 'B2:2 A2:2 - A1 A2 G2'],
  ['D5:2 C5:2 Bb4:2 A4:2', 'A4 F4 G4 E4 F4 D4 E4 C4', 'F2 F3 E3 E2 D2 D3 A2 A1'],
  ['A4:2 G#4:2 -:4', 'C4 E4 B3 E4 G#4 E4 G4 E4', 'E2 E3 E2 E2 E2 E2 E2 E2'],
  // 30. A chromatic detour into C minor, then back to the dominant of D.
  ['F5 Ab5 F5 D5 B4 G4 F4 D4', 'Ab4 F4 Ab4 F4 D4 B3 D4 B3', 'D2 D2 D2 D2 G2 G2 G2 G2'],
  ['C5:6 G5:2', 'Eb4 G4 C4 G4 Eb4 G4 C4 G4', 'C2 Eb2 G2 C3 C2 Eb2 G2 C3'],
  ['Eb5:2 C5:2 G4:2 C5:2', 'G4 C5 G4 Eb4 G4 Eb4 G4 C4', 'C2 C3 C3 C3 C3 C3 C3 C3'],
  ['C5:2 C#5:2 C#5:4', 'Eb4 G4 E4 G4 E4 G4 E4 G4', 'C3 C3 Bb2 Bb2 Bb2 Bb2 G2 E2'],
  ['C#5:6 G5:2', 'G4 E4 C#4 G4 E4 G4 E4 C#4', 'Bb1 E2 G2 Bb2 Bb1 E2 G2 Bb2'],
  ['E5:2 C#5:2 A4:2 C#5:2', 'G4 C#5 E4 G4 E4 C#4 A4 E4', 'Bb2 Bb2 A2 A2 A2 A2 G2 G2'],
  ['C#5:2 D5:2 D5:4', 'E4 A4 F4 A4 F4 A4 D4 A4', 'G2 G2 F2 F2 F2 D2 A1 F1'],
  ['Eb5:4 F#5:4', 'Bb4 G4 Eb4 G4 C5 A4 Eb4 A4', 'G1 Bb1 Eb2 G2 A1 C2 F#2 A2'],
  ['G5:4 F5:4', 'Bb4 D5 G4 D5 A4 C5 F4 C5', 'Bb1 D2 G2 Bb2 A1 C2 F2 A2'],
  ['Eb5:4 D5:4', 'Bb4 Eb4 G4 Eb4 B4 D4 F4 B4', 'G1 Bb1 Eb2 G2 G#1 B1 D2 G#2'],
  ['D5:2 C#5:2 A3:3 A3', 'F4 A4 E4 A4 A3:3 A3', 'A2:2 A1:2 A2:3 A2'],
  // 41. Antiphony. The low voice shudders by semitone, treble answers twice.
  ['G#3 A3 G#3 A3 G#3 A3 G#3 A3', 'G#4 A4 G#4 A4 G#4 A4 G#4 A4', 'G#2 A2 G#2 A2 G#2 A2 G#2 A2'],
  ['Bb3:2 A3:2 A4:3 A4', 'Bb4:2 A4:2 E4 A4 C#5 E5', 'Bb2:2 A2:2 C#3:3 C#3'],
  ['G#4:2 A4:2 A4:3 A4', 'F4 D4 E4 C#4 E4 A4 C#5 E5', 'D3:2 C#3:2 C#3:3 C#3'],
  ['G#4:2 A4:2 A3:3 A3', 'F4 D4 E4 C#4 A3:3 A3', 'D3:2 C#3:2 A2:3 A2'],
  ['G#3 A3 G#3 A3 G#3 A3 G#3 A3', 'G#4 A4 G#4 A4 G#4 A4 G#4 A4', 'G#2 A2 G#2 A2 G#2 A2 G#2 A2'],
  ['Bb3:2 A3:2 E5:3 E5', 'Bb4:2 A4:2 A4 C#5 E5 A5', 'Bb2:2 A2:2 C#3:3 C#3'],
  ['F5:2 E5:2 E5:3 E5', 'G#4 D4 A4 E4 A4 C#5 E5 A5', 'D3:2 C#3:2 C#3:3 C#3'],
  ['F5:2 E5:2 A3:3 A3', 'G#4 D4 A4 E4 A3:3 A3', 'D3:2 C#3:2 A2:3 A2'],
  ['G#3 A3 G#3 A3 G#3 A3 G#3 A3', 'G#4 A4 G#4 A4 G#4 A4 G#4 A4', 'G#2 A2 G#2 A2 G#2 A2 G#2 A2'],
  ['Bb3:2 D4:2 G5:3 G5', 'Bb3 G4 Bb4 D5 G4 D4 G4 D4', 'Bb2 Bb1 Bb2 Bb2 Bb2 Bb2 Bb2 Bb2'],
  ['F#5 G5 F#5 G5 F#5 G5 F#5 G5', 'A4 Bb4 A4 Bb4 A4 Bb4 A4 Bb4', 'C3 Bb2 C3 Bb2 C3 Bb2 C3 Bb2'],
  ['G5:2 C#5:2 -:2 C#5 C#5', 'G4 E4 A4 E4 A4:2 E4 G4', 'A2:2 A1:2 -:2 A2 A2'],
  // 53. Inversions
  ['D5:2 C#5:2 D5:2 C#5:2', 'F4 A4 E4 A4 F4 A4 E4 A4', 'D3 D2 A1 A2 D3 D2 A1 A2'],
  ['D5:2 C#5:2 -:2 D5 D5', 'F4 A4 E4 A4 C#5 E5 F4 A4', 'D3 D2 A2:2 -:2 D3 D2'],
  ['G5:2 F5:2 G5:2 F5:2', 'A4 E4 A4 D4 A4 E4 A4 D4', 'C#2 C#3 D3 D2 C#2 C#3 D3 D2'],
  ['G5:2 F5:2 -:4', 'E4 A4 D4 A4 F4 D4 F4 A4', 'C#2 C#3 D3 A2 F2 D2 F2 A2'],
  // 57. The octave leaps are from the violin descent plus the tenor's reply.
  ['-:2 D5:4 D5:2', 'D5 A4 F4 D4 D5 A4 F4 D4', 'D2 F2 A2 D3 D2 F2 A2 D3'],
  ['F5:2 D5:2 D4:2 D4:2', 'D5 A4 F4 D4 D5 A4 F4 D4', 'F1 A1 D2 F2 F1 A1 D2 F2'],
  ['F4:2 D4:2 G5:3 G5', 'D5 Bb4 F4 D4 D5 Bb4 G4 E4', 'Bb1 D2 F2 Bb2 E1 G1 Bb1 E2'],
  ['G5:2 F5:2 E5:4', 'C#5 G4 F4 D5 E4 D5 E4 C#5', 'A1 A2 D2 F2 A2 G2 A2 A1'],
  ['D5:2 D5:4 D5:2', 'D5 A4 F4 D4 D5 A4 F4 D4', 'D2 F2 A2 D3 D2 F2 A2 D3'],
  ['F5:2 D5:2 D4:2 D4:2', 'D5 Bb4 F4 D4 D5 Bb4 F4 D4', 'Bb1 D2 F2 Bb2 Bb1 D2 F2 Bb2'],
  ['G4:2 Eb4:2 G5:3 G5', 'Eb5 Bb4 G4 Eb4 Bb4 G4 Eb4 D4', 'G1 Bb1 Eb2 G2 G1 Bb1 Eb2 G2'],
  ['G5:2 F5:2 E5:4', 'C#5 G4 F4 D5 E4 D5 A3 C#5', 'A1 A2 D2 F2 A2 G2 A2 A1'],
  // 65. Coda and a two-beat pickup to close the game loop.
  ['D5 F5 D5 C5 Bb4 A4 G#4 B4', 'A4 - F4 E4 D4 D4 E4 F4', 'D2:2 - A2 D3 F3 E3 D3'],
  ['A4 G5 E5 D5 C#5 Bb5 A5 G5', 'E4 D4 Bb4 A4 G4 F4 E4 C#5', 'C#3 Bb2 G2 F2 E2 D2 C#2 E2'],
  ['F5 D6 Bb5 G5 F5 D6 E5 C#6', 'D5 A4 F4 D4 D4 F4 C#4 E4', 'D2 F2 G2 Bb2 A2 G2 A2 A1'],
  ['D5:2 D4:2 A4 Bb4 A4 C#5', 'F4:2 A3:2 E4 D4 E4 G4', 'D2:2 D3:2 A1 E2 A2 A1'],
]

// Original cadences, each scored separately. The victory fanfare turns F into F#.
export const triumph: readonly Measure[] = [
  ['D5:4 A4:4', 'F#4 A4 D5 F#5 A4 D5 F#5 A5', 'D2 F#2 A2 D3 D2 F#2 A2 D3'],
  ['E5:2 A4:2 E5 F#5 E5 A4', 'G4 A4 C#5 E5 A4 C#5 A4 G4', 'A1 A2 C#2 E2 A1 E2 A2 C#3'],
  ['E5:4 A4:2 A4 A4', 'E4 A4 C#5 E5 G4 E4 C#4 A3', 'C#2 E2 A2 C#3 A2 E2 C#2 A1'],
  ['F#5:2 D5:4 D5 E5', 'D4 F#4 A4 D5 F#5 A4 D5 A4', 'D2 D3:2 D3 A2 F#2 D2 F#2'],
  ['G5:2 F#5:2 G5:2 B5:2', 'B4 D5 A4 D5 G4 B4 D5 G5', 'G2 G3 D3 F#2 G2 D3 B2 G2'],
  ['A5:3 F#5 E5:2 C#5:2', 'F#5 D5 A4 F#4 E4 G4 A4 E5', 'F#2 D3 F#2 D3 A1 E2 A2 C#3'],
  ['D5 A4 D5 F#5 A5:2 E5:2', 'F#4 A4 F#4 A4 D5 F#5 C#5 G4', 'D2 F#2 A2 D3 A1 A2 E2 A1'],
  ['D5:6 -:2', 'F#4 A4 D5 F#5 A5:2 -:2', 'D2:2 D3:4 -:2'],
]

export const lament: readonly Measure[] = [
  ['D4:4 A3:4', 'F4 - A4 F4 D4 - F4 D4', 'D2:4 A2:4'],
  ['E4:2 A3:2 -:4', 'G4 - E4 - C#4 E4 A4 G4', 'C#2:4 A2:4'],
  ['E4:4 A3:4', 'C4 - E4 G4 C4 - E4 C4', 'C2:4 A2:4'],
  ['F4:2 D4:2 -:2 D4 D4', 'G4 - D4 - B3 D4 G4 D4', 'B1:4 G2:4'],
  ['C#4:2 D4:2 -:2 D4 D4', 'G4 A4 F4 D4 Bb3 D4 F4 D4', 'Bb1:4 F2:4'],
  ['E4:2 F4:2 D4:3 D4', 'A3 C#4 D4 F4 B3 D4 F4 D4', 'A1:2 D2:2 G#1:4'],
  ['G4:2 F4:2 E4:2 C#4:2', 'C#4 G4 D4 F4 A3 E4 G4 E4', 'A1:2 D2:2 A1:4'],
  ['D4:6 -:2', 'A3 D4 F4 A4 D5:2 -:2', 'D2:6 -:2'],
]
