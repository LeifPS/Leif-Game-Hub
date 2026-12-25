{
  const { tint } = Stage;
  DUELLE_NEU.push({ id: 'licht', song: 'At the Speed of Light', autor: 'Dimrain47', gegner: 'Die Lichtgestalt', datei: 'song_licht.mp3', kind: 'licht', marken: [8, 26, 42, 58, 75], final: 103 * 16, ende: 152.63, nach: 1.3, schluss: 4, stufen: [42, 58], jubel: 1, blitz: [.7, .95, 1.6],
    says: [[0, 'En garde!'], [8, 'Prismensaal'], [26, 'Spiegelkabinett'], [42, 'Sie wird Licht!'], [58, 'Ins Sterninnere!'], [75, 'Lichtgeschwindigkeit!'], [99, 'Finale!']],
    scenes: [
      { k: 'liTunnel', b: -9, floor: [.42, .48, .82, 1], c: tint(.94, .96, 1.03), c2: tint(.86, .9, 1.04), foot: [.4, .55, 1.1], eyes: 1 },
      { k: 'liPrisma', b: 8, floor: [.6, .63, .78, 1], c: tint(.98, .99, 1.02), c2: tint(.94, .97, 1.03), foot: [.75, .85, 1.1], tr: .5 },
      { k: 'liSpiegel', b: 26, floor: [.74, .74, .84, 1], c: tint(.92, .92, .97), c2: tint(.86, .87, .95), foot: [.8, .8, 1], tr: .55 },
      { k: 'liKomet', b: 42, floor: [.56, .44, .9, 1], c: tint(.86, .85, .95), c2: tint(.84, .76, .98), foot: [1.1, .4, 1.1], drop: 1, tr: .5 },
      { k: 'liKern', b: 58, floor: [.5, .4, .82, 1], c: tint(1, .99, 1.05), c2: tint(.96, .92, 1.08), foot: [.7, .5, 1.3], drop: 1, tr: .45 },
      { k: 'liRegen', b: 75, floor: [.4, .42, .56, 1], c: tint(1, 1.01, 1.04), c2: tint(.95, .98, 1.06), foot: [.6, .8, 1.1], drop: 1, tr: .42 },
      { k: 'liTunnel', b: 99, floor: [.55, .62, .9, 1], c: tint(1, 1.01, 1.04), c2: tint(.96, .98, 1.05), foot: [.7, .85, 1.2] }
    ] });
}
