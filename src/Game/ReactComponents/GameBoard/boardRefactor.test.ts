import { describe, expect, it } from 'vitest';
import { getIsSamePiece, getIsSamePieceProp } from './Pieces/pieceProps';

// the board refactor (Jamie, 2026-12-10): a piece redraws only when what it shows changes
describe('a piece redraws only when what it shows changes', () => {
  const piece = { avatar: 'guy', charLocation: { x: 10, y: 20 }, lives: 3, statusEffects: [{ id: 'slowed', count: 2 }], dir: 'idle', portalMask: undefined };

  it('the same values in new objects: no redraw', () => {
    expect(getIsSamePiece(piece, { ...piece, charLocation: { x: 10, y: 20 }, statusEffects: [{ id: 'slowed', count: 2 }] })).toBe(true);
  });

  it('anything it shows changed: a redraw', () => {
    expect(getIsSamePiece(piece, { ...piece, charLocation: { x: 11, y: 20 } })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, lives: 2 })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, dir: 'left' })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, statusEffects: [{ id: 'slowed', count: 3 }] })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, statusEffects: [] })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, portalMask: { point: { x: 1, y: 2 }, behind: true } })).toBe(false);
    expect(getIsSamePiece(piece, { ...piece, isSpeaking: true })).toBe(false); // (a prop that wasn't there before)
  });

  it('compares a spot by its numbers, and nothing else by value', () => {
    expect(getIsSamePieceProp('charLocation', { x: 1, y: 2 }, { x: 1, y: 2 })).toBe(true);
    expect(getIsSamePieceProp('charLocation', undefined, { x: 1, y: 2 })).toBe(false);
    expect(getIsSamePieceProp('color', 'red', 'red')).toBe(true);
    expect(getIsSamePieceProp('onClick', () => 1, () => 1)).toBe(false);
  });
});
