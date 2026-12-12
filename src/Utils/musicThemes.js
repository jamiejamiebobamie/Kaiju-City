/*
  The game's themes (Jamie, 2026-11-26), all original, for music.js to play. The list Jamie confirmed is in
  docs/BACKLOG.md (LOW 2, Sound system). Each theme:
  - melody: the lead, a token per note: "E5:2" is E5 for two sixteenths, "~F5:1" glides into it from the last note,
    ".:4" is four sixteenths' rest; "|" marks the bars (16 sixteenths each);
  - chords: a chord per bar ("Em7"), or for so many sixteenths ("C:8"); the bass and the harmony are played from them,
    in the named 'bass' and 'harmony' patterns (music.js);
  - drums: DRUMS presets, one a bar, repeating;
  - intense: what changes when the scene gets tense (setMusicIntensity(1)): its harmony and drums;
  - voices: an instrument per part for each style, over the defaults (music.js VOICES);
  - synthwave: its 80s synthwave take (Jamie, 2026-11-28), over the rest when that style plays: 'flavor' (outrun: warm,
    driving, a night drive; darksynth: heavy and menacing; dreamwave: soft and hazy), and any of bpm, swing, bass,
    harmony, drums, intense, wavePad (false: no pad under the chords). The tune and chords stay the theme's own,
    unless the take has its own ('melody', 'chords': the Lab's, Jamie, playtest 42). Playtest 42 added 'harmony2' (a
    second chord part: 'strings', 'clav', 'stabs'...) and 'pulseLead' (true: the tune's long notes struck again on each
    eighth, short: staccato).
*/

// a bar of drums: a lane per drum (k kick, s snare, h hat, o open hat, r rim, t tom, c crash), "x" a hit, "X" accented
export const DRUMS = {
  swing: { k: "x.........x.....", r: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
  swingFill: { k: "x.........x.....", r: "....x.......x.x.", h: "x.x.x.x.x.x.x...", o: "..............x." },
  rock: { k: "x.......x.x.....", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
  rockFill: { k: "x.......x.......", s: "....x.......xxxX", h: "x.x.x.x.x.x....." },
  punk: { k: "x...x...x...x...", s: "....X.......X...", h: "x.x.x.x.x.x.x.x." },
  punkFill: { k: "x...x...x.......", s: "....X...xxxxXxXx", c: "x..............." },
  drive: { k: "x...x...x...x...", s: "....x.......x...", h: "xxxxxxxxxxxxxxxx" },
  driveCrash: { k: "x...x...x...x...", s: "....x.......x...", h: ".xxxxxxxxxxxxxxx", c: "x..............." },
  train: { k: "x.x.....x.x.....", s: "....x.......x...", h: "xxxxxxxxxxxxxxxx" },
  trainFill: { k: "x.x.....x.x.....", s: "....x.......xxXx", h: "xxxxxxxxxxxx...." },
  halftime: { k: "x.....x.........", s: "........X.......", h: "x.x.x.x.x.x.x.x." },
  stomp: { k: "X.......x.x.....", t: "......x.......x.", s: "....X.......X...", h: "..x...x...x...x." },
  stompFill: { k: "X.......x.x.....", t: "......x...tttt..".replace(/t/g, "x"), s: "....X...........", c: "x..............." },
  chase: { k: "x.....x...x.....", s: "....x.......x..x", h: "xxxxxxxxxxxxxxxx" },
  sparse: { k: "x.......x.......", h: "....x.......x..." },
  tick: { h: "x...x...x...x...", r: "..........x....." },
  drip: { r: "......x.........", h: "............x..." },
  heartbeat: { k: "x..x............" },
  march: { k: "x...x...x...x...", s: "..x...x...x.x.x." },
  // the title's (Jamie, 2026-11-27: dramatic): slow, heavy, timpani-like toms, rolling into crashes
  epic: { k: "X.....x.x.......", t: "........x.....x.", s: "....X.......X...", o: "..............x." },
  epicRoll: { k: "X.....x.x.......", t: "........x.x.xxxx", s: "....X..........." },
  epicCrash: { k: "X.....x.x.......", t: "........x.....x.", s: "....X.......X...", c: "X..............." },
  // synthwave's (Jamie, 2026-11-28): outrun's four on the floor with open hats off the beat and a tom run into the
  // next; the Agent's noir backbeat; darksynth's tom roll into a crash; dreamwave's soft half-time
  outrun: { k: "x...x...x...x...", s: "....x.......x...", h: "x.x.x.x.x.x.x.x.", o: "..x...x...x...x." },
  outrunFill: { k: "x...x...x...x...", s: "....x.......x...", t: "..........x.xxxx", h: "x.x.x.x.x......." },
  noir: { k: "x.........x.....", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
  noirFill: { k: "x.........x.....", s: "....x.......x.xx", h: "x.x.x.x.x.x.x...", o: "..............x." },
  darkFill: { k: "x...x...x.......", s: "....X...........", t: "........x.x.xxxx", c: "x..............." },
  dreamBeat: { k: "x.......x.x.....", s: "........x.......", h: "..x...x...x...x." },
  // (Jamie, playtest 42) funk: a syncopated kick, the backbeat with ghost hits, busy sixteenth hats; the Lab's
  // workshop: a bouncing kick, tick-tock claps off the beat
  funk: { k: "x..x......x..x..", s: "....X..x.x..X...", h: "xxxxxxxxxxxxxxxx", o: "..............x." },
  funkFill: { k: "x..x......x.....", s: "....X..x.x..XxXx", h: "xxxxxxxxxxxx....", c: "x..............." },
  workshop: { k: "x.......x.x.....", r: "...x..x....x..x.", h: "x.x.x.x.x.x.x.x." },
  workshopFill: { k: "x.......x.x.....", r: "...x..x....x....", t: "............x.xx", h: "x.x.x.x.x.x....." },
  // (Jamie, playtest 46) noir's title: a boom under each "bum" of "bum bum bummm", the bar of waiting after it, the roar's
  // bar (a boom and a long crash), a slow heartbeat under the lament and a tom roll into the motif's return
  bum: { k: "X.X.X...........", t: "....x..........." },
  noirRest: {},
  bumRoar: { k: "X...............", c: "X..............." },
  noirPulse: { k: "x.......x.......", h: "....x.......x..." },
  noirBuild: { k: "x.......x.......", t: "........x.x.xxxx", o: "..............x." },
  /*
    (Jamie, playtest 47) cyber's title: Akira's bike chase and Ghost in the Shell's end credits ("One Minute Warning"):
    four on the floor under metal bells to start ('g': a gamelan-like strike), then a driving breakbeat, a lift into
    crashes. 'g' plays only in the cyber kit.
  */
  cyIntro: { k: "x...x...x...x...", h: "..x...x...x...x.", g: "x..x..x...x..x.." },
  cyBuild: { k: "x...x...x...x...", s: "........x.x.xxxx", h: "xxxxxxxxxxxxxxxx", g: "x..x..x...x..x.." },
  cyBreak: { k: "x.....x...x.....", s: "....X.......X...", h: "x.xxx.xxx.xxx.xx", g: "x.....x.....x..." },
  cyBreak2: { k: "x.x.......x..x..", s: "....X..x....X...", h: "x.xxx.xxx.xxx.xx", o: "..............x.", g: "...x.....x......" },
  cyBreakFill: { k: "x.....x...x.....", s: "....X...x.xXxXXX", h: "x.xxx.xxx......." },
  cyLift: { k: "x...x...x...x...", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx", c: "X...............", g: "x.x.x.x.x.x.x.x." },
  cyCrashFill: { k: "x...x...x...x...", s: "....X...XXXXXXXX", t: "........x.x.x.x.", c: "X..............." },
  // (the Kaiju fight's funk, Jamie, 2026-12-03: "funkier"; the snare's ghost notes, the hats' sixteenths, a break bar
  // for the scratches)
  fkGroove: { k: "x.....x...x..x..", s: "....X..x.x..X...", h: "x.xxx.x.x.xxx.x.", o: "..............x." },
  fkGroove2: { k: "x..x..x...x.....", s: "....X.....x.X..x", h: "x.x.x.xxx.x.x.xx", g: "x..........x...." },
  fkBreak: { k: "x.........x.....", s: "....X.......X..." },
  fkFill: { k: "x.....x...x.....", s: "....X..x.xxXxXXX", h: "x.x.x.x........." },
  // (the radar's dance take: four on the floor, sixteenth hats, a clap on the backbeat)
  // (the teammate's cyber take, Jamie, 2026-12-03) a slow trip-hop break: lazy kick, a heavy backbeat, loose hats
  tpIntro: { h: "x.x.x.x.x.x.x.x.", g: "x..............." },
  tpBeat: { k: "x......x..x.....", s: "....X.......X...", h: "x.x.x.x.x.xxx.x." },
  tpBeat2: { k: "x.....x...x..x..", s: "....X.......X...", r: "..............x.", h: "x.x.x.x.x.x.x.x." },
  tpBells: { k: "x......x..x.....", s: "....X.......X...", h: "x.x.x.x.x.x.x.x.", g: "x.......x......." },
  tpFill: { k: "x......x..x.....", s: "....X.......X.xx", h: "x.x.x.x.x.x.....", o: "..........x....." },
  tpBreath: { k: "x...............", h: "....x.......x...", g: "x..............." },
  // (the final battle's cyber take, Jamie, 2026-12-04) the build under the horn, its snare roll into the break, then
  // the fight's breakbeat with crashes on the phrases (no gamelan: its bells are D major's)
  fbPulse: { k: "x.......x......." },
  fbToms: { k: "x.......x.......", t: "......x.......x." },
  fbRise: { k: "x...x...x...x...", t: "......x...x...x.", o: "..............x." },
  fbRoll: { k: "x...x...x...x...", s: "........x.x.x.x.", t: "x.......x.x.xxxx" },
  fbSnareRoll: { k: "x...x...x...x...", s: "x.x.x.x.xxxxXXXX" },
  fbCrash: { k: "x.....x...x.x...", s: "....X.......X...", h: ".xxxxxxxxxxxxxxx", c: "X..............." },
  fbBeat: { k: "x.....x...x.x...", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx" },
  fbBeat2: { k: "x.....x...x.....", s: "....X.......X..x", h: "x.xxx.xxx.xxx.xx", o: "..............x." },
  fbFill: { k: "x.....x...x.....", s: "....X...x.xXxXXX", h: "x.xxx.xx........", t: "..........x.x..." },
  // (the Mermaid's cyber take, Jamie, 2026-12-04) laid back and swung: a soft kick, rim clicks on 2 and 4, hats
  mmSoft: { k: "x.........x.....", h: "x.x.x.x.x.x.x.x." },
  mmBeat: { k: "x.........x.....", r: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
  mmLift: { k: "x.....x...x.....", r: "....x.......x...", h: "x.xxx.x.x.xxx.x.", o: "..............x." },
  mmFill: { k: "x.........x.....", r: "....x.......x.xx", h: "x.x.x.x.x.x....." },
  // (the Aquarium battle's cyber take, Jamie, 2026-12-04) the calm: swung, rim clicks; the flood: the breakbeat, crashes
  aqCalm: { k: "x.....x...x.....", r: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
  aqCalmFill: { k: "x.....x...x.....", r: "....x.......x.xx", h: "x.x.x.x.x.x.....", o: "..........x....." },
  aqFlood: { k: "x.....x...x.x...", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx" },
  aqFloodCrash: { k: "x.....x...x.x...", s: "....X.......X...", h: ".xxxxxxxxxxxxxxx", c: "X..............." },
  aqFloodFill: { k: "x.....x...x.....", s: "....X...x.xXxXXX", h: "x.xxx.xx........", t: "..........x.x..." },
  // (the Aquarium battle's dueling pianos, 2026-12-04) a jazz kit: the ride's ding, ding-a ding ('o'), the hat's foot on
  // 2 and 4, rim and snare comping; the flood louder, a crash, a fill
  jzCalm: { k: "x...............", o: "x...x.x.x...x.x.", h: "....x.......x...", r: "......x.......x." },
  jzCalm2: { k: "x.........x.....", o: "x...x.x.x...x.x.", h: "....x.......x...", r: "...x......x....." },
  jzFlood: { k: "x.....x...x.....", o: "x...x.x.x...x.x.", h: "....x.......x...", s: "...x..x....x..x." },
  jzFloodCrash: { k: "x.....x...x.....", o: "....x.x.x...x.x.", h: "....x.......x...", s: "...x..x....x..x.", c: "X..............." },
  jzFill: { k: "x.........x.....", o: "x...x.x.........", s: "....x.x.xxXxXxXX", t: "..........x.x..." },
  /*
    (the Aquarium battle, Jamie, 2026-12-04: "a marching song, but for a spider that is drunk", from Jamie's reference)
    a dry march snare ('n', 'f' a flam) on the one and three, the bass drum ('b') soft; the flood: the bass drum on both,
    the snare dragging into the next bar; its fill a stumbling roll
  */
  spCalm: { n: "f.......X......." },
  spCalm2: { n: "f.......X.....x.", b: "x..............." },
  spFlood: { n: "f.......X...x.xx", b: "x.......x......." },
  spFloodFill: { n: "f.......X.x.xxfX", b: "x.......x...x..." },
  // (Saloon showdown 2, 2026-12-04) the dry snare with flams on the backbeat, a soft kick; the flood rowdier
  hkCalm: { k: "x.......x.......", d: "....f.......X...", h: "x.x.x.x.x.x.x.x." },
  hkCalm2: { k: "x.......x..x....", d: "....f.......X.x.", h: "x.x.x.x.x.x.x.x." },
  hkFill: { k: "x.......x.......", d: "....f...x.xxfxXX", h: "x.x.x.x........." },
  hkFlood: { k: "x.....x.x.....x.", d: "....f..x....X.xx", h: "xxxxxxxxxxxxxxxx" },
  hkFloodCrash: { k: "x.....x.x.....x.", d: "....f..x....X.xx", h: ".xxxxxxxxxxxxxxx", c: "X..............." },
  rave: { k: "x...x...x...x...", r: "....x.......x...", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x." },
  raveFill: { k: "x...x...x...x...", r: "....x.......x.xx", t: "............x.xx", c: "x..............." },
  // (the Terminated theme's, M48: a heavy half-time kick and snare, toms swelling into the riff, the riff, the ring-out)
  tmDoom: { k: "X.........x.....", s: "........X......." },
  tmSwell: { k: "X.........x.....", s: "........X.......", t: "............xxxx" },
  tmRiff: { k: "X.x...x.X.x...x.", s: "....X.......X...", c: "X..............." },
  tmTail: { k: "X..............." },
  // (the Recruited theme's, M48: the light coming in, the piano's bars, the build, then the rave)
  rvIntro: { h: "..x...x...x...x.", g: "x..............." },
  rvPiano: { k: "x.......x.......", h: "..x...x...x...x." },
  rvBuild: { k: "x...x...x...x...", s: "........x.x.xxxx", h: "..x...x...x...x." },
  // (Terminated 2, M55) a rock ballad's half time: the kick, the snare on three, eighth hats; a tom fill; the last hit
  tgHalf: { k: "X.......x.x.....", s: "........X.......", h: "x.x.x.x.x.x.x.x." },
  tgFill: { k: "X.......x.......", s: "........X.......", t: "..........x.xxxx" },
  tgEnd: { k: "X...............", c: "X..............." },
  // (Recruited 2, M55) trance: the breakdown's open hats, the snare build and its roll, the drop
  trBreak: { o: "..x...x...x...x." },
  trBuild: { s: "x...x...x...x...", o: "..x...x...x...x." },
  trRoll: { s: "x.x.x.x.xxxxxxxx", t: "............xxxx" },
  trDrop1: { k: "x...x...x...x...", o: "..x...x...x...x.", h: "xxxxxxxxxxxxxxxx", c: "X..............." },
  trDrop: { k: "x...x...x...x...", o: "..x...x...x...x.", h: "xxxxxxxxxxxxxxxx", r: "....x.......x..." },
  trDropFill: { k: "x...x...x...x...", o: "..x...x...x...x.", s: "........x.x.xxxx" },
  /*
    The screens' 11-second takes (Jamie, 2026-12-06): each bar's kit in the arc, intro, rising action, climax,
    denouement. New in the cyber kit: z a distorted kick, m a metal clang, p a piston's steam, q a ghost snare, u a riser
    over the bar, v a fall over half a bar.
  */
  // Terminated 3, the industrial machine (130 bpm)
  tiIntro: { m: "X...........x...", p: "....x.......x..." },
  tiRise1: { z: "x...x...x...x...", p: "..x...x...x...x.", m: "............x..." },
  tiRise2: { z: "x...x...x...x...", p: "..x...x...x...x.", h: "xxxxxxxxxxxxxxxx", m: "....x.......x...", u: "x..............." },
  tiClimax: { z: "X...x...x...x...", m: "....X.......X...", h: "x.xxx.xxx.xxx.xx", p: "..x...x...x...x.", c: "X..............." },
  tiClimax2: { z: "X...x...x...x.x.", m: "....X.......X...", h: "x.xxx.xxx.xxx.xx", t: "............x.xx" },
  tiEnd: { z: "X...............", c: "X...............", v: "X...............", m: "........x......." },
  // Terminated 4, big beat (152 bpm)
  bbIntro: { h: "x.x.x.x.x.x.x.x.", q: "...x......x..x..", m: "X...............", u: "x..............." },
  bbBreak: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "x.x.x.x.x.x.x.x." },
  bbBreak2: { k: "X.....x.x.x.....", s: "....X.......X..X", q: ".x.....x.....x..", h: "x.x.x.x.x.x.x.xx", u: "x..............." },
  bbClimax: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "xxxxxxxxxxxxxxxx", m: "....x.......x...", c: "X..............." },
  bbClimax2: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "xxxxxxxxxxxxxxxx", m: "....x.......x..." },
  bbFill: { k: "X.....x...x.....", s: "....X...X.X.XXXX", h: "x.x.x.x.x.......", t: "..........x.x..." },
  bbEnd: { z: "X...............", c: "X...............", v: "X..............." },
  // Terminated 5, drum and bass (174 bpm)
  dnIntro: { m: "X..............." },
  dnIntro2: { h: "..x...x...x...x.", m: "........x......." },
  dnBreak: { k: "X.........X.....", s: "....X.......X...", h: "x.x.x.x.x.x.x.x.", q: "......x..x....x." },
  dnBuild: { k: "X.........X.....", s: "....X.......X.XX", h: "x.x.x.x.x.x.x.x.", q: "......x..x......", u: "x..............." },
  dnDrop: { k: "X.........X.....", z: "X...............", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx", q: "..x...x..x...xx.", c: "X..............." },
  dnDrop2: { k: "X.........X..x..", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx", q: "..x...x..x....x.", t: "............xxxx" },
  dnOut: { k: "X...............", s: "........X.......", c: "X...............", v: "X..............." },
  dnTail: { m: "X..............." },
  // Terminated 6, the doom grind (108 bpm)
  dgIntro: { m: "X.......x.......", p: "....x.......x..." },
  dgChug: { z: "X..X..X.X..X....", s: "........X.......", h: "x.x.x.x.x.x.x.x." },
  dgRise: { z: "X..X..X.X..X....", s: "........X...X.XX", h: "xxxxxxxxxxxxxxxx", u: "x..............." },
  dgClimax: { z: "X.......X.......", s: "....X.......X...", m: "....X.......X...", c: "X.......X.......", t: "..............xx" },
  dgEnd: { z: "X...............", m: "........x.......", v: "X...............", c: "X..............." },
  // Terminated 7, the EBM march (132 bpm)
  ebIntro: { h: "..x...x...x...x." },
  ebMarch: { z: "x...x...x...x...", r: "....x.......x...", m: "..............x." },
  ebRise: { z: "x...x...x...x...", r: "....x.......x...", s: "..........x.xxxx", h: "xxxxxxxxxxxxxxxx", u: "x..............." },
  ebClimax: { z: "X...x...x...x...", r: "....X.......X...", s: "..x.......x...x.", h: "xxxxxxxxxxxxxxxx", m: "......x.......x.", c: "X..............." },
  ebClimax2: { z: "X...x...x...x...", r: "....X.......X...", s: "..x.......x.xxxx", h: "xxxxxxxxxxxxxxxx", m: "......x.......x." },
  ebEnd: { z: "X.......x.......", c: "X...............", v: "X..............." },
  // Recruited 3, circuits coming together (130 bpm)
  ciIntro: { g: "x.......x......." },
  ciTwo: { k: "x.......x.......", h: "..x...x...x...x.", g: "x..............." },
  ciThree: { k: "x...x...x...x...", r: "....x.......x...", h: "..x...x...x...x.", u: "x..............." },
  ciDrop: { k: "x...x...x...x...", r: "....x.......x...", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x.", c: "X..............." },
  ciDrop2: { k: "x...x...x...x...", r: "....x.......x.xx", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x.", g: "............x.x." },
  ciEnd: { k: "X...............", c: "X...............", g: "x...x...x......." },
  // Recruited 4, the rave breakbeat (152 bpm)
  rbIntro: { g: "x.......x.......", o: "..............x." },
  rbFiltered: { k: "x.........x.....", h: "x.x.x.x.x.x.x.x.", q: "....x..x....x..x" },
  rbBreak: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "x.x.x.x.x.x.x.x.", u: "x..............." },
  rbDrop: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x.", c: "X..............." },
  rbDrop2: { k: "X.....x...x.....", s: "....X.......X...", q: ".......x.x....x.", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x." },
  rbFill: { k: "X.....x...x.....", s: "....X...X.X.XXXX", h: "x.x.x.x.x.......", t: "..........x.x..." },
  rbEnd: { k: "X...............", c: "X...............", g: "x...x...x...x..." },
  // Recruited 5, liquid drum and bass (174 bpm)
  ldIntro: { g: "x..............." },
  ldHats: { o: "..x...x...x...x.", g: "........x......." },
  ldBreak: { k: "X.........X.....", s: "....X.......X...", h: "x.x.x.x.x.x.x.x.", q: "......x..x....x." },
  ldBuild: { k: "X.........X.....", s: "....X.......X.xx", h: "x.x.x.x.x.x.x.x.", q: "......x..x......", u: "x..............." },
  ldRoll: { k: "X.........X.....", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx", q: "..x...x..x...xx.", o: "..x...x...x...x.", c: "X..............." },
  ldRoll2: { k: "X.........X..x..", s: "....X.......X...", h: "xxxxxxxxxxxxxxxx", q: "..x...x..x....x.", t: "............x.xx" },
  ldHalf: { k: "X...............", s: "........X.......", h: "x...x...x...x..." },
  ldEnd: { c: "X...............", g: "x...x...x......." },
  // Recruited 6, piano and voice (108 bpm)
  pvIntro: { g: "x.......x......." },
  pvSoft: { k: "x.......x.......", h: "..x...x...x...x." },
  pvRise: { k: "x...x...x...x...", r: "....x.......x...", h: "..x...x...x...x.", u: "x..............." },
  pvPeak: { k: "x...x...x...x...", r: "....x.......x...", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x.", c: "X..............." },
  pvEnd: { c: "X...............", g: "x...x...x...x..." },
  // Recruited 7, the piano house anthem (128 bpm)
  hpIntro: { o: "..............x." },
  hpKick: { k: "x...x...x...x...", h: "..x...x...x...x." },
  hpRise: { k: "x...x...x...x...", r: "....x.......x...", h: "..x...x...x...x.", u: "x..............." },
  hpDrop: { k: "x...x...x...x...", r: "....x.......x...", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x.", c: "X..............." },
  hpDrop2: { k: "x...x...x...x...", r: "....x.......x.xx", h: "xxxxxxxxxxxxxxxx", o: "..x...x...x...x." },
  hpEnd: { k: "X...............", c: "X...............", g: "....x...x...x..." }
};

export const THEMES = {
  // - - - the characters (each also its area's walking level, Jamie) - - -
  agent: {
    name: "Sleazy Agent", group: "Characters",
    synthwave: { flavor: "Outrun, noir", swing: 0.2, drums: ["noir", "noir", "noir", "noir", "noir", "noir", "noir", "noirFill"] },
    context: "Slinky, creeping, a swung walking bass and a sly sliding lead. The Street walk; a ~4 s sting of it whenever an Agent shows (the Lab showdown, the Agents dropping in, the radio calls).",
    bpm: 96, swing: 0.33,
    chords: "Em7 | Em7 | Am7 | Am7 | Em7 | C7 | B7 | B7",
    bass: "walk", harmony: "stabs", drums: ["swing", "swing", "swing", "swing", "swing", "swing", "swing", "swingFill"],
    melody: ".:2 B4:2 ~C5:1 B4:3 G4:2 E4:4 .:2 | .:4 D5:2 ~Eb5:1 E5:5 .:4 | .:2 A4:2 C5:2 E5:2 ~Eb5:2 D5:2 C5:2 A4:2 | G4:3 A4:1 C5:4 .:8 | .:2 B4:2 ~C5:1 B4:3 G4:2 E4:2 G4:2 Bb4:2 | ~B4:6 .:2 E5:2 ~F5:1 E5:3 C5:2 | B4:2 D#5:2 F#5:2 A5:2 ~G#5:1 G5:1 F#5:2 D#5:2 B4:2 | ~C5:1 B4:7 .:8",
    voices: { chip: { lead: "pulse25" }, synth: { lead: "saw" } }
  },
  punk: {
    name: "Punk Guy", group: "Characters",
    synthwave: { flavor: "Darksynth", bass: "roll16" },
    context: "Fast, scrappy, driving power chords. The Subway walk, his intro and his recruit choice.",
    bpm: 152,
    chords: "A5 | A5 | F5 | G5 | A5 | A5 | C5:8 G5:8 | E5",
    bass: "octave8", harmony: "chug", drums: ["punk", "punk", "punk", "punk", "punk", "punk", "punk", "punkFill"],
    melody: "A4:2 A4:2 C5:2 A4:2 D5:3 C5:1 A4:2 G4:2 | A4:4 .:2 E4:2 G4:2 A4:6 | F4:2 F4:2 A4:2 C5:2 F5:4 E5:2 C5:2 | D5:4 B4:4 G4:4 .:4 | A4:2 A4:2 C5:2 A4:2 D5:3 C5:1 A4:2 E5:2 | ~G5:2 E5:2 D5:2 C5:2 A4:8 | C5:2 E5:2 G5:4 B4:2 D5:2 G5:4 | E5:4 ~G#5:4 E5:4 .:4",
    voices: { chip: { lead: "pulse50" } }
  },
  ghostGirl: {
    name: "Ghost Girl", group: "Characters",
    synthwave: { flavor: "Dark funk with strings (Jamie, playtest 42: a mash of genres, still synthwave): a slap bass and clav, a classical string section holding the chords, her tune over it", bpm: 100, bass: "funk", harmony: "clav", harmony2: "strings", wavePad: false, drums: ["funk", "funk", "funk", "funkFill"], voices: { synthwave: { lead: "waveLead", bass: "waveSlap" } } },
    context: "Eerie and lonely, a music box with an echo. The Rooftop walk, her intro and her recruit choice.",
    bpm: 76,
    chords: "Dm | Bb | Gm | A | Dm | Bb | Gm6 | A7",
    bass: "long", harmony: "musicbox", drums: [],
    melody: "A5:6 F5:2 E5:4 D5:4 | F5:8 .:4 D5:4 | Bb4:4 D5:4 G5:6 F5:2 | E5:12 .:4 | A5:6 F5:2 E5:4 D5:4 | D6:6 C6:2 Bb5:4 F5:4 | G5:4 E5:4 ~C#5:4 E5:4 | D5:12 .:4",
    voices: { chip: { lead: "triangleLead" }, synth: { lead: "softLead" } }
  },
  mermaid: {
    name: "The Mermaid", group: "Characters",
    synthwave: { flavor: "Outrun, staccato (Jamie, playtest 42: more electronic): her tune struck in eighths over rolling sixteenths", bpm: 100, bass: "roll16", harmony: "arp16", wavePad: false, pulseLead: true, drums: ["outrun", "outrun", "outrun", "outrunFill"], voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "Flowing and dreamy, watery arpeggios. The Aquarium walk, her intro and her recruit choice.",
    bpm: 84,
    chords: "Ebmaj7 | Cm7 | Abmaj7 | Bb | Ebmaj7 | Gm7 | Abmaj7 | Bbsus4:8 Bb:8",
    bass: "rootFifth", harmony: "arp16", drums: [],
    melody: "G5:6 Bb5:2 G5:4 F5:4 | Eb5:8 G5:4 C6:4 | Bb5:6 Ab5:2 G5:4 Eb5:4 | F5:12 .:4 | G5:6 Bb5:2 Eb6:4 D6:4 | Bb5:8 .:4 G5:4 | Ab5:4 C6:4 Eb6:4 C6:4 | Bb5:12 .:4",
    voices: { chip: { lead: "pulse50" }, synth: { lead: "softLead" } }
,
    /*
      cyber (Jamie, 2026-12-04: "Club Baroness" from Phantom Dust, "a piano inside a saloon": an old western saloon, but
      dreamy and futuristic like Cowboy Bebop. Claude's read of Jamie's recording: about 96 bpm, swung, D minor or
      Dorian, warm, little top, a lift at about 20 s): an original tune in its spirit, not its notes. A honky-tonk
      upright piano on the tune and on 2 and 4, a walking upright bass, laid-back swung drums, Eno's pad; in the lift
      (bar 9, 20 s in) the title's treated lead joins on long notes like a lap steel, the drums open up. D Dorian, the
      world's D.
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber: a saloon's honky-tonk piano, a walking upright bass, swung, Eno's pad, a lap-steel lead in the lift",
      bpm: 96, swing: 0.14,
      chords: "Dm7 | G7 | Dm7 | G7 | Fmaj7 | Em7 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
      melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 B4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 B4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 B4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
      counter: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
      isCounterAlways: true, leadOctave: 0, pulseLead: false,
      bass: "walk", bassOctave: -1, harmony: "stride", harmony2: "pad", wavePad: false,
      voices: { cyber: { lead: "cySaloon", counter: "cyTapeUp", stride: "cySaloonLow", pad: "wavePad", bass: "cyUpright" } },
      drums: ["mmSoft", "mmBeat", "mmBeat", "mmBeat", "mmBeat", "mmBeat", "mmBeat", "mmFill", "mmLift", "mmLift", "mmLift", "mmLift", "mmLift", "mmLift", "mmLift", "mmFill"]
    }
  },
  teammate: {
    name: "The teammate", group: "Characters",
    synthwave: { flavor: "Outrun, staccato (playtest 42)", bass: "pump8", harmony: "arp16", harmony2: "stabs", wavePad: false, pulseLead: true, drums: ["outrun", "outrun", "outrun", "outrunFill"], voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "Warm and hopeful, the friend's theme. For now it's heard in the credits; the final battle is built on it, and its slow take below plays at the final turn. Where else should it play?",
    bpm: 108,
    chords: "G | D | Em | C | G | D | C | D",
    bass: "rootFifth", harmony: "arp8", drums: ["rock", "rock", "rock", "rockFill"],
    melody: "B4:4 D5:4 G5:6 F#5:2 | E5:4 D5:4 A4:8 | B4:4 E5:4 G5:4 F#5:4 | E5:8 .:4 D5:4 | B4:4 D5:4 G5:4 B5:4 | A5:6 F#5:2 D5:8 | E5:4 G5:4 C6:4 B5:2 A5:2 | A5:4 B5:4 ~D6:8",
    voices: { chip: { lead: "pulse50" } },
    /*
      cyber (Jamie, 2026-12-03: a complete redo, "given the references I have given and the music I have approved"):
      a new tune in the approved world: trip-hop at 86 bpm, loosely swung ("One Minute Warning"); an electric piano
      comping on major sevenths (Cowboy Bebop, Club Baroness's piano); Eno's pad under it; the title's treated lead an
      octave down carrying the tune; the gamelan bells now and then; a warm sub bass. In D major, the world's home key
      (the title's, the credits'), so the final turn can take it to D minor. A faint roar clip on the radio and a slowed
      one in the last bars: what the teammate becomes. 16 bars: two of piano, the tune (8), its lift (4), a breath (2).
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber: trip-hop, an electric piano, the title's treated lead on a new tune, Eno's pad, roar clips far off",
      bpm: 86, swing: 0.1,
      chords: "Dmaj7 | Gmaj7 | Dmaj7 | F#m7 | Gmaj7 | A | Bm7 | F#m7 | Gmaj7 | Asus4:8 A:8 | Em7 | Gmaj7 | Bm7 | A | Gmaj7 | Asus4",
      melody: ".:16 | .:16 | A4:4 F#5:6 E5:2 D5:4 | C#5:10 .:2 A4:2 B4:2 | D5:4 B5:6 A5:2 F#5:4 | E5:12 .:4 | A4:4 F#5:6 E5:2 D5:4 | C#5:6 E5:2 A5:8 | B5:4 A5:4 F#5:4 D5:4 | E5:8 C#5:6 .:2 | B4:4 E5:4 G5:6 F#5:2 | F#5:8 D5:4 B4:4 | D5:4 F#5:4 B5:6 A5:2 | A5:6 G5:2 F#5:4 E5:4 | F#5:12 E5:2 D5:2 | E5:12 .:4",
      leadOctave: -1,
      bass: "lazy", bassOctave: -1, harmony: "comp", harmony2: "pad", wavePad: false, pulseLead: false,
      voices: { cyber: { lead: "cyTapeUp", comp: "cyKeys", pad: "wavePad", bass: "cySub" } },
      drums: ["tpIntro", "tpIntro", "tpBeat", "tpBeat", "tpBeat", "tpBeat2", "tpBeat", "tpBeat", "tpBeat", "tpFill", "tpBells", "tpBeat2", "tpBells", "tpFill", "tpBreath", "tpBreath"],
      roarChops: [[152, "radio"], [228, "slowed"]]
    }
  },
  teammateSad: {
    name: "The teammate (slow, the final turn)", group: "Characters",
    synthwave: { flavor: "Dreamwave, with a gated pulse (playtest 42: less dreamy)", harmony: "arp16", voices: { synthwave: { lead: "waveLead" } } },
    context: "The teammate's theme slowed and in a minor key, with no drums: the final turn, as the teammate becomes a Kaiju.",
    bpm: 66,
    chords: "Gm | Dm | Eb | Cm | Gm | D | Cm | D",
    bass: "long", harmony: "pad", drums: [],
    melody: "Bb4:4 D5:4 G5:6 F#5:2 | F5:4 D5:4 A4:8 | Bb4:4 Eb5:4 G5:4 F5:4 | Eb5:8 .:4 D5:4 | Bb4:4 D5:4 G5:4 Bb5:4 | A5:6 F#5:2 D5:8 | Eb5:4 G5:4 C6:4 Bb5:2 A5:2 | A5:4 C6:4 ~D6:8",
    voices: { chip: { lead: "triangleLead", harmony: "pulse12" }, synth: { lead: "softLead" } },
    /*
      cyber (Jamie, 2026-12-03: riffed from the new teammate take, "the same techniques/effects" as this slow one): the
      teammate's new tune slowed to 64 and taken to D minor (the Kaiju fight's key), no drums; the electric piano and
      the title's treated lead, Eno's pad, the sub bass held; the chords darkened (Bbmaj7 for Gmaj7, A7 for F#m7, Am7,
      Gm7) and a Lydian E over Bb to close; the roar coming closer through it (the radio, doubled, slowed, then a
      reversed swell into the loop): the teammate turning. No gamelan (its bells are D major's).
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber: the new teammate tune slowed, in D minor, no drums; electric piano, treated lead, the roar closing in",
      bpm: 64, swing: 0,
      chords: "Dm7 | Bbmaj7 | Dm7 | A7 | Bbmaj7 | A7 | Fmaj7 | Am7 | Bbmaj7 | Asus4:8 A7:8 | Gm7 | Bbmaj7 | Dm7 | A7 | Bbmaj7 | Asus4",
      melody: ".:16 | .:16 | A4:4 F5:6 E5:2 D5:4 | C#5:10 .:2 A4:2 Bb4:2 | D5:4 Bb5:6 A5:2 F5:4 | E5:12 .:4 | A4:4 F5:6 E5:2 D5:4 | C5:6 E5:2 A5:8 | Bb5:4 A5:4 F5:4 D5:4 | E5:8 C#5:6 .:2 | Bb4:4 D5:4 G5:6 F5:2 | F5:8 D5:4 Bb4:4 | D5:4 F5:4 Bb5:6 A5:2 | A5:6 G5:2 F5:4 E5:4 | F5:12 E5:2 D5:2 | E5:12 .:4",
      leadOctave: -1,
      bass: "long", bassOctave: -1, harmony: "comp", harmony2: "pad", wavePad: false, drums: [],
      voices: { cyber: { lead: "cyTapeUp", comp: "cyKeys", pad: "wavePad", bass: "cySub" } },
      roarChops: [[88, "radio"], [184, "doubled"], [228, "slowed"], [248, "reverse"]]
    }
  },

  // - - - the battles (tense; training and sparring play them lighter) - - -
  subwayBattle: {
    name: "Subway battle", group: "Battles",
    synthwave: { flavor: "Darksynth", bass: "roll16", wavePad: false },
    context: "Urgent, the train's rhythm in the drums. Punk Guy's fight; lighter for the Subway's training and sparring; the Rapid Transit multiplayer ground.",
    bpm: 160,
    chords: "Em | Em | C | D | Em | Em | Am | B",
    bass: "octave8", harmony: "stabs", drums: ["train", "train", "train", "trainFill"],
    melody: "E5:2 .:2 E5:2 G5:2 .:2 F#5:2 E5:2 D5:2 | B4:6 .:2 B4:2 D5:2 E5:4 | C5:2 .:2 C5:2 E5:2 .:2 G5:2 E5:2 C5:2 | D5:4 F#5:4 A5:4 F#5:4 | E5:2 .:2 E5:2 G5:2 .:2 B5:2 A5:2 G5:2 | E5:8 .:4 B4:4 | A4:2 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 A4:2 | B4:4 D#5:4 F#5:4 B5:4"
  },
  rooftopBattle: {
    name: "Rooftop battle", group: "Battles",
    synthwave: { flavor: "Darksynth, staccato (playtest 42)", harmony: "arp16", wavePad: false, pulseLead: true, voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "Tense and haunted, Ghost Girl's tune turned to a fight; it grows more intense when the ghost rings start (play it with 'Tense' on). Her fight; lighter for training and sparring; the Rooftop multiplayer ground.",
    bpm: 128,
    chords: "Dm | Dm | Bb | A | Dm | Dm | Gm | A7",
    bass: "root8", harmony: "stabs", drums: ["halftime"],
    intense: { harmony: "arp16", drums: ["drive", "drive", "drive", "driveCrash"] },
    melody: "A5:4 F5:2 E5:2 D5:4 .:4 | D5:2 E5:2 F5:2 A5:2 G5:4 F5:4 | F5:4 D5:2 C5:2 Bb4:4 .:4 | A4:2 C#5:2 E5:2 A5:2 G5:4 E5:4 | A5:4 F5:2 E5:2 D5:4 .:4 | D6:4 C6:2 Bb5:2 A5:4 F5:4 | G5:4 Bb5:4 D6:4 Bb5:4 | A5:2 G5:2 F5:2 E5:2 C#5:8"
  },
  aquariumBattle: {
    name: "Aquarium battle", group: "Battles",
    synthwave: { flavor: "Darksynth" },
    context: "Pressing and heavy, the Mermaid's tune in a dark key; it builds when the glass breaks and the water runs ('Tense'). Her fight; lighter for training and sparring; the Aquarium multiplayer grounds.",
    bpm: 120,
    chords: "Cm | Cm | Ab | Bb | Cm | Cm | Fm | G7",
    bass: "root8", harmony: "pad", drums: ["halftime"],
    intense: { harmony: "arp16", drums: ["drive", "drive", "drive", "driveCrash"] },
    melody: "G5:6 Eb5:2 C5:4 D5:4 | Eb5:8 D5:4 B4:4 | C5:4 Eb5:4 Ab5:6 G5:2 | F5:8 D5:8 | G5:6 Eb5:2 C6:4 Bb5:4 | G5:8 .:4 Eb5:4 | F5:4 Ab5:4 C6:4 Ab5:4 | G5:4 F5:4 D5:4 B4:4",
    /*
      cyber (Jamie: "riff off the re-do [of the Mermaid] to create her battleground theme"; built 2026-12-04 once she
      was approved): her saloon tune as a showdown, darkened (the B's flat, G minor and E half-diminished for G7 and
      Em7), first 128 bpm and swung, now 172, staccato and lurching (below). Calm: her honky-tonk piano on the tune and on 2 and 4, the walking upright bass, a swung
      beat with rim clicks, Eno's pad. The flood ('Tense', the glass broken): the drums up, a crash, piano stabs for the
      left hand, and the lap steel on long notes. (Since: dueling jazz pianos, below.) Training and sparring: the light take, as before.
    */
    defaultStyle: "cyber",
    /*
      (Jamie, 2026-12-04, after hearing every take side by side: "let's just go with the first one, both the regular and
      the tense… saloon showdown 1") take 1 as built: her saloon tune as a showdown, darkened, 128 bpm swung; calm: the
      honky-tonk piano, walking upright bass, swung rim-click beat, Eno's pad; the flood (Tense): the breakbeat with
      crashes, a gated pulse, the lap steel. The other takes stay at /music ("Aquarium battle: the takes").
    */
    cyber: {
      flavor: "Cyber: the Mermaid's saloon tune as a showdown; the flood brings the breakbeat, a gated pulse and the lap steel",
      bpm: 128, swing: 0.12,
      chords: "Dm7 | Gm7 | Dm7 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
      melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
      counter: "F4:16 | D4:16 | F4:16 | D4:16 | A4:16 | G4:16 | E4:16 | F4:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
      isCounterAlways: false, leadOctave: 0, pulseLead: false,
      bass: "walk", bassOctave: -1, harmony: "stride", harmony2: "pad", wavePad: false,
      intense: { harmony: "tremolo", drums: ["aqFloodCrash", "aqFlood", "aqFlood", "aqFloodFill"] },
      voices: { cyber: { lead: "cySaloon", counter: "cyTapeUp", stride: "cySaloonLow", pad: "wavePad", bass: "cyUpright" } },
      drums: ["aqCalm", "aqCalm", "aqCalm", "aqCalmFill"],
      roarChops: [[248, "radio"]]
    }
  },
  kaijuFight: {
    name: "Kaiju fight", group: "Battles",
    synthwave: { flavor: "Darksynth", bass: "roll16", wavePad: false, drums: ["punk", "punk", "punk", "darkFill", "punk", "punk", "punk", "punkFill"] },
    context: "Big and stompy: the first take's tune, at Punk Guy's tempo with his driving drums and bass (Jamie's redo, 2026-11-26), a stomp in its fills. The Peninsula's fights against the Kaiju from the sea, the Peninsula multiplayer ground and the defense mode.",
    bpm: 152,
    chords: "E5 | E5 | E5 | F5 | E5 | E5 | C5 | B5",
    bass: "octave8", harmony: "chug", drums: ["punk", "punk", "punk", "stompFill", "punk", "punk", "punk", "punkFill"],
    melody: "E4:4 .:2 E4:2 G4:4 F#4:4 | E4:4 B3:4 .:8 | E4:4 .:2 E4:2 G4:2 A4:2 B4:4 | C5:6 B4:2 A4:4 F4:4 | E5:4 .:2 E5:2 G5:4 F#5:4 | E5:4 B4:4 .:8 | C5:4 E5:4 G5:4 E5:4 | D#5:4 F#5:4 B5:8",
    voices: { chip: { lead: "pulse50" } },
    /*
      cyber (Jamie, 2026-12-03: "re-do this based on the new theme", then "add dj scratches and make it funkier"): the
      title's sound turned to a funk fight. D minor (Dorian, its B natural), 112 bpm with a light swing: the title's leap
      (D A D F) in a syncopated line on the treated lead an octave down; the funk bass's octave pops, a clav's
      syncopated stabs and the bells' run quietly over them; funk drums with ghost notes; a DJ scratching the roar in the
      two open bars that start it, in the fills and in the last bar's break; the big electronic roar at bar 9 and the
      roar clips loose, as the title's. The game's take; the punk one is still at /music.
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber funk: the title's sound with a funk vamp, clav, ghost-note drums, DJ scratches of the roar",
      bpm: 112,
      swing: 0.14,
      chords: "Dm7 | Dm7 | Dm7 | Dm7 | Dm7 | Dm7 | G7 | A7 | Dm7 | Dm7 | F | Dm7 | G7 | Bb | A7 | Dm7",
      melody: ".:16 | .:16 | D5:2 .:1 A4:1 D5:2 F5:3 .:1 E5:2 D5:2 C5:2 | D5:6 .:2 A4:2 C5:2 D5:4 | F5:2 .:1 F5:1 G5:2 F5:2 D5:4 .:4 | C5:2 D5:2 .:2 A4:2 C5:4 .:4 | B4:3 D5:1 G5:4 F5:2 D5:2 B4:4 | A4:8 .:4 C#5:4 | D5:2 .:1 A4:1 D5:2 F5:3 .:1 A5:2 G5:2 F5:2 | D5:6 .:2 F5:2 G5:2 A5:4 | C6:2 .:1 A5:1 G5:2 F5:2 D5:4 .:4 | F5:2 G5:2 .:2 F5:2 D5:4 .:4 | B4:3 D5:1 G5:4 B5:2 A5:2 G5:4 | F5:4 D5:4 Bb4:8 | A4:4 C#5:4 E5:4 G5:4 | .:16",
      counter: "",
      isCounterAlways: false,
      leadOctave: -1,
      bass: "funk", harmony: "clav", harmony2: "arp16", wavePad: false,
      drums: ["fkBreak", "fkBreak", "fkGroove", "fkGroove2", "fkGroove", "fkGroove2", "fkGroove", "fkFill", "fkGroove", "fkGroove2", "fkGroove", "fkGroove2", "fkGroove", "fkGroove2", "fkGroove", "fkBreak"],
      roarSteps: [128],
      // (the scratches' patterns in sixteenths: music.js playRoarChop)
      roarChops: [[0, "scratch", "f.b.f.b.fbfb.c.c"], [16, "scratch", "F.B.fbfbc.c.fbFB"], [72, "radio"], [120, "scratch", "....fbfb"], [184, "clip"], [216, "doubled"], [240, "scratch", "fbfbF.B.c.c.fbfb"]]
    }
  },
  finalBattle: {
    name: "Final battle", group: "Battles",
    synthwave: { flavor: "Darksynth, staccato (playtest 42)", bass: "roll16", wavePad: false, pulseLead: true, drums: ["drive", "drive", "drive", "darkFill"], voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "The boss theme: tragic and fierce, the teammate's theme in a minor key at full tilt. The teammate turned Kaiju.",
    bpm: 140,
    chords: "Gm | Dm | Eb | Cm | Gm | D | Cm | D7",
    bass: "octave8", harmony: "tremolo", drums: ["drive", "drive", "drive", "driveCrash"],
    melody: "Bb4:4 D5:4 G5:6 F#5:2 | F5:4 D5:4 A4:8 | Bb4:4 Eb5:4 G5:4 F5:4 | Eb5:8 .:4 D5:4 | Bb4:4 D5:4 G5:4 Bb5:4 | A5:6 F#5:2 D5:8 | Eb5:4 G5:4 C6:4 Bb5:2 A5:2 | A5:4 C6:4 ~D6:8",
    voices: { chip: { lead: "pulse25" } }
,
    /*
      cyber (Jamie, 2026-12-04, on the noir take: "have this horn be the rising action that breaks and then a drum part
      starts with the main melody, maybe on bells or cymbals"): built on the new teammate tune in D minor (its final
      turn's), so it's the friend turned Kaiju. 150 bpm, 18 bars (the fight is quick and chaotic). The build (4): noir's
      brass swelling up, D, F, A, then climbing in quarters over toms and a snare roll, the reversed roar swelling into
      the break.
      The break: the electronic roar, a crash, and the fight (14): the breakbeat, the tune on the gamelan bells, a
      rolling bass and a gated pulse (only from the break: 'partBars'), crashes on the phrases, roar clips. Then it
      builds again.
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber: the horn builds and breaks; then the breakbeat and the teammate's tune on bells, in D minor",
      // (Jamie, 2026-12-04: the fight ends quickly and is chaotic: faster all through, the slow build shortened, 8 bars to 4)
      bpm: 150, swing: 0,
      chords: "Dm | Bb | Gm | A7 | Dm | A | Bb | A | F | Am | Bb | Asus4:8 A:8 | Gm | Bb | Dm | A | Bb | A",
      melody: ".:16 | .:16 | .:16 | .:16 | A4:4 F5:6 E5:2 D5:4 | C#5:10 .:2 A4:2 Bb4:2 | D5:4 Bb5:6 A5:2 F5:4 | E5:12 .:4 | A4:4 F5:6 E5:2 D5:4 | C5:6 E5:2 A5:8 | Bb5:4 A5:4 F5:4 D5:4 | E5:8 C#5:6 .:2 | Bb4:4 D5:4 G5:6 F5:2 | F5:8 D5:4 Bb4:4 | D5:4 F5:4 Bb5:6 A5:2 | A5:6 G5:2 F5:4 E5:4 | F5:12 E5:2 D5:2 | E5:12 .:4",
      counter: "D4:16 | F4:16 | A4:16 | C#5:4 D5:4 E5:4 G5:4 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16",
      isCounterAlways: true, leadOctave: 0,
      bass: "roll16", harmony: "pad", harmony2: "tremolo", wavePad: false, pulseLead: false,
      partBars: { bass: [5, 18], "harmony:tremolo": [5, 18] },
      voices: { cyber: { lead: "cyBellLead", counter: "cyHornSwell", pad: "wavePad" } },
      gain: 0.79, // (2 dB down at 150 bpm: as loud as the Kaiju fight, offline renders)
      drums: ["fbToms", "fbRise", "fbRoll", "fbSnareRoll", "fbCrash", "fbBeat", "fbBeat2", "fbBeat", "fbBeat", "fbBeat2", "fbBeat", "fbFill", "fbCrash", "fbBeat", "fbBeat2", "fbBeat", "fbBeat2", "fbFill"],
      roarSteps: [64],
      roarChops: [[48, "reverse"], [136, "radio"], [224, "doubled"], [280, "clip"]]
    }
  },
  labEscape: {
    name: "Lab escape", group: "Battles",
    synthwave: { flavor: "Darksynth", bass: "roll16", wavePad: false },
    context: "A chase, fast and alarmed, a siren in the lead. The trap and the Agents chasing; the Lab multiplayer ground.",
    bpm: 168,
    chords: "Am | Am | Bb | Bb | Am | Am | F | E",
    bass: "pulse16", harmony: "stabs", drums: ["chase", "chase", "chase", "driveCrash"],
    melody: "A5:2 G#5:2 A5:2 E5:2 A5:2 G#5:2 A5:2 C6:2 | B5:4 A5:4 E5:8 | Bb5:2 A5:2 Bb5:2 F5:2 Bb5:2 A5:2 Bb5:2 D6:2 | C6:4 Bb5:4 F5:8 | A5:2 G#5:2 A5:2 E5:2 A5:2 G#5:2 A5:2 C6:2 | E6:4 D6:4 C6:4 B5:4 | A5:2 F5:2 C5:2 F5:2 A5:2 C6:2 F6:4 | E6:4 B5:4 G#5:4 E5:4"
,
    /*
      cyber (Jamie, 2026-12-04: "I like the melody and tone, but can you make it with different instruments that feel
      fuller and more serious? this feels like 2D mario"): the same tune, chords and tempo in the game's world: a dark,
      thick lead an octave down, the gamelan bells doubling it up high, the credits' horn stabs, a string section held,
      the rolling acid bass, the breakbeat kit with toms in the fills, a roar on the radio.
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber: the same chase, fuller: a dark lead an octave down, bells over it, horn stabs, strings, acid bass",
      leadOctave: -1,
      counter: "A5:2 G#5:2 A5:2 E5:2 A5:2 G#5:2 A5:2 C6:2 | B5:4 A5:4 E5:8 | Bb5:2 A5:2 Bb5:2 F5:2 Bb5:2 A5:2 Bb5:2 D6:2 | C6:4 Bb5:4 F5:8 | A5:2 G#5:2 A5:2 E5:2 A5:2 G#5:2 A5:2 C6:2 | E6:4 D6:4 C6:4 B5:4 | A5:2 F5:2 C5:2 F5:2 A5:2 C6:2 F6:4 | E6:4 B5:4 G#5:4 E5:4",
      isCounterAlways: true,
      bass: "roll16", harmony: "stabs", harmony2: "strings", wavePad: false,
      voices: { cyber: { lead: "cyChase", counter: "cyBell", stabs: "cyHorns" } },
      gain: 0.9, // (as loud as the other battles: offline renders)
      drums: ["chase", "chase", "chase", "darkFill"],
      roarChops: [[120, "radio"]]
    }
  },

  // - - - places - - -
  peninsulaMap: {
    name: "Peninsula map", group: "Places",
    synthwave: { flavor: "Outrun, staccato (playtest 42)", bpm: 108, bass: "roll16", harmony: "arp16", wavePad: false, pulseLead: true, drums: ["outrun", "outrun", "outrun", "outrunFill"], voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "A travel theme with a radar-blip feel. Walking the radar map between areas.",
    bpm: 100,
    chords: "C | D | G | Em | C | D | G | G",
    bass: "rootFifth", harmony: "arp8", drums: ["tick"],
    melody: "E5:4 G5:4 C6:6 B5:2 | A5:4 F#5:4 D5:8 | G5:4 B5:4 D6:4 B5:4 | G5:12 .:4 | E5:4 G5:4 C6:4 E6:4 | D6:6 C6:2 A5:8 | B5:4 G5:4 D5:4 G5:4 | G5:12 .:4",
    voices: { chip: { lead: "pulse50" } }
  },
  // (Jamie, playtest 46) the radar calls with no Kaiju coming: the map's happy tune, faster, electronic, for dancing
  radar: {
    name: "Radar (the map's, for dancing)", group: "Places",
    synthwave: { flavor: "Outrun, a dance take: four on the floor, rolling bass, sixteenth arps, a staccato lead", bpm: 128, bass: "roll16", harmony: "arp16", harmony2: "stabs", wavePad: false, pulseLead: true, drums: ["rave", "rave", "rave", "raveFill"], voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "The Peninsula map's tune made fast, electronic and edgy, to dance to: the radar calls when there's no alarm.",
    gain: 0.5, // (measured twice as loud as the others: offline renders, playtest 46)
    bpm: 128,
    chords: "C | D | G | Em | C | D | G | G",
    bass: "octave8", harmony: "arp16", drums: ["rave", "rave", "rave", "raveFill"],
    melody: "E5:4 G5:4 C6:6 B5:2 | A5:4 F#5:4 D5:8 | G5:4 B5:4 D6:4 B5:4 | G5:12 .:4 | E5:4 G5:4 C6:4 E6:4 | D6:6 C6:2 A5:8 | B5:4 G5:4 D5:4 G5:4 | G5:12 .:4",
    voices: { chip: { lead: "pulse25" }, synth: { lead: "saw" } }
  },
  lab: {
    name: "The Lab", group: "Places",
    synthwave: { flavor: "Outrun, whimsical (Jamie, playtest 42): a gnomes' workshop with no moral limits, bright and bouncing, mallets hopping over a sly minor turn", bpm: 122, bass: "bounce", harmony: "arp16", harmony2: "stabs", wavePad: false, drums: ["workshop", "workshop", "workshop", "workshopFill"], melody: "A4:1 .:1 C5:1 .:1 E5:1 .:1 A5:1 .:1 G#5:1 .:1 A5:1 .:1 E5:2 C5:2 | D5:1 .:1 F5:1 .:1 A5:1 .:1 Bb5:1 .:1 A5:1 .:1 F5:1 .:1 D5:4 | C5:1 .:1 E5:1 .:1 A5:1 .:1 C6:1 .:1 B5:1 .:1 A5:1 .:1 E5:2 F5:2 | G#5:2 .:2 E5:1 .:1 B4:1 .:1 G#4:2 .:2 F5:1 E5:1 D#5:1 E5:1 | A5:1 .:1 E5:1 .:1 A5:1 .:1 C6:1 .:1 E6:2 D6:1 C6:1 B5:2 A5:2 | Bb5:1 .:1 F5:1 .:1 D5:1 .:1 F5:1 .:1 A5:2 G5:1 F5:1 E5:2 F5:2 | D5:1 .:1 F5:1 .:1 A5:1 .:1 D6:1 .:1 C#6:1 .:1 D6:1 .:1 F6:2 E6:2 | D#6:1 E6:1 .:2 B5:1 .:1 G#5:1 .:1 E5:2 .:2 F5:1 .:1 E5:2", voices: { synthwave: { lead: "waveMallet" } } },
    context: "Cold, humming and uneasy. The Lab walk, the vat and the class battle preview.",
    bpm: 90,
    chords: "Am | Bbmaj7 | Am | E | Am | Bbmaj7 | Dm | E",
    bass: "long", harmony: "arp8", drums: ["sparse"],
    melody: ".:4 E5:4 F5:4 E5:4 | D5:8 .:8 | .:4 C5:4 B4:4 A4:4 | G#4:12 .:4 | .:4 E5:4 F5:4 A5:4 | G5:8 F5:8 | F5:4 E5:4 D5:4 F5:4 | E5:12 .:4",
    voices: { chip: { lead: "pulse12" }, synth: { lead: "softLead", harmony: "pad" } }
  },
  sewers: {
    name: "The Sewers", group: "Places",
    synthwave: { flavor: "Dreamwave", voices: { synthwave: { lead: "waveSoftLead" } } },
    context: "Dark, dripping and low; it swells as you near the glowing door, and at the whiteout climb ('Tense'). Both Sewers levels.",
    bpm: 70,
    chords: "Cm | Cm | Db | Cm | Cm | Ab | Db | G",
    bass: "long", harmony: "pad", drums: ["drip"],
    intense: { harmony: "arp16", drums: ["heartbeat"] },
    melody: "C5:8 .:4 Eb5:4 | D5:4 C5:4 G4:8 | Ab4:8 F4:8 | G4:12 .:4 | C5:8 .:4 G5:4 | F5:4 Eb5:4 C5:8 | Db5:8 F5:8 | D5:8 B4:8",
    voices: { chip: { lead: "triangleLead" }, synth: { lead: "softLead" } }
  },

  // - - - screens - - -
  title: {
    name: "Start screen (title)", group: "Screens",
    synthwave: { flavor: "Outrun, epic, with sixteenth arps under it (playtest 42)", bass: "roll16", harmony2: "arp16", voices: { synthwave: { counter: "waveBrass" } } },
    context: "The game's title theme, redone to be dramatic as the logo is (Jamie, 2026-11-27): slower, huge held chords, a heroic tune with wide leaps over a low brass line, timpani-like toms rolling into crashes. The monitor's PLAY screen and the multiplayer setup; the landing too, once the page has been clicked.",
    bpm: 92,
    chords: "Dm | Bb | Gm | A | Dm | F | Bb | A7",
    bass: "rootFifth", harmony: "pad", drums: ["epic", "epic", "epic", "epicRoll", "epicCrash", "epic", "epic", "epicRoll"],
    isCounterAlways: true,
    counter: "D4:12 F4:4 | D4:8 Bb3:8 | G3:12 Bb3:4 | A3:8 C#4:8 | D4:12 F4:4 | C4:8 A3:8 | Bb3:8 D4:8 | A3:8 E3:8",
    melody: "D5:6 A4:2 D5:4 F5:4 | Bb5:8 A5:4 F5:4 | G5:6 F5:2 E5:4 D5:4 | C#5:12 A4:4 | D5:6 A4:2 D5:4 F5:4 | A5:8 C6:4 A5:4 | Bb5:6 A5:2 G5:4 Bb5:4 | A5:12 E5:2 C#5:2",
    voices: { chip: { lead: "pulse25", counter: "pulse50", harmony: "pulse12" }, synth: { lead: "saw", counter: "pluckLow" } },
    /*
      noir (Jamie, playtest 46: "bum bum bummm", a pause, "bum bum bummm", a Kaiju's roar; moody as Blade Runner, ominous
      and dramatic as Bloodlust's approach to Carmilla's castle): the motif in low brass over booms, twice, the roar in
      the hall; then a lament over dark strings and a slow heartbeat; the motif again, falling, and the roar again.
      Its own genre: the title plays in it unless another style is picked at /music.
    */
    // (cyber, playtest 47: the new take with energy, to hear in the game; noir's still there at /music, to pick under "Use")
    defaultStyle: "cyber",
    noir: {
      flavor: "Noir: a dark film score",
      bpm: 60,
      chords: "Dm | Dm | Dm | Dm | Dm | Bb | Gm | A | Dm | F | Bb | A | Dm | Dm | Bb | A",
      melody: "D3:1 .:1 D3:1 .:1 D3:10 .:2 | .:16 | D3:1 .:1 D3:1 .:1 D3:10 .:2 | .:16 | A4:8 ~Bb4:4 A4:4 | F4:12 .:4 | G4:6 A4:2 Bb4:4 D5:4 | C#5:12 .:4 | D5:8 ~E5:4 F5:4 | E5:6 D5:2 C5:8 | D5:4 Bb4:4 G4:4 Bb4:4 | A4:12 .:4 | D3:1 .:1 D3:1 .:1 F3:10 .:2 | .:16 | D3:1 .:1 D3:1 .:1 A2:10 .:2 | .:16",
      counter: ".:16 | .:16 | .:16 | .:16 | D3:16 | Bb2:16 | G2:16 | A2:16 | D3:16 | F3:16 | Bb2:16 | A2:16 | .:16 | .:16 | .:16 | .:16",
      isCounterAlways: true,
      bass: "long", harmony: "pad", harmony2: "strings",
      drums: ["bum", "noirRest", "bum", "bumRoar", "noirPulse", "noirPulse", "noirPulse", "noirBuild", "noirPulse", "noirPulse", "noirPulse", "noirBuild", "bum", "noirRest", "bum", "bumRoar"],
      roarSteps: [48, 240]
    },
    /*
      cyber (Jamie, playtest 47: the noir one is loved, but brooding and sad; one with energy, happier, after Akira's
      motorcycle scene and Ghost in the Shell (1995)'s end credits, "One Minute Warning"; the Kaiju's roar in it,
      clearly electronic in parts): 132 bpm in D major with a lift through Bb and C. Four bars of metal bells, a kick and
      the roar (raw, then chopped up and crushed into the electronic); then the title's leap (D A D, now F#) as a bright
      lead over a rolling acid bass and a breakbeat; the roar again, all electronic, at the lift. Shown at /music as
      "Cyber" for the title only.
    */
    cyber: {
      flavor: "Cyber: a driving breakbeat, gamelan bells, a treated lead an octave down, roar clips like tape samples (Akira, Ghost in the Shell's end credits)",
      bpm: 132,
      chords: "D | D | Bb | C | D | A | Bm | G | D | A | Bb | C | G | A | Bb:8 C:8 | D",
      melody: ".:16 | .:16 | .:16 | .:12 A4:2 C#5:2 | D5:3 A4:1 D5:2 F#5:4 E5:2 D5:2 A4:2 | E5:6 C#5:2 A4:4 E5:4 | F#5:3 E5:1 D5:2 B4:4 D5:2 F#5:4 | G5:8 F#5:4 E5:4 | D5:3 A4:1 D5:2 F#5:4 A5:2 F#5:2 D5:2 | C#5:6 E5:2 A5:8 | Bb4:3 D5:1 F5:4 D5:2 Bb4:2 F5:4 | G5:6 E5:2 C5:4 E5:4 | B4:4 D5:4 G5:6 F#5:2 | E5:4 C#5:4 A5:8 | Bb5:6 A5:2 G5:4 E5:4 | D6:8 A5:4 F#5:4",
      counter: "",
      isCounterAlways: false,
      bass: "roll16", harmony: "arp16", harmony2: "stabs", wavePad: false,
      drums: ["cyIntro", "cyIntro", "cyIntro", "cyBuild", "cyBreak", "cyBreak2", "cyBreak", "cyBreakFill", "cyBreak", "cyBreak2", "cyBreak", "cyBreakFill", "cyLift", "cyBreak2", "cyBreak", "cyCrashFill"],
      roarSteps: [0, 192],
      // (Jamie, 2026-12-03: roar clips dropped in as 90s records did tape clips, rough and loose, never sped up:
      // [step, kind], kinds in music.js playRoarChop; a slowed one under the break, the reverse into the big roar)
      roarChops: [[40, "radio"], [100, "clip"], [128, "slowed"], [166, "doubled"], [176, "reverse"], [222, "radio"], [244, "clip"]],
      // (the tune an octave down on cyTape, the treated lead: the bright one was too "squee". Jamie, 2026-12-03)
      leadOctave: -1
    }
  },
  menu: {
    name: "Avatar select and picker", group: "Screens",
    synthwave: { flavor: "Outrun, staccato (playtest 42)", harmony: "arp16", wavePad: false, pulseLead: true, voices: { synthwave: { lead: "wavePluckLead" } } },
    context: "The title theme's calm take, to think over: the avatar select and the power picker.",
    bpm: 96,
    chords: "Dm | Bb | C | A | Dm | Bb | Gm | A",
    bass: "long", harmony: "arp8", drums: ["sparse"],
    melody: "D5:4 A4:2 D5:2 F5:4 E5:2 D5:2 | D5:4 F5:4 Bb5:6 A5:2 | G5:4 E5:2 C5:2 G5:4 A5:2 G5:2 | E5:8 C#5:8 | D5:4 A4:2 D5:2 F5:4 A5:2 D6:2 | D6:4 C6:2 Bb5:2 F5:8 | G5:4 Bb5:4 D6:4 C6:2 Bb5:2 | A5:4 E5:4 C#5:4 A4:4",
    voices: { chip: { lead: "pulse12" }, synth: { lead: "softLead" } }
  },
  credits: {
    name: "Credits", group: "Screens",
    synthwave: { flavor: "Each its own" },
    context: "A medley: the teammate, the Agent, Punk Guy, Ghost Girl, the Mermaid, and the title, each once through.",
    bpm: 108,
    medley: ["teammate", "agent", "punk", "ghostGirl", "mermaid", "title"],
    /*
      cyber (Jamie, 2026-12-03: the credits are the upbeat climax to the journey: the new cyber title made dancier,
      crazier, with horns and trumpets and a Spanish guitar solo): one tune, not the medley. 128 bpm, 32 bars: the
      title's opening (bells, the roar); four on the floor, a horn section's stabs on the offbeats and a disco octave
      bass; the flamenco run (Dm C Bb A) on the breakbeat; the lift and the electronic roar; the title's Bb C turn to
      close. No lead: the trumpet's tune and the guitar's solo were taken out (Jamie, 2026-12-03). Its own take for
      the credits only; the medley is still at /music.
    */
    defaultStyle: "cyber",
    cyber: {
      flavor: "Cyber, the climax: the title's bells, horn stabs, four on the floor, the breakbeat, the roars",
      medley: null,
      bpm: 128,
      chords: "D | D | Bb | C | D | A | Bm | G | D | A | Bb | C | Dm | C | Bb | A | Dm | C | Bb | A | D | A | Bm | G | Bb | C | D | D | Bb | C | A | A",
      // (Jamie, 2026-12-03: the trumpet and the guitar taken out; "the track sounds fine without them")
      bass: "octave8", harmony: "arp16", harmony2: "stabs", wavePad: false,
      voices: { cyber: { stabs: "cyHorns" } },
      drums: ["cyIntro", "cyIntro", "cyIntro", "cyBuild", "rave", "rave", "rave", "raveFill", "rave", "rave", "rave", "cyBreakFill", "cyBreak", "cyBreak2", "cyBreak", "cyBreak2", "cyBreak", "cyBreak2", "cyBreak", "cyBuild", "cyLift", "rave", "rave", "raveFill", "cyLift", "rave", "rave", "raveFill", "cyBreak", "cyBreak2", "cyBuild", "cyCrashFill"],
      roarSteps: [0, 320],
      roarChops: [[36, "radio"], [184, "scratch", "....fbfbc.c.FB.."], [300, "scratch", "fbfbc.c."], [376, "clip"], [440, "doubled"], [496, "scratch", "fbfbfbfbF.B.c.c."]]
    }
  }
};

/*
  The Aquarium battle's takes, side by side (Jamie, 2026-12-04: "share all of these attempts under aquarium option in
  music so i can listen to all of them? I think we're getting farther away from the target"): each as it was when built,
  its cyber take only, for /music; the game plays aquariumBattle's.
*/
const aquariumTake = (name, context, take) => ({
  name, context, group: "Aquarium battle: the takes", synthwave: { flavor: "none, cyber only" }, onlyStyles: ["cyber"], defaultStyle: "cyber",
  ...take, cyber: take
});
Object.assign(THEMES, {
  aquariumTake1: aquariumTake('1. The saloon showdown (128 bpm, swung)', "The first take from the Mermaid: her honky-tonk piano, walking upright bass, swung rim-click beat, Eno's pad; the flood: breakbeat, gated pulse, lap steel.", {
    flavor: "Cyber: the Mermaid's saloon tune as a showdown; the flood brings the breakbeat, a gated pulse and the lap steel",
    bpm: 128, swing: 0.12,
    chords: "Dm7 | Gm7 | Dm7 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
    melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
    counter: "F4:16 | D4:16 | F4:16 | D4:16 | A4:16 | G4:16 | E4:16 | F4:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
    isCounterAlways: false, leadOctave: 0, pulseLead: false,
    bass: "walk", bassOctave: -1, harmony: "stride", harmony2: "pad", wavePad: false,
    intense: { harmony: "tremolo", drums: ["aqFloodCrash", "aqFlood", "aqFlood", "aqFloodFill"] },
    voices: { cyber: { lead: "cySaloon", counter: "cyTapeUp", stride: "cySaloonLow", pad: "wavePad", bass: "cyUpright" } },
    drums: ["aqCalm", "aqCalm", "aqCalm", "aqCalmFill"],
    roarChops: [[248, "radio"]]
    }),
  aquariumTake2: aquariumTake('2. Faster and lurching (172 bpm, staccato)', '"Much faster", "jaunted and stilted… a bike with two differently size tires": the piano\'s notes struck in eighths, all cut short, the two-tire wobble.', {
    flavor: "Cyber: the Mermaid's saloon tune as a lurching showdown, staccato; the flood brings the breakbeat, a gated pulse and the lap steel",
    // (Jamie, 2026-12-04: "much faster", "more jaunted and stilted / staccato… like a bike with two differently size
    // tires": 172 bpm, the long notes struck in eighths, all cut short, and a wobble of two bumps, 3 and 5 sixteenths)
    bpm: 172, swing: 0, staccato: 0.45,
    wobble: { periods: [3, 5], timing: 0.28, level: 0.35 },
    chords: "Dm7 | Gm7 | Dm7 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
    melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
    counter: "F4:16 | D4:16 | F4:16 | D4:16 | A4:16 | G4:16 | E4:16 | F4:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
    isCounterAlways: false, leadOctave: 0, pulseLead: true,
    bass: "walk", bassOctave: -1, harmony: "stride", harmony2: "pad", wavePad: false,
    intense: { harmony: "tremolo", drums: ["aqFloodCrash", "aqFlood", "aqFlood", "aqFloodFill"] },
    voices: { cyber: { lead: "cySaloon", counter: "cyTapeUp", stride: "cySaloonLow", pad: "wavePad", bass: "cyUpright" } },
    drums: ["aqCalm", "aqCalm", "aqCalm", "aqCalmFill"],
    roarChops: [[248, "radio"]]
    }),
  aquariumTake3: aquariumTake('3. Dueling jazz pianos', '"Too 8-bit… more jazzy? dueling pianos?": two pianos left and right trading the tune with runs, jazz chords and kit, piano stabs in the flood.', {
    flavor: "Cyber: dueling jazz pianos trading the Mermaid's tune, lurching and staccato; the flood brings piano stabs, the snare and the lap steel",
    // (Jamie, 2026-12-04: "much faster", "more jaunted and stilted / staccato… like a bike with two differently size
    // tires": 172 bpm, all cut short, and a wobble of two bumps, 3 and 5 sixteenths. Then "a bit too 8-bit… more
    // jazzy? and like dueling pianos?": the eighth-note restrikes gone, two fuller pianos left and right trading the
    // tune, jazz chords (ninths), piano stabs in the flood for the gated pulse, a jazz kit, a little swing)
    bpm: 172, swing: 0.08, staccato: 0.5,
    wobble: { periods: [3, 5], timing: 0.28, level: 0.35 },
    chords: "Dm9 | Gm7 | Dm9 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm9 | Bbmaj7 | C9 | Am7 | Dm9 | Gm9 | C9 | Fmaj7 | A7",
    // (the duel: the tune traded between them two bars at a time, each answering the other with runs; together, in
    // octaves, for the last four)
    melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | F4:1 A4:1 C5:1 E5:1 .:12 | .:8 D6:1 C6:1 A5:1 F5:1 D5:2 .:2 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | .:16 | .:4 A5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 D5:1 E5:1 F5:2 A5:2 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | F#5:1 F5:1 .:14 | .:4 C6:1 A5:1 F5:1 D5:1 C6:1 A5:1 F5:1 D5:1 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
    counter2: ".:16 | .:8 F4:1 A4:1 C5:1 E5:1 D5:2 .:2 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | .:16 | .:16 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | .:8 Bb4:1 D5:1 F5:1 A5:1 .:4 | .:8 G4:1 Bb4:1 C5:1 E5:1 G5:1 Bb5:1 .:2 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb4:4 A4:2 G4:2 F4:4 D4:4 | E4:6 G4:2 Bb4:8 | A4:6 G4:2 F4:4 E4:4 | C#4:4 E4:4 A3:8",
    counter: "F4:16 | D4:16 | F4:16 | D4:16 | A4:16 | G4:16 | E4:16 | F4:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
    isCounterAlways: false, leadOctave: 0, pulseLead: false,
    bass: "walk", bassOctave: -1, harmony: "stride", harmony2: "pad", wavePad: false,
    intense: { harmony: "clav", drums: ["jzFloodCrash", "jzFlood", "jzFlood", "jzFill"] },
    voices: { cyber: { lead: "cyGrandL", counter2: "cyGrandR", counter: "cyTapeUp", stride: "cyGrandComp", clav: "cyGrandStab", pad: "wavePad", bass: "cyUpright" } },
    gain: 0.9, // (as loud as the other battles, calm and flooded: offline renders)
    drums: ["jzCalm", "jzCalm2", "jzCalm", "jzFill"],
    roarChops: [[248, "radio"]]
    }),
  aquariumTake4: aquariumTake("4. The drunk spider's march (now in the game)", "From Jamie's reference: a real piano's sound, the crooked left hand, a dry snare with flams, grace notes; piano and snare only.", {
    flavor: "Cyber: a drunk spider's march: the Mermaid's tune on a real piano, a crooked left hand, a dry snare with flams",
    bpm: 146, swing: 0, staccato: 0.5,
    wobble: { periods: [3, 5], timing: 0.15, level: 0.25 },
    graceNotes: { harmonySteps: [8] },
    chords: "Dm7 | Gm7 | Dm7 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
    melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
    leadOctave: 0, pulseLead: false,
    bass: null, harmony: "march", harmony2: null, wavePad: false,
    intense: { harmony: "march2", drums: ["spFlood", "spFlood", "spFlood", "spFloodFill"] },
    voices: { cyber: { lead: "cyPiano", march: "cyPianoLow", march2: "cyPianoLow" } },
    gain: 1.3, // (sparse, so up 2.3 dB: calm about -21, the flood about -19.6, near the other battles; offline renders)
    drums: ["spCalm", "spCalm", "spCalm", "spCalm2"],
    roarChops: [[248, "radio"]]
    }),
  /*
    (Jamie, 2026-12-04: "take the original… saloon showdown and make it more 'honky tonky'… more loose and wilder? the
    reference that I shared… I really like the staccato feel of it… call it saloon showdown 2"; and on all the takes:
    "they all share the same 'artificial' feel or 8-bit feel due to how fast the notes are playing") take 1 at its own
    128 bpm, not faster: a honky-tonk upright (the real piano's note, a third string out of tune), the left hand's
    oom-pah (the bass on one and three, the chord on two and four), the right hand in octaves from the lift, notes cut
    short, every note a little early or late and louder or softer ('loose': chords rolled, sloppy), grace notes on the
    beats, the dry snare with flams; no pad; the flood: piano stabs, the rowdier kit, the lap steel. Then (Jamie: the takes
    "have a higher pitch… than the original"; measured: 6 dB more above 2 kHz than take 1) darkened: the octaves below
    the tune, the piano's top rolled off, a darker snare ('d').
  */
  aquariumTake5: aquariumTake("5. Saloon showdown 2 (honky-tonk, loose, staccato)", "Take 1 made honky-tonk, looser and wilder, with the reference's staccato: a jangly out-of-tune upright, oom-pah left hand, octaves from the lift, rolled sloppy chords, grace notes, a dry snare with flams. 128 bpm, as take 1.", {
    flavor: "Cyber: the saloon showdown, honky-tonk: a jangly upright, oom-pah, octaves, loose and wild, staccato, a dry snare",
    bpm: 128, swing: 0.12, staccato: 0.5,
    loose: { timing: 0.35, level: 0.3 },
    graceNotes: { harmonySteps: [] },
    chords: "Dm7 | Gm7 | Dm7 | Gm7 | Fmaj7 | Em7b5 | A7 | Dm7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | A7",
    melody: "D5:4 A4:2 C5:2 D5:4 F5:4 | E5:2 D5:2 Bb4:4 D5:8 | .:4 A4:2 C5:2 D5:4 A5:4 | G5:2 F5:2 E5:2 D5:2 Bb4:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | G5:6 F5:2 E5:4 Bb4:4 | C#5:4 E5:4 G5:4 Bb5:2 A5:2 | D5:12 .:4 | F5:4 A5:4 D6:6 C6:2 | Bb5:4 G5:4 E5:8 | .:2 E5:2 G5:2 A5:2 C6:4 A5:4 | F5:12 .:4 | Bb5:4 A5:2 G5:2 F5:4 D5:4 | E5:6 G5:2 Bb5:8 | A5:6 G5:2 F5:4 E5:4 | C#5:4 E5:4 A4:8",
    // (octaves from the lift, bar 9: wilder; below the tune, not above: the high ones sounded computer-made. Jamie)
    counter2: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | F4:4 A4:4 D5:6 C5:2 | Bb4:4 G4:4 E4:8 | .:2 E4:2 G4:2 A4:2 C5:4 A4:4 | F4:12 .:4 | Bb4:4 A4:2 G4:2 F4:4 D4:4 | E4:6 G4:2 Bb4:8 | A4:6 G4:2 F4:4 E4:4 | C#4:4 E4:4 A3:8",
    counter: "F4:16 | D4:16 | F4:16 | D4:16 | A4:16 | G4:16 | E4:16 | F4:16 | D4:16 | E4:16 | C4:16 | A3:16 | D4:16 | E4:8 G4:8 | A4:16 | G4:8 E4:8",
    isCounterAlways: false, leadOctave: 0, pulseLead: false,
    bass: "oompah", bassOctave: -1, harmony: "stride", harmony2: null, wavePad: false,
    intense: { harmony: "clav", drums: ["hkFloodCrash", "hkFlood", "hkFlood", "hkFill"] },
    voices: { cyber: { lead: "cyHonky", counter2: "cyHonky", counter: "cyTapeUp", stride: "cyHonkyLow", clav: "cyHonkyLow", bass: "cyHonkyLow" } },
    drums: ["hkCalm", "hkCalm2", "hkCalm", "hkFill"],
    roarChops: [[248, "radio"]]
  }),
});

/*
  The recruit choice's last word (Jamie, mobile playtest 3, M48), after the Hackers intro (Jamie's recording): each
  plays once the choice is made, under RECRUITED or TERMINATED and the unlock cards (about 11 s: 8 bars at 128 bpm is
  15 s). In E, the recording's key, at its tempo (about 129 bpm); the game's cyber sound (the tape lead, the bells, the
  roar on tape).
  - Terminated: harsh, sad, gnarly (the recording's start to 15 s, the riff and the reverb at 11 s, "woah, harsh"): a
    low drone, the tape lead falling slowly through E Phrygian (the F rubbing on the E), a heavy half-time kick; a
    reversed roar swells into bar 7 (11.25 s), where a growling riff (a tritone in it) and a crash land; then it rings out.
  - Recruited: togetherness, 90s rave, rising, light pouring down, god rays, nirvana (the recording from 20 s: the piano,
    an angelic woman's voice): the bells shimmering, a woman's voice singing "aah" up through the chords (E C#m A B,
    E G#m A B), a rave piano from bar 3, the build, then four on the floor and the octave bass from bar 5.
*/
const screenTheme = (name, context, take) => ({
  name, context, group: "Screens", synthwave: { flavor: "none, cyber only" }, onlyStyles: ["cyber"], defaultStyle: "cyber",
  ...take, cyber: take
});
Object.assign(THEMES, {
  terminated: screenTheme("Terminated", "The recruit choice: Terminate. Harsh, sad, gnarly; the riff lands at 11 s. After the Hackers intro's opening.", {
    flavor: "Cyber: a drone, the tape lead falling through E Phrygian, half-time doom; a reversed roar into a growling riff at 11 s",
    bpm: 128, swing: 0,
    chords: "Em | F | Em | Bb5 | C | F | E5 | E5",
    melody: ".:4 B4:4 G4:4 E4:4 | F4:10 E4:2 .:4 | .:4 B4:4 C5:4 B4:4 | Bb4:12 .:4 | G4:4 C5:4 B4:4 G4:4 | A4:6 G4:2 F4:8 | .:16 | E4:12 .:4",
    counter2: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | E3:2 F3:2 E3:2 Bb3:2 E3:2 F3:2 E3:2 B2:2 | E3:6 .:10",
    leadOctave: 0, pulseLead: false,
    bass: "long", harmony: "pad", harmony2: null, wavePad: false,
    voices: { cyber: { counter2: "cyGrowl", bass: "cySub" } },
    drums: ["tmDoom", "tmDoom", "tmDoom", "tmDoom", "tmDoom", "tmSwell", "tmRiff", "tmTail"],
    roarChops: [[80, "reverse"], [96, "clip"], [112, "slowed"]]
  }),
  recruited: screenTheme("Recruited", "The recruit choice: Recruit. Togetherness, a 90s rave rising into the light. After the Hackers intro, from 20 s.", {
    flavor: "Cyber: shimmering bells, a woman's voice rising, a rave piano, the build, then four on the floor",
    bpm: 128, swing: 0,
    chords: "E | C#m | A | B | E | G#m | A | Bsus4:8 B:8",
    melody: ".:4 B4:12 | G#4:8 E5:8 | C#5:8 E5:4 F#5:4 | D#5:16 | E5:4 G#5:8 B5:4 | B5:8 G#5:4 D#5:4 | E5:4 F#5:4 A5:8 | F#5:8 D#5:8",
    leadOctave: 0, pulseLead: false,
    bass: "octave8", harmony: "arp16", harmony2: "ravePiano", wavePad: false,
    partBars: { bass: [5, 8], "harmony:ravePiano": [3, 8] },
    voices: { cyber: { lead: "cyVoice", ravePiano: "cyPianoLow" } },
    gain: 0.7, // (as loud as the battles and the credits: offline renders)
    drums: ["rvIntro", "rvIntro", "rvPiano", "rvBuild", "cyLift", "rave", "rave", "raveFill"],
    roarChops: [[64, "slowed"]]
  }),
  /*
    Second takes (Jamie, mobile playtest 4, M55: both "too video game inspired"), for /music, to compare; the game plays
    the first until one is picked.
    - Terminated 2: an 80s/90s guitar solo, downbeat: an overdriven lead bending and wailing over power chords rung out
      in half time, "gnarly bad", rough: E minor's Em C D B, a high bend held and shaking at bar 5, a run down the neck
      at bar 7, and it sinks home onto a low E.
    - Recruited 2: trance: gated supersaw chords and a plucked arpeggio in the breakdown, a woman's "aah" over them, a
      snare build and roll, then the drop: four on the floor, the offbeat bass and the supersaw anthem (C#m A E B).
  */
  terminatedTake2: screenTheme("Terminated 2 (80s/90s guitar solo)", "A second take: a downbeat guitar solo, overdriven, bending and wailing over power chords in half time; gnarly bad. 128 bpm, as take 1.", {
    flavor: "Cyber: an overdriven lead guitar's solo, bends and a wail, over power chords in half time",
    bpm: 128, swing: 0,
    chords: "E5 | C5 | D5 | B5 | E5 | C5 | A5 | B5:8 E5:8",
    melody: "A5:2 ~B5:10 A5:2 G5:2 | E5:4 G5:2 E5:2 D5:2 B4:2 ~D5:4 | A4:2 B4:2 D5:2 E5:2 F#5:4 ~G5:2 F#5:2 | D#5:8 ~E5:2 D#5:6 | B5:2 ~D6:12 B5:2 | G5:2 E5:2 D5:2 B4:2 A5:2 G5:2 E5:2 D5:2 | E5:1 G5:1 A5:1 B5:1 D6:1 E6:1 D6:1 B5:1 A5:1 G5:1 E5:1 D5:1 B4:1 A4:1 G4:1 E4:1 | ~F#4:4 G4:2 ~F#4:2 E4:8",
    leadOctave: 0, pulseLead: false,
    bass: "root8", harmony: "power", harmony2: null, wavePad: false,
    voices: { cyber: { lead: "cyShred", power: "cyRhythm", bass: "cySub" } },
    gain: 0.89, // (as loud as take 1: offline renders)
    drums: ["tgHalf", "tgHalf", "tgHalf", "tgHalf", "tgHalf", "tgHalf", "tgFill", "tgEnd"]
  }),
  recruitedTake2: screenTheme("Recruited 2 (trance)", "A second take: trance. Gated supersaws, a plucked arpeggio and a woman's voice in the breakdown, the build and roll, then the drop: four on the floor, the offbeat bass, the anthem. 138 bpm.", {
    flavor: "Cyber: trance: gated supersaws and an arpeggio, the build, then the drop and the supersaw anthem",
    bpm: 138, swing: 0,
    chords: "C#m | A | E | B | C#m | A | E | B",
    melody: ".:16 | .:16 | .:16 | .:16 | G#5:3 G#5:3 E5:2 G#5:4 B5:4 | A5:3 A5:3 G#5:2 E5:4 C#5:4 | B4:3 E5:3 G#5:2 B5:4 E6:4 | D#6:6 C#6:2 B5:8",
    counter2: "G#4:16 | E4:16 | E4:16 | D#4:16 | .:16 | .:16 | .:16 | .:16",
    leadOctave: 0, pulseLead: false,
    bass: "offbeat", harmony: "tremolo", harmony2: "arp16", wavePad: false,
    partBars: { bass: [5, 8], lead: [5, 8] },
    voices: { cyber: { lead: "cyTranceLead", counter2: "cyVoice", tremolo: "cySupersaw", arp16: "cyTrancePluck", bass: "cyBass" } },
    drums: ["trBreak", "trBreak", "trBuild", "trRoll", "trDrop1", "trDrop", "trDrop", "trDropFill"]
  })
});

/*
  The screens' 11-second takes (Jamie, 2026-12-06): five more of each, for /music. The screen is up about 11.3 s from
  the choice (RECRUITED or TERMINATED for 5 s, then the unlock cards for 6.3 s), so each plays once through, not looped
  ('isOnce'), in about 11 s, the whole arc inside it: an intro, the rising action, the climax (landing about when the
  cards come in), the denouement. The Hackers intro the guide for the style (90s: breakbeats, acid, hoovers, rave
  piano, an angelic voice), in E, as takes 1 and 2.
  - Terminated: harsh, downbeat, rough, industrial, dog-eat-dog. E Phrygian (the F rubbing on the E), the tritone (Bb).
  - Recruited: light, happy, coming together, circuits. E major; parts joining one by one, interlocking arps.
  Tempo and bars set the length: 6 bars at 130 bpm, 7 at 152, 8 at 174, 5 at 108, 6 at 132, 6 at 128 (all 10.9-11.25 s).
*/
const shortTake = (name, context, take) => screenTheme(name, context, { isOnce: true, isCounterAlways: true, leadOctave: 0, pulseLead: false, wavePad: false, swing: 0, ...take });
Object.assign(THEMES, {
  terminatedTake3: shortTake("Terminated 3 (industrial machine, 11 s)", "Plays once, 11 s. Intro: metal clangs, steam, a cold hum, a roar swelling backwards. Rising: a distorted kick, an acid line squelching, a riser. Climax: hoover chords, Em to F, then the tritone, a roar on the radio. Denouement: the machine powers down, the hoover diving two octaves.", {
    flavor: "Cyber: an industrial machine; clangs and steam, a distorted kick and acid, hoovers, then it powers down",
    bpm: 130,
    chords: "E5 | E5 | E5 | Em:8 F:8 | Em:8 Bb5:8 | E5",
    melody: ".:16 | .:16 | .:16 | E5:3 E5:3 F5:2 E5:8 | G5:3 F5:3 E5:2 Bb4:8 | B4:2 ~E2:14",
    counter: ".:16 | E2:1 .:1 E2:1 E3:1 .:1 E2:1 G2:1 .:1 E2:1 F2:1 .:1 E3:1 E2:1 .:1 Bb2:1 E2:1 | E2:1 E2:1 E3:1 E2:1 .:1 E2:1 G2:1 E2:1 F2:1 .:1 E3:1 F2:1 E2:1 Bb2:1 E3:1 G2:1 | E2:1 E2:1 E3:1 E2:1 G2:1 E2:1 E3:1 E2:1 F2:1 F2:1 F3:1 F2:1 A2:1 F2:1 F3:1 F2:1 | E2:1 E2:1 E3:1 E2:1 G2:1 E2:1 E3:1 E2:1 Bb1:1 Bb1:1 Bb2:1 Bb1:1 E2:1 Bb1:1 Bb2:1 A2:1 | E2:4 .:12",
    bass: "long", harmony: "pad", harmony2: "hoover",
    partBars: { "harmony:hoover": [4, 5] },
    voices: { cyber: { lead: "cyHoover", counter: "cyAcid", pad: "cyMetalPad", hoover: "cyHoover", bass: "cySub" } },
    gain: 1.1, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["tiIntro", "tiRise1", "tiRise2", "tiClimax", "tiClimax2", "tiEnd"],
    roarChops: [[0, "reverse"], [52, "radio"]]
  }),
  terminatedTake4: shortTake("Terminated 4 (big beat, guitar riff, 11 s)", "Plays once, 11 s. Intro: a breakbeat's hats and ghost notes, a clang, a riser. Rising: a crushed guitar riff with the tritone, the break kicking in. Climax: the riff over a full break, hoover stabs, a roar. Denouement: one last hit and the power chord left ringing.", {
    flavor: "Cyber: 90s big beat; a crushed guitar riff with the tritone over a breakbeat, hoover stabs, a roar",
    bpm: 152,
    chords: "E5 | E5 | E5 | E5 | C5 | Bb5:8 B5:8 | E5",
    melody: ".:16 | .:16 | .:16 | B4:8 ~C5:8 | G4:8 ~E4:8 | Bb4:8 B4:8 | .:16",
    counter: "E3:1 .:3 E3:1 .:3 E3:1 .:3 E3:1 .:3 | E3:2 E3:1 .:1 G3:2 E3:1 .:1 .:8 | E3:2 E3:1 .:1 G3:2 E3:1 .:1 D4:2 C4:1 B3:1 Bb3:2 G3:2 | E3:2 E3:1 .:1 G3:2 E3:1 .:1 A3:2 Bb3:2 A3:1 G3:1 E3:2 | C3:2 C3:1 .:1 E3:2 C3:1 .:1 G3:2 F#3:1 E3:1 D3:2 C3:2 | Bb2:2 Bb2:1 .:1 D3:2 Bb2:1 .:1 B2:2 B2:1 .:1 D#3:2 F#3:2 | .:16",
    bass: "long", harmony: "hoover", harmony2: "ring",
    partBars: { "harmony:hoover": [4, 6], "harmony:ring": [7, 7], bass: [2, 7] },
    voices: { cyber: { lead: "cyHoover", counter: "cyGrind", hoover: "cyHoover", ring: "cyGrind", bass: "cySub" } },
    gain: 0.94, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["bbIntro", "bbBreak", "bbBreak2", "bbClimax", "bbClimax2", "bbFill", "bbEnd"],
    roarChops: [[48, "clip"], [80, "radio"]]
  }),
  terminatedTake5: shortTake("Terminated 5 (drum and bass, reese, 11 s)", "Plays once, 11 s. Intro: a growling reese bass alone, a clang, hats. Rising: the break comes in, a snare build, a roar backwards. Climax: the full break, the reese and an acid lead fighting over Em, F, G, Bb, a crash and a roar. Denouement: the break drops to half time, the reese dives, a last clang.", {
    flavor: "Cyber: dark 90s drum and bass; a growling reese, a rolling break, an acid lead, the reese diving at the end",
    bpm: 174,
    chords: "Em | Em | Em | Em | Em:8 F:8 | G:8 Bb:8 | Em | Em",
    melody: ".:16 | .:16 | .:16 | .:16 | E5:4 .:2 E5:2 F5:4 E5:4 | G5:4 .:2 F5:2 Bb4:8 | .:16 | .:16",
    counter: "E2:4 .:12 | E2:4 .:4 E2:4 F2:4 | E2:8 G2:4 F2:4 | E2:8 Bb2:4 A2:4 | E2:6 E2:2 F2:8 | G2:6 F2:2 Bb2:4 A2:4 | E2:8 ~E1:8 | .:16",
    harmony: "pad", harmony2: "hoover",
    partBars: { "harmony:hoover": [5, 6] },
    voices: { cyber: { lead: "cyAcid", counter: "cyReese", pad: "cyMetalPad", hoover: "cyHoover" } },
    gain: 1.11, // (0.89, then 25% up: quiet on desktop. Jamie, 2026-12-06)
    drums: ["dnIntro", "dnIntro2", "dnBreak", "dnBuild", "dnDrop", "dnDrop2", "dnOut", "dnTail"],
    roarChops: [[48, "reverse"], [66, "radio"], [96, "slowed"]]
  }),
  terminatedTake6: shortTake("Terminated 6 (doom grind, 11 s)", "Plays once, 11 s. Intro: a roar slowed down under a hovering semitone, a clang, steam. Rising: crushed guitar chugs and a distorted kick, E then F, a riser. Climax: C then B rung out, a hoover wailing, a roar. Denouement: the last E rings and the hoover dives two octaves.", {
    flavor: "Cyber: slow industrial doom; crushed chugs, rung-out power chords, a wailing hoover diving at the end",
    bpm: 108,
    chords: "E5 | E5 | E5:8 F5:8 | C5:8 B5:8 | E5",
    melody: "B3:8 ~C4:8 | .:16 | .:16 | E5:6 ~F5:2 E5:4 ~B4:4 | ~E4:4 ~E2:12",
    harmony: "grind", harmony2: "ring",
    partBars: { "harmony:grind": [2, 4], "harmony:ring": [4, 5] },
    voices: { cyber: { lead: "cyHoover", grind: "cyGrind", ring: "cyGrind" } },
    gain: 1.39, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["dgIntro", "dgChug", "dgRise", "dgClimax", "dgEnd"],
    roarChops: [[0, "slowed"], [48, "clip"]]
  }),
  terminatedTake7: shortTake("Terminated 7 (EBM march, 11 s)", "Plays once, 11 s. Intro: a sequenced acid bass alone in sixteenths. Rising: a distorted kick and claps marching, a snare roll, a riser, the game's tape lead falling. Climax: hoovers, Em C D F, a crash, roars. Denouement: the sequencer stops, a low E growls on, a fall.", {
    flavor: "Cyber: 90s EBM; a sequenced acid bass, a marching distorted kick, the tape lead falling, hoovers and roars",
    bpm: 132,
    chords: "Em | Em | Em:8 F:8 | Em:8 C:8 | D:8 F:8 | Em",
    melody: ".:16 | .:16 | .:8 B4:4 C5:4 | B4:6 G4:2 E4:8 | D5:6 C5:2 A4:4 F4:4 | E4:16",
    counter2: ".:16 | .:16 | .:16 | .:16 | .:16 | E2:6 .:10",
    bass: "roll16", harmony: "pad", harmony2: "hoover",
    partBars: { bass: [1, 5], "harmony:hoover": [4, 5] },
    voices: { cyber: { lead: "cyTapeUp", counter2: "cyReese", bass: "cyAcid", pad: "cyMetalPad", hoover: "cyHoover" } },
    gain: 1, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["ebIntro", "ebMarch", "ebRise", "ebClimax", "ebClimax2", "ebEnd"],
    roarChops: [[48, "radio"], [64, "doubled"]]
  }),
  recruitedTake3: shortTake("Recruited 3 (circuits coming together, 11 s)", "Plays once, 11 s. Intro: one circuit's blips ticking over, a bell. Rising: a second circuit locks in against it, the kick, then the bass, claps and the voice. Climax: everything together, four on the floor, a bell tune over E B C#m A. Denouement: it settles on E, the voice and bells ringing.", {
    flavor: "Cyber: circuits coming together; interlocking blips and bleeps, one part joining each bar, the voice, four on the floor",
    bpm: 130,
    chords: "E | E | C#m:8 A:8 | E:8 B:8 | C#m:8 A:8 | Bsus4:4 B:4 E:8",
    melody: ".:16 | .:16 | .:16 | B4:4 E5:4 G#5:6 F#5:2 | E5:4 C#5:4 E5:4 F#5:4 | D#5:4 ~E5:12",
    counter: ".:16 | B5:2 E6:2 B5:2 G#5:2 B5:2 E6:2 B5:2 G#5:2 | C#6:2 G#5:2 E5:2 G#5:2 A5:2 E5:2 C#5:2 E5:2 | B5:2 G#5:2 E5:2 G#5:2 B5:2 F#5:2 D#5:2 F#5:2 | C#6:2 G#5:2 E5:2 G#5:2 A5:2 E5:2 C#5:2 E5:2 | .:16",
    counter2: ".:16 | .:16 | G#4:8 A4:8 | B4:8 B4:8 | C#5:8 C#5:8 | B4:4 D#5:4 E5:8",
    bass: "octave8", harmony: "circuit",
    partBars: { bass: [3, 5] },
    voices: { cyber: { lead: "cyBellLead", counter: "cyCircuit", counter2: "cyVoice", circuit: "cyBlip", bass: "cyBass" } },
    gain: 0.98, // (0.78, then 25% up with Terminated 5. Jamie, 2026-12-06)
    drums: ["ciIntro", "ciTwo", "ciThree", "ciDrop", "ciDrop2", "ciEnd"]
  }),
  recruitedTake4: shortTake("Recruited 4 (rave breakbeat, 11 s)", "Plays once, 11 s. Intro: the voice and bells. Rising: circuit blips, a filtered break, then the break whole, the rave piano, a riser. Climax: the piano, the bass and a bell tune rising through B, E G#m, A B. Denouement: the break stops; E rings, the voice settling.", {
    flavor: "Cyber: a 90s rave breakbeat; the rave piano, circuit blips, the voice, rising into E",
    bpm: 152,
    chords: "E | C#m | A | B | E:8 G#m:8 | A:8 B:8 | E",
    melody: ".:16 | .:16 | .:16 | D#5:2 F#5:2 B5:4 A5:2 G#5:2 F#5:4 | G#5:4 B5:4 D#6:6 B5:2 | C#6:4 B5:2 A5:2 F#5:4 D#5:4 | E5:16",
    counter2: "B4:16 | C#5:16 | .:16 | .:16 | .:16 | .:16 | G#4:16",
    bass: "octave8", harmony: "ravePiano", harmony2: "circuit",
    partBars: { bass: [3, 6], "harmony:ravePiano": [3, 6], "harmony:circuit": [2, 7] },
    voices: { cyber: { lead: "cyBellLead", counter2: "cyVoice", ravePiano: "cyPiano", circuit: "cyBlip", bass: "cyBass" } },
    gain: 0.56, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["rbIntro", "rbFiltered", "rbBreak", "rbDrop", "rbDrop2", "rbFill", "rbEnd"]
  }),
  recruitedTake5: shortTake("Recruited 5 (liquid drum and bass, 11 s)", "Plays once, 11 s. Intro: an electric piano's warm chords and the voice. Rising: the break rolls in, circuits ticking, a riser. Climax: the full rolling break, the sub, a bell tune. Denouement: half time, then the last chord (E with its ninth) and bells.", {
    flavor: "Cyber: light 90s liquid drum and bass; electric piano, the voice, ticking circuits, a rolling break, bells",
    bpm: 174,
    chords: "Emaj7 | C#m7 | Amaj7 | B | Emaj7 | C#m7 | Amaj7:8 B:8 | Eadd9",
    melody: ".:16 | .:16 | .:16 | .:8 B4:4 D#5:4 | B5:3 G#5:3 E5:2 F#5:4 G#5:4 | E5:3 C#5:3 B4:2 C#5:4 E5:4 | C#6:4 B5:4 F#5:4 D#5:4 | E5:16",
    counter2: "G#4:16 | G#4:16 | .:16 | .:16 | .:16 | .:16 | A4:8 B4:8 | B4:16",
    bass: "long", harmony: "comp", harmony2: "circuit",
    partBars: { bass: [3, 7], "harmony:circuit": [3, 6] },
    voices: { cyber: { lead: "cyBellLead", counter2: "cyVoice", comp: "cyKeys", circuit: "cyCircuit", bass: "cySub" } },
    gain: 0.65, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["ldIntro", "ldHats", "ldBreak", "ldBuild", "ldRoll", "ldRoll2", "ldHalf", "ldEnd"]
  }),
  recruitedTake6: shortTake("Recruited 6 (piano and voice, 11 s)", "Plays once, 11 s; the Hackers intro's piano and angelic voice the closest. Intro: a piano rippling up E, the voice. Rising: a soft kick, blips joining, the bass, claps, a riser. Climax: the voice up to B over A and B, four on the floor. Denouement: E, the voice holding its third, bells.", {
    flavor: "Cyber: a rippling piano and an angelic voice rising, blips joining, a gentle four on the floor",
    bpm: 108,
    chords: "E | A | C#m:8 B:8 | A:8 B:8 | E",
    melody: ".:8 B4:8 | C#5:8 E5:8 | G#5:8 F#5:8 | A5:8 B5:8 | G#5:16",
    bass: "long", harmony: "arp8", harmony2: "circuit", harmony3: "ring",
    partBars: { bass: [2, 4], "harmony:arp8": [1, 4], "harmony:circuit": [2, 4], "harmony:ring": [5, 5] },
    voices: { cyber: { lead: "cyVoice", arp8: "cyPiano", circuit: "cyBlip", ring: "cyPiano", bass: "cySub" } },
    gain: 0.61, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["pvIntro", "pvSoft", "pvRise", "pvPeak", "pvEnd"]
  }),
  recruitedTake7: shortTake("Recruited 7 (piano house anthem, 11 s)", "Plays once, 11 s. Intro: house piano chords and the voice. Rising: the kick and hats, then claps, the bass and a riser; the piano's tune comes in. Climax: the full house groove, an organ answering, the tune at its height over E C#m. Denouement: A B E, the piano landing on E.", {
    flavor: "Cyber: 90s piano house; offbeat piano chords, the voice, a piano tune, an organ answering",
    bpm: 128,
    chords: "E | C#m | A | B | E:8 C#m:8 | A:4 B:4 E:8",
    melody: ".:16 | .:16 | .:8 B4:2 C#5:2 E5:2 F#5:2 | G#5:3 F#5:3 D#5:2 F#5:8 | G#5:3 B5:3 G#5:2 E5:4 C#5:4 | C#5:2 B4:2 D#5:4 E5:8",
    counter2: "B4:16 | .:16 | .:16 | B4:16 | B4:8 C#5:8 | B4:8 G#4:8",
    bass: "octave8", harmony: "house", harmony2: "stabs",
    partBars: { bass: [3, 5], "harmony:house": [1, 5], "harmony:stabs": [4, 5] },
    voices: { cyber: { lead: "cyPiano", counter2: "cyVoice", house: "cyPiano", stabs: "cyOrgan", bass: "cyBass" } },
    gain: 0.65, // (as loud as takes 1 and 2: offline renders, plain and with the lows filtered)
    drums: ["hpIntro", "hpKick", "hpRise", "hpDrop", "hpDrop2", "hpEnd"]
  })
});

/*
  The trailer's takes (Jamie, 2026-12-11, the desktop teaser's notes on v7: "we removed the main theme or lead instrument
  from the track… try generating 5 different variations of this trailer track w/ a new lead… bells or a xylophone as the
  lead instrument just doing its thing on top of the existing music, like my brave little toaster or the engine that
  could ('little but mighty' vibes)… different instruments"): the credits' cyber take, laid out bar for bar on the
  teaser's sections so it plays through with no joins, and the title's tune back on top, one instrument per take.
  The teaser's bars (128 bpm): the landing 2 (the bells), combat 8 (four on the floor), customize 7 (the breakbeat),
  recruit 5 (the lift and its roar), save and friends 8 (the lift again), the end card 3 (closing on D).
*/
const TRAILER = {
  bpm: 128,
  chords: "Bb | C | D | A | Bm | G | D | A | Bb | C | Dm | C | Bb | A | Dm | C | A | D | A | Bm | G | A | D | A | Bm | G | Bb | C | D | D | Bb | C | D",
  // (the title's tune over the fights and the lifts, as it was written over these chords; a lighter figure over the break)
  melody: [
    ".:16", ".:12 A4:2 C#5:2",
    "D5:3 A4:1 D5:2 F#5:4 E5:2 D5:2 A4:2", "E5:6 C#5:2 A4:4 E5:4", "F#5:3 E5:1 D5:2 B4:4 D5:2 F#5:4", "G5:8 F#5:4 E5:4",
    "D5:3 A4:1 D5:2 F#5:4 A5:2 F#5:2 D5:2", "C#5:6 E5:2 A5:8", "Bb4:3 D5:1 F5:4 D5:2 Bb4:2 F5:4", "G5:6 E5:2 C5:4 E5:4",
    "A4:2 D5:2 F5:2 A5:2 .:2 G5:2 F5:2 E5:2", "G5:4 E5:2 C5:2 .:4 E5:2 G5:2", "F5:2 D5:2 Bb4:2 D5:2 F5:4 Bb5:4", "A5:6 G5:2 E5:4 C#5:4",
    "D5:2 F5:2 A5:2 D6:2 .:2 C6:2 A5:2 F5:2", "G5:2 E5:2 C5:2 E5:2 G5:4 C6:4", "A5:2 .:2 A5:2 .:2 C#6:2 .:2 E6:4",
    "D5:3 A4:1 D5:2 F#5:4 E5:2 D5:2 A4:2", "E5:6 C#5:2 A4:4 E5:4", "F#5:3 E5:1 D5:2 B4:4 D5:2 F#5:4", "G5:8 F#5:4 E5:4",
    "E5:2 F#5:2 G5:2 A5:2 B5:2 C#6:2 D6:2 E6:2",
    "D5:3 A4:1 D5:2 F#5:4 A5:2 F#5:2 D5:2", "C#5:6 E5:2 A5:8", "B5:3 A5:1 F#5:2 D5:4 F#5:2 B5:4", "D6:6 B5:2 G5:4 B5:4",
    "Bb4:3 D5:1 F5:4 D5:2 Bb4:2 F5:4", "G5:6 E5:2 C5:4 E5:4", "D5:2 F#5:2 A5:2 D6:2 .:2 A5:2 D6:4", "F#5:4 A5:4 D6:8",
    "D6:4 Bb5:2 F5:2 D5:4 F5:4", "E5:4 G5:4 C6:4 E6:4", "D6:12 .:4"
  ].join(" | "),
  bass: "octave8", harmony: "arp16", harmony2: "stabs", wavePad: false,
  drums: ["cyIntro", "cyBuild",
    "rave", "rave", "rave", "raveFill", "rave", "rave", "rave", "cyBreakFill",
    "cyBreak", "cyBreak2", "cyBreak", "cyBreak2", "cyBreak", "cyBreak2", "cyBuild",
    "cyLift", "rave", "rave", "raveFill", "cyBuild",
    "cyLift", "rave", "rave", "raveFill", "cyLift", "rave", "rave", "raveFill",
    "cyBreak", "cyBuild", "cyCrashFill"],
  // (the roar at each lift; the credits' tape chops moved to the same places in their sections)
  roarSteps: [272, 352],
  roarChops: [[4, "radio"], [152, "scratch", "....fbfbc.c.FB.."], [252, "scratch", "fbfbc.c."], [328, "clip"], [472, "doubled"], [512, "scratch", "fbfbfbfbF.B.c.c."]]
};
const trailerTake = (n, instrument, lead, context, extra = {}) => {
  const take = { ...TRAILER, flavor: `Cyber: the credits' take on the teaser's sections, the title's tune on ${instrument}`, voices: { cyber: { stabs: "cyHorns", lead } }, ...extra };
  return { name: `trailer-song-take${n} (${instrument})`, context, group: "Trailer: the takes", synthwave: { flavor: "none, cyber only" }, onlyStyles: ["cyber"], defaultStyle: "cyber", ...take, cyber: take };
};
Object.assign(THEMES, {
  trailerTake1: trailerTake(1, "glockenspiel", "trGlock", "Steel bars, bright and ringing, an octave up: a music box with muscle.", { leadOctave: 1 }),
  trailerTake2: trailerTake(2, "xylophone", "trXylo", "Rosewood bars, dry and quick; the long notes rolled, as a player does.", { pulseLead: true }),
  trailerTake3: trailerTake(3, "toy piano", "trToyPiano", "Tinny struck rods, a little out of tune: small, plucky, determined.", { leadOctave: 1 }),
  trailerTake4: trailerTake(4, "steel pan", "trSteelPan", "Round and sunny, its harmonics blooming on each strike."),
  trailerTake5: trailerTake(5, "ocarina", "trOcarina", "A pure, breathy whistle with a singer's vibrato: the one instrument here that sings rather than strikes."),
  // (Jamie, 2026-12-11: 1 and 3 lead but are "tinny": fuller; 2, 4 and 5 blend in: up front, "dancing" on top)
  trailerTake6: trailerTake(6, "glockenspiel, fuller", "trGlockFull", "Take 1's glockenspiel with a warm body under each strike, the clank softer, a little wider.", { leadOctave: 1 }),
  trailerTake7: trailerTake(7, "toy piano, fuller", "trToyPianoFull", "Take 3's toy piano with a warm body under it, less out of tune, the clank softer, a little wider.", { leadOctave: 1 }),
  trailerTake8: trailerTake(8, "xylophone, up front", "trXyloLead", "Take 2's xylophone an octave up, louder and brighter, the long notes rolled.", { leadOctave: 1, pulseLead: true }),
  trailerTake9: trailerTake(9, "steel pan, up front", "trPanLead", "Take 4's steel pan louder, a sharper strike, the notes short and bouncing.", { leadStaccato: 0.6 }),
  trailerTake10: trailerTake(10, "ocarina, up front", "trOcarinaLead", "Take 5's ocarina louder, a brighter edge, the notes tongued short and bouncing.", { leadStaccato: 0.7 })
});
