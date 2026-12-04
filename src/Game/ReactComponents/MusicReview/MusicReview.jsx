import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { THEMES } from "Utils/musicThemes";
import { MUSIC_MIXER, getCurrentMusic, getMusicPosition, getThemeLayers, playMusicSting, previewMusic, setMusicIntensity, stopMusic } from "Utils/music";
import { AUDIO_LEVEL, setAudioVolume } from "Utils/audio";
import SAVED from "./musicReview.json";

/*
  The music review (Jamie, 2026-11-26; dev only, at /music): every theme, each in both styles (8-bit and not), with
  where it plays. Pick the style the game should use for it, and Approve / Redo / Cut it with a note; it all saves over
  musicReview.json, which the game reads for each theme's style (music.js getThemeStyle).
*/

const VERDICTS = [
  { id: "ok", label: "Approve", color: "#3fbf5f" },
  { id: "redo", label: "Redo", color: "#e0b030" },
  { id: "cut", label: "Cut", color: "#d24a4a" }
];
// (80s synthwave first, the default now: Jamie, 2026-11-28)
const STYLES = [{ id: "synthwave", label: "80s synthwave" }, { id: "chip", label: "8-bit" }, { id: "synth", label: "Not 8-bit" }, { id: "noir", label: "Noir (film score)" }, { id: "cyber", label: "Cyber (with energy)" }];
// (cyber only for a theme with its own take: the title's. Jamie, playtest 47)
const getThemeStyles = theme => STYLES.filter(({ id }) => (id != "cyber" || theme.cyber) && (!theme.onlyStyles || theme.onlyStyles.includes(id))); // (onlyStyles: the Aquarium takes, cyber only)
const getStyleLabel = id => (STYLES.find(style => style.id == id) || STYLES[0]).label.toLowerCase();

/*
  The mixer (Jamie, 2026-12-03): while a theme plays, each of its layers on or off, and a range of bars to loop, to hear
  which parts to keep (the title's cyber take first). Heard live; the summary line is what to tell Claude.
*/
const LAYER_NAMES = {
  lead: "Lead (the tune; the Aquarium duel: the left piano)", counter: "Counter-melody", bass: "Bass",
  "harmony:arp16": "Bells, fast run (16ths)", "harmony:arp8": "Arpeggio (8ths)", "harmony:stabs": "Stabs (short chords; the credits' horns)",
  "harmony:pad": "Pad", "harmony:underPad": "Under-pad", "harmony:strings": "Strings", "harmony:chords": "Chords",
  "drums:kick": "Kick", "drums:snare": "Snare", "drums:hats": "Hi-hats", "drums:gamelan": "Gamelan hits (drum kit)",
  "drums:crash": "Crash", "drums:toms": "Toms", roar: "Kaiju roar", roarChops: "Roar clips (tape and radio)", scratches: "DJ scratches (the roar)", "harmony:clav": "Clav (funk stabs)", "harmony:comp": "Electric piano (the teammate)", "harmony:stride": "Saloon piano, left hand (the Mermaid)", counter2: "Second piano (the Aquarium duel, right)"
};
const getLayerName = layer => LAYER_NAMES[layer] || layer;
const LAYER_ORDER = Object.keys(LAYER_NAMES);
const sortLayers = layers => [...layers].sort((a, b) => (LAYER_ORDER.indexOf(a) + 1 || 99) - (LAYER_ORDER.indexOf(b) + 1 || 99));
const Mixer = styled.div`
  flex-basis: 100%;
  padding: 12px;
  border-radius: 8px;
  background: #18222c;
  border: 1px solid #2f6f9f;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const NumberInput = styled.input`
  width: 48px;
  background: #0c1014;
  color: #d8e0e8;
  border: 1px solid #3a4652;
  border-radius: 4px;
  padding: 3px;
`;

const Page = styled.div`
  height: 100vh;
  overflow-y: auto;
  background: #101418;
  color: #d8e0e8;
  font-family: system-ui, sans-serif;
  padding: 0 32px 80px;
  box-sizing: border-box;
`;
const Top = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  background: #101418;
  padding: 24px 0 12px;
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
  border-bottom: 1px solid #2a323a;
`;
const Title = styled.h1`
  font-size: 22px;
  margin: 0;
`;
const Muted = styled.div`
  font-size: 14px;
  color: #9aa8b4;
`;
const Group = styled.h2`
  font-size: 16px;
  margin: 28px 0 8px;
  color: #8fd0ff;
`;
const Row = styled.div`
  display: grid;
  grid-template-columns: 250px 1fr 270px;
  gap: 16px;
  align-items: start;
  padding: 12px;
  border-radius: 8px;
  background: ${props => props.$color ? `${props.$color}18` : "#161c22"};
  border-left: 4px solid ${props => props.$color || "transparent"};
  margin-bottom: 6px;
`;
const Name = styled.div`
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 8px;
`;
const Buttons = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
`;
const Button = styled.button`
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid ${props => props.$color || "#3a4652"};
  background: ${props => props.$isOn ? (props.$color || "#2f6f9f") : "#1f2830"};
  color: ${props => props.$isOn && props.$color ? "#101418" : props.$color || "#d8e0e8"};
  font-weight: ${props => props.$color ? 600 : 400};
  cursor: pointer;
  font-size: 13px;
`;
const Context = styled.div`
  font-size: 14px;
  line-height: 1.4;
  color: #b8c4ce;
`;
const Judge = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;
const Note = styled.textarea`
  background: #0c1014;
  color: #d8e0e8;
  border: 1px solid #2a323a;
  border-radius: 6px;
  font: inherit;
  font-size: 13px;
  padding: 6px;
  resize: vertical;
  min-height: 30px;
`;

export const MusicReview = () => {
  const [review, setReview] = useState(SAVED || {});
  const [volume, setVolume] = useState(AUDIO_LEVEL.volume);
  const [playing, setPlaying] = useState(undefined); // { id, style, isLight, isTense }
  const [status, setStatus] = useState("");
  const saveTimer = useRef(undefined);
  const [muted, setMuted] = useState(() => new Set(MUSIC_MIXER.muted));
  const [loop, setLoop] = useState({ isOn: false, from: 1, to: 4 });
  const [isTapeOn, setIsTapeOn] = useState(true);
  useEffect(() => {
    MUSIC_MIXER.isTapeOff = !isTapeOn;
  }, [isTapeOn]);
  const [position, setPosition] = useState(undefined);
  useEffect(() => {
    MUSIC_MIXER.muted = muted;
  }, [muted]);
  useEffect(() => {
    MUSIC_MIXER.loop = loop.isOn ? [Math.max(1, Math.min(loop.from, loop.to)), Math.max(loop.from, loop.to)] : undefined;
  }, [loop]);
  useEffect(() => {
    const timer = setInterval(() => setPosition(getMusicPosition()), 100);
    return () => {
      clearInterval(timer);
      MUSIC_MIXER.muted = new Set();
      MUSIC_MIXER.loop = undefined;
      MUSIC_MIXER.isTapeOff = false;
    };
  }, []);
  const toggleLayer = layer => setMuted(old => {
    const next = new Set(old);
    if (next.has(layer)) next.delete(layer);
    else next.add(layer);
    return next;
  });

  useEffect(() => { setAudioVolume(volume); }, [volume]);
  useEffect(() => () => stopMusic(0.2), []);

  const update = (id, change) => {
    setReview(old => {
      const next = { ...old, [id]: { ...(old[id] || {}), ...change } };
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        fetch("/__music-review/save", { method: "POST", body: JSON.stringify(next) })
          .then(response => setStatus(response.ok ? "Saved" : "Not saved: is the dev server running?"))
          .catch(() => setStatus("Not saved: is the dev server running?"));
      }, 400);
      return next;
    });
  };

  const play = (id, style, extra = {}) => {
    const options = { isLight: !!extra.isLight, intensity: extra.isTense ? 1 : 0 };
    stopMusic(0.15);
    setTimeout(() => {
      previewMusic(id, style, options);
      setMusicIntensity(options.intensity);
    }, 160);
    setPlaying({ id, style, ...extra });
  };
  const stop = () => {
    stopMusic(0.4);
    setPlaying(undefined);
  };
  const isPlaying = (id, style) => playing && playing.id == id && playing.style == style && getCurrentMusic() !== undefined;

  const groups = [...new Set(Object.values(THEMES).map(theme => theme.group))];
  const counts = VERDICTS.map(({ id, label }) => `${label}: ${Object.keys(THEMES).filter(themeId => (review[themeId] || {}).verdict == id).length}`);

  return (
    <Page>
      <Top>
        <Title>Music review</Title>
        <Muted>{Object.keys(THEMES).length} themes · {counts.join(" · ")}</Muted>
        <label style={{ fontSize: 14 }}>
          Volume <input type="range" min={0} max={1} step={0.05} value={volume} onChange={event => setVolume(Number(event.target.value))} />
        </label>
        <Button onClick={stop}>■ Stop</Button>
        <Muted>{playing ? `Playing: ${THEMES[playing.id].name} (${getStyleLabel(playing.style)}${playing.isLight ? ", light" : ""}${playing.isTense ? ", tense" : ""})` : ""}</Muted>
        <Muted>{status}</Muted>
      {playing && (() => {
        const layers = sortLayers(getThemeLayers(playing.id, playing.style));
        const off = layers.filter(layer => muted.has(layer));
        return (
          <Mixer>
            <Muted>
              Mixer: {THEMES[playing.id].name} ({getStyleLabel(playing.style)}){position ? ` · bar ${position.bar} of ${position.bars}` : ""}. Click a layer to turn it off or on.
            </Muted>
            <Buttons>
              {layers.map(layer => (
                <Button key={layer} $isOn={!muted.has(layer)} onClick={() => toggleLayer(layer)}>{muted.has(layer) ? "✕ " : "✓ "}{getLayerName(layer)}</Button>
              ))}
              <Button onClick={() => setMuted(new Set())}>All on</Button>
              <Button onClick={() => setMuted(new Set(layers))}>All off</Button>
            </Buttons>
            <Buttons style={{ alignItems: "center" }}>
              <label style={{ fontSize: 14, marginRight: 14 }} title="Every theme played back off the same worn tape: a slow wobble, warmth, the top rolled off, a faint hiss. Off to compare.">
                <input type="checkbox" checked={isTapeOn} onChange={event => setIsTapeOn(event.target.checked)} /> Shared tape sound (every theme)
              </label>
              <label style={{ fontSize: 14 }}><input type="checkbox" checked={loop.isOn} onChange={event => setLoop({ ...loop, isOn: event.target.checked })} /> Loop bars</label>
              <NumberInput type="number" min={1} max={position ? position.bars : 64} value={loop.from} onChange={event => setLoop({ ...loop, from: Number(event.target.value) || 1 })} />
              <Muted>to</Muted>
              <NumberInput type="number" min={1} max={position ? position.bars : 64} value={loop.to} onChange={event => setLoop({ ...loop, to: Number(event.target.value) || 1 })} />
            </Buttons>
            <Muted style={{ userSelect: "all" }}>
              To tell Claude: {THEMES[playing.id].name}, {getStyleLabel(playing.style)}; off: {off.length ? off.map(getLayerName).join(", ") : "none"}{isTapeOn ? "" : "; shared tape off"}{loop.isOn ? `; looping bars ${Math.min(loop.from, loop.to)}–${Math.max(loop.from, loop.to)}` : ""}
            </Muted>
          </Mixer>
        );
      })()}
      </Top>
      <Context style={{ maxWidth: 950, marginTop: 12 }}>
        Each theme loops until you press another or Stop. Every theme plays in all three styles (80s synthwave, the game's
        own now unless you pick another): pick the one the game should use
        ("Use"), then Approve, Redo (say what to change: faster, darker, a different tune, more like the other style…) or Cut.
        Battles also play "Light", the lighter take used for training and sparring; a few have "Tense", the layer that comes
        in when the scene heats up (the ghost rings, the flood, the glowing door).
      </Context>
      {groups.map(group => (
        <div key={group}>
          <Group>{group}</Group>
          {Object.entries(THEMES).filter(([, theme]) => theme.group == group).map(([id, theme]) => {
            const entry = review[id] || {};
            const verdict = VERDICTS.find(({ id: verdictId }) => verdictId == entry.verdict);
            const style = entry.style || theme.defaultStyle || "synthwave"; // (the title: noir, its own genre. playtest 46)
            return (
              <Row key={id} $color={verdict && verdict.color}>
                <div>
                  <Name>{theme.name}</Name>
                  <Buttons>
                    {getThemeStyles(theme).map(({ id: styleId, label }) => (
                      <Button key={styleId} $isOn={isPlaying(id, styleId) && !playing.isLight && !playing.isTense} onClick={() => play(id, styleId)}>▶ {label}</Button>
                    ))}
                  </Buttons>
                  {(group == "Battles" || theme.intense) && (
                    <Buttons style={{ marginTop: 6 }}>
                      {group == "Battles" && <Button $isOn={isPlaying(id, style) && playing.isLight} onClick={() => play(id, style, { isLight: true })}>▶ Light</Button>}
                      {theme.intense && <Button $isOn={isPlaying(id, style) && playing.isTense} onClick={() => play(id, style, { isTense: true })}>▶ Tense</Button>}
                    </Buttons>
                  )}
                  {id == "agent" && (
                    <Buttons style={{ marginTop: 6 }}>
                      <Button onClick={() => { stop(); setTimeout(() => playMusicSting("agent"), 200); }}>▶ Sting (an Agent shows)</Button>
                    </Buttons>
                  )}
                </div>
                <Context>{theme.context}{theme.synthwave && theme.synthwave.flavor ? ` Synthwave: ${theme.synthwave.flavor}.` : ""}</Context>
                <Judge>
                  <Buttons>
                    <Muted style={{ alignSelf: "center" }}>Use:</Muted>
                    {getThemeStyles(theme).map(({ id: styleId, label }) => (
                      <Button key={styleId} $isOn={style == styleId} onClick={() => update(id, { style: styleId })}>{label}</Button>
                    ))}
                  </Buttons>
                  <Buttons>
                    {VERDICTS.map(({ id: verdictId, label, color }) => (
                      <Button key={verdictId} style={{ flex: 1 }} $color={color} $isOn={entry.verdict == verdictId} onClick={() => update(id, { verdict: entry.verdict == verdictId ? undefined : verdictId })}>{label}</Button>
                    ))}
                  </Buttons>
                  <Note placeholder="Note (what to change)" value={entry.note || ""} onChange={event => update(id, { note: event.target.value })} />
                </Judge>
              </Row>
            );
          })}
        </div>
      ))}
    </Page>
  );
};
