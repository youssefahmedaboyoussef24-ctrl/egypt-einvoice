"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = syncRouter;
var express_1 = require("express");
function syncRouter() {
    var router = express_1.default.Router();
    // Dummy route
    router.get('/', function (_, res) { return res.json({ status: 'ok', message: 'Sync endpoint' }); });
    return router;
}
