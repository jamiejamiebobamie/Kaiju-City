/*
  Which theme plays, as things stand in a level (Jamie, 2026-11-26; the themes: Utils/musicThemes.js):
  - a recruit's area: their own theme on its walking level, at their intro and at their recruit choice; the battle
    theme once the fight is on (the Kaiju part touched); training and sparring a lighter take of the battle, once the
    fight's on; the Subway silent but for its fight, which has Punk Guy's theme (Jamie, 2026-12-04), on through his choice (playtest 50);
  - the Street the Sleazy Agent's; the Peninsula's fights the Kaiju fight; the map walk the Peninsula map's;
  - the Lab: its own theme walking; the Agents' showdown talk the Agent's; their fight, and the trap's chase, the Lab
    escape's; the Sewers' own, tense by the glowing door and at the climb to the whiteout;
  - the final fight: the Kaiju fight, the teammate's slow take as they turn, the final battle against them;
  - multiplayer: the battleground's battle theme.
  'intensity' 1 brings in a theme's tense layer: the ghost rings, the Aquarium's flood.
*/

const AREAS = {
  rapidTransit: { character: "punk", battle: "subwayBattle" },
  rooftop: { character: "ghostGirl", battle: "rooftopBattle" },
  aquarium: { character: "mermaid", battle: "aquariumBattle" },
  floodedAquarium: { character: "mermaid", battle: "aquariumBattle" }
};
const getBaseId = id => String(id || "").replace(/^(visit|train|spar)-/, "");

export const getMusicCue = gm => {
  const level = gm.level || {};
  const id = level.id;
  const baseId = getBaseId(id);
  const area = AREAS[baseId];
  const phases = new Set(gm.getActivePhases ? gm.getActivePhases() : []);
  const cue = (musicId, extra = {}) => ({ musicId, musicLight: !!extra.isLight, musicIntensity: extra.intensity || 0 });

  if (level.isMultiplayer) {
    if (area) return cue(area.battle);
    if (baseId == "lab") return cue("labEscape");
    return cue("kaijuFight");
  }
  if (level.finalTurn) {
    if (gm.finalTurnState == "turning") return cue("teammateSad");
    if (gm.finalTurnState == "fighting" || level.finalTurn.isStartTurned) return cue("finalBattle");
    if (gm.finalTurnState == "saved" || gm.finalTurnState == "destroyed") return cue("teammateSad");
    if (!level.kaijuEntry) return cue("teammateSad"); // (no Kaiju before the turn: Jamie, playtest 48)
    return cue("kaijuFight");
  }
  if (level.isMapWalk) return cue("peninsulaMap");
  if (area) {
    /*
      (Jamie, 2026-12-04) The Subway: silence but for the fight, "silence here would raise tension": none walking, at
      Punk Guy's intro; the fight's music his own theme, not the battle's, on through his recruit choice (playtest 50). Training and
      sparring, every area's: silence through their talk, the music once the fight's on.
    */
    const isSubway = baseId == "rapidTransit";
    const battle = isSubway ? area.character : area.battle;
    const between = isSubway ? cue(undefined) : cue(area.character);
    if (level.isWalkingLevel) return between;
    // (the Subway's fight music plays on through his after-fight talk and his recruit choice: Jamie, playtest 50; the
    // intro stays silent)
    if (gm.recruitScene) return isSubway && gm.isMusicFightOn ? cue(battle) : between;
    const isFighting = !gm.cutscene && !(gm.wideShotMs > 0);
    if (level.isTraining) { // (sparring too: Jamie, 2026-11-26)
      // (Spike's: from the moment it opens, you and him in the station, not after his balloon. Jamie, 2026-12-09, T20; the
      // talk before you pick training is the walking Subway's, silent as before)
      if (isFighting || isSubway) gm.isMusicFightOn = true;
      return gm.isMusicFightOn ? cue(battle, { isLight: true }) : cue(undefined);
    }
    const touch = level.rival && level.rival.touchPhase;
    // (their intro: the Kaiju part not yet touched. Once touched, the fight's on for good, whatever the phases do after)
    // (not till the touch's whole transition is over, its wide shot and scenes: Jamie, playtest 46; it came in as it began)
    if (touch && phases.has(touch) && isFighting) gm.isMusicFightOn = true;
    if (touch && !gm.isMusicFightOn) return between;
    const isTense = (baseId == "rooftop" && (!!gm.ghostRing || !!gm.isGhostPhase)) || (baseId == "aquarium" && (!!gm.aquariumFlood || !!gm.isShattered));
    return cue(battle, { intensity: isTense ? 1 : 0 });
  }
  if (baseId == "street") return cue("agent");
  if (level.trap) return cue((gm.getPieces ? gm.getPieces() : []).some(piece => piece.isChaser) ? "labEscape" : "lab");
  // (Jamie, playtest 42: once the fight's on, from "Agents, assemble!!", its music stays, through any scene after)
  if (level.agentDrops || level.showdown) return cue(gm.cutscene && !gm.cutscene.isMidFight && !gm.isMusicFightOn ? "agent" : "labEscape");
  if (baseId == "labIntro" || baseId == "labBeforeTrap" || baseId == "lab") return cue("lab");
  if (baseId == "sewer1" || baseId == "sewer2") return cue("sewers", { intensity: phases.has("glow") || phases.has("blinding") ? 1 : 0 });
  if (level.kaijuEntry || baseId == "peninsula" || baseId == "finalBattle") return cue("kaijuFight");
  return cue(undefined);
};
