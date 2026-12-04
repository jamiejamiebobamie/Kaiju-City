import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { SOUNDS, SFX_VOLUME, SFX_STYLES, SOUND_REVIEW, getHasSfxTake, playSfx } from "Utils/sfx";
import SAVED from "./soundReview.json";
import { DEFAULT_SIREN, RECORDED, SIREN_CHOICES, getClipSeconds, playClip, preloadSamples } from "Utils/sampleSfx";

/*
  The sound review (Jamie, 2026-11-25; dev only, at /sounds): every proposed sound effect, with where it plays, to hear
  and judge before any goes into the game. Approve, Redo (say what to change in the note) or Cut each one; the
  verdicts and notes save over soundReview.json, for Claude to read.
*/

const VERDICTS = [
  { id: "ok", label: "Approve", color: "#3fbf5f" },
  { id: "redo", label: "Redo", color: "#e0b030" },
  { id: "cut", label: "Cut", color: "#d24a4a" }
];

const Page = styled.div`
  /* (the game's page doesn't scroll: App.css. This one scrolls itself) */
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
const Counts = styled.div`
  font-size: 14px;
  color: #9aa8b4;
`;
const Group = styled.h2`
  font-size: 16px;
  margin: 28px 0 8px;
  color: #8fd0ff;
  display: flex;
  gap: 12px;
  align-items: center;
`;
const Row = styled.div`
  display: grid;
  grid-template-columns: 150px 200px 1fr 250px;
  gap: 14px;
  align-items: start;
  padding: 10px 12px;
  border-radius: 8px;
  background: ${props => props.$color ? `${props.$color}18` : "#161c22"};
  border-left: 4px solid ${props => props.$color || "transparent"};
  margin-bottom: 6px;
`;
const Name = styled.div`
  font-weight: 600;
  font-size: 15px;
  padding-top: 7px;
`;
const Context = styled.div`
  font-size: 14px;
  line-height: 1.4;
  color: #b8c4ce;
  padding-top: 7px;
`;
const Judge = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;
const Verdicts = styled.div`
  display: flex;
  gap: 6px;
`;
const VerdictButton = styled.button`
  flex: 1;
  padding: 6px 0;
  border-radius: 6px;
  border: 1px solid ${props => props.$color};
  background: ${props => props.$isOn ? props.$color : "transparent"};
  color: ${props => props.$isOn ? "#101418" : props.$color};
  font-weight: 600;
  cursor: pointer;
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
const SmallButton = styled.button`
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #3a4652;
  background: #1f2830;
  color: #d8e0e8;
  cursor: pointer;
  font-size: 13px;
`;

// (each style's play button, and the one the game uses: Jamie, playtest 42)
const StyleButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
const StyleButton = styled.button`
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid ${props => props.$isUsed ? "#8fd0ff" : "#3a4652"};
  background: ${props => props.$isPlaying ? "#2f6f9f" : "#1f2830"};
  color: ${props => props.disabled ? "#56616b" : "#fff"};
  font-size: 13px;
  text-align: left;
  cursor: ${props => props.disabled ? "default" : "pointer"};
`;
const getLongestMs = () => 4500; // (no sound runs longer than ~4 s)

/*
  Recordings, picked and edited (Jamie, 2026-12-04: "add the clips to the tool (all of the kaiju roars) so i can sample
  them and select one? and maybe we can make edits to it?"; and the siren, "ah-woo-gah"): each roar recording with its
  start, length, pitch and volume, heard live; "Use" picks the one the game plays (or any at random, as before). The
  siren: the radar call's loop. Saved with the rest, under "kaiju-roar" and "radio-alert".
*/
const ROAR_SOURCES = ["Mastersoundboy2005, \"High Pitch Godzilla\"", "Mastersoundboy2005, \"High Pitch Godzilla\"", "JSilverSound, \"Monster Roars\"", "JSilverSound, \"Monster Roars\"", "JSilverSound, \"Monster Roars\"", "JSilverSound, \"Monster Roars\"", "JSilverSound, \"Monster Roars\"", "Sea Fury, \"Monster 2\""];
const ClipRow = styled.div`
  display: grid;
  grid-template-columns: 90px 250px 1fr;
  gap: 14px;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  background: ${props => props.$isUsed ? "#1d3a2a" : "#161c22"};
  border-left: 4px solid ${props => props.$isUsed ? "#3fbf5f" : "transparent"};
  margin-bottom: 6px;
  font-size: 14px;
`;
const Sliders = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 13px;
  color: #b8c4ce;
  input[type=range] { width: 110px; vertical-align: middle; }
`;
const Slider = ({ label, value, min, max, step, unit, onChange }) => (
  <label>
    {label} <input type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /> {unit(value)}
  </label>
);
const Recordings = ({ review, update }) => {
  const [, setTick] = useState(0);
  // (their lengths once loaded: sound starts on the first click)
  useEffect(() => {
    const wake = () => { preloadSamples(); setTimeout(() => setTick(tick => tick + 1), 800); };
    window.addEventListener("pointerdown", wake, { once: true });
    return () => window.removeEventListener("pointerdown", wake);
  }, []);
  const roar = review["kaiju-roar"] || {};
  const siren = review["radio-alert"] || {};
  const setEdit = (id, entry, clip, change) => update(id, { edits: { ...(entry.edits || {}), [clip]: { ...((entry.edits || {})[clip] || {}), ...change } } });
  const sirenId = siren.clip || DEFAULT_SIREN;
  return (
    <div>
      <Group>The Kaiju roar (when a Kaiju first comes on screen)</Group>
      <Context style={{ maxWidth: 900, marginBottom: 8 }}>
        The eight recordings. ▶ plays one with its edits; "Use" makes it the only roar the game plays (or any of them at random,
        as now). Edits: where it starts, how long it runs (0: to its end), pitch (as a tape: lower is also slower), volume.
        The music's own roars (the Kaiju fight's clips and scratches) aren't changed by this.
      </Context>
      <ClipRow $isUsed={!roar.clip}>
        <span />
        <label><input type="radio" checked={!roar.clip} onChange={() => update("kaiju-roar", { clip: undefined })} /> Use any of them, at random</label>
        <span />
      </ClipRow>
      {RECORDED["kaiju-roar"].map((clip, k) => {
        const edits = (roar.edits || {})[clip] || {};
        const seconds = getClipSeconds(clip) || 6;
        return (
          <ClipRow key={clip} $isUsed={roar.clip == clip}>
            <SmallButton onClick={() => playClip(clip, edits)}>▶ Roar {k + 1}</SmallButton>
            <label title={ROAR_SOURCES[k]}>
              <input type="radio" checked={roar.clip == clip} onChange={() => update("kaiju-roar", { clip })} /> Use this one
              <div style={{ fontSize: 12, color: "#7d8a96" }}>{ROAR_SOURCES[k]}{getClipSeconds(clip) ? ` · ${getClipSeconds(clip).toFixed(1)} s` : ""}</div>
            </label>
            <Sliders>
              <Slider label="Start" value={edits.start || 0} min={0} max={Math.max(0.1, seconds - 0.1)} step={0.05} unit={v => `${v.toFixed(2)} s`} onChange={v => setEdit("kaiju-roar", roar, clip, { start: v })} />
              <Slider label="Length" value={edits.length || 0} min={0} max={seconds} step={0.05} unit={v => v ? `${v.toFixed(2)} s` : "to the end"} onChange={v => setEdit("kaiju-roar", roar, clip, { length: v })} />
              <Slider label="Pitch" value={edits.pitch || 0} min={-12} max={6} step={1} unit={v => `${v > 0 ? "+" : ""}${v} st`} onChange={v => setEdit("kaiju-roar", roar, clip, { pitch: v })} />
              <Slider label="Volume" value={edits.volume || 0} min={-12} max={6} step={1} unit={v => `${v > 0 ? "+" : ""}${v} dB`} onChange={v => setEdit("kaiju-roar", roar, clip, { volume: v })} />
              <SmallButton onClick={() => update("kaiju-roar", { edits: { ...(roar.edits || {}), [clip]: undefined } })}>Reset</SmallButton>
            </Sliders>
          </ClipRow>
        );
      })}
      <Group>The Kaiju siren (the radar call, with the red light)</Group>
      <Context style={{ maxWidth: 900, marginBottom: 8 }}>
        It loops while the radio call warns of Kaiju, two calls to a loop, one on each flash of the siren light (so no pitch
        edit: it would put them off the flashes). ▶ plays one loop.
      </Context>
      {SIREN_CHOICES.map(({ id, name }) => {
        const edits = (siren.edits || {})[id] || {};
        return (
          <ClipRow key={id} $isUsed={sirenId == id}>
            <SmallButton onClick={() => playClip(id, edits)}>▶ Play</SmallButton>
            <label><input type="radio" checked={sirenId == id} onChange={() => update("radio-alert", { clip: id })} /> {name}</label>
            <Sliders>
              <Slider label="Volume" value={edits.volume || 0} min={-12} max={6} step={1} unit={v => `${v > 0 ? "+" : ""}${v} dB`} onChange={v => setEdit("radio-alert", siren, id, { volume: v })} />
            </Sliders>
          </ClipRow>
        );
      })}
    </div>
  );
};

export const SoundReview = () => {
  const [review, setReview] = useState(SAVED || {});
  const [volume, setVolume] = useState(SFX_VOLUME.value);
  const [playing, setPlaying] = useState(undefined);
  const [status, setStatus] = useState("");
  const saveTimer = useRef(undefined);
  const stopGroup = useRef(false);

  useEffect(() => { SFX_VOLUME.value = volume; }, [volume]);

  // saved a moment after each change
  const update = (id, change) => {
    setReview(old => {
      const next = { ...old, [id]: { ...(old[id] || {}), ...change } };
      SOUND_REVIEW[id] = next[id]; // (the game's copy, as this page plays them)
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        fetch("/__sound-review/save", { method: "POST", body: JSON.stringify(next) })
          .then(response => setStatus(response.ok ? "Saved" : "Not saved: is the dev server running?"))
          .catch(() => setStatus("Not saved: is the dev server running?"));
      }, 400);
      return next;
    });
  };

  const play = (id, style = undefined) => {
    playSfx(id, { style, minGapMs: 0 });
    const key = `${id} ${style || ""}`;
    setPlaying(key);
    setTimeout(() => setPlaying(current => (current == key ? undefined : current)), 600);
  };
  const playGroup = async ids => {
    stopGroup.current = false;
    for (const id of ids) {
      if (stopGroup.current) return;
      play(id);
      await new Promise(resolve => setTimeout(resolve, getLongestMs() * 0.6));
    }
  };

  const groups = [...new Set(SOUNDS.map(sound => sound.group))];
  const counts = VERDICTS.map(({ id, label }) => `${label}: ${SOUNDS.filter(sound => (review[sound.id] || {}).verdict == id).length}`);
  const undecided = SOUNDS.filter(sound => !(review[sound.id] || {}).verdict).length;

  return (
    <Page>
      <Top>
        <Title>Sound review</Title>
        <Counts>{SOUNDS.length} sounds · {counts.join(" · ")} · Not yet: {undecided}</Counts>
        <label style={{ fontSize: 14 }}>
          Volume <input type="range" min={0} max={1} step={0.05} value={volume} onChange={event => setVolume(Number(event.target.value))} />
        </label>
        <SmallButton onClick={() => { stopGroup.current = true; }}>Stop the play-through</SmallButton>
        <Counts>{status}</Counts>
      </Top>
      <Context style={{ maxWidth: 900, marginTop: 12 }}>
        Each sound now has three styles (Jamie, playtest 42): 8-bit (as reviewed), Synthwave (the sound through detuned saws, an
        echo and a big hall, or a take of its own for the roars, Wildfire, Discharge and Escape) and Realistic (a take made to
        sound like the thing itself; greyed out where there isn't one yet). "Use" picks the one the game plays.
        Each sound is made in code (no files), so a Redo is quick: say what to change in its note (lower, shorter, more bass,
        less harsh, "like X"). Your verdicts and notes save as you go. The ones marked "would loop" play a few seconds here; in
        the game they'd run quietly under the scene. Music (the landing theme, level loops, the boss theme, credits) isn't here.
      </Context>
      <Recordings review={review} update={update} />
      {groups.map(group => {
        const sounds = SOUNDS.filter(sound => sound.group == group);
        return (
          <div key={group}>
            <Group>
              {group}
              <SmallButton onClick={() => playGroup(sounds.map(({ id }) => id))}>Play all {sounds.length}</SmallButton>
            </Group>
            {sounds.map(sound => {
              const entry = review[sound.id] || {};
              const verdict = VERDICTS.find(({ id }) => id == entry.verdict);
              return (
                <Row key={sound.id} $color={verdict && verdict.color}>
                  <StyleButtons>
                    {SFX_STYLES.map(({ id: style, label }) => {
                      const isThere = getHasSfxTake(sound.id, style);
                      const isUsed = (entry.style || "8bit") == style;
                      return (
                        <StyleButton key={style} disabled={!isThere} $isUsed={isUsed} $isPlaying={playing == `${sound.id} ${style}`} onClick={() => play(sound.id, style)} title={isThere ? `Play the ${label} take` : "No take of its own yet"}>
                          ▶ {label}{isUsed ? " (used)" : ""}
                        </StyleButton>
                      );
                    })}
                    <select value={entry.style || "8bit"} onChange={event => update(sound.id, { style: event.target.value == "8bit" ? undefined : event.target.value })} title="The style the game plays">
                      {SFX_STYLES.filter(({ id: style }) => getHasSfxTake(sound.id, style)).map(({ id: style, label }) => <option key={style} value={style}>Use: {label}</option>)}
                    </select>
                  </StyleButtons>
                  <Name>{sound.name}</Name>
                  <Context>{sound.context}</Context>
                  <Judge>
                    <Verdicts>
                      {VERDICTS.map(({ id, label, color }) => (
                        <VerdictButton key={id} $color={color} $isOn={entry.verdict == id} onClick={() => update(sound.id, { verdict: entry.verdict == id ? undefined : id })}>{label}</VerdictButton>
                      ))}
                    </Verdicts>
                    <Note placeholder="Note (what to change, where else to use it)" value={entry.note || ""} onChange={event => update(sound.id, { note: event.target.value })} />
                  </Judge>
                </Row>
              );
            })}
          </div>
        );
      })}
    </Page>
  );
};
