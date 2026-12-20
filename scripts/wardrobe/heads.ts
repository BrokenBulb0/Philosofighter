import type { Brush } from '../figures'
import { add, type Point } from '../choreo'
import { pattern, stamp, wave, plume, streamer, cap, type Pattern } from './weave'

// Local y=0 is the eye line, positive upwards. S is a sclera, 0 is a pupil.
// Each face includes its own jaw, hairline and expression in profile.
const faces: Record<number, Pattern> = {
  0: pattern(
    `
.....000.000....
...00IHH0IHH00..
..0IJIHIHIJIHH0.
.0IHGHHIGGHGII0.
.0GHIHGABBBCHG0.
0GIGHGABBCCCCB0.
0HHGHAABBCBBB0..
.GGHHB000AB000..
.G9AHAASS0CBSS00
.09AAG9AABCBA0..
..0G99ABBBCBC0..
..GHG9ABBBB990..
..0G09AB9AAAB0..
....0A9ABBBC0...
....0999ABB0....
....09A9900.....`,
    7,
    8,
  ),
  1: pattern(
    `
...00000.000...
.00IJIHH0IHJ00.
0IIHHIHIIHGIIH0
0IHG777888887H0
0GH7HIIHGHHG7G0
0H7IHGABBBBCB0.
0GGHGABCBBCCB0.
.GHGA9ABA000A00
.GHBB9AAAS0C0S0
.GHAA9ABBAACB0.
.GG99ABBBBBCBC0
..GV99ABBBAAA0.
..0U09AB9TBBB0.
....099ABBBC0..
....0A999AA0...
....09AA900....`,
    7,
    8,
  ),
  10: pattern(
    `
....000000000...
...0HHHIJIHHH00.
..0HHIGHHHHHIIH0
.0GIHGGGGHHGGHG0
.0GG677887778760
0GH76AAAAABBBCC0
0GH6ABBBBBCCCBA0
0GGH9AA0000BA000
0G9HAABSS0BCBS00
.GBA9AABBBACCB0.
.0A990ABBBBBCBC0
..0G99AABBBAA90.
..0V09AAB999BB0.
....099ABBCCC0..
....09A999BA0...
....09AAB990....`,
    8,
    8,
  ),
  11: pattern(
    `
...00..000000...
..0IH00JIHHI000.
.0HIIHIIJIIHIJH0
0IHHGGHHHGHHGIH0
.GGHGAAABBBC0GH0
0HHG9ABBBCCCB0..
.0IHABBBACCB0...
.0GGAA000BA00...
.09HAACS00C0S0..
.0BAHAABABCAB0..
..0G99ABBBBBCB0.
..0H9AABBBAA90..
...0A9AB9AAAB0..
...0999ABBCB0...
...09AB99AA0....
...09AAB900.....`,
    7,
    8,
  ),
  2: pattern(
    `
......00000...
...000HJIJI00...
..0JIIJIHGIJI0..
.0IJHGHGGBBHJH0.
.0HHHIGAABCCCGH0
0IHIGGAABCCCCB0.
0GGHHGABBBBBCC0.
0HHGBBA9HGGBA00.
0GGABBABBAAABC0.
.HGAAHACS00CBS00
.0H9HHABBBACBCC0
..0GHGHABBACBA0.
..0HGIHHH99GHA0.
...0HHGHGTTGH00.
...0GHHIHHHG0...
...09GGHIGG0....
.....00990......`,
    8,
    9,
  ),
  3: pattern(
    `
...00..00..00..
.00HH00HH00IH0..
0IIGJIHIHIIHG0.
.GHIGGHHGHGIG00.
0GHG9AGCBGCCBH0.
0HGAAABBCBBB0G0.
.0HHAB99GGBCA0..
0GBAHBCBAB0000..
.GBA9AACS00BS00.
.09H9ABAAABCB0..
0GHHGHABBBCBCB0.
.GHIHGGAATG990..
.0HGHGIGGEETA0..
.09HGHHGHHH90...
..0GHIHIGGIG0...
..099GHGIHG0....
......0GHG0.....
........00......`,
    7,
    8,
  ),
  4: pattern(
    `
.....00000......
..000IJJIIH00...
.0IHJIHIJIIJH0..
.0JIIHHIIHHGII0.
0IIHGHJHABCBHG0.
0HHIGIHAABCCCB0.
0GJIHH9ABBBCCB0.
.0IIHGA9GGBBC00.
0IHAB9AAB99BB0..
0HGBH9AS00CBCS0.
0HHAA9AAAABBCB0.
.0HG9ABBBBBBCC0.
0HGIH9ABBBBAA0..
0G0I09AABBTTB0..
..0H09AAABCB0...
...G0AA999A0....
....09ACA90.....`,
    7,
    9,
  ),
  5: pattern(
    `
...000000000....
..0LMNNNNNMML0..
.0MNMLMMLLMMM0..
.0MLLMLLLKLLL0..
0LLKGGGHHHHHG0..
0KGIHGAGHHGIG00.
0GIHGAABBBCCB0..
.0IGHA9GGGBAA00.
0HGHGABAA99BA0..
.GHBB9ACS0BCSS00
.G9A9AABBAABCB0.
0GH99A9ABCBBBCB0
.GHG9GAABAA990..
.00G99ABGTTAB0..
....09AAAAAB0...
....0999ABA0....
.....0AAA90.....`,
    7,
    9,
  ),
  6: pattern(
    `
....00000000....
..00IJIJJJII00...
.0IJIHIHIHIJI00..
0IIIHIHHHHIJIII0.
0HHIGAAABBCBHHI0.
.GIHGABBBBBCCB0..
0IJIH9ABBCCCCB0..
0IHHAAAAAAAABC0..
0GIIGABGGGBA9G00.
0GHGA9ABSS0CBSS00
0H9BA9ABBBAACAB0.
.0GAH9AABBBBBCC0.
0IH99AABBBBBAA0..
0HG09AABAAAT990..
.0G09AABBBCCC0...
...09A9AABBAA0...
...09AAA99990....
...09ABCA990.....`,
    8,
    9,
  ),
  7: pattern(
    `
.....0000000.....
...00IJIJIJI00...
..0JIJJJIHHJIJ0..
.0IIIHIHIIIHHI0..
0HJIHHGHGHHIIH0..
0HHGGABBBCHIHH0..
.GIH9AABBCBBCB0..
0IHH9ABBBCCCCB0..
0HHH9ABBBCCBB0...
0GIHABAGGGBAG00..
.GGA9ABSS0BCCS0..
0GBAHA9ABAABCA0..
.GA9A9ABBBBCBC0..
.0GH99ABBBBAA0...
..0V09ABBTTBB0...
..0U009ABBCB0....
.....09A9AA0.....
.....09AB90......`,
    8,
    10,
  ),
  8: pattern(
    `
.......000000...
.....00IIJHHI00.
....0IHHIHIJHIH0
..00IHHGHHHIHG0.
.0HGHGAAGGHHHG0.
0GG9AAAABBBBB0..
0HG6AABBBCCCB0..
0GHHABBAABBBC0..
.HGAB9AGGGAA00..
.GHB9ABSS0BCS00.
.0AA9AABBAABC0..
..09AAABBBCBCC0.
...G9ABCBBAA90..
....9ABATTTB0...
....99AABBB0....
....09A9990.....
....09AB90......`,
    7,
    9,
  ),
  9: pattern(
    `
.....0000000....
...00IHIJJIHH00.
..0IJIHHHHIGIIH0
.0IHHGHGAAGGHHG0
0IHGHGAABBBCHH0.
0HHGGAAABBBCC0..
0HHG9ABBBCCCCB0.
0GGHAAAAABBCCB0.
.HGBAABGGGBB000.
.GH9HAABSS0C0S0.
.GAAHA9ABBAACB0.
..0GG9AABBABCBC0
...099AABBBAA90.
...09AAABAAAAB0.
....09AABABCB0..
....09BA999A0...
....099AAA90....`,
    7,
    9,
  ),
  12: pattern(
    `
.......000000...
.....00HHIIIJ00..
..000IHJIJHHIH0..
.0IHJIHHIGHHIHH0.
.0IJHGHHABBCHIG0.
0IIHGHGAABCCCHG0.
0HGHGAAAABCCCB0..
0GHHAAABBBBBB0...
.0HHAAGGGGBA000..
0IH9HA9AS0BCCS0..
.GHBA9AB99ABCB0..
0HGI9AABBBBCBCB0.
0GH099AABBBAA90..
.GI0099AB9TTB0...
..G..099ABBB0....
.....09A99A0.....
.....09AAB0......`,
    8,
    9,
  ),
  13: pattern(
    `
..0000000000...
..02333344430..
..01222323330..
..01222222330..
..01222222330..
..06788888770..
0012233333333210
0GHHGGABBBBBCB0
.GHHAGGGGBA000.
.GAAH9ASS0BCS00
.0BA9AABBAACB0.
.0GH9AABBBBCBC0
.0G99AABBBBAB0.
..009AAATTAAB0.
....09ABABCB0..
....09BA99A0...
....099AAA0....`,
    7,
    9,
  ),
  14: pattern(
    `
....000000000....
....0KLKLLLK0....
....0KLLKLKK0....
....0KLKKKKK0....
...0KKLLLKLKK0...
.000678888876000.
.0HIHGHHHHHGIH0..
.0GGGAABBBBBBC0..
.GHHAAABBBCCCB0..
0HGAH9AGGGBB000..
.GGAAABSS0BCSS00.
.0BA9AABBAABCB0..
.0HG9AAAABBCBBC0.
..099GGAAGGGG00..
...0GHHIHTTGIH0..
....0GHAABBHG0...
....09GGIHHG0....
....099GHIG0.....
.......0HG0......
........G0.......`,
    8,
    10,
  ),
  15: pattern(
    `
....00000000...
..00IHHIJJII00.
.0IHGHIJIIHIHJ0
.0HHIHGGHHIGIH0
0HHGAGABBBBBH0.
0GGHAAABBCCC0..
0GHH9ABAABBB0..
.0GAAABHGGABG0.
.GABAABSS0BCS00
.0BA9A9BAAABC0.
.0G99ABBBBCBC0.
..0V9ABBBBAA0..
...U09AAATTB0..
....099ABBCC0..
....0AB999A0...
....09ABA90....`,
    7,
    8,
  ),
  16: pattern(
    `
.....0000.......
...0022333000...
..0233334333300.
.023334333333230
0233222222222220
.02211111111110.
.0GHHGABBCCCG0..
0HHG9AABBBCCB0..
0GHGAAAGGGBA00..
0GGHB9ASS0BCS00.
0GGAA9ABBABCB0..
.HH9A9ABBCBCC0..
.GG0U9ABBBAA0...
.0G.V9ABTTTB0...
....09AABBB0....
....09AA990.....
....09AA90......`,
    7,
    9,
  ),
  17: pattern(
    `
...000000000....
..0HHIHHIHJH00..
.0IHIJIHHIGHII0.
0HIHIHHGGHHIGH0.
0GH766788777760.
0H7866555566770.
0GGH9ABBBBBCCB0.
.GG9AAABCBBBC0..
.GG9AAA000AA00..
0GBAHAABS0BCS00.
.GA9AAABBABCB0..
.0H99ABBBBCBC0..
..0V09ABBB9A0...
..0U09AATTTB0...
....099ABBBC0...
....09AA99A0....
....099AA90.....`,
    7,
    9,
  ),
  18: pattern(
    `
....00000000...
..00IHHIJIHI00.
.0GHHIHGHHIHGH0
0HHGGHAGABCHH0.
0GGAAAABBBCBG0.
0HGAABBBBCCCB0.
0HHA9999BBCCB0.
.GGAACKKKKCKKK0
.GAA9K8S06B6S8K
.0H99BKKKBCBKK0
.0G99ABBBBCBC0.
..099AABBAAA0..
...09AAB99AB0..
...0999ABCC0...
...09BAA990....
...09AAA90.....`,
    7,
    8,
  ),
  19: pattern(
    `
......000000000..
....00IJJIHJJIJ00
...0HIHIGIHIJIII0
..0IHIGHHHHGHHG0.
.0HGGHAABBBCCG0..
0HGGAABBCCBCCB0..
0H9AAABBBCCCCB0..
.0GHAABBBCBCBB0..
.GGHA9GGGGBBGG00.
.GAB9ABAA99BCAB0.
.GBA9ABSS0CBBS00.
.0BA99AABAABCB0..
..0H99AABBBCBCC0.
..0G9AABBCBAA90..
...09AAA999ABB0..
...099ABBCBBB0...
....0999ABAA0....
....09AB9990.....`,
    8,
    10,
  ),
  20: pattern(
    `
.....0000000.....
...002233333000..
..02344344433230.
.0233223322332330
.0122222222222220
..0111333333333300
..0HGHABBBBAAA110
..0GHHABBBCCCCB0.
..0HGA9GGGBAB000.
..GAIHAAAS0BCSS00
..0AHGABBAAABCB0.
..0GGAABBBBBCBC0.
..0HGGGHGGGGG90..
...0HIIIHIHIHH0..
...09GHGABBCG0...
....0HHHGHIG0....
.....0GGHHG0.....
......09900......`,
    8,
    9,
  ),
  21: pattern(
    `
.....000000....
...00HIIHIIH00.
..0IJIHHIJIHIH0
.0HIHGHIHGHIGH0
0GIHGHIHGGHIH0.
0GGH87777887G0.
.HGHAABBBCCCB0.
.GHG9ABBBCCBB0.
.0GHA9GGGAAAG0.
.GAA9AABS0BCS00
.0BA9AAABAABC0.
.0G99AABBBBCBC0
..0V9ABCBBAA0..
...U09ABBTTB0..
....099ABBC0...
....09AA990....
....09AAA0.....`,
    7,
    9,
  ),
  22: pattern(
    `
......00.....00.
...0.0JH0..00I0.
..0I0IJJI00IIH0.
.0HIJIIJIHJIJH0.
0IIGIHHHHIGHI0..
.GIHGGAABBBBG0..
0HGG9AABBCCCC0..
.0GAAABBBBCCB0..
.GGH9BHGGGBA00..
.0BA9AACS00CS00.
.0GA9GAABAABCB0.
.0G99ABBBBCBCB0.
..0G99ABBBAA90..
..0H99AA9AAAB0..
...09AAAAABB0...
...09BA99990....
....09AA90......`,
    7,
    9,
  ),
  23: pattern(
    `
......000.000....
....00HIH0IJI00..
..00HIJIIHHIHJI0.
.0IHIJHGHAAAGHH0.
.0HHHGGABBBBBCC0.
0HHGHAABBCCCCCB0.
0GHHAAABBBBAACC0.
.GHG9ABBBBBBBCB0.
.HGA9AHGGGGABGG00
.GAAH9ABSS0CBCS00
.GBA9A9ABAAACCB0.
.GH99ABBBBBCBCBC0
.0GHHGABBBBAAA90.
..0GHHIHHGHHHGG0.
..0HHIJJIGTTJGI0.
...0IHIHHIIJIH0..
....0HHIGIJIH0...
.....0GHHIHG0....
......0GHG0......`,
    8,
    9,
  ),
  24: pattern(
    `
...0000000......
..0HIJHHIH000...
..0666778887700.
.067778887777770
.055666666666660
0GHHGGHHHHHHG00.
0GHHGAABBBCCHG0.
0HGGAAABBCCCB0..
0HHGAABBBBCCB0..
.GHGAAAGGGBB00..
.GAHA9ABS0CBS00.
.0BA9ABBAAABC0..
.0G99ABBBBCBC0..
..0V9ABBBBAA0...
...U09ABTTTB0...
....09AABBC0....
....09AA990.....
....09AB90......`,
    7,
    10,
  ),
  25: pattern(
    `
.....0......0....
...0010.00.010...
..0311002111300..
..0211111111210..
.0111FFFFFF1110..
.011FFF0000F110..
.011FF000000F10..
..01F0000000F10..
..0100000000000..
..0F008DD008D00..
..01F000E00E000..
..011F00000000...
...011F0000000...
...0121100000....
....0111F000.....
.....011100......
......0100.......`,
    8,
    9,
  ),
}

function origin(b: Brush): Point {
  const f = b.f
  return add(f.chest, 1 + f.tilt + (f.fall ? -3 : 0), f.fall ? -1 : 8 - Math.abs(f.tilt) * 0.42)
}

/** Locks and tied hair sit behind the arm only where their silhouette clears the cheek. */
export function hairBack(b: Brush) {
  const { id, f } = b
  if (f.fall) return
  const o = origin(b),
    motion = cap(f.wind * 0.7, -5, 11)
  const root = add(o, -5, 2)
  const sway = wave(b)
  const braid = (length: number, drift: number) => {
    for (let i = 0; i < length; i++) {
      const p = add(root, -Math.sin(i * 0.4) * 3 - (i * (motion + drift)) / length, -i * 2.6 + i * 0.17 * sway)
      b.dot(p, 3, 3, 0)
      b.dot(p, 2, 2, 16)
      b.bar(add(p, -1, 1), add(p, 1, -1), 17)
      b.mark(add(p, -1, 1), 18)
      if (i === length - 1) {
        b.bar(add(p, -1, 0), add(p, 1, 1), 7)
        b.mark(add(p, -1, 0), 8)
      }
    }
  }
  switch (id) {
    case 1:
    case 8:
    case 21:
      braid(id === 1 ? 8 : id === 8 ? 10 : 6, id === 8 ? 6 : 3)
      break
    case 10:
    case 7:
    case 14:
    case 15: {
      const bun = add(root, id === 15 ? -1 : -2, id === 14 ? 4 : 2)
      b.dot(bun, 5, 5, 0)
      b.dot(bun, 4, 4, 16)
      b.dot(add(bun, -1, 1), 3, 2, 17)
      b.bar(add(bun, -3, 1), add(bun, 0, 3), 18)
      b.mark(add(bun, -2, 2), 19)
      if (id !== 10) {
        b.bar(add(bun, -5, 0), add(bun, 5, 2), 6)
        b.mark(add(bun, -5, 0), 8)
      }
      if (id === 15 || id === 10) streamer(b, bun, add(bun, -8 - motion, -9 + sway * 2), 3, 5, 2)
      break
    }
    case 4:
    case 12:
    case 16:
    case 24: {
      for (let n = 0; n < 4; n++) {
        const end = add(root, -1 - n * 2 - motion * 0.8, -(id === 24 ? 11 : 17) + sway * 2 + (n % 2) * 4)
        plume(b, add(root, 1 - n, 1), end, 3, 16)
      }
      break
    }
    case 11:
    case 13: {
      for (let n = 0; n < 3; n++)
        plume(b, add(root, 0, -2 * n), add(root, -6 - motion * 0.6 + n * 1.5, -2 - n * 3 + sway), 2, 16)
      break
    }
  }
}
export function head(b: Brush) {
  const { f, id, pose, i } = b
  const o = origin(b)
  const map = faces[id]
  const hurt =
    pose === 'hit' || pose === 'lowhit' || pose === 'tumble' || pose === 'lose' || pose === 'grabbed' || f.fall
  const shut = hurt || (pose === 'idle' && i === (id * 7 + 6) % 10)
  const cry =
    (pose === 'ultimate' && i >= 4 && i <= 7) ||
    (pose === 'super' && i === 3) ||
    (pose === 'taunt' && i >= 2 && i <= 4)
  const neck = add(f.chest, 0, 0)
  b.poly(9, add(neck, -4, 1), add(o, -4, -3), add(o, 2, -5), add(neck, 3, -2))
  b.bar(add(neck, 0, 0), add(o, 0, -4), 10)
  for (const [x, y, key] of map) {
    const n = key === 28 && shut ? 9 : key === 28 && cry ? 14 : key
    b.mark(add(o, x, y), n)
  }
  if (id !== 25 && cry) {
    b.bar(add(o, 2, -4), add(o, 4, -4), 0)
    b.bar(add(o, 3, -5), add(o, 4, -5), 29)
  }
  if (id === 0) {
    // A tiny sprig behind one ear.
    b.bar(add(o, -5, 1), add(o, -9, 5), 5)
    for (let j = 0; j < 3; j++) {
      b.bar(add(o, -6 - j, 2 + j), add(o, -8 - j, 2 + j), 7)
      b.mark(add(o, -7 - j, 3 + j), 8)
    }
  }
  if (id === 10 && pose === 'win') stamp(b, add(o, -6, 1), pattern('76 57'))
}
