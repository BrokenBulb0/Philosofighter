/** Real performances by VoiceBosch (SoundBiter), CC BY 4.0.
 * Clip boundaries refer to the public HQ MP3 decoded before gapless trimming.
 * The game ships the selected edited takes. See docs/VOICE.json. */
export const takes = [
  ['choose', 1, 'Select your champion', 0.46, 2.43],
  ['debate', 2, 'Fight', 4.48, 5.4],
  ['fury', 3, 'Embrace the fury', 7.24, 9.27],
  ['round1', 9, 'First round', 28.3, 29.56],
  ['round2', 10, 'Second round', 31.79, 33.07],
  ['round3', 11, 'Third round', 35.39, 36.67],
  ['death', 12, 'Death round', 38.81, 40.08],
  ['boss', 13, 'Deathmatch', 42.0, 43.28],
  ['victory', 14, 'Victor', 45.36, 46.5],
  ['final', 15, 'Sudden death', 48.48, 49.75],
  ['knockout', 16, 'Knockout', 51.74, 52.94],
  ['ko', 17, 'K.O.', 54.87, 56.17],
  ['finish', 23, 'Finality', 75.32, 76.86],
  ['vicious', 27, 'Vicious', 89.32, 90.45],
  ['over', 28, 'Game over', 92.27, 94.19],
] as const
export type Call = (typeof takes)[number][0]
export const calls = takes.map((t) => t[0])
export const source = {
  title: 'Announcer Pack - Dragon',
  credit: 'VoiceBosch (SoundBiter / SoundBiterSFX)',
  source: 'https://freesound.org/people/SoundBiterSFX/sounds/730453/',
  license: 'Creative Commons Attribution 4.0 International',
  terms: 'https://creativecommons.org/licenses/by/4.0/',
  master: 'https://cdn.freesound.org/previews/730/730453_15857333-hq.mp3',
  sha256: '1fc6a5efd18b1a67537d5ec522bfb213b2783756095bd2bd4eeab464652a2b76',
  modifications:
    'Selected excerpts, trimmed and downmixed to mono, filtered, resampled to 22050 Hz, leveled and faded. Original English voice, no speech synthesis.',
}
