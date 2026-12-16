import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { apartmentSave, classReviewSave, dialogueSave, iconToolSave, levelEditorSave, playWindowSave, soundReviewSave, musicReviewSave, soundVolumesSave, touchTuningSave, monitorLookSave, characterNamesSave, noticeLooksSave, crashReportSave, noticeMockupsMake } from './src/Game/DataClasses/Levels/levelEditorSave';

const src = fileURLToPath(new URL('./src', import.meta.url));

// the dev tools' own pictures (the apartment mock-up's and the icon tool's sources): public/ is copied whole into a
// build, so they're taken back out of it; the game never loads them (2026-12-13: 14 MB off the deploy)
const DEV_ONLY_PUBLIC = ['apartment-scene', 'icon-source'];
const leaveOutDevPictures = () => ({
  name: 'leave-out-dev-pictures',
  apply: 'build' as const,
  writeBundle(options) {
    DEV_ONLY_PUBLIC.forEach(folder => fs.rmSync(`${options.dir}/${folder}`, { recursive: true, force: true }));
  }
});

// Jamie's notes and verdicts at /music stay out of a build (2026-12-13): the game only reads each theme's picked 'style'
const MUSIC_REVIEW_KEPT = ['style'];
const leaveOutMusicNotes = () => ({
  name: 'leave-out-music-notes',
  apply: 'build' as const,
  enforce: 'pre' as const, // (before Vite's own JSON plugin: the file's text as it is)
  transform(code: string, id: string) {
    if (!id.replace(/\\/g, '/').endsWith('/MusicReview/musicReview.json')) return null;
    const review = JSON.parse(code);
    const kept = Object.fromEntries(Object.entries(review).map(([theme, entry]) => [
      theme, Object.fromEntries(Object.entries(entry as object).filter(([key]) => MUSIC_REVIEW_KEPT.includes(key)))
    ]));
    return { code: JSON.stringify(kept), map: null };
  }
});

export default defineConfig({
  plugins: [react(), leaveOutDevPictures(), leaveOutMusicNotes(), crashReportSave(fileURLToPath(new URL('./media/crash-reports', import.meta.url))), levelEditorSave(`${src}/Game/DataClasses/Levels/data`), playWindowSave(`${src}/Game/DataClasses/playWindow.json`), dialogueSave(`${src}/Game/DataClasses/Dialogue/dialogue-polished.json`), classReviewSave(`${src}/Game/DataClasses/classOptions.json`, `${src}/Game/DataClasses/sciFiClasses.ts`), apartmentSave(`${src}/Game/ReactComponents/ApartmentMockup/mockup.json`, fileURLToPath(new URL('./public/apartment-scene/exports', import.meta.url))), iconToolSave(`${src}/Game/ReactComponents/IconTool/iconTool.json`, fileURLToPath(new URL('./public/icon-source/kaiju-icon.png', import.meta.url))), soundReviewSave(`${src}/Game/ReactComponents/SoundReview/soundReview.json`), musicReviewSave(`${src}/Game/ReactComponents/MusicReview/musicReview.json`), soundVolumesSave(`${src}/Game/DataClasses/soundVolumes.json`), touchTuningSave(`${src}/Game/ReactComponents/Touch/touchTuning.json`), monitorLookSave(`${src}/Game/ReactComponents/GameBoard/monitorLook.json`), characterNamesSave(`${src}/Game/DataClasses/characterNames.json`), noticeLooksSave(`${src}/Game/ReactComponents/Notices/noticeLooks.json`), noticeMockupsMake(fileURLToPath(new URL('./scripts/noticeMockups.mjs', import.meta.url)), fileURLToPath(new URL('./media/notice-mockups', import.meta.url)))],
  resolve: {
    // the project's absolute imports (eg. 'Game/utils'), also listed in tsconfig.json
    alias: [
      { find: /^(Components|Game|Settings|Tutorial|Utils)\//, replacement: `${src}/$1/` },
      { find: /^Home$/, replacement: `${src}/Home.jsx` },
      { find: /^App\.css$/, replacement: `${src}/App.css` },
    ],
  },
  build: { outDir: 'build' },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/testSetup.ts'],
    // the long matches (thousands of game steps) passed 5 s now and then with every file running at once (2026-12-04)
    testTimeout: 30000,
  },
});
