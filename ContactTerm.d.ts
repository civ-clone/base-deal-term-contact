import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** An introduction to somebody its giver has met and the other player hasn't: the two have met from then on. */
export declare class ContactTerm extends Term {
  private _with;
  constructor(from: Player, to: Player, with_: Player);
  isSameAs(other: Term): boolean;
  /** Whom the other player is introduced to. */
  with(): Player;
}
export default ContactTerm;
