"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var swagger_jsdoc_1 = require("swagger-jsdoc");
var env_1 = require("../config/env");
var options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Egyptian E-Invoice API',
            version: '1.0.0',
            description: 'API documentation for Egyptian E-Invoice System',
            license: {
                name: 'Private',
            },
        },
        servers: [
            {
                url: "http://localhost:".concat(env_1.default.PORT),
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./src/routes/*.ts'], // Path to the API routes
};
exports.default = (0, swagger_jsdoc_1.default)(options);
