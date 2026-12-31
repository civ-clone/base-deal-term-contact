import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import ContactTerm from '../ContactTerm';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import register from '../registerRules';

describe('ContactTerm', (): void => {
  // `one` has met everybody, and nobody else has met anybody but `one`.
  const setUp = () => {
    const game = new Game(),
      [one, two, three, four] = [0, 1, 2, 3].map(() => new Player(game.rules)),
      meet = (player: Player, other: Player): void =>
        game.interactions.register(
          new Contact(player, other, game.rules, game.turn)
        );

    game.players.register(one, two, three, four);
    register(game);
    game.rules.register(new TermInRules(new Effect((): boolean => true)));
    [two, three, four].forEach((player) => meet(one, player));

    return {
      game,
      one,
      two,
      three,
      four,
      meet,
      contacts: (player: Player, other: Player): number =>
        game.interactions
          .getByPlayers(player, other)
          .filter((interaction) => interaction instanceof Contact).length,
      to: (from: Player, other: Player): Player[] =>
        choicesOf(from, other, ContactTerm, game.rules).map((term) =>
          (term as ContactTerm).with()
        ),
      why: (term: ContactTerm): string | undefined =>
        checkDeal(new Deal(term.from(), term.to(), term), game.rules)?.reason,
    };
  };

  it('is to anybody its giver has met and the other hasn’t', (): void => {
    const { game, one, two, three, four, meet, to, why } = setUp();

    expect(to(one, two)).eql([three, four]);
    expect(to(two, one)).eql([]);
    expect(why(new ContactTerm(one, two, three))).equal(undefined);
    expect(why(new ContactTerm(two, three, four))).equal('invalid');
    expect(why(new ContactTerm(one, two, two))).equal('invalid');

    meet(three, two);
    expect(to(one, two)).eql([four]);
    expect(why(new ContactTerm(one, two, three))).equal('invalid');

    game.players.unregister(four);
    expect(to(one, two)).eql([]);
    expect(why(new ContactTerm(one, two, four))).equal('invalid');
  });

  it('has the two meet, once', async (): Promise<void> => {
    const { contacts, game, one, two, three, four } = setUp(),
      introduce = (): Promise<void> =>
        carryOut(
          new Deal(one, two, new ContactTerm(one, two, three)),
          game.rules
        );

    game.turn.increment();
    await introduce();
    expect(contacts(two, three)).equal(1);
    expect(contacts(two, four)).equal(0);
    // It's dated by the game's own turn, by which a first peace is told from a later one.
    expect(
      game.interactions.getByPlayers(two, three).map((met) => met.when())
    ).eql([game.turn.value()]);
    await introduce();
    expect(contacts(two, three)).equal(1);
  });

  it('is a term for each player, and says which', (): void => {
    const { one, two, three, four } = setUp(),
      term = new ContactTerm(one, two, three);

    expect(term.isSameAs(new ContactTerm(one, two, three))).equal(true);
    expect(term.isSameAs(new ContactTerm(one, two, four))).equal(false);
    expect(term.keys()).include('with');
    expect(term.runs()).equal(false);
    expect(term.isTreaty()).equal(false);
  });

  it('is known to a saved game', (): void => {
    expect(setUp().game.classes.get('ContactTerm')).equal(ContactTerm);
  });
});
