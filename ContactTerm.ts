import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** An introduction to somebody its giver has met and the other player hasn't: the two have met from then on. */
export class ContactTerm extends Term {
  private _with: Player;

  constructor(from: Player, to: Player, with_: Player) {
    super(from, to);

    this._with = with_;

    this.addKey('with');
  }

  isSameAs(other: Term): boolean {
    return (
      super.isSameAs(other) && (other as ContactTerm).with() === this._with
    );
  }

  /** Whom the other player is introduced to. */
  with(): Player {
    return this._with;
  }
}

export default ContactTerm;
