"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** An introduction to somebody its giver has met and the other player hasn't: the two have met from then on. */
class ContactTerm extends Term_1.default {
    constructor(from, to, with_) {
        super(from, to);
        this._with = with_;
        this.addKey('with');
    }
    isSameAs(other) {
        return (super.isSameAs(other) && other.with() === this._with);
    }
    /** Whom the other player is introduced to. */
    with() {
        return this._with;
    }
}
exports.ContactTerm = ContactTerm;
exports.default = ContactTerm;
//# sourceMappingURL=ContactTerm.js.map