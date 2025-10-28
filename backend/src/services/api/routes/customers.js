"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = customersRouter;
var express_1 = require("express");
function customersRouter() {
    var router = express_1.default.Router();
    // Dummy route
    router.get('/', function (_, res) { return res.json({ status: 'ok', data: [] }); });
    return router;
}
