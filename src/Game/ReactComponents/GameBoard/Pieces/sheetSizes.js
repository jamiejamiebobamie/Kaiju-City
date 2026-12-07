/*
  Each character sheet's own size, in its pixels (Jamie, mobile playtest 6, M80: on an iPhone, the Street's Agent showed
  smaller and shifted up, his sheet repeating in his box, the hazmat workers, Ghost Girl and Spike too, and right again the
  next time through). The sprites are drawn as the sheet's background at its own size, their frames placed in its pixels:
  a phone short of memory can draw a big picture at a smaller size, and every frame then lands in the wrong place. Pinned
  to these, they can't drift. (A new sheet: add its size here; without one it's drawn as it was.)
*/
const SHEET_SIZES = {
  "spritesheet/agent.png": [1673, 1380],
  "spritesheet/black_female.png": [1682, 1380],
  "spritesheet/hazmat-broom.png": [1673, 1380],
  "spritesheet/hazmat.png": [1673, 1380],
  "spritesheet/kaiju_sprite.png": [1683, 1381],
  "spritesheet/kaiju_sprite2.png": [1800, 1382],
  "spritesheet/kaiju_sprite_FIRE1.png": [1800, 1382],
  "spritesheet/kaiju_sprite_FIRE2.png": [1800, 1382],
  "spritesheet/mermaid.png": [1682, 1380],
  "spritesheet/player.png": [1682, 1380],
  "spritesheet/punk.png": [1682, 1380],
  "spritesheet/rival_girl.png": [1673, 1380],
  "spritesheet/rival_guy.png": [1673, 1380],
  "spritesheet/teammate.png": [1673, 1380]
};

// 'background-size' for a sheet, or "auto" when it isn't listed
export const getSheetBackgroundSize = src => {
  const size = SHEET_SIZES[String(src || "").replace(/^\.?\//, "").split("?")[0]];
  return size ? `${size[0]}px ${size[1]}px` : "auto";
};
