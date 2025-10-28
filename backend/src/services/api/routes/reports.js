"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = reportsRouter;
var express_1 = require("express");
function reportsRouter() {
    var router = express_1.default.Router();
    // Dummy route
    router.get('/sales', function (_, res) { return res.json({ status: 'ok', data: [] }); });
    router.get('/purchases', function (_, res) { return res.json({ status: 'ok', data: [] }); });
    router.get('/tax', function (_, res) { return res.json({ status: 'ok', data: [] }); });
    return router;
}
