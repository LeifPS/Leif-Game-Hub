{
  const { tint } = Stage;
  DUELLE_NEU.push({ id: 'flut', song: 'Flow', autor: 'Creo', gegner: 'Die Strömung', datei: 'song_flut.mp3', kind: 'flut', marken: [10, 18, 26, 34, 42], final: 46 * 16, ende: 86.35, nach: .7, schluss: 2.9, stufen: [18, 26], jubel: 1, blitz: [.5, 1.3, .95], says: [[1.5, 'En garde!'], [10, 'Zur Quelle'], [18, 'Untergetaucht!'], [26, 'Die große Welle!'], [34, 'Laternenfest'], [42, 'Stilles Wasser']],
    scenes: [
      { k: 'flTeich', b: -9, floor: [.86, .92, .74, 1], c: tint(.97, .96, .92), c2: tint(.95, .92, .86), foot: [1, .72, .45], eyes: 1 },
      { k: 'flGrotte', b: 10, floor: [.78, .88, .66, 1], c: tint(.98, .98, .92), c2: tint(.96, .98, .88), foot: [.85, .95, .5], tr: .6 },
      { k: 'flRiff', b: 18, floor: [.46, .86, .7, 1], c: tint(.93, 1, .95), c2: tint(.9, 1.02, .95), foot: [.35, 1, .7], tr: .6 },
      { k: 'flWelle', b: 26, floor: [.68, .95, .78, 1], c: tint(1, 1, .96), c2: tint(1.02, 1, .94), foot: [.6, 1.1, .7], drop: 1, tr: .45 },
      { k: 'flFest', b: 34, floor: [1.02, .74, .52, 1], c: tint(1.04, .96, .88), c2: tint(1.08, .94, .82), foot: [1.4, .7, .25], drop: 1, tr: .45 },
      { k: 'flRuhe', b: 42, floor: [.95, .84, .68, 1], c: tint(1.02, .97, .92), c2: tint(1.04, .95, .88), foot: [1.1, .72, .42] }
    ] });
}
