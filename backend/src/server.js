"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var app_1 = require("./app");
var env_1 = require("./config/env");
var logger_1 = require("./config/logger");
var ws_1 = require("ws");
var port = env_1.default.PORT || 5000;
var server = app_1.default.listen(port, '0.0.0.0', function () {
    logger_1.default.info("\uD83D\uDE80 Server running on port ".concat(port, " in ").concat(env_1.default.NODE_ENV, " mode"));
    logger_1.default.info("Health check: http://localhost:".concat(port, "/health"));
    logger_1.default.info("API Documentation: http://localhost:".concat(port, "/api-docs"));
});
// إعداد WebSocket
var wss = new ws_1.WebSocketServer({ server: server });
wss.on('connection', function (ws) {
    logger_1.default.info('New WebSocket connection established');
    ws.on('message', function (message) {
        logger_1.default.debug('Received message:', message);
    });
    ws.on('close', function () {
        logger_1.default.info('Client disconnected');
    });
    // إرسال رسالة ترحيب
    ws.send(JSON.stringify({ type: 'connection', message: 'Connected to WebSocket server' }));
});
process.on('unhandledRejection', function (err) {
    logger_1.default.error('Unhandled Rejection:', err);
    server.close(function () { return process.exit(1); });
});
process.on('SIGTERM', function () {
    logger_1.default.info('SIGTERM received. Shutting down gracefully');
    server.close(function () {
        logger_1.default.info('Process terminated');
        process.exit(0);
    });
});
