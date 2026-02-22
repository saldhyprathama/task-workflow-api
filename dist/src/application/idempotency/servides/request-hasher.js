"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sha256RequestHasher = void 0;
const crypto_1 = require("crypto");
class Sha256RequestHasher {
    hash(payload) {
        const normalized = JSON.stringify(payload);
        return (0, crypto_1.createHash)("sha256").update(normalized).digest("hex");
    }
}
exports.Sha256RequestHasher = Sha256RequestHasher;
