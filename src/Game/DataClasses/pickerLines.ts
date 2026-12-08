import { PLAYER_ABILITIES } from 'Utils/gameState';

/*
  The picker's words when the three powers picked have no attack among them (Jamie, iPad playtest 1, I7): the speaker asks
  the player to think again, with a joke about a pacifist. The Agent's in the first picker; the teammate's in the walking
  Lab before the trap (I5). Drafts by Claude, for Jamie to change.
*/
export const PACIFIST_LINES = {
  agent: "No attacks at all? Pacifism is a fine philosophy, recruit. The Kaiju don't share it. Reconsider.",
  teammate: "No attack powers? I'm all for peace, but the Kaiju won't be. Maybe rethink that one."
};

// none of them an attack (a power whose type includes "offensive")
export const getIsPacifistPick = (elements: Array<string>) =>
  elements.length > 0 && elements.every(element => {
    const ability = (PLAYER_ABILITIES as any)[String(element).toLowerCase()];
    return !ability || !ability.type.includes('offensive');
  });
