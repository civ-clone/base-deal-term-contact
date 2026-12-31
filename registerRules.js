"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const criteria_1 = require("@civ-clone/core-deal/criteria");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const ContactTerm_1 = require("./ContactTerm");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const makeContact_1 = require("@civ-clone/base-diplomacy-interaction-contact/makeContact");
/** Introductions as a term in `game`. */
const register = (game) => {
    game.classes.register(ContactTerm_1.default);
    const haveMet = (player, other) => game.interactions
        .getByPlayers(player, other)
        .some((interaction) => interaction instanceof Contact_1.default), canIntroduce = (from, to, third) => new Set([from, to, third]).size === 3 &&
        game.players.entries().includes(third) &&
        haveMet(from, third) &&
        !haveMet(to, third);
    game.rules.register(new TermChoices_1.default('base-deal-term-contact:choices', (0, criteria_1.choosing)(ContactTerm_1.default), new Effect_1.default((from, to) => game.players
        .entries()
        .filter((third) => canIntroduce(from, to, third))
        .map((third) => new ContactTerm_1.default(from, to, third)))), new TermValid_1.default('base-deal-term-contact:valid', (0, criteria_1.termIs)(ContactTerm_1.default), new Effect_1.default((term) => canIntroduce(term.from(), term.to(), term.with()))), new TermCarriedOut_1.default('base-deal-term-contact:carried-out', (0, criteria_1.termIs)(ContactTerm_1.default), new Effect_1.default((term) => {
        // Only once, if something else on the deal had them meet.
        (0, makeContact_1.makeContact)(game.interactions, term.to(), term.with(), game.rules, game.turn);
    })));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map