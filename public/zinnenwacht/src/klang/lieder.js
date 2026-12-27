// Eigene Melodien für die Länder: Seemannslied, Winterlied, Herbsttanz, Vulkantrommeln und das Lied der Sterne
export const LIEDER = {
  bucht: { takt: 3, bpm: 172, ak: 'D D G D D Hm Em A D D G D G A D D Hm Hm F#m F#m G D Em A D D G D G A D D',
    mel: 'a4 d5 f#5 | a5*2 f#5 | h5*2 g5 | a5*3 | a5 f#5 d5 | d5*2 h4 | e5 f#5 g5 | e5*3 | a4 d5 f#5 | a5*2 f#5 | h5 d6 h5 | a5*3 | g5 h5 g5 | e5 g5 c#5 | d5*3 | d5*2 r | f#5*2 d5 | h4 d5 f#5 | a5*2 f#5 | c#5*3 | h4 d5 g5 | f#5*2 d5 | e5 g5 f#5 | e5*3 | d5 f#5 a5 | d6*2 a5 | h5 a5 g5 | f#5*3 | h4 d5 g5 | a5 e5 c#5 | d5*3 | d5*2 r',
    st: [['laute', 'walzer', .30], ['geige', 'mel', .20], ['bass', 'bass', .36], ['blockfloete', 'mel', .17], ['zupf', 'nach', .16], ['oboe', 'mel2', .19], ['schelle', 'eins', .06], ['laute', 'wiege', .14]] },
  buchtKampf: { takt: 3, bpm: 204, ak: 'Dm Dm Bb C Dm Dm A A Dm Dm Bb C Gm A Dm Dm F F C C Gm Gm A A Bb C Dm Dm Gm A Dm Dm',
    mel: 'd5 e5 f5 | a5*2 f5 | d5 f5 bb5 | g5*2 e5 | f5 e5 d5 | a4 d5 f5 | e5*3 | c#5 e5 a5 | a5*2 d5 | f5 a5 d6 | d6*2 bb5 | c6 g5 e5 | g5 bb5 g5 | e5 c#5 a4 | d5*3 | d5*2 r | a5*2 c6 | a5 g5 f5 | g5*2 e5 | c5*3 | d5 g5 bb5 | g5 a5 bb5 | a5*3 | e5 a5 c#6 | d6 bb5 f5 | e5 g5 c6 | a5*2 f5 | d5*3 | bb5 g5 d5 | c#5 e5 a5 | d5*3 | r*3',
    st: [['cello', 'ostinato', .24], ['pauke', 'sechser', .30], ['geige', 'mel', .23], ['bass', 'bass', .36], ['laute', 'walzer', .20], ['horn', 'mel2', .27], ['streicher', 'flaeche', .12], ['blockfloete', 'mel', .14]] },
  frost: { bpm: 70, ak: 'Am F C G Am F Dm E F G Am Em F C Dm Am',
    mel: 'e5*3 c5 | a4*2 c5 f5 | e5*3 g5 | d5*4 | c5*1.5 d5*.5 e5 a5 | a5*2 f5*2 | f5 e5 d5 a4 | h4*4 | c5*2 f5 a5 | h5*2 g5*2 | a5*1.5 g5*.5 e5 c5 | h4*4 | a4 c5 f5 a5 | g5*2 e5*2 | d5 f5 e5 d5 | a4*4',
    st: [['harfe', 'arp', .28], ['querfloete', 'mel', .24], ['cello', 'grund', .22], ['glas', 'halte', .09], ['streicher', 'flaeche', .14], ['bratsche', 'mel2', .20], ['glockenspiel', 'funkel', .07]] },
  herbst: { bpm: 104, ak: 'Dm C Dm G Dm F C Am Dm G F C Gm Dm C Dm',
    mel: 'd5 f5 a5*2 | g5 e5 c5*2 | f5 e5 d5 a4 | h4*3 d5 | d5*1.5 e5*.5 f5 a5 | c6*2 a5 f5 | g5*1.5 f5*.5 e5 c5 | e5*4 | a5*1.5 f5*.5 d5 f5 | g5 h5 d6 h5 | a5*2 f5 c5 | e5*3 g5 | bb5*1.5 a5*.5 g5 d5 | f5*2 a5*2 | g5 e5 d5 c5 | d5*4',
    st: [['zupf', 'arp', .22], ['oboe', 'mel', .21], ['bass', 'bass', .32], ['laute', 'schrumm', .13], ['cello', 'grund', .18], ['blockfloete', 'mel2', .22], ['handtrommel', 'takt1', .09]] },
  glut: { bpm: 92, ak: 'Em F Em Dm Em F G Em Am F Em G F G Em Em',
    mel: 'e5*1.5 f5*.5 e5 h4 | c5*2 a4*2 | h4 e5 g5*2 | f5*1.5 e5*.5 d5*2 | e5 g5 h5*2 | a5*1.5 g5*.5 f5 c5 | d5 g5 f5 d5 | e5*4 | a5*1.5 h5*.5 c6 a5 | a5 g5 f5*2 | g5 e5 h4*2 | d5*3 h4 | a4 c5 f5 e5 | d5 g5 h5 g5 | e5*2 f5 e5 | e5*4',
    st: [['zupf', 'arp', .24], ['schlitz_tief', 'takt2', .16], ['horn', 'mel', .20], ['bass', 'bass', .34], ['cello', 'ostinato', .13], ['oboe', 'mel2', .18], ['streicher', 'flaeche', .12]] },
  glutKampf: { bpm: 138, ak: 'Em F Em G Am F Em H7 Em F G D Am F H7 Em',
    mel: 'e5*.5 g5*.5 h5 g5 e5 | f5*1.5 e5*.5 c5*2 | h4*.5 e5*.5 g5 h5*2 | d6*1.5 h5*.5 g5*2 | c6*.5 h5*.5 a5 e5 c5 | a5*1.5 g5*.5 f5*2 | g5 f#5 e5 h4 | d#5*3 r | h5*1.5 a5*.5 g5 e5 | a5 c6 a5 f5 | h5*1.5 a5*.5 g5 d5 | f#5*2 a5*2 | e5*.5 a5*.5 c6 h5 a5 | f5 a5 c6 a5 | h5*1.5 a5*.5 f#5 d#5 | e5*3 r',
    st: [['cello', 'ostinato', .24], ['rahmentrommel', 'marsch', .36], ['horn', 'mel', .28], ['bass', 'bass', .38], ['geige', 'mel', .20], ['zupf', 'arp', .15], ['streicher', 'flaeche', .13], ['geige', 'mel2', .24]] },
  hain: { bpm: 76, ak: 'F G F G Am G F F Dm Em F G F Em Dm C',
    mel: 'a5*2 c6 h5 | h5*1.5 a5*.5 g5 d5 | c5 f5 a5*2 | g5*4 | e5*1.5 a5*.5 c6*2 | h5*2 g5 d5 | f5 a5 g5 f5 | c5*4 | d5 f5 a5*2 | g5*1.5 f5*.5 e5 h4 | a4 c5 f5 a5 | h5*4 | c6*1.5 h5*.5 a5 f5 | g5*2 e5*2 | f5 e5 d5 a4 | c5*4',
    st: [['kalimba', 'arp', .24], ['querfloete', 'mel', .22], ['cello', 'grund', .22], ['glas', 'halte', .09], ['streicher', 'flaeche', .13], ['glockenspiel', 'mel2', .08], ['harfe', 'funkel', .16]] },
};
const BAU = { bucht: 'bucht', frostmark: 'frost', herbstforst: 'herbst', glutfels: 'glut', sternenhain: 'hain' }, KAMPF = { bucht: 'buchtKampf', glutfels: 'glutKampf' };
// Welches Stück gerade passt: das Lied des Landes wechselt sich mit den Liedern der Wacht ab
export const lied = (land, w, kampf) => { const nr = Math.floor(w / 4) % 2, h = w >= 8; return kampf ? (KAMPF[land] && !nr ? KAMPF[land] : h ? 'kampf2' : 'kampf') : BAU[land] && !nr ? BAU[land] : h ? 'bau2' : 'bau'; };
