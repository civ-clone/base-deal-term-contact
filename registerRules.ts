import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import ContactTerm from './ContactTerm';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { makeContact } from '@civ-clone/base-diplomacy-interaction-contact/makeContact';

/** Introductions as a term in `game`. */
export const register = (game: Game): void => {
  game.classes.register(ContactTerm);

  const haveMet = (player: Player, other: Player): boolean =>
      game.interactions
        .getByPlayers(player, other)
        .some((interaction) => interaction instanceof Contact),
    canIntroduce = (from: Player, to: Player, third: Player): boolean =>
      new Set([from, to, third]).size === 3 &&
      game.players.entries().includes(third) &&
      haveMet(from, third) &&
      !haveMet(to, third);

  game.rules.register(
    new TermChoices(
      'base-deal-term-contact:choices',
      choosing(ContactTerm),
      new Effect((from: Player, to: Player): Term[] =>
        game.players
          .entries()
          .filter((third) => canIntroduce(from, to, third))
          .map((third) => new ContactTerm(from, to, third))
      )
    ),
    new TermValid(
      'base-deal-term-contact:valid',
      termIs(ContactTerm),
      new Effect((term: Term): boolean =>
        canIntroduce(term.from(), term.to(), (term as ContactTerm).with())
      )
    ),
    new TermCarriedOut(
      'base-deal-term-contact:carried-out',
      termIs(ContactTerm),
      new Effect((term: Term): void => {
        // Only once, if something else on the deal had them meet.
        makeContact(
          game.interactions,
          term.to(),
          (term as ContactTerm).with(),
          game.rules,
          game.turn
        );
      })
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
